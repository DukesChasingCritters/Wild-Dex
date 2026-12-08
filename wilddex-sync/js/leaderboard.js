/* Leaderboard: ranks synced users by XP, stored in localStorage. */

const LEADERBOARD_KEY = "wilddex-leaderboard";

function getLeaderboard() {
    try {
        const saved = localStorage.getItem(LEADERBOARD_KEY);
        if (saved) return JSON.parse(saved);
    } catch (e) { /* ignore */ }
    return [];
}

function saveLeaderboard(board) {
    try { localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(board)); } catch (e) { /* ignore */ }
}

/* Compute the synced user's XP from their dex finds. */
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

/* Only add/update the current user when a sync or import just happened. */
function refreshLeaderboard() {
    const board = getLeaderboard();
    const username = state.login || "You";

    if (state.pendingLeaderboardAdd) {
        const userXP = computeUserXP();
        const existing = board.find((e) => e.name === username);
        if (existing) existing.xp = userXP;
        else board.push({ name: username, xp: userXP });
        board.sort((a, b) => b.xp - a.xp);
        saveLeaderboard(board.slice(0, 10));
        state.pendingLeaderboardAdd = false;
        return board.slice(0, 10);
    }

    return board.slice(0, 10);
}

function renderLeaderboard() {
    const board = refreshLeaderboard();
    const user = state.login || "You";

    let html = `<div class="leaderboard-card">
    <h3 style="margin:0 0 10px; font-size:16px;">🏆 Leaderboard</h3>`;

    if (board.length === 0) {
        html += `<p class="sub">No entries yet. Sync your observations to join!</p>`;
    } else {
        board.forEach((entry, i) => {
            const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "";
            const highlightClass = entry.name === user ? " leaderboard-highlight" : "";
            html += `<div class="leaderboard-row">
        <span class="leaderboard-rank">${i + 1}</span>
        <span class="leaderboard-entry${highlightClass}">
          <span class="leaderboard-name">${esc(entry.name)} ${medal}</span>
          <span class="leaderboard-xp">${entry.xp} XP</span>
        </span>
      </div>`;
        });
    }

    html += `</div>`;
    $("#view").innerHTML = html;
}