/* AI info button: toggles the official AI usage statement panel. */

(function initAI() {
    const btn = document.getElementById("ai-toggle");
    const panel = document.getElementById("ai-panel");
    if (!btn || !panel) return;

    btn.addEventListener("click", (e) => {
        e.stopPropagation();
        panel.classList.toggle("show");
    });

    document.addEventListener("click", (e) => {
        if (!panel.contains(e.target) && e.target !== btn) {
            panel.classList.remove("show");
        }
    });
})();