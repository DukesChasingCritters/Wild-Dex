/* Fallback: build the same rows from an iNaturalist CSV export (no network needed). */

/* Minimal CSV parser that handles quoted fields and embedded commas or newlines. */
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      rows.push(row); row = [];
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

async function importCsv(file) {
  const table = parseCsv((await file.text()).replace(/^\uFEFF/, ""));
  if (table.length < 2) { setMessage("That CSV is empty."); return; }

  const header = table[0].map((h) => h.trim().toLowerCase());
  const col = (name) => header.indexOf(name);
  const sci = col("scientific_name");
  if (sci < 0) {
    setMessage("No scientific_name column. Re-export from inaturalist.org/observations/export with that column ticked.");
    return;
  }
  const c = {
    common: col("common_name"), group: col("iconic_taxon_name"), grade: col("quality_grade"),
    date: col("observed_on"), place: col("place_guess"), user: col("user_login"),
  };

  const summary = {};
  let counted = 0, login = "";

  for (const r of table.slice(1)) {
    const name = (r[sci] || "").trim();
    if (!name) continue;
    counted++;
    if (c.user >= 0 && r[c.user]) login = r[c.user].trim();

    const speciesLevel = isSpeciesName(name);
    const key = speciesLevel ? name.split(" ").slice(0, 2).join(" ") : name;
    const entry = summary[key] || (summary[key] = {
      sci: key, rank: speciesLevel ? "species" : "higher",
      common: "", group: "", n: 0, research: 0, needsId: 0,
      first: "", last: "", inPlace: 0, obstacles: {},
    });

    if (c.common >= 0 && r[c.common] && !entry.common) entry.common = r[c.common];
    if (c.group >= 0 && r[c.group]) entry.group = r[c.group];
    entry.n++;

    const grade = c.grade >= 0 ? r[c.grade] : "";
    if (grade === "research") entry.research++;
    else if (grade === "needs_id") entry.needsId++;

    const date = c.date >= 0 ? r[c.date] : "";
    if (date) {
      if (!entry.first || date < entry.first) entry.first = date;
      if (date > entry.last) entry.last = date;
    }
    if (c.place >= 0 && /harrisonburg/i.test(r[c.place] || "")) entry.inPlace = 1;
  }

  state.login = login || parseUserId($("#user-input").value) || "unknown";
  state.obsCount = counted;
  state.syncedAt = Date.now();
  state.rows = summaryToRows(summary);
  state.pendingLeaderboardAdd = true;
  saveState();
  await submitScore(state.login, computeUserXP());
  setMessage("Imported " + counted + " identified observations from the CSV, " + state.rows.length + " taxa logged.");
  render();
}