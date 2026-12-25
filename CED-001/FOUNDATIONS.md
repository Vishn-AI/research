# CED-001 — Foundations and Formal Semantics

**Version:** 0.1.0  
**Status:** Executable research specification  
**Claim level:** A proposed formalism with a reference interpreter; no claim of scientific novelty or general intelligence.

## 1. Scope

CED-001 investigates a small set of computational primitives: entity, identity, state, relation, observation, transition and invariant. Its purpose is to make assumptions explicit and executable. It does not assume that these primitives are fundamental to physics, nor that a JSON interpreter constitutes a new physical dimension.

The word *dimension* is reserved for a defined mathematical or physical quantity. A larger state space is not, by itself, an additional spatial dimension.

## 2. Mathematical objects

A v0.1 program is a tuple

[
P = (E, R, S_0, T, I)
]

where:

- (E) is a finite set of typed entities;
- (R \subseteq E \times L \times E) is a finite labelled relation set;
- (S_0) is the initial state, represented as a finite JSON value;
- (T) is a finite set of declared transition rules;
- (I) is a finite set of state predicates called invariants.

A runtime configuration is

[
C_n = (P, S_n, H_n, n)
]

where (S_n) is the current state, (H_n) is the accepted event history, and (n) is the number of accepted transitions.

A transition rule (t \in T) contains a guard (g_t) and a finite ordered effect sequence (A_t). The v0.1 guard language is intentionally restricted to path existence, equality and numeric order comparisons. The effect language is restricted to setting a path and incrementing a numeric path.

## 3. Transition semantics

A transition is enabled when its guard evaluates to true:

[
enabled(t,S) \iff g_t(S)=true
]

Effects are applied to a copy of the state, producing candidate (S'):

[
S' = apply(A_t,S)
]

The transition is accepted only if every invariant holds:

[
accept(t,S,S') \iff enabled(t,S) \land \bigwedge_{i\in I} i(S')
]

The state update is atomic:

[
S_{n+1} =
\begin{cases}
S' & \text{if } accept(t,S_n,S') \\
S_n & \text{otherwise}
\end{cases}
]

A rejected transition does not append an accepted event. A successful transition records the transition identifier, sequence number, prior state hash and resulting state hash.

## 4. Invariants

An invariant is a predicate over the complete candidate state. Invariants are safety conditions, not goals. The interpreter checks all declared invariants after effects and before committing the candidate.

The v0.1 interpreter supports:
- `exists`: a path is present;
- `eq`: a path equals a JSON value;
- `gte`: a numeric path is greater than or equal to a numeric value;
- `lte`: a numeric path is less than or equal to a numeric value;
- `implies`: a nested implication, true when its antecedent is false or its consequent is true.

Unknown operators fail closed. Missing paths do not silently become zero, false or null.

## 5. Determinism and termination

Given the same valid program, initial state and transition selection order, v0.1 produces the same sequence of states. The bounded runner stops when no transition is enabled or when its declared step limit is reached. The step limit prevents unbounded execution; reaching it is reported as a limit condition, not success.

## 6. Event integrity

Each accepted event includes a digest of the previous state and resulting state. This creates a hash-linked sequence within one execution. It provides tamper evidence only relative to a separately retained trusted head digest. It does not authenticate an author, protect a compromised host, or provide distributed consensus.

## 7. Observation

An observation is an externally supplied, provenance-bearing input to a future extension of the formalism. Version 0.1 does not connect to external systems. Any later observation primitive must define source identity, observation time, valid time where applicable, scope, integrity and uncertainty.

## 8. What this formalism does not establish

CED-001 v0.1 does not establish:
- a physical higher-dimensional location;
- computation without energy or hardware;
- consciousness or subjective experience;
- AGI, ASI or universal problem-solving ability;
- autonomous self-improvement;
- scientific novelty over existing formal methods.

Those claims require separate definitions, literature review and experiments. The executable interpreter is evidence only that this finite declarative language subset has been implemented and tested.

## 9. Open research questions

1. Which parts of the entity/state/relation model add measurable value over typed graphs, state machines and term-rewriting systems?
2. Can the formalism express concurrency and partial observation without ambiguous transition semantics?
3. What is the smallest sound extension for temporal validity and provenance?
4. Can capabilities be composed from primitives in ways that generalise to held-out tasks?
5. Which properties can be statically checked, and which require runtime monitoring?
6. Does any proposed physical interpretation make predictions that differ from established physics?

## 10. Prior-art obligations

Before claiming novelty, compare CED-001 against finite-state machines, labelled transition systems, graph rewriting, term-rewriting systems, Petri nets, process calculi, event sourcing, design-by-contract, temporal logic and established programming-language semantics. A new name or syntax is not a contribution by itself.
