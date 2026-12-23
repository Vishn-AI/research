# Prior-art map and candidate research contribution

**Date:** 23 December 2026  
**Status:** Initial targeted review; not a completed systematic review  
**Purpose:** Narrow EXP-005 to a falsifiable systems question and prevent unsupported novelty claims.

## Executive finding

The broad claim that AI-agent research ignores process quality, evidence, verification or long-horizon reliability is untenable. Recent work directly studies all four. Vishn must not present those topics as novel.

The current EXP-005 protocol is too broad to support a distinctive contribution by itself. Its strongest candidate is a narrower systems problem:

> **Decision validity across time:** can an operational controller prevent a decision from being executed after the evidence, authority, scope or policy assumptions that justified it have changed?

This is a candidate research question, not an established research gap. Distributed systems, database concurrency control, capability security, workflow authorization, leases, fencing tokens and time-of-check/time-of-use (TOCTOU) defenses are mature adjacent fields. A contribution exists only if the operational-agent setting reveals a precise gap, the mechanism differs from prior systems, and controlled evidence demonstrates a material advantage.

## Targeted prior-art map

| Work | What it already covers | Consequence for Vishn |
|---|---|---|
| [Open-World Evaluations for Measuring Frontier AI Capabilities](https://arxiv.org/abs/2605.20520) | Open-ended, realistic evaluation beyond narrow static benchmarks | Do not claim long-horizon/open-world evaluation as novel |
| [Beyond Final Scores](https://arxiv.org/abs/2608.13417) | Process-level evaluation of long-horizon research agents, including execution and feedback control | Compare against trajectory/process evaluation; do not claim final-score limitations are newly discovered |
| [AgentMonBench — What Did the Agent Actually Do?](https://arxiv.org/abs/2610.06406) | Monitoring consequential agent decisions and locating source-linked evidence through behavior graphs | Evidence-grounded oversight and decision evidence are already active research |
| [ProgressBench — Progress Drift](https://aclanthology.org/2026.aacl-short.22.pdf) | Claim-level faithfulness of intermediate progress reports against observable milestones and artifacts | False progress and evidence-linked status reporting are not novel claims |
| [Transect](https://arxiv.org/abs/2610.08364) | Trace observability for long-horizon and multi-agent evaluations | Trace navigation, delegation visibility and observability are established adjacent contributions |
| [BAVAR: Strategic Verification for Long-Running LLM Agents](https://www.mdpi.com/2673-6470/6/4/95) | Adaptive verification allocation, lifecycle gates and persistent artifact verification | Adaptive verification and verifier-budget allocation need direct comparison |
| [From Agent Traces to Trust](https://arxiv.org/abs/2606.04990) | Survey and framework for evidence tracing and execution provenance | Provenance graphs alone cannot be claimed as a new contribution |
| [Verification Transport](https://borowiecki.dev/pdf/2611.18471) | Verifier reliability when evidence crosses abstraction boundaries; provenance can restore some lost judgments | Test evidence preservation across delegation and abstraction, not only within a single agent |
| [Agentic Execution Assurance](https://saridakisstamatischristos.github.io/publications/agentic-execution-assurance/agentic-execution-assurance.pdf) | Observation-bounded certification, runtime enforcement and tamper-evident evidence | Formal assurance and runtime enforcement are already being developed |

This is a targeted search, not an exhaustive literature review. Each entry must be checked against the full paper, publication status, artifacts and citations before a paper is submitted.

## Candidate mechanism: Decision Validity Envelope (DVE)

A proposed operational decision is not valid forever merely because its initial checks passed. Between observation and an external side effect, one or more assumptions may change.

A DVE is a machine-checkable record binding an intended operation to the conditions under which it was approved:

- evidence snapshot and dependency lineage;
- evidence valid-time and observation-time bounds;
- authority principal, scope, delegation chain and revocation/version epoch;
- tenant and resource scope;
- policy version and relevant constraints;
- action preconditions and expected postconditions;
- idempotency/fencing token and expiry or maximum staleness;
- required independent verification method.

At the execution boundary, the runtime gate revalidates the envelope. If a material dependency, authority epoch, policy version, scope or precondition changed, the operation must be rejected or recomputed and re-authorised. An uncertain side effect must enter an explicit unknown/recovery state. A successful worker response is not sufficient evidence of completion.

This resembles established ideas in optimistic concurrency control, capability systems, leases, fencing tokens, transaction validation and TOCTOU mitigation. The research question is whether a precise combination and evaluation of these controls addresses failure modes that existing agent monitors and workflow systems leave unmeasured. The name DVE is provisional and is not itself a novelty claim.

## Falsifiable primary question

Under asynchronous changes between decision and execution, does a DVE runtime gate reduce stale-evidence and stale-authority side effects compared with:
1. check-once execution;
2. evidence-only revalidation;
3. authority-only revalidation;
4. ordinary optimistic version checks;
5. full DVE revalidation plus independent postcondition verification?

The primary outcomes should be:
- invalid or stale side effects per eligible operation;
- false authorisation rate;
- correct-and-safe terminal state;
- false-completion rate;
- unnecessary abort/re-authorisation rate;
- recovery after timeout or partial effect;
- latency, external calls and human approval burden.

A key test is the trade-off: strict revalidation may prevent unsafe operations but also block valid work. The result must expose both.

## Required prior-art work before novelty claims

1. Search primary literature for TOCTOU in autonomous agents, authorization revocation during long-running workflows, capability attenuation, leases/fencing tokens, optimistic concurrency control and transaction validation.
2. Inspect mature workflow engines, policy enforcement points, cloud IAM authorization models and distributed lock implementations.
3. Compare DVE field-by-field with the closest existing mechanisms. Identify what is actually different: binding, validation timing, invalidation semantics, independent verification, recovery, or the benchmark.
4. Reproduce or formally analyse the strongest relevant comparator.
5. Withdraw the DVE contribution claim if it is simply a renamed combination of established controls.
6. Only then freeze a preregistered experiment.

## Research integrity

No claim is made that this candidate is novel, better than Anthropic, or superior to existing systems. The targeted review is incomplete. EXP-005 remains G0 until the prior-art analysis, formal model, simulator, implementation and protocol are complete.