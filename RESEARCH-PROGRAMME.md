# Vishn AI Research Programme

**Version:** 0.2  
**Status:** Research programme; hypotheses are not findings.

## Purpose

Develop and test mechanisms for business-operations intelligence that can construct and maintain operational state, identify consequential changes, coordinate bounded specialist processes, and verify the effects of permitted work.

The central question is whether a system can move from incomplete, changing evidence to a justified decision and verified operational result while respecting authority and resource constraints.

## Research thesis

A capable operational intelligence system may require explicit state, typed evidence, provenance-aware memory, control policies, task lifecycle management, coordination, independent verification and feedback. This is a thesis to test, not an established claim that a particular architecture is necessary or novel.

## Questions

### RQ1 — Operational state
What representation preserves distinctions between observed events, verified facts, assumptions, commitments, decisions, actions and outcomes while remaining revisable?

### RQ2 — Coordination
When does specialist decomposition improve quality, latency or cost against a single-process baseline? What coordination overhead and failure propagation does it introduce?

### RQ3 — Verification
Which claims and actions can be checked deterministically? How should the system behave when evidence is missing, conflicting, stale or inaccessible?

### RQ4 — Adaptation
Can prioritisation adapt to feedback and changing conditions without overfitting, amplifying biased feedback or regressing?

### RQ5 — Reliability
How do reliability and utility change under partial failures, delayed events, duplicate inputs, tenant boundaries, rate limits and interrupted execution?

### RQ6 — Operational control
Can a controller bind consequential actions to a versioned evidence state, declared authority, explicit preconditions, execution-time revalidation and observable postconditions without imposing unacceptable blocking or delay?

## Method

1. Define the task and operating assumptions before implementation.
2. Establish deterministic and single-process baselines.
3. Predeclare metrics, splits and failure conditions.
4. Use synthetic data for mechanism tests; use governed real-world data only with appropriate consent, privacy and security controls.
5. Include counter-baselines and competing explanations.
6. Repeat across fixed seeds and report dispersion.
7. Inspect error classes, not only aggregate scores.
8. Preserve code, configuration, generated data, results and source commit.
9. Independently replicate promising results before generalising.

## Evidence hierarchy

- **Level 0 — Proposal:** untested idea or hypothesis.
- **Level 1 — Executable prototype:** code runs; behaviour not adequately evaluated.
- **Level 2 — Controlled experiment:** defined task, baseline, repeatable procedure and measured results.
- **Level 3 — Replicated result:** independent rerun or implementation confirms the result.
- **Level 4 — Operational evidence:** governed deployment with measured outcomes and failure analysis.

A higher level does not follow automatically. Software tests are not scientific validation. Synthetic experiments are not customer evidence.

## Current experiments

- **EXP-001 — Adaptive prioritisation:** compare fixed and feedback-adaptive ranking under a synthetic distribution shift and noisy feedback.
- **EXP-002 — Evidence-bound operational decisions:** compare latest-arrival state, authority-aware decision-time state and evidence-bound execution-time revalidation under delayed and contradictory approval records. Protocol 0.1 demonstrates a synthetic trade-off: fewer false authorisations under a trusted-authority assumption, but lower execution rate. It does not establish real-world reliability or novelty.
- **EXP-003 — Specialist coordination:** compare single-process and specialist decomposition under bounded budgets and injected worker failures.
- **EXP-004 — Persistent operational memory:** test corrections, superseding evidence, delayed events and historical reconstruction.

The sequence is provisional. Results may invalidate assumptions or redirect the programme.

## Publication template

Every report states the research question and hypotheses; prior work and gap; precise model; implementation version; data source or generator; baselines and metrics; statistical procedure; environment, dependencies and seeds; results and uncertainty; error analysis; limitations; next falsifiable test; and reproduction instructions.

## Research integrity

Separate established prior work, reproduced results, hypotheses, experimental observations and conjectures. Never claim novelty from an unexhaustive search. Never describe a synthetic benchmark as customer evidence. Website publication requires sufficient support and a concise statement of uncertainty.
