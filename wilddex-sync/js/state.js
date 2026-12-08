/* App state, saved in this browser's localStorage between visits.
 *
 * Each row in state.rows is one logged taxon:
 *   [0] scientific name   [1] common name      [2] iconic group
 *   [3] observations      [4] research grade   [5] needs ID
 *   [6] first seen        [7] last seen        [8] seen in place (0/1)
 *   [9] obstacle tag      [10] rank ("species" or a broader rank)
 */

const STORAGE_KEY = "wilddex-sync";

const state = {
  login: "",
  place: "13407",   // iNaturalist place ID for Harrisonburg
  rows: [],
  obsCount: 0,
  syncedAt: 0,
  tab: "log",
  search: "",
  filter: "all",
  busy: false,
  pendingLeaderboardAdd: false, // set true after an explicit sync/import
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    Object.assign(state, saved, { tab: "log", search: "", filter: "all", busy: false, pendingLeaderboardAdd: false });
  } catch (e) { /* storage unavailable: start fresh */ }
}

function saveState() {
  try {
    const { login, place, rows, obsCount, syncedAt } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ login, place, rows, obsCount, syncedAt }));
  } catch (e) { /* ignore */ }
}

/* Download the file the shared WildDex page imports. */
function downloadSyncFile() {
  const data = {
    v: 1,
    login: state.login,
    place: state.place,
    at: state.syncedAt,
    n: state.obsCount,
    rows: state.rows,
  };
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
  link.download = "wilddex-sync-" + state.login + ".json";
  link.click();
}