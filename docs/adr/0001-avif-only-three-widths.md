# ADR-0001: AVIF-only delivery at three widths per kind, WebP dropped

## Status

Accepted. Supersedes the two-format arrangement introduced in `ebb5486` and refined in `c73f1a8`; applied in `ca554b2`. The top thumbnail rung is being raised while this record is written — see the Amendment below.

## Date

2026-11-29

## Context

Kyuu serves photographs to strangers arriving from a shared link, most of them on a phone. Every byte comes from GitHub Pages, which has a soft 100 GB monthly bandwidth limit and a 1 GB published-site limit — a limit the site is deliberately planned against ([ADR-0006](0006-repo-hosted-photos-to-1gb.md)).

Constraints at the time:

- One writer, one photo per entry, 36 entries.
- Two jobs per photo: a **display** print (diary, lightbox) and a **thumb** (archive tile, next-plate slip, place row). Before this decision each job was published at exactly one size — display 1800×1200, thumb 880×586 — plus a WebP sibling of each, four files per photo.
- Two things were measurably wrong with that arrangement:
  1. **A phone downloaded a desktop file.** The only display file was 1800 px wide, so a 390 px viewport at 1× fetched 1800 px.
  2. **The AVIF thumb was the lower-quality file.** It ran at CRF 42 so it could stay smaller than its WebP sibling, which measured 35.5 dB against WebP's 39.2 dB. The tiles were then stretched past what the file held.
- The WebP siblings existed only for a browser that cannot decode AVIF.

Measured from the tree (bytes of tracked files, not estimates):

| | files | total | per photo |
|---|---|---|---|
| before (`c73f1a8`) | 144 | 15,154,097 B (14.45 MB) | 411.1 KB |
| after (`ca554b2`) | 216 | 11,942,504 B (11.39 MB) | 324 KB |

## Decision

Publish AVIF only, at three widths per kind: **display** 600 / 1200 / 1800 px and **thumb** 240 / 480 plus a top rung. Both kinds are cut from one centred 3:2 window. Display encodes at CRF 28, thumbs at CRF 32. Every `<img>` carries all three widths of its kind in `srcset` and a measured `sizes`, so the browser downloads exactly one file.

The data file keeps naming a photo without a width; `app.js` turns that name into the `srcset` at runtime.

### Amendment: the top thumbnail rung, 880 → 928

The first release capped the thumb rung at 880 px against a 461 px `sizes` cap. The cap was right and the rung was one step short: at 2× that box needs about 920 device px, so every 2× screen past the `.page` cap was drawing the 880 file at 1.046× — the one place in the scheme where a photograph is upscaled.

The fix raises the rung to **928 px** and keeps the 461 px cap, which leaves 0.8% headroom; no `sizes` change and no layout change was needed. It cost 36 regenerated files: the rung went from 1,478,222 B to 1,584,041 B, **+103 KB (+7.2%)** on that rung and +0.9% on the whole image set. The 240 and 480 rungs were not touched.

**Status of the change:** `DESIGN.md`, `data/entries.js`, `GLOSSARY.md` and this record were all updated to 928 px at the same time, so no document in the repository still says 880. Read `PHOTO_WIDTHS` in `app.js` and `THUMB_WIDTHS` in `scripts/add_entry.py` for what actually ships.

The alternative — a fourth width — was costed and rejected: about 1.49 MB stored for files only a 2× screen past 1590 px would request. A 3× rung would need 1360 px and about 1.06 MB more, for a monitor almost nobody has.

## Alternatives Considered

### Keep the WebP fallback beside AVIF
This was the shipped arrangement (`ebb5486`). Rejected because it doubled the stored bytes for a browser that, in 2026, is a rounding error — and it was actively harmful: the AVIF thumb had been degraded to stay smaller than its own fallback, so the "modern" file was the worse-looking one.

### One size per kind, made responsive by CSS only (the pre-`c73f1a8` arrangement)
Rejected because it cannot work: a single 1800 px file is either too heavy on a phone or too soft on a desktop, and CSS cannot decide how many bytes arrive.

### Add a fourth archive width, or a 3× rung
Rejected on measurement, as above: about 1.5 MB for a fourth rung and about 1.06 MB more for a 3× rung, against tens of kilobytes for raising the rung that was already too small.

### Generate the widths at request time
Request-time resizing needs a server or an image CDN. The site has no server ([ADR-0002](0002-no-build-step.md)); the alternative is not recorded anywhere in the repository beyond that constraint.

## Consequences

- Stored image bytes fell 21% (14.45 MB → 11.39 MB) while the file count rose (144 → 216), because three real widths replaced one size plus a duplicate codec.
- A 390 px viewport at 1× now fetches the 600 display instead of the 1800 one.
- Thumb quality went up, not down: CRF 32 at the top rung is sharper than the old CRF 42 file at 880 px.
- The scheme now depends on `sizes` being correct. `HERO_SIZES` and `TILE_SIZES` in `app.js` are tied to the layout; a layout change not reflected there either over-fetches or stretches, silently.
- The `sizes` cap and the rung above it must be kept in step. Raising the layout box past the rung reintroduces exactly the upscale the amendment removed, and nothing detects it.
- Dropping WebP removes the last fallback for a browser without AVIF. Any such visitor gets no photograph at all.
- Anyone adding a photo by hand must publish six files, not two. The script does it ([ADR-0004](0004-author-time-image-derivatives.md)), but nothing enforces it.
- The data file's stored names still end in `.webp` even though no `.webp` file exists; `photoSrc()` in `app.js` rewrites the suffix at runtime. See [`GLOSSARY.md`](../../GLOSSARY.md#known-mismatches).
