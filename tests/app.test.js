import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

test("dashboard no longer contains demo match labels", async () => {
  const html = await fs.readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /Gemini huchambua mechi/i);
  assert.match(html, /HAIINGII · HAIWEKI DAU/i);
});

test("workflow uses the repository BROWSERLESS_TOKEN secret", async () => {
  const workflow = await fs.readFile(
    new URL("../.github/workflows/analyze-betpawa.yml", import.meta.url),
    "utf8",
  );
  assert.match(workflow, /BROWSERLESS_TOKEN:/);
  assert.match(workflow, /secrets\.BROWSERLESS_TOKEN/);
  assert.match(workflow, /secrets\.GEMINI_API_KEY/);
  assert.match(workflow, /MAX_MATCHES/);
  assert.doesNotMatch(workflow, /BETPAWA_PASSWORD|PLACE_BET/);
});

test("workflow does not include credentials or an action that places wagers", async () => {
  const script = await fs.readFile(
    new URL("../scripts/analyze-matches.mjs", import.meta.url),
    "utf8",
  );
  assert.match(script, /getByText\("Booking Code"/);
  assert.doesNotMatch(script, /getByText\("Log In to Place Bet"/);
  assert.doesNotMatch(script, /stake|password|login/i);
});
