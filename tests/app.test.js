import test from "node:test";
import assert from "node:assert/strict";
import { demoMatches, filterMatches } from "../app.js";

test("filters matches by a case-insensitive team name", () => {
  const results = filterMatches(demoMatches, { team: "sImBa" });

  assert.equal(results.length, 1);
  assert.equal(results[0].home, "Simba SC");
});

test("filters matches by date and competition together", () => {
  const match = demoMatches.find((item) => item.competition === "Kombe la Mfano");
  const results = filterMatches(demoMatches, {
    date: match.date,
    competition: match.competition,
  });

  assert.deepEqual(results, [match]);
});

test("returns no matches when filters do not match", () => {
  assert.deepEqual(
    filterMatches(demoMatches, { team: "Timu Isiyopo" }),
    [],
  );
});

test("returns all demo matches when filters are empty", () => {
  assert.equal(filterMatches(demoMatches).length, 5);
});
