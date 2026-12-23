# EXP-004 — Correlated evidence and false independence

**Protocol:** 0.1  
**Status:** Executed synthetic mechanism study  
**Date:** 2026-12-23  
**Scope:** Binary operational assertions with declared upstream provenance  
**Claim boundary:** This is not customer evidence, a production policy, or a novelty claim.

## Research question

When several records descend from the same upstream source, does counting each record as independent evidence distort an operational decision? Under what dependence conditions does provenance-grouped aggregation help, and when does it discard useful independent information?

The question matters in business operations because apparent agreement can be manufactured by replication: a ledger export, dashboard, spreadsheet and notification may all repeat one underlying record. Four agreeing interfaces do not necessarily constitute four independent observations.

## Prior art and position

The underlying ideas are established. Ensemble research studies how dependence and diversity among predictors relate to aggregate accuracy (Dietterich, 2000; Kuncheva & Whitaker, 2003). Database provenance formalises how outputs depend on their contributing records (Green, Karvounarakis & Tannen, 2007). This experiment does not claim to invent provenance, correlated-evidence analysis, or ensemble correction.

The narrower question here is operational: how much does a source-dependency structure change the result of a decision policy when the same assertion is copied through an uneven number of downstream records?

## Hypotheses

- **H1:** When within-group copying is common, flat record-level majority voting will over-weight the most replicated upstream source.
- **H2:** Giving each declared upstream group one vote will improve accuracy in the high-copying condition.
- **H3:** Group balancing will sacrifice accuracy when records within a group are genuinely independent, because it discards some useful observations.
- **H4:** Therefore, provenance-aware aggregation is not universally superior; its value depends on whether the dependency graph is accurate and informative.

## Generative model

Each case has a binary ground-truth state (y). Three upstream groups independently produce noisy signals with error probability (p=0.22). The groups emit an uneven number of downstream records: (6,2,1).

For each downstream record, with probability ρ it copies its group's upstream signal; otherwise it independently samples a fresh signal with error probability (p). Thus ρ=0 models independent reports, while ρ=1 models perfect within-group copying. The group labels are assumed correct and known to the policies.

This is deliberately controlled. It isolates the effect of duplicated evidence; it does not model real source discovery, uncertain lineage, time-varying authority, or source-specific reliability.

## Policies

1. **Flat majority:** each record contributes one vote. A group with six descendants can contribute six times the weight of a group with one.
2. **Group-balanced:** records are first reduced to a within-group majority; each declared upstream group then contributes one vote. An even-sized within-group tie is resolved by that group's highest-authority record, avoiding a fixed preference for either Boolean class.
3. **Highest authority:** select the single record with the highest declared authority rank.

The policies receive the same records. No policy sees the ground truth.

## Reproduction

Python 3.11+, standard library only:

```bash
python -m unittest -v
python run.py --seeds 100 --cases 1000 --output results.json
```

The generator is deterministic for a given protocol version and seed. The default evaluation uses 100 seeds and 1,000 cases per seed at each of three dependence settings.

## Results

Mean accuracy across 100 seeds (1,000 cases per seed):

| Within-group copy probability ρ | Flat majority | Group-balanced | Highest authority |
|---:|---:|---:|---:|
| 0.0 | 0.97168 | 0.92273 | 0.78476 |
| 0.5 | 0.89850 | 0.89343 | 0.78085 |
| 1.0 | 0.77912 | 0.87602 | 0.77912 |

Population standard deviation of seed-level accuracy:

| ρ | Flat majority | Group-balanced | Highest authority |
|---:|---:|---:|---:|
| 0.0 | 0.00531 | 0.00780 | 0.01316 |
| 0.5 | 0.00942 | 0.00884 | 0.01156 |
| 1.0 | 0.01228 | 0.01096 | 0.01228 |

The result follows the predicted trade-off in this generator. With independent reports (ρ=0), flat majority uses the additional observations and performs best. With perfect within-group copying (ρ=1), flat majority effectively lets the six-record group dominate; group balancing performs better. The highest-authority policy is a single-record baseline and is insensitive to the number of downstream copies.

## Interpretation

The experiment supports a limited conclusion: record count is not a safe proxy for independent evidential support when records share upstream provenance. It also shows why simply collapsing all related records is not a universal fix. If records are independent, aggregation can be useful.

The practical implication is not “always vote by source group.” It is that an operational system should preserve lineage and make dependence assumptions explicit before treating repeated records as corroboration.

## Limitations and threats to validity

- The ground-truth generator is known and symmetric.
- The number and identity of provenance groups are supplied perfectly.
- All upstream groups have equal error rates and are mutually independent.
- The dependency graph is static; partial lineage and unknown common causes are absent.
- The task is binary and uses accuracy only; asymmetric business costs, abstention, calibration and decision thresholds are not evaluated.
- The group-balanced policy uses a fixed rule, not learned dependency estimation.
- No real business records, operator feedback or production runtime are involved.
- Results are specific to the chosen group sizes, error rate and copying mechanism.

## Next experiments

1. Introduce missing and incorrect lineage, then measure the break-even point at which grouping becomes harmful.
2. Add unequal source reliability and scoped authority; compare fixed weighting with calibrated group-level likelihoods.
3. Include correlated upstream groups and hidden common causes.
4. Evaluate false authorisation and false blocking under asymmetric costs, not accuracy alone.
5. Compare against probabilistic graphical models and provenance-aware aggregation baselines.
6. Run a separately implemented replication before making a stronger claim.

## References

- Dietterich, T. G. (2000). “Ensemble Methods in Machine Learning.” *Multiple Classifier Systems*, LNCS 1857, 1–15. https://doi.org/10.1007/3-540-45014-9_1
- Kuncheva, L. I., & Whitaker, C. J. (2003). “Measures of diversity in classifier ensembles and their relationship with the ensemble accuracy.” *Machine Learning*, 51, 181–207. https://doi.org/10.1023/A:1022859003006
- Green, T. J., Karvounarakis, G., & Tannen, V. (2007). “Provenance semirings.” *PODS 2007*, 31–40. https://doi.org/10.1145/1265530.1265535
