/* Event hosting: create local events and join/leave them (saved in localStorage). */

const EVENT_KEY = "wilddex-events";

function getEvents() {
    try {
        const saved = localStorage.getItem(EVENT_KEY);
        if (saved) return JSON.parse(saved);
    } catch (e) { /* ignore */ }
    return [];
}

function saveEvents(events) {
    try { localStorage.setItem(EVENT_KEY, JSON.stringify(events)); } catch (e) { /* ignore */ }
}

function addEvent(name, date, place, description) {
    const events = getEvents();
    events.push({
        id: Date.now(),
        name,
        date,
        place,
        description,
        attendees: [],
    });
    saveEvents(events);
    renderEvents();
}

function joinEvent(eventId) {
    const events = getEvents();
    const ev = events.find((e) => e.id === eventId);
    if (!ev) return;
    const user = state.login || "You";
    if (!ev.attendees.includes(user)) {
        ev.attendees.push(user);
        saveEvents(events);
        renderEvents();
    }
}

function leaveEvent(eventId) {
    const events = getEvents();
    const ev = events.find((e) => e.id === eventId);
    if (!ev) return;
    const user = state.login || "You";
    ev.attendees = ev.attendees.filter((a) => a !== user);
    saveEvents(events);
    renderEvents();
}

function renderEvents() {
    const container = document.getElementById("events-section");
    if (!container) return;

    const events = getEvents();
    const user = state.login || "You";

    let html = `<div class="card" style="margin-top:16px;">
    <h3 style="margin:0 0 10px; font-size:16px;">📅 Host / Join Events</h3>
    <div class="row" style="margin-bottom:12px;">
      <button id="create-event-btn" class="on" style="padding:6px 14px;">+ Create event</button>
    </div>
    <div id="event-list">`;

    if (events.length === 0) {
        html += `<p class="sub">No events yet. Create the first one!</p>`;
    } else {
        events.forEach((ev) => {
            const joined = ev.attendees.includes(user);
            const count = ev.attendees.length;
            html += `<div class="event-item">
        <div style="flex:1; min-width:180px;">
          <strong>${esc(ev.name)}</strong>
          <div class="meta">${esc(ev.date)} · ${esc(ev.place)}</div>
          <div class="meta tiny">${esc(ev.description || "")}</div>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <span class="sub tiny">${count} attending</span>
          <button class="${joined ? "" : "on"}" data-event-id="${ev.id}" data-action="${joined ? "leave" : "join"}">
            ${joined ? "Leave" : "Join"}
          </button>
        </div>
      </div>`;
        });
    }

    html += `</div></div>`;
    container.innerHTML = html;

    // Wire the create button
    const createBtn = document.getElementById("create-event-btn");
    if (createBtn) {
        createBtn.onclick = () => {
            const name = prompt("Event name:");
            if (!name) return;
            const date = prompt("Date (e.g. 2025-06-15):") || "TBD";
            const place = prompt("Location:") || "Harrisonburg";
            const desc = prompt("Description (optional):") || "";
            addEvent(name.trim(), date.trim(), place.trim(), desc.trim());
        };
    }

    // Wire join/leave buttons
    document.querySelectorAll("[data-event-id]").forEach((btn) => {
        btn.onclick = () => {
            const id = Number(btn.dataset.eventId);
            if (btn.dataset.action === "join") joinEvent(id);
            else leaveEvent(id);
        };
    });
}