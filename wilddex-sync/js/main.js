/* Entry point: load saved data, wire up the buttons, draw the page. */

loadState();

$("#sync-btn").onclick = syncFromApi;
$("#save-btn").onclick = () => {
  if (state.rows.length) downloadSyncFile();
  else setMessage("Sync first.");
};
$("#csv-input").onchange = (e) => {
  if (e.target.files[0]) importCsv(e.target.files[0]);
};

render();

// Keep the page in sync across tabs
window.addEventListener("storage", (e) => {
  if (e.key === "wilddex-sync" || e.key === "wilddex-leaderboard") {
    if (e.key === "wilddex-sync") loadState();
    render();
  }
});