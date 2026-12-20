# Vishn AI Research

This repository is the public record of Vishn AI's research programme.

**Research question:** How can an intelligent operational system maintain a grounded model of a changing business, coordinate specialised work and establish whether the work produced a correct result?

The programme studies mechanisms, not marketing claims. Research outputs distinguish hypotheses, methods, experimental observations, interpretations and limitations.

## Programme tracks

The programme runs across six connected tracks:

1. **Competitive intelligence:** examine public evidence about existing operational systems, approaches and market developments. Comparisons must identify their scope and sources; competitor claims are not copied or presented as Vishn research.
2. **Independent intelligence and cybernetics:** investigate feedback control, internal state, adaptation, system-level intelligence and the conditions required for dependable operation.
3. **Business operations research:** study the structure of real business work: commitments, transactions, processes, dependencies, exceptions and operational outcomes.
4. **Technical and architectural research:** investigate system architecture, specialist coordination, memory, data contracts, runtime design, persistence and execution boundaries.
5. **Scientific research:** develop mathematical and formal foundations, falsifiable hypotheses, reproducible experiments, baselines and failure analysis.
6. **Commercial intelligence:** investigate buyer problems, workflow economics, adoption constraints, value measurement and market evidence without treating assumptions as customer validation.

These programme tracks organise the research agenda. The technical research areas below describe the current system questions within that agenda.

## Current technical research areas
1. Operational representation: state, events, commitments, evidence, provenance and memory.
2. Decision and coordination: task decomposition, specialist allocation, scheduling, resource limits and recovery.
3. Verification: evidence-grounded claims, action preconditions, postcondition checks and outcome attribution.
4. Adaptation: feedback, policy revision, learning under distribution shift and regression control.
5. Evaluation: reliability, calibration, robustness, cost, latency, human oversight and reproducibility.

## Current research notes
- [Evidence-carrying operational state — initial literature review and EXP-002 hypothesis](research-notes/2026-12-20-evidence-carrying-operational-state.md). Status: hypothesis formation; no empirical result or novelty claim.

## First experiment
[EXP-001 — Adaptive prioritisation under changing operational conditions](experiments/EXP-001-adaptive-prioritisation/README.md)

This is a controlled synthetic simulation. It is not evidence of production business impact or general intelligence.

## Publication standard
Every experiment must provide a falsifiable question, predeclared hypotheses, precise task definition, meaningful baseline, dataset provenance, executable code, fixed seeds, predefined metrics, uncertainty, failure analysis and explicit limitations.

No synthetic benchmark may be described as a customer result. No prototype may be described as autonomous or independent without an operational definition and evidence.

## Reproducibility
Use documented commands and accessible dependencies. Preserve generated data or deterministic generation code, machine-readable results, runtime environment and source commit.

Research informs the core intelligence system, but implementation does not validate a research hypothesis by itself.
