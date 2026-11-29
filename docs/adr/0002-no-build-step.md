# ADR-0002: No build step, no framework: plain HTML, CSS and JS on GitHub Pages

## Status

Accepted. Reaffirmed after a build step was tried and removed (`38b833f` added it, `e344055` deleted it).

## Date

2026-11-29

## Context

The site is one page shell, one stylesheet, one script, and one data file, published by GitHub Pages from the repository root. The owner is the only writer, adds an entry by editing `data/entries.js` (or running `scripts/add_entry.py`), commits, and pushes; Pages republishes in about a minute. Visitors read only.

Constraints that shaped this:

- **One writer who is not a build engineer at the keyboard.** The authoring loop has to stay "drop a photo, run one command, push".
- **No CI and no server.** There is no workflow file in the repository and no server-side code.
- **The owner checks changes on a local static server** rather than through a compile-and-preview cycle.
- **Longevity.** A static tree published as-is will still run when no toolchain is installed.

The build step was tried: `38b833f` introduced Tailwind, `package.json`, `tailwind.config.js` and `src/input.css`, compiled into a committed `styles.css`. It survived one design pass and was deleted wholesale in `e344055`, which rebuilt the site with a hand-authored stylesheet.

## Decision

No build step and no framework. Plain HTML, hand-authored CSS and vanilla JS, loaded by `index.html` directly. `styles.css`, `app.js` and `data/entries.js` are edited and shipped as written. The only tooling is `scripts/add_entry.py`, which is a convenience for one person's machine and is not part of serving the site.

The one concession is cache-busting: a `?v=<n>` query string on `styles.css`, `data/entries.js` and `app.js`, incremented by `bump_cache()` in `scripts/add_entry.py`.

## Alternatives Considered

### Tailwind with a committed compiled CSS file
Actually built and then removed (`38b833f` → `e344055`). Rejected: it added a toolchain, a lockfile and a compile step to a site whose whole stylesheet is one hand-authored file, and it did not remove the need to keep the compiled output correct by hand anyway. The rebuild that removed it also replaced the design wholesale, so the stylesheet was rewritten rather than ported.

### A framework (React/Vue/Svelte)
Never recorded as tried. Not adopted, and the same reasoning applies more strongly: the site's rendering is one `renderRoute()` switch over four hash routes, not component state; a framework would add a build step, a runtime and a dependency tree to replace about 1,870 lines of DOM code.

### Jekyll (GitHub Pages' built-in), i.e. templates for the entries
Available for free on Pages. Not used — the shell is one file and `.nojekyll` is committed, which turns the Jekyll pipeline off. **The reason for choosing plain files over Jekyll is not recorded in the repository**; the `.nojekyll` file predates the current design (`5cb0f84`).

## Consequences

- Adding an entry never requires `npm install`; the deployment is the push itself.
- View source is the source. There is no gap between what a reader sees in the repository and what the browser runs.
- No type checking, no bundling, no minification, no tree shaking. `app.js` ships whole at about 68 KB and every visitor downloads all of it, including the map code on the Diary.
- Cache-busting is manual arithmetic in one script. A hand edit to `app.js` that does not bump `?v=` can serve a stale file to a returning visitor until the cache expires.
- The stylesheet is one 40 KB file with no scoping, so CSS specificity is the only module boundary. Dead rules survive unnoticed — `.marks` (`styles.css:132`) is one, and `makeMeta()` in `app.js` is an orphaned function with no caller.
- Any future feature that genuinely needs a compiler (JSX, Sass, image pipelines in CI) is now a decision to reverse this ADR, not a local change.
