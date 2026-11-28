# Themes

Seven switchable visual worlds sit on top of the Paper Editorial base. Nothing about the
product changes: same routes, same data file, same photographs, same behaviour. A theme only
redeclares the token contract in `styles.css` and adds the two or three structural moves that
make its world legible.

The picker lives in the masthead, persists to `localStorage` under `kyuu-theme`, and is applied
by a tiny inline script in `index.html` before the first paint so a saved choice never flashes
the base look. `paper` is the base itself; the other seven set `data-theme` on `<html>`.

| Theme | Ground | Accent | Display face | The move |
|---|---|---|---|---|
| `paper` | `#f7f5ef` | `#bf2f1e` | Taviraj | The original: newsprint, hairline rules, one vermilion. |
| `aurora` | `#070d18` | `#5ef2c2` | Kanit 300 | Three drifting blurred bands and a star field behind a translucent dark page; photographs glow. |
| `japandi` | `#efeae0` | `#9a5236` | Taviraj | Warm neutral ground, organic blobs, an arch-cropped photograph on a soft paper panel. |
| `vaporwave` | `#140930` | `#ff59e0` | Chakra Petch 700 | A perspective neon grid on the horizon, chrome-edged type, magenta and cyan fringing. |
| `bento` | `#eef1f5` | `#175a8a` | Kanit 600 | Every element becomes a rounded, separately shadowed tile on a board; the diary is three panels. |
| `kawaii` | `#fff5f8` | `#c2185b` | Mali | Pill tabs and filters, pink dashed paper edges, bubblegum drop shadows, a candy-pink ground. |
| `scrapbook` | `#efe6d4` | `#a8322a` | Sriracha | Kraft paper with grain, taped and tilted photo sheets, dashed rules, hand-set headings. |
| `glass` | `#edf1ff` | `#4b47d6` | Mitr | A blurred colour field behind frosted panels, a translucent masthead, soft depth. |

## Rules that hold in every theme

- **Same token contract.** Every theme defines `--ground`, `--paper`, `--surface`, `--ink`,
  `--secondary`, `--accent`, `--accent-deep`, `--rule`, `--rule-strong`, `--photo-well`,
  `--error`, `--display`, `--body`, `--label`, `--radius`, `--shadow`. `styles.css` is never
  forked per theme.
- **Thai stays real.** Every display face carries Thai glyphs; a shop name must never fall back
  to a different family than its Latin. Faces ship as self-hosted latin and thai subsets.
- **Contrast is checked, not assumed.** Body and label text ≥ 4.5:1 on its actual surface,
  display ≥ 3:1. Verified across all eight themes at 390 px and 1280 px.
- **The photograph is never cropped to make a theme look tidy.** Radii and framing may change;
  the aspect ratio may not.
- **Controls stay ≥ 44 px** with a visible focus ring, and every animation is still disabled
  under `prefers-reduced-motion`, including the two ambient drifts (aurora, glass).

## Where the code lives

- `themes.css` — the whole theme layer, loaded after `styles.css`.
- `index.html` — the pre-paint theme script and the picker in the masthead.
- `app.js` — `THEMES`, `savedTheme`, `applyTheme`; switching also closes an open sheet or popup
  so a stale palette cannot survive on a Leaflet overlay.
- `scripts/fetch_theme_fonts.py` — one-off; re-run only to add a face.
