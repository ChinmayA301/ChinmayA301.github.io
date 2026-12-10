"""Load real Worker logic in CPython, substituting only the Workers SDK boundary.

This exercises Python logic, not workerd/Pyodide, network, or SDK compatibility.
The shim is scoped to import and cannot perform outbound requests.
"""
from __future__ import annotations

import importlib.util
import json
import sys
from pathlib import Path
from types import ModuleType, SimpleNamespace
from unittest.mock import patch

BACKEND = Path(__file__).resolve().parents[1]


class Response:
    def __init__(self, body, *, status=200, headers=None):
        self.body, self.status, self.headers = body, status, headers or {}
        self.status_text = str(status)

    async def json(self):
        return json.loads(self.body)

    async def text(self):
        return self.body


class Request:
    def __init__(self, body=None, *, method="POST", origin=None, invalid_json=False):
        self.body, self.method, self.invalid_json = body, method, invalid_json
        self.url = "https://rag.chinmayarora.com/"
        self.headers = {"Origin": origin} if origin else {}

    async def json(self):
        if self.invalid_json:
            raise ValueError("Invalid JSON")
        return self.body


async def blocked_fetch(*args, **kwargs):
    raise AssertionError("Offline evaluations must mock the network boundary")


def load_worker():
    shim = ModuleType("workers")
    shim.Response = Response
    shim.WorkerEntrypoint = type("WorkerEntrypoint", (), {})
    shim.fetch = blocked_fetch
    spec = importlib.util.spec_from_file_location("cai_evaluated_worker", BACKEND / "src/entry.py")
    module = importlib.util.module_from_spec(spec)
    with patch.dict(sys.modules, {"workers": shim}):
        spec.loader.exec_module(module)
    return module


def make_worker(module):
    worker = module.Default()
    worker.env = SimpleNamespace(
        SERPER_API_KEY="test-serper", PINECONE_API_KEY="test-pinecone",
        PINECONE_HOST="test-index.invalid", PINECONE_INDEX="portfolio-index",
        PINECONE_NAMESPACE="portfolio", GEMINI_API_KEY="test-gemini",
        GEMINI_MODEL="models/gemini-2.5-flash",
        GEMINI_EMBED_MODEL="models/gemini-embedding-001",
        GEMINI_EMBED_DIMENSIONS="1024", DEBUG_RAG="false",
    )
    return worker
