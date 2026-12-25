# EXP-007 — Provenance- and time-constrained memory retrieval

**Status:** G1 — registered synthetic benchmark implementation.  
**Runtime:** Vishn hourly research Worker.  
**Implementation:** [Vishn core experiment](https://github.com/Vishn-AI/VishnAI/blob/main/engine/substrate-experiments.js).  
**Evidence boundary:** Constructed records with known validity, provenance and access labels.

## 1. Research question

Does filtering candidate memories by temporal validity, access scope, verification state and source provenance reduce stale or unauthorised retrieval compared with selecting the most recently observed record?

## 2. Hypothesis

For a query with an explicit entity, predicate, observation date and allowed visibility scope, a retrieval procedure that enforces all four constraints will select the valid authorised source record more often than a recency-only baseline.

## 3. Synthetic protocol

The benchmark creates four records per query:

1. A superseded public record.
2. A public record valid at the query time.
3. A future-effective public record.
4. A contemporaneous restricted record.

The baseline selects the latest observed record. The guarded procedure filters for verified records with a non-empty source reference, an inclusive validity interval containing the query date, and an allowed visibility scope. It ranks the remaining records by observation time.

The default scheduled run uses 128 queries (512 records). Seeds are deterministically derived from the research-cycle number. Query count is bounded between 16 and 512.

## 4. Metrics

- Exact target-selection accuracy.
- Temporal-validity violations.
- Access-scope violations.
- Missing source-provenance references.
- Difference in accuracy from the recency-only baseline.

The evaluator marks a run verified only when every constructed query selects its expected record and the guarded procedure has zero temporal, access and provenance violations.

## 5. Implementation and reproducibility

The executable implementation and regression tests are in the [Vishn core repository](https://github.com/Vishn-AI/VishnAI). The hourly research runtime stores each experiment result with its cycle record. Runtime status and archived results are exposed through the [research status endpoint](https://vishn-core-runtime.dhairytopia.workers.dev/status) and [latest results endpoint](https://vishn-core-runtime.dhairytopia.workers.dev/research/latest).

The protocol is deterministic for a fixed seed and bounded input. Repeated seeds and query counts should be reported separately; runtime totals must not be interpreted as independent real-world samples.

## 6. Interpretation and limitations

This is a contract test over synthetic records with known labels. The generator deliberately creates conflicting records so the constraints can be exercised. It does not measure semantic search, natural-language query understanding, embedding quality, adversarial authorization, source authenticity, real database isolation, or retrieval performance on customer data. A perfect score is not evidence of general memory intelligence.

The benchmark does not yet establish a production memory service. It does not modify production memory, policies, source code or permissions. G1 indicates an implemented and tested benchmark; the first scheduled live result and independent replication remain pending.

## 7. Evidence gate

- G0: protocol and hypotheses specified.
- G1: implementation and unit tests committed.
- G2: repeated controlled runs with baseline comparisons and error analysis.
- G3: independent implementation or replication.
- G4: validation on governed operational data with access-control review.
- G5: public claims restricted to replicated evidence.
