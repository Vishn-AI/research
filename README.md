# Vishn Research

**Scope:** Foundational and applied research into artificial intelligence and reliable operational systems.

Vishn has two connected research commitments. The **general intelligence research programme** investigates general capabilities across language, mathematics, science, programming, reasoning, learning, planning and scientific research. The **operational systems programme** studies how an AI system can maintain a justified model of a changing organisation, decide what it is safe to do, coordinate work and establish that an intended result occurred. VIDH is the first application of the latter.

The programme objective is to compete with leading general-purpose systems and contribute original work that advances AI research. This is an ambition, not a claim of current parity or superiority. Each programme must define precise problems, engage with prior work, expose assumptions, compare competent baselines and publish evidence for independent scrutiny.

## General intelligence research programme

The programme is defined in [GENERAL-INTELLIGENCE-PROGRAMME.md](GENERAL-INTELLIGENCE-PROGRAMME.md). It establishes a capability map, research questions, candidate architecture hypotheses, evaluation stages and explicit limits on public claims.

The first shared evaluation instrument is the dependency-free adapter runner in [benchmarks/frontier-eval](benchmarks/frontier-eval/README.md). It records raw outputs, failures, hashes and latency. It does not score answers or establish capability. Domain datasets, validated rubrics, blind review and independent replication remain necessary.

## GENESIS-001 — Research runtime\n\n[GENESIS-001](GENESIS-001/README.md) adds a preregistered paired-experiment runner and a tamper-evident research ledger. It requires disjoint training/evaluation seeds, runs baseline and candidate conditions on the same evaluation seeds, preserves per-run evidence hashes, and excludes unverified outputs from descriptive aggregates. It is a reproducibility instrument, not an intelligence claim. Run its tests with `node --test GENESIS-001/runtime/research-ledger.test.mjs`.\n\n## VSK-001 — Vishn Seed Kernel

[VSK-001](VSK-001/README.md) is the first bounded autonomy kernel. It accepts an objective, schedules dependent tasks, accepts additional task proposals from a planner, invokes only registered capabilities, requires independent verification, records evidence and stops at explicit resource limits. It is an executable bootstrap prototype, not a self-modifying AGI. Its next gate is a sandboxed research-planner adapter and branch-only code-change workflow.

Run its tests with `npm run seed:test`.

## CED-001 — Computational Existence and Dynamics

The repository now includes [CED-001 v0.1](CED-001/README.md), an executable declarative formalism for typed entities, relations, state, guarded transformations and invariants. Its mathematical scope and semantics are specified in [FOUNDATIONS.md](CED-001/FOUNDATIONS.md), with a bounded Node.js reference interpreter, conformance tests, an executable example and the falsifiable [EXP-001 protocol](CED-001/experiments/EXP-001.md).

The first implementation is deliberately limited. It demonstrates a tested formal execution substrate; it does not establish physical higher-dimensional existence, computation without energy, autonomous self-improvement, AGI, or scientific novelty over prior formalisms. The next research task is to compare it against competent finite-state-machine and direct-code baselines.

Run the CED tests with `npm test` and the example with `npm run ced:run`.

## Applied operational systems research

Operational AI must be evaluated as a closed-loop system, not as a language-model response. The system observes a partially visible environment, updates state, selects an intervention or requests more information, executes through fallible tools, verifies the resulting state and handles uncertainty when the outcome cannot be established.

This thesis is a research question. It is not yet a demonstrated capability or a novelty claim.

The applied programme connects five technical questions:

1. **State and evidence:** How should a system represent facts, events, provenance, time, authority, uncertainty and correction?
2. **Decision and information:** When should it act, inspect, ask for approval or defer?
3. **Coordination:** When does specialist decomposition improve outcomes after overhead and failure propagation?
4. **Execution and verification:** How can it act under retries, partial effects, duplicate delivery and uncertain receipts, then verify postconditions independently?
5. **Adaptation:** How can it change policies from attributable outcomes without overfitting, hiding regressions or expanding permissions?

## Current applied research record

| Work | Status | Evidence boundary |
|---|---|---|
| EXP-001 — Adaptive prioritisation | Protocol / implementation | No generalisation claim |
| EXP-002 — Evidence-bound decisions | Executed synthetic study | Known-authority simulator only |
| EXP-003 — Bitemporal authority | Executed semantic study | Six constructed histories; not a statistical estimate |
| EXP-004 — Correlated evidence | Executed synthetic study | Known provenance; binary assertions |
| EXP-005 — Decision validity across the validation-to-effect gap | G0 formalisation and simulator development | Earlier synthetic mechanism harness and tests exist; validation-to-effect timing is not modelled yet; no confirmatory result claimed |
| EXP-006 — Temporal provenance | G1 reference implementation and pilot | Synthetic pilot only; exploratory findings do not establish superiority |\n| EXP-007 — Provenance- and time-constrained memory retrieval | G1 registered synthetic benchmark | Implementation and tests committed; first scheduled runtime result pending |
| VISHN-R001 — Verified intervention-based self-correction | G1 synthetic evaluation complete · 30 seeds × 300 episodes | 100% recovery in the registered simulator; fixed/random one-shot baselines 14.31%/33.74%; synthetic-only, no held-out generalisation |

See [VISHN-R001 — Verified intervention-based self-correction](VISHN-R001/README.md) for the first bounded feedback-correction implementation and its synthetic test protocol. It is not evidence of general causal reasoning. See also [EXP-007 — Provenance- and time-constrained memory retrieval](experiments/EXP-007-provenance-temporal-memory-retrieval/PROTOCOL.md), [RESEARCH-PROGRAMME.md](RESEARCH-PROGRAMME.md) for the applied programme, the [EXP-005 protocol](experiments/EXP-005-evidence-aware-operational-control/PROTOCOL.md), the [28 December working paper on the validation-to-effect gap](research-notes/2026-12-28-validation-to-effect-gap.md), and the [23 December prior-art map](research-notes/2026-12-23-decision-validity-prior-art.md). The prior-art map is a targeted initial review, not a systematic review.

## Private researcher interface

The local [Private Research Workbench](workbench/README.md) provides a browser UI for Genesis records, learning-runtime status, assessments and session inspection. It runs on loopback and keeps the runtime bearer token on the local server; it is not a public deployment.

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
