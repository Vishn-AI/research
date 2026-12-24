# EXP-006 — Temporal provenance under operational faults

**Status:** G1 reference implementation and pilot harness  
**Evidence status:** Synthetic pilot only; not a result supporting a research claim

This directory contains an executable reference implementation for the
preregistered protocol. It defines four small projections over a common
observation stream: latest-write-wins, event-sourced replay, bitemporal
selection, and a provenance-aware projection with explicit supersession and
conservative abstention on unresolved conflicts.

## Run

From this directory:

    python -m unittest -v
    python run.py --cases 1000 --seed-start 0 --output results/pilot.json

The pilot uses fixed seeds and emits raw counts and rates. It is a development
run, not the held-out evaluation specified by the protocol.

## Known limitations

- The four baselines are minimal semantic references, not mature production systems.
- The generator currently samples a narrow binary payment-state problem.
- Default fault rates are exploratory and are not frozen for final evaluation.
- The conservative conflict rule may increase unnecessary abstention.
- The current API passes the Case object to each projection. Evaluator isolation
  is therefore not enforced at the type or process boundary.
- The pilot does not establish novelty, superiority, customer value or production reliability.

The next gate is to separate engine inputs from evaluator truth, freeze a
sample-size plan and test generator invariants before a held-out run.

## Landing provenance and execution status (2026-12-24)

- Source: branch `research/exp-004-temporal-provenance-protocol` (head `8e1aa8546292a1d7a907575b552d1e98e2d52b7a`, engine baseline observation-time fix `9a760a6d1a92eb2fc94111e1b93df05f5ab962d1`), originally authored in PR #1.
- Renumbered to **EXP-006** because `EXP-004` on `main` is already *Correlated evidence*. The unmerged PR #1 is left open; this directory preserves its protocol and code.
- `latest_write_wins` selects the last item in the shuffled arrival stream (last received update), matching B0's declared contract rather than sorting by event timestamp.
- Unit tests: `python3 -m unittest test_engine.py` (5 tests).
- Reference pilot: `python3 run.py --cases 2000 --output results/pilot.json`.
- Post-pilot exploratory sensitivity and paired analysis: `python3 analyze.py` (writes `results/sensitivity.json`). Labelled **exploratory**, not a preregistered confirmatory run.

### Key honest finding

In the reference generator, correction events have `observed_time = 5` while `decision_time = 4`, so supersession links never activate before the decision (0/10,000 cases). At `decision_time = 4`, B3 (`provenance_temporal`) matches B1/B2 on invalid action (0.046) and false completion (0.0245) while abstaining on 14.95% of cases versus 0% for B1/B2 — i.e., the reference B3 underperforms bitemporal replay once abstention is counted. At `decision_time = 6` (corrections visible in 7.03% of cases on exploratory seeds 200000–209999), B3 invalid action is 3.54% (still identical to B1/B2) and abstention drops to 11.63% (still versus 0% for B1/B2); see `results/sensitivity.json`. Six protocol fault types are not yet implemented in the reference generator, so this study remains at gate **G1**, not G2.
