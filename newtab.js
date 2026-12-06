// Energy per decade, 0–10: low as an infant, peaking in the 20s–30s,
// fading in old age. Index 0 = ages 0–9, index 1 = 10–19, and so on.
const ENERGY = [4, 8, 10, 9, 8, 6, 5, 3, 2, 1, 1, 1];

const PHASES = [
  "Childhood", "Youth", "Prime", "Building", "Midlife",
  "Maturity", "Wisdom", "Elder", "Twilight", "Twilight", "Twilight", "Twilight",
];

// Colors are not settings: they come from the light or dark theme in
// newtab.css, which follows the device's appearance.
const DEFAULTS = {
  birthDate: "1995-01-01",
  lifespan: 80,
  headline: "You have {left} weeks left.",
  quoteMode: "daily",
  quote: "Make this week count.",
  shape: "rounded",
  showStats: true,
  showLabels: true,
  showLegend: true,
};

const WEEKS_PER_YEAR = 52;
const DAY_MS = 24 * 60 * 60 * 1000;

// Earlier versions saved quoteMode "rotate" (a random quote per tab); the
// default is now one quote per day, so move those settings over.
function normalize(s) {
  if (!["daily", "random", "custom"].includes(s.quoteMode)) s.quoteMode = "daily";
  return s;
}

// chrome.storage.sync when running as an extension; localStorage when the
// page is opened directly (handy for previewing while developing).
const store = {
  async get() {
    if (globalThis.chrome?.storage?.sync) {
      const data = await chrome.storage.sync.get(DEFAULTS);
      return normalize({ ...DEFAULTS, ...data });
    }
    try {
      const raw = localStorage.getItem("liw-settings");
      return normalize({ ...DEFAULTS, ...(raw ? JSON.parse(raw) : {}) });
    } catch {
      return { ...DEFAULTS };
    }
  },
  async set(settings) {
    if (globalThis.chrome?.storage?.sync) return chrome.storage.sync.set(settings);
    try {
      localStorage.setItem("liw-settings", JSON.stringify(settings));
    } catch {}
  },
};

let settings = { ...DEFAULTS };
// Random mode picks once per tab, so the quote doesn't change while editing.
const randomQuote = QUOTES[Math.floor(Math.random() * QUOTES.length)];

// Day of the year, 1–366, in local time.
function dayOfYear(date) {
  return Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()) -
    new Date(date.getFullYear(), 0, 1)) / DAY_MS) + 1;
}

// Quote of the day: Jan 1 shows QUOTES[0], Dec 31 shows QUOTES[364]; the
// 366th day of a leap year wraps around to the first quote.
function pickQuote(date = new Date()) {
  if (settings.quoteMode === "custom") return [settings.quote, ""];
  if (settings.quoteMode === "random") return randomQuote;
  return QUOTES[(dayOfYear(date) - 1) % QUOTES.length];
}

const $ = (sel) => document.querySelector(sel);
const grid = $("#grid");
const tooltip = $("#tooltip");
const form = $("#settings-form");
const panel = $("#settings");

// --- Date math -----------------------------------------------------------
function parseDate(str) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addYears(date, years) {
  const d = new Date(date);
  d.setFullYear(d.getFullYear() + years);
  return d;
}

// Returns which year of age we're in and which week of that year (both
// zero-based), counting weeks from the last birthday.
function currentPosition(birth, now) {
  let year = now.getFullYear() - birth.getFullYear();
  if (addYears(birth, year) > now) year -= 1;
  const lastBirthday = addYears(birth, year);
  const week = Math.min(WEEKS_PER_YEAR - 1, Math.floor((now - lastBirthday) / (7 * DAY_MS)));
  return { year, week };
}

// --- Energy colors -------------------------------------------------------
const decadeCount = () => Math.ceil(settings.lifespan / 10);
const energyAt = (decade) => ENERGY[Math.min(decade, ENERGY.length - 1)];
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function mixHex(a, b, t) {
  const pa = a.match(/\w\w/g).map((h) => parseInt(h, 16));
  const pb = b.match(/\w\w/g).map((h) => parseInt(h, 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

// The curve (power > 1) spreads mid-range energies apart; with a straight
// blend, energies 5–8 all look like the same green.
function energyColor(decade) {
  return mixHex(cssVar("--energy-low"), cssVar("--energy-high"), Math.pow(energyAt(decade) / 10, 1.8));
}

// --- Rendering -----------------------------------------------------------
function applyOptions() {
  const radius = { square: "0", rounded: "2px", circle: "50%" }[settings.shape] ?? "2px";
  document.documentElement.style.setProperty("--radius", radius);
  document.body.classList.toggle("no-labels", !settings.showLabels);
}

// Decades sit side by side, each a block 10 boxes wide; inside a block the
// weeks fill row by row (left to right, then down). Fits the whole thing
// into #grid-area as large as possible.
const BLOCK_COLS = 10;

function sizeGrid() {
  const area = $("#grid-area");
  const decades = decadeCount();
  const labelH = settings.showLabels ? 34 : 0;
  const GAP = 1.2; // space between decade blocks, in cell pitches
  const blockRows = Math.ceil((10 * WEEKS_PER_YEAR) / BLOCK_COLS); // 52
  const pitch = Math.min(
    area.clientWidth / (decades * BLOCK_COLS + (decades - 1) * GAP),
    (area.clientHeight - labelH) / blockRows
  );
  const gap = Math.max(1, Math.round(pitch * 0.2));
  const cell = Math.max(2, Math.floor(pitch - gap));
  const root = document.documentElement.style;
  root.setProperty("--cell", `${cell}px`);
  root.setProperty("--gap", `${gap}px`);
  root.setProperty("--dgap", `${Math.max(6, Math.round((cell + gap) * GAP))}px`);
  root.setProperty("--label-h", `${labelH}px`);
}

// Builds the headline from the template, wrapping {left} in an accent span.
// Uses text nodes only, so nothing typed in settings is parsed as HTML.
function renderHeadline(values) {
  const parts = settings.headline.split(/(\{\w+\})/);
  const nodes = parts.map((part) => {
    const key = part.match(/^\{(\w+)\}$/)?.[1];
    if (!key || !(key in values)) return document.createTextNode(part);
    if (key === "left") {
      const span = document.createElement("span");
      span.className = "accent";
      span.textContent = values[key];
      return span;
    }
    return document.createTextNode(values[key]);
  });
  $("#title").replaceChildren(...nodes);
}

function render() {
  const birth = parseDate(settings.birthDate);
  const now = new Date();
  const { year: cy, week: cw } = currentPosition(birth, now);
  const years = settings.lifespan;

  const frag = document.createDocumentFragment();
  for (let d = 0; d < decadeCount(); d++) {
    const color = energyColor(d);
    const decade = document.createElement("div");
    decade.className = "decade";

    const label = document.createElement("div");
    label.className = "dlabel";
    label.style.setProperty("--e", color);
    const name = document.createElement("b");
    name.textContent = PHASES[d] ?? PHASES.at(-1);
    const ages = document.createElement("span");
    ages.textContent = `${d * 10}–${Math.min(years, d * 10 + 10) - 1}`;
    const bar = document.createElement("i");
    bar.className = "bar";
    bar.style.width = `${energyAt(d) * 10}%`;
    bar.title = `Energy ${energyAt(d)}/10`;
    label.append(name, ages, bar);

    // Weeks are added in date order; the block's grid places them left to
    // right, then onto the next row.
    const block = document.createElement("div");
    block.className = "block";
    for (let y = d * 10; y < Math.min(years, d * 10 + 10); y++) {
      for (let w = 0; w < WEEKS_PER_YEAR; w++) {
        const c = document.createElement("div");
        c.className = "c";
        c.style.setProperty("--e", color);
        if (y < cy || (y === cy && w < cw)) c.classList.add("l");
        else if (y === cy && w === cw) c.classList.add("now");
        c.dataset.y = y;
        c.dataset.w = w;
        block.appendChild(c);
      }
    }
    decade.append(label, block);
    frag.appendChild(decade);
  }
  grid.replaceChildren(frag);

  const total = years * WEEKS_PER_YEAR;
  const lived = Math.max(0, Math.min(total, cy * WEEKS_PER_YEAR + cw));
  const left = total - lived;
  const pct = ((lived / total) * 100).toFixed(1);
  renderHeadline({
    left: left.toLocaleString(),
    lived: lived.toLocaleString(),
    age: String(cy),
    pct: `${pct}%`,
  });

  $("#progress-fill").style.width = `${pct}%`;
  $("#progress").title = `${pct}% of ${years} years lived`;

  const stats = $("#stats");
  stats.hidden = !settings.showStats;
  stats.replaceChildren(
    ...[
      ["Weeks lived", lived.toLocaleString()],
      ["Weeks left", left.toLocaleString()],
      ["Age", String(cy)],
      ["Summers left", Math.max(0, years - cy - 1).toLocaleString()],
    ].map(([label, value]) => {
      const tile = document.createElement("div");
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = value;
      tile.append(dt, dd);
      return tile;
    })
  );

  const [quote, author] = pickQuote();
  $("#quote").textContent = quote;
  $("#quote").title = quote;
  $("#quote-author").textContent = author;

  renderLegend();
  applyOptions();
  sizeGrid();
}

// Key that explains what the boxes and colors mean.
function renderLegend() {
  const legend = $("#legend");
  legend.hidden = !settings.showLegend;
  if (!settings.showLegend) return legend.replaceChildren();

  const item = (cls, text, color) => {
    const el = document.createElement("span");
    el.className = "item";
    const sw = document.createElement("i");
    sw.className = `sw ${cls}`;
    if (color) sw.style.setProperty("--e", color);
    el.append(sw, text);
    return el;
  };
  const text = (t) => Object.assign(document.createElement("span"), { className: "item", textContent: t });

  const energy = document.createElement("span");
  energy.className = "item energy-scale";
  const low = document.createElement("small");
  low.textContent = "Low";
  const bar = document.createElement("i");
  bar.className = "gradient";
  const high = document.createElement("small");
  high.textContent = "High";
  energy.append("Energy", low, bar, high);

  legend.replaceChildren(
    text("Each box = 1 week · read left to right, top to bottom"),
    item("l", "Done"),
    item("", "Left", mixHex(cssVar("--energy-low"), cssVar("--energy-high"), 0.8)),
    item("now", "This week"),
    energy
  );
}

// --- Tooltip -------------------------------------------------------------
grid.addEventListener("mousemove", (e) => {
  const c = e.target.closest(".c");
  if (!c) return (tooltip.hidden = true);
  const y = Number(c.dataset.y);
  const w = Number(c.dataset.w);
  const start = new Date(addYears(parseDate(settings.birthDate), y).getTime() + w * 7 * DAY_MS);
  const status = c.classList.contains("now") ? "this week" : c.classList.contains("l") ? "done" : "ahead";
  tooltip.textContent =
    `Age ${y}, week ${w + 1} · ${start.toLocaleDateString()} · ${status} · energy ${energyAt(Math.floor(y / 10))}/10`;
  tooltip.hidden = false;
  tooltip.style.left = `${e.clientX + 12}px`;
  tooltip.style.top = `${e.clientY + 12}px`;
});
grid.addEventListener("mouseleave", () => (tooltip.hidden = true));

// --- Settings panel ------------------------------------------------------
function fillForm() {
  for (const [key, value] of Object.entries(settings)) {
    const input = form.elements[key];
    if (!input) continue;
    if (input.type === "checkbox") input.checked = value;
    else input.value = value;
  }
  $("#custom-quote-label").hidden = settings.quoteMode !== "custom";
}

function readForm() {
  const next = { ...settings };
  for (const key of Object.keys(DEFAULTS)) {
    const input = form.elements[key];
    if (!input) continue;
    if (input.type === "checkbox") next[key] = input.checked;
    else if (input.type === "number") next[key] = Math.min(120, Math.max(1, Number(input.value) || DEFAULTS[key]));
    else next[key] = input.value || DEFAULTS[key];
  }
  return next;
}

form.addEventListener("input", async () => {
  settings = readForm();
  $("#custom-quote-label").hidden = settings.quoteMode !== "custom";
  render();
  await store.set(settings);
});

const openPanel = () => (panel.hidden = false);
const closePanel = () => (panel.hidden = true);

$("#settings-toggle").addEventListener("click", () => (panel.hidden ? openPanel() : closePanel()));
$("#close").addEventListener("click", closePanel);
$("#reset").addEventListener("click", async () => {
  settings = { ...DEFAULTS };
  fillForm();
  render();
  await store.set(settings);
});

// Clicking anywhere outside the open panel (or pressing Esc) closes it.
document.addEventListener("pointerdown", (e) => {
  if (panel.hidden) return;
  if (panel.contains(e.target) || $("#settings-toggle").contains(e.target)) return;
  closePanel();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !panel.hidden) closePanel();
});

window.addEventListener("resize", sizeGrid);

// Re-color when the device switches between light and dark mode.
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", render);

// Keep other open new tabs in sync. Skip changes this tab just made itself,
// so typing in a field isn't interrupted by a re-render of the form.
globalThis.chrome?.storage?.onChanged?.addListener(async (_changes, area) => {
  if (area !== "sync") return;
  const next = await store.get();
  if (JSON.stringify(next) === JSON.stringify(settings)) return;
  settings = next;
  fillForm();
  render();
});

(async () => {
  settings = await store.get();
  fillForm();
  render();
  // First run: open the settings so the user can enter their birth date.
  if (globalThis.chrome?.storage?.sync) {
    const { configured } = await chrome.storage.local.get("configured");
    if (!configured) {
      openPanel();
      chrome.storage.local.set({ configured: true });
    }
  }
})();
