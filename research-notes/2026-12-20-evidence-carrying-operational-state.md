# Research note — Evidence-carrying operational state

**Date:** 2026-12-20  
**Status:** Literature review and hypothesis formation; no experimental result  
**Research programme:** RQ1 Operational state; RQ3 Verification; RQ5 Reliability

## Question

Can an operational intelligence system maintain a revisable, time-aware model of business reality while preserving the evidence and history needed to justify decisions and verify actions?

The practical failure mode is familiar: a system stores a current value, a task status, or a summary, but later cannot reliably answer which source supported it, when the fact was true, when the system learned it, whether it was superseded, or whether a downstream action was valid under the information available at the time.

## Literature map: established foundations

1. **Bitemporal data models** distinguish valid time (when a fact applies in the represented world) from transaction time (when the database records it). This enables historical reconstruction and correction without silently overwriting the past. A 2026 PRISMA-guided review of 54 papers identifies industrial-scale validation and integration with AI-driven analytics among open challenges. This is a useful foundation, not a new Vishn contribution.
2. **Formal verification of business workflows** is established. Stoica and Stoica (2024) translate workflow specifications into concurrent game structures and check business constraints with Alternating-time Temporal Logic. Therefore, checking business-process properties is not itself a novel claim.
3. **Multi-agent model checking** is also established. MCMAS supports temporal, epistemic and strategic properties over multi-agent systems, including counterexamples. Any Vishn proposal must be compared with this body of work rather than presenting multi-agent verification as a new idea.
4. **Runtime verification complements static model checking.** Ferrando and Malvone describe a method that statically verifies decidable parts of strategic properties and uses runtime monitors for remaining properties. This is relevant because a live business system's complete state space may be unavailable or too large to model exhaustively.
5. **Recent multi-agent work is directly adjacent.** SpecMAS (NeurIPS 2025) uses specialised agents to translate natural-language operating procedures into executable formal models and verify them through model checking. Vishn must not claim novelty for the general idea of using agents to formalise and verify operational procedures.

## Research gap to investigate — not a novelty claim

The reviewed sources establish the ingredients above, but this initial scan does not establish whether a single operational architecture can combine:

- bitemporal, provenance-preserving business facts;
- explicit distinctions between observations, claims, commitments, permissions, decisions, actions and outcomes;
- runtime invariant monitors over the changing operational state;
- specialist task execution whose preconditions and postconditions are tied to the evidence snapshot used for the decision; and
- controlled correction when new or contradictory evidence arrives after an action has begun.

This is a candidate integration problem. A systematic prior-art review is still required across event sourcing, data lineage, temporal databases, belief revision, process mining, runtime verification, business process management and multi-agent systems. Do not describe the integration as original until that review is complete.

## Candidate formalisation

Represent an evidence record as

\[
e = (s, p, v, t_v, t_r, q, a, h)
\]

where:

- \(s\): subject or entity;
- \(p\): predicate or relation;
- \(v\): asserted value;
- \(t_v\): valid-time interval;
- \(t_r\): recorded/observed time;
- \(q\): source and provenance reference;
- \(a\): authority or admissibility metadata;
- \(h\): status such as active, disputed, superseded or retracted.

An operational state at knowledge time \(T\) is not simply the latest row. It is a policy-governed projection:

\[
S(T) = \Pi(E_{\leq T}, P)
\]

where \(E_{\leq T}\) is the set of evidence records available by time \(T\), and \(P\) is the explicit resolution policy for source authority, temporal validity, conflict and supersession.

This definition deliberately leaves conflict resolution open. A confidence score alone must not silently turn a disputed business fact into an authorised fact.

An action record should bind to the state version and evidence references used at decision time:

\[
A = (goal, preconditions, S(T), evidenceRefs, authority, effect, postconditions)
\]

A monitor can then evaluate whether the observed execution trace satisfies specified invariants. For example: an action requiring approval must not be executed unless an admissible approval record exists in the decision-time state. The exact formal language and semantics remain to be selected.

## Falsifiable hypotheses

- **H1 — Reconstruction:** Under delayed, corrected and contradictory events, a bitemporal evidence ledger reconstructs the decision-time state more accurately than a mutable latest-value store.
- **H2 — Verification:** Binding action preconditions and postconditions to evidence references reduces false-positive task completion compared with status-only verification.
- **H3 — Recovery:** Explicit supersession and conflict states reduce the time and number of downstream actions required to recover from a late correction, without increasing unjustified blocking beyond a predeclared tolerance.

These are hypotheses. No result is available yet.

## Proposed experiment: EXP-002

### Environment

Build a deterministic synthetic operations simulator with entities, obligations, approvals, deadlines and payment-like records. Generate event streams containing:

- delayed arrival;
- duplicate delivery;
- out-of-order updates;
- retroactive correction;
- contradictory sources with different authority;
- superseding evidence;
- interrupted specialist execution.

No real company or customer data is required.

### Baselines

1. Mutable latest-value state.
2. Append-only event log without explicit bitemporal resolution.
3. Bitemporal evidence ledger without action-bound verification.
4. Candidate evidence-carrying state plus runtime invariant monitors.

### Metrics

- decision-time state reconstruction accuracy;
- false-positive completion rate;
- false-negative blocking rate;
- invariant violation detection rate;
- recovery latency after correction;
- number of invalid downstream actions;
- storage and query overhead.

Predeclare event distributions, source-authority rules, seeds and evaluation splits before running the experiment. Report per-seed results and uncertainty. Include adversarial cases where the evidence policy itself is ambiguous.

### Decision criteria

H1–H3 are supported only if the candidate improves the relevant metric against the specified baseline across repeated seeds, without violating the predeclared guardrail metrics. If it does not, record the failure and revise or reject the design.

## Threats to validity

- Synthetic event streams may omit organisational ambiguity and human workarounds.
- A chosen authority hierarchy may encode assumptions that do not generalise across firms.
- Better reconstruction does not necessarily imply better business outcomes.
- Runtime monitors only check properties that have been specified correctly.
- The proposed tuple is a design sketch, not a complete ontology or a proven optimal representation.

## Next work

1. Expand the prior-art review before using any novelty language.
2. Specify the event schema, conflict semantics and temporal logic invariants.
3. Implement EXP-002 with a deterministic generator and baseline policies.
4. Run tests and publish raw machine-readable results.
5. Update the public website only after the protocol is executable and its status is clear.

## References

- Neelamegam, G., Bhogal, J., Samimi, P., et al. (2026). [Comprehensive insights into bitemporal databases: A PRISMA-guided systematic literature review](https://doi.org/10.1007/s42488-026-00162-x). *Journal of Data, Information and Management*, 8, 71–96.
- Stoica, F., & Stoica, L. F. (2024). [Formal Verification of Business Constraints in Workflow-Based Applications](https://doi.org/10.3390/info15120778). *Information*, 15(12), 778.
- Lomuscio, A., Qu, H., & Raimondi, F. (2017). [MCMAS: an open-source model checker for the verification of multi-agent systems](https://doi.org/10.1007/s10009-015-0378-x). *International Journal on Software Tools for Technology Transfer*, 19, 9–30.
- Ferrando, A., & Malvone, V. (2022). [Towards the Combination of Model Checking and Runtime Verification on Multi-Agent Systems](https://vadimmalvone.github.io/papers/PAAMS22.pdf). PAAMS 2022.
- Agrawal, R., Ranade, K., Khanal, A., Basu, K., & Narayan, A. (2025). [SpecMAS: A Multi-Agent System for Self-Verifying System Generation via Formal Model Checking](https://papers.neurips.cc/paper_files/paper/2025/hash/61816fb8f7dd9677d23d00196ccbf126-Abstract-Conference.html). *Advances in Neural Information Processing Systems 38*.

## Research integrity statement

This note records an initial literature scan and a candidate experimental direction. It does not claim a new algorithm, a completed systematic review, a validated architecture, or any empirical advantage. The proposed integration may already exist in adjacent literature; novelty remains unestablished.
