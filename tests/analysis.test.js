import test from "node:test";
import assert from "node:assert/strict";
import { isChallengePage, parseGeminiMatches } from "../scripts/analysis.mjs";

test("parses Gemini match summaries and includes a non-prediction disclaimer", () => {
  const analysis = parseGeminiMatches(
    JSON.stringify({
      summary: "Mechi mbili zinaonekana.",
      matches: [
        {
          home: "Simba SC",
          away: "Yanga SC",
          odds: { home: "2.0", draw: "3.0", away: "3.5" },
          note: "Derby ya ligi.",
        },
      ],
    }),
  );

  assert.equal(analysis.matches.length, 1);
  assert.equal(analysis.matches[0].home, "Simba SC");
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
