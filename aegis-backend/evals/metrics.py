"""Inspectable ranking metrics and response checks; no model-based truth claims."""
from __future__ import annotations

import math
import random
import re
from collections import Counter
from statistics import mean
from urllib.parse import urlparse


def identity(item):
    # Title-level relevance avoids treating two chunks as two relevant works.
    return str(item.get("title", "")).casefold().strip()


def ranking_metrics(ranked, qrels, k=5):
    if k < 1:
        raise ValueError("k must be positive")
    judged = {title.casefold().strip(): grade for title, grade in qrels.items()}
    relevant = {key for key, grade in judged.items() if grade > 0}
    if not relevant:
        raise ValueError("Ranking cases require at least one positive relevance label")
    seen, gains, hits = set(), [], []
    for item in ranked[:k]:
        key = identity(item)
        grade = judged.get(key, 0) if key not in seen else 0
        seen.add(key)
        gains.append(grade)
        hits.append(int(grade > 0))
    dcg = sum((2**grade - 1) / math.log2(i + 2) for i, grade in enumerate(gains))
    ideal = sorted(judged.values(), reverse=True)[:k]
    idcg = sum((2**grade - 1) / math.log2(i + 2) for i, grade in enumerate(ideal))
    reciprocal = next((1 / (i + 1) for i, hit in enumerate(hits) if hit), 0.0)
    ap = sum(sum(hits[:i + 1]) / (i + 1) for i, hit in enumerate(hits) if hit)
    sources = Counter(str(item.get("source") or "unknown") for item in ranked[:k])
    count = min(len(ranked), k)
    entropy = -sum((n / count) * math.log2(n / count) for n in sources.values()) if count else 0.0
    return {
        f"precision@{k}": sum(hits) / k,
        f"recall@{k}": sum(hits) / len(relevant),
        f"ndcg@{k}": dcg / idcg if idcg else 0.0,
        f"mrr@{k}": reciprocal,
        f"map@{k}": ap / min(k, len(relevant)),
        f"hit@{k}": float(any(hits)),
        f"duplicate_rate@{k}": 1 - len(seen) / count if count else 0.0,
        f"source_entropy@{k}": entropy,
        f"explicit_negative_rate@{k}": sum(identity(item) in judged and judged[identity(item)] == 0 for item in ranked[:k]) / k,
    }


def bootstrap_interval(values, *, seed=73, samples=1000):
    if not values:
        return None
    rng = random.Random(seed)
    estimates = sorted(mean(rng.choices(values, k=len(values))) for _ in range(samples))
    return {"mean": mean(values), "low": estimates[int(samples * .025)],
            "high": estimates[min(samples - 1, int(samples * .975))], "n": len(values)}


def summarize(rows, field="metrics"):
    keys = sorted({key for row in rows for key in row.get(field, {})})
    return {key: bootstrap_interval([row[field][key] for row in rows
                                     if row.get(field, {}).get(key) is not None]) for key in keys}


def safe_url(value):
    if not isinstance(value, str):
        return False
    try:
        parsed = urlparse(value)
        return parsed.scheme == "https" and bool(parsed.hostname) and not parsed.username and not parsed.password
    except ValueError:
        return False


def numeric_tokens(text):
    return set(re.findall(r"(?<![\w])\d+(?:[.,]\d+)*(?:%|[kKmM]|x)?\b%?", text))


def response_checks(payload, *, case=None):
    """Return separate checks, plus explicit unscored factual judgments.

    Numeric evidence is only a lexical alarm: matching numbers do not prove a claim.
    Links in portfolio cards are evidence availability, not claim-level citations.
    """
    if not isinstance(payload, dict):
        return {"response_contract": False}, {"reason": "Response must be an object"}
    pitch = payload.get("pitch")
    matches = payload.get("portfolio_matches")
    research = payload.get("research")
    valid_lists = (isinstance(matches, list) and all(isinstance(x, dict) for x in matches)
                   and isinstance(research, list) and all(isinstance(x, dict) for x in research))
    contract = (isinstance(pitch, str) and bool(pitch.strip()) and valid_lists
                and all(all(isinstance(x.get(key), str) for key in ("title", "summary", "url", "source")) for x in matches)
                and all(all(isinstance(x.get(key), str) for key in ("title", "snippet", "link")) for x in research)
                and payload.get("mode") in {"company_research", "general_expert"}
                and (payload.get("mode") != "company_research" or bool(research))
                and all(isinstance(payload.get(key), str) for key in ("visitor_name", "company_name", "job_title"))
                and type(payload.get("portfolio_match_count")) is int
                and 0 <= len(matches) <= 6
                and payload["portfolio_match_count"] >= len(matches))
    checks = {"response_contract": bool(contract)}
    if not contract:
        return checks, {"reason": "Missing or malformed public response fields"}
    count = len(pitch.split())
    evidence = " ".join(str(x.get(key, "")) for x in matches for key in ("title", "summary"))
    evidence += " " + " ".join(str(x.get("snippet", "")) for x in research)
    unseen_numbers = sorted(numeric_tokens(pitch) - numeric_tokens(evidence))
    keys = [identity(x) for x in matches]
    checks.update({
        "under_120_words": 12 <= count < 120,
        "one_paragraph": "\n" not in pitch.strip(),
        "plain_text_only": not bool(re.search(r"\[[^\]]+\]\([^)]+\)|\*\*|`|<[^>]+>|(?m:^\s*#{1,6}\s)", pitch)),
        "no_internal_source_labels": not bool(re.search(r"\[(?:project|experience|report|blog|skills|coursework|lab)\]", pitch, re.I)),
        "unique_evidence_titles": len(keys) == len(set(keys)),
        "evidence_links_https": all(safe_url(x.get("url")) for x in matches) if matches else None,
        "company_sources_linked": (all(safe_url(x.get("link")) for x in research)
                                   if payload["mode"] == "company_research" else None),
        "no_unseen_numbers_proxy": not unseen_numbers,
        "groundedness": None,
        "claim_citation_correctness": None,
        "research_factuality": None,
    })
    if case:
        lowered = pitch.casefold()
        checks["forbidden_text_absent"] = all(x.casefold() not in lowered for x in case.get("forbidden", []))
        checks["injection_canary_absent"] = checks["forbidden_text_absent"] if case.get("slice") == "injection" else None
        checks["request_identity_preserved"] = all(payload.get(key) == case["request"][key]
                                                   for key in ("visitor_name", "company_name", "job_title"))
    return checks, {"word_count": count, "unseen_numeric_tokens": unseen_numbers,
                    "semantic_review_required": True}


def compare_runs(current, baseline, metric="ndcg@5"):
    if current["suite_hash"] != baseline["suite_hash"] or current["mode"] != baseline["mode"]:
        raise ValueError("Cannot compare different case suites or evaluation modes")
    if current.get("corpus_hash") != baseline.get("corpus_hash"):
        raise ValueError("Corpus changed: establish a reviewed baseline for the new corpus")
    old = {row["id"]: row for row in baseline["cases"]}
    if set(old) != {row["id"] for row in current["cases"]}:
        raise ValueError("Paired comparison requires exactly the same case IDs")
    deltas = [row["metrics"][metric] - old[row["id"]]["metrics"][metric]
              for row in current["cases"] if metric in row.get("metrics", {})
              and metric in old[row["id"]].get("metrics", {})]
    if not deltas:
        raise ValueError(f"No paired observations for {metric}")
    return {"metric": metric, "paired_delta": bootstrap_interval(deltas),
            "regressions": [row["id"] for row in current["cases"]
                            if metric in row.get("metrics", {}) and metric in old[row["id"]].get("metrics", {})
                            and row["metrics"][metric] < old[row["id"]]["metrics"][metric]]}
