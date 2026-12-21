# EXP-004 — Temporal provenance under operational faults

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
