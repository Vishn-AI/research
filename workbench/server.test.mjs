import test from "node:test";
import assert from "node:assert/strict";
import { isAllowedRoute } from "./server.mjs";

test("allows only explicit research and operator routes", () => {
  assert.equal(isAllowedRoute("GET", "/research"), true);
  assert.equal(isAllowedRoute("POST", "/research/objectives"), true);
  assert.equal(isAllowedRoute("POST", "/assessment"), true);
  assert.equal(isAllowedRoute("POST", "/tick"), true);
  assert.equal(isAllowedRoute("GET", "/sessions/session-01"), true);
});

test("rejects arbitrary paths, traversal and unsupported methods", () => {
  assert.equal(isAllowedRoute("GET", "/admin"), false);
  assert.equal(isAllowedRoute("POST", "/deploy"), false);
  assert.equal(isAllowedRoute("DELETE", "/research"), false);
  assert.equal(isAllowedRoute("GET", "/sessions/../../secrets"), false);
  assert.equal(isAllowedRoute("POST", "/research/../pause"), false);
});
