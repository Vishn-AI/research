# Bitemporal evidence projection: a counterexample study

**Date:** 2026-12-21  
**Programme:** Vishn business-operations intelligence  
**Experiment:** EXP-003  
**Status:** Executable semantic test; no novelty claim

## Research question

Can an authority-ranked evidence projection select a fact that is no longer valid at the business time being queried, even when the fact remains present in the transaction history?

## Motivation and connection to EXP-002

EXP-002 used a source-authority ordering and revalidation at execution. Its event record contained a lower bound on valid time but no valid-time end, explicit transaction-time interval, or correction/retraction semantics. The missing interval end permits an authoritative historical assertion to remain eligible indefinitely.

## Prior art

The distinction between valid time and transaction time is classical temporal-database work. Clifford and Isakowitz (1992) give a semantic treatment of both dimensions. Neelamegam et al. (2026) review bitemporal database models. Event-log quality literature documents incomplete and erroneous process records. Work on partially observable probabilistic systems establishes formal methods for control when observations do not reveal the complete state. Multi-agent assume-guarantee contracts show that local agent objectives and shared temporal constraints can be specified compositionally.

Sources:
1. Clifford, J. and Isakowitz, T. (1992), *On the Semantics of Transaction Time and Valid Time in Bitemporal Databases*, NYU Working Paper IS-92-42. https://archive.nyu.edu/jspui/bitstream/2451/14356/1/IS-92-42.pdf
2. Neelamegam, G. et al. (2026), *Comprehensive insights into bitemporal databases: a PRISMA-guided systematic literature review*. https://doi.org/10.1007/s42488-026-00162-x
3. Dakic, D. et al. (2023), *Event Log Data Quality Issues and Solutions*. https://doi.org/10.3390/math11132858
4. Norman, G., Parker, D. and Zou, X. (2017), *Verification and control of partially observable probabilistic systems*. https://doi.org/10.1007/s11241-017-9269-4
5. Dewes, R. and Dimitrova, R. (2025), *Contract-based Design and Verification of Multi-Agent Systems with Quantitative Temporal Requirements*. https://cispa.de/en/research/publications/84406-contract-based-design-and-verification-of-multi-agent-systems-with-quantitative-temporal-requirements

## Formal definitions

A fact is a tuple f=(v,a,[v0,v1),[x0,x1),id), with Boolean value v, authority rank a, valid-time interval [v0,v1), transaction-time interval [x0,x1), and identifier id. Infinity is represented by a missing upper bound.

For business time t and knowledge time k:
- transaction-visible(f,k) iff x0 ≤ k < x1;
- valid-at(f,t) iff v0 ≤ t < v1;
- bitemporally eligible(f,t,k) iff both predicates hold.

The tested projections:
- latest-arrival: maximise transaction start among transaction-visible facts;
- authority-only: maximise (authority, transaction start) among transaction-visible facts;
- bitemporal-authority: maximise the same ranking after filtering by both time dimensions.

The finite test assumes a single total authority order and no uncertainty about timestamps. It is not a general semantics for business authority.

## Hypothesis

H1: There exist histories for which authority-only selection returns a fact that is transaction-visible but invalid at the queried business time, while bitemporal filtering excludes it and selects a temporally valid alternative.

H1 is a narrow existence claim and is demonstrated by the first executable case. It does not claim bitemporal methods are novel or that they improve real-world operational reliability generally.

## Method

EXP-003 contains six deterministic cases: an expired high-authority assertion; a retroactive correction queried before and after its arrival; a future-effective change; and a transaction-time retraction queried before and after arrival. It compares three projections. Run `python run.py` and `python -m unittest -v` from the experiment directory. No external data or dependencies are required.

## Results

The expired-assertion case is a direct counterexample to authority-only selection: the high-authority fact is true on valid interval [0,5), while a lower-authority fact is false on [5,∞). At business time 7 and knowledge time 10, authority-only returns true; bitemporal authority returns false.

The remaining cases check that a correction is unavailable before it is recorded, a future-effective change does not apply early, and a transaction-time retraction changes the answer only after it enters the recorded history. The script's six-case suite is a semantic conformance test, not a statistical experiment.

## Counterevidence and competing explanations

Bitemporal databases already solve the representational distinction used here. The result is therefore an implementation correctness warning, not a new temporal data model. Other explanations for operational errors include wrong source authority, incorrect valid-time metadata, clock skew, missing corrections, and semantic disagreement about what a fact means. Bitemporal filtering alone cannot solve these.

## Limitations

- Fixed, globally comparable timestamps and half-open intervals are assumed.
- Authority is a static total order rather than a scoped relation.
- Sources are assumed truthful; correlated source errors are not represented.
- No distributed clock uncertainty, message duplication, concurrent writes, or external side effects are modeled.
- No performance or customer outcome is measured.
- The finite examples do not support a general reliability claim.

## Next falsifiable test

Add source scope and failure modes. Construct a correlated-error case in which two nominally independent sources inherit the same incorrect upstream value. Compare authority-only, bitemporal, and scope-aware corroboration policies. Include a counterexample where corroboration delays a correct decision. Measure false authorisation, false blocking, delay and abstention separately.
