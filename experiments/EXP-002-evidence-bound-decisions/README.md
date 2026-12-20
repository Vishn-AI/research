# EXP-002 — Evidence-bound operational decisions under delayed corrections

**Protocol:** 0.1  
**Status:** Executable synthetic mechanism experiment; not customer evidence.

## Question

Does selecting evidence by declared authority and revalidating the decision's evidence snapshot at execution reduce false authorisations under delayed corrections and conflicting records?

## Prior work

This is an established research area. Montali et al. (2013) study continuous monitoring of evolving business event streams and declarative constraints using Event Calculus ([DOI](https://doi.org/10.1145/2542182.2542199)). Oditis and Bicevskis (2015) study runtime verification alongside business-process execution ([DOI](https://doi.org/10.1109/CICSyN.2015.28)). Baldoni et al. (IJCAI 2015) formalise commitment-based multi-agent protocols and verifiability ([proceedings](https://ijcai.org/proceedings/2015/9)). van Beest et al. (2023) address cross-instance regulatory compliance ([DOI](https://doi.org/10.1109/TSE.2023.3319086)). Grohs et al. (2026) identify gaps between process models and regulatory requirements ([open article](https://doi.org/10.1007/s44311-026-00044-w)).

Runtime monitoring, commitments and process compliance are not novelty claims. This experiment does not establish that the proposed combination is novel.

## Formal model

An evidence event is e = (id, x, s, r, tr, tv), where id is a unique identifier, x is the asserted approval value, s is source, r is declared authority rank, tr is receipt time and tv is valid-from time.

Eligible evidence at time t:
E_c(t) = {e : tr(e) <= t and tv(e) <= t}.

The authority projection is the eligible event maximising (r, tr, id). This is a deliberately simple declared resolution policy, not a universal rule for organisations.

An action binds to the selected evidence identifier at decision time. At execution time, the evidence-bound policy refuses to proceed if the authoritative projection changed or the required authoritative source is unavailable.

## Hypotheses

H1: In this synthetic environment, evidence-bound decisions reduce false authorisations relative to latest-arrival and authority-aware decision-time-only policies.

H2: This reduction may increase false blocking and reduce execution throughput. Both are measured.

## Method

The deterministic generator creates approval records from three source classes with fixed authority ranks. Cases include conflicting low-authority records, arrival reordering, authoritative evidence delayed beyond decision time, and authoritative correction arriving between decision and execution.

Policies:
1. latest_arrival: choose the last received eligible record; no execution-time revalidation.
2. authority_only: choose highest-authority eligible record at decision time; no revalidation.
3. evidence_bound: choose highest-authority eligible record, require the authoritative source for approval, bind its ID, and revalidate at execution. A changed projection causes a fail-closed block.

The synthetic ground truth is defined by the authoritative register. This strong assumption means the experiment tests policy behaviour when source authority is known and correct. It does not test whether real-world source rankings are accurate.

## Reproduction

Python 3.11+, standard library only.

    python -m unittest -v
    python run.py --seeds 50 --cases 1000 --output results.json

The run uses 50 deterministic seeds and 1,000 cases per seed.

## Results

| Policy | Correctness | False authorisation | False blocking | Execution rate |
|---|---:|---:|---:|---:|
| Latest arrival | 0.54462 | 0.22740 | 0.22798 | 0.50102 |
| Authority only | 0.67738 | 0.13690 | 0.18572 | 0.45278 |
| Evidence bound | 0.81428 | 0.00000 | 0.18572 | 0.31588 |

Population standard deviations across 50 seed-level rates:

| Policy | Correctness SD | False-authorisation SD | False-blocking SD | Execution-rate SD |
|---|---:|---:|---:|---:|
| Latest arrival | 0.01766 | 0.01368 | 0.01455 | 0.01517 |
| Authority only | 0.01270 | 0.01109 | 0.01175 | 0.01535 |
| Evidence bound | 0.01175 | 0.00000 | 0.01175 | 0.01510 |

The zero false-authorisation rate follows from the simulator's assumptions: the authoritative register defines ground truth and is rechecked at execution. It is not evidence of zero real-world false authorisations. The evidence-bound policy also executes less often. Its higher binary correctness partly reflects conservative blocking.

## Limitations and counterevidence

- Source authority is known and correct by construction.
- The workload is synthetic and has one Boolean approval predicate.
- No network partitions, clock skew, concurrent writers, multi-step workflows, partial side effects or human escalation.
- A changed evidence ID triggers blocking even if the new record has the same value; this can over-block.
- This does not establish superiority over mature event-sourcing, bitemporal database, process-mining or runtime-verification systems.
- Correctness must be read alongside false-blocking and execution rates.

## Interpretation

H1 is supported only within this generator and its source-authority assumptions. H2 is observed: conservative blocking lowers execution rate. This is a mechanism demonstration, not a general performance claim.

## Next falsifiable tests

1. Make authoritative sources fallible and measure when source ranking ceases to help.
2. Add source-specific revocation and valid-time intervals, including retroactive correction.
3. Sweep costs for false authorisation, false blocking and delay.
4. Compare with bitemporal projection and process-runtime-monitor baselines.
5. Add concurrent execution, duplicate commands and uncertain side effects.
6. Replicate with a second independently written simulator.

## Integrity

The code and tests are in this repository. This is a synthetic mechanism experiment only. No customer validation, production reliability claim or novelty claim is made.
