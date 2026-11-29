const entries = window.DIARY_ENTRIES || [];
const dishNames = {
  All: "All",
  PadThaiHoiTod: "Pad Thai / Hoi Tod",
  Roti: "Roti",
  ALaCarte: "A la carte",
  KhaoKhaMu: "Khao Kha Mu",
  Noodles: "Noodles"
};

/* Dish is told apart by SHAPE, not hue: the system allows one accent, so five colours would
   be five accents, and colour alone is the one channel a colour-blind visitor cannot read.
   Every mark is drawn centre-out on a 28 x 28 grid so one glyph serves both the pin and the key. */
const DISH_MARKS = {
  PadThaiHoiTod: () => '<circle cx="14" cy="14" r="4.4"/>',
  Roti: () => '<circle cx="14" cy="14" r="4" fill="none" stroke-width="2.6"/>',
  ALaCarte: () => '<rect x="10" y="10" width="8" height="8"/>',
  KhaoKhaMu: () => '<path d="M14 9.4 18.6 17.6H9.4Z"/>',
  Noodles: () => '<path d="M10.2 14h7.6M14 10.2v7.6" stroke-width="2.6" stroke-linecap="round"/>'
};

function dishMark(type) {
  const draw = DISH_MARKS[type];
  return draw ? draw() : DISH_MARKS.PadThaiHoiTod();
}

/** The dish glyph alone, at a size, in a colour — used by the key rows. */
function glyphSvg(type, color, size) {
  return '<svg class="dish-glyph" width="' + size + '" height="' + size + '" viewBox="0 0 28 28" ' +
    'fill="' + color + '" stroke="' + color + '" aria-hidden="true">' + dishMark(type) + "</svg>";
}

/** The marker itself, shrunk: same silhouette, same fill, so the key cannot be read as bullets. */
function pinChipSvg(type, size) {
  const h = Math.round(size * 38 / 28);
  return '<svg class="pin-chip" width="' + size + '" height="' + h + '" viewBox="0 0 28 38" aria-hidden="true">' +
    '<path d="M14 36.5S2.5 23.2 2.5 14a11.5 11.5 0 0 1 23 0c0 9.2-11.5 22.5-11.5 22.5Z" ' +
    'fill="currentColor" stroke="none"/>' +
    '<g transform="translate(0 .6)" fill="#fbf7ee" stroke="#fbf7ee">' + dishMark(type) + "</g></svg>";
}

function typesOf(entry) {
  if (Array.isArray(entry.type)) return entry.type;
  return entry.type ? [entry.type] : [];
}

const dishLabel = (type) => Array.isArray(type)
  ? type.map(dishLabel).join(" / ")
  : (dishNames[type] || type || "");

const recordTypes = [...new Set(entries.flatMap(typesOf))];
const filters = ["All", ...recordTypes.filter((t) => t !== "All")];
const LAST_KEY = "food-diary-last";

let activeFilter = filters[0];
let selectedPlateId = null;
let map = null;
let markers = new Map();
let sites = new Map();
let markerSignature = null;
let selectedShopKey = null;
let sheetTrigger = null;
let popupTrigger = null;
let renderedPlateId = null;
let archiveReturn = null;

const $ = (id) => document.getElementById(id);
const tabsBox = $("tabs");
const diaryPanel = $("diary-panel");
const archivePanel = $("archive-panel");
const archiveGrid = $("archive-grid");
const archiveCount = $("archive-count");
const archiveBack = $("archive-back");
const mapPanel = $("map-panel");
const featuredBox = $("featured");
const shopItemsBox = $("shop-items");
const mapCount = $("map-count");
const statusEl = $("status");
const sheet = $("sheet");
const listToggle = $("list-toggle");
const ledgerList = document.querySelector(".ledger-list");

/* ---------- Boot-time copy ---------- */

/* ---------- helpers ---------- */

function coordsFromLink(link) {
  if (!link) return null;
  const patterns = [
    /@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /[?&]q=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/
  ];
  for (const re of patterns) {
    const m = link.match(re);
    if (m) return [Number(m[1]), Number(m[2])];
  }
  return null;
}

function formatDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", year: "numeric" })
    .format(new Date(y, m - 1, d));
}

/* Inside a year group the heading already carries the year, so a row is day + month. */
function formatDayMonth(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short" })
    .format(new Date(y, m - 1, d));
}

function photosOf(entry) {
  return entry.display ? [entry.display] : [];
}

/* Each photo is published as three AVIF widths per kind by scripts/add_entry.py:
   display 600/1200/1800 (3:2) and thumb 240/480/928. entries.js names the photo, not a
   width, so every <img> carries a srcset and the browser downloads the one file its own
   layout and pixel density call for. */
const PHOTO_WIDTHS = { display: [600, 1200, 1800], thumb: [240, 480, 928] };

/* Measured from the real layout, not guessed, because over-reporting costs a whole candidate
   step (a 2x phone would take the 1200 display instead of the 600 one) and under-reporting
   ships a file the browser must stretch:

     viewport   diary print   share    archive tile   share
       360        255.5 px    71.0vw      115 px      32vw (2 cols)
       390        285.9 px    73.3vw      130 px      33vw
       430        326.4 px    75.9vw      151 px      35vw
       480        377.1 px    78.6vw      176 px      37vw
       600        490.7 px    81.8vw      233 px      39vw
       768        625.0 px    81.4vw      301 px      39vw
       900        748.1 px    83.1vw      362 px      40vw   (still stacked / 2 cols)
      1024        496.3 px    48.5vw      266 px      26vw   (side by side / 3 cols)
      1440        730.0 px    50.7vw      397 px      28vw
      1920        843.7 px    43.9vw      460 px      24vw

   The print is 62% of a 62/38 grid above 900 and the full column below it, which is why the
   share jumps. The tile grows with the viewport because the gutters are clamped while the two
   columns are not, so a 360 phone needs 33vw where a 880 one needs 41vw. Past 1650 both stop
   growing — `.page` caps at 1560 — so they are pinned to the measured px and a 2560 desktop
   does not talk itself into the 1800 file for an 844 px box.

   The tile's last number is 461, not the 452 the photograph lays out at: the sheet is rotated
   ±1.6°, so it paints a 460.24 px box, and a rotated layer is rastered at its painted box. A 2x
   screen therefore draws between 904 (its own axes) and 921 (the rotated box) device px — which
   is why the top thumbnail is 928 and the old 880 was 4.6% short. */
const HERO_SIZES = "(max-width: 600px) 76vw, (max-width: 900px) 84vw, (max-width: 1649px) 51vw, 844px";
const TILE_SIZES = "(max-width: 430px) 33vw, (max-width: 600px) 39vw, (max-width: 900px) 41vw, (max-width: 1649px) 28vw, 461px";

/** The entry's stored display/thumbnail name; the width is added by photoSrc(). */
function displaySrc(entry) {
  return entry.display || "";
}

function thumbSrc(entry) {
  return entry.thumb || displaySrc(entry);
}

/** "images/X-display.webp" → {base:"images/X", kind:"display"}; null for an unknown name. */
function photoSet(path) {
  const m = /^(.+)-(display|thumb)(?:-\d+)?\.[a-z0-9]+$/i.exec(path || "");
  return m ? { base: m[1], kind: m[2].toLowerCase() } : null;
}

/** The one real file for this photo at this width. */
function photoSrc(path, width) {
  const set = photoSet(path);
  return set ? set.base + "-" + set.kind + "-" + width + ".avif" : path;
}

function photoSrcset(path) {
  const set = photoSet(path);
  if (!set) return "";
  return PHOTO_WIDTHS[set.kind].map((w) => photoSrc(path, w) + " " + w + "w").join(", ");
}

/** The smallest published width that still covers `need` device pixels. */
function pickWidth(widths, need) {
  return widths.find((w) => w >= need) || widths[widths.length - 1];
}

/**
 * Point an img at a photo. srcset + sizes let the browser choose; src is only a fallback for
 * a browser that ignores srcset, and is the middle width rather than the largest, because that
 * fallback is always some phone or a layout that never needed 1800.
 */
function photoNode(img, path, sizes) {
  const set = photoSet(path);
  if (!set) { img.src = path; return img; }
  if (sizes) img.sizes = sizes;
  img.srcset = photoSrcset(path);
  img.src = photoSrc(path, PHOTO_WIDTHS[set.kind][1]);
  return img;
}

/**
 * Device pixels the diary print will need once this entry is shown. The archive warms the
 * display image on hover/focus, before the print exists, so the target is computed from the
 * same two numbers HERO_SIZES describes rather than measured — and then rounded up to a
 * published width, so warming never fetches the 1800 file a phone will not draw.
 */
function displayNeed() {
  const vw = window.innerWidth;
  const css = vw <= 600 ? vw * 0.76 : vw <= 900 ? vw * 0.84 : Math.min(vw * 0.51, 844);
  return css * (window.devicePixelRatio || 1);
}

function warmDisplaySrc(entry) {
  return photoSrc(displaySrc(entry), pickWidth(PHOTO_WIDTHS.display, displayNeed()));
}

function noteText(entry) {
  const raw = entry && entry.note;
  return typeof raw === "string" ? raw.trim() : "";
}

function makeNote(entry, className = "inscription") {
  const text = noteText(entry);
  if (!text) return null;
  const p = document.createElement("p");
  p.className = className;
  p.textContent = text;
  return p;
}

function appendNote(parent, entry, className) {
  const note = makeNote(entry, className);
  if (note) parent.appendChild(note);
}

function entrySlug(entry, index) {
  const base = (entry.date || "") + "-" + (entry.shop || index + 1);
  return base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "entry-" + (index + 1);
}

function entryId(entry, index) {
  if (entry.id != null && entry.id !== "") return String(entry.id);
  const slug = entrySlug(entry, index);
  const clash = entries.some((other, i) =>
    i !== index && (other.id == null || other.id === "") && entrySlug(other, i) === slug);
  if (!clash) return slug;
  const photo = (entry.display || entry.thumb || "photo-" + index)
    .replace(/^images\//, "").replace(/\.[a-z0-9]+$/i, "").toLowerCase();
  return slug + "-" + photo;
}

function pad(n) {
  return String(n).padStart(3, "0");
}

function plateNumber(entry) {
  const ranked = entries.slice().sort((a, b) =>
    (a.date || "").localeCompare(b.date || "") || entries.indexOf(a) - entries.indexOf(b));
  return pad(ranked.indexOf(entry) + 1);
}

function diaryList() {
  return visibleEntries().slice().sort((a, b) => {
    const byDate = (b.entry.date || "").localeCompare(a.entry.date || "");
    if (byDate) return byDate;
    return entries.indexOf(b.entry) - entries.indexOf(a.entry);
  });
}

function getLast() {
  try { return localStorage.getItem(LAST_KEY); } catch (e) { return null; }
}

function setLast(id) {
  try { localStorage.setItem(LAST_KEY, id); } catch (e) { /* storage unavailable */ }
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isPhone() {
  return window.matchMedia("(max-width: 600px)").matches;
}

function announce(text) {
  statusEl.textContent = text;
}

function selectPlate(id, keepFocus = true) {
  if (id === selectedPlateId) return;
  const item = diaryList().find((x) => entryId(x.entry, x.index) === id);
  if (!item) return;
  selectedPlateId = id;
  setLast(id);
  // Every plate gets an address, so a meal can be sent to someone else.
  const hash = "#/e/" + encodeURIComponent(id);
  if (location.hash !== hash) history.pushState(null, "", hash);
  renderDiary();
  announce("Plate " + plateNumber(item.entry) + ", " + (item.entry.shop || "untitled"));
}

function makeStamp(entry) {
  const wrap = document.createElement("span");
  wrap.className = "dish-stamps";
  typesOf(entry).forEach((type) => {
    const stamp = document.createElement("span");
    stamp.className = "dish-stamp";
    stamp.textContent = dishLabel(type);
    wrap.appendChild(stamp);
  });
  return wrap;
}

function makeDateStamp(iso) {
  const wrap = document.createElement("span");
  wrap.className = "date-stamp";
  const time = document.createElement("time");
  time.dateTime = iso || "";
  time.textContent = formatDate(iso);
  wrap.appendChild(time);
  return wrap;
}

function visibleEntries() {
  return entries
    .map((entry, index) => ({ entry, index }))
    .filter(({ entry }) => activeFilter === filters[0] || typesOf(entry).includes(activeFilter))
    .sort((a, b) => (b.entry.date || "").localeCompare(a.entry.date || ""));
}

function shopKey(entry, index) {
  return String(entry.shop || "").trim().toLowerCase() || entryId(entry, index);
}

function shopGroups() {
  const groups = new Map();
  entries.forEach((entry, index) => {
    const key = shopKey(entry, index);
    if (!groups.has(key)) groups.set(key, { key, shop: entry.shop || "Untitled", visits: [] });
    groups.get(key).visits.push({ entry, index });
  });
  groups.forEach((group) => {
    group.visits.sort((a, b) => (b.entry.date || "").localeCompare(a.entry.date || ""));
  });
  return groups;
}

function groupPosition(group) {
  for (const visit of group.visits) {
    const pos = coordsFromLink(visit.entry.maps);
    if (pos) return pos;
  }
  return null;
}

function visibleMapGroups() {
  const result = [];
  shopGroups().forEach((group) => {
    const visits = group.visits.filter(({ entry }) =>
      activeFilter === filters[0] || typesOf(entry).includes(activeFilter));
    if (visits.length) result.push({ ...group, visits });
  });
  return result;
}

function emptyState(message, actionLabel, onAction) {
  const box = document.createElement("div");
  box.className = "empty-state";
  const p = document.createElement("p");
  p.textContent = message;
  box.appendChild(p);
  if (actionLabel) {
    const b = document.createElement("button");
    b.className = "ink-link";
    b.type = "button";
    b.textContent = actionLabel;
    b.addEventListener("click", onAction);
    box.appendChild(b);
  }
  return box;
}

/* ---------- Diary ---------- */

function makeFeatured(item, list, isEntering) {
  const { entry, index } = item;
  const id = entryId(entry, index);
  const photos = photosOf(entry);
  const el = document.createElement("article");
  el.className = "feature" + (isEntering ? " is-entering" : "");
  el.dataset.id = id;
  const media = document.createElement("figure");
  media.className = "plate";
  if (photos.length) {
    const img = document.createElement("img");
    img.className = "plate-photo";
    img.alt = entry.shop ? "Photograph from " + entry.shop : "";
    img.loading = "eager";
    img.decoding = "async";
    // The print is the reason the page was opened, so it is the one request worth raising
    // above the fold's own priority.
    img.fetchPriority = "high";
    img.onerror = () => {
      media.classList.add("is-missing");
      img.hidden = true;
    };
    // The photograph is the one object a visitor will try to touch. It opens a 1:1 view
    // in place, and stays a real button so the keyboard can reach it the same way.
    const zoom = document.createElement("button");
    zoom.type = "button";
    zoom.className = "plate-open";
    zoom.setAttribute("aria-label", "Open the photograph of " + (entry.shop || "this plate") + " full size");
    zoom.appendChild(photoNode(img, displaySrc(entry), HERO_SIZES));
    zoom.addEventListener("click", () => openLightbox(entry));
    media.appendChild(zoom);
  } else {
    media.classList.add("is-missing");
  }
  media.appendChild(makeMissingLabel(entry));

  const col = document.createElement("div");
  col.className = "plate-side";

  const head = document.createElement("div");
  head.className = "plate-head";
  const title = document.createElement("h1");
  title.className = "shop-name";
  title.lang = "th";
  title.textContent = entry.shop || "Untitled";
  const meta = document.createElement("p");
  meta.className = "plate-meta";
  // The plate number and the dish are the same fact about the same plate, so they share a line;
  // the date is the other fact, and gets its own.
  const line = document.createElement("span");
  line.className = "plate-line";
  const no = document.createElement("span");
  no.className = "plate-no";
  no.textContent = "PLATE " + plateNumber(entry);
  line.appendChild(no);
  const dish = dishLabel(typesOf(entry));
  if (dish) {
    const sep = document.createElement("span");
    sep.className = "plate-sep";
    sep.textContent = " · ";
    const name = document.createElement("span");
    name.className = "plate-dish";
    name.textContent = dish;
    line.append(sep, name);
  }
  meta.appendChild(line);
  const date = formatDate(entry.date);
  if (date) {
    const rest = document.createElement("span");
    rest.className = "plate-rest";
    rest.textContent = date;
    meta.appendChild(rest);
  }
  meta.setAttribute("aria-label",
    ["PLATE " + plateNumber(entry), dish, date].filter(Boolean).join(" · "));
  head.append(title, meta);
  const onMap = makeOnMapButton(entry, index);
  if (onMap) head.appendChild(onMap);
  appendNote(head, entry);

  col.append(head, makeNextPlate(list, item));
  el.append(media, col);
  return el;
}

function makeMissingLabel(entry) {
  const label = document.createElement("figcaption");
  label.className = "plate-missing";
  label.textContent = "PLATE " + plateNumber(entry) + " — PHOTO UNAVAILABLE";
  return label;
}

function makeOnMapButton(entry, index) {
  if (!coordsFromLink(entry.maps)) return null;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "plate-action";
  btn.textContent = "On the map";
  btn.addEventListener("click", () => {
    goRoute("#/map");
    requestAnimationFrame(() => activateShop(shopKey(entry, index), btn));
  });
  return btn;
}

function makeNextPlate(list, item) {
  const idx = list.indexOf(item);
  const next = list[(idx + 1) % list.length];
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "next-plate";
  if (!next || list.length < 2) {
    btn.hidden = true;
    return btn;
  }
  const nextId = entryId(next.entry, next.index);
  const thumb = document.createElement("span");
  thumb.className = "next-plate-thumb";
  if (photosOf(next.entry).length) {
    const img = document.createElement("img");
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    img.onerror = () => { img.hidden = true; };
    // 56 CSS px is the whole control's width, so the browser never needs past the 240 file
    // (168 device px at 3x, the widest phone density this site meets).
    thumb.appendChild(photoNode(img, thumbSrc(next.entry), "56px"));
  }
  const label = document.createElement("span");
  label.className = "next-plate-label";
  label.textContent = "Next plate";
  const num = document.createElement("span");
  num.className = "next-plate-no";
  num.textContent = plateNumber(next.entry);
  btn.append(thumb, label, num);
  btn.setAttribute("aria-label",
    "Next plate: " + plateNumber(next.entry) + ", " + (next.entry.shop || "untitled"));
  btn.addEventListener("click", () => goToPlate(nextId));
  return btn;
}

function goToPlate(id) {
  const feature = featuredBox.querySelector(".feature");
  if (!feature || prefersReducedMotion()) { selectPlate(id); return; }
  feature.classList.add("is-leaving");
  setTimeout(() => selectPlate(id), 150);
}

function renderDiary() {
  const list = diaryList();
  const shown = list.length;
  const filtered = shown !== entries.length;
  const isEntering = renderedPlateId !== null && renderedPlateId !== selectedPlateId;

  featuredBox.replaceChildren();
  if (!list.length) {
    featuredBox.appendChild(emptyState(
      filtered ? "No plates match this search or filter." : "The ledger is empty.",
      filtered ? "Show all plates" : null,
      () => setFilter(filters[0])
    ));
    renderedPlateId = null;
    return;
  }
  const selected = list.find((item) => entryId(item.entry, item.index) === selectedPlateId) || list[0];
  selectedPlateId = entryId(selected.entry, selected.index);
  featuredBox.appendChild(makeFeatured(selected, list, isEntering));
  renderedPlateId = selectedPlateId;
}

/* ---------- Archive ---------- */

const FLIGHT = "plate-flight";
let flight = null;

function canAnimate() {
  return typeof document.startViewTransition === "function" && !prefersReducedMotion();
}

function clearFlight() {
  document.querySelectorAll('[style*="view-transition-name"]').forEach((el) => {
    if (el.style.viewTransitionName === FLIGHT) el.style.viewTransitionName = "";
  });
}

function startFlight(update) {
  if (flight) {
    try { flight.skipTransition(); } catch (e) { /* already settled */ }
    flight = null;
    clearFlight();
  }
  const vt = document.startViewTransition(update);
  flight = vt;
  const settle = () => {
    if (flight === vt) flight = null;
    clearFlight();
  };
  vt.finished.then(settle, settle);
  setTimeout(settle, 1200);
  return vt;
}

function goRoute(hash) {
  if (location.hash === hash) { renderRoute(); return; }
  history.pushState(null, "", hash);
  renderRoute();
}

function makeArchiveTile(item) {
  const { entry, index } = item;
  const id = entryId(entry, index);
  const tile = document.createElement("button");
  tile.type = "button";
  tile.className = "archive-tile";
  tile.dataset.id = id;
  tile.setAttribute("data-type", String(entry.type || ""));
  tile.setAttribute("data-year", (entry.date || "").slice(0, 4));
  if (id === selectedPlateId) tile.classList.add("is-current");

  const mat = document.createElement("span");
  mat.className = "archive-mat";
  const img = document.createElement("img");
  img.alt = "";
  img.loading = "lazy";
  img.decoding = "async";
  img.draggable = false;
  // Reserve the 3:2 box before the file lands, from the largest thumbnail, so the tile keeps
  // its height whichever of 240/480/928 the browser picks. CSS covers the img with the mat,
  // so a smaller candidate is cropped, never stretched. Read from PHOTO_WIDTHS rather than
  // repeated as literals, so the reservation cannot drift from the files on disk.
  img.width = PHOTO_WIDTHS.thumb[PHOTO_WIDTHS.thumb.length - 1];
  img.height = Math.floor((img.width * 2) / 3);
  img.onerror = () => { img.hidden = true; };
  mat.appendChild(photoNode(img, thumbSrc(entry), TILE_SIZES));

  const caption = document.createElement("span");
  caption.className = "archive-caption";
  const no = document.createElement("b");
  no.textContent = plateNumber(entry);
  const sub = document.createElement("span");
  sub.className = "archive-sub";
  sub.textContent = [formatDate(entry.date), dishLabel(entry.type)].filter(Boolean).join(" · ");
  const shop = document.createElement("span");
  shop.className = "archive-shop";
  shop.lang = "th";
  shop.textContent = entry.shop || "Untitled";
  caption.append(no, sub);
  const captionWrap = document.createElement("span");
  captionWrap.className = "archive-caption-wrap";
  captionWrap.append(caption, shop);

  tile.append(mat, captionWrap);
  tile.setAttribute("aria-label",
    "Plate " + plateNumber(entry) + ", " + (entry.shop || "untitled") + (entry.date ? ", " + formatDate(entry.date) : ""));
  tile.addEventListener("click", (e) => openPlateFromArchive(id, tile, e.detail === 0));
  tile.addEventListener("pointerenter", () => preloadDisplay(entry), { once: true });
  tile.addEventListener("focus", () => preloadDisplay(entry), { once: true });
  return tile;
}

const preloaded = new Set();

/**
 * Warm the display image for a tile the pointer is over, at the width the diary print will
 * actually need on this screen — the same number HERO_SIZES describes. Warming the 1800 file
 * on a phone would spend the bandwidth srcset just saved.
 */
function preloadDisplay(entry) {
  const src = warmDisplaySrc(entry);
  if (!src || preloaded.has(src)) return;
  const img = new Image();
  img.decoding = "async";
  img.onload = () => preloaded.add(src);
  img.src = src;
}

function archiveBatchSize() {
  return 40;
}

let archiveObserver = null;

function appendArchiveSlice(list, from) {
  const slice = list.slice(from, from + archiveBatchSize());
  const frag = document.createDocumentFragment();
  slice.forEach((item) => frag.appendChild(makeArchiveTile(item)));
  archiveGrid.appendChild(frag);
  return from + slice.length;
}

function syncArchiveMore(list, shown) {
  const host = archiveGrid.parentElement;
  let more = host.querySelector(".archive-more");
  if (shown >= list.length) {
    if (more) more.remove();
    if (archiveObserver) { archiveObserver.disconnect(); archiveObserver = null; }
    return;
  }
  if (!more) {
    more = document.createElement("button");
    more.type = "button";
    more.className = "archive-more";
    more.addEventListener("click", () => {
      const all = diaryList();
      const next = appendArchiveSlice(all, archiveGrid.querySelectorAll(".archive-tile").length);
      syncArchiveMore(all, next);
      const first = archiveGrid.querySelectorAll(".archive-tile")[next - archiveBatchSize()];
      if (first) first.focus({ preventScroll: true });
    });
    host.appendChild(more);
  }
  const remaining = list.length - shown;
  more.textContent = "Load " + (remaining < archiveBatchSize() ? remaining : archiveBatchSize()) + " more plates";
  if (archiveObserver) archiveObserver.disconnect();
  if (typeof IntersectionObserver === "function") {
    archiveObserver = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) more.click();
    }, { rootMargin: "600px 0px" });
    archiveObserver.observe(more);
  }
}

function renderArchive() {
  const list = diaryList();
  archiveCount.textContent = pad(list.length) + (list.length === 1 ? " PLATE" : " PLATES");
  archiveGrid.replaceChildren();
  const oldMore = archiveGrid.parentElement.querySelector(".archive-more");
  if (oldMore) oldMore.remove();
  if (archiveObserver) { archiveObserver.disconnect(); archiveObserver = null; }
  const shown = appendArchiveSlice(list, 0);
  syncArchiveMore(list, shown);
}

function openPlateFromArchive(id, tile, fromKeyboard = false) {
  archiveReturn = { id, scrollY: window.scrollY, fromKeyboard };
  selectedPlateId = id;
  setLast(id);
  renderedPlateId = id;

  const item = diaryList().find((x) => entryId(x.entry, x.index) === id);
  const img = tile.querySelector("img");
  // If the hover warm-up already fetched the print at this screen's width, the tile can reuse
  // that exact file: src is pinned to it and srcset dropped, so the flight morphs from a file
  // already in cache instead of asking for a second, larger one.
  const warm = item ? warmDisplaySrc(item.entry) : "";
  if (img && warm && preloaded.has(warm)) {
    img.srcset = "";
    img.src = warm;
  }

  const land = () => {
    goRoute("#/e/" + encodeURIComponent(id));
    const plate = featuredBox.querySelector(".plate-photo");
    if (plate) plate.style.viewTransitionName = FLIGHT;
    window.scrollTo(0, 0);
    diaryPanel.focus({ preventScroll: true });
  };

  if (!canAnimate()) { land(); clearFlight(); return; }
  tile.style.viewTransitionName = FLIGHT;
  startFlight(land);
}

function returnToArchive() {
  if (!archiveReturn) return;
  const { id: target, scrollY: y, fromKeyboard } = archiveReturn;
  const plate = featuredBox.querySelector(".plate-photo");

  const land = () => {
    goRoute("#/archive");
    window.scrollTo(0, y);
    const tile = archiveGrid.querySelector('.archive-tile[data-id="' + CSS.escape(target) + '"]');
    if (tile) {
      tile.style.viewTransitionName = FLIGHT;
      if (fromKeyboard) tile.focus({ preventScroll: true });
    }
    archiveReturn = null;
  };

  if (!canAnimate() || !plate) { land(); clearFlight(); return; }
  plate.style.viewTransitionName = FLIGHT;
  startFlight(land);
}

/* ---------- Entry detail ---------- */

function makeMeta(entry) {
  const meta = document.createElement("p");
  meta.className = "detail-meta";
  const date = document.createElement("time");
  date.dateTime = entry.date || "";
  date.textContent = formatDate(entry.date);
  meta.appendChild(date);
  if (typeof entry.rating === "number") {
    const rating = document.createElement("span");
    rating.className = "rating";
    rating.textContent = "★ " + entry.rating + " / 5";
    meta.appendChild(rating);
  }
  if (entry.price != null && entry.price !== "") {
    const price = document.createElement("span");
    price.textContent = "฿" + entry.price;
    meta.appendChild(price);
  }
  return meta;
}

/* ---------- Photograph, full size ---------- */

/* A plate is one real photograph, so looking at it closely is the point of the page.
   The lightbox opens in place over the diary: Escape, the close button or the backdrop
   closes it, and focus always returns to the button that opened it. */
const lightbox = $("lightbox");
const lightboxFrame = lightbox.querySelector(".lightbox-frame");
const lightboxCaption = $("lightbox-caption");
// Built here rather than in the markup: an <img> with no src is a broken-image box on first
// paint, and the lightbox only ever shows a photograph the visitor asked for.
const lightboxPhoto = document.createElement("img");
lightboxPhoto.id = "lightbox-photo";
lightboxPhoto.className = "lightbox-photo";
lightboxPhoto.alt = "";
lightboxPhoto.decoding = "async";
lightboxFrame.insertBefore(lightboxPhoto, lightboxCaption);
let lightboxTrigger = null;

function openLightbox(entry) {
  if (!entry) return;
  lightboxTrigger = document.activeElement;
  // Full screen, so the lightbox always takes the largest width. No srcset here: the point of
  // this view is detail, and letting the browser pick by viewport would undo that.
  lightboxPhoto.removeAttribute("srcset");
  lightboxPhoto.removeAttribute("sizes");
  lightboxPhoto.src = photoSrc(displaySrc(entry), PHOTO_WIDTHS.display[PHOTO_WIDTHS.display.length - 1]);
  lightboxPhoto.alt = entry.shop ? "Photograph from " + entry.shop : "Plate photograph";
  const bits = ["PLATE " + plateNumber(entry), formatDate(entry.date), dishLabel(typesOf(entry))];
  lightboxCaption.replaceChildren(document.createTextNode(bits.filter(Boolean).join(" · ")));
  if (entry.shop) {
    const name = document.createElement("span");
    name.className = "lightbox-shop";
    name.lang = "th";
    name.textContent = " · " + entry.shop;
    lightboxCaption.appendChild(name);
  }
  lightbox.setAttribute("aria-hidden", "false");
  lightbox.dataset.open = "true";
  document.body.classList.add("lightbox-open");
  $("lightbox-close").focus({ preventScroll: true });
}

function closeLightbox() {
  if (lightbox.dataset.open !== "true") return;
  lightbox.dataset.open = "false";
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lightbox-open");
  if (lightboxTrigger && document.contains(lightboxTrigger)) lightboxTrigger.focus({ preventScroll: true });
  lightboxTrigger = null;
}

$("lightbox-close").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

/* ---------- Map ---------- */

/* One silhouette, one accent colour, and the dish carried inside it as a white glyph. */
function pinSvg(type) {
  return '<svg width="28" height="38" viewBox="0 0 28 38" aria-hidden="true">' +
    '<path d="M14 36.5S2.5 23.2 2.5 14a11.5 11.5 0 0 1 23 0c0 9.2-11.5 22.5-11.5 22.5Z" ' +
    'fill="#16594f" stroke="#ffffff" stroke-width="2.2"/>' +
    '<g transform="translate(0 .6)" fill="#ffffff" stroke="#ffffff">' + dishMark(type) + "</g></svg>";
}

function pinIcon(entry) {
  const type = typesOf(entry)[0] || "All";
  return L.divIcon({
    className: "map-pin",
    html: pinSvg(type),
    iconSize: [28, 38],
    iconAnchor: [14, 38],
    popupAnchor: [0, -34]
  });
}

/* Places that land within ~34 px of each other at the current zoom share one marker, because
   that is the only distance that means anything to a visitor looking at the rendered map.
   Merging by real-world metres (the old ~16 m radius) left five Bangkok pins stacked on one
   pixel: they overlapped visually but never merged, so only the topmost was clickable.
   Re-clustered on every zoomend, so zooming in separates them again. */
const CLUSTER_PX = 34;

function projectPoint(pos) {
  return map ? map.project(L.latLng(pos), map.getZoom()) : L.point(pos[1] * 1e5, -pos[0] * 1e5);
}

function clusterSites(groups) {
  const clusters = [];
  groups.forEach((group) => {
    const pos = groupPosition(group);
    if (!pos) return;
    const p = projectPoint(pos);
    let target = null;
    clusters.forEach((candidate) => {
      if (target) return;
      if (candidate.p.distanceTo(p) <= CLUSTER_PX) target = candidate;
    });
    if (!target) {
      target = { p, pos, groups: [] };
      clusters.push(target);
    }
    target.groups.push(group.key);
  });
  return clusters.map((c, i) => ({ key: "site-" + i, pos: c.pos, groups: c.groups }));
}

/** Fingerprint of the current clustering, so markers are only rebuilt when it really changes. */
function clusterSignature(list) {
  return list.map((site) => site.groups.slice().sort().join("+")).sort().join("|");
}

function siteIcon(site) {
  const first = shopGroups().get(site.groups[0]);
  const type = typesOf(first.visits[0].entry)[0] || "All";
  const many = site.groups.length > 1;
  const badge = many
    ? '<span class="pin-count" aria-hidden="true">' + site.groups.length + "</span>"
    : "";
  return L.divIcon({
    className: "map-pin" + (many ? " is-stacked" : ""),
    html: '<span class="pin-wrap">' + pinSvg(type) + badge + "</span>",
    iconSize: [28, 38],
    iconAnchor: [14, 38],
    popupAnchor: [0, -34]
  });
}

function siteKeyOfGroup(groupKey) {
  let found = null;
  sites.forEach((site) => {
    if (!found && site.groups.includes(groupKey)) found = site.key;
  });
  return found;
}

function siteLabel(site) {
  if (site.groups.length === 1) {
    const group = shopGroups().get(site.groups[0]);
    const latest = group.visits[0].entry;
    const count = group.visits.length;
    return group.shop + ", " + dishLabel(latest.type) + (count > 1 ? ", " + count + " visits" : "");
  }
  return site.groups.length + " places in one spot. Zoom in to separate them.";}

function sitePopup(site) {
  const box = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = site.groups.length + " places here";
  box.appendChild(title);
  const note = document.createElement("p");
  note.className = "site-note";
  note.textContent = "One marker, because they share a spot on the map.";
  box.appendChild(note);
  const list = document.createElement("div");
  list.className = "site-list";
  site.groups.forEach((groupKey) => {
    const group = shopGroups().get(groupKey);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "site-choice";
    const latest = group.visits[0].entry;
    btn.innerHTML = glyphSvg(typesOf(latest)[0] || "All", "currentColor", 14);
    const name = document.createElement("span");
    name.lang = "th";
    name.textContent = group.shop;
    btn.appendChild(name);
    btn.addEventListener("click", () => {
      map.closePopup();
      activateShop(groupKey, btn);
    });
    list.appendChild(btn);
  });
  box.appendChild(list);
  return box;
}

function openSite(site, trigger) {
  if (site.groups.length === 1) {
    activateShop(site.groups[0], trigger);
    return;
  }
  const marker = markers.get(site.key);
  selectedShopKey = null;
  highlightShop(null);
  popupTrigger = trigger || marker?.getElement() || null;
  L.popup({ offset: [0, -34] })
    .setLatLng(site.pos)
    .setContent(sitePopup(site))
    .openOn(map);
  const first = document.querySelector(".leaflet-popup-content .site-choice");
  if (first) first.focus({ preventScroll: true });
}


function makePlaceRow(group) {
  const latest = group.visits[0].entry;
  const photos = photosOf(latest);
  const btn = document.createElement("button");
  btn.className = "place-row";
  btn.type = "button";
  btn.dataset.id = group.key;

  if (photos.length) {
    const img = document.createElement("img");
    img.className = "place-thumb";
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.onerror = () => { img.hidden = true; };
    // 52 CSS px (44 on a phone), so the smallest thumbnail always covers the box.
    btn.appendChild(photoNode(img, thumbSrc(latest), "52px"));
  } else {
    const blank = document.createElement("span");
    blank.className = "place-blank";
    btn.appendChild(blank);
  }
  const text = document.createElement("span");
  text.className = "place-text";
  const name = document.createElement("strong");
  name.lang = "th";
  name.textContent = group.shop;
  const sub = document.createElement("small");
  sub.textContent = formatDate(latest.date);
  text.append(name, sub);
  if (!groupPosition(group)) {
    const note = document.createElement("small");
    note.className = "place-note";
    note.textContent = "No pin for this place";
    text.appendChild(note);
  }
  btn.appendChild(text);
  btn.addEventListener("click", () => activateShop(group.key, btn));
  return btn;
}

function movePlaceFlag(id) {
  shopItemsBox.querySelectorAll(".place-row .tape-flag").forEach((flag) => flag.remove());
  const row = shopItemsBox.querySelector('.place-row[data-id="' + CSS.escape(id) + '"]');
  if (row) {
    const flag = document.createElement("span");
    flag.className = "tape-flag";
    flag.setAttribute("aria-label", "Selected place");
    row.appendChild(flag);
  }
}

function highlightShop(id) {
  shopItemsBox.querySelectorAll(".place-row").forEach((el) => {
    el.classList.toggle("is-active", el.dataset.id === id);
  });
  const activeSite = id ? siteKeyOfGroup(id) : null;
  markers.forEach((marker, siteKey) => {
    const el = marker.getElement();
    if (el) el.classList.toggle("is-active", siteKey === activeSite);
  });
}

/* The popup answers "when was I last here" first, then "how often". The newest visit gets its
   own line; the rest are grouped by year so the year is printed once per group. */
const EARLIER_VISITS = 5;

function visitDateRow(iso) {
  const row = document.createElement("span");
  row.className = "visit-date";
  const time = document.createElement("time");
  time.dateTime = iso || "";
  time.textContent = formatDayMonth(iso);
  row.appendChild(time);
  return row;
}

/* With several visits the date needs the word "Latest visit" to say which one it is. A lone
   visit has nothing to disambiguate, so it drops the label and reads as one statement. */
function latestVisit(group) {
  const latest = group.visits[0];
  if (!latest) return null;
  const block = document.createElement("div");
  block.className = "visit-latest";
  const many = group.visits.length > 1;
  if (many) {
    const label = document.createElement("span");
    label.className = "visit-latest-label";
    label.textContent = "Latest visit";
    block.appendChild(label);
  } else {
    block.classList.add("is-single");
  }
  const when = document.createElement("time");
  when.dateTime = latest.entry.date || "";
  when.textContent = formatDate(latest.entry.date);
  block.appendChild(when);
  return block;
}

/** Year groups, newest year first; each group prints its year once. */
function yearGroups(visits) {
  const groups = new Map();
  visits.forEach(({ entry }) => {
    const year = (entry.date || "").slice(0, 4) || "—";
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year).push(entry);
  });
  return [...groups.entries()].sort((a, b) => b[0].localeCompare(a[0]));
}

function visitHistory(group) {
  const earlier = group.visits.slice(1);
  if (!earlier.length) return null;

  const body = document.createElement("div");
  body.className = "visit-history";
  body.dataset.collapsed = "true";

  const list = document.createElement("div");
  list.className = "visit-years";
  yearGroups(earlier).forEach(([year, entries]) => {
    const row = document.createElement("div");
    row.className = "visit-year";
    const head = document.createElement("span");
    head.className = "visit-year-no";
    head.textContent = year;
    const dates = document.createElement("span");
    dates.className = "visit-year-dates";
    entries.forEach((entry) => dates.appendChild(visitDateRow(entry.date)));
    row.append(head, dates);
    list.appendChild(row);
  });

  const many = earlier.length > EARLIER_VISITS;
  const text = document.createElement("span");
  const chevron = document.createElement("span");
  chevron.className = "visit-toggle-mark";
  chevron.setAttribute("aria-hidden", "true");
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "visit-toggle";
  toggle.setAttribute("aria-expanded", "false");

  const label = () => {
    if (!many) return "Show earlier visits";
    return body.dataset.collapsed === "true"
      ? "Show " + earlier.length + " earlier visits"
      : "Show fewer";
  };
  text.textContent = label();
  toggle.append(text, chevron);
  toggle.addEventListener("click", () => {
    const wasCollapsed = body.dataset.collapsed === "true";
    body.dataset.collapsed = String(!wasCollapsed);
    toggle.setAttribute("aria-expanded", String(wasCollapsed));
    text.textContent = label();
    // Leaflet placed the popup at its old size; after a resize it has to re-anchor and
    // auto-pan, or the top of the card is clipped by the map box.
    if (typeof map !== "undefined" && map && map._popup && map._popup.update) {
      requestAnimationFrame(() => map._popup.update());
    }
  });

  body.append(toggle, list);
  return body;
}

function visitNotes(group, className) {
  const noted = group.visits.filter(({ entry }) => noteText(entry));
  if (!noted.length) return null;
  const holder = document.createElement("div");
  noted.forEach(({ entry }) => {
    const block = document.createElement("div");
    block.className = className;
    const meta = document.createElement("div");
    meta.className = "visit-meta";
    meta.append(makeDateStamp(entry.date), makeStamp(entry));
    block.appendChild(meta);
    appendNote(block, entry, "visit-note");
    holder.appendChild(block);
  });
  return holder;
}

function visitTally(group) {
  const count = group.visits.length;
  const tally = document.createElement("div");
  tally.className = "visit-tally";
  tally.textContent = pad(count) + (count === 1 ? " visit" : " visits");
  return tally;
}

/* One visit needs no tally and no label: "001 visit" over "Visited Apr 2, 2026" says the same
   thing twice, and the zero-padded singular reads like a machine. A single visit is one line. */
function popupFor(group) {
  const box = document.createElement("div");
  box.className = "visit-card";
  const title = document.createElement("strong");
  title.lang = "th";
  title.textContent = group.shop;
  box.appendChild(title);
  if (group.visits.length > 1) box.appendChild(visitTally(group));
  const latest = latestVisit(group);
  if (latest) box.appendChild(latest);
  const history = visitHistory(group);
  if (history) box.appendChild(history);
  const noted = visitNotes(group, "visit-block");
  if (noted) box.appendChild(noted);
  const withMaps = group.visits.find(({ entry }) => entry.maps);
  if (withMaps) box.appendChild(makeMapsAction(withMaps.entry.maps));
  return box;
}

/* The Maps action leaves the record, so it sits below a rule with a pin of its own instead of
   reading as one more line of visit history. */
function makeMapsAction(link) {
  const wrap = document.createElement("div");
  wrap.className = "maps-action";
  const a = document.createElement("a");
  a.className = "ink-link maps-link";
  a.href = link;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("width", "14");
  icon.setAttribute("height", "14");
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.4" fill="currentColor"/>';
  const text = document.createElement("span");
  text.textContent = "Google Maps";
  a.append(icon, text);
  wrap.appendChild(a);
  return wrap;
}

function activateShop(id, trigger) {
  const group = visibleMapGroups().find((g) => g.key === id) || shopGroups().get(id);
  if (!group) return;
  const marker = markers.get(siteKeyOfGroup(id) || id);
  const pos = groupPosition(group);
  selectedShopKey = id;
  highlightShop(id);
  movePlaceFlag(id);

  if (pos && map) map.flyTo(pos, 16, { animate: !prefersReducedMotion() });
  if (!marker || !pos) {
    announce(group.shop + " has no map pin.");
    if (isPhone()) openSheet(group, trigger || null);
    return;
  }

  if (isPhone()) {
    openSheet(group, trigger || marker.getElement());
  } else {
    popupTrigger = trigger || marker.getElement();
    L.popup({ offset: [0, -34] })
      .setLatLng(marker.getLatLng())
      .setContent(popupFor(group))
      .openOn(map);
    const primary = document.querySelector(".leaflet-popup-content .ink-link");
    if (primary) primary.focus({ preventScroll: true });
  }
  announce(group.shop + ", " + group.visits.length + (group.visits.length === 1 ? " visit" : " visits") + " selected on the map.");
}

function renderShopList() {
  const list = visibleMapGroups();
  mapCount.textContent = pad(list.length);
  if (!list.length) {
    shopItemsBox.replaceChildren(emptyState(
      entries.length ? "No places for this dish." : "No places yet.",
      activeFilter !== filters[0] ? "Show all plates" : null,
      () => setFilter(filters[0])
    ));
  } else {
    shopItemsBox.replaceChildren(...list.map(makePlaceRow));
    if (selectedShopKey) movePlaceFlag(selectedShopKey);
  }
  updateMapMarkers();
}

/* Picks the densest group of places so the map opens where the diary actually is,
   instead of zooming out to fit a lone holiday entry. */
function clusterPoints(points, radius = 0.02) {
  if (!points.length) return [];
  let best = null;
  points.forEach((point) => {
    const near = points.filter((other) =>
      Math.abs(other[0] - point[0]) <= radius && Math.abs(other[1] - point[1]) <= radius);
    if (!best || near.length > best.length) best = near;
  });
  return best || [];
}

function fitMapTo(points, animate = true) {
  if (!map || !points.length) return;
  map.fitBounds(L.latLngBounds(points), {
    padding: [40, 40],
    maxZoom: 15,
    animate: animate && !prefersReducedMotion()
  });
}

/* Leaflet prints five lines of tile credit in the map corner, which is 16% of a phone canvas.
   It cannot be removed — Esri and OpenStreetMap are credited for the data — so it is shortened
   to a visible short form that opens into the full list. The short form is credit, not a
   control: it reads "© Esri, OSM" and never names only one party. */
function collapseAttribution() {
  const credit = document.querySelector(".leaflet-control-attribution");
  if (!credit || credit.dataset.split === "true") return;
  credit.dataset.split = "true";
  const full = credit.innerHTML.replace(/^\s*Tiles\s*/, "");
  credit.replaceChildren();
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "attribution-toggle";
  toggle.textContent = "© Esri, OSM";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Map credits: Esri and OpenStreetMap. Show all.");
  const detail = document.createElement("span");
  detail.className = "attribution-detail";
  detail.innerHTML = full;
  toggle.addEventListener("click", () => {
    const open = !credit.classList.contains("is-open");
    credit.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Hide" : "© Esri, OSM";
    toggle.setAttribute("aria-label", open
      ? "Hide the full map credits"
      : "Map credits: Esri and OpenStreetMap. Show all.");
  });
  credit.append(toggle, detail);
}

/* Rebuild the marker layer from the current clustering. Markers are recreated rather than
   moved because a cluster's icon, badge and label all change with its membership. */
function syncMarkers() {
  if (!map) return;
  const allowed = new Set(visibleMapGroups().map((group) => group.key));
  const groups = [];
  shopGroups().forEach((group) => {
    if (allowed.has(group.key)) groups.push(group);
  });
  const next = clusterSites(groups);
  const signature = clusterSignature(next);
  if (signature === markerSignature) return;
  markerSignature = signature;

  markers.forEach((marker) => {
    marker.off();
    map.removeLayer(marker);
  });
  markers = new Map();
  sites = new Map();
  next.forEach((site) => {
    sites.set(site.key, site);
    const label = siteLabel(site);
    const marker = L.marker(site.pos, { icon: siteIcon(site), title: label, keyboard: true });
    marker.on("add", () => {
      const node = marker.getElement();
      if (node) {
        node.setAttribute("aria-label", label);
        node.setAttribute("role", "button");
        node.classList.toggle("is-active", site.groups.includes(selectedShopKey));
      }
    });
    marker.on("click", () => openSite(site, marker.getElement()));
    marker.addTo(map);
    markers.set(site.key, marker);
  });
}

function updateMapMarkers() {
  if (!map) return;
  syncMarkers();
  // The densest-cluster choice runs on the places themselves, not on the markers: a merged
  // marker hides how many places it holds, and picking "the spot with the most markers" would
  // zoom to a lone holiday pin instead of the Bangkok cluster.
  const points = [];
  visibleMapGroups().forEach((group) => {
    const pos = groupPosition(group);
    if (pos) points.push(pos);
  });
  if (!points.length) return;
  const cluster = clusterPoints(points);
  fitMapTo(cluster.length ? cluster : points);
}

function ensureMap() {
  if (map) {
    requestAnimationFrame(() => map.invalidateSize());
    return;
  }
  if (typeof L === "undefined") {
    $("map-error").hidden = false;
    return;
  }
  map = L.map("map", { scrollWheelZoom: true, zoomControl: true, zoomSnap: 0.5 }).setView([13.7563, 100.5018], 12);
  const tiles = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    {
      attribution: "Tiles &copy; Esri &mdash; Esri, HERE, Garmin, USGS, Intermap, INCREMENT P, NRCan, Esri Japan, METI, Esri China (Hong Kong), Esri Korea, Esri (Thailand), NGCC, &copy; OpenStreetMap contributors, and the GIS User Community",
      maxZoom: 19
    }
  ).addTo(map);

  let tileFailures = 0;
  tiles.on("tileerror", () => {
    tileFailures += 1;
    if (tileFailures === 1) {
      $("map-error").hidden = false;
      announce("The map tiles could not load.");
    }
  });

  map.on("zoomend", () => {
    markerSignature = null;
    syncMarkers();
    highlightShop(selectedShopKey);
    if (selectedShopKey) movePlaceFlag(selectedShopKey);
  });

  map.on("popupclose", () => {
    if (popupTrigger && document.contains(popupTrigger)) popupTrigger.focus({ preventScroll: true });
    popupTrigger = null;
  });
  map.on("click", closeSheet);

  updateMapMarkers();
  collapseAttribution();
  requestAnimationFrame(() => map.invalidateSize());

  let missing = 0;
  shopGroups().forEach((group) => { if (!groupPosition(group)) missing += 1; });
  if (missing) announce("Some places have no map pin.");
}

/* keyboard activation for leaflet pins */
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (lightbox.dataset.open === "true") { closeLightbox(); return; }
    closeSheet();
    if (map) map.closePopup();
    if (archiveReturn && !diaryPanel.hidden) { returnToArchive(); return; }
    return;
  }
  const el = event.target;
  if (!el || !el.classList || !el.classList.contains("leaflet-marker-icon")) return;
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    el.click();
  }
});

/* ---------- Phone sheet ---------- */

const sheetClose = $("sheet-close");
const sheetGrip = $("sheet-grip");

function openSheet(group, trigger) {
  if (!group) return;
  const latest = group.visits[0].entry;
  const count = group.visits.length;
  sheetTrigger = trigger || null;
  const sheetTag = $("sheet-tag");
  sheetTag.replaceChildren();
  typesOf(latest).forEach((type) => {
    const stamp = document.createElement("span");
    stamp.className = "dish-stamp";
    stamp.textContent = dishLabel(type);
    sheetTag.appendChild(stamp);
  });
  const sheetShop = $("sheet-shop");
  sheetShop.lang = "th";
  sheetShop.textContent = group.shop;
  // One visit needs no tally, and its date is the whole subtitle: "023 visits" is information,
  // "001 visit" is the same fact the date below already states.
  const single = count === 1;
  $("sheet-date").textContent = single ? formatDate(latest.date) : pad(count) + " visits";
  const noteBox = $("sheet-note");
  const parts = [];
  if (!single) {
    const latestBlock = latestVisit(group);
    if (latestBlock) parts.push(latestBlock);
  }
  const history = visitHistory(group);
  if (history) parts.push(history);
  const noted = visitNotes(group, "sheet-visit");
  if (noted) parts.push(noted);
  noteBox.replaceChildren(...parts);
  const withMaps = group.visits.find(({ entry }) => entry.maps);
  const link = $("sheet-link");
  if (withMaps) { link.href = withMaps.entry.maps; link.hidden = false; }
  else link.hidden = true;
  sheet.dataset.open = "true";
  sheet.dataset.collapsed = "false";
  sheetGrip.setAttribute("aria-label", "Collapse details");
  sheetGrip.setAttribute("aria-expanded", "true");
  sheet.setAttribute("aria-hidden", "false");
  $("sheet-scrim").hidden = false;
  document.body.classList.add("sheet-open");
  requestAnimationFrame(() => sheetClose.focus({ preventScroll: true }));
  announce(group.shop + ", " + count + (count === 1 ? " visit" : " visits") + " opened.");
}

function closeSheet() {
  if (sheet.dataset.open !== "true") return;
  sheet.dataset.open = "false";
  sheet.setAttribute("aria-hidden", "true");
  $("sheet-scrim").hidden = true;
  document.body.classList.remove("sheet-open");
  if (sheetTrigger && document.contains(sheetTrigger)) sheetTrigger.focus({ preventScroll: true });
  sheetTrigger = null;
}

/* Keep Tab inside the sheet while it is open. */
function trapSheetFocus(event) {
  if (event.key !== "Tab" || sheet.dataset.open !== "true") return;
  const stops = [...sheet.querySelectorAll("button, a[href], [tabindex]:not([tabindex='-1'])")]
    .filter((el) => !el.hidden && el.offsetParent !== null);
  if (!stops.length) return;
  const first = stops[0];
  const last = stops[stops.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function toggleSheet() {
  const collapsed = sheet.dataset.collapsed === "true";
  sheet.dataset.collapsed = String(!collapsed);
  sheetGrip.setAttribute("aria-label", collapsed ? "Collapse details" : "Expand details");
  sheetGrip.setAttribute("aria-expanded", String(collapsed));
}

sheetClose.addEventListener("click", closeSheet);
sheetGrip.addEventListener("click", toggleSheet);
sheet.addEventListener("keydown", trapSheetFocus);
$("sheet-scrim").addEventListener("click", closeSheet);
$("filter-clear").addEventListener("click", () => setFilter(filters[0]));

/* ---------- Filters and routing ---------- */

/* Which glyph is which dish. The rows carry no count: a zero-padded number beside a dish name
   read as a plate number ("Roti 001"), which is not what it is. The counts already appear once,
   as tabular figures in the filter. Each row shows the marker itself, not a bare glyph, so a
   filled circle cannot be mistaken for a bullet. */
function dishKeyRows() {
  const kinds = recordTypes.filter((type) =>
    entries.some((entry) => typesOf(entry).includes(type)));
  return kinds.map((type) => {
    const row = document.createElement("span");
    row.className = "key-row";
    row.innerHTML = pinChipSvg(type, 15);
    const name = document.createElement("span");
    name.className = "key-name";
    name.textContent = dishLabel(type);
    row.appendChild(name);
    return row;
  });
}

function renderMapKey() {
  const box = $("map-key");
  if (!box) return;
  box.replaceChildren(...dishKeyRows());
}

/* ---------- Dish filter ---------- */

/* A native <select> would have been the cheap control, but its OS-drawn popup belongs to no
   part of this page. This is the same list built from paper: a trigger written like the other
   ink links, and a slip of rows carrying the dish glyph and its plate count. */
const filterTrigger = $("filters");
const filterMenu = $("filter-menu");
const filterCurrent = $("filter-current");
const filterRow = document.querySelector(".filter-row");

function filterCounts() {
  const counts = { All: entries.length };
  recordTypes.forEach((type) => {
    counts[type] = entries.filter((entry) => typesOf(entry).includes(type)).length;
  });
  return counts;
}

/** Only dishes that actually have plates get a row, plus the All reset. */
function availableFilters() {
  const counts = filterCounts();
  return filters.filter((label) => label === filters[0] || counts[label] > 0);
}

function filterTriggerContent(label, counts) {
  filterCurrent.replaceChildren();
  if (label !== filters[0]) {
    const glyph = document.createElement("span");
    glyph.className = "filter-glyph";
    glyph.innerHTML = glyphSvg(label, "currentColor", 13);
    filterCurrent.appendChild(glyph);
  }
  const name = document.createElement("span");
  // The label already says Plates, so the value never repeats the word: "Plates / All 036".
  name.textContent = label === filters[0] ? "All" : dishLabel(label);
  const count = document.createElement("span");
  count.className = "filter-count";
  count.textContent = pad(counts[label]);
  filterCurrent.append(name, count);
}

function makeFilterRow(label, counts) {
  const row = document.createElement("button");
  row.type = "button";
  row.className = "filter-option";
  row.setAttribute("role", "option");
  row.dataset.value = label;
  row.setAttribute("aria-selected", String(label === activeFilter));
  if (label === activeFilter) row.classList.add("is-active");
  if (label !== filters[0]) {
    const glyph = document.createElement("span");
    glyph.className = "filter-glyph";
    glyph.innerHTML = glyphSvg(label, "currentColor", 13);
    row.appendChild(glyph);
  }
  const name = document.createElement("span");
  name.className = "filter-option-name";
  name.textContent = label === filters[0] ? "All plates" : dishLabel(label);
  const count = document.createElement("span");
  count.className = "filter-option-count";
  count.textContent = pad(counts[label]);
  row.append(name, count);
  row.addEventListener("click", () => {
    closeFilterMenu(true);
    setFilter(label);
  });
  return row;
}

function updateFilters() {
  const counts = filterCounts();
  if (!counts[activeFilter] && activeFilter !== filters[0]) activeFilter = filters[0];
  filterTriggerContent(activeFilter, counts);
  filterMenu.replaceChildren(...availableFilters().map((label) => makeFilterRow(label, counts)));
}

function filterOptions() {
  return [...filterMenu.querySelectorAll(".filter-option")];
}

function openFilterMenu(focusLast = false) {
  if (!filterMenu.hidden) return;
  filterMenu.hidden = false;
  filterTrigger.setAttribute("aria-expanded", "true");
  filterRow.classList.add("is-open");
  const options = filterOptions();
  const active = options.findIndex((row) => row.dataset.value === activeFilter);
  const target = options[focusLast ? options.length - 1 : Math.max(active, 0)];
  if (target) target.focus({ preventScroll: true });
}

function closeFilterMenu(restoreFocus = false) {
  if (filterMenu.hidden) return;
  filterMenu.hidden = true;
  filterTrigger.setAttribute("aria-expanded", "false");
  filterRow.classList.remove("is-open");
  if (restoreFocus) filterTrigger.focus({ preventScroll: true });
}

filterTrigger.addEventListener("click", () => {
  if (filterMenu.hidden) openFilterMenu();
  else closeFilterMenu(true);
});

filterTrigger.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    openFilterMenu(event.key === "ArrowUp");
  }
});

filterMenu.addEventListener("keydown", (event) => {
  const options = filterOptions();
  const current = options.indexOf(document.activeElement);
  if (event.key === "Escape") {
    event.preventDefault();
    closeFilterMenu(true);
    return;
  }
  if (event.key === "Tab") {
    closeFilterMenu();
    return;
  }
  const move = (to) => {
    event.preventDefault();
    const next = options[(to + options.length) % options.length];
    if (next) next.focus();
  };
  if (event.key === "ArrowDown") move(current + 1);
  else if (event.key === "ArrowUp") move(current - 1);
  else if (event.key === "Home") move(0);
  else if (event.key === "End") move(options.length - 1);
});

document.addEventListener("pointerdown", (event) => {
  if (filterMenu.hidden) return;
  if (filterRow.contains(event.target)) return;
  closeFilterMenu();
});

function setFilter(label, rerender = true) {
  activeFilter = label;
  updateFilters();
  if (!rerender) return;
  const view = parseRoute().view;
  if (view === "archive") renderArchive();
  else renderDiary();
  renderShopList();
  syncFilterState(view);
  const shown = visibleEntries().length;
  announce(label === filters[0]
    ? "Showing all entries. " + (shown === 1 ? "1 entry." : shown + " entries.")
    : "Showing " + dishLabel(label) + ". " + (shown === 1 ? "1 entry." : shown + " entries."));
}

const tabButtons = [["diary", "Diary"], ["archive", "Archive"], ["map", "Map"]].map(([name, label]) => {
  const b = document.createElement("button");
  b.className = "tab";
  b.type = "button";
  b.textContent = label;
  b.dataset.tab = name;
  b.addEventListener("click", () => {
    if (location.hash === "#/" + name) renderRoute();
    else location.hash = "#/" + name;
  });
  return b;
});

/* Returns { view: null } for a hash that is not a route: the skip link sets #main, and
   treating that as "diary" would silently drag a keyboard user off the Map. */
function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, "");
  if (!raw) return { view: "diary" };
  const plate = raw.match(/^e\/(.+)$/);
  if (plate) return { view: "entry", id: decodeURIComponent(plate[1]) };
  if (raw === "map") return { view: "map" };
  if (raw === "archive") return { view: "archive" };
  if (raw === "diary") return { view: "diary" };
  return { view: null };
}

/* The dish filter belongs to the Map, so it lives in the map panel at every size:
   the masthead keeps one height across all three views. */
function syncFilterPlacement() {
  const row = document.querySelector(".filter-row");
  const slot = $("map-filters");
  if (!row || !slot) return;
  if (row.parentElement !== slot) slot.appendChild(row);
  slot.hidden = false;
}

function syncLayout() {
  const masthead = document.querySelector(".masthead");
  const content = document.querySelector(".content");
  if (masthead && content) {
    const top = parseFloat(getComputedStyle(content).paddingTop) || 0;
    // Everything stacked above the ledger has to be counted, or the map runs past the fold:
    // the masthead, the dish filter row (which lives inside the map panel), and the gutter.
    const row = document.querySelector('.filter-row');
    const rowH = row && row.offsetParent !== null ? row.offsetHeight : 0;
    const offset = Math.round(masthead.offsetHeight + rowH + top + 24);
    document.documentElement.style.setProperty("--map-offset", offset + "px");
  }
  syncFilterPlacement();
  listToggle.disabled = !isPhone();
  listToggle.setAttribute("aria-expanded", String(
    isPhone() ? ledgerList.dataset.expanded === "true" : true
  ));
}

const filterState = $("filter-state");
const filterStateText = $("filter-state-text");

/* The dish filter lives on the Map, but it keeps narrowing Diary and Archive.
   Outside Map, say so and offer a way out instead of filtering silently. */
function syncFilterState(view) {
  const active = activeFilter !== filters[0];
  const show = active && view !== "map";
  filterState.hidden = !show;
  if (!show) return;
  const shown = visibleEntries().length;
  filterStateText.textContent = dishLabel(activeFilter) + " · " + shown + " of " + entries.length
    + (entries.length === 1 ? " plate" : " plates");
}

function renderRoute() {
  const route = parseRoute();
  // A hash that is not a route (#main from the skip link) must leave the view alone.
  if (!route.view) return;
  closeSheet();
  if (map) map.closePopup();
  syncLayout();
  updateFilters();
  const panel = route.view === "entry" ? "diary" : route.view;
  closeFilterMenu();
  filterRow.hidden = panel !== "map";
  tabButtons.forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.tab === panel));
  });
  diaryPanel.hidden = panel !== "diary";
  archivePanel.hidden = panel !== "archive";
  mapPanel.hidden = panel !== "map";
  if (panel !== "diary") document.body.classList.remove("diary-few");
  archiveBack.hidden = panel !== "diary" || !archiveReturn;
  syncFilterState(panel);

  if (route.view === "map") {
    renderShopList();
    renderMapKey();
    ensureMap();
    announce("Map view. " + (entries.length === 1 ? "1 entry." : entries.length + " entries."));
  } else if (route.view === "archive") {
    if (!selectedPlateId) {
      const first = diaryList()[0];
      if (first) selectedPlateId = entryId(first.entry, first.index);
    }
    renderArchive();
    announce("Archive view. " + (entries.length === 1 ? "1 plate." : entries.length + " plates."));
  } else {
    // #/e/<id> is a plate with its own address: it renders the Diary at that plate, so a
    // shared link lands on the meal it names instead of the newest one.
    if (route.view === "entry" && diaryList().some((x) => entryId(x.entry, x.index) === route.id)) {
      selectedPlateId = route.id;
      setLast(route.id);
    }
    renderDiary();
    if (route.view === "entry") {
      const item = diaryList().find((x) => entryId(x.entry, x.index) === selectedPlateId);
      announce(item
        ? "Plate " + plateNumber(item.entry) + ", " + (item.entry.shop || "untitled") + "."
        : "Plate not found.");
    } else {
      announce("Diary view. " + (entries.length === 1 ? "1 entry." : entries.length + " entries."));
    }
  }
  window.scrollTo(0, archiveReturn && route.view === "archive" ? archiveReturn.scrollY : 0);
}

listToggle.addEventListener("click", () => {
  const open = ledgerList.dataset.expanded !== "true";
  ledgerList.dataset.expanded = String(open);
  listToggle.setAttribute("aria-expanded", String(open));
});

window.addEventListener("hashchange", renderRoute);
window.addEventListener("popstate", renderRoute);
archiveBack.addEventListener("click", returnToArchive);
let resizeWasPhone = () => window.innerWidth <= 600;
window.addEventListener("resize", () => {
  if (isPhone() !== resizeWasPhone()) { closeSheet(); if (map) map.closePopup(); }
  syncLayout();
  if (map) requestAnimationFrame(() => map.invalidateSize());
});

/* ---------- boot ---------- */

tabsBox.append(...tabButtons);
ledgerList.dataset.expanded = isPhone() ? "false" : "true";
updateFilters();
if (!location.hash) history.replaceState(null, "", "#/diary");
renderRoute();
