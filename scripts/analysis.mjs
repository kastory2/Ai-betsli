export function parseGeminiMatches(responseText) {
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

  const matches = parsed.matches.slice(0, 30).map((match, index) => {
    if (
      !match ||
      typeof match !== "object" ||
      typeof match.home !== "string" ||
      typeof match.away !== "string"
    ) {
      throw new Error(`Gemini response has an invalid match at index ${index}`);
    }

    return {
      home: match.home.slice(0, 100),
      away: match.away.slice(0, 100),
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
      "Uchambuzi huu ni muhtasari wa taarifa zilizoonekana, si utabiri wala pendekezo la dau.",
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
