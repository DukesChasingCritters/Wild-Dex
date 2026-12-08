/* Small helpers shared by every script. */

const $ = (selector) => document.querySelector(selector);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* Escape text before inserting it into HTML. */
function esc(value) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
  return String(value == null ? "" : value).replace(/[&<>"]/g, (c) => map[c]);
}

function setMessage(text) {
  $("#message").textContent = text;
}

/* Accepts a profile link, a user_id link, @name, or a plain username. */
function parseUserId(input) {
  const text = input.trim();
  let match = text.match(/inaturalist\.[a-z.]+\/(?:people|users)\/([^\/?#\s]+)/i);
  if (match) return decodeURIComponent(match[1]);
  match = text.match(/[?&]user_id=([^&#\s]+)/);
  if (match) return match[1];
  return text.replace(/^@/, "");
}

/* Is this taxon name species level (two words, second not capitalized)? */
function isSpeciesName(name) {
  const words = name.split(" ");
  return words.length >= 2 && !/^[A-Z×]/.test(words[1]);
}