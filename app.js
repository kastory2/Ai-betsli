const pad = (value) => String(value).padStart(2, "0");

function dateOffset(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const demoMatches = [
  {
    id: "demo-1",
    date: dateOffset(0),
    time: "18:00",
    competition: "Ligi ya Mfano",
    home: "Simba SC",
    away: "Yanga SC",
    odds: { home: "2.10", draw: "3.20", away: "3.40" },
  },
  {
    id: "demo-2",
    date: dateOffset(1),
    time: "20:30",
    competition: "Kombe la Mfano",
    home: "Arsenal",
    away: "Chelsea",
    odds: { home: "1.95", draw: "3.55", away: "3.80" },
  },
  {
    id: "demo-3",
    date: dateOffset(2),
    time: "16:00",
    competition: "Ligi ya Mfano",
    home: "Azam FC",
    away: "Coastal Union",
    odds: { home: "1.75", draw: "3.30", away: "4.40" },
  },
  {
    id: "demo-4",
    date: dateOffset(3),
    time: "19:45",
    competition: "Kombe la Mfano",
    home: "Liverpool",
    away: "Manchester City",
    odds: { home: "2.60", draw: "3.60", away: "2.45" },
  },
  {
    id: "demo-5",
    date: dateOffset(4),
    time: "17:15",
    competition: "Ligi ya Mfano",
    home: "KMC FC",
    away: "Namungo FC",
    odds: { home: "2.35", draw: "2.95", away: "3.10" },
  },
];

export function filterMatches(matches, filters = {}) {
  const teamQuery = (filters.team ?? "").trim().toLocaleLowerCase();
  const date = filters.date ?? "";
  const competition = filters.competition ?? "";

  return matches.filter((match) => {
    const matchesTeam =
      !teamQuery ||
      `${match.home} ${match.away}`.toLocaleLowerCase().includes(teamQuery);

    return (
      matchesTeam &&
      (!date || match.date === date) &&
      (!competition || match.competition === competition)
    );
  });
}

function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Intl.DateTimeFormat("sw-TZ", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1, day, 12));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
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

function renderMatch(match) {
  const odds = [
    ["1", match.odds.home],
    ["X", match.odds.draw],
    ["2", match.odds.away],
  ];

  return `
    <article class="match-card">
      <div>
        <div class="match-meta">
          <span class="competition-tag">${escapeHtml(match.competition)}</span>
          <span aria-hidden="true">·</span>
          <span>${formatDate(match.date)}</span>
        </div>
        <div class="team-names">
          <span>${escapeHtml(match.home)}</span>
          <span>${escapeHtml(match.away)}</span>
        </div>
      </div>
      <div class="match-time">
        <strong>${escapeHtml(match.time)}</strong>
        Saa za Afrika Mashariki
      </div>
      <div class="odds-grid" aria-label="Odds za mfano za 1X2">
        ${odds
          .map(
            ([label, value]) => `
              <div class="odd-cell">
                <span class="odd-label">${label}</span>
                <span class="odd-value">${escapeHtml(value)}</span>
              </div>`,
          )
          .join("")}
      </div>
    </article>
  `;
}

function initializeDashboard() {
  const form = document.querySelector("#filters");
  const teamInput = document.querySelector("#team-search");
  const dateInput = document.querySelector("#date-filter");
  const competitionSelect = document.querySelector("#competition-filter");
  const clearButton = document.querySelector("#clear-filters");
  const matchList = document.querySelector("#match-list");
  const matchCount = document.querySelector("#match-count");

  if (
    !form ||
    !teamInput ||
    !dateInput ||
    !competitionSelect ||
    !clearButton ||
    !matchList ||
    !matchCount
  ) {
    return;
  }

  const competitions = [...new Set(demoMatches.map((match) => match.competition))];
  for (const competition of competitions) {
    const option = document.createElement("option");
    option.value = competition;
    option.textContent = competition;
    competitionSelect.append(option);
  }

  const render = () => {
    const matches = filterMatches(demoMatches, {
      team: teamInput.value,
      date: dateInput.value,
      competition: competitionSelect.value,
    });

    matchCount.textContent = `${matches.length} mechi`;
    matchList.innerHTML = matches.length
      ? matches.map(renderMatch).join("")
      : '<p class="state-message">Hakuna mechi zinazolingana na vichujio hivi. Jaribu kubadilisha utafutaji.</p>';
  };

  form.addEventListener("input", render);
  form.addEventListener("change", render);
  clearButton.addEventListener("click", () => {
    form.reset();
    render();
    teamInput.focus();
  });

  render();
}

if (typeof document !== "undefined") {
  initializeDashboard();
}
