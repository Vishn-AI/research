# GENESIS-001 — Evidence-Gated Research Runtime

**Status:** G1 implementation; local reproducibility tests included  
**Purpose:** Provide the research programme with a preregistered experiment runner and a tamper-evident local evidence ledger.

GENESIS-001 is the research-side counterpart to the private Genesis workspace API in the Vishn core repository. It is not a general intelligence, a foundation model, or evidence of scientific discovery by itself.

## What is implemented

- A protocol validator requiring a research question, hypothesis, null hypothesis, falsifier, task definition, baseline, candidate, metrics and fixed evaluation seeds.
- A leakage guard that rejects overlap between declared training and evaluation seeds.
- Paired baseline/candidate execution on identical evaluation seeds.
- Independent evaluator adapters for every condition.
- Strict finite-metric validation and separate accounting for verified and unverified runs.
- Per-run hashes for observations and evaluator outputs.
- Descriptive aggregate means, standard errors and paired deltas.
- A local append-only JSONL research ledger with a SHA-256 hash chain, serialized writes, restrictive file permissions and tamper detection.

## Run

Requires Node.js 20 or later.

```bash
node --test GENESIS-001/runtime/research-ledger.test.mjs
```

The runner is an adapter framework. Experiments must supply registered `run` and `evaluate` functions. It does not execute arbitrary model-generated code, grant tool permissions, or treat a teacher's self-assessment as independent verification.

## Four-stage bootstrap boundary

| Stage | Executable foundation | Evidence boundary |
|---|---|---|
| Genesis | Persistent, hash-linked research records and private Genesis workspace API | Persistence and integrity tests; not a complete intelligence substrate |
| Acquisition | Existing private training engine and teacher-provider adapters | Bounded symbolic DSL lesson acquisition; requires credentials for external teachers |
| Independence | Existing teacher-free native evaluation plus GENESIS paired runner | Bounded held-out task performance; not general intelligence |
| Research | Preregistered protocols, paired execution, evidence hashes and research ledger | Reproducible experiments; scientific conclusions still require appropriate baselines and replication |

## Private runtime integration

The private core repository exposes the authenticated Durable Object research workspace through its learning runtime:

- `GET /research`
- `POST /research/objectives`
- `POST /research/hypotheses`
- `POST /research/sources`
- `POST /research/experiments`
- `POST /research/results`
- `POST /research/findings`
- `POST /teach`
- `POST /assessment`

All endpoints require the configured learning-runtime bearer token. Research findings marked `supported` require a recorded result that is explicitly marked verified. That flag records the evaluator's verdict; it does not prove the evaluator is scientifically correct.

## What is not claimed

- No superintelligence or general intelligence.
- No autonomous invention of arbitrary algorithms.
- No teacher-free language or scientific reasoning beyond tested capabilities.
- No mathematical proof of additional physical dimensions or an intelligence outside the implemented system.
- No novelty or superiority claim without prior-art review and independent replication.

## Next research gates

1. Expand the learning substrate beyond the current symbolic transformation DSL.
2. Add genuinely disjoint, multi-domain transfer tasks and stronger baselines.
3. Add blinded human or mechanically independent evaluation where appropriate.
4. Test non-stationarity, noisy observations, adversarial examples and delayed retention.
5. Replicate candidate findings with an independently implemented evaluator.
6. Develop and compare alternative learning architectures rather than assuming transformer or symbolic approaches are final.
