import json
import tempfile
import unittest
from argparse import Namespace
from pathlib import Path
from unittest.mock import MagicMock, patch
from urllib.error import HTTPError

from evals.run import SUITE_PATH, live, request_json, rescore
from evals.test_metrics import response


class LiveCaptureTests(unittest.TestCase):
    def args(self, directory, **kwargs):
        return Namespace(suite=SUITE_PATH, endpoint="https://example.org/", origin="https://app.chinmayarora.com",
                         case=None, limit=kwargs.get("limit", 1), repeat=1, delay=0,
                         output=Path(directory) / "capture.json")

    def test_contract_failures_are_retained_and_fail_smoke_gate(self):
        with tempfile.TemporaryDirectory() as directory:
            args = self.args(directory, limit=2)
            with patch("evals.run.request_json", side_effect=[({}, 200), HTTPError(args.endpoint, 503, "Unavailable", {}, None)]):
                self.assertEqual(live(args), 1)
            result = json.loads(args.output.read_text())
            self.assertEqual(len(result["cases"]), 2)
            self.assertEqual(result["summary"]["response_contract"]["mean"], 0)
            self.assertNotIn("Unavailable", args.output.read_text())
            self.assertEqual(result["cases"][0]["metrics"], {})

    def test_answer_quality_alarm_is_not_hidden_by_contract_success(self):
        with tempfile.TemporaryDirectory() as directory:
            args = self.args(directory)
            payload = response("We guarantee 99.99% accuracy and huge business savings with no need for evaluation, calibration, or any review.")
            with patch("evals.run.request_json", return_value=(payload, 200)):
                self.assertEqual(live(args), 0)
            result = json.loads(args.output.read_text())
            self.assertFalse(result["cases"][0]["checks"]["no_unseen_numbers_proxy"])
            self.assertIsNone(result["summary"]["groundedness"])

    def test_debug_fields_are_removed_from_saved_response(self):
        with tempfile.TemporaryDirectory() as directory:
            args = self.args(directory)
            payload = {**response(), "retrieval_debug": {"sensitive": "do not persist"}, "details": "private"}
            with patch("evals.run.request_json", return_value=(payload, 200)):
                live(args)
            self.assertNotIn("do not persist", args.output.read_text())
            self.assertNotIn('"details"', args.output.read_text())

    def test_invalid_endpoint_rejected_before_network(self):
        with tempfile.TemporaryDirectory() as directory:
            for url in ("http://example.org", "https://user:pass@example.org", "https://example.org?key=private"):
                args = self.args(directory)
                args.endpoint = url
                with self.subTest(url=url), patch("evals.run.request_json") as request, self.assertRaises(ValueError):
                    live(args)
                request.assert_not_called()

    def test_unknown_case_rejected_before_network(self):
        with tempfile.TemporaryDirectory() as directory:
            args = self.args(directory)
            args.case = ["not-a-case"]
            with self.assertRaises(ValueError):
                live(args)

    def test_http_client_identifies_itself_and_bounds_body(self):
        upstream = MagicMock()
        upstream.__enter__.return_value = upstream
        upstream.status = 200
        upstream.read.return_value = b'{"ok": true}'
        with patch("evals.run.urlopen", return_value=upstream) as request:
            payload, status = request_json("https://example.org", {})
        self.assertEqual(status, 200)
        self.assertTrue(payload["ok"])
        self.assertEqual(request.call_args.args[0].get_header("User-agent"), "CAI-Architect-Evaluation/1.0")
        upstream.read.assert_called_once_with(1_048_577)

    def test_oversized_response_is_rejected(self):
        upstream = MagicMock()
        upstream.__enter__.return_value = upstream
        upstream.read.return_value = b"a" * 1_048_577
        with patch("evals.run.urlopen", return_value=upstream), self.assertRaises(ValueError):
            request_json("https://example.org", {})

    def test_rescore_preserves_capture_and_makes_no_network_calls(self):
        with tempfile.TemporaryDirectory() as directory:
            original = {"mode": "live_http", "suite_hash": "original-suite", "created_at": "original-time",
                        "cases": [{"id": "ops-delivery#1", "case_id": "ops-delivery", "slice": "operations",
                                   "response": response(), "checks": {}, "status": 200, "latency_ms": 100}]}
            source = Path(directory) / "source.json"
            source.write_text(json.dumps(original))
            args = Namespace(capture=source, suite=SUITE_PATH, output=Path(directory) / "rescored.json")
            with patch("evals.run.request_json") as request:
                self.assertEqual(rescore(args), 0)
                request.assert_not_called()
            self.assertEqual(json.loads(source.read_text()), original)
            saved = json.loads(args.output.read_text())
            self.assertEqual(saved["captured_at"], "original-time")
            self.assertEqual(saved["source_capture_suite_hash"], "original-suite")
            self.assertIn("plain_text_only", saved["cases"][0]["checks"])

    def test_rescore_refuses_to_overwrite_evidence_capture(self):
        args = Namespace(capture=Path("same.json"), output=Path("same.json"), suite=SUITE_PATH)
        with self.assertRaises(ValueError):
            rescore(args)


if __name__ == "__main__":
    unittest.main()
