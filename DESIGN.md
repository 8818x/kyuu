---
name: Kyuu
description: Paper Editorial — a warm newsprint page with black ink and one red rule, built around photographs of food.
colors:
  ground: "#f7f5ef"
  paper: "#ffffff"
  surface: "#ece8de"
  ink: "#161514"
  secondary: "#6a655e"
  accent: "#bf2f1e"
  accent-deep: "#962617"
  rule: "#d5cfc4"
  rule-strong: "#bdb5a7"
  photo-well: "#e4e0d6"
  error: "#f3e0da"
typography:
  display:
    fontFamily: "Taviraj, Georgia, serif"
    fontWeight: 500
    fontSize: "clamp(2.1rem, 3.4vw, 3.5rem)"
    lineHeight: 1.06
    letterSpacing: "-0.015em"
  body:
    fontFamily: "'Noto Sans Thai', Arial, sans-serif"
    fontWeight: 400
    fontSize: "1rem"
    lineHeight: 1.8
  label:
    fontFamily: "'Noto Sans Thai', Arial, sans-serif"
    fontWeight: 500
    fontSize: "0.75rem"
    lineHeight: 1.5
    letterSpacing: "0.10em"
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
    backgroundColor: "transparent"
    textColor: "{colors.secondary}"
    padding: "10px 12px"
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "20px"
---

# Design System: Kyuu

## Overview

**Creative North Star: "Paper Editorial"**

A quiet printed record of one person's meals. Newsprint ground, white paper for photographs and popups, black ink, and a single vermilion used only for marks and actions. The page is set, not decorated: hairlines divide, numbers are tabular, and photography carries the warmth.

No cards, no shadows, no rounded panels, no coloured buttons. Depth comes from paper against newsprint and from the rule under the active thing.

**Key Characteristics:**
- Newsprint `#f7f5ef`, paper `#ffffff`, ink `#161514` (16.7:1), secondary `#6a655e` (5.3:1 on ground).
- One accent, vermilion `#bf2f1e` (5.29:1 on ground, 4.71:1 on surface, 5.77:1 on paper).
- Taviraj for display, Noto Sans Thai for reading and labels; Latin and Thai subsets ship for every weight.
- Square corners, one-pixel rules, no shadows.

## The three views

Routes are hash-based: `#/diary` (default), `#/archive`, `#/map`.

### Diary — editorial split
Two columns: photograph **70**, notes **30**. The photograph keeps its own aspect ratio (never cropped or distorted) and is vertically centred in a row at least `calc(100svh - 210px)` tall. The right column is a two-row grid: a centred title block, and a **Next plate** preview anchored to the bottom.

Title block order: shop name (display), one meta line (`PLATE 036 · Apr 2, 2026 · Roti`, plate number in vermilion), an optional note, then an optional **On the map** action. On phones the meta splits into plate number / date · dish.

**Next plate** replaces any filmstrip: a small thumbnail, the label, the next plate number, and the whole block is one button. The last plate wraps to the first. Changing plates fades the side column out (150 ms) and fades the new plate in (500 ms); reduced motion switches instantly.

### Archive — masonry
Genuine independent-column masonry (`app.js` places each tile into the shortest column, absolutely positioned). Four columns ≥980 px, three ≥620 px, two below. Tiles keep their natural aspect ratio, load lazily, and carry `width`/`height` so nothing shifts. Each caption is `number · date · dish` over the shop name; the current plate gets a 2 px vermilion rule above its caption. Hover scales the photograph 1.02. Batches of 40 with an IntersectionObserver "load more".

### Map — ledger beside the map
A 320 px surface list (26 % at tablet, a strip above the map on phones) beside Leaflet. Markers are one per *site*: places within ~16 m merge into one marker with a count. The map opens on the densest cluster of places; remote entries are announced as "N places sit outside this area" with a **Show / Back to the main area** toggle. Wheel zoom and the square zoom control are both enabled.

## Colors

A printed page: warm-neutral paper, black ink, one signal red.

- **Vermilion** (`#bf2f1e`): active tab and filter, plate numbers, focus ring, the rule under an active row. Never a background fill.
- **Ink** (`#161514`): primary text.
- **Newsprint** (`#f7f5ef`): page ground.
- **Paper** (`#ffffff`): photographs, masthead, popup, sheet, map frame.
- **Surface** (`#ece8de`): map list and binding rail.
- **Secondary** (`#6a655e`): dates, captions, metadata — never for body copy.
- **Rule / Rule strong**: 1 px separators and input underlines.
- **Photo well** (`#e4e0d6`): fill behind a photograph before it loads.
- **Error wash** (`#f3e0da`): map tile failure notice with a red bottom rule.

### Named rules
**The One Red Rule.** Red marks a state or an action; never a large fill, never twice in one component.
**The Paper Rule.** Photographs sit on paper; the page is newsprint. They never share a surface.

## Typography

- **Display** — Taviraj 500, `clamp(2.1rem, 3.4vw, 3.5rem)`, 1.06, -0.015em. Shop names.
- **Body** — Noto Sans Thai 400, `1rem`, 1.8. Notes and longer text.
- **Label** — Noto Sans Thai 500, `0.75rem` floor, uppercase, tracking tier: `0.16em` for counters and section heads, `0.10em` for tabs/filters/meta, `0.04em` for short mixed-case metadata.
- **Wordmark** — Taviraj 400, `1.9rem`.
- Numbers that change in place are `font-variant-numeric: tabular-nums`.

**The Two-Script Rule.** Every role uses a face with real Thai glyphs; Latin and Thai never fall back to different families. No role drops below 12 px.

## Layout

A 66 px rail on the left (44 px on phones, 38 px under 380 px), a paper masthead, and a newsprint reading area with a `clamp(20px, 4vw, 56px)` gutter, capped at 1560 px. Breakpoints at 900 px, 600 px, and 380 px only.

The masthead holds the wordmark and the three tabs. The dish filter belongs to the Map and is rendered inside the map panel on phones, so the masthead keeps a constant height across views; when a filter is active outside the Map, a state line (`Khao Kha Mu · 25 of 36 plates — Clear filter`) appears under the masthead.

Rhythm: 8 px inside groups, 16 px base, 32 px between blocks, 64 px between sections.

## Elevation & Depth

Flat everywhere. Depth is white paper on newsprint plus the red rule that marks the active element.

## Shapes

Square. Rules are 1 px; the active rule is 2 px. Map pins are one vermilion-led silhouette per dish type, outlined in paper so they read on light tiles.

## Components

### Buttons and links
- **Ink link:** transparent, vermilion, 1 px red underline, uppercase label, ≥44 px tall. Hover deepens to `#962617`.
- **Tabs:** uppercase label, active gets ink text and a 2 px red underline; 56 px minimum width, 48 px tall.
- **Filters:** text plus a tabular count; active gets red text and a 2 px red underline. On phones the strip scrolls horizontally with a soft right edge.
- **On the map:** underlined vermilion label inside the diary's title block; switches to Map and selects that shop.

### Photograph
Bare on the page: no mount, no border, no shadow. Missing photograph shows the photo well with a label.

### Next plate
Small thumbnail (`clamp(72px, 7vw, 104px)`), label, plate number; one button, ≥44 px tall, centred at the bottom of the notes column.

### Archive tile
Photograph with natural ratio, then `number · date · dish`, then shop name. Current tile: 2 px vermilion rule above the caption and a vermilion number. Hover: 1.02 scale, red number, ink shop name.

### Map and sheet
- **List:** surface ground, hairline separators, active row on paper with a 2 px red bottom rule, 72 px tall.
- **Marker:** one per site; a count badge when several places share an address.
- **Popup:** paper slip, ink text, 1 px border, no shadow, scrollable content.
- **Sheet (phones):** paper panel with a dimming scrim, `aria-modal`, focus trapped while open, Escape or the scrim closes it. Visit history scrolls inside; the Maps link is pinned outside the scroll area so it is always reachable.

### Navigation and focus
Wordmark plus three tabs. Focus ring: 2 px vermilion, 3 px offset; archive tiles and place rows use an inset offset so neighbours cannot hide the ring.

## Motion

Three durations only: `0.18s` for hover and colour, `0.3s` for sheet and disclosure, `0.5s` for entering content and image scale, all on `cubic-bezier(.2,.8,.2,1)`.

Cross-view transitions use the View Transitions API: the tapped archive tile and the diary photograph share `view-transition-name: plate-flight` over 420 ms, and returning restores the archive's scroll position. Everything above is disabled under `prefers-reduced-motion: reduce`.

## Do's and Don'ts

### Do
- Keep red to marks and actions; one red per component.
- Let the photograph keep its own aspect ratio, always.
- Keep every control at least 44 px with a visible red focus ring.
- Announce state in words (`Khao Kha Mu · 25 of 36 plates`), not colour alone.

### Don't
- Don't add cards, shadows, rounded panels, gradients, or glass.
- Don't introduce a second accent colour; ink is a neutral mark.
- Don't crop a photograph to make a grid look tidier.
- Don't invent shops, photographs, ratings, or prices.
