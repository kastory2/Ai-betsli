const oddsLabels = [
  ["1", "home"],
  ["X", "draw"],
  ["2", "away"],
];

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function marketLabel(market) {
  return market === "1" ? "Home (1)" : "Away (2)";
}

function renderOdds(record) {
  return oddsLabels
    .map(([label, key]) => `<span>${label}: ${escapeHtml(record.odds?.[key] ?? "—")}</span>`)
    .join("");
}

function renderCard(record) {
  const outcome =
    record.status === "finished"
      ? `${escapeHtml(record.score)} · ${record.selectionResult === "won" ? "Uteuzi ulilingana" : "Uteuzi haukulingana"}`
      : `Inasubiri matokeo · Uteuzi ${marketLabel(record.market)} @ ${escapeHtml(record.selectedOdds)}`;
  const link =
    typeof record.shareLink === "string" &&
    record.shareLink.startsWith("https://www.betpawa.co.tz/")
      ? `<a class="history-link" href="${escapeHtml(record.shareLink)}" target="_blank" rel="noreferrer">Booking code: ${escapeHtml(record.bookingCode ?? "fungua link")} · Fungua link</a>`
      : "";

  return `
    <article class="history-card">
      <div>
        <div class="history-meta">${escapeHtml(record.date)} · ${escapeHtml(record.kickoff ?? "")} · ${escapeHtml(record.competition ?? "Mashindano")}</div>
        <div class="history-teams">
          <span>${escapeHtml(record.home)}</span>
          <span>${escapeHtml(record.away)}</span>
        </div>
        ${record.statsSummary ? `<p class="history-stats">AiScore: ${escapeHtml(record.statsSummary)}</p>` : ""}
        ${record.statsEvidence ? `<details class="stats-evidence"><summary>Chanzo cha takwimu</summary><p>${escapeHtml(record.statsEvidence)}</p></details>` : ""}
        ${link}
      </div>
      <div class="history-odds" aria-label="Odds 1X2">
        ${renderOdds(record)}
      </div>
      <div class="history-outcome ${escapeHtml(record.status === "pending" ? "pending" : record.selectionResult)}">
        ${outcome}
      </div>
    </article>
  `;
}

async function loadHistory() {
  const todayList = document.querySelector("#today-list");
  const historyList = document.querySelector("#history-list");
  const updatedAt = document.querySelector("#updated-at");
  const runStatus = document.querySelector("#run-status");

  try {
    const response = await fetch("./data/history.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`History request failed (${response.status})`);
    }

    const data = await response.json();
    if (!Array.isArray(data.records)) {
      throw new Error("History format is invalid");
    }

    const sorted = [...data.records].sort((a, b) =>
      `${b.date}${b.id}`.localeCompare(`${a.date}${a.id}`),
    );
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Dar_es_Salaam",
    }).format(new Date());
    const todaysMatches = sorted.filter((record) => record.date === today);
    const latestRun = Array.isArray(data.runs) ? data.runs[0] : null;

    todayList.innerHTML = todaysMatches.length
      ? todaysMatches.map(renderCard).join("")
      : '<p class="state-message">Hakuna mechi zilizochaguliwa leo bado. Workflow huanza saa 06:00 EAT.</p>';
    historyList.innerHTML = sorted.length
      ? sorted.map(renderCard).join("")
      : '<p class="state-message">Historia itaonekana baada ya workflow ya kila siku kuendesha.</p>';
    runStatus.innerHTML = latestRun
      ? `<div class="run-status-card ${latestRun.status === "failed" || latestRun.aiScoreError ? "failed" : ""}">Uchambuzi wa mwisho: ${latestRun.status === "failed" ? "umesimama" : "umekamilika"} · ${escapeHtml(latestRun.date)} · Mechi zilizochaguliwa: ${escapeHtml(latestRun.matchesCount)}${latestRun.error ? `<br>${escapeHtml(latestRun.error)}` : ""}${latestRun.aiScoreError ? `<br>${escapeHtml(latestRun.aiScoreError)}` : ""}${latestRun.runUrl ? ` <a href="${escapeHtml(latestRun.runUrl)}" target="_blank" rel="noreferrer">Fungua run/artifact</a>` : ""}</div>`
      : "";

    updatedAt.textContent = data.updatedAt
      ? `Imesasishwa ${new Date(data.updatedAt).toLocaleString("sw-TZ", { timeZone: "Africa/Dar_es_Salaam" })} EAT`
      : "Bado haijaendesha";
  } catch (error) {
    const message = escapeHtml(error instanceof Error ? error.message : "Hitilafu");
    todayList.innerHTML = `<p class="state-message">Arifa hazikupatikana: ${message}</p>`;
    historyList.innerHTML = '<p class="state-message">Jaribu kufungua app tena baadaye.</p>';
    updatedAt.textContent = "Hitilafu ya kusoma";
  }
}

loadHistory();
