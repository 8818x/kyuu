---
name: Kyuu
description: Scrapbook — sepia paper, taped prints and hand-set headings, built around photographs of food.
colors:
  ground: "#e8dfcb"
  paper: "#fbf7ee"
  surface: "#dbd0b6"
  ink: "#2d2720"
  secondary: "#615647"
  accent: "#16594f"
  accent-deep: "#10463f"
  rule: "#d1c5a9"
  rule-strong: "#b6a98b"
  photo-well: "#e2d7bf"
  error: "#f2e6d6"
  tape: "rgba(214,202,170,.85)"
  tape-strong: "rgba(196,182,146,.7)"
  tape-edge: "rgba(255,255,255,.6)"
  shadow: "0 1px 0 rgba(80,64,44,.25), 0 10px 24px -18px rgba(80,64,44,.55)"
typography:
  display:
    fontFamily: "Sriracha, Anuphan, cursive"
    fontWeight: 400
    fontSize: "clamp(1.7rem, 3vw, 2.6rem)"
    lineHeight: 1.12
    letterSpacing: "0.01em"
  body:
    fontFamily: "Anuphan, Arial, sans-serif"
    fontWeight: 400
    fontSize: "1rem"
    lineHeight: 1.8
  label:
    fontFamily: "Anuphan, Arial, sans-serif"
    fontWeight: 500
    fontSize: "0.75rem"
    lineHeight: 1.5
    letterSpacing: "0.10em"
  annotation:
    fontFamily: "Anuphan, Arial, sans-serif"
    fontWeight: 400
    fontSize: "1.12rem"
    lineHeight: 1.8
  body-small:
    fontFamily: "Anuphan, Arial, sans-serif"
    fontWeight: 400
    fontSize: "0.875rem"
    lineHeight: 1.5
  wordmark:
    fontFamily: "Sriracha, Anuphan, cursive"
    fontWeight: 400
    fontSize: "1.9rem"
    lineHeight: 1.1
  wordmark-phone:
    fontFamily: "Sriracha, Anuphan, cursive"
    fontWeight: 400
    fontSize: "1.35rem"
    lineHeight: 1.1
  visit-date:
    fontFamily: "Anuphan, Arial, sans-serif"
    fontWeight: 400
    fontSize: "0.75rem"
    lineHeight: 1.5
    letterSpacing: "0.04em"
  visit-latest:
    fontFamily: "Anuphan, Arial, sans-serif"
    fontWeight: 400
    fontSize: "1rem"
    lineHeight: 1.5
  shop-name-mobile:
    fontFamily: "Sriracha, Anuphan, cursive"
    fontWeight: 400
    fontSize: "clamp(1.6rem, 7vw, 2.2rem)"
    lineHeight: 1.12
  place-name:
    fontFamily: "Anuphan, Arial, sans-serif"
    fontWeight: 400
    fontSize: "1.05rem"
    lineHeight: 1.35
  popup-title:
    fontFamily: "Sriracha, Anuphan, cursive"
    fontWeight: 400
    fontSize: "1.2rem"
    lineHeight: 1.3
  tracking-tiers:
    wide: "0.16em"
    label: "0.10em"
    meta: "0.04em"
spacing:
  tight: "8px"
  base: "16px"
  section: "32px"
  wide: "64px"
motion:
  fast: "0.18s"
  base: "0.3s"
  slow: "0.5s"
  ease: "cubic-bezier(.2,.8,.2,1)"
components:
  ink-link:
    backgroundColor: "transparent"
    textColor: "{colors.accent}"
    padding: "6px 0"
  tab-active:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    padding: "10px 6px"
  next-plate:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.secondary}"
    padding: "10px 12px"
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "20px"
  print-mount:
    backgroundColor: "#fffdf7"
    textColor: "{colors.accent}"
    padding: "16px 16px 54px"
---

# Design System: Kyuu

## Overview

**Creative North Star: "Scrapbook"**

A cook's scrapbook kept on sepia paper: every plate is a print taped to the page, every
caption is hand-set, and the whole thing looks like it was assembled after the meal rather
than published after a meeting. Warm sepia ground, cream paper sheets, teal ink for marks,
and a strip of masking tape holding each photograph in place.

There are no cards, no rounded panels, no gradients, and no shadows that read as glass. Depth
comes from paper lying on paper: a cream sheet casts a soft offset shadow onto the kraft
ground, and the tape is the thing that attaches it. The photographs are the only saturated
colour on the page.

**Key Characteristics:**
- Sepia ground `#e8dfcb`, cream sheets `#fbf7ee`, print mount `#fffdf7`, ink `#2d2720`.
- One accent, teal `#16594f`, used for plate numbers, active tabs, rules and every map marker — never a fill.
- Sriracha for headings (a brush face with real Thai glyphs), Anuphan for reading and labels.
- Hand-made edges: 1–2 px rules, dashed separators, a degree or so of rotation on every sheet.
- Tape is a material in the system: a translucent tan strip with white edges, always at the
  top edge of the thing it holds.

## The three views

Routes are hash-based: `#/diary` (default), `#/archive`, `#/map`, and `#/e/<id>` for one plate.

A plate has an address because a plate is the thing a visitor would send to someone. `#/e/<id>`
renders the Diary at that plate, so a shared link lands on the meal it names.

### Diary — a print and an index card
Two columns: the print **62**, the card **38**. The photograph is mounted on a cream sheet
with a wide bottom margin (a polaroid's chin), taped at the top centre and rotated `-1.2°`.
The photograph is a button: it opens the plate full size in place. The card beside it carries
the shop name, meta, any note, the **On the map** action, the dish key and the **Next plate**
slip, taped at its top right and rotated `+1.4°` the other way, so the two sheets lean against
each other.

Below 900 px the two columns stack: print above, card below, both keeping their tape and tilt.

### Photograph, full size
The plate opens over the page on a near-black ground at its own aspect ratio, with a one-line
caption (`PLATE 036 · Apr 2, 2026 · Roti · โรตีเจ้าฟ้า`). Escape, the close button or the
backdrop closes it and focus returns to the photograph.

### Image sizes
Nothing is upscaled at up to 2 device pixels per CSS pixel, and nothing is fetched larger than it
is drawn either. Every photograph is published **AVIF-only at three widths per kind**: `*-display`
at 600, 1200 and 1800 px wide (3:2), `*-thumb` at 240, 480 and 928 px. Each `<img>` carries a
`srcset` of all three and a `sizes` that matches where it is actually drawn, so the browser
downloads one file:

- **Diary print** — `sizes="(max-width: 600px) 76vw, (max-width: 900px) 84vw, (max-width: 1649px) 51vw, 844px"`.
  Measured: 256 CSS px at 360, 286 at 390 (76vw covers both), 625 at 768 and 748 at 900 (84vw),
  730 at 1440 (51vw), 844 at 1650+ where `.page` caps at 1560. A 1x phone takes 600, a 2x
  desktop 1800.
- **Archive tile** — `sizes="(max-width: 430px) 33vw, (max-width: 600px) 39vw, (max-width: 900px) 41vw, (max-width: 1649px) 28vw, 461px"`.
  Measured: 115 CSS px at 360 in two columns, 130 at 390, 233 at 600, 362 at 900, 397 at 1440 in
  three, 452 past 1650 with the sheet's rotation painting a 460.24 px box. A 1x phone takes 240,
  a 2x phone 480, a 2x desktop 928.
- **Next-plate thumb (56 px) and map place thumb (52 px, 44 on phones)** — fixed `sizes`, so they
  always take the 240 file.
- **Lightbox** — always the 1800 file, with no `srcset`: it is shown full-screen, which is the
  whole point of opening it.

The top thumbnail is **928** because the archive tile is the one box that grows with the viewport:
once `.page` caps at 1560 the photograph lays out at 452 px, and the tile's ±1.6° rotation paints
a 460.24 px box, so a 2x screen draws it at 920 device px. 880 was 4.6% short of that; 928 leaves
0.8% headroom and costs 101 KB across the 36 entries, with no extra file per entry.

DPR 3 is the one case left soft, and it is deliberate: a rung that covers 1920@3x would be
1392 px (measured 2.53 MB, +75% on this rung), and one that also covered the diary print at that
density would be 2500 px (8.2 MB of display files). Both add a file to every entry for a 5760-
or 7500-px-wide physical screen, so the top of the ladder honours 2x and lets 3x interpolate
instead — measured 1.49× on a tile and 1.39× on the print at 1920@3x.

The hero is `fetchpriority="high"` and eager; everything else is lazy with `decoding="async"`.
Hovering an archive tile warms the display image at the width that screen will need.

Two formats used to be stored per photo (WebP beside AVIF). WebP was a duplicate of every AVIF,
needed only by a browser that cannot read AVIF — a rounding error in 2026 — so it was dropped
and the storage went into three widths of one format instead. Both kinds are cut from the same
centred 3:2 window, at AVIF CRF 28 for display and 32 for thumbs; the thumbnail used to run at
CRF 42, which made the AVIF the *lower* quality of its two codecs (35.5 dB against WebP's
39.2 dB) and left every tile stretched past what the file held.

### Archive — a pinboard
An even three-column grid of taped prints (two columns below 900 px). Every tile is a cream
sheet with 8 px padding, a tape strip at the top, and a rotation that alternates by column so
the board reads as pinned rather than ruled. Captions are `number · date · dish` over the shop
name. The current plate takes a dashed teal outline on the sheet's own edge. Batches of 40 with
an IntersectionObserver "load more".

Thumbnails are 3:2, cut from the same centred window as the display image. One plate cannot wear
two compositions, and every width of one kind comes from that one window.

### Map — the canvas first
The canvas takes the wide column and the places list sits at 290 px on the right, separated by
a dashed rule. The whole ledger is a paper sheet, rotated `-0.4°`. Markers are one per site:
places within ~16 m merge into one marker with a count. The map opens on the densest cluster;
remote entries are announced as "N places sit outside this area". Wheel zoom and the square
zoom control are both enabled, and the basemap is warmed toward the kraft palette rather than
left at the default blue-grey.

## Colors

A warm page: sepia, cream, dark ink, one teal.

- **Deep teal** (`#16594f`): active tab and filter, plate numbers, focus ring, the dashed
  outline on the current plate. Never a background fill.
- **Ink** (`#2d2720`): primary text.
- **Sepia** (`#e8dfcb`): page ground, overlaid with a two-axis grain.
- **Cream** (`#fbf7ee`): the index card, the map sheet, popups and the phone sheet.
- **Print mount** (`#fffdf7`): the sheet a photograph is mounted on.
- **Surface** (`#dbd0b6`): the map list and the binding rail.
- **Secondary** (`#615647`): dates, captions, metadata — never for body copy.
- **Rule / Rule strong**: 1 px separators; the archive bar and the current plate use a dashed
  2 px rule instead of a solid one.
- **Tape** (`rgba(214,202,170,.85)` with `rgba(255,255,255,.6)` edges): the material that
  attaches a sheet.

### Named rules
**The One Deep teal Rule.** Deep teal marks a state or an action; never a large fill, never twice
in one component.
**The Taped Rule.** Anything that reads as a sheet — a print, a card, a map, a place thumbnail
— is taped and slightly rotated. Anything that is just text is not.
**The Grain Rule.** The sepia ground carries grain; sheets on top of it never do.

## Typography

- **Display** — Sriracha 400, `clamp(1.7rem, 3vw, 2.6rem)`, 1.12, +0.01em. Shop names and the
  wordmark. Its brush strokes are the hand-set voice of the page.
- **Body** — Anuphan 400, `1rem`, 1.8. Notes and longer text.
- **Label** — Anuphan 500, `0.75rem` floor, uppercase, tracking tier: `0.16em` for counters,
  `0.10em` for tabs/filters/meta, `0.04em` for short mixed-case metadata.
- Numbers that change in place are `font-variant-numeric: tabular-nums`.

**The Two-Script Rule.** Every role uses a face with real Thai glyphs; Latin and Thai never
fall back to different families. No role drops below 12 px.

## Layout

A 66 px rail on the left (44 px on phones, 38 px under 380 px), a tilted masthead slip, and a
kraft reading area with a `clamp(20px, 4vw, 56px)` gutter, capped at 1560 px. Breakpoints at
900 px, 600 px and 380 px only.

The masthead holds the wordmark and the three tabs on one cream slip. The dish filter strip sits
below it inside the map view on phones, so the masthead keeps a constant height across views.
When a filter is active outside the Map, a bordered slip appears under that line with the clear
action beside the sentence that explains it, not at the far edge of the row.

Rhythm: 8 px inside groups, 16 px base, 32 px between blocks, 64 px between sections. More
space above a heading than below it.

## Elevation & Depth

Paper on paper. One soft offset shadow for lifted sheets
(`0 1px 0 rgba(80,64,44,.25), 0 10px 24px -18px rgba(80,64,44,.55)`); nothing else casts.
Depth is the tape and the tilt, not a blur.

## Shapes

Square sheets, one to two degrees of rotation, dashed rules. Tape strips are rectangles with a
white edge on the left and right. Map pins keep one silhouette per dish type, outlined in cream
so they read on the warm basemap. The binding mark 九 sits in a circle as a stamp.

## Components

### Buttons and links
- **Ink link:** transparent, teal, 1 px teal underline, uppercase label, ≥44 px tall.
  Hover deepens to `#10463f`.
- **Tabs:** uppercase label, active gets ink text, a 3 px teal underline and a `-0.5°`
  tilt; 56 px minimum width, 48 px tall.
- **Filter:** a drawn control, not a native `<select>`. Its label is **Plates**, never "Dish":
  the dish is a kind, but what a visitor is filtering and counting is plates, and the product
  already speaks in `PLATE 036` and `036 PLATES`. The trigger is a cream slip with the dish
  glyph, its name and its plate count; opening it drops a second slip of hairline rows, one per
  dish with a plate, each carrying the same glyph and a tabular count. Keyboard:
  `ArrowDown`/`ArrowUp` open and move, `Home`/`End` jump, `Escape` closes and returns focus,
  `Tab` closes. Six dish names and their counts fit one row at every width.

### Print and card
- **Print mount:** cream sheet, 16 px padding with a 54 px chin, tape at the top centre,
  rotated `-1.2°`, lifted by the sheet shadow.
- **Index card:** cream sheet, 1 px rule, tape at the top right, rotated `+1.4°`, holding the
  shop name, meta, note, action and the next-plate slip.
- **Next plate:** dashed slip inside the card: a taped thumbnail, the label and the plate number.

### Archive tile
Cream sheet, 8 px padding, tape at the top, rotation alternating by column. Current tile:
dashed teal outline. Hover: the tile straightens and lifts 3 px.

### Map and sheet
- **Ledger:** cream sheet, 1 px rule, rotated `-0.4°`, canvas on the left and list at 290 px.
- **Markers:** one silhouette, teal, with the dish carried inside it as a white glyph — a filled
  disc, a ring, a square, a triangle and a cross for Pad Thai / Hoi Tod, Roti, A la carte,
  Khao Kha Mu and Noodles. Shape, not hue: five pin colours would be five accents, and a
  colour-blind visitor reads none of them. A marker holding several places wears a numbered
  teal badge, and clicking it lists them in one popup.
- **Clustering:** places whose markers would land within ~34 px of each other at the current
  zoom share one marker, re-clustered on `zoomend`. The threshold is a screen distance, not a
  real-world one: 16 m of Bangkok pavement is one pixel at zoom 14.
- **Key:** the marker shapes repeat as a five-row key in the ledger, one dish per row, each
  drawn as the marker itself rather than a bare glyph so a filled disc cannot read as a bullet.
  The rows carry no numbers: a count printed beside a dish name reads as a plate number. The
  plate counts live in the filter, where they only ever mean how many plates match.
- **List:** surface ground, hairline separators, active row cream with a teal rule. Each row
  carries the shop and its most recent date — no tally, since the popup lists the visits.
- **Visits:** a place with several visits opens with the tally in words (`023 visits`), then the
  latest visit on its own ruled line under the label `Latest visit`, then earlier visits grouped
  by year — the year is printed once per group, not on every date. A chevron button
  (`Show 22 earlier visits` / `Show fewer`) expands and collapses the history in place;
  expanding re-anchors the popup so Leaflet cannot clip its top edge.
- **A place with one visit says it once.** No tally and no `Visited` label: the date is the whole
  record, `Apr 2, 2026` under the shop name, with one rule above Google Maps instead of two with
  an empty band between them. `001 visit` is the same fact the date already states, and a
  zero-padded singular reads like machine output.
- **Google Maps:** a separate action below a rule, with a pin icon. It leaves the record, so
  it does not read as part of the visit history.
- **Attribution:** collapsed to an `Esri` button that opens the full credit. Five lines of
  12 px text over a phone map is 16% of the canvas and the loudest thing on the surface.
- **Popup:** cream slip, ink text, 1 px border.
- **Sheet (phones):** cream panel with a dimming scrim, `aria-modal`, focus trapped while open,
  Escape or the scrim closes it. Visit history scrolls inside; the Maps link is pinned outside
  the scroll area.

### Navigation and focus
Wordmark plus three tabs on one slip. Focus ring: 2 px teal, 3 px offset; archive tiles and
place rows use an inset offset so neighbours cannot hide the ring.

## Motion

Three durations only: `0.18s` for hover and colour, `0.3s` for sheet and disclosure, `0.5s` for
entering content and image scale, all on `cubic-bezier(.2,.8,.2,1)`.

Cross-view transitions use the View Transitions API: the tapped archive tile and the diary
photograph share `view-transition-name: plate-flight` over 420 ms, and returning restores the
archive's scroll position. Everything is disabled under `prefers-reduced-motion: reduce`,
including the tilt transitions.

## Do's and Don'ts

### Do
- Keep teal to marks and actions; one teal per component.
- Tape and tilt anything that reads as a sheet.
- Keep the photograph's own aspect ratio, always.
- Carry the dish in a glyph, not a hue, and repeat the glyph in a key wherever it is used.
- Keep every control at least 44 px with a visible teal focus ring.
- Announce state in words (`Khao Kha Mu · 25 of 36 plates`), not colour alone.

### Don't
- Don't add cards, rounded panels, gradients, or glassy blur.
- Don't introduce a second accent colour; ink and tape are materials, not accents.
- Don't crop a photograph to make a grid look tidier, and don't cut two codecs from two windows.
- Don't rotate text blocks; text stays upright, only sheets tilt.
- Don't invent shops, photographs, ratings, or prices.
