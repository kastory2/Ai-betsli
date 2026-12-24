import fs from "node:fs/promises";
import { chromium } from "playwright-core";
import { extractBookingCode } from "./result.mjs";

const token = process.env.BROWSERLESS_TOKEN;
const outputDir = process.env.OUTPUT_DIR ?? "artifacts";
const matchesInput = process.env.MATCHES_JSON;

if (!token) {
  throw new Error("BROWSERLESS_TOKEN is required");
}
if (!matchesInput) {
  throw new Error("MATCHES_JSON is required");
}

let matches;
try {
  matches = JSON.parse(matchesInput);
} catch {
  throw new Error("MATCHES_JSON must be valid JSON");
}

if (!Array.isArray(matches) || matches.length === 0 || matches.length > 10) {
  throw new Error("MATCHES_JSON must contain 1 to 10 match selections");
}

const normalizedMatches = matches.map((match, index) => {
  if (!match?.home || !match?.away) {
    throw new Error(`Match ${index + 1} requires home and away`);
  }
  const market = String(match.market ?? "1").trim();
  if (!["1", "X", "2"].includes(market)) {
    throw new Error(`Match ${index + 1} market must be 1, X, or 2`);
  }
  return { home: String(match.home), away: String(match.away), market };
});

function isChallengePage(text) {
  const normalized = text.toLowerCase();
  return (
    normalized.includes("captcha") ||
    normalized.includes("verify you are human") ||
    normalized.includes("access denied") ||
    normalized.includes("unusual traffic")
  );
}

async function findButton(page, labels) {
  for (const label of labels) {
    const locator = page.getByText(label, { exact: false }).filter({ hasText: label }).last();
    if (await locator.count()) {
      return locator;
    }
  }
  return null;
}

async function findOddForMarket(page, market) {
  const exactMarket = market === "X" ? "Draw" : market;
  const locator = page.getByText(exactMarket, { exact: true }).last();
  if (await locator.count()) {
    return locator;
  }
  return page.getByText(market, { exact: true }).last();
}

await fs.mkdir(outputDir, { recursive: true });

const browser = await chromium.connect(
  `wss://production-sfo.browserless.io/chromium/playwright?token=${encodeURIComponent(token)}`,
  { timeout: 45_000 },
);

const result = {
  success: false,
  mode: "guest-only",
  createdAt: new Date().toISOString(),
  source: "https://betpawa.co.tz",
  selections: normalizedMatches,
  bookingCode: null,
  shareLink: null,
  screenshot: null,
  error: null,
};

let browserContext = null;
let activePage = null;

try {
  browserContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
  });
  const page = await browserContext.newPage();
  activePage = page;
  page.setDefaultTimeout(12_000);

  await browserContext.route("**/*", (route) => {
    const request = route.request();
    const type = request.resourceType();
    if (["image", "font", "media"].includes(type)) {
      return route.abort();
    }
    return route.continue();
  });

  await page.goto("https://betpawa.co.tz", {
    waitUntil: "domcontentloaded",
    timeout: 30_000,
  });
  await page.waitForTimeout(4_000);

  let pageText = await page.locator("body").innerText();
  if (isChallengePage(pageText)) {
    throw new Error("BetPawa displayed a CAPTCHA, verification, or access-denied page");
  }

  const searchBox = page.locator('input[type="search"], input[placeholder*="search" i], input[aria-label*="search" i]').first();
  const searchAvailable = (await searchBox.count()) > 0;

  for (const selection of normalizedMatches) {
    if (searchAvailable) {
      await searchBox.fill(`${selection.home} ${selection.away}`);
      await page.keyboard.press("Enter");
      await page.waitForTimeout(2_000);
      await pageText;
    }

    const matchText = page.getByText(selection.home, { exact: false }).last();
    if (!(await matchText.count())) {
      throw new Error(`Match not found: ${selection.home} vs ${selection.away}`);
    }

    const row = matchText.locator("xpath=ancestor::*[self::article or self::div][1]");
    const odd = await findOddForMarket(row, selection.market);
    if (!(await odd.count())) {
      throw new Error(`Market ${selection.market} not found for ${selection.home} vs ${selection.away}`);
    }
    await odd.click();
  }

  const shareButton = await findButton(page, ["Share", "Book Bet", "Book", "Booking"]);
  if (!shareButton) {
    throw new Error("No Share/Book button was found on the betslip");
  }
  await shareButton.click();
  await page.waitForTimeout(3_000);

  const screenshotPath = `${outputDir}/betslip.png`;
  await page.screenshot({ path: screenshotPath, fullPage: true });

  pageText = await page.locator("body").innerText();
  result.bookingCode = extractBookingCode(pageText);

  const shareLink = await page.evaluate(() =>
    [...document.querySelectorAll("a")]
      .map((anchor) => anchor.href)
      .find((href) => /bet|booking|share/i.test(href)) ?? null,
  );
  result.shareLink = shareLink;
  result.screenshot = `${outputDir}/betslip.png`;
  result.success = Boolean(result.bookingCode);

  if (!result.success) {
    result.error = "Betslip loaded, but a booking code could not be extracted";
  }
} catch (error) {
  result.error = error instanceof Error ? error.message : String(error);
  try {
    const screenshotPath = `${outputDir}/betslip-error.png`;
    if (activePage) {
      await activePage.screenshot({ path: screenshotPath, fullPage: true });
      result.screenshot = screenshotPath;
    }
  } catch {
    // The JSON error remains the primary diagnostic.
  }
} finally {
  await browser.close();
}

await fs.writeFile(
  `${outputDir}/result.json`,
  JSON.stringify(result, null, 2),
);

console.log(JSON.stringify(result, null, 2));
if (!result.success) {
  process.exitCode = 1;
}
