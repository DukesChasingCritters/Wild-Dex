/* Pull every observation for one user from the iNaturalist API (read-only, no key). */

const API_URL = "https://api.inaturalist.org/v1/observations";
const PAGE_SIZE = 200;
const MAX_OBSERVATIONS = 20000;

async function apiGet(params) {
  const url = new URL(API_URL);
  for (const key in params) {
    if (params[key] !== "" && params[key] != null) url.searchParams.set(key, params[key]);
  }
  const response = await fetch(url);
  if (response.status === 429) {
    throw new Error("iNaturalist rate limit hit. Wait a minute and press Sync again.");
  }
  if (!response.ok) {
    let body = "";
    try { body = (await response.text()).slice(0, 120); } catch (e) { /* ignore */ }
    throw new Error("iNaturalist answered " + response.status + " " + body);
  }
  return response.json();
}

/* Fold one observation into the per-taxon summary map. */
function addObservation(summary, obs, placeId) {
  const taxon = obs.taxon;
  if (!taxon || !taxon.name) return;

  const speciesLevel = SPECIES_RANKS.includes(taxon.rank);
  const key = speciesLevel ? taxon.name.split(" ").slice(0, 2).join(" ") : taxon.name;

  const entry = summary[key] || (summary[key] = {
    sci: key, rank: speciesLevel ? "species" : taxon.rank,
    common: "", group: "", n: 0, research: 0, needsId: 0,
    first: "", last: "", inPlace: 0, obstacles: {},
  });

  if (taxon.preferred_common_name && !entry.common) entry.common = taxon.preferred_common_name;
  entry.group = taxon.iconic_taxon_name || entry.group;
  entry.n++;

  if (obs.quality_grade === "research") entry.research++;
  else if (obs.quality_grade === "needs_id") entry.needsId++;

  const date = obs.observed_on || "";
  if (date) {
    if (!entry.first || date < entry.first) entry.first = date;
    if (date > entry.last) entry.last = date;
  }

  if ((obs.place_ids || []).includes(Number(placeId))) entry.inPlace = 1;

  const field = (obs.ofvs || []).find((f) => /obstacle/i.test(f.name));
  if (field) {
    const value = String(field.value).slice(0, 30);
    entry.obstacles[value] = (entry.obstacles[value] || 0) + 1;
  }
}

/* Turn the summary map into the compact rows used everywhere else. */
function summaryToRows(summary) {
  return Object.values(summary).map((e) => {
    const top = Object.entries(e.obstacles).sort((a, b) => b[1] - a[1])[0];
    return [e.sci, e.common, e.group, e.n, e.research, e.needsId,
    e.first, e.last, e.inPlace, top ? top[0] : "", e.rank];
  });
}

async function syncFromApi() {
  if (state.busy) return;

  const userId = parseUserId($("#user-input").value);
  state.place = $("#place-input").value.trim();
  if (!userId) {
    setMessage("Paste your iNaturalist profile link or username.");
    return;
  }

  state.busy = true;
  $("#sync-btn").disabled = true;

  const summary = {};
  let fetched = 0;
  let lastId = 0;

  try {
    for (; ;) {
      const params = {
        per_page: PAGE_SIZE, order_by: "id", order: "asc", id_above: lastId,
        quality_grade: "research,needs_id,casual",
      };
      if (/^\d+$/.test(userId)) params.user_id = userId;
      else params.user_login = userId;

      const page = await apiGet(params);
      for (const obs of page.results) {
        fetched++;
        lastId = obs.id;
        addObservation(summary, obs, state.place);
      }
      setMessage("Fetched " + fetched + " of " + page.total_results + " observations...");

      if (page.results.length < PAGE_SIZE || fetched >= MAX_OBSERVATIONS) break;
      await sleep(1000); // stay well under iNaturalist's rate limit
    }

    state.login = userId;
    state.obsCount = fetched;
    state.syncedAt = Date.now();
    state.rows = summaryToRows(summary);
    state.pendingLeaderboardAdd = true;
    saveState();
    await submitScore(state.login, computeUserXP());
    setMessage("Done: " + fetched + " observations, " + state.rows.length +
      " taxa logged (including ones identified above species level).");
  } catch (e) {
    setMessage(e.name + ": " + e.message +
      (e instanceof TypeError ? " The browser blocked or could not make the request. Use the CSV import instead." : ""));
  }

  state.busy = false;
  $("#sync-btn").disabled = false;
  render();
}