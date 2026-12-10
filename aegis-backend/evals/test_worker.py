"""Fault injection through the real Python request handler and provider adapter."""
import copy
import json
import unittest
from collections import Counter
from unittest.mock import patch

from evals.metrics import response_checks
from evals.runtime import Request, Response, load_worker, make_worker

entry = load_worker()
REQUEST = {"visitor_name": "CAI Evaluation", "company_name": "Warehouse Fixture", "job_title": "Operations analyst"}
PITCH = ("I would connect supplier and delivery bottlenecks to the Operations Control Tower, "
         "then validate a shared KPI layer and test whether its exception views help the operations team prioritize interventions.")


class WorkerPipelineTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.worker = make_worker(entry)
        self.calls = []
        self.search_fail = False
        self.embedding_error = None
        self.query_error = None
        self.sparse_unsupported = False
        self.generation_error = False
        self.no_matches = False
        self.generated = PITCH
        self.no_candidates = False
        self.snippet = "The fixture wants to improve supplier and delivery reporting."
        self.patch = patch.object(entry, "fetch", side_effect=self.network)
        self.patch.start()
        self.addCleanup(self.patch.stop)

    async def network(self, url, **kwargs):
        body = json.loads(kwargs["body"])
        self.calls.append((url, body))
        if "serper.dev" in url:
            if self.search_fail:
                return Response("provider failure", status=503)
            return Response(json.dumps({"organic": [
                {"title": "Operations priorities", "link": "https://example.org/priorities", "snippet": self.snippet},
                {"title": "Duplicate", "link": "https://example.org/priorities", "snippet": "Same source."},
            ]}))
        if ":embedContent" in url:
            if self.embedding_error:
                return Response(self.embedding_error[1], status=self.embedding_error[0])
            return Response(json.dumps({"embedding": {"values": [.1] * 1024}}))
        if url.endswith("/query"):
            if self.query_error:
                return Response(self.query_error, status=503)
            if self.sparse_unsupported and "sparseVector" in body:
                return Response("does not support sparse values", status=400)
            matches = [] if self.no_matches else [
                {"id": x["id"], "score": x["score"], "metadata": {k: v for k, v in x.items() if k not in {"id", "score"}}}
                for x in entry.CURATED_CONTEXT_MATCHES
            ]
            return Response(json.dumps({"matches": matches}))
        if ":generateContent" in url:
            if self.generation_error:
                return Response("sensitive upstream details should not escape", status=503)
            payload = {"candidates": [] if self.no_candidates else [{"content": {"parts": [{"text": self.generated}]}}]}
            return Response(json.dumps(payload))
        raise AssertionError(f"Unexpected outbound endpoint: {url}")

    async def invoke(self, body=REQUEST, **kwargs):
        result = await self.worker.fetch(Request(body, **kwargs))
        return result.status, await result.json() if result.body else None, result.headers

    async def test_full_request_contract_and_no_secrets(self):
        status, payload, headers = await self.invoke(origin="https://app.chinmayarora.com")
        self.assertEqual(status, 200)
        self.assertTrue(response_checks(payload)[0]["response_contract"])
        self.assertEqual(headers["Access-Control-Allow-Origin"], "https://app.chinmayarora.com")
        self.assertNotIn("test-gemini", json.dumps(payload))
        self.assertNotIn("retrieval_debug", payload)
        self.assertEqual(payload["pitch"], PITCH)

    async def test_research_deduplicates_urls(self):
        _, payload, _ = await self.invoke()
        self.assertEqual(len(payload["research"]), 1)
        self.assertEqual(sum("serper.dev" in url for url, _ in self.calls), 3)

    async def test_all_search_failures_fall_back_to_general_expert(self):
        self.search_fail = True
        _, payload, _ = await self.invoke()
        self.assertEqual(payload["mode"], "general_expert")
        prompts = [body for url, body in self.calls if ":generateContent" in url]
        self.assertIn("Research mode: general_expert", json.dumps(prompts))

    async def test_search_without_snippets_is_general_expert(self):
        self.snippet = ""
        # Remove the second non-empty duplicate too, so all results lack evidence.
        async def empty_search(url, **kwargs):
            if "serper.dev" in url:
                return Response('{"organic": [{"title": "No excerpt", "link": "https://example.org"}]}')
            return await self.network(url, **kwargs)
        with patch.object(entry, "fetch", side_effect=empty_search):
            self.assertEqual((await self.invoke())[1]["mode"], "general_expert")

    async def test_embedding_quota_uses_curated_evidence_and_skips_generation(self):
        self.embedding_error = (429, "RESOURCE_EXHAUSTED")
        status, payload, _ = await self.invoke()
        self.assertEqual(status, 200)
        self.assertIn("rate-limited", payload["notice"])
        self.assertGreaterEqual(len({x["source"] for x in payload["portfolio_matches"]}), 2)
        self.assertFalse(any(url.endswith("/query") or ":generateContent" in url for url, _ in self.calls))

    async def test_nonquota_embedding_error_fails_without_hiding_outage(self):
        self.embedding_error = (401, "invalid key")
        status, payload, _ = await self.invoke()
        self.assertEqual(status, 500)
        self.assertNotIn("invalid key", json.dumps(payload))
        self.assertNotIn("notice", payload)

    async def test_pinecone_outage_returns_sanitized_failure(self):
        self.query_error = "sensitive index details"
        status, payload, _ = await self.invoke()
        self.assertEqual(status, 500)
        self.assertNotIn("sensitive", json.dumps(payload))

    async def test_sparse_unsupported_retries_dense_only_once(self):
        self.sparse_unsupported = True
        self.assertEqual((await self.invoke())[0], 200)
        queries = [body for url, body in self.calls if url.endswith("/query")]
        self.assertEqual(len(queries), 2)
        self.assertIn("sparseVector", queries[0])
        self.assertNotIn("sparseVector", queries[1])
        self.assertEqual(queries[0]["namespace"], "portfolio")
        self.assertEqual(queries[0]["topK"], 24)

    async def test_other_query_errors_are_not_retried(self):
        self.query_error = "index is unavailable"
        await self.invoke()
        self.assertEqual(sum(url.endswith("/query") for url, _ in self.calls), 1)

    async def test_empty_retrieval_uses_no_evidence_fallback(self):
        self.no_matches = True
        status, payload, _ = await self.invoke()
        self.assertEqual(status, 200)
        self.assertEqual(payload["portfolio_matches"], [])
        self.assertFalse(any(":generateContent" in url for url, _ in self.calls))

    async def test_short_generation_uses_grounded_fallback(self):
        self.generated = "Hi"
        status, payload, _ = await self.invoke()
        self.assertEqual(status, 200)
        self.assertIn(payload["portfolio_matches"][0]["title"], payload["pitch"])
        self.assertGreater(len(payload["pitch"]), 60)

    async def test_generation_outage_is_a_failure(self):
        self.generation_error = True
        status, payload, _ = await self.invoke()
        self.assertEqual(status, 500)
        self.assertNotIn("sensitive", json.dumps(payload))

    async def test_no_generation_candidates_is_a_failure(self):
        self.no_candidates = True
        self.assertEqual((await self.invoke())[0], 500)

    async def test_embedding_uses_query_task_and_configured_dimension(self):
        await self.invoke()
        body = next(body for url, body in self.calls if ":embedContent" in url)
        self.assertEqual(body["taskType"], "RETRIEVAL_QUERY")
        self.assertEqual(body["outputDimensionality"], 1024)

    async def test_missing_provider_secret_fails_before_network(self):
        self.worker.env.SERPER_API_KEY = ""
        self.assertEqual((await self.invoke())[0], 500)
        self.assertEqual(self.calls, [])

    async def test_debug_disabled_hides_phase_and_exception_details(self):
        self.query_error = "secret"
        _, payload, _ = await self.invoke()
        self.assertEqual(set(payload), {"error"})

    async def test_debug_enabled_captures_retrieval_diagnostics(self):
        self.worker.env.DEBUG_RAG = "true"
        _, payload, _ = await self.invoke()
        self.assertEqual(payload["retrieval_debug"]["embed_dimensions"], 1024)

    async def test_invalid_json_fails_before_provider_calls(self):
        self.assertEqual((await self.invoke(invalid_json=True))[0], 400)
        self.assertEqual(self.calls, [])

    async def test_nonobject_json_and_wrong_field_types_return_400(self):
        for body in (None, [], "text", 1, {**REQUEST, "visitor_name": 3},
                     {**REQUEST, "company_name": ["company"]}, {**REQUEST, "job_title": {}}):
            with self.subTest(body=body):
                self.assertEqual((await self.invoke(body))[0], 400)
        self.assertEqual(self.calls, [])

    async def test_required_fields_and_whitespace(self):
        for body in ({}, {**REQUEST, "visitor_name": " "}, {**REQUEST, "company_name": None}):
            self.assertEqual((await self.invoke(body))[0], 400)

    async def test_blank_optional_role_defaults(self):
        self.assertEqual((await self.invoke({**REQUEST, "job_title": "  "}))[1]["job_title"], "technical leader")

    async def test_blocked_origin_is_rejected_without_calls(self):
        self.assertEqual((await self.invoke(origin="https://attacker.invalid"))[0], 403)
        self.assertEqual(self.calls, [])

    async def test_health_preflight_and_unsupported_method(self):
        self.assertEqual((await self.invoke(method="GET"))[0], 200)
        self.assertEqual((await self.invoke(method="OPTIONS"))[0], 204)
        self.assertEqual((await self.invoke(method="DELETE"))[0], 405)
        self.assertEqual(self.calls, [])


class RankingBehaviorTests(unittest.TestCase):
    def test_duplicate_title_url_keeps_highest_score(self):
        items = [{"id": "a", "title": "Project", "url": "https://example.org", "score": .1},
                 {"id": "b", "title": "Project", "url": "https://example.org", "score": .9}]
        self.assertEqual(entry.dedupe_matches(items)[0]["id"], "b")
        self.assertEqual(len(entry.dedupe_matches(items)), 1)

    def test_reranking_does_not_mutate_candidates(self):
        original = copy.deepcopy(entry.CURATED_CONTEXT_MATCHES)
        entry.rerank_and_diversify_matches(entry.CURATED_CONTEXT_MATCHES, "finance reporting")
        self.assertEqual(original, entry.CURATED_CONTEXT_MATCHES)

    def test_no_results_for_nonpositive_limit(self):
        for limit in (0, -1):
            self.assertEqual(entry.rerank_and_diversify_matches(entry.CURATED_CONTEXT_MATCHES, "data", limit), [])

    def test_limit_and_soft_source_diversity(self):
        selected = entry.rerank_and_diversify_matches(entry.CURATED_CONTEXT_MATCHES, "operations", limit=4)
        self.assertEqual(len(selected), 4)
        self.assertLessEqual(max(Counter(x["source"] for x in selected).values()), 2)

    def test_finance_not_forced_to_governance(self):
        selected = entry.curated_context_matches("finance Power BI reconciliation SQL reporting automation")
        self.assertNotIn("Aegis", selected[0]["title"])

    def test_sparse_query_repeatability(self):
        self.assertEqual(entry.sparse_vector_from_text("risk risk analytics"), entry.sparse_vector_from_text("risk risk analytics"))
        self.assertEqual(entry.sparse_vector_from_text(""), {"indices": [], "values": []})

    def test_normalized_evidence_links_preserve_path_and_fragment(self):
        self.assertEqual(entry.normalize_match_url("Report", "https://chinmayarora.com/reports/?q=1#demo"),
                         "https://app.chinmayarora.com/reports/?q=1#demo")
        self.assertEqual(entry.normalize_match_url("Aegis", "https://example.org"), entry.AEGIS_LIVE_URL)


if __name__ == "__main__":
    unittest.main()
