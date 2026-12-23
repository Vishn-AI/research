# EXP-005 DVE simulator

A deterministic synthetic development harness for the Decision Validity Envelope hypothesis.

## Run

Requires Node.js 20 or later.

```bash
npm test
npm run simulate -- 10000 20261223
```

The simulator compares check-once, evidence-only, authority-only, multi-version optimistic concurrency control, DVE without independent verification, and full DVE.

**Interpretation boundary:** event probabilities are arbitrary development parameters. The simulator is not a realistic workload model, empirical evidence, a confirmatory experiment, or proof of novelty or superiority. Read [MODEL-ASSUMPTIONS.md](MODEL-ASSUMPTIONS.md) before interpreting output.
