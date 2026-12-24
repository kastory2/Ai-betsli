export function parseGeminiMatches(responseText, maxMatches = 3, aiScoreText = "") {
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
    if (!["1", "2"].includes(match.market)) {
      throw new Error(`Gemini must select only home (1) or away (2) at index ${index}`);
    }
    const selectedOdds =
      match.market === "1"
        ? match.odds?.home
        : match.odds?.away;
    if (typeof selectedOdds !== "string" || !selectedOdds.trim()) {
      throw new Error(`Gemini response has no displayed odds for match at index ${index}`);
    }
    if (!Number.isFinite(Number(selectedOdds)) || Number(selectedOdds) < 1.25) {
      throw new Error(`Gemini selected odds below 1.25 for match at index ${index}`);
    }
    if (
      typeof match.statsSummary !== "string" ||
      typeof match.statsEvidence !== "string" ||
      match.statsEvidence.trim().length < 12 ||
      !normalizeEvidence(aiScoreText).includes(normalizeEvidence(match.statsEvidence))
    ) {
      throw new Error(`Gemini did not provide verifiable AiScore statistics for match at index ${index}`);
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
      statsSummary: match.statsSummary.slice(0, 500),
      statsEvidence: match.statsEvidence.slice(0, 500),
    };
  });
  const distinctMatches = new Set(
    matches.map(
      (match) =>
        `${normalizeTeam(match.home)}:${normalizeTeam(match.away)}`,
    ),
  );
  if (distinctMatches.size !== matches.length) {
    throw new Error("Gemini returned duplicate fixtures");
  }

  function normalizeEvidence(value) {
    return String(value ?? "")
      .replace(/\s+/g, " ")
      .trim()
      .toLocaleLowerCase();
  }

  return {
    summary: parsed.summary.slice(0, 1000),
    matches,
    disclaimer:
      "AI imechagua matokeo kutoka kwenye taarifa zinazoonekana. Huu si utabiri wala hakikisho la ushindi; kagua uteuzi kabla ya kuitumia.",
  };
}

export function parseFinishedResults(responseText, pendingMatches) {
  const cleaned = String(responseText)
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error("Gemini returned invalid result JSON");
  }
  if (!parsed || !Array.isArray(parsed.results)) {
    throw new Error("Gemini response is missing results");
  }

  const pendingById = new Map(pendingMatches.map((match) => [match.id, match]));
  return parsed.results.flatMap((result) => {
    if (
      !result ||
      typeof result.id !== "string" ||
      !pendingById.has(result.id) ||
      result.status !== "finished" ||
      typeof result.score !== "string" ||
      !/^\d{1,2}\s*[-:]\s*\d{1,2}$/.test(result.score)
    ) {
      return [];
    }

    const expected = pendingById.get(result.id);
    if (
      normalizeTeam(result.home) !== normalizeTeam(expected.home) ||
      normalizeTeam(result.away) !== normalizeTeam(expected.away)
    ) {
      return [];
    }

    const [homeGoals, awayGoals] = result.score.split(/[-:]/).map(Number);
    const actualMarket =
      homeGoals > awayGoals ? "1" : homeGoals === awayGoals ? "X" : "2";
    return [{
      id: result.id,
      status: "finished",
      score: `${homeGoals}-${awayGoals}`,
      actualMarket,
      selectionResult: actualMarket === expected.market ? "won" : "lost",
      checkedAt: new Date().toISOString(),
    }];
  });
}

function normalizeTeam(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function createMatchId(match, date) {
  return `${date}:${normalizeTeam(match.home)}:${normalizeTeam(match.away)}`;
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

export function isChallengePage(text) {
  const normalized = String(text).toLowerCase();
  return (
    normalized.includes("captcha") ||
    normalized.includes("verify you are human") ||
    normalized.includes("security verification") ||
    normalized.includes("performing security verification") ||
    normalized.includes("security service to protect") ||
    normalized.includes("cloudflare") ||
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
