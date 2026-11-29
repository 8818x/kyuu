# Kyuu 九

A public photo diary and map of one person's meals in Thailand. Every entry records a shop, the date, the dish, one photograph and the shop's Google Maps link, and appears both as a plate in the diary and as a pin on the map.

Static site — plain HTML, CSS and vanilla JavaScript, no build step, no framework, no server, no database. Hosted on GitHub Pages at [8818x.github.io/kyuu](https://8818x.github.io/kyuu/).

The site is named for the mark 九 (nine), read "Kyuu". The design world is Scrapbook: a sepia page where every plate is a print taped down and every caption is hand-set. The reasoning lives in [DESIGN.md](DESIGN.md); the vocabulary in [GLOSSARY.md](GLOSSARY.md); the decisions in [docs/adr/](docs/adr/README.md).

**36 plates · 7 shops · 5 dishes**, one writer, read-only for every visitor.

## Quick start

```bash
python -m http.server 8099
```

Open <http://127.0.0.1:8099>. There is nothing to install and nothing to compile. Any static file server works; the map and the photographs need HTTP rather than `file://`.

## The three views

| View | Address | What it is |
|---|---|---|
| **Diary** | `#/diary` | The default. One plate at a time: a taped print and an index card, with the next plate offered at the foot of the card. |
| **Archive** | `#/archive` | Every plate as a pinboard of taped prints, revealed in batches. |
| **Map** | `#/map` | One pin per place, a dish key, the places list, and a popup (desktop) or bottom sheet (phones) listing every visit with its date. |
| **One plate** | `#/e/<id>` | A plate with its own address, so a meal can be sent to someone. Renders the Diary at that plate. |

The dish filter narrows all three views at once. Its label is **Plates**, because that is what it counts.

## Add a plate

Put the photo anywhere, then run one command from the project root:

```bash
python scripts/add_entry.py <image> "<shop>" <type> <maps> [--label "A la carte"] [--note "..."] [--date YYYY-MM-DD]
```

```bash
python scripts/add_entry.py images/IMG_20260501_120000.jpg "ร้านตัวอย่าง" Roti "13.75,100.50" --note "อร่อย"
```

- `<image>` is copied into `images/` if needed. The JPG original stays on disk for the owner's archive but is git-ignored, so it is never pushed and never served.
- Date comes from the photo's EXIF (or its `IMG_YYYYMMDD_…` name); `--date` overrides.
- EXIF is stripped and six AVIF derivatives are written per plate: `*-display` at 600, 1200 and 1800 px wide (3:2) and `*-thumb` at 240, 480 and 928 px. `app.js` puts all three widths of each on a `srcset`, so a phone downloads the 600 display and a wide desktop the 1800 one.
- `<type>` is any key (`PadThaiHoiTod`, `Roti`, `ALaCarte`, `KhaoKhaMu`, `Noodles`, or a new one). A new key registers itself in `app.js`; pass `--label` for its display name.
- `<maps>` accepts `lat,lng` or a full Google Maps URL containing `@lat,lng`. A shortened `maps.app.goo.gl` link parses to no coordinates and yields a place with no pin.
- `--dry-run` prints the entry without writing anything.

Then publish:

```bash
git add -A
git commit -m "update diary"
git push
```

GitHub Pages republishes in about a minute. Bump the `?v=` query on `styles.css`, `app.js` and `data/entries.js` in `index.html` when those change, or returning visitors keep the old files.

## Commands

| Command | What it does |
|---|---|
| `python -m http.server 8099` | Serve the site locally |
| `python scripts/add_entry.py …` | Add one plate: derivatives, entry block, cache version |
| `python scripts/add_entry.py … --dry-run` | Preview an entry without writing |
| `python scripts/serve_editor.py` | Local-only editing helper. Not deployed; see the file's own docstring |

## Layout of the repository

```
index.html          the page shell, and the CSP
styles.css          the whole visual system, hand-authored plain CSS
app.js              rendering, routing, map, interactions
data/entries.js     the entry list — normally written by scripts/add_entry.py
images/             the published plates: AVIF only, six widths per plate
fonts/              self-hosted Sriracha and Anuphan, Latin and Thai subsets each
vendor/leaflet/     Leaflet 1.9.4, vendored so the page loads no third-party script
scripts/            authoring tools; never served by the page at runtime
docs/adr/           architecture decision records
DESIGN.md           the design system and its reasoning
PRODUCT.md          what the product is and who it is for
GLOSSARY.md         the words the project uses, and the ones it avoids
AGENTS.md           conventions for coding agents working here
```

## How images are delivered

Every photograph is AVIF at three widths per kind — display 600/1200/1800, thumb 240/480/928 — and every `<img>` carries a `srcset` plus a `sizes` measured from the real layout rather than guessed. The browser downloads the one file its own viewport and pixel density call for.

Measured effect of that change, in bytes actually transferred per view:

| View | Before | After |
|---|---|---|
| Diary, 390 px wide | 132 KB | 22 KB |
| Diary, 1440 px wide | 132 KB | 58 KB |
| Archive, 390 px wide | 805 KB | 131 KB |
| Map, 390 px wide | 176 KB | 33 KB |

The full-size lightbox deliberately ignores `srcset` and always fetches the 1800 file, because it is shown full-screen. See [ADR-0001](docs/adr/0001-avif-only-three-widths.md) for why WebP was dropped and what that costs in browser support.

## Security

- **No third-party runtime script.** Leaflet is vendored in `vendor/leaflet/`, so no CDN can inject code into the page.
- **Content-Security-Policy** in a `<meta>` tag: `default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`, images limited to the site itself, `data:` and the Esri tile host.
- No server, no forms, no inputs, no cookies, no accounts. Shop names and notes are always written with `textContent`, never as markup, so a name typed into the data file cannot become script.

Two limits are real and worth knowing: `frame-ancestors` cannot be set from a `<meta>` tag, so clickjacking protection needs an HTTP header that GitHub Pages will not send; and the policy is served as a `<meta>` tag rather than a header because Pages allows no custom headers at all. See [ADR-0003](docs/adr/0003-vendored-leaflet-and-csp.md).

## Basemap

Esri World Street Map keyless raster tiles, credited in the map corner as `© Esri, OSM` with the full attribution one click away. The URL, the credit and the tile-error message live in `app.js`. If the provider starts requiring a key, swap the URL and confirm a real tile loads — a dead basemap shows a visible warning line.

## Keyboard and motion

Pins respond to <kbd>Enter</kbd> and <kbd>Space</kbd>; the filter opens on <kbd>↓</kbd> and closes on <kbd>Esc</kbd>; the sheet and the lightbox trap focus and return it to what opened them; every control has a visible teal focus ring. `prefers-reduced-motion: reduce` drops every transition and the sheets' tilt.

## Contributing

One person writes the entries. Anything that changes the data model, the delivery of images, or the visual world should be recorded as an ADR in [`docs/adr/`](docs/adr/README.md) — the file explains when a decision is worth one and what shape it takes. Terms in code, copy and documents should come from [`GLOSSARY.md`](GLOSSARY.md).

## What this site will not do

No ratings, no prices, no user submissions, no comments, no accounts, no analytics. If the owner did not eat there, it does not appear. See [PRODUCT.md](PRODUCT.md).
