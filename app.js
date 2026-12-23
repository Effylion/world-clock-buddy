// ---------- State ----------
const STORAGE_KEY = "wcb_cities_v1";
const FORMAT_KEY = "wcb_format_v1";
const ZOOM_KEY = "wcb_zoom_v1";

const HOURS_SHOWN = 48;     // two days of hourly columns rendered per row
const HOME_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

const ZOOM_LEVELS = [22, 26, 30, 36, 44, 52, 62]; // px per hour cell
const DEFAULT_ZOOM_INDEX = 3;

let currentLang = loadLang();
let cities = loadCities();
let use24h = (localStorage.getItem(FORMAT_KEY) || "24") === "24";
let selectedMs = null;      // ms epoch for the user-picked column, null = following "now"
let baseDayOffset = 0;      // which day strip is active, 0 = today
let dateStripWindowStart = -1; // first day offset shown in the date strip (relative to today)
let tickTimer = null;
let zoomIndex = loadZoomIndex();

function loadCities() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  // defaults: home city + a few common hubs
  const defaults = [
    { name: "本地", en: "Local", country: "", tz: HOME_TZ, home: true, pinned: true },
    { name: "北京", en: "Beijing", country: "中国", tz: "Asia/Shanghai" },
    { name: "纽约", en: "New York", country: "美国", tz: "America/New_York" },
    { name: "伦敦", en: "London", country: "英国", tz: "Europe/London" },
    { name: "东京", en: "Tokyo", country: "日本", tz: "Asia/Tokyo" },
  ];
  // de-dupe if home tz coincides with one of the hub defaults
  const seen = new Set();
  return defaults.filter(c => {
    const key = c.tz;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function saveCities() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cities));
}

function loadZoomIndex() {
  const stored = localStorage.getItem(ZOOM_KEY);
  if (stored === null) return DEFAULT_ZOOM_INDEX;
  const raw = Number(stored);
  if (Number.isInteger(raw) && raw >= 0 && raw < ZOOM_LEVELS.length) return raw;
  return DEFAULT_ZOOM_INDEX;
}

function saveZoomIndex() {
  localStorage.setItem(ZOOM_KEY, String(zoomIndex));
}

function applyZoom() {
  document.documentElement.style.setProperty("--cell-width", ZOOM_LEVELS[zoomIndex] + "px");
  document.getElementById("zoomOutBtn").disabled = zoomIndex === 0;
  document.getElementById("zoomInBtn").disabled = zoomIndex === ZOOM_LEVELS.length - 1;
}

// ---------- Timezone helpers ----------
function getOffsetMinutes(tz, atMs) {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const parts = dtf.formatToParts(atMs);
  const map = {};
  for (const p of parts) map[p.type] = p.value;
  const asUTC = Date.UTC(
    Number(map.year), Number(map.month) - 1, Number(map.day),
    Number(map.hour) % 24, Number(map.minute), Number(map.second)
  );
  return Math.round((asUTC - atMs) / 60000);
}

function getTzAbbr(tz, atMs) {
  try {
    const dtf = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" });
    const part = dtf.formatToParts(atMs).find(p => p.type === "timeZoneName");
    return part ? part.value : "";
  } catch (e) { return ""; }
}

function formatOffsetLabel(mins) {
  const sign = mins >= 0 ? "+" : "-";
  const abs = Math.abs(mins);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return m === 0 ? `${sign}${h}` : `${sign}${h}:${String(m).padStart(2, "0")}`;
}

function periodOf(hour) {
  if (hour >= 0 && hour < 6) return "night";
  if (hour >= 6 && hour < 9) return "morning";
  if (hour >= 9 && hour < 18) return "day";
  if (hour >= 18 && hour < 22) return "evening";
  return "night";
}

// Build local wall-clock Date fields for a tz at a given instant.
function wallFields(tz, atMs) {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit",
    weekday: "short",
  });
  const parts = dtf.formatToParts(atMs);
  const map = {};
  for (const p of parts) map[p.type] = p.value;
  return {
    year: Number(map.year), month: Number(map.month), day: Number(map.day),
    hour: Number(map.hour) % 24, minute: Number(map.minute), weekday: map.weekday,
  };
}

// ---------- Rendering ----------
// Anchor: top-of-current-hour in the HOME timezone, used as column 0 reference.
function getAnchorMs() {
  const now = Date.now();
  const offsetMin = getOffsetMinutes(HOME_TZ, now);
  const localMs = now + offsetMin * 60000;
  const flooredLocalMs = Math.floor(localMs / 3600000) * 3600000;
  return flooredLocalMs - offsetMin * 60000;
}

// Column index -> absolute ms (UTC instant), columns start 12h before anchor for context.
const LEAD_HOURS = 12;
function colToMs(anchorMs, colIndex) {
  return anchorMs - LEAD_HOURS * 3600000 + colIndex * 3600000;
}

function render() {
  const anchorMs = getAnchorMs();
  renderDateStrip(anchorMs);
  renderRows(anchorMs);
  renderEmptyState();
}

const DATE_STRIP_DAYS = 6;

function renderDateStrip(anchorMs) {
  const strip = document.getElementById("dateStrip");
  strip.innerHTML = "";
  for (let i = 0; i < DATE_STRIP_DAYS; i++) {
    const d = dateStripWindowStart + i;
    const dayMs = anchorMs + d * 86400000;
    const f = wallFields(HOME_TZ, dayMs);
    const pill = document.createElement("div");
    pill.className = "date-pill" + (d === baseDayOffset ? " active" : "");
    const label = d === 0 ? `${t("today")} ${f.month}/${f.day}` : `${translateWeekday(f.weekday)} ${f.month}/${f.day}`;
    pill.textContent = label;
    pill.addEventListener("click", () => {
      baseDayOffset = d;
      selectedMs = null;
      render();
    });
    strip.appendChild(pill);
  }
}

function renderRows(anchorMs) {
  const container = document.getElementById("rows");
  container.innerHTML = "";

  const dayShiftMs = baseDayOffset * 86400000;
  const effectiveAnchor = anchorMs + dayShiftMs;
  const nowMs = Date.now();

  cities.forEach((city, idx) => {
    const row = document.createElement("div");
    row.className = "city-row" + (city.home ? " home" : "");

    // --- info panel ---
    const info = document.createElement("div");
    info.className = "city-info";

    const topRow = document.createElement("div");
    topRow.className = "city-top-row";

    const offsetNow = getOffsetMinutes(city.tz, nowMs);
    const offsetBadge = document.createElement("div");
    offsetBadge.className = "city-offset-badge";
    offsetBadge.textContent = formatOffsetLabel(offsetNow - getOffsetMinutes(HOME_TZ, nowMs));
    topRow.appendChild(offsetBadge);

    const actions = document.createElement("div");
    actions.className = "city-row-actions";
    if (!city.home) {
      const pinBtn = document.createElement("button");
      pinBtn.className = "row-btn" + (city.pinned ? " pinned" : "");
      pinBtn.textContent = "★";
      pinBtn.title = t("pin");
      pinBtn.addEventListener("click", () => {
        city.pinned = !city.pinned;
        sortCities();
        saveCities();
        render();
      });
      const delBtn = document.createElement("button");
      delBtn.className = "row-btn";
      delBtn.textContent = "✕";
      delBtn.title = t("remove");
      delBtn.addEventListener("click", () => {
        cities.splice(cities.indexOf(city), 1);
        saveCities();
        render();
      });
      actions.appendChild(pinBtn);
      actions.appendChild(delBtn);
    }
    topRow.appendChild(actions);
    info.appendChild(topRow);

    const nameLine = document.createElement("div");
    nameLine.className = "city-name-line";
    const abbr = getTzAbbr(city.tz, nowMs);
    const displayName = currentLang === "en" && city.en ? city.en : city.name;
    nameLine.innerHTML = `<span class="city-name-text">${displayName}</span>`;
    info.appendChild(nameLine);

    const metaLine = document.createElement("div");
    metaLine.className = "city-meta-line";
    const countryText = city.country ? (currentLang === "en" ? translateCountry(city.country) : city.country) : "";
    metaLine.innerHTML = (countryText ? `<span class="city-country-text">${countryText}</span>` : "") +
      (abbr ? `<span class="city-tz-abbr">${abbr}</span>` : "");
    info.appendChild(metaLine);

    const displayMs = selectedMs !== null ? selectedMs : nowMs;
    const wf = wallFields(city.tz, displayMs);
    const timeLine = document.createElement("div");
    timeLine.className = "city-current-time";
    timeLine.textContent = formatHourMinute(wf.hour, wf.minute);
    info.appendChild(timeLine);

    const dateLine = document.createElement("div");
    dateLine.className = "city-current-date";
    dateLine.textContent = `${translateWeekday(wf.weekday)} ${wf.month}/${wf.day}`;
    info.appendChild(dateLine);

    row.appendChild(info);

    // --- timeline ---
    const scroll = document.createElement("div");
    scroll.className = "timeline-scroll";
    scroll.dataset.rowIndex = String(idx);

    const track = document.createElement("div");
    track.className = "timeline-track";

    let prevDay = null;
    for (let col = 0; col < HOURS_SHOWN; col++) {
      const colMs = colToMs(effectiveAnchor, col);
      const f = wallFields(city.tz, colMs);
      const cell = document.createElement("div");
      cell.className = "hour-cell " + periodOf(f.hour);
      cell.dataset.ms = String(colMs);

      if (prevDay !== null && f.day !== prevDay) {
        cell.classList.add("day-boundary");
        const dl = document.createElement("div");
        dl.className = "day-label";
        dl.textContent = `${f.month}/${f.day} ${translateWeekday(f.weekday)}`;
        cell.appendChild(dl);
      }
      prevDay = f.day;

      const hourLabel = document.createElement("span");
      if (use24h) {
        hourLabel.textContent = String(f.hour);
      } else {
        const h12 = f.hour % 12 === 0 ? 12 : f.hour % 12;
        hourLabel.textContent = String(h12);
        const ap = document.createElement("span");
        ap.className = "ampm";
        ap.textContent = f.hour < 12 ? "am" : "pm";
        cell.appendChild(hourLabel);
        cell.appendChild(ap);
      }
      if (use24h) cell.appendChild(hourLabel);

      const isNowCell = Math.floor(nowMs / 3600000) === Math.floor(colMs / 3600000) && baseDayOffset === 0;
      if (isNowCell && selectedMs === null) cell.classList.add("is-now");

      if (selectedMs !== null && Math.floor(selectedMs / 3600000) === Math.floor(colMs / 3600000)) {
        cell.classList.add("selected");
      }

      cell.addEventListener("click", () => {
        selectedMs = colMs;
        render();
        // keep horizontal scroll position aligned across rows after re-render
      });

      track.appendChild(cell);
    }

    scroll.appendChild(track);
    row.appendChild(scroll);
    container.appendChild(row);
  });

  syncScrollPositions();
  scrollToNowOnce();
}

function formatHourMinute(h, m) {
  const mm = String(m).padStart(2, "0");
  if (use24h) return `${String(h).padStart(2, "0")}:${mm}`;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mm} ${h < 12 ? "AM" : "PM"}`;
}

function renderEmptyState() {
  document.getElementById("emptyState").classList.toggle("hidden", cities.length > 0);
}

// Keep all timeline-scroll elements scrolled to the same offset.
function syncScrollPositions() {
  const scrolls = Array.from(document.querySelectorAll(".timeline-scroll"));
  let syncing = false;
  scrolls.forEach(el => {
    el.addEventListener("scroll", () => {
      if (syncing) return;
      syncing = true;
      scrolls.forEach(other => { if (other !== el) other.scrollLeft = el.scrollLeft; });
      syncing = false;
    });
  });
}

let didInitialScroll = false;
function scrollToNowOnce() {
  const scrolls = document.querySelectorAll(".timeline-scroll");
  if (!scrolls.length) return;
  const target = Math.max(0, LEAD_HOURS * ZOOM_LEVELS[zoomIndex] - 120);
  scrolls.forEach(el => { el.scrollLeft = target; });
}

function sortCities() {
  cities.sort((a, b) => {
    if (a.home) return -1;
    if (b.home) return 1;
    if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
    return 0;
  });
}

// ---------- Search / add city ----------
const searchInput = document.getElementById("citySearch");
const searchResults = document.getElementById("searchResults");

searchInput.addEventListener("input", () => {
  const q = searchInput.value;
  if (!q.trim()) {
    searchResults.classList.add("hidden");
    searchResults.innerHTML = "";
    return;
  }
  const results = searchCities(q).filter(c => !cities.some(existing => existing.tz === c.tz && existing.name === c.name));
  renderSearchResults(results);
});

searchInput.addEventListener("focus", () => {
  if (searchInput.value.trim() && searchResults.innerHTML) searchResults.classList.remove("hidden");
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-wrap")) {
    searchResults.classList.add("hidden");
  }
});

function renderSearchResults(results) {
  searchResults.innerHTML = "";
  if (!results.length) {
    const empty = document.createElement("div");
    empty.className = "search-empty";
    empty.textContent = t("noMatch");
    searchResults.appendChild(empty);
    searchResults.classList.remove("hidden");
    return;
  }
  const nowMs = Date.now();
  results.forEach(c => {
    const item = document.createElement("div");
    item.className = "search-result-item";
    const offset = getOffsetMinutes(c.tz, nowMs);
    const primary = currentLang === "en" && c.en ? c.en : c.name;
    const secondary = currentLang === "en" ? "" : c.en;
    item.innerHTML = `
      <span class="search-result-name">${primary}<span class="en">${secondary || ""}</span></span>
      <span class="search-result-offset">UTC${formatOffsetLabel(offset)}</span>
    `;
    item.addEventListener("click", () => {
      cities.push({ name: c.name, en: c.en, country: c.country, tz: c.tz });
      sortCities();
      saveCities();
      searchInput.value = "";
      searchResults.classList.add("hidden");
      render();
    });
    searchResults.appendChild(item);
  });
  searchResults.classList.remove("hidden");
}

// ---------- Top bar actions ----------
document.getElementById("formatToggle").addEventListener("click", () => {
  use24h = !use24h;
  localStorage.setItem(FORMAT_KEY, use24h ? "24" : "12");
  document.getElementById("formatToggle").textContent = use24h ? "24h" : "12h";
  render();
});
document.getElementById("formatToggle").textContent = use24h ? "24h" : "12h";

document.getElementById("nowBtn").addEventListener("click", () => {
  selectedMs = null;
  baseDayOffset = 0;
  dateStripWindowStart = -1;
  render();
  requestAnimationFrame(scrollToNowOnce);
});

document.getElementById("zoomInBtn").addEventListener("click", () => {
  if (zoomIndex >= ZOOM_LEVELS.length - 1) return;
  zoomIndex++;
  saveZoomIndex();
  applyZoom();
});
document.getElementById("zoomOutBtn").addEventListener("click", () => {
  if (zoomIndex <= 0) return;
  zoomIndex--;
  saveZoomIndex();
  applyZoom();
});

document.getElementById("langToggle").addEventListener("click", () => {
  currentLang = currentLang === "zh" ? "en" : "zh";
  saveLang(currentLang);
  applyStaticI18n();
  render();
});

document.getElementById("dateStripPrev").addEventListener("click", () => {
  dateStripWindowStart -= 3;
  renderDateStrip(getAnchorMs());
});
document.getElementById("dateStripNext").addEventListener("click", () => {
  dateStripWindowStart += 3;
  renderDateStrip(getAnchorMs());
});

// ---------- Init ----------
sortCities();
applyZoom();
applyStaticI18n();
render();
requestAnimationFrame(scrollToNowOnce);

// Re-render every minute to keep "now" accurate; re-sync scroll positions after.
tickTimer = setInterval(() => {
  if (selectedMs === null) {
    const prevScroll = document.querySelector(".timeline-scroll")?.scrollLeft;
    render();
    if (prevScroll != null) {
      document.querySelectorAll(".timeline-scroll").forEach(el => { el.scrollLeft = prevScroll; });
    }
  }
}, 30000);

// ---------- PWA service worker ----------
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
