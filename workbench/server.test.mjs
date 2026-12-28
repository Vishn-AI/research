import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { isAllowedRoute } from "./server.mjs";

test("allows only explicit research and operator routes", () => {
  assert.equal(isAllowedRoute("GET", "/research"), true);
  assert.equal(isAllowedRoute("POST", "/research/objectives"), true);
  assert.equal(isAllowedRoute("POST", "/assessment"), true);
  assert.equal(isAllowedRoute("POST", "/tick"), true);
  assert.equal(isAllowedRoute("GET", "/sessions/session-01"), true);
  assert.equal(isAllowedRoute("GET", "/memory"), true);
  assert.equal(isAllowedRoute("GET", "/conversation"), true);
  assert.equal(isAllowedRoute("POST", "/conversation"), true);
  assert.equal(isAllowedRoute("GET", "/core-research"), true);
  assert.equal(isAllowedRoute("GET", "/vidh/status"), true);
});

test("rejects arbitrary paths, traversal and unsupported methods", () => {
  assert.equal(isAllowedRoute("GET", "/admin"), false);
  assert.equal(isAllowedRoute("POST", "/deploy"), false);
  assert.equal(isAllowedRoute("DELETE", "/research"), false);
  assert.equal(isAllowedRoute("GET", "/sessions/../../secrets"), false);
  assert.equal(isAllowedRoute("POST", "/research/../pause"), false);
  assert.equal(isAllowedRoute("POST", "/vidh/status"), false);
  assert.equal(isAllowedRoute("DELETE", "/conversation"), false);
});

test("desktop workbench exposes conversation, memory and operational panels", async () => {
  const html = await readFile(new URL("./index.html", import.meta.url), "utf8");
  const app = await readFile(new URL("./app.js", import.meta.url), "utf8");
  for (const id of ["conversation-form", "conversation-history", "operations", "vidh-status", "core-status", "memory-card", "recovery-detail"]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  for (const route of ["/conversation", "/memory", "/core-research", "/vidh/status"]) {
    assert.ok(app.includes(route), "missing workbench client route " + route);
  }
});
