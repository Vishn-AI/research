import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const clone = (value) => structuredClone(value);
const digest = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const forbiddenPathParts = new Set(["__proto__", "prototype", "constructor"]);

function pathParts(path) {
  if (typeof path !== "string" || path.length === 0) throw new Error("Path must be a non-empty string");
  const parts = path.split(".");
  if (parts.some((part) => !/^[A-Za-z_][A-Za-z0-9_-]*$/.test(part) || forbiddenPathParts.has(part))) {
    throw new Error(`Invalid path: ${path}`);
  }
  return parts;
}

function readPath(root, path) {
  let cursor = root;
  for (const part of pathParts(path)) {
    if (cursor === null || typeof cursor !== "object" || !hasOwn(cursor, part)) return { exists: false };
    cursor = cursor[part];
  }
  return { exists: true, value: cursor };
}

function writePath(root, path, value, { increment = false } = {}) {
  const parts = pathParts(path);
  let cursor = root;
  for (const part of parts.slice(0, -1)) {
    if (cursor[part] === null || typeof cursor[part] !== "object" || Array.isArray(cursor[part])) {
      throw new Error(`Cannot traverse non-object path: ${path}`);
    }
    cursor = cursor[part];
  }
  const leaf = parts.at(-1);
  if (increment) {
    if (typeof cursor[leaf] !== "number" || !Number.isFinite(cursor[leaf])) {
      throw new Error(`Increment target is not a finite number: ${path}`);
    }
    cursor[leaf] += value;
  } else {
    cursor[leaf] = clone(value);
  }
}

function validatePredicate(predicate, label) {
  if (!predicate || typeof predicate !== "object" || Array.isArray(predicate)) throw new Error(`${label} must be an object`);
  const allowed = new Set(["exists", "eq", "gte", "lte", "implies"]);
  if (!allowed.has(predicate.op)) throw new Error(`Unsupported predicate operator: ${predicate.op}`);
  if (predicate.op === "implies") {
    validatePredicate(predicate.if, `${label}.if`);
    validatePredicate(predicate.then, `${label}.then`);
    return;
  }
  pathParts(predicate.path);
  if (predicate.op === "exists" && typeof predicate.value !== "boolean") throw new Error(`${label}.exists requires a boolean value`);
  if (predicate.op === "gte" || predicate.op === "lte") {
    if (typeof predicate.value !== "number" || !Number.isFinite(predicate.value)) throw new Error(`${label} requires a finite numeric value`);
  }
  if (predicate.op === "eq" && !hasOwn(predicate, "value")) throw new Error(`${label}.eq requires value`);
}

export function validateProgram(program) {
  if (!program || typeof program !== "object" || Array.isArray(program)) throw new Error("Program must be an object");
  if (program.schema !== "ced/1") throw new Error("Unsupported CED schema; expected ced/1");
  if (typeof program.id !== "string" || !program.id.trim()) throw new Error("Program id is required");
  if (!Array.isArray(program.entities) || !Array.isArray(program.relations) ||
      !Array.isArray(program.transitions) || !Array.isArray(program.invariants)) {
    throw new Error("entities, relations, transitions and invariants must be arrays");
  }
  if (!program.initialState || typeof program.initialState !== "object" ||
      Array.isArray(program.initialState)) throw new Error("initialState must be an object");

  const entityIds = new Set();
  for (const entity of program.entities) {
    if (!entity || typeof entity.id !== "string" || !entity.id || typeof entity.type !== "string" || !entity.type) {
      throw new Error("Every entity requires a non-empty id and type");
    }
    if (entityIds.has(entity.id)) throw new Error(`Duplicate entity id: ${entity.id}`);
    entityIds.add(entity.id);
  }

  for (const relation of program.relations) {
    if (!entityIds.has(relation.from) || !entityIds.has(relation.to) || typeof relation.label !== "string" || !relation.label) {
      throw new Error("Every relation must connect declared entities with a non-empty label");
    }
  }

  const transitionIds = new Set();
  for (const transition of program.transitions) {
    if (!transition || typeof transition.id !== "string" || !transition.id) throw new Error("Every transition requires an id");
    if (transitionIds.has(transition.id)) throw new Error(`Duplicate transition id: ${transition.id}`);
    transitionIds.add(transition.id);
    if (!Array.isArray(transition.when) || !Array.isArray(transition.effects)) {
      throw new Error(`Transition ${transition.id} requires when and effects arrays`);
    }
    transition.when.forEach((p) => validatePredicate(p, `Transition ${transition.id} guard`));
    for (const effect of transition.effects) {
      if (!effect || !["set", "increment"].includes(effect.op)) throw new Error(`Unsupported effect in ${transition.id}`);
      pathParts(effect.path);
      if (effect.op === "increment" && (typeof effect.value !== "number" || !Number.isFinite(effect.value))) {
        throw new Error(`Increment in ${transition.id} requires a finite number`);
      }
      if (effect.op === "set" && !hasOwn(effect, "value")) throw new Error(`Set in ${transition.id} requires value`);
    }
  }

  const invariantIds = new Set();
  for (const invariant of program.invariants) {
    if (!invariant || typeof invariant.id !== "string" || !invariant.id) throw new Error("Every invariant requires an id");
    if (invariantIds.has(invariant.id)) throw new Error(`Duplicate invariant id: ${invariant.id}`);
    invariantIds.add(invariant.id);
    validatePredicate(invariant.predicate, `Invariant ${invariant.id}`);
  }

  return true;
}

export function evaluatePredicate(state, predicate) {
  validatePredicate(predicate, "Predicate");
  if (predicate.op === "implies") {
    return !evaluatePredicate(state, predicate.if) || evaluatePredicate(state, predicate.then);
  }
  const result = readPath(state, predicate.path);
  switch (predicate.op) {
    case "exists": return result.exists === predicate.value;
    case "eq": return result.exists && JSON.stringify(result.value) === JSON.stringify(predicate.value);
    case "gte": return result.exists && typeof result.value === "number" && result.value >= predicate.value;
    case "lte": return result.exists && typeof result.value === "number" && result.value <= predicate.value;
    default: return false;
  }
}

export function createRuntime(program) {
  validateProgram(program);
  const state = clone(program.initialState);
  const failures = program.invariants.filter((item) => !evaluatePredicate(state, item.predicate));
  if (failures.length) throw new Error(`Initial state violates invariants: ${failures.map((x) => x.id).join(", ")}`);
  return { program, state, events: [], status: "ready" };
}

export function applyTransition(runtime, transitionId) {
  const transition = runtime.program.transitions.find((item) => item.id === transitionId);
  if (!transition) return { accepted: false, reason: "unknown_transition", state: clone(runtime.state) };
  if (!transition.when.every((predicate) => evaluatePredicate(runtime.state, predicate))) {
    return { accepted: false, reason: "guard_not_satisfied", state: clone(runtime.state) };
  }

  const before = clone(runtime.state);
  const candidate = clone(runtime.state);
  try {
    for (const effect of transition.effects) {
      writePath(candidate, effect.path, effect.value, { increment: effect.op === "increment" });
    }
  } catch (error) {
    return { accepted: false, reason: "effect_error", detail: error.message, state: before };
  }

  const violations = runtime.program.invariants.filter((item) => !evaluatePredicate(candidate, item.predicate));
  if (violations.length) {
    return { accepted: false, reason: "invariant_violation", invariants: violations.map((item) => item.id), state: before };
  }

  const event = {
    sequence: runtime.events.length + 1,
    transition: transition.id,
    beforeHash: digest(before),
    afterHash: digest(candidate)
  };
  runtime.state = candidate;
  runtime.events.push(event);
  return { accepted: true, event: clone(event), state: clone(candidate) };
}

export function runDeterministically(runtime, { maxSteps = 100 } = {}) {
  if (!Number.isInteger(maxSteps) || maxSteps < 1 || maxSteps > 10000) throw new Error("maxSteps must be an integer from 1 to 10000");
  let steps = 0;
  while (steps < maxSteps) {
    let accepted = false;
    for (const transition of runtime.program.transitions) {
      const result = applyTransition(runtime, transition.id);
      if (result.accepted) {
        steps += 1;
        accepted = true;
        break;
      }
    }
    if (!accepted) {
      runtime.status = "quiescent";
      return { status: "quiescent", steps, state: clone(runtime.state), events: clone(runtime.events) };
    }
  }
  runtime.status = "step_limit";
  return { status: "step_limit", steps, state: clone(runtime.state), events: clone(runtime.events) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const path = process.argv[2];
  if (!path) {
    console.error("Usage: node CED-001/runtime/interpreter.mjs <program.json>");
    process.exitCode = 2;
  } else {
    try {
      const program = JSON.parse(await readFile(path, "utf8"));
      const runtime = createRuntime(program);
      const result = runDeterministically(runtime);
      console.log(JSON.stringify(result, null, 2));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}
