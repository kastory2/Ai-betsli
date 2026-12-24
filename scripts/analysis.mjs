export function parseGeminiMatches(responseText, maxMatches = 3) {
  const cleaned = String(responseText)
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error("Gemini returned invalid JSON");
  }

  if (
    !parsed ||
    typeof parsed !== "object" ||
    !Array.isArray(parsed.matches) ||
    typeof parsed.summary !== "string"
  ) {
    throw new Error("Gemini response is missing summary or matches");
  }

  const matches = parsed.matches.slice(0, maxMatches).map((match, index) => {
    if (
      !match ||
      typeof match !== "object" ||
      typeof match.home !== "string" ||
      typeof match.away !== "string"
    ) {
      throw new Error(`Gemini response has an invalid match at index ${index}`);
    }
    if (!["1", "X", "2"].includes(match.market)) {
      throw new Error(`Gemini response has an invalid market at index ${index}`);
    }
    const selectedOdds =
      match.market === "1"
        ? match.odds?.home
        : match.market === "X"
          ? match.odds?.draw
          : match.odds?.away;
    if (typeof selectedOdds !== "string" || !selectedOdds.trim()) {
      throw new Error(`Gemini response has no displayed odds for match at index ${index}`);
    }

    return {
      home: match.home.slice(0, 100),
      away: match.away.slice(0, 100),
      market: match.market,
      competition:
        typeof match.competition === "string"
          ? match.competition.slice(0, 100)
          : null,
      kickoff:
        typeof match.kickoff === "string" ? match.kickoff.slice(0, 80) : null,
      odds:
        match.odds && typeof match.odds === "object"
          ? {
              home: typeof match.odds.home === "string" ? match.odds.home.slice(0, 20) : null,
              draw: typeof match.odds.draw === "string" ? match.odds.draw.slice(0, 20) : null,
              away: typeof match.odds.away === "string" ? match.odds.away.slice(0, 20) : null,
            }
          : { home: null, draw: null, away: null },
      note: typeof match.note === "string" ? match.note.slice(0, 500) : "",
    };
  });

  return {
    summary: parsed.summary.slice(0, 1000),
    matches,
    disclaimer:
      "AI imechagua matokeo kutoka kwenye taarifa zinazoonekana. Huu si utabiri wala hakikisho la ushindi; kagua uteuzi kabla ya kuitumia.",
  };
}

export function isChallengePage(text) {
  const normalized = String(text).toLowerCase();
  return (
    normalized.includes("captcha") ||
    normalized.includes("verify you are human") ||
    normalized.includes("access denied") ||
    normalized.includes("unusual traffic")
  );
}

export function extractBookingCode(text) {
  const labeledCode = String(text).match(
    /(?:booking\s*code|bet\s*code|booking)\s*[:#-]?\s*([A-Z0-9]{6,14})\b/i,
  );
  return labeledCode?.[1] ?? null;
}

export function isShareUrl(value) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      /(?:share|booking|ticket|bet-slip|betslip)/i.test(
        `${url.pathname}${url.search}`,
      )
    );
  } catch {
    return false;
  }
}
