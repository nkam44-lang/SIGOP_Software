import test from "node:test";
import assert from "node:assert/strict";
import { canWrite, mdaStatus, statusForPercentage, transitionReturn, visibleTabs } from "../src/domain.js";

test("KPI thresholds classify boundary values correctly", () => {
  const thresholds = { green: 90, amber: 70 };
  assert.equal(statusForPercentage(90, thresholds), "green");
  assert.equal(statusForPercentage(89.9, thresholds), "amber");
  assert.equal(statusForPercentage(70, thresholds), "amber");
  assert.equal(statusForPercentage(69.9, thresholds), "red");
  assert.equal(statusForPercentage(Number.NaN, thresholds), "red");
});

test("MDA status reflects the most severe core KPI", () => {
  assert.equal(mdaStatus({ timeliness: 100, inspectionDelivery: 90, compliance: 80 }), "green");
  assert.equal(mdaStatus({ timeliness: 100, inspectionDelivery: 80, compliance: 75 }), "amber");
  assert.equal(mdaStatus({ timeliness: 100, inspectionDelivery: 80, compliance: 59 }), "red");
});

test("tab access follows the selected role", () => {
  assert.deepEqual(visibleTabs("officer"), ["reporting", "customer-care", "operations"]);
  assert.ok(visibleTabs("executive").includes("dashboard"));
  assert.equal(visibleTabs("ict").includes("reporting"), false);
  assert.equal(canWrite("auditor"), false);
});

test("weekly return requires the officer, director, and MDA head stages", () => {
  const draft = { id: "RET-1", status: "draft" };
  const submitted = transitionReturn(draft, "submit", "officer");
  const reviewed = transitionReturn(submitted, "review", "director");
  const approved = transitionReturn(reviewed, "approve", "mdaHead");
  assert.equal(submitted.status, "submitted");
  assert.equal(reviewed.status, "reviewed");
  assert.equal(approved.status, "approved");
  assert.ok(approved.approvedAt);
  assert.throws(() => transitionReturn(draft, "approve", "mdaHead"), /cannot perform/);
  assert.throws(() => transitionReturn(approved, "return", "director"), /cannot perform/);
});
