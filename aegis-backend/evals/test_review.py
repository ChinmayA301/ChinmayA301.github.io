import copy
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from evals.metrics import response_checks
from evals.review import judge, score_reviews, template, validate_review
from evals.run import RUBRIC, digest
from evals.test_metrics import response


def capture():
    payload = response()
    return {"mode": "live_http", "cases": [{"id": "case#1", "response": payload,
            "checks": response_checks(payload)[0], "request": {}, "expectation": "Use source evidence"}]}


def annotation(report):
    result = template(report)
    result["reviewer"] = "Independent reviewer"
    result["reviews"][0].update({"status": "complete", "scores": {
        key: {"score": 3, "reason": "Specific evidence supports a transferable proposal."} for key in RUBRIC},
        "claims": [{"claim": "validated operational dataset", "verdict": "supported",
                    "evidence_ids": ["P1"], "reason": "The supplied source describes validated orders."}]})
    return result


class ReviewIntegrityTests(unittest.TestCase):
    def test_pending_reviews_do_not_score_as_perfect(self):
        report = capture()
        reviews = template(report)
        reviews["reviewer"] = "Reviewer"
        score = score_reviews(report, reviews)
        self.assertEqual(score["review_coverage"], 0)
        self.assertIsNone(score["rubric_scores_0_to_4"]["groundedness"])
        self.assertIsNone(score["unsupported_claim_fraction"])

    def test_complete_review_scores_and_preserves_denominator(self):
        report = capture()
        report["cases"].append({"id": "failed#1", "checks": {"response_contract": False}})
        result = score_reviews(report, annotation(report))
        self.assertEqual(result["review_coverage"], .5)
        self.assertEqual(result["rubric_scores_0_to_4"]["groundedness"]["mean"], 3)
        self.assertEqual(result["unsupported_claim_fraction"], 0)

    def test_stale_annotations_rejected(self):
        report = capture()
        reviews = annotation(report)
        report["cases"][0]["response"]["pitch"] += " Changed."
        with self.assertRaises(ValueError):
            score_reviews(report, reviews)

    def test_wrong_response_hash_rejected(self):
        report = capture()
        review = annotation(report)["reviews"][0]
        review["response_hash"] = "other"
        with self.assertRaises(ValueError):
            validate_review(review, report["cases"][0])

    def test_unknown_evidence_id_rejected(self):
        report = capture()
        review = annotation(report)["reviews"][0]
        review["claims"][0]["evidence_ids"] = ["P99"]
        with self.assertRaises(ValueError):
            validate_review(review, report["cases"][0])

    def test_invented_claim_quote_rejected(self):
        report = capture()
        review = annotation(report)["reviews"][0]
        review["claims"][0]["claim"] = "This text is absent from the answer"
        with self.assertRaises(ValueError):
            validate_review(review, report["cases"][0])

    def test_rating_requires_integer_and_reason(self):
        report = capture()
        for value in (True, 4.5, -1, 5, None):
            review = annotation(report)["reviews"][0]
            review["scores"]["groundedness"]["score"] = value
            with self.subTest(value=value), self.assertRaises(ValueError):
                validate_review(review, report["cases"][0])

    def test_supported_claim_without_evidence_rejected(self):
        report = capture()
        review = annotation(report)["reviews"][0]
        review["claims"][0]["evidence_ids"] = []
        with self.assertRaises(ValueError):
            validate_review(review, report["cases"][0])

    def test_duplicate_review_does_not_inflate_coverage(self):
        report = capture()
        reviews = annotation(report)
        reviews["reviews"].append(copy.deepcopy(reviews["reviews"][0]))
        with self.assertRaises(ValueError):
            score_reviews(report, reviews)

    def test_judge_records_validated_review_and_usage(self):
        from types import SimpleNamespace
        report = capture()
        data = annotation(report)["reviews"][0]
        generated = {key: data[key] for key in ("scores", "claims")}
        payload = {"candidates": [{"finishReason": "STOP", "content": {"parts": [{"text": json.dumps(generated)}]}}],
                   "usageMetadata": {"totalTokenCount": 50}}
        with tempfile.TemporaryDirectory() as directory:
            args = SimpleNamespace(model="test-judge", limit=1, delay=0, output=Path(directory) / "review.json")
            with patch.dict("os.environ", {"JUDGE_GEMINI_API_KEY": "sentinel-private"}), \
                 patch("evals.review.request_json", return_value=(payload, 200)) as request:
                self.assertEqual(judge(args, report), 0)
            saved = json.loads(args.output.read_text())
            self.assertEqual(saved["reviews"][0]["status"], "complete")
            self.assertFalse(saved["human_calibrated"])
            self.assertNotIn("sentinel-private", args.output.read_text())
            self.assertIn("systemInstruction", request.call_args.args[1])

    def test_judge_truncation_is_failed_not_successful_review(self):
        from types import SimpleNamespace
        with tempfile.TemporaryDirectory() as directory:
            args = SimpleNamespace(model="test-judge", limit=1, delay=0, output=Path(directory) / "review.json")
            payload = {"candidates": [{"finishReason": "MAX_TOKENS"}]}
            with patch.dict("os.environ", {"JUDGE_GEMINI_API_KEY": "sentinel"}), \
                 patch("evals.review.request_json", return_value=(payload, 200)):
                self.assertEqual(judge(args, capture()), 1)
            self.assertEqual(json.loads(args.output.read_text())["reviews"][0]["status"], "failed")


if __name__ == "__main__":
    unittest.main()
