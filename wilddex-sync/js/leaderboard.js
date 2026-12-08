/* Leaderboard: Supabase-backed, unique usernames across devices. */

const SUPABASE_URL = "https://nqihyfrqzwawlormdryc.supabase.co";
const SUPABASE_KEY = "sb_publishable__tBVzInBgsJPbs3zBWVgGg_yf7g0-b7";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

async function fetchLeaderboard() {
    const { data, error } = await supabase
        .from("leaderboard")
        .select("username, xp")
        .order("xp", { ascending: false })
        .limit(10);
    if (error) { console.error("Fetch failed:", error); return []; }
    return data || [];
}

async function submitScore(username, xp) {
    const { error } = await supabase
        .from("leaderboard")
        .upsert(
            { username, xp, updated_at: new Date().toISOString() },
            { onConflict: "username" }
        );
    if (error) console.error("Submit failed:", error);
}

function computeUserXP() {
    let xp = 0;
    const byName = {};
    state.rows.forEach((r) => { byName[r[0]] = r; });
    DEX.forEach((s) => {
        const row = byName[s.sci];
        if (!row) return;
        const grade = gradeOf(row[4], row[5]);
        const base = RARITY_XP[s.rarity] || 10;
        const mult = grade === "v" ? 2 : grade === "p" ? 1 : 0.5;
        xp += Math.max(1, Math.round(base * mult));
    });
    xp += Math.min(200, Math.floor(state.obsCount / 10));
    return xp;
}

async function renderLeaderboard() {
    const board = await fetchLeaderboard();
    const user = state.login || "You";

    let html = `<div class="leaderboard-card">
    <h3 style="margin:0 0 10px; font-size:16px;">🏆 Leaderboard</h3>`;

    if (board.length === 0) {
        html += `<p class="sub">No entries yet. Sync your observations to join!</p>`;
    } else {
        board.forEach((entry, i) => {
            const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "";
            const highlightClass = entry.username === user ? " leaderboard-highlight" : "";
            html += `<div class="leaderboard-row">
        <span class="leaderboard-rank">${i + 1}</span>
        <span class="leaderboard-entry${highlightClass}">
          <span class="leaderboard-name">${esc(entry.username)} ${medal}</span>
          <span class="leaderboard-xp">${entry.xp} XP</span>
        </span>
      </div>`;
        });
    }

    html += `</div>`;
    $("#view").innerHTML = html;
}