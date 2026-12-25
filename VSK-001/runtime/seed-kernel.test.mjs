import test from "node:test";
import assert from "node:assert/strict";
import { createSeedKernel, verifyEventChain } from "./seed-kernel.mjs";

const capability = async (input) => ({ status: "success", evidence: { observed: input.value } });
const verifier = async ({ result }) => ({ passed: result.evidence.observed === "ok", evidence: { checked: true } });
const base = {
  schema: "vsk/1",
  id: "seed-demo",
  objective: "Complete a bounded, verifiable research task",
  tasks: [{
    id: "task-a",
    description: "Run the first verified task",
    capability: "inspect",
    verifyWith: "check",
    input: { value: "ok" },
    dependsOn: [],
    priority: 1,
    maxAttempts: 1
  }]
};
const adapters = { capabilities: { inspect: capability }, verifiers: { check: verifier } };

test("executes a task only after independent verification", async () => {
  const kernel = createSeedKernel(base, adapters);
  const result = await kernel.run();
  assert.equal(result.status, "complete");
  assert.equal(result.tasks[0].status, "completed");
  assert.equal(result.tasks[0].evidence.length, 1);
  assert.equal(verifyEventChain(result.events), true);
});

test("does not mark a task complete when verification fails", async () => {
  const kernel = createSeedKernel(base, {
    capabilities: adapters.capabilities,
    verifiers: { check: async () => ({ passed: false, reason: "evidence insufficient", evidence: {} }) }
  });
  const result = await kernel.run();
  assert.equal(result.status, "failed");
  assert.equal(result.tasks[0].status, "failed");
});

test("respects dependencies and priority", async () => {
  const order = [];
  const manifest = {
    ...base,
    tasks: [
      { ...base.tasks[0], id: "second", dependsOn: ["first"], priority: 99 },
      { ...base.tasks[0], id: "first", dependsOn: [], priority: 1 }
    ]
  };
  const kernel = createSeedKernel(manifest, {
    capabilities: { inspect: async () => { order.push("ran"); return { status: "success", evidence: {} }; } },
    verifiers: { check: async () => ({ passed: true, evidence: {} }) }
  });
  const result = await kernel.run();
  assert.equal(result.status, "complete");
  assert.equal(order.length, 2);
  assert.equal(result.tasks.find((task) => task.id === "first").status, "completed");
});

test("accepts bounded planner proposals using only registered capabilities", async () => {
  let proposed = false;
  const kernel = createSeedKernel({ ...base, tasks: [] }, {
    ...adapters,
    planner: async () => {
      if (proposed) return [];
      proposed = true;
      return [{ ...base.tasks[0], id: "planned-task" }];
    }
  });
  const result = await kernel.run();
  assert.equal(result.status, "complete");
  assert.equal(result.tasks[0].id, "planned-task");
});

test("rejects unregistered capabilities and caps planner expansion", async () => {
  const kernel = createSeedKernel({ ...base, tasks: [] }, {
    ...adapters,
    planner: async () => [{ ...base.tasks[0], id: "unsafe", capability: "execute_arbitrary_code" }]
  });
  const result = await kernel.run();
  assert.equal(result.status, "blocked");
  assert.equal(result.tasks.length, 0);
  assert.equal(result.events.some((event) => event.type === "planner.rejected"), true);
});

test("detects event-chain tampering", async () => {
  const kernel = createSeedKernel(base, adapters);
  const result = await kernel.run();
  const altered = structuredClone(result.events);
  altered[1].data.taskId = "tampered";
  assert.equal(verifyEventChain(altered), false);
});

test("enforces a hard cycle budget", async () => {
  const budgetManifest = { ...base, tasks: [{ ...base.tasks[0], maxAttempts: 2 }] };
  const kernel = createSeedKernel(budgetManifest, {
    capabilities: { inspect: async () => { throw new Error("temporary"); } },
    verifiers: adapters.verifiers,
    maxCycles: 1
  });
  const result = await kernel.run();
  assert.equal(result.status, "budget_exhausted");
});
