# EXP-003 — Bitemporal authority selection: a counterexample study

**Date:** 2026-12-21  
**Status:** Executable semantic test; not a performance benchmark  
**Question:** Can authority-ranked evidence selection produce a wrong operational state when an authoritative assertion is no longer valid at the business time being queried?

## Motivation

EXP-002 ranks evidence by source authority and receipt time, then revalidates at execution. Its event model contains `valid_from` but no `valid_to`, explicit transaction-time interval, or correction/retraction semantics. This leaves a specific unresolved case: a high-authority assertion can remain visible in the event log after its real-world validity has ended.

## Prior work

Bitemporal databases distinguish valid time (when a fact holds in the modeled world) from transaction time (when the database stores that fact). This is established work, not a Vishn invention.

- Clifford and Isakowitz (1992), *On the Semantics of Transaction Time and Valid Time in Bitemporal Databases*, NYU working paper: https://archive.nyu.edu/jspui/bitstream/2451/14356/1/IS-92-42.pdf
- Neelamegam et al. (2026), *Comprehensive insights into bitemporal databases: a PRISMA-guided systematic literature review*: https://doi.org/10.1007/s42488-026-00162-x
- Dakic et al. (2023), *Event Log Data Quality Issues and Solutions*: https://doi.org/10.3390/math11132858
- Norman, Parker and Zou (2017), *Verification and control of partially observable probabilistic systems*: https://doi.org/10.1007/s11241-017-9269-4
- Dewes and Dimitrova (2025), *Contract-based Design and Verification of Multi-Agent Systems with Quantitative Temporal Requirements*: https://cispa.de/en/research/publications/84406-contract-based-design-and-verification-of-multi-agent-systems-with-quantitative-temporal-requirements

## Established versus conjectured

**Established:** valid time and transaction time are distinct temporal dimensions; temporal databases can preserve both. Event logs can contain delayed, incomplete or poor-quality observations. Partial observability and control under uncertainty are established topics.

**Conjecture under test:** explicitly querying evidence at both business time and knowledge time will prevent a particular class of stale-authority errors that an authority-only projection permits.

This is a narrow semantic hypothesis. It is not a novelty claim and does not imply that bitemporal databases are new.

## Formal model

A fact record is
`f=(v,a,[t_0,t_1),[k_0,k_1),id)`,
where:
- `v` is the asserted Boolean state;
- `a` is the source-authority rank;
- `[t0,t1)` is its valid-time interval;
- `[k0,k1)` is its transaction-time interval.

For business time `t` and knowledge time `k`, a fact is visible iff
`t0 <= t < t1 and k0 <= k < k1`.

Three projections are compared:
1. **Latest-arrival:** choose the transaction-visible fact with greatest transaction start, ignoring valid time.
2. **Authority-only:** among transaction-visible facts, choose highest authority, then latest transaction start; ignore valid time.
3. **Bitemporal authority:** first require both valid-time and transaction-time visibility, then rank by authority and transaction start.

The two baselines intentionally model incomplete projections. They are not claims about every production implementation.

## Method and reproducibility

The program enumerates six hand-constructed temporal histories:
- expired high-authority assertion;
- retroactive correction before and after arrival;
- future-effective change;
- transaction-time retraction before and after arrival.

It prints each policy's selected value and whether that value matches the explicitly specified ground truth for the queried business and knowledge times. The tests assert the expected semantics.

Run:
```bash
python run.py
python -m unittest -v
```

No third-party dependencies, random seeds or external data are required.

## Results

| Projection | Correct cases |
|---|---:|
| Latest-arrival | 5/6 |
| Authority-only | 4/6 |
| Bitemporal authority | 6/6 |

These are counts on six deliberately constructed semantic cases, not statistical estimates or comparative performance measurements.

The first case is a minimal counterexample to authority-only selection: an authoritative `True` assertion is valid only on `[0,5)`; a lower-authority `False` assertion is valid on `[5,∞)`. At business time 7 and knowledge time 10, authority-only selection returns stale `True`, while the bitemporal projection returns `False`.

The other cases test temporal visibility of corrections, future-effective facts and retractions.

## Limitations and counterevidence

- Bitemporal representation is established prior art. This experiment demonstrates a modeling requirement, not a new database technique.
- The model assumes timestamps and interval boundaries are trustworthy and comparable.
- Authority is a fixed total order. Real authority is scoped, delegated, time-dependent and sometimes disputed.
- Boolean facts omit partial truth, confidence, source dependence and conflicting jurisdictions.
- A valid-time projection does not prove that a source is correct; it only answers a temporal query over recorded assertions.
- No external service, distributed clock skew, duplicate delivery or partial side effect is modeled.
- The six cases were constructed to exercise semantics; the counts do not establish lower error rates in real organisations.

## Next falsifiable test

Extend the model with authority scope and source failure. Construct cases where two sources share a common upstream system, so apparent agreement is correlated. Compare (a) fixed authority ranking, (b) temporal validity filtering, and (c) scope-aware independent-source corroboration. The test must include a case where corroboration is worse than the authority baseline, to avoid assuming that more sources always improve decisions.
