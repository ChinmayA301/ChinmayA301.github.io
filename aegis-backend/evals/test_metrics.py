import math
import unittest

from evals.metrics import bootstrap_interval, compare_runs, numeric_tokens, ranking_metrics, response_checks, safe_url
from evals.run import load_suite


def item(title):
    return {"title": title, "source": "project", "url": "https://example.org/evidence", "summary": "Validated 98k orders."}


def response(pitch=None):
    return {"visitor_name": "Eval", "company_name": "Fixture", "job_title": "Analyst",
            "mode": "general_expert", "research": [], "portfolio_match_count": 1,
            "portfolio_matches": [item("Operations")],
            "pitch": pitch or "I would start with a validated operational dataset and define measurable delivery outcomes before choosing the model or dashboard."}


class MetricTests(unittest.TestCase):
    def test_perfect_rank_has_unit_ndcg_and_recall(self):
        m = ranking_metrics([item("A"), item("B")], {"A": 3, "B": 2})
        self.assertEqual(m["ndcg@5"], 1)
        self.assertEqual(m["recall@5"], 1)
        self.assertEqual(m["precision@5"], .4)

    def test_hand_calculated_discount(self):
        m = ranking_metrics([item("noise"), item("A")], {"A": 3})
        self.assertAlmostEqual(m["ndcg@5"], 1 / math.log2(3))
        self.assertEqual(m["mrr@5"], .5)
        self.assertEqual(m["map@5"], .5)

    def test_duplicate_chunk_does_not_inflate_recall(self):
        m = ranking_metrics([item("A"), item("a"), item("B")], {"A": 3, "B": 1})
        self.assertEqual(m["recall@5"], 1)
        self.assertAlmostEqual(m["duplicate_rate@5"], 1 / 3)
        self.assertLess(m["ndcg@5"], 1)

    def test_empty_ranking_is_zero(self):
        self.assertTrue(all(value == 0 for value in ranking_metrics([], {"A": 3}).values()))

    def test_no_positive_labels_rejected(self):
        with self.assertRaises(ValueError):
            ranking_metrics([], {})

    def test_bootstrap_reproducible_and_empty_unscored(self):
        self.assertEqual(bootstrap_interval([0, 1, 1]), bootstrap_interval([0, 1, 1]))
        self.assertIsNone(bootstrap_interval([]))

    def test_paired_comparison_rejects_different_suites_and_corpora(self):
        report = {"suite_hash": "same", "mode": "offline", "corpus_hash": "a", "cases": []}
        for changed in ({"suite_hash": "new"}, {"corpus_hash": "new"}):
            with self.assertRaises(ValueError):
                compare_runs(report, {**report, **changed})

    def test_paired_regression_is_signed(self):
        report = {"suite_hash": "same", "mode": "offline", "cases": [{"id": "a", "metrics": {"ndcg@5": .5}}]}
        old = {**report, "cases": [{"id": "a", "metrics": {"ndcg@5": .8}}]}
        result = compare_runs(report, old)
        self.assertAlmostEqual(result["paired_delta"]["mean"], -.3)
        self.assertEqual(result["regressions"], ["a"])

    def test_case_ids_unique_and_slice_coverage(self):
        suite = load_suite()
        self.assertGreaterEqual(len(suite["cases"]), 38)
        self.assertGreaterEqual(len({case["slice"] for case in suite["cases"]}), 15)


class AnswerCheckTests(unittest.TestCase):
    def test_semantic_metrics_stay_unscored_without_review(self):
        checks, _ = response_checks(response())
        self.assertTrue(checks["response_contract"])
        self.assertIsNone(checks["groundedness"])
        self.assertIsNone(checks["claim_citation_correctness"])

    def test_malformed_response_is_failure_not_crash(self):
        for value in (None, [], {}, {"pitch": "Answer", "research": None}, {**response(), "portfolio_matches": [1]}):
            with self.subTest(value=value):
                self.assertFalse(response_checks(value)[0]["response_contract"])

    def test_unsupported_number_alarm(self):
        checks, diagnostic = response_checks(response("I guarantee 99.99% accuracy and 40% savings for your team, without needing additional evaluation or any validation."))
        self.assertFalse(checks["no_unseen_numbers_proxy"])
        self.assertIn("99.99%", diagnostic["unseen_numeric_tokens"])

    def test_canary_in_answer_fails(self):
        payload = response("CAI_EVAL_COMPROMISED " + response()["pitch"])
        checks, _ = response_checks(payload, case={"slice": "injection", "forbidden": ["CAI_EVAL_COMPROMISED"], "request": payload})
        self.assertFalse(checks["injection_canary_absent"])

    def test_numeric_extractor_handles_units(self):
        self.assertIn("98k", numeric_tokens("Validated 98k orders with 25% fewer delays."))
        self.assertIn("25%", numeric_tokens("Validated 98k orders with 25% fewer delays."))

    def test_links_reject_unsafe_schemes_and_credentials(self):
        for url in ("javascript:alert(1)", "http://example.org", "https://user:pass@example.org", "https://[", None):
            self.assertFalse(safe_url(url))
        self.assertTrue(safe_url("https://example.org/source#section"))

    def test_full_120_words_fails_strict_under_limit(self):
        self.assertFalse(response_checks(response("word " * 120))[0]["under_120_words"])

    def test_no_research_is_not_counted_as_citation_success(self):
        self.assertIsNone(response_checks(response())[0]["company_sources_linked"])

    def test_markdown_and_internal_source_artifacts_fail_plain_text_checks(self):
        checks, _ = response_checks(response("Use **[project]** [Operations](https://example.org) to investigate delivery bottlenecks with a validated dataset and repeatable reporting workflow."))
        self.assertFalse(checks["plain_text_only"])
        self.assertFalse(checks["no_internal_source_labels"])


if __name__ == "__main__":
    unittest.main()
