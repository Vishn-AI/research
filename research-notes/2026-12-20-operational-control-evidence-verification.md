# Research cycle — operational control, evidence and verification

**Date:** 2026-12-20  
**Tracks:** cybernetics/control, operational modelling, memory/state, coordination, verification  
**Status:** focused literature review plus executable synthetic experiment; no novelty claim

## Research question

When a business operation depends on a fact that can be delayed, contradicted or corrected, what control architecture prevents an action from executing on a stale or insufficiently authoritative decision basis?

## Prior work: established foundations

1. **Runtime monitoring.** Montali, Maggi, Chesani, Mello and van der Aalst (2013), *Monitoring Business Constraints with the Event Calculus*, continuously monitors evolving business event streams and declarative constraints. The paper motivates runtime verification because business processes consist of autonomous, interconnected subsystems that evolve independently. Event-stream monitoring and runtime business-constraint checking are established, not a Vishn novelty claim. [DOI](https://doi.org/10.1145/2542182.2542199); [TU/e record](https://research.tue.nl/en/publications/monitoring-business-constraints-with-the-event-calculus/).

2. **Asynchronous verification.** Oditis and Bicevskis (2015), *Asynchronous Runtime Verification of Business Processes*, studies verification alongside base process execution and reports a prototype tested in business processes. [DOI](https://doi.org/10.1109/CICSyN.2015.28).

3. **Commitment-based multi-agent coordination.** Baldoni, Baroglio, Chopra and Singh (IJCAI 2015), *Composing and Verifying Commitment-Based Multiagent Protocols*, formalises commitments as normative relationships and shows that separately verifiable protocols need not remain verifiable when composed. This is counterevidence to assuming that specialist agents compose safely by default. [Proceedings](https://ijcai.org/proceedings/2015/9).

4. **Commitments and conventions.** Jennings (2009), *Commitments and Conventions: The Foundation of Coordination in Multi-Agent Systems*, treats commitments and conventions as central coordination abstractions. [Cambridge Core](https://www.cambridge.org/core/journals/knowledge-engineering-review/article/abs/commitments-and-conventions-the-foundation-of-coordination-in-multiagent-systems/0413A9561EBA36994A0C465F6A37436F).

5. **Compliance-model mismatch.** Grohs et al. (2026), *Can Conformance Checking Monitor Process Compliance?*, identifies overspecification and underspecification between process models and regulations. Many conformance techniques focus on control flow, while regulations can span data and multiple process instances. [Open article, 25 May 2026](https://doi.org/10.1007/s44311-026-00044-w).

6. **Cross-instance rules.** van Beest et al. (2023), *Cross-Instance Regulatory Compliance Checking of Business Process Event Logs*. [DOI](https://doi.org/10.1109/TSE.2023.3319086).

7. **Partial observability and control.** Norman, Parker and Zou (2017), *Verification and Control of Partially Observable Probabilistic Systems*, uses POMDPs and quantitative temporal properties for verification and controller synthesis. [DOI](https://doi.org/10.1007/s11241-017-9269-4).

8. **Adaptive symbolic control.** Fu, Tanner and Heinz (2013), *Adaptive Planning in Unknown Environments Using Grammatical Inference*, studies learning symbolic controllers in partially unknown rule-governed environments. [Paper](https://users.wpi.edu/~jfu2/files/papers/Fu-Tanner-Heinz-2013-CDC.pdf).

## Formal model tested

An evidence event is e = (id, x, s, r, tr, tv), with identifier, asserted approval, source, declared authority rank, receipt time and valid-from time.

Eligible evidence at time t:
E_c(t) = {e : tr(e) <= t and tv(e) <= t}.

The projection selects the eligible event maximising (r, tr, id). This is a deliberately simple resolution policy. It is not universally appropriate; real deployments need source-specific authority, valid-to intervals, revocation and conflict semantics.

The action binds to the selected evidence ID at decision time. At execution, the evidence-bound policy re-evaluates the projection and refuses if it changed or if the required authoritative source is unavailable.

## EXP-002 result

Protocol and code: [EXP-002 README](../experiments/EXP-002-evidence-bound-decisions/README.md).

**Question:** Does authority-aware selection plus execution-time evidence revalidation reduce false authorisations under delayed corrections and conflicting records?

**H1:** In this synthetic environment, evidence-bound decisions reduce false authorisations relative to latest-arrival and authority-aware decision-time-only policies.

**Method:** 50 fixed seeds × 1,000 cases per seed. Three policies: latest arrival, authority-aware snapshot, and evidence-bound with execution-time revalidation. Python standard library only.

Observed aggregate results:

| Policy | Correctness | False authorisation | False blocking | Execution rate |
|---|---:|---:|---:|---:|
| Latest arrival | 0.54462 | 0.22740 | 0.22798 | 0.50102 |
| Authority only | 0.67738 | 0.13690 | 0.18572 | 0.45278 |
| Evidence bound | 0.81428 | 0.00000 | 0.18572 | 0.31588 |

The evidence-bound policy's zero false-authorisation rate follows from the simulator's assumption that the authoritative register defines ground truth and is rechecked at execution. This is not a real-world reliability result. The policy executes less often. The observed trade-off is conservative blocking versus stale approval risk.

**Interpretation:** H1 is supported only under the specified synthetic model. H2, that conservative blocking can reduce throughput, is observed. No general superiority or novelty is established.

## Negative findings and design implications

- Runtime verification of business processes is mature prior art.
- Commitment-based coordination and protocol verification are mature prior art; specialist agents do not automatically compose safely.
- Process conformance alone may miss regulations spanning data and multiple instances.
- An evidence ledger is insufficient by itself: action-time authority and execution-time revalidation need explicit semantics.
- Fail-closed control can improve a safety metric while reducing useful work. Evaluation must report false authorisation, false blocking, delay and business cost.

## Candidate architectural hypothesis — unproven

Investigate whether a business-operations controller can bind each consequential action to a versioned operational-state projection, explicit evidence and source authority, a commitment and responsible actor, machine-checkable preconditions, execution-time revalidation, observable postconditions and an append-only outcome record.

This integration is not claimed as original. Prior art exists for each component. A systematic comparison is still needed against event sourcing, bitemporal databases, process mining, runtime verification and commitment-based agent systems.

## Next falsifiable tests

1. Make authoritative sources fallible.
2. Add valid-to intervals, revocation and retroactive correction.
3. Sweep costs for false authorisation, false blocking and delayed execution.
4. Add cross-instance obligations.
5. Inject interrupted workers, duplicate commands and uncertain side effects.
6. Replicate with a second independently written simulator.

## Integrity statement

This cycle produced an executable synthetic experiment and a focused literature review. The review is not systematic or exhaustive. The experiment is not customer evidence. No original algorithm, architecture or empirical advantage is claimed. Website publication is not warranted.
