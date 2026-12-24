# Frontier evaluation harness

This directory contains a dependency-free runner for evaluating model or system adapters against versioned task sets. It is infrastructure, not a benchmark result.

The runner records raw outputs, status, latency and SHA-256 hashes. It does not score answers, decide correctness or infer intelligence. Scoring belongs to a separately versioned rubric and, where judgment is required, blinded reviewers.

## Task format

One JSON object per line:

```json
{"id":"math-001","domain":"mathematics","split":"development","prompt":"A clearly specified task."}
```

Allowed splits are `development`, `validation` and `holdout`. Holdout tasks are rejected unless explicitly enabled for a final evaluation run. Do not put confidential or unreleased holdout tasks in a public repository.

## Adapter contract

Create an ES module that exports a default async function (or named `generate` function):

```js
export default async function generate({ task, signal }) {
  // Call the system under evaluation.
  // Respect AbortSignal where the provider supports it.
  return { text: "The system's answer" };
}
```

The adapter owns provider authentication and must not log secrets. The runner passes one task at a time and does not share evaluation answers with the system.

## Run

```bash
node benchmarks/frontier-eval/runner.mjs \
  --tasks ./tasks.jsonl \
  --adapter ./adapter.mjs \
  --model system-version-identifier \
  --out ./results/run.jsonl
```

For an explicitly authorised final holdout run, add `--allow-holdout`. Never use holdout results to tune the same system version and then report them as an untouched evaluation.

## Interpretation

- A completed response is not a correct response.
- Latency is wall-clock adapter time, not provider compute time.
- A failed task remains in the denominator and must not be silently discarded.
- Hashes support artifact integrity; they do not establish provenance by themselves.
- Compare systems under equivalent prompts, tools, budgets, timeouts and sampling settings.
- Report per-domain results, uncertainty, failures, worst groups and cost. Do not collapse safety-critical failures into a single average.
- Preserve raw outputs and scoring decisions. Keep evaluator identity separate from system identity during blinded review.

The initial harness deliberately contains no tasks and no leaderboard. Dataset design, prior-art review, contamination controls, scorer validation and independent replication are separate research obligations.
