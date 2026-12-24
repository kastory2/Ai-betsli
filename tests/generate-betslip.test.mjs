import test from "node:test";
import assert from "node:assert/strict";
import { extractBookingCode } from "../scripts/result.mjs";

test("extractBookingCode rejects labels and returns a likely code", () => {
  assert.equal(
    extractBookingCode("BOOKING CODE: AB12CD34 Share"),
    "AB12CD34",
  );
});

test("extractBookingCode returns null without a code", () => {
  assert.equal(extractBookingCode("Share your betslip"), null);
});
