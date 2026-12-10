"""Corpus and candidate tests use actual production ingestion builders, offline."""
import unittest
from collections import Counter

from evals.metrics import identity, safe_url
from evals.run import lexical_candidates, load_corpus, load_suite
from evals.runtime import load_worker


class CorpusEvaluationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.raw, cls.corpus = load_corpus()
        cls.worker = load_worker()

    def test_index_ids_unique_and_capacity_bounded(self):
        self.assertLessEqual(len(self.corpus), 240)
        self.assertGreater(len(self.corpus), 100)
        self.assertEqual(len(self.corpus), len({doc["id"] for doc in self.corpus}))

    def test_positive_labels_exist_in_actual_corpus(self):
        available = {identity(doc) for doc in self.corpus}
        missing = [(case["id"], title) for case in load_suite()["cases"]
                   for title in case.get("qrels", {}) if title.casefold() not in available]
        self.assertEqual(missing, [], "Content changes require an explicit label/coverage review")

    def test_multiple_evidence_types_and_legacy_context_exclusion(self):
        types = {doc["type"] for doc in self.corpus}
        self.assertTrue({"project", "experience", "report", "coursework", "skills", "blog", "lab"} <= types)
        self.assertNotIn("manual_context", types)
        self.assertFalse(any(doc["id"].startswith("aegis_rag_context") for doc in self.corpus))

    def test_per_title_chunk_limits_hold(self):
        counts = Counter((doc["type"], identity(doc)) for doc in self.corpus)
        self.assertTrue(all(count <= (3 if source == "page" else 2) for (source, _), count in counts.items()))

    def test_corpus_sources_are_traceable_https_urls(self):
        self.assertTrue(all(safe_url(doc["url"]) for doc in self.corpus))
        self.assertTrue(all(doc["title"] and doc["fulltext"] and doc["chunk_text"] for doc in self.corpus))

    def test_empty_or_absent_query_terms_do_not_create_candidates(self):
        for query in ("", "the and company", "zzzzunfindabletermzzzz"):
            self.assertEqual(lexical_candidates(self.corpus, query, self.worker), [])

    def test_candidates_bounded_and_scores_finite(self):
        candidates = lexical_candidates(self.corpus, "portfolio data retrieval evaluation", self.worker)
        self.assertLessEqual(len(candidates), 24)
        self.assertTrue(all(.4 < item["score"] <= .7 for item in candidates))
        self.assertTrue(all("chunk_text" not in item for item in candidates))

    def test_pure_lexical_candidates_do_not_use_relevance_labels(self):
        candidates = lexical_candidates(self.corpus, "photon limited imaging", self.worker)
        self.assertIn("Photon-Limited Imaging", candidates[0]["title"])
        self.assertEqual(candidates, lexical_candidates(self.corpus, "photon limited imaging", self.worker))


if __name__ == "__main__":
    unittest.main()
