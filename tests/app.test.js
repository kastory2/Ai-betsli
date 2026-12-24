import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

test("dashboard no longer contains demo match labels", async () => {
  const html = await fs.readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.doesNotMatch(html, /betslip halisi/i);
  assert.match(html, /GEMINI · READ ONLY/i);
});

test("workflow uses the repository BROWSERLESS_TOKEN secret", async () => {
  const workflow = await fs.readFile(
    new URL("../.github/workflows/analyze-betpawa.yml", import.meta.url),
    "utf8",
  );
  assert.match(workflow, /BROWSERLESS_TOKEN:/);
  assert.match(workflow, /secrets\.BROWSERLESS_TOKEN/);
  assert.match(workflow, /secrets\.GEMINI_API_KEY/);
  assert.doesNotMatch(workflow, /MATCHES_JSON|generate-betslip/);
});
