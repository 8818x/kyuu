# Glossary

The words Kyuu actually uses, taken from `PRODUCT.md`, `DESIGN.md`, `data/entries.js`, `app.js` and `styles.css`. Use these terms. The "Avoid" line under each group lists the synonyms that make a page read as if it were borrowed from somewhere else.

Interface language is English. Dish labels are Thai transliterations. Where the prose and the code disagree, see [Known mismatches](#known-mismatches).

Code is cited by function or constant name in `app.js` — that file changes often, so a line number would be stale before it was useful. Line numbers are given only for `styles.css`, `index.html` and `data/entries.js`, which are cited rarely and change rarely.

## The record

| Term | Means | Where |
|---|---|---|
| **entry** | One meal the owner recorded: a shop, a date, a dish type, a photo, a Google Maps link, an optional note. The unit of the data file. | `window.DIARY_ENTRIES` (`data/entries.js:18`); the object shape is documented in the comment at `data/entries.js:1–16` |
| **plate** | The same record seen as something to look at — one photograph and its caption. It is the site's noun of address (`PLATE 036`); one entry is one plate. | `plateNumber()`, the `"PLATE "` labels in `makeFeatured()` and `openLightbox()`, and the `PLATE` / `PLATES` counter in `renderArchive()` |
| **plate number** | The zero-padded three-digit position of a plate in date order across all entries, not its index in the file. Stable for a given set of entries; it changes when an older meal is added. | `plateNumber()`, which sorts by date then file order and pads via `pad()` |
| **visit** | One entry seen as an occasion at a shop. A shop has one or more visits; the popup and the sheet list them. | `shopGroups()` builds `{key, shop, visits}`; consumed by `latestVisit()`, `visitHistory()` and `openSheet()` |
| **shop** | The recorded name of the place, as the owner typed it (usually Thai). Grouping trims and lowercases it, so two spellings are two shops. | the `shop` field; `shopKey()` (`trim().toLowerCase()`); `"Untitled"` fallback in `shopGroups()` and `makeFeatured()` |
| **place** | One shop with all its visits, as a row in the map's list — what the count beside "Places" counts. | `shopGroups()`, `makePlaceRow()`, `renderShopList()`; `.place-row` `styles.css:245` |
| **site** | One place, or several places, after clustering into a single marker. A site exists only at the current zoom. | `sites`, `clusterSites()`, `siteIcon()`, `sitePopup()` |
| **marker** / **pin** | The teal map pin a site draws: one 28×38 silhouette with the dish glyph inside and a white outline. "Marker" is the Leaflet object; "pin" is what the design system calls the same thing. | `pinSvg()`, `siteIcon()`; `.map-pin` `styles.css:260` |
| **cluster** | Two or more sites whose markers would land within 34 screen pixels of each other. One marker stands for them, wearing a numbered badge; it re-clusters on `zoomend`. Not to be confused with the map's opening fit, `clusterPoints()`, which picks the densest group of places to show first. | `CLUSTER_PX`, `clusterSites()`, `clusterSignature()`; the opening fit is `clusterPoints()` |
| **dish type** | One of the five kinds of meal recorded. An entry may carry more than one, stored as an array. | `typesOf()` (array-tolerant); the `type` field |
| **dish key** | The English identifier stored in the data file: `PadThaiHoiTod`, `Roti`, `ALaCarte`, `KhaoKhaMu`, `Noodles`. Never shown to a visitor. | `data/entries.js:3–4` comment; `dishNames`; `filters` |
| **dish label** | The romanised Thai name rendered for a visitor, produced from the key by one lookup. This is why `KhaoKhaMu` and "Khao Kha Mu" differ: the file stores an identifier, the page prints a label. A key with no label falls back to printing itself. | `dishNames`, `dishLabel()`; registered by `register_type()` in `scripts/add_entry.py` |
| **dish mark** / **glyph** | The 28×28 SVG shape that carries a dish: filled disc, ring, square, triangle, cross. Shape, not hue — the system allows one accent. | `DISH_MARKS`, `dishMark()`, `glyphSvg()` |

**Avoid:** "restaurant" (the code and the copy say shop); "meal" as a noun for the record (say plate or entry); "dish" on its own for what the filter counts (say plate).

## The three views

| Term | Means | Where |
|---|---|---|
| **Diary** | The default view: one plate at a time — a print and its index card — with the next plate offered at the foot of the card. | `#diary-panel` `index.html:51`; `renderDiary()` |
| **Archive** | Every plate as a pinboard of taped prints, revealed in batches of 40. | `#archive-panel` `index.html:59`; `renderArchive()`, `archiveBatchSize()` |
| **Map** | The shop map: the canvas, the places list, the dish key, and the popup or sheet. | `#map-panel` `index.html:68`; `ensureMap()` |
| **ledger** | The Map's paper sheet — canvas and places list mounted as one tilted sheet. Design vocabulary, not visitor copy. | `.map-ledger` `styles.css:228`; `index.html:71` |
| **route** / **hash route** | The address a view lives at: `#/diary`, `#/archive`, `#/map`, and `#/e/<id>` for one plate. There are no separate documents. | `parseRoute()`, `renderRoute()`, `goRoute()`; the hash is written by `selectPlate()` |
| **plate address** | `#/e/<id>` — the link that lands a visitor on one named meal. The `<id>` is a slug of date + shop, disambiguated when two entries would collide. | `entryId()`, `entrySlug()` |
| **last plate** | The plate the visitor last looked at, kept in `localStorage` so a return visit opens where they stopped. | `LAST_KEY`, `getLast()`, `setLast()` |
| **filter** | The drawn control that narrows every view to one dish. Its label is **Plates**; it lists only dishes that have plates. | `.filter-row` `index.html:32`, `#filter-menu` `index.html:39`; `openFilterMenu()`, `setFilter()`; `.filter-menu` `styles.css:103` |
| **filter state** | The slip that appears outside the Map when a filter is active: what is hidden, and the clear. | `#filter-state` `index.html:42`; `syncFilterState()` |

**Avoid:** "page" for a view (the views are not documents); "tab" for a route (tabs are the control, routes are the address).

## The paper

| Term | Means | Where |
|---|---|---|
| **print mount** | The cream sheet a photograph is mounted on, with a 54 px chin and a strip of tape at the top centre, rotated −1.2°. | `makeFeatured()` sets `media.className = "plate"`; `.plate` `styles.css:140`; colour token `--pin` `styles.css:26` |
| **index card** | The sheet beside the print holding the shop name, plate number, dish, date, note, the map action and the next-plate slip. Rotated +1.4°. | `makeFeatured()` sets `plate-side`; `.plate-side` `styles.css:152` |
| **next plate** | The taped thumbnail at the foot of the index card, linking to the following plate in the current filter's order. | `makeNextPlate()`; `.next-plate` `styles.css:167` |
| **archive tile** | One print on the pinboard: a mat with a fixed 3:2 box, then a caption and the shop. | `makeArchiveTile()`; `.archive-tile` `styles.css:195`, `.archive-mat` `styles.css:203` |
| **popup** | The Leaflet popup on a marker: shop, latest visit, earlier visits grouped by year, and the Maps action. | `popupFor()`; the `visit-card` class it sets |
| **sheet** | The phone replacement for the popup: a cream panel over a scrim, `aria-modal`, focus trapped, Escape or the scrim closes it. | `#sheet` `index.html:89`; `openSheet()`, `closeSheet()`, `trapSheetFocus()` |
| **lightbox** | The photograph opened full size over the page, always at the largest published width. | `openLightbox()`, `closeLightbox()`; `#lightbox` `index.html:109` |
| **stamp** | A dish or date rendered as a label with a dashed teal underline, not a chip or a badge. | `makeStamp()`, `makeDateStamp()`; `.dish-stamp` `styles.css:129` |
| **tape** | The translucent tan strip that attaches a sheet. A material, not an effect: it only sits at the top edge of something that reads as paper. | `--tape`, `--tape-strong`, `--tape-edge` `styles.css:23–25`; painted by `.plate::after` `styles.css:141`, `.plate-side::before` `styles.css:153`, `.archive-tile::before` `styles.css:196` |
| **tape flag** | The small tape marker on the places-list row for the shop currently selected on the map. | `movePlaceFlag()`; the `tape-flag` element it appends |
| **binding rail** | The fixed strip on the left (66 px, 44 on phones, 38 under 380 px) holding the 九 mark and the page number. Decorative: `aria-hidden`. | `.binding` `index.html:15`, `styles.css:70`; width token `--rail` `styles.css:28` |
| **folio** | The vertical `PAGE` label and number in the binding rail. Fixed at `001` in the markup; nothing in `app.js` writes to it. | `index.html:22–23`; `.binding-folio` `styles.css:74` |
| **marks** | In the code, the dish-shape set (`DISH_MARKS`). In the stylesheet, `.marks` is a leftover rule no element uses. | `DISH_MARKS`; dead rule `styles.css:132` |
| **key** | The legend in the Map's places list: one row per dish, each drawing the marker itself so a filled disc cannot read as a bullet. The rows carry no numbers. | `dishKeyRows()`, `renderMapKey()`; `.map-key` `styles.css:269`, `.key-row` `styles.css:270` |
| **plate-flight** | The View Transitions name shared by the archive tile and the diary print, so one morphs into the other. | `FLIGHT`, used in `openPlateFromArchive()` and `returnToArchive()` |
| **photo well** | The neutral field behind a photograph that has not loaded — no layout jump, no white flash. | `--photo-well` `styles.css:21` |

## Photographs

| Term | Means | Where |
|---|---|---|
| **kind** | Which of the two jobs a derivative does: `display` (diary print, lightbox) or `thumb` (archive tile, next-plate slip, place row). | `PHOTO_WIDTHS`; `photoSet()` returns the `kind` |
| **width** | Which published size of a kind is fetched: display 600 / 1200 / 1800 px, thumb 240 / 480 / 928 px. There is no separate "slot" concept in this code — a photo is chosen by kind and width. | `PHOTO_WIDTHS`; `DISPLAY_WIDTHS` / `THUMB_WIDTHS` in `scripts/add_entry.py` |
| **derivative** | A file the author-time script cuts from a photo: the centred 3:2 window, scaled, encoded AVIF. Six per photo. | `derivatives()` and `make_derivative()` in `scripts/add_entry.py` (ffmpeg `libsvtav1`) |
| **srcset / sizes** | The two attributes that let the browser pick one derivative for the drawn box and its pixel density. `sizes` is measured from the real layout, not guessed. | `photoNode()`, `photoSrcset()`, `HERO_SIZES`, `TILE_SIZES` |
| **warm** | Fetching the display image at the width this screen will need, on hover or focus of an archive tile, so opening the plate needs no new request. | `preloadDisplay()`, `warmDisplaySrc()`, `displayNeed()` |
| **original** | The JPG the owner keeps on disk. Git-ignored, never served. | `.gitignore` (`images/*.jpg`); metadata stripping in `scripts/add_entry.py` |

**Avoid:** "image slot", "variant", "resolution" for kind/width; "thumbnail" for a display file.

## Known mismatches

Places where prose and code disagree. None of these was corrected here — the owner documents are the owner's, and several of the files below were being edited by other work while this was written.

1. **`.webp` base names in the data file, `.avif` files on disk.** All 36 rows end in `.webp` (`data/entries.js:23`), while `images/` holds 216 `.avif` files and zero `.webp`. `photoSrc()` rewrites the suffix at runtime, so nothing is broken: the stored name is a base name, not a file. `data/entries.js:8–10` says so explicitly.

2. **Base-name conventions differ between the 36 existing rows and new ones.** The existing rows use `IMG…-display.webp` with no width; `derivative_path()` in `scripts/add_entry.py` writes `IMG…-display-1800.avif`, width included. `photoSet()`'s optional `-\d+` group makes both render, but the next plate added will differ in shape from the previous 36.

3. **Clustering radius.** `PRODUCT.md:37` says places "sharing an address" collapse; `DESIGN.md:208` says "within ~16 m". The code clusters at 34 *screen* pixels and re-clusters on `zoomend` (`CLUSTER_PX`). `DESIGN.md:308–310` already states the 34 px rule and names the 16 m radius as the old, wrong one, so `DESIGN.md` contradicts itself and `PRODUCT.md` keeps the older claim.

4. **"N places sit outside this area" is not implemented.** `PRODUCT.md:38` and `DESIGN.md:209` both promise it. No string of that kind exists in `app.js`, `index.html` or `styles.css`. The map fits the densest group of places (`clusterPoints()`, `fitMapTo()`) and says nothing about what it left off-screen.

5. **Archive "masonry".** `PRODUCT.md:35` says masonry. The shipped archive is an even three-column grid with one fixed 3:2 box per tile (`styles.css:194`, `.archive-mat` `styles.css:203`); `DESIGN.md:196–203` describes that grid and why every tile shares one window.

6. **Leaflet "from a CDN".** `PRODUCT.md:44` still says Leaflet loads from a CDN. It is served from `vendor/leaflet/` (`index.html:9`, `index.html:120`) since `ca554b2`. Only the Esri tiles are remote.

7. **Pins "by colour".** `PRODUCT.md:37` says pin colour distinguishes dish type. The code uses one teal silhouette with a white shape inside (`pinSvg()`, `DISH_MARKS`); `DESIGN.md:303–307` explains why colour was rejected.

8. **`rating` / `price` are documented but never rendered.** `data/entries.js:15–16` documents both as optional extras and `makeMeta()` knows how to render them, but `makeMeta()` is never called, so no rating or price appears anywhere. `PRODUCT.md:58` says no ratings exist, which makes the renderer the stale half.

9. **The diary's empty state mentions a search that does not exist.** `renderDiary()` says "No plates match this search or filter." There is no search field and no text filter in `index.html` or `app.js`.

10. **"One silhouette per dish type".** `DESIGN.md:272` says map pins keep one silhouette per dish type; `DESIGN.md:303` and the code say one silhouette for every marker, with the dish inside it as a glyph.

11. **Font stack names a generic family at the end.** `styles.css:30` lists `--display: Sriracha, Anuphan, cursive`. `cursive` is a generic CSS family, so if both self-hosted faces fail to load the heading falls to whatever the operating system calls cursive — which differs per platform and is not a face the project chose or tested.
