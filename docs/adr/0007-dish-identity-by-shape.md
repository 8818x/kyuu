# ADR-0007: Dish identity carried by shape, not colour

## Status

Accepted. Replaced the colour-keyed pins of `2bc558a` (a `TYPE_COLORS` table and a `typeColor()` lookup); the shapes landed in `aaae0ef`.

## Date

2026-11-29

## Context

Five dish types share one map. A visitor has to be able to tell, at a marker, which dish it is — and the marker must still be legible at 28×38 px on a phone, on a warm basemap, over photographs.

The site has exactly one accent colour by design: teal `#16594f`, used for state and action, never as a fill ([`DESIGN.md`](../../DESIGN.md), "The One Deep teal Rule"). Giving each dish a colour would mean five accents in a system that allows one, and it would put the dish identity in the one channel a colour-blind visitor cannot read. `PRODUCT.md` describes the old arrangement — pins distinguished "by colour" with a legend repeating the names — and that is the behaviour this decision replaced.

The marker also appears in three places that must teach each other: the map pin, the key in the places list, and the filter's glyph. If those three do not share one drawing, a visitor learns nothing from any of them.

## Decision

Carry the dish as a **shape inside one teal silhouette**, drawn centre-out on a 28×28 grid so one glyph serves the pin, the key row and the filter:

| Dish key | Mark |
|---|---|
| `PadThaiHoiTod` | filled disc |
| `Roti` | ring |
| `ALaCarte` | square |
| `KhaoKhaMu` | triangle |
| `Noodles` | cross |

- `DISH_MARKS` in `app.js` holds the shapes; `dishMark()` falls back to the Pad Thai / Hoi Tod disc for an unknown key.
- `pinSvg()` puts the glyph in white inside the one teal pin with a white outline, so it reads on the warm basemap.
- `pinChipSvg()` shrinks the marker itself, not the bare glyph, for the key rows, because a filled disc alone reads as a bullet.
- The key rows carry no numbers: a zero-padded figure beside a dish name reads as a plate number (`dishKeyRows()`). Plate counts live in the filter only.

## Alternatives Considered

### One colour per dish, with a written legend
This was the shipped arrangement and is the one the redesign replaced. Rejected on three counts: it breaks the single-accent rule, it spends five colours on a page whose only saturated content is meant to be the photographs, and colour alone is unreadable for a colour-blind visitor even with a legend — the legend tells you the mapping, not which pin you are looking at.

### Colour plus shape
Not adopted: it keeps the five-accent problem and doubles the encoding for no extra clarity, since the shape already carries the identity on its own.

### Letters or numbers in the pin
Not adopted, and not recorded as tried. A letter repeats the label rather than looking like a dish, and a number in a pin collides with the plate numbers the whole site uses for a different thing.

### No dish identity on the map at all (uniform pins)
Rejected: the map would answer "where" but not "which dish", and the filter already narrows by dish, so a uniform pin would make the map's own filter indistinguishable from the pin language.

## Consequences

- The map stays single-accent and the dish stays legible without colour.
- The mark is learned once and reused: pin, key row and filter glyph are the same drawing at three sizes.
- Shape discriminates five categories; a sixth dish has no silhouette. `dishMark()` silently falls back to the Pad Thai / Hoi Tod disc, so a new dish would appear on the map **as the wrong dish** rather than as an unknown one. Adding a dish is a code change in `DISH_MARKS`, not a data change.
- A 28×28 glyph at 15 px in a key row is small enough that the ring and the disc are the hardest pair to tell apart. The key exists partly to make that pair learnable, and it is the reason the key draws the whole marker rather than the bare glyph.
- Places that merge into one marker take the dish of their first group (`siteIcon()`), so a merged marker shows one dish even when it stands for several. The count badge is the only thing that says so.
- The design system's own text disagrees with itself here: `DESIGN.md:272` says "map pins keep one silhouette per dish type", while `DESIGN.md:303` describes the shipped system — one silhouette, teal, with the dish carried inside it as a white glyph. The second is what the code does; the first is prose from the earlier intent. The code is what a reader should trust.
