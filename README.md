# Vishn AI Research

Public research record for Vishn AI. Research investigates mechanisms, not marketing claims.

**Central question:** How can an intelligent operational system maintain a grounded model of a changing business, coordinate specialised work and establish whether work produced a correct result?

## Public research boundary

Vishn is part of a larger personal undertaking, AEIOS. AEIOS is private and is not a public research programme or subject of Vishn publications. Public research must be independently intelligible, inspectable and valuable on its own terms. See [PUBLIC-RESEARCH-BOUNDARY.md](PUBLIC-RESEARCH-BOUNDARY.md) for publication rules.

## Programme tracks

1. Competitive intelligence: evidence-based study of existing systems and market developments.
2. Independent intelligence and cybernetics: feedback control, internal state, adaptation and system-level behaviour.
3. Business operations: commitments, transactions, processes, dependencies, exceptions and outcomes.
4. Technical architecture: specialist coordination, memory, data contracts, persistence and execution boundaries.
5. Scientific research: mathematical models, falsifiable hypotheses, reproducible experiments and failure analysis.
6. Commercial intelligence: buyer problems, workflow economics, adoption constraints and measured value.

## Current research areas

- Operational representation: state, events, commitments, evidence, provenance and memory.
- Decision and coordination: decomposition, specialist allocation, scheduling, resource limits and recovery.
- Verification: evidence-grounded claims, action preconditions, postconditions and outcome attribution.
- Adaptation: feedback, policy revision and regression control.
- Evaluation: reliability, calibration, robustness, cost, latency, oversight and reproducibility.
- Self-model integrity: capability declarations, runtime health, unknown-state preservation and bounded adaptation proposals.

## Research notes

- [Programme reset — unified operational intelligence thesis and evidence gates](research-notes/2026-12-21-programme-reset-and-system-thesis.md). A dated system-level specification; identifies current product gaps and defines falsifiable research and engineering gates. No novelty or capability claim.

- [Evidence-carrying operational state — initial literature review and EXP-002 hypothesis](research-notes/2026-12-20-evidence-carrying-operational-state.md). Hypothesis formation; no empirical result or novelty claim.
- [Operational control, evidence and verification — focused literature review and EXP-002 results](research-notes/2026-12-20-operational-control-evidence-verification.md). Synthetic mechanism result; no production claim or novelty claim.
- [Bitemporal evidence projection — EXP-003 counterexample study](research-notes/2026-12-21-bitemporal-evidence-projection.md). Deterministic semantic counterexamples; established temporal-database prior art; no novelty claim.
- [EXP-004 — Correlated evidence and false independence](experiments/EXP-004-correlated-evidence/README.md). Executed synthetic study of how shared upstream provenance changes the value of record-level voting; includes reproducible code, tests, three baselines and explicit limitations.
- [Runtime self-model and guarded adaptation](research-notes/2026-12-21-runtime-self-model-and-guarded-adaptation.md). Engineering increment and testable hypotheses; no consciousness, self-evolution or novelty claim.

## Experiments

- [EXP-001 — Adaptive prioritisation](experiments/EXP-001-adaptive-prioritisation/README.md). Synthetic mechanism simulation; no customer evidence.
- [EXP-002 — Evidence-bound operational decisions](experiments/EXP-002-evidence-bound-decisions/README.md). Synthetic delayed-correction experiment; conservative blocking/throughput trade-off observed.
- [EXP-003 — Bitemporal authority selection](experiments/EXP-003-bitemporal-authority/README.md). Six deterministic semantic cases; demonstrates a stale-authority counterexample, not a performance improvement.
- [EXP-004 — Correlated evidence and false independence](experiments/EXP-004-correlated-evidence/README.md). 100-seed synthetic evaluation; demonstrates a dependence-dependent trade-off between flat and provenance-grouped voting.

## Publication standard

Every experiment must state a falsifiable question, hypotheses, precise task, meaningful baselines, data provenance, executable code, fixed seeds, metrics, uncertainty, failure analysis and limitations.

No synthetic benchmark is a customer result. No prototype is described as autonomous or independent without an operational definition and evidence. No novelty claim is made without a careful prior-art comparison.

## Reproducibility

Use documented commands and accessible dependencies. Preserve deterministic data generation, machine-readable results, runtime environment and source commit. Research may inform implementation; implementation alone does not validate a research hypothesis.
