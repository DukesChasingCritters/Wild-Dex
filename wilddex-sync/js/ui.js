/* Rendering: summary line, tabs, dex grid, species log, leaderboard, daily fact. */

const isSpeciesRow = (row) => (row[10] || "species") === "species";

function renderSummary(speciesCount, dexFound) {
  const text = state.rows.length
    ? state.obsCount + " observations, " + speciesCount + " species-level, " +
    (state.rows.length - speciesCount) + " broader (genus, family, etc.), " +
    dexFound + " of " + DEX.length + " dex species found"
    : "Nothing synced yet.";
  $("#summary").textContent = text;
}

function renderTabs() {
  const tabs = [["log", "Species log"], ["dex", "Dex"], ["leaderboard", "Leaderboard"], ["facts", "Fun fact"]];
  $("#tabs").innerHTML = tabs.map(([id, label]) =>
    `<button data-tab="${id}" class="${state.tab === id ? "on" : ""}">${label}</button>`).join("");
  document.querySelectorAll("#tabs button").forEach((button) => {
    button.onclick = () => { state.tab = button.dataset.tab; render(); };
  });
}

function renderDex(byName) {
  $("#view").innerHTML = `<div class="grid">` + DEX.map((s) => {
    const row = byName[s.sci];
    const grade = row ? gradeOf(row[4], row[5]) : "";
    const genusSeen = !row && byName[s.sci.split(" ")[0]];
    const status = GRADE_LABEL[grade] || (genusSeen ? "Genus only" : "");
    return `<div class="tile ${row ? grade : "locked"}">
      <div class="emoji">${s.emoji}</div>
      <div class="name">${row ? s.name : "???"}</div>
      <div class="tiny">${RARITY_LABEL[s.rarity]}</div>
      <div class="tiny ${grade}">${status}</div>
    </div>`;
  }).join("") + `</div>`;
}

function renderLog(dexNames) {
  const rows = state.rows
    .filter((r) => state.filter === "all" || (state.filter === "dex") === !!dexNames[r[0]])
    .filter((r) => !state.search || (r[0] + " " + r[1]).toLowerCase().includes(state.search))
    .sort((a, b) => b[3] - a[3]);

  const body = rows.length ? rows.map((r) => {
    const grade = gradeOf(r[4], r[5]);
    const notes = [
      isSpeciesRow(r) ? "" : r[10] + " level only",
      dexNames[r[0]] ? "dex" : "",
      r[8] ? "Harrisonburg" : "",
      r[9] ? "obstacle: " + esc(r[9]) : "",
    ].filter(Boolean).join(" · ");
    return `<tr>
      <td>${esc(r[1] || r[0])}<div class="tiny"><i>${esc(r[0])}</i>${notes ? " · " + notes : ""}</div></td>
      <td>${esc(r[2])}</td><td>${r[3]}</td>
      <td class="${grade}">${GRADE_LABEL[grade]}</td><td>${esc(r[6])}</td>
    </tr>`;
  }).join("") : `<tr><td colspan="5" class="sub">No species to show.</td></tr>`;

  const selected = (value) => (state.filter === value ? "selected" : "");
  $("#view").innerHTML = `<div class="card">
    <div class="row">
      <input id="search" placeholder="Search species" value="${esc(state.search)}">
      <select id="filter">
        <option value="all">All species</option>
        <option value="dex" ${selected("dex")}>In dex</option>
        <option value="out" ${selected("out")}>Not in dex</option>
      </select>
      <span class="grow"></span><span class="sub">${rows.length} shown</span>
    </div>
    <table>
      <tr><th>Species</th><th>Group</th><th>Obs</th><th>Status</th><th>First seen</th></tr>
      ${body}
    </table>
  </div>`;

  $("#search").oninput = (e) => {
    const caret = e.target.selectionStart;
    state.search = e.target.value.toLowerCase();
    render();
    const box = $("#search");
    box.focus();
    box.setSelectionRange(caret, caret);
  };
  $("#filter").onchange = (e) => { state.filter = e.target.value; render(); };
}

/* Pick one species per calendar day, cycling through the whole dex. */
function dailySpecies() {
  const start = new Date(2025, 0, 1); // fixed anchor date
  const today = new Date();
  const dayIndex = Math.floor((today - start) / 86400000);
  const i = ((dayIndex % DEX.length) + DEX.length) % DEX.length;
  return DEX[i];
}

function renderFacts() {
  const s = dailySpecies();
  $("#view").innerHTML = `
    <div class="daily-fact-wrap">
      <div class="flip-card" data-species="${esc(s.id)}">
        <div class="flip-inner">
          <div class="flip-front">
            <div class="emoji">${s.emoji}</div>
            <div class="name">Did you know that the ${esc(s.name)}…</div>
            <div class="tiny">Click to flip</div>
          </div>
          <div class="flip-back">
            <div class="fact">${esc(s.fact)}</div>
            <div class="tiny">Click to flip back</div>
          </div>
        </div>
      </div>
    </div>`;

  const card = document.querySelector(".flip-card");
  if (card) card.onclick = () => card.classList.toggle("flipped");
}

function render() {
  $("#user-input").value = state.login;
  $("#place-input").value = state.place;

  const byName = {};
  state.rows.forEach((r) => { byName[r[0]] = r; });
  const dexNames = {};
  DEX.forEach((s) => { dexNames[s.sci] = s; });

  const speciesCount = state.rows.filter(isSpeciesRow).length;
  const dexFound = DEX.filter((s) => byName[s.sci]).length;

  renderSummary(speciesCount, dexFound);
  renderTabs();
  if (state.tab === "dex") renderDex(byName);
  else if (state.tab === "leaderboard") renderLeaderboard();
  else if (state.tab === "facts") renderFacts();
  else renderLog(dexNames);
}