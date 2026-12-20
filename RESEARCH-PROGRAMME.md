# Vishn AI Research Programme

**Version:** 0.1  
**Status:** Programme definition; hypotheses are not findings.

## Purpose

Develop and test mechanisms for business-operations intelligence that can construct and maintain operational state, identify consequential changes, coordinate bounded specialist processes, and verify the effects of permitted work.

The central question is not whether a model can produce a plausible answer. It is whether a system can repeatedly move from incomplete, changing evidence to a justified decision and a verified operational result while respecting authority and resource constraints.

## Research thesis

A capable operational intelligence system requires more than a language-model call or a collection of role prompts. It needs explicit state, typed evidence, memory with provenance, control policies, task lifecycle management, coordination, independent verification and feedback.

This is a research thesis. Each component must be evaluated separately and as part of the complete system.

## Questions

### RQ1 — Operational state
What representation can preserve the distinction between observed events, verified facts, assumptions, commitments, decisions, actions and outcomes while remaining updateable as new evidence arrives?

### RQ2 — Coordination
When does decomposition into specialised workers improve task quality, latency or cost compared with a single-process baseline? What coordination overhead, failure propagation and duplicated work does decomposition introduce?

### RQ3 — Verification
Which claims and actions can be checked deterministically? How should the system behave when evidence is missing, conflicting, stale or inaccessible?

### RQ4 — Adaptation
Can operational prioritisation policies adapt to feedback and changing conditions without overfitting to noisy labels, amplifying biased feedback or regressing on previously reliable cases?

### RQ5 — Reliability
How do reliability and utility change under partial failures, delayed events, duplicate inputs, tenant boundaries, limited context, rate limits and interrupted execution?

## Method

1. Define the task and operational setting before selecting a model or implementation.
2. Establish a simple deterministic baseline.
3. Define metrics, test splits and failure conditions before running experiments.
4. Use synthetic data for controlled mechanism tests; use appropriately governed real-world data only when consent, privacy and security permit.
5. Compare against meaningful baselines, including no-op and single-process alternatives.
6. Repeat experiments across fixed seeds and report dispersion.
7. Inspect error classes, not only aggregate scores.
8. Preserve code, configuration, generated data, raw results and commit references.
9. Replicate promising results in a separate implementation or dataset before making broad claims.

## Evidence hierarchy

- **Level 0 — Proposal:** an idea, design or untested hypothesis.
- **Level 1 — Executable prototype:** code runs, but behaviour has not been evaluated adequately.
- **Level 2 — Controlled experiment:** defined task, baseline, repeatable procedure and measured results.
- **Level 3 — Replicated result:** an independent rerun or distinct implementation confirms the result.
- **Level 4 — Operational evidence:** governed real-world deployment with measured outcomes, failure analysis and appropriate review.

A higher level does not follow automatically from a lower one. A successful software test is not a scientific result. A controlled simulation is not customer evidence.

## Publication template

Every report states the research question and hypotheses; related work and the gap; system description and implementation version; dataset source, generation, split and exclusions; baselines, metrics and statistical procedure; environment, dependencies, seeds and commands; results, uncertainty and error analysis; limitations and threats to validity; and reproduction instructions with source commit.

## Immediate sequence

- **EXP-001:** Test whether feedback-adaptive prioritisation improves ranking quality over a fixed deterministic policy in a controlled synthetic environment, and measure stability under noisy feedback.
- **EXP-002:** Test evidence-carrying operational state under delayed, corrected and contradictory records; compare mutable state, append-only event log, bitemporal ledger, and evidence-bound runtime verification. See the dated research note. The proposed integration is not claimed as novel.
- **EXP-003:** Compare single-process and specialist decomposition under bounded task budgets and injected worker failures.
- **EXP-004:** Evaluate persistent operational memory under corrections, superseding evidence and delayed events.

The sequence is provisional. Results may change the order or invalidate underlying assumptions.
