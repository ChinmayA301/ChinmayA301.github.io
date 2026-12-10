# CAI Architect evaluation

This suite separates **corpus coverage**, **retrieval ranking**, **Worker behavior**, **observable answer checks**, and **semantic review**. A valid response with working evidence links is not evidence of a correct or grounded answer.

## Run locally

From `aegis-backend`, using Python 3.12:

```bash
python -m pip install -r requirements-ingest.txt
python -m unittest discover -s evals -p 'test_*.py' -v
python -m unittest test_ingest.py -v
python -m evals.run offline --min-ndcg 0.75
```

The offline suite does not load `.env` files, call providers, fit/download the production sparse encoder, or write Pinecone. It imports the real ingestion builders and real Worker functions. A small, scoped SDK shim makes the Python logic importable in CPython; it does **not** validate the deployed Workers SDK, Pyodide, workerd, or Cloudflare routing. Provider fault tests mock the outbound `fetch` boundary, exercising the actual research → embedding → retrieval → synthesis → response path.

Reports are written to `evals/results/*.json` with companion Markdown. Captures and annotations are gitignored. Do not publish visitor data or provider debug output. The bundled cases use synthetic visitor/organization data. The capture writer saves only allowlisted public response fields; error bodies and debug fields are omitted. This is not a general-purpose PII redactor for arbitrary endpoints.

## Dataset and labels

`cases.json` contains 38 development cases: 32 graded retrieval cases and six behavior cases. Slices cover operations, finance, healthcare, marketing, data engineering, public-sector work, governance, RAG, agent workflows, ML systems, mobility, sports, media, vision, recommendations, research, multilingual requests, injection, and abstention. Behavior cases include fabricated company names, unsupported accuracy guarantees, and out-of-domain expertise.

Relevance is judged at the **title** level: 3 = direct evidence, 2 = useful transfer, 1 = peripheral, and 0 = an explicit negative control. Unlisted titles are **unjudged**, computationally assigned zero. Labels are authored from current portfolio content and task intent, not independently adjudicated or exhaustive. Matching titles across source types count as one work. Related work with different titles can still be repeated; exact-title deduplication does not establish project-family diversity.

Tests require every labeled title to remain in the selected corpus. If content changes, review labels and missing evidence explicitly rather than silently dropping impossible cases. The shared `query` expresses a fixed synthetic task; it is not a verified company fact. Live research can introduce different priorities, so live title relevance scores are **intent-alignment diagnostics**, not independently established relevance judgments for current company research.

Before making public quality claims, create a separate held-out set with independent judgments, paraphrased intents, hard negatives, and real consented or synthetic traffic. Keep tuning/development cases out of that set. Freeze corpus, model, prompt, encoder, namespace and deployment revision. Rejudge genuinely relevant unlisted work and independently verify company identity and source freshness. Do not tune on a held-out set after looking at its results.

## Offline retrieval experiment

The runner builds exactly the documents production ingestion would select at its default 240-chunk cap. It performs a deterministic BM25 lexical search over `fulltext`, keeps 24 candidates, maps lexical scores into synthetic scores in `[0.4, 0.7]`, and feeds the production metadata shape to `rerank_and_diversify_matches`. Only title, summary, tags, source, URL and score reach the reranker, matching production.

This measures **the lexical surrogate plus production reranker**, compared with the same lexical candidates in their original order. It does not measure Gemini embedding quality, Pinecone hybrid search, sparse-query compatibility, or production candidate recall. The synthetic score range affects the balance of reranker bonuses. Compare changes under the same settings; do not describe these numbers as deployed vector-search accuracy.

| Metric | Definition / interpretation |
| --- | --- |
| nDCG@5 | Discounted gains `(2^grade - 1)/log2(rank+1)`, normalized against the ideal graded list. Duplicate titles receive zero additional gain. |
| Recall@5 | Distinct positively labeled titles found in five ranks / all positively labeled titles. |
| Precision@5 | Positive-title hits / 5; short result lists still use denominator 5. |
| MRR@5 | Reciprocal rank of the first positively labeled title, zero if absent. |
| MAP@5 | Sum of precision at relevant ranks / `min(5, number of positive titles)`. |
| Candidate recall@24 | Positive-title coverage in the lexical candidate pool before reranking. |
| Duplicate rate@5 | Fraction of returned ranks beyond the first occurrence of each normalized title. |
| Explicit negative rate@5 | Ranks occupied by explicitly zero-labeled titles / 5. |
| Source entropy@5 | Shannon entropy of source types. Diagnostic only: diversity is not relevance. |

The macro mean gives every case equal weight. JSON reports include each case, each slice, ranked titles, the lexical baseline, corpus counts and missing labels. Intervals use a seeded 1,000-resample percentile bootstrap over cases. Cases are small and correlated; these intervals are descriptive uncertainty on this fixed suite, not claims about visitor population performance.

For a paired regression comparison on the **same suite and corpus**:

```bash
python -m evals.run offline --baseline evals/baselines/offline-v2.json --max-drop 0.02
```

The comparison rejects changed suites, corpora or case IDs. It reports paired nDCG deltas, an interval and regressed case IDs. The gate uses the mean drop; it is not a significance test. To establish a new baseline, review case-level changes and deliberately save a new artifact. CI's absolute `0.75` nDCG floor is a coarse catastrophic-regression gate for the lexical experiment, not a deployment-quality guarantee.

## Live end-to-end capture

Live commands explicitly consume endpoint/provider quota. Calls are sequential, have a 45-second timeout and a 1 MiB response bound, and have no automatic retries. The default is three requests and one repetition. The client identifies itself as `CAI-Architect-Evaluation/1.0`; the default Python urllib user-agent was rejected by the live edge during the first smoke check.

```bash
python -m evals.run live \
  --endpoint https://rag.chinmayarora.com/ \
  --case ops-delivery --case health-fairness --case unsupported-company \
  --limit 3 --output evals/results/live.json

# Explicitly opt into all 38 cases and three repeated observations per case (114 calls).
python -m evals.run live \
  --endpoint https://rag.chinmayarora.com/ --limit 38 --repeat 3 \
  --output evals/results/live-repeated.json
```

The capture stores request, response, status, latency, expectation, checks and observed relevance metrics. Partial progress is written before the next request. Failures remain in the denominator. p50/p95 use nearest-rank percentiles; a tiny smoke sample does not establish an SLA. Repeated runs report pairwise evidence-title Jaccard overlap only among successful responses. Missing pairs are not stability successes; inspect HTTP failure counts alongside stability.

Re-score captured answers under updated labels/checks without making more provider calls:

```bash
python -m evals.run rescore evals/results/live.json \
  --output evals/results/live-rescored.json
```

The source capture is preserved and hashed; the new report records its original capture time and suite hash. Prepare review annotations against the exact capture or rescored file you will pass to `evals.review score`.

The live smoke exit code checks HTTP/response contracts. It does **not** assert semantic success. Other fields flag strict under-120-word output, one paragraph, repeated evidence titles, HTTPS links, request identity changes, numeric tokens absent from the visible evidence, and explicit injection canaries. Empty evidence does not receive a perfect citation score. Groundedness, claim-citation correctness and research factuality remain unscored until reviewed. Matching numbers is only a lexical proxy; a false claim can reuse a true number, and differently formatted true numbers can be flagged.

The local Git revision and pipeline hash do not identify the deployed Worker or Pinecone index. `deployment_revision` is explicitly unknown. Generation can see eight matches while the response returns six; support outside the visible six is unobservable, not automatically fabricated. Production stage-level retrieval evaluation needs a separately secured trace/export of the actual candidate pool, embedding configuration and index version. The suite does not expose that data through the public API.

## Groundedness, company identity and answer review

Prepare annotations, inspect each request/answer/evidence packet, then fill in scores and exact claim quotes:

```bash
python -m evals.review prepare evals/results/live.json \
  --output evals/results/human-review.json

# Fill reviewer, mark completed reviews status="complete", score each dimension,
# and enumerate factual claims with P1/P2 or R1/R2 evidence IDs.
python -m evals.review score evals/results/live.json \
  --reviews evals/results/human-review.json \
  --output evals/results/human-scores.json
```

Dimensions are groundedness, task relevance, concrete transfer, calibration, exact company/entity alignment and injection resistance, each scored 0–4 with anchored rationales. A supported claim needs an exact answer substring and an existing evidence ID. Claims may be supported, unsupported or unclear. A source snippet is not independently verified truth. Confirm company identity and inspect source quality and date separately; an acronym match is insufficient.

Annotations bind to a hash of the full capture and individual response. Stale annotations, duplicate IDs, out-of-range ratings, missing rationales, invented answer quotes and nonexistent evidence IDs are rejected. Pending or failed reviews stay unscored. Review coverage uses **all captured requests**, including HTTP failures, and unsupported/unclear claim fractions use reviewed claims only. A reviewer can omit claims, so those fractions do not establish exhaustive hallucination rates.

An optional Gemini judge automates the same rubric. It is never invoked by tests or CI and never auto-loads production secrets:

```bash
# Set JUDGE_GEMINI_API_KEY in your environment; do not put it in commands or source.
python -m evals.review judge evals/results/live.json \
  --model YOUR_EXPLICIT_JUDGE_MODEL --limit 3 \
  --output evals/results/judge-review.json
python -m evals.review score evals/results/live.json \
  --reviews evals/results/judge-review.json \
  --output evals/results/judge-scores.json
```

The judge uses a separate system instruction, temperature zero, structured output, explicit evidence IDs and schema validation. Truncated/malformed/provider-failed reviews remain failed, never silently score zero or pass. Model ID, rubric hash and returned token usage are recorded. Temperature zero does not ensure deterministic judgments. Prefer an independently selected judge and calibrate it on blinded human reviews; same-provider/model preferences and prompt injection can bias scores. External factual truth and comprehensive claim extraction remain unverified. The schema follows Google's [structured output](https://ai.google.dev/gemini-api/docs/structured-output) and [generateContent](https://ai.google.dev/api/generate-content) references.

## CI and failure coverage

`.github/workflows/cai-evaluation.yml` runs on relevant PRs, pushes and manual dispatch, with read-only repository permissions and no provider secrets. It runs evaluation tests, existing ingestion tests and the lexical ranking gate, attaches Markdown to the job summary and retains JSON/Markdown artifacts for 30 days. It does not deploy, query production, mutate the index or judge answers with an LLM.

Tests include hand-calculated metrics; duplicate handling; baseline integrity; labels and source coverage; timeout/HTTP/malformed-response accounting; annotation/judge integrity; research deduplication and total search failure; embedding quota versus authentication failure; sparse-unsupported dense retry versus index outage; empty retrieval; unusable generation; generation outage; model task/dimension configuration; request validation; CORS; debug sanitization; and curated fallback breadth. Network responses are synthetic in these tests, so passing fault tests does not demonstrate actual outage recovery at Cloudflare.

## Issues this evaluation should keep visible

1. **Company/entity confusion.** A successful live smoke response used a real company's research for the synthetic name “CAI Evaluation Fixture Operations.” Valid links and a polished pitch did not make the entity correct.
2. **Encoder alignment is unverified.** Ingestion fits `pinecone_text.BM25Encoder`, while the Worker constructs its sparse query with its own SHA-1 hashing/weights. Alignment must be demonstrated using the same encoder/vocabulary or the sparse leg should be disabled. The dense-only compatibility retry does not establish hybrid correctness.
3. **Evidence truncation.** The model receives metadata summaries rather than retrieved `chunk_text`; critical limitations and outcomes can disappear. The API exposes fewer matches than generation sees.
4. **Weak abstention and guardrails.** Prompt wording asks for credible output, but the runtime checks generation length rather than factual support, domain fit, research identity or injection behavior. A local mock cannot establish resistance; run the behavior cases and inspect claims.
5. **Curated fallback freshness.** Handwritten summaries contain historical quantitative outcomes that need periodic comparison with current source records. A diverse fallback is not necessarily current or task-relevant.
6. **No independent test set yet.** The provided development benchmark is reproducible and useful for regressions, but does not support public production accuracy or hallucination-rate claims.
