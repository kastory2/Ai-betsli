import test from "node:test";
import assert from "node:assert/strict";
import {
  extractBookingCode,
  isChallengePage,
  isShareUrl,
  parseFinishedResults,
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
          statsSummary: "Timu A imecheza hivi karibuni.",
          statsEvidence: "Recent form: Team A W-D-W",
        },
      ],
    }),
    2,
    "Fixture: Team A vs Team B. Recent form: Team A W-D-W",
  );

  assert.equal(analysis.matches.length, 1);
  assert.equal(analysis.matches[0].home, "Simba SC");
  assert.equal(analysis.matches[0].market, "1");
  assert.equal(analysis.matches[0].statsSummary, "Timu A imecheza hivi karibuni.");
  assert.match(analysis.disclaimer, /si utabiri/);
});

test("rejects malformed or incomplete Gemini JSON", () => {
  assert.throws(() => parseGeminiMatches("not-json"), /invalid JSON/);
  assert.throws(
    () => parseGeminiMatches(JSON.stringify({ matches: [] })),
    /missing summary or matches/,
  );
  assert.throws(
    () =>
      parseGeminiMatches(
        JSON.stringify({
          summary: "x",
          matches: [{
            home: "A",
            away: "B",
            market: "X",
            odds: { home: "1.5", draw: "3.0", away: "2.0" },
            statsSummary: "Stats",
            statsEvidence: "Exact visible evidence",
          }],
        }),
        2,
        "Exact visible evidence",
      ),
    /only home \(1\) or away \(2\)/,
  );
  assert.throws(
    () =>
      parseGeminiMatches(
        JSON.stringify({
          summary: "x",
          matches: [{
            home: "A",
            away: "B",
            market: "1",
            odds: { home: "1.20", draw: "3.0", away: "2.0" },
            statsSummary: "Stats",
            statsEvidence: "Exact visible evidence",
          }],
        }),
        2,
        "Exact visible evidence",
      ),
    /below 1\.25/,
  );
});

test("stops when the page presents bot verification", () => {
  assert.equal(isChallengePage("Please verify you are human"), true);
  assert.equal(isChallengePage("Performing security verification by Cloudflare"), true);
  assert.equal(isChallengePage("Arsenal vs Chelsea"), false);
});

test("extracts only labelled booking codes and share-style links", () => {
  assert.equal(extractBookingCode("Booking code: AB123456"), "AB123456");
  assert.equal(extractBookingCode("ARSENAL BETSLIP"), null);
  assert.equal(isShareUrl("https://betpawa.co.tz/share/AB123456"), true);
  assert.equal(isShareUrl("https://betpawa.co.tz/"), false);
});

test("only records final scores for exact tracked fixtures", () => {
  const pending = [{
    id: "today:team a:team b",
    home: "Team A",
    away: "Team B",
    market: "1",
    status: "pending",
  }];
  const updates = parseFinishedResults(
    JSON.stringify({
      results: [
        {
          id: pending[0].id,
          home: "Team A",
          away: "Team B",
          status: "finished",
          score: "2-1",
        },
        {
          id: "invented",
          home: "Team X",
          away: "Team Y",
          status: "finished",
          score: "9-0",
        },
      ],
    }),
    pending,
  );
  assert.equal(updates.length, 1);
  assert.equal(updates[0].selectionResult, "won");
  assert.equal(updates[0].actualMarket, "1");
});

test("rejects duplicate picks for the same fixture", () => {
  const fixture = {
    home: "Team A",
    away: "Team B",
    market: "1",
    odds: { home: "1.5", draw: "3.0", away: "2.0" },
    statsSummary: "Visible form data",
    statsEvidence: "Exact visible evidence for stats",
  };
  assert.throws(
    () =>
      parseGeminiMatches(
        JSON.stringify({
          summary: "Two picks",
          matches: [fixture, { ...fixture, market: "2" }],
        }),
        2,
        "Exact visible evidence for stats",
      ),
    /duplicate fixtures/,
  );
});

test("allows a BetPawa-only selection without AiScore stats", () => {
  const analysis = parseGeminiMatches(
    JSON.stringify({
      summary: "Chaguo moja la odds.",
      matches: [{
        home: "Team A",
        away: "Team B",
        market: "2",
        odds: { home: "2.1", draw: "3.2", away: "1.25" },
      }],
    }),
    2,
  );
  assert.equal(analysis.matches.length, 1);
  assert.equal(analysis.matches[0].market, "2");
  assert.equal(analysis.matches[0].statsSummary, "");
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
