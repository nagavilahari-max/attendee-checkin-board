import test from "node:test";
import assert from "node:assert/strict";
import { filterAttendees, normalizeEmail } from "./filterAttendees.js";

const sample = [
  { id: "1", name: "Rohan Rao", email: "rohan@example.com", track: "Cloud", status: "checked-in" },
  { id: "2", name: "Meera Nair", email: "meera@example.com", track: "Security", status: "pending" },
];

test("filters by search query across name and track", () => {
  const res = filterAttendees(sample, { query: "sec", status: "all" });
  assert.equal(res.length, 1);
  assert.equal(res[0].id, "2");
});

test("filters by status", () => {
  const res = filterAttendees(sample, { query: "", status: "checked-in" });
  assert.equal(res.length, 1);
  assert.equal(res[0].name, "Rohan Rao");
});

test("normalizes email whitespace and casing", () => {
  assert.equal(normalizeEmail("  User@Example.COM "), "user@example.com");
});
