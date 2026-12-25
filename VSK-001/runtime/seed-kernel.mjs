import { createHash } from "node:crypto";

const clone = (value) => structuredClone(value);
const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key);

function stable(value) {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stable(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

const hash = (value) => createHash("sha256").update(stable(value)).digest("hex");

function validateTask(task, knownIds) {
  if (!task || typeof task !== "object" || Array.isArray(task)) throw new Error("Task must be an object");
  for (const key of ["id", "description", "capability", "verifyWith"]) {
    if (typeof task[key] !== "string" || !task[key].trim()) throw new Error(`Task requires ${key}`);
  }
  if (!Array.isArray(task.dependsOn)) throw new Error(`Task ${task.id} requires dependsOn array`);
  if (task.dependsOn.includes(task.id)) throw new Error(`Task ${task.id} cannot depend on itself`);
  if (!Number.isInteger(task.priority ?? 0)) throw new Error(`Task ${task.id} priority must be an integer`);
  if (!Number.isInteger(task.maxAttempts ?? 1) || (task.maxAttempts ?? 1) < 1 || (task.maxAttempts ?? 1) > 5) {
    throw new Error(`Task ${task.id} maxAttempts must be between 1 and 5`);
  }
  for (const dependency of task.dependsOn) {
    if (!knownIds.has(dependency)) throw new Error(`Task ${task.id} has unknown dependency ${dependency}`);
  }
  if (!hasOwn(task, "input")) throw new Error(`Task ${task.id} requires input`);
}

function validateManifest(manifest) {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) throw new Error("Manifest must be an object");
  if (manifest.schema !== "vsk/1") throw new Error("Unsupported seed-kernel schema; expected vsk/1");
  if (typeof manifest.id !== "string" || !manifest.id.trim()) throw new Error("Manifest id is required");
  if (typeof manifest.objective !== "string" || !manifest.objective.trim()) throw new Error("Manifest objective is required");
  if (!Array.isArray(manifest.tasks) || manifest.tasks.length > 100) throw new Error("Manifest tasks must be an array of at most 100 tasks");
  const ids = new Set();
  for (const task of manifest.tasks) {
    if (!task || typeof task.id !== "string" || ids.has(task.id)) throw new Error("Task IDs must be unique non-empty strings");
    ids.add(task.id);
  }
  for (const task of manifest.tasks) validateTask(task, ids);
  return true;
}

function appendEvent(state, type, data) {
  const previousHash = state.events.at(-1)?.hash ?? "GENESIS";
  const payload = { sequence: state.events.length + 1, type, data: clone(data), previousHash };
  state.events.push({ ...payload, hash: hash(payload) });
}

function taskState(task) {
  return { ...clone(task), status: "pending", attempts: 0, lastError: null, evidence: [] };
}

export function createSeedKernel(manifest, {
  capabilities = {},
  verifiers = {},
  planner = null,
  maxTasks = 100,
  maxCycles = 100
} = {}) {
  validateManifest(manifest);
  if (!Number.isInteger(maxTasks) || maxTasks < manifest.tasks.length || maxTasks > 1000) throw new Error("maxTasks must be between initial task count and 1000");
  if (!Number.isInteger(maxCycles) || maxCycles < 1 || maxCycles > 1000) throw new Error("maxCycles must be between 1 and 1000");
  for (const task of manifest.tasks) {
    if (typeof capabilities[task.capability] !== "function") throw new Error(`Missing trusted capability adapter: ${task.capability}`);
    if (typeof verifiers[task.verifyWith] !== "function") throw new Error(`Missing independent verifier: ${task.verifyWith}`);
  }
  if (planner !== null && typeof planner !== "function") throw new Error("planner must be a function or null");

  const state = {
    manifest: { id: manifest.id, objective: manifest.objective },
    tasks: manifest.tasks.map(taskState),
    events: [],
    cycles: 0,
    status: "ready"
  };
  appendEvent(state, "kernel.initialized", { manifestId: manifest.id, objective: manifest.objective, taskCount: state.tasks.length });

  function addProposals(proposals) {
    if (proposals === undefined || proposals === null) return 0;
    if (!Array.isArray(proposals) || proposals.length > 5) throw new Error("Planner may propose at most five tasks per cycle");
    if (state.tasks.length + proposals.length > maxTasks) throw new Error("Task budget exhausted");
    const existing = new Set(state.tasks.map((task) => task.id));
    const batchIds = new Set(proposals.map((task) => task?.id));
    if (batchIds.size !== proposals.length || proposals.some((task) => existing.has(task?.id))) {
      throw new Error("Planner proposed duplicate or existing task IDs");
    }
    const known = new Set([...existing, ...batchIds]);
    for (const task of proposals) {
      validateTask(task, known);
      if (typeof capabilities[task.capability] !== "function") throw new Error(`Unregistered capability: ${task.capability}`);
      if (typeof verifiers[task.verifyWith] !== "function") throw new Error(`Unregistered verifier: ${task.verifyWith}`);
    }
    for (const task of proposals) state.tasks.push(taskState(task));
    if (proposals.length) appendEvent(state, "tasks.proposed", { taskIds: proposals.map((task) => task.id) });
    return proposals.length;
  }

  function snapshot() {
    return clone(state);
  }

  async function cycle() {
    if (state.status === "complete" || state.status === "failed" || state.status === "blocked" || state.status === "budget_exhausted") {
      return snapshot();
    }
    if (state.cycles >= maxCycles) {
      state.status = "budget_exhausted";
      appendEvent(state, "kernel.budget_exhausted", { maxCycles });
      return snapshot();
    }

    state.cycles += 1;
    if (planner) {
      try {
        const proposals = await planner({
          objective: state.manifest.objective,
          state: snapshot(),
          availableCapabilities: Object.keys(capabilities),
          availableVerifiers: Object.keys(verifiers)
        });
        addProposals(proposals);
      } catch (error) {
        appendEvent(state, "planner.rejected", { message: error.message });
      }
    }

    for (const task of state.tasks) {
      if (task.status !== "pending") continue;
      const dependencies = task.dependsOn.map((id) => state.tasks.find((candidate) => candidate.id === id));
      if (dependencies.some((dependency) => ["failed", "blocked"].includes(dependency.status))) {
        task.status = "blocked";
        task.lastError = "A dependency did not complete";
        appendEvent(state, "task.blocked", { taskId: task.id, reason: task.lastError });
      }
    }

    const ready = state.tasks
      .filter((task) => task.status === "pending" &&
        task.dependsOn.every((id) => state.tasks.find((candidate) => candidate.id === id)?.status === "completed"))
      .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0) || a.id.localeCompare(b.id));

    if (!ready.length) {
      const pending = state.tasks.some((task) => task.status === "pending");
      const failed = state.tasks.some((task) => task.status === "failed");
      const blocked = state.tasks.some((task) => task.status === "blocked");
      state.status = state.tasks.length === 0 || pending || blocked ? "blocked" : failed ? "failed" : "complete";
      appendEvent(state, `kernel.${state.status}`, { cycles: state.cycles });
      return snapshot();
    }

    const task = ready[0];
    task.attempts += 1;
    task.status = "running";
    appendEvent(state, "task.started", { taskId: task.id, attempt: task.attempts });

    try {
      const result = await capabilities[task.capability](clone(task.input), {
        objective: state.manifest.objective,
        task: clone(task),
        state: snapshot()
      });
      if (!result || result.status !== "success" || !hasOwn(result, "evidence")) {
        throw new Error("Capability must return { status: 'success', evidence }");
      }
      const verdict = await verifiers[task.verifyWith]({
        task: clone(task),
        result: clone(result),
        state: snapshot()
      });
      if (!verdict || verdict.passed !== true || !hasOwn(verdict, "evidence")) {
        throw new Error(verdict?.reason || "Independent verification did not pass");
      }
      task.status = "completed";
      task.evidence.push({ execution: clone(result.evidence), verification: clone(verdict.evidence) });
      task.lastError = null;
      appendEvent(state, "task.verified", { taskId: task.id, attempt: task.attempts, evidence: task.evidence.at(-1) });
    } catch (error) {
      task.lastError = String(error.message || error);
      task.status = task.attempts < (task.maxAttempts ?? 1) ? "pending" : "failed";
      appendEvent(state, "task.attempt_rejected", { taskId: task.id, attempt: task.attempts, status: task.status, reason: task.lastError });
    }

    const allSettled = state.tasks.every((item) => ["completed", "failed", "blocked"].includes(item.status));
    if (allSettled) {
      state.status = state.tasks.some((item) => item.status !== "completed") ? "failed" : "complete";
      appendEvent(state, `kernel.${state.status}`, { cycles: state.cycles });
    } else {
      state.status = "running";
    }
    return snapshot();
  }

  async function run({ maxAdditionalCycles = maxCycles } = {}) {
    if (!Number.isInteger(maxAdditionalCycles) || maxAdditionalCycles < 1 || maxAdditionalCycles > maxCycles) {
      throw new Error("maxAdditionalCycles must be between 1 and maxCycles");
    }
    let result = snapshot();
    for (let index = 0; index < maxAdditionalCycles; index += 1) {
      if (["complete", "failed", "blocked", "budget_exhausted"].includes(result.status)) break;
      result = await cycle();
    }
    if (!["complete", "failed", "blocked", "budget_exhausted"].includes(result.status) && state.cycles >= maxCycles) {
      result = await cycle();
    }
    return result;
  }

  return { cycle, run, snapshot };
}

export function verifyEventChain(events) {
  if (!Array.isArray(events)) return false;
  let previousHash = "GENESIS";
  for (let index = 0; index < events.length; index += 1) {
    const { hash: recordedHash, ...payload } = events[index];
    if (payload.sequence !== index + 1 || payload.previousHash !== previousHash) return false;
    if (hash(payload) !== recordedHash) return false;
    previousHash = recordedHash;
  }
  return true;
}
