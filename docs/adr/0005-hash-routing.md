# ADR-0005: Hash routing instead of separate pages

## Status

Accepted.

## Date

2026-11-29

## Context

The site has three views — Diary, Archive, Map — plus one plate shown on its own address. They share a masthead, a filter, a binding rail and a loaded entry list, so a full page load between them would re-download everything and lose the in-page state (the selected plate, the filter, the archive scroll position).

Constraints:

- GitHub Pages serves the repository root as static files. There is no rewrite rule, no route handler, and no server to map `/archive` to `index.html`.
- The owner wants a plate to be sendable: a shared link has to land on a named meal.
- The archive→diary transition is animated with the View Transitions API, which needs both states in one document.

The site has been a single document since the first rebuild (`47230f2`), when the two views were switched by a `renderTabs()` call and carried no address at all. Distinct addresses arrived later: `pushState` in `fb4c1fd`, and the `#/e/<id>` plate address in `aaae0ef`. The separate-documents option was therefore never exercised; it is reasoned about below, not tested.

## Decision

Route with the URL fragment: `#/diary` (the default), `#/archive`, `#/map`, and `#/e/<id>` for one plate.

- `parseRoute()` in `app.js` reads `location.hash`. A fragment that is not a route (`#main`, from the skip link) returns `{view: null}` and the view is left alone, so a keyboard jump does not silently switch views.
- `selectPlate()` writes `#/e/<id>` with `history.pushState`, and `goRoute()` does the same for the three views.
- `renderRoute()` is wired to both `hashchange` and `popstate`, so back/forward and manual hash edits both work.
- On first load with no hash, `history.replaceState` in the boot block writes `#/diary` so the address is always available to copy.

`#/e/<id>` renders the **Diary** at that plate, not a fourth view. A plate has no page of its own.

## Alternatives Considered

### Separate documents (`/archive.html`, `/map.html`, `/e/<id>.html`)
This is what static hosting makes easy, and the repository records no attempt at it. It would need either a file per plate (36 files now, growing with every meal) or a build step to generate them, and every navigation would reload the shell, the stylesheet, Leaflet and the entry list — losing exactly the state this decision exists to keep.

### History API paths (`/archive`, `/map`, `/e/<id>`) with a `404.html` redirect trick
Not recorded as tried. It would keep clean URLs, but on GitHub Pages it depends on the documented-but-fragile `404.html` handoff: the server returns 404 for `/archive`, the page then rewrites the address with `history.replaceState` and renders. That makes every deep link arrive as an HTTP error, and it puts a hard dependency on Pages' 404 behaviour in the one path a shared link takes.

### Query string routing (`?view=archive`)
Not recorded as tried. It works without a server and without a 404, but every view change is a navigation that can reload the document if the handler is missed, and `?e=<id>` reads worse than `#/e/<id>` when a visitor pastes it into a chat.

## Consequences

- Deep links work with no server support and no 404 page: the fragment is never sent to the host, so `#/e/<id>` always loads `index.html` and then renders.
- One document means the archive's scroll position, the active filter and the selected plate survive a view change; the animated archive→plate flight ([`plate-flight`](../../GLOSSARY.md)) is possible at all only because of this.
- There is exactly one HTML entry point, which is what makes a single meta-tag CSP sufficient ([ADR-0003](0003-vendored-leaflet-and-csp.md)).
- The fragment is not sent to the server, so **nothing about a shared link reaches GitHub Pages' logs** — the site has no idea which plate was opened, and neither does anyone else.
- A fragment route is invisible to link unfurlers and to search engines' per-page indexing: a shared `#/e/<id>` link previews as the site's one title, and every plate competes for the same document.
- Back-button behaviour depends on `renderRoute()` being wired to both events; adding a route means touching one parse function and one render switch, with no framework to catch a missing case.
- The binding rail's page number is fixed at `001` in the markup and never updated by the router, so it does not track the route.
