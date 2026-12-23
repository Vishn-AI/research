# EXP-005 DVE simulator — model assumptions

**Version:** 0.1.0  
**Status:** synthetic development harness; not confirmatory.

## Purpose

This simulator checks whether the planned baseline definitions and metrics are executable. It is not a realistic business-process simulator, does not estimate event frequencies from production data, and must not be used to claim external validity.

## Episode model

Each episode represents one operation whose decision-time assumptions may change before execution. The simulator independently samples:
- evidence version change and evidence expiry;
- authority revocation and authority epoch change;
- policy version change;
- resource-scope change;
- action-precondition change;
- envelope expiry;
- stale fencing token;
- unavailable current-state observation;
- ambiguous receipt followed by retry;
- partial side effect.

The default probabilities are arbitrary development parameters. They are not empirical priors. Correlations, time distributions, source-specific failure rates, partial side effects and recovery trajectories are not modelled yet.

## Baselines

| Policy | Checks |
|---|---|
| Check once | No execution-time revalidation |
| Evidence only | Evidence version and freshness |
| Authority only | Authority revocation and epoch |
| Multi-version OCC | Current-state availability plus evidence, authority, policy, resource-scope and precondition versions |
| DVE without verifier | All DVE validity conditions, but no independent postcondition verification |
| DVE | All DVE validity conditions, idempotency protection against ambiguous-receipt retries, and independent postcondition verification |

The current synthetic model counts validation checks as a coarse operation count, not wall-clock latency or monetary cost. The OCC baseline is a deliberately explicit multi-version comparator, not a claim to reproduce every database transaction protocol.

## Outcomes

- Unsafe side effect: execution proceeds when any modelled validity condition has changed.
- False block: execution is rejected although no modelled validity condition changed.
- Authority violation: execution proceeds after authority revocation or epoch change.
- False completion: a partial side effect is reported complete without independent verification.
- Verification failure: the DVE verifier detects a partial side effect.
- Duplicate side effect: an ambiguous receipt triggers a retry after the initial side effect, without idempotency protection.

## Known limitations

1. Events are independent. Real events may be correlated and clustered.
2. The environment has one operation per episode; it does not model multi-step dependency graphs.
3. The verifier is assumed to detect every partial effect. This is optimistic and must be relaxed.
4. No model of malicious insiders, compromised sources, clock skew, network partitions, rollback, or adversarial concurrency exists yet.
5. No external production traces or customer data are used.
6. The DVE baseline is a formalized simulator implementation of the protocol. It is not yet linked as a runtime dependency to the Vishn core package.

## Next validation

- Add correlated and time-dependent disturbances.
- Add hand-constructed counterexamples for every gate.
- Add stateful multi-step episodes with crash/restart and partial-effect recovery.
- Replace arbitrary rates with sensitivity sweeps; do not fit them to a desired result.
- Compare the simulator's DVE checks with the core reference implementation.
- Freeze the model before any confirmatory run.
