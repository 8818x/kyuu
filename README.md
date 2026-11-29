# Kyuu

A personal photo diary of meals out. The mark is 九 (nine), read "Kyuu". Built as a static site — HTML, CSS, vanilla JavaScript, Leaflet, GitHub Pages. No build step, no packages.

The design is Scrapbook: a sepia page where every plate is a print taped down and every caption is hand-set. The whole visual system is styles.css; the reasoning is in DESIGN.md.

## Add a plate

Put the photo anywhere, then run one command from the project root:

```
python scripts/add_entry.py <image> "<shop>" <type> <maps> [--label "A la carte"] [--note "..."] [--date YYYY-MM-DD]
```

Example:

```
python scripts/add_entry.py images/IMG_20260501_120000.jpg "ร้านตัวอย่าง" Roti "13.75,100.50" --note "อร่อย"
```

- `<image>` is copied into `images/` if needed. The JPG original stays on disk for the owner's archive but is ignored by git, so it is never pushed and never served by Pages.
- Date is read from the photo's EXIF (or its `IMG_YYYYMMDD_…` name); use `--date` to override.
- EXIF is stripped from the stored original, and six AVIF derivatives are generated per plate: a 3:2 `*-display` at 600, 1200 and 1800 px wide and a `*-thumb` at 240, 480 and 880 px. `app.js` puts all three widths of each on a `srcset`, so a phone downloads the 600 display and a desktop the 1800 one.
- `<type>` can be any key (`PadThaiHoiTod`, `Roti`, `ALaCarte`, `KhaoKhaMu`, or a new one). A new key is registered in `app.js` automatically; pass `--label` for its display name.
- `<maps>` accepts either `lat,lng` or a full Google Maps URL containing `@lat,lng`.
- Add `--dry-run` to preview without writing.

Then publish:

```
git add -A
git commit -m "update diary"
git push
```

GitHub Pages updates in about a minute.

## Files

- `index.html` — the page shell
- `styles.css` — the whole visual system, hand-authored plain CSS
- `app.js` — rendering, routing, map, and interactions
- `data/entries.js` — the entry list (normally written by `scripts/add_entry.py`)
- `scripts/add_entry.py` — one-command helper: date, metadata, the six AVIF derivatives (display 600/1200/1800, thumb 240/480/880), entry, cache version
- fonts/ - self-hosted Sriracha and Anuphan, each with Latin and Thai subsets
- `images/` — the published plates. Only the AVIF derivatives are tracked; `images/*.jpg` originals stay local and are git-ignored.

## Look and behaviour

Scrapbook: a sepia ground, taped cream sheets, dark ink and one teal rule. Sheets tilt a degree or so; text never does. Diary is the front door, with a ledger strip that gains jump controls as the archive grows. Dish filters with zero entries hide themselves. Dish labels are Thai transliterations (Pad Thai / Hoi Tod, Roti, A la carte, Khao Kha Mu); the stored `type` keys are English identifiers. ผัดไทย and หอยทอด share one combined type. Photo markers read PLATE. Entries are read in place — nothing links into a separate detail page. The map groups visits by shop: one pin per restaurant, and the popup or phone sheet lists every visit with its date, dish and note. Map has a searchable list on desktop and a collapsible sheet on phones.

Keyboard works throughout: pins respond to Enter and Space, the sheet closes with Escape and returns focus, and all controls show a red focus ring. Reduced-motion is respected.

## Basemap

Esri World Street Map keyless raster tiles. Attribution is required in the map: "Tiles © Esri — Esri, HERE, Garmin, © OpenStreetMap contributors, and the GIS User Community". The URL and attribution live in `app.js`. If the provider starts requiring an API key, swap both and confirm a real tile loads — a dead basemap shows a visible warning line.
