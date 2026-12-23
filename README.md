# Vishn Research

**Scope:** Scientific research and engineering for AI systems that operate business workflows.

Vishn studies a difficult systems problem: how can an AI system maintain a justified model of a changing organisation, decide what it is safe to do, coordinate work across tools and specialists, and establish that the intended result actually occurred?

The programme is not a collection of AI topics or a claim of general intelligence. Each publication must define a precise problem, engage with prior work, expose its assumptions, compare competent baselines and publish enough evidence for independent scrutiny.

## Research thesis

Operational AI must be evaluated as a closed-loop system, not as a language model response. The system observes a partially visible environment, updates state, selects an intervention or requests more information, executes through fallible tools, verifies the resulting state and handles uncertainty when the outcome cannot be established.

This thesis is a research question. It is not yet a demonstrated capability or a novelty claim.

## Programme

The research programme connects five technical questions:

1. **State and evidence:** How should a system represent facts, events, provenance, time, authority, uncertainty and correction?
2. **Decision and information:** When should it act, inspect, ask for approval or defer?
3. **Coordination:** When does specialist decomposition improve outcomes after overhead and failure propagation?
4. **Execution and verification:** How can it act under retries, partial effects, duplicate delivery and uncertain receipts, then verify postconditions independently?
5. **Adaptation:** How can it change policies from attributable outcomes without overfitting, hiding regressions or expanding permissions?

## Current research record

| Work | Status | Evidence boundary |
|---|---|---|
| EXP-001 — Adaptive prioritisation | Protocol / implementation | No generalisation claim |
| EXP-002 — Evidence-bound decisions | Executed synthetic study | Known-authority simulator only |
| EXP-003 — Bitemporal authority | Executed semantic study | Six constructed histories; not a statistical estimate |
| EXP-004 — Correlated evidence | Executed synthetic study | Known provenance; binary assertions |
| EXP-005 — Evidence-aware operational control | G0 protocol draft | Not executed; no results claimed |

See [RESEARCH-PROGRAMME.md](RESEARCH-PROGRAMME.md) for the programme, the [EXP-005 protocol](experiments/EXP-005-evidence-aware-operational-control/PROTOCOL.md), and the [23 December prior-art map](research-notes/2026-12-23-decision-validity-prior-art.md). The prior-art map is a targeted initial review, not a systematic review.

## Research standard

Every study must include:
- an explicit question and falsifiable hypotheses;
- a literature review and closest-prior-art comparison;
- a formal or operational task definition;
- competent baselines and disclosed tuning budgets;
- a predeclared protocol, metrics and statistical analysis;
- repeated trials and uncertainty estimates where appropriate;
- error, failure and counterexample analysis;
- reproducible code, configurations and provenance;
- limitations, alternative explanations and the next falsifiable test.

Unit tests establish specified software behaviour on tested inputs. They do not establish scientific validity. Synthetic studies establish behaviour only within their generators. Real-world claims require governed operational evidence and independent outcome measurement.

## Evidence gates

- **G0 — Specification:** question, prior art, assumptions, hypotheses and protocol.
- **G1 — Implementation:** executable system, tests and reproducible environment.
- **G2 — Controlled evaluation:** baselines, repeated trials, uncertainty and error analysis.
- **G3 — Independent replication:** separate implementation or independent rerun.
- **G4 — Operational validation:** governed use with independently verified outcomes.
- **G5 — Public claim:** claim limited to the evidence actually established.

A paper, code repository or passing CI check does not automatically advance a study to a higher gate.

## Research integrity

No invented results, fabricated citations, unearned novelty claims, hidden failed runs or unsupported comparisons with other laboratories. We will not claim to be ahead of Anthropic or any other research organisation without a fair, independently inspectable comparison on a defined task.

The goal is not to sound advanced. It is to produce work that survives expert criticism.
