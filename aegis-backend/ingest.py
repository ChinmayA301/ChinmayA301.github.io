from __future__ import annotations

import hashlib
import json
import os
import random
import re
import time
from html.parser import HTMLParser
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import httpx
import yaml
from pinecone import Pinecone
from pinecone_text.sparse import BM25Encoder


ROOT = Path(__file__).resolve().parent.parent
POSTS_DIR = ROOT / "_posts"
DEFAULT_DATA_DIR = ROOT / "data"
APP_SITE_URL = "https://chinmayarora.com"
DEFAULT_EMBED_MODEL = "models/gemini-embedding-001"
SUMMARY_MODEL = "models/gemini-2.5-flash"
CHUNK_WORDS = 220
DEFAULT_EMBED_BATCH_SIZE = 8
DEFAULT_API_CALL_DELAY_SECONDS = 3.0
DEFAULT_RATE_LIMIT_RETRY_SECONDS = 15.0
DEFAULT_MAX_RETRY_DELAY_SECONDS = 120.0
DEFAULT_MAX_RETRIES = 4
PINECONE_FETCH_BATCH_SIZE = 100
PINECONE_UPSERT_BATCH_SIZE = 50
DEFAULT_MAX_INGEST_DOCUMENTS = 240
MAX_CHUNKS_PER_TITLE = {
    "page": 3,
    "blog": 2,
    "project": 2,
    "report": 2,
    "experience": 2,
    "skills": 2,
    "coursework": 2,
    "resume": 2,
    "lab": 2,
    "data": 1,
}
SOURCE_QUOTAS = {
    "project": 60,
    "experience": 28,
    "skills": 18,
    "coursework": 28,
    "report": 28,
    "page": 32,
    "resume": 10,
    "blog": 72,
    "lab": 28,
    "data": 16,
}
PORTFOLIO_HOSTS = {
    "app.chinmayarora.com",
    "chinmayarora.com",
    "www.chinmayarora.com",
}
PAGE_PATHS = [
    Path("index.html"),
    Path("experience/index.html"),
    Path("projects/index.html"),
    Path("reports/index.html"),
    Path("coursework/index.html"),
    Path("ideas/index.html"),
    Path("blog/index.html"),
]
PAGE_GLOBS = [
    "ideas/*/index.html",
]


class HtmlTextExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.text_parts: list[str] = []
        self.title_parts: list[str] = []
        self.meta_description = ""
        self.canonical_url = ""
        self._skip_depth = 0
        self._title_depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attrs_map = dict(attrs)
        if tag in {"script", "style", "noscript"}:
            self._skip_depth += 1
            return
        if tag == "title":
            self._title_depth += 1
        if tag == "meta":
            name = (attrs_map.get("name") or attrs_map.get("property") or "").lower()
            content = (attrs_map.get("content") or "").strip()
            if name == "description" and content and not self.meta_description:
                self.meta_description = content
        elif tag == "link":
            rel = (attrs_map.get("rel") or "").lower()
            href = (attrs_map.get("href") or "").strip()
            if rel == "canonical" and href and not self.canonical_url:
                self.canonical_url = href

    def handle_endtag(self, tag: str) -> None:
        if tag in {"script", "style", "noscript"} and self._skip_depth:
            self._skip_depth -= 1
            return
        if tag == "title" and self._title_depth:
            self._title_depth -= 1

    def handle_data(self, data: str) -> None:
        if self._skip_depth:
            return
        cleaned = " ".join(data.split()).strip()
        if not cleaned:
            return
        self.text_parts.append(cleaned)
        if self._title_depth:
            self.title_parts.append(cleaned)

    @property
    def title(self) -> str:
        return " ".join(self.title_parts).strip()

    @property
    def text(self) -> str:
        return " ".join(self.text_parts).strip()


def load_dotenv(path: Path) -> None:
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


def require_env(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value


def parse_optional_int(value: str | None) -> int | None:
    if value is None:
        return None
    text = value.strip()
    if not text:
        return None
    try:
        parsed = int(text)
    except ValueError:
        return None
    return parsed if parsed > 0 else None


def parse_optional_float(value: str | None) -> float | None:
    if value is None:
        return None
    text = value.strip()
    if not text:
        return None
    try:
        parsed = float(text)
    except ValueError:
        return None
    return parsed if parsed >= 0 else None


def parse_bool(value: str | None) -> bool:
    return (value or "").strip().lower() in {"1", "true", "yes", "on"}


def normalize_public_url(value: Any, fallback_path: str = "/") -> str:
    raw_value = str(value or "").strip()
    if not raw_value:
        raw_value = fallback_path

    if raw_value.startswith("/"):
        path = raw_value
    else:
        parsed = urlparse(raw_value)
        if parsed.scheme and parsed.netloc:
            host = parsed.netloc.lower()
            if host in PORTFOLIO_HOSTS:
                path = parsed.path or "/"
                if parsed.query:
                    path = f"{path}?{parsed.query}"
                if parsed.fragment:
                    path = f"{path}#{parsed.fragment}"
            else:
                return raw_value
        else:
            path = f"/{raw_value.lstrip('/')}"

    if not path.startswith("/"):
        path = f"/{path}"
    return f"{APP_SITE_URL}{path}"


def post_url_from_front_matter(front_matter: dict[str, Any], slug: str) -> str:
    canonical_url = front_matter.get("canonical_url")
    if canonical_url:
        return normalize_public_url(canonical_url, f"/blog/{slug}/")

    permalink = front_matter.get("permalink")
    if permalink:
        return normalize_public_url(permalink, f"/blog/{slug}/")

    return normalize_public_url(f"/blog/{slug}/")


def sanitize_dense_vector(values: list[Any]) -> list[float]:
    return [float(value) for value in values]


def embedding_fingerprint(
    document: dict[str, Any],
    model: str,
    output_dimensionality: int | None,
) -> str:
    payload = {
        "model": model,
        "output_dimensionality": output_dimensionality,
        "title": str(document.get("title", "")),
        "fulltext": str(document.get("fulltext", "")),
    }
    serialized = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(serialized.encode("utf-8")).hexdigest()


def vector_field(vector: Any, field: str, default: Any = None) -> Any:
    if isinstance(vector, dict):
        return vector.get(field, default)
    return getattr(vector, field, default)


def reusable_dense_embedding(
    existing_vector: Any,
    document: dict[str, Any],
    model: str,
    output_dimensionality: int | None,
    *,
    allow_legacy_metadata_match: bool = True,
) -> list[float] | None:
    if existing_vector is None:
        return None

    raw_values = vector_field(existing_vector, "values", []) or []
    values = sanitize_dense_vector(list(raw_values))
    if not values:
        return None
    if output_dimensionality and len(values) != output_dimensionality:
        return None

    metadata = vector_field(existing_vector, "metadata", {}) or {}
    if not isinstance(metadata, dict):
        return None

    expected_fingerprint = embedding_fingerprint(document, model, output_dimensionality)
    stored_fingerprint = str(metadata.get("embedding_fingerprint", "")).strip()
    if stored_fingerprint:
        return values if stored_fingerprint == expected_fingerprint else None

    if not allow_legacy_metadata_match:
        return None
    if str(metadata.get("title", "")) != str(document.get("title", "")):
        return None
    if str(metadata.get("chunk_text", "")) != str(document.get("chunk_text", "")):
        return None
    return values


def fetch_existing_vectors(
    index: Any,
    namespace: str,
    document_ids: list[str],
    batch_size: int = PINECONE_FETCH_BATCH_SIZE,
) -> dict[str, Any]:
    existing: dict[str, Any] = {}
    for start in range(0, len(document_ids), batch_size):
        ids = document_ids[start:start + batch_size]
        if not ids:
            continue
        response = index.fetch(ids=ids, namespace=namespace)
        response_vectors = vector_field(response, "vectors", {}) or {}
        if isinstance(response_vectors, dict):
            existing.update(response_vectors)
    return existing


def list_existing_vector_ids(index: Any, namespace: str) -> set[str]:
    existing_ids: set[str] = set()
    for page in index.list(namespace=namespace, limit=PINECONE_FETCH_BATCH_SIZE):
        if isinstance(page, (list, tuple)):
            items = page
        else:
            items = vector_field(page, "vectors", []) or []
        for item in items:
            vector_id = item if isinstance(item, str) else vector_field(item, "id", "")
            if vector_id:
                existing_ids.add(str(vector_id))
    return existing_ids


def reconcile_pinecone_index(
    index: Any,
    namespace: str,
    vectors: list[dict[str, Any]],
    *,
    prune_stale: bool,
    batch_size: int = PINECONE_UPSERT_BATCH_SIZE,
) -> int:
    current_ids = {str(vector["id"]) for vector in vectors}
    stale_ids: set[str] = set()
    if prune_stale:
        try:
            stale_ids = list_existing_vector_ids(index, namespace) - current_ids
        except Exception as exc:
            print(
                "::warning::Could not list existing Pinecone vector IDs; "
                f"stale-vector pruning was skipped without clearing the namespace: {exc}"
            )

    for idx in range(0, len(vectors), batch_size):
        index.upsert(vectors=vectors[idx:idx + batch_size], namespace=namespace)

    ordered_stale_ids = sorted(stale_ids)
    for idx in range(0, len(ordered_stale_ids), batch_size):
        index.delete(ids=ordered_stale_ids[idx:idx + batch_size], namespace=namespace)

    return len(stale_ids)


def partition_embeddings(
    documents: list[dict[str, Any]],
    existing_vectors: dict[str, Any],
    model: str,
    output_dimensionality: int | None,
) -> tuple[dict[str, list[float]], list[dict[str, Any]], int]:
    reused: dict[str, list[float]] = {}
    pending: list[dict[str, Any]] = []
    legacy_reuse_count = 0

    for document in documents:
        document_id = str(document["id"])
        existing_vector = existing_vectors.get(document_id)
        dense_embedding = reusable_dense_embedding(
            existing_vector,
            document,
            model,
            output_dimensionality,
        )
        if dense_embedding is None:
            pending.append(document)
            continue
        metadata = vector_field(existing_vector, "metadata", {}) or {}
        if not str(metadata.get("embedding_fingerprint", "")).strip():
            legacy_reuse_count += 1
        reused[document_id] = dense_embedding

    return reused, pending, legacy_reuse_count


def sanitize_sparse_vector(vector: Any) -> dict[str, list[float] | list[int]]:
    indices = vector.get("indices", []) if isinstance(vector, dict) else []
    values = vector.get("values", []) if isinstance(vector, dict) else []
    sanitized_pairs = []
    for index, value in zip(indices, values):
        numeric_value = float(value)
        if numeric_value == 0:
            continue
        sanitized_pairs.append((int(index), numeric_value))
    sanitized_pairs.sort(key=lambda item: item[0])
    return {
        "indices": [index for index, _ in sanitized_pairs],
        "values": [value for _, value in sanitized_pairs],
    }


def slugify(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def words(text: str) -> list[str]:
    return re.findall(r"\S+", text)


def strip_markdown(text: str) -> str:
    text = re.sub(r"```.*?```", " ", text, flags=re.S)
    text = re.sub(r"`([^`]*)`", r"\1", text)
    text = re.sub(r"!\[[^\]]*\]\([^)]+\)", " ", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"^#+\s*", "", text, flags=re.M)
    text = re.sub(r"[>*_~-]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def parse_front_matter(text: str) -> tuple[dict[str, Any], str]:
    if not text.startswith("---"):
        return {}, text
    parts = text.split("---", 2)
    if len(parts) < 3:
        return {}, text
    raw_front_matter = parts[1]
    body = parts[2].strip()
    try:
        parsed = yaml.safe_load(raw_front_matter) or {}
        if not isinstance(parsed, dict):
            parsed = {}
    except yaml.YAMLError:
        parsed = {}
    return parsed, body


def chunk_text(text: str, size: int = CHUNK_WORDS) -> list[str]:
    tokens = words(strip_markdown(text))
    if not tokens:
        return []
    return [" ".join(tokens[idx:idx + size]) for idx in range(0, len(tokens), size)]


def summarize_chunk(text: str, word_limit: int = 28) -> str:
    tokens = words(strip_markdown(text))
    if not tokens:
        return ""
    summary = " ".join(tokens[:word_limit]).strip()
    return summary


def embed_batch(
    client: httpx.Client,
    api_key: str,
    model: str,
    items: list[dict[str, str]],
    output_dimensionality: int | None,
) -> list[list[float]]:
    def _request():
        requests = []
        for item in items:
            request_payload = {
                "model": model,
                "content": {"parts": [{"text": item["text"]}]},
                "taskType": "RETRIEVAL_DOCUMENT",
                "title": item["title"],
            }
            if output_dimensionality:
                request_payload["outputDimensionality"] = output_dimensionality
            requests.append(request_payload)
        response = client.post(
            f"https://generativelanguage.googleapis.com/v1beta/{model}:batchEmbedContents",
            headers={
                "x-goog-api-key": api_key,
                "Content-Type": "application/json",
            },
            json={
                "requests": requests,
            },
        )
        response.raise_for_status()
        return response

    response = call_gemini_with_backoff(_request)
    payload = response.json()
    embeddings = payload.get("embeddings") or []
    if len(embeddings) != len(items):
        raise RuntimeError("Gemini batch embedding response count mismatch.")
    vectors = []
    for embedding in embeddings:
        values = embedding.get("values")
        if not values:
            raise RuntimeError("Gemini batch embedding returned no values.")
        vectors.append(sanitize_dense_vector(values))
    return vectors


def embed_documents(
    client: httpx.Client,
    api_key: str,
    model: str,
    documents: list[dict[str, Any]],
    output_dimensionality: int | None,
) -> list[list[float]]:
    try:
        return embed_batch(
            client,
            api_key,
            model,
            [{"title": doc["title"], "text": doc["fulltext"]} for doc in documents],
            output_dimensionality,
        )
    except Exception as exc:
        if is_rate_limit_error(exc):
            raise
        if len(documents) == 1:
            raise

    vectors: list[list[float]] = []
    for document in documents:
        vectors.extend(
            embed_batch(
                client,
                api_key,
                model,
                [{"title": document["title"], "text": document["fulltext"]}],
                output_dimensionality,
            )
        )
    return vectors


def is_rate_limit_error(exc: Exception) -> bool:
    response = getattr(exc, "response", None)
    if response is not None and getattr(response, "status_code", None) == 429:
        return True
    message = str(exc).lower()
    return any(token in message for token in ["429", "rate limit", "resource_exhausted", "too many requests"])


def is_retryable_gemini_error(exc: Exception) -> bool:
    if is_rate_limit_error(exc):
        return True
    response = getattr(exc, "response", None)
    status_code = getattr(response, "status_code", None)
    if isinstance(status_code, int) and status_code in {500, 502, 503, 504}:
        return True
    return isinstance(exc, (httpx.TimeoutException, httpx.RequestError))


def retry_after_seconds(exc: Exception) -> float | None:
    response = getattr(exc, "response", None)
    headers = getattr(response, "headers", None)
    if not headers:
        return None
    raw_value = headers.get("Retry-After") or headers.get("retry-after")
    if raw_value is None:
        return None
    try:
        parsed = float(raw_value)
    except (TypeError, ValueError):
        return None
    return parsed if parsed >= 0 else None


def gemini_error_detail(exc: Exception) -> str:
    response = getattr(exc, "response", None)
    if response is None:
        return str(exc)
    try:
        payload = response.json()
    except Exception:
        return str(exc)
    error = payload.get("error", {}) if isinstance(payload, dict) else {}
    if not isinstance(error, dict):
        return str(exc)
    status = str(error.get("status", "")).strip()
    message = str(error.get("message", "")).strip()
    return ": ".join(part for part in [status, message] if part) or str(exc)


def call_gemini_with_backoff(
    fn,
    *,
    max_retries: int | None = None,
    base_delay_seconds: float | None = None,
    max_delay_seconds: float | None = None,
    success_delay_seconds: float | None = None,
    sleep_fn=time.sleep,
    random_fn=random.uniform,
):
    max_retries = max_retries or parse_optional_int(os.getenv("GEMINI_MAX_RETRIES")) or DEFAULT_MAX_RETRIES
    if base_delay_seconds is None:
        base_delay_seconds = (
            parse_optional_float(os.getenv("GEMINI_RETRY_BASE_SECONDS"))
            if os.getenv("GEMINI_RETRY_BASE_SECONDS") is not None
            else DEFAULT_RATE_LIMIT_RETRY_SECONDS
        )
    if max_delay_seconds is None:
        max_delay_seconds = (
            parse_optional_float(os.getenv("GEMINI_RETRY_MAX_SECONDS"))
            if os.getenv("GEMINI_RETRY_MAX_SECONDS") is not None
            else DEFAULT_MAX_RETRY_DELAY_SECONDS
        )
    if success_delay_seconds is None:
        success_delay_seconds = (
            parse_optional_float(os.getenv("GEMINI_API_CALL_DELAY_SECONDS"))
            if os.getenv("GEMINI_API_CALL_DELAY_SECONDS") is not None
            else DEFAULT_API_CALL_DELAY_SECONDS
        )

    base_delay_seconds = DEFAULT_RATE_LIMIT_RETRY_SECONDS if base_delay_seconds is None else base_delay_seconds
    max_delay_seconds = DEFAULT_MAX_RETRY_DELAY_SECONDS if max_delay_seconds is None else max_delay_seconds
    success_delay_seconds = DEFAULT_API_CALL_DELAY_SECONDS if success_delay_seconds is None else success_delay_seconds

    last_error = None
    for attempt in range(1, max_retries + 1):
        try:
            result = fn()
            if success_delay_seconds > 0:
                sleep_fn(success_delay_seconds)
            return result
        except Exception as exc:
            last_error = exc
            if not is_retryable_gemini_error(exc) or attempt == max_retries:
                raise
            server_delay = retry_after_seconds(exc)
            exponential_delay = min(base_delay_seconds * (2 ** (attempt - 1)), max_delay_seconds)
            wait_floor = max(server_delay or 0.0, exponential_delay)
            jitter = random_fn(0.0, min(max(wait_floor * 0.2, 0.0), 10.0))
            wait_seconds = min(wait_floor + jitter, max_delay_seconds)
            detail = gemini_error_detail(exc)
            print(
                f"Gemini request failed with a retryable error ({detail}). "
                f"Waiting {wait_seconds:.1f}s before retry {attempt + 1}/{max_retries}..."
            )
            sleep_fn(wait_seconds)
    raise last_error


def summarize_run(client: httpx.Client, api_key: str, index_name: str, namespace: str, documents: list[dict[str, Any]]) -> str:
    counts: dict[str, int] = {}
    for document in documents:
        counts[document["type"]] = counts.get(document["type"], 0) + 1

    summary_prompt = (
        "Summarize this indexing run in under 45 words for a developer console.\n"
        f"Index: {index_name}\n"
        f"Namespace: {namespace}\n"
        f"Document count: {len(documents)}\n"
        f"Type counts: {json.dumps(counts)}"
    )
    model_name = SUMMARY_MODEL.replace("models/", "")
    response = call_gemini_with_backoff(
        lambda: _generate_summary_request(client, api_key, model_name, summary_prompt)
    )
    payload = response.json()
    candidates = payload.get("candidates") or []
    if not candidates:
        raise RuntimeError("Gemini summary returned no candidates.")
    parts = candidates[0].get("content", {}).get("parts", [])
    return "\n".join(part.get("text", "") for part in parts if part.get("text")).strip()


def _generate_summary_request(client: httpx.Client, api_key: str, model_name: str, summary_prompt: str) -> httpx.Response:
    response = client.post(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent",
        headers={
            "x-goog-api-key": api_key,
            "Content-Type": "application/json",
        },
        json={
            "contents": [{"role": "user", "parts": [{"text": summary_prompt}]}],
            "generationConfig": {"temperature": 0.2, "maxOutputTokens": 120},
        },
    )
    response.raise_for_status()
    return response


def page_url_for_path(path: Path) -> str:
    relative_path = path.relative_to(ROOT)
    if relative_path.name == "index.html":
        parent = relative_path.parent.as_posix()
        if not parent or parent == ".":
            return normalize_public_url("/")
        return normalize_public_url(f"/{parent}/")
    return normalize_public_url(f"/{relative_path.as_posix()}")


def build_page_documents() -> list[dict[str, Any]]:
    page_paths: list[Path] = []
    seen_paths: set[Path] = set()
    for relative_path in PAGE_PATHS:
        absolute_path = ROOT / relative_path
        if absolute_path.exists() and absolute_path not in seen_paths:
            seen_paths.add(absolute_path)
            page_paths.append(absolute_path)
    for pattern in PAGE_GLOBS:
        for absolute_path in sorted(ROOT.glob(pattern)):
            if absolute_path.exists() and absolute_path not in seen_paths:
                seen_paths.add(absolute_path)
                page_paths.append(absolute_path)

    documents = []
    for path in page_paths:
        extractor = HtmlTextExtractor()
        extractor.feed(path.read_text(encoding="utf-8"))

        title = extractor.title or path.parent.name.replace("-", " ").title() or "Page"
        summary = extractor.meta_description or summarize_chunk(extractor.text)
        url = normalize_public_url(extractor.canonical_url or page_url_for_path(path), page_url_for_path(path))
        source_text = " ".join(part for part in [title, summary, extractor.text] if part)
        chunks = chunk_text(source_text)
        if not chunks:
            continue

        relative_path = path.relative_to(ROOT).as_posix()
        page_slug = slugify(relative_path.replace("/", "-").replace(".html", ""))
        for chunk_index, chunk in enumerate(chunks):
            documents.append(
                {
                    "id": f"page-{page_slug}-{chunk_index}",
                    "title": title,
                    "url": url,
                    "type": "page",
                    "summary": summary,
                    "chunk_text": chunk,
                    "fulltext": f"{title}\n{chunk}",
                }
            )
    return documents


def build_blog_documents() -> list[dict[str, Any]]:
    documents = []
    for path in sorted(POSTS_DIR.glob("*.md")):
        front_matter, body = parse_front_matter(path.read_text(encoding="utf-8"))
        slug = path.stem.split("-", 3)[-1]
        title = front_matter.get("title") or slug.replace("-", " ").title()
        url = post_url_from_front_matter(front_matter, slug)
        date = str(front_matter.get("date", "")).strip()
        description = str(front_matter.get("description", "")).strip()
        summary = str(front_matter.get("summary", "")).strip()
        topic = str(front_matter.get("topic", "")).strip()
        categories = front_matter.get("categories") or []
        tags = front_matter.get("tags") or []
        if isinstance(categories, str):
            categories = [categories]
        if isinstance(tags, str):
            tags = [tags]
        chunks = chunk_text(
            " ".join(
                [
                    title,
                    date,
                    description,
                    summary,
                    topic.replace("-", " "),
                    " ".join(categories),
                    " ".join(tags),
                    body,
                ]
            )
        )
        for chunk_index, chunk in enumerate(chunks):
            documents.append(
                {
                    "id": f"blog-{slug}-{chunk_index}",
                    "title": title,
                    "url": url,
                    "type": "blog",
                    "date": date,
                    "topic": topic,
                    "tags": tags,
                    "summary": summary or description or summarize_chunk(chunk),
                    "chunk_text": chunk,
                    "fulltext": f"{title}\n{chunk}",
                }
            )
    return documents


def build_lab_documents(lab_path: Path) -> list[dict[str, Any]]:
    payload = json.loads(lab_path.read_text(encoding="utf-8"))
    documents = []
    for item in payload:
        title = item["title"]
        url = normalize_public_url(item.get("url"), "/ideas/")
        source_text = " ".join(
            [
                title,
                item.get("summary", ""),
                item.get("business_hook", ""),
                " ".join(item.get("tags", [])),
            ]
        )
        chunks = chunk_text(source_text)
        for chunk_index, chunk in enumerate(chunks):
            documents.append(
                {
                    "id": f"lab-{slugify(title)}-{chunk_index}",
                    "title": title,
                    "url": url,
                    "type": "lab",
                    "summary": item.get("summary", "") or item.get("business_hook", "") or summarize_chunk(chunk),
                    "chunk_text": chunk,
                    "fulltext": f"{title}\n{chunk}",
                }
            )
    return documents


def infer_type_from_filename(path: Path) -> str:
    name = path.stem.lower()
    if "lab" in name or "idea" in name:
        return "lab"
    if "experience" in name:
        return "experience"
    if "skill" in name:
        return "skills"
    if "coursework" in name:
        return "coursework"
    if "report" in name:
        return "report"
    if "project" in name:
        return "project"
    if "resume" in name:
        return "resume"
    return "data"


def text_from_json_item(item: dict[str, Any]) -> str:
    fragments = []
    priority_keys = [
        "title",
        "summary",
        "description",
        "one_liner",
        "business_hook",
        "motivation",
        "proposed_approach",
        "potential_impact",
        "course",
        "term",
        "role",
        "org",
        "time",
        "subtitle",
        "status",
        "location",
        "ip_note",
    ]
    for key in priority_keys:
        value = item.get(key)
        if isinstance(value, str) and value.strip():
            fragments.append(value.strip())
    for key, value in item.items():
        if key in priority_keys:
            continue
        if isinstance(value, list):
            flattened = []
            for entry in value:
                if isinstance(entry, str):
                    flattened.append(entry.strip())
                elif isinstance(entry, dict):
                    flattened.extend(str(v).strip() for v in entry.values() if str(v).strip())
            if flattened:
                fragments.append(" ".join(flattened))
        elif isinstance(value, dict):
            flattened = [str(v).strip() for v in value.values() if str(v).strip()]
            if flattened:
                fragments.append(" ".join(flattened))
        elif isinstance(value, str) and value.strip():
            fragments.append(value.strip())
    return " ".join(fragment for fragment in fragments if fragment)


def build_data_documents(data_dir: Path) -> list[dict[str, Any]]:
    documents = []
    seen_urls: set[tuple[str, str]] = set()
    for path in sorted(data_dir.glob("*.json")):
        if path.name == "aegis_rag_context.json":
            continue
        payload = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(payload, list):
            continue

        inferred_type = infer_type_from_filename(path)
        for idx, item in enumerate(payload):
            if not isinstance(item, dict):
                continue

            title = item.get("title") or item.get("role") or f"{path.stem}-{idx}"
            url = normalize_public_url(item.get("url") or item.get("link"), f"/{path.stem.replace('_', '-')}/")
            dedupe_key = (title, url)
            if dedupe_key in seen_urls:
                continue
            seen_urls.add(dedupe_key)

            source_text = text_from_json_item(item)
            if not source_text.strip():
                continue

            chunks = chunk_text(source_text)
            if not chunks:
                continue

            for chunk_index, chunk in enumerate(chunks):
                summary = (
                    item.get("summary")
                    or item.get("description")
                    or item.get("business_hook")
                    or item.get("one_liner")
                    or summarize_chunk(chunk)
                )
                documents.append(
                    {
                        "id": f"{path.stem}-{slugify(title)}-{chunk_index}",
                        "title": title,
                        "url": url,
                        "type": inferred_type,
                        "date": str(item.get("date", "")).strip(),
                        "tags": item.get("tags", []),
                        "summary": summary,
                        "chunk_text": chunk,
                        "fulltext": f"{title}\n{chunk}",
                    }
                )
    return documents


def build_context_file_documents(context_file: Path) -> list[dict[str, Any]]:
    payload = json.loads(context_file.read_text(encoding="utf-8"))
    if not isinstance(payload, list):
        raise RuntimeError(f"Manual context file must contain a JSON list: {context_file}")

    documents = []
    for idx, item in enumerate(payload):
        if not isinstance(item, dict):
            continue

        title = item.get("title") or f"{context_file.stem}-{idx}"
        url = normalize_public_url(item.get("url") or item.get("link"), "/")
        source_text = text_from_json_item(item)
        if not source_text.strip():
            continue

        for chunk_index, chunk in enumerate(chunk_text(source_text)):
            documents.append(
                {
                    "id": f"{context_file.stem}-{slugify(title)}-{chunk_index}",
                    "title": title,
                    "url": url,
                    "type": item.get("type") or "manual_context",
                    "date": str(item.get("date", "")).strip(),
                    "tags": item.get("tags", []),
                    "summary": item.get("summary") or item.get("description") or summarize_chunk(chunk),
                    "chunk_text": chunk,
                    "fulltext": f"{title}\n{chunk}",
                }
            )
    return documents


def document_priority(document: dict[str, Any]) -> int:
    searchable = " ".join(
        str(document.get(key, ""))
        for key in ("title", "summary", "url", "type", "chunk_text")
    ).lower()
    score = {
        "project": 92,
        "experience": 90,
        "skills": 86,
        "report": 82,
        "coursework": 76,
        "page": 72,
        "resume": 68,
        "blog": 62,
        "lab": 56,
        "data": 24,
    }.get(str(document.get("type", "")).lower(), 20)
    if any(token in searchable for token in ["result", "improved", "reduced", "delivered", "deployed", "validated"]):
        score += 22
    if any(char.isdigit() for char in searchable):
        score += 12
    if any(token in searchable for token in ["evaluation", "benchmark", "experiment", "calibration", "data quality"]):
        score += 16
    if any(token in searchable for token in ["python", "sql", "machine learning", "analytics", "rag", "power bi"]):
        score += 10
    if any(host in searchable for host in PORTFOLIO_HOSTS):
        score += 8
    return score


def prioritize_documents(documents: list[dict[str, Any]], max_documents: int) -> list[dict[str, Any]]:
    ranked = sorted(
        documents,
        key=lambda document: (
            -document_priority(document),
            str(document.get("type", "")),
            str(document.get("title", "")),
            str(document.get("id", "")),
        ),
    )

    title_counts: dict[tuple[str, str], int] = {}
    breadth_limited = []
    for document in ranked:
        source_type = str(document.get("type", "data")).lower()
        title_key = (source_type, str(document.get("title", "")).lower())
        title_limit = MAX_CHUNKS_PER_TITLE.get(source_type, 1)
        if title_counts.get(title_key, 0) >= title_limit:
            continue
        title_counts[title_key] = title_counts.get(title_key, 0) + 1
        breadth_limited.append(document)

    if len(breadth_limited) <= max_documents:
        return breadth_limited

    selected = []
    selected_ids: set[str] = set()
    for source_type, quota in SOURCE_QUOTAS.items():
        source_documents = [
            document
            for document in breadth_limited
            if str(document.get("type", "data")).lower() == source_type
        ]
        for document in source_documents[:quota]:
            if len(selected) >= max_documents:
                return selected
            document_id = str(document.get("id", ""))
            selected.append(document)
            selected_ids.add(document_id)

    for document in breadth_limited:
        if len(selected) >= max_documents:
            break
        document_id = str(document.get("id", ""))
        if document_id in selected_ids:
            continue
        selected.append(document)
        selected_ids.add(document_id)
    return selected


def quota_skip_enabled() -> bool:
    return parse_bool(os.getenv("ALLOW_INGEST_QUOTA_SKIP", "true"))


def main() -> None:
    load_dotenv(Path(__file__).resolve().parent / ".env")

    gemini_api_key = require_env("GEMINI_API_KEY")
    pinecone_api_key = require_env("PINECONE_API_KEY")
    pinecone_host = require_env("PINECONE_HOST")
    pinecone_index_name = os.getenv("PINECONE_INDEX") or "portfolio-index"
    pinecone_namespace = os.getenv("PINECONE_NAMESPACE") or "portfolio"
    prune_stale_vectors = parse_bool(os.getenv("PINECONE_PRUNE_STALE_VECTORS")) or parse_bool(
        os.getenv("PINECONE_RESET_NAMESPACE")
    )
    data_dir = Path(os.getenv("DATA_DIR", str(DEFAULT_DATA_DIR))).resolve()
    embed_model = os.getenv("GEMINI_EMBED_MODEL", DEFAULT_EMBED_MODEL)
    embed_dimensions = parse_optional_int(os.getenv("GEMINI_EMBED_DIMENSIONS"))
    embed_batch_size = parse_optional_int(os.getenv("GEMINI_EMBED_BATCH_SIZE")) or DEFAULT_EMBED_BATCH_SIZE
    max_documents = parse_optional_int(os.getenv("MAX_INGEST_DOCUMENTS")) or DEFAULT_MAX_INGEST_DOCUMENTS
    manual_context_file = os.getenv("MANUAL_CONTEXT_FILE")

    if manual_context_file:
        documents = build_context_file_documents(Path(manual_context_file).resolve())
    else:
        documents = build_page_documents() + build_blog_documents() + build_data_documents(data_dir)
    if not documents:
        raise RuntimeError("No documents were generated for ingestion.")
    original_document_count = len(documents)
    documents = prioritize_documents(documents, max_documents)
    if len(documents) != original_document_count:
        print(f"Prioritized {len(documents)} of {original_document_count} generated documents for ingestion.")
    corpus = [doc["chunk_text"] for doc in documents]
    bm25 = BM25Encoder().fit(corpus)

    client = Pinecone(api_key=pinecone_api_key)
    index = client.Index(host=pinecone_host)
    document_ids = [str(document["id"]) for document in documents]
    existing_vectors = fetch_existing_vectors(index, pinecone_namespace, document_ids)
    dense_vectors_by_id, pending_documents, legacy_reuse_count = partition_embeddings(
        documents,
        existing_vectors,
        embed_model,
        embed_dimensions,
    )
    print(
        f"Reusing {len(dense_vectors_by_id)} existing dense embeddings "
        f"({legacy_reuse_count} migrated from legacy metadata); "
        f"embedding {len(pending_documents)} new or changed documents."
    )

    with httpx.Client(timeout=30.0) as gemini_client:
        try:
            for start in range(0, len(pending_documents), embed_batch_size):
                batch_docs = pending_documents[start:start + embed_batch_size]
                dense_vectors = embed_documents(
                    gemini_client,
                    gemini_api_key,
                    embed_model,
                    batch_docs,
                    embed_dimensions,
                )
                for document, dense_vector in zip(batch_docs, dense_vectors):
                    dense_vectors_by_id[str(document["id"])] = dense_vector
        except Exception as exc:
            if is_rate_limit_error(exc) and quota_skip_enabled():
                print(
                    "::warning::Gemini embedding quota is currently rate-limited. "
                    f"Could not embed {len(pending_documents)} new or changed documents; "
                    "skipped Pinecone reconciliation and left the existing portfolio index intact."
                )
                return
            raise

        vectors = []
        for document in documents:
            document_id = str(document["id"])
            dense_vector = dense_vectors_by_id.get(document_id)
            if dense_vector is None:
                raise RuntimeError(f"No dense embedding available for document: {document_id}")
            sparse_vector = sanitize_sparse_vector(bm25.encode_documents(document["chunk_text"]))
            vectors.append(
                {
                    "id": document_id,
                    "values": dense_vector,
                    "sparse_values": sparse_vector,
                    "metadata": {
                        "title": document["title"],
                        "url": document["url"],
                        "type": document["type"],
                        "source": document["type"],
                        "date": document.get("date", ""),
                        "topic": document.get("topic", ""),
                        "tags": document.get("tags", []),
                        "summary": document.get("summary", ""),
                        "chunk_text": document["chunk_text"],
                        "embedding_model": embed_model,
                        "embedding_dimensions": len(dense_vector),
                        "embedding_fingerprint": embedding_fingerprint(
                            document,
                            embed_model,
                            embed_dimensions,
                        ),
                    },
                }
            )

        stale_count = reconcile_pinecone_index(
            index,
            pinecone_namespace,
            vectors,
            prune_stale=prune_stale_vectors,
        )

        print(
            f"Upserted {len(vectors)} vectors to Pinecone index '{pinecone_index_name}' "
            f"using host '{pinecone_host}' in namespace '{pinecone_namespace}'; "
            f"pruned {stale_count} stale vectors after the replacement set was accepted."
        )
        try:
            print(summarize_run(gemini_client, gemini_api_key, pinecone_index_name, pinecone_namespace, documents))
        except Exception as exc:
            print(f"Run summary skipped: {exc}")


if __name__ == "__main__":
    main()
