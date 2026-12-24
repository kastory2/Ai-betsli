import test from "node:test";
import assert from "node:assert/strict";
import {
  extractBookingCode,
  isChallengePage,
  isShareUrl,
  parseGeminiMatches,
} from "../scripts/analysis.mjs";
import fs from "node:fs/promises";

test("parses Gemini match summaries and includes a non-prediction disclaimer", () => {
  const analysis = parseGeminiMatches(
    JSON.stringify({
      summary: "Mechi mbili zinaonekana.",
      matches: [
        {
          home: "Simba SC",
          away: "Yanga SC",
          market: "1",
          odds: { home: "2.0", draw: "3.0", away: "3.5" },
          note: "Derby ya ligi.",
        },
      ],
    }),
  );

  assert.equal(analysis.matches.length, 1);
  assert.equal(analysis.matches[0].home, "Simba SC");
  assert.equal(analysis.matches[0].market, "1");
  assert.match(analysis.disclaimer, /si utabiri/);
});

test("rejects malformed or incomplete Gemini JSON", () => {
  assert.throws(() => parseGeminiMatches("not-json"), /invalid JSON/);
  assert.throws(
    () => parseGeminiMatches(JSON.stringify({ matches: [] })),
    /missing summary or matches/,
  );
});

test("stops when the page presents bot verification", () => {
  assert.equal(isChallengePage("Please verify you are human"), true);
  assert.equal(isChallengePage("Arsenal vs Chelsea"), false);
});

test("extracts only labelled booking codes and share-style links", () => {
  assert.equal(extractBookingCode("Booking code: AB123456"), "AB123456");
  assert.equal(extractBookingCode("ARSENAL BETSLIP"), null);
  assert.equal(isShareUrl("https://betpawa.co.tz/share/AB123456"), true);
  assert.equal(isShareUrl("https://betpawa.co.tz/"), false);
});

test("uses a current Gemini model as the default", async () => {
  const script = await fs.readFile(
    new URL("../scripts/analyze-matches.mjs", import.meta.url),
    "utf8",
  );
  assert.match(script, /GEMINI_MODEL \?\? "gemini-3\.5-flash-lite"/);
  assert.match(script, /attempt < 3/);
  assert.match(script, /503/);
});
