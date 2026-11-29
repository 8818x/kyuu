# ADR-0003: Leaflet vendored into `vendor/`, with a meta-tag CSP

## Status

Accepted. Applied in `ca554b2`. The narrowing of `style-src` is under separate evaluation; this record describes the shipped policy.

## Date

2026-11-29

## Context

The Map view needs a tile map with markers, popups and zoom. Leaflet is the library the site uses, and since the first rebuild (`47230f2`) it was loaded from a CDN:

```html
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js">
```

That arrangement had two problems:

- **Two third-party origins executed on the page.** A compromised or hijacked CDN response would run arbitrary script on a site that otherwise has no server and no login.
- **It blocked a useful Content Security Policy.** Any CSP worth having has to allow the CDN's script origin explicitly, which keeps the third-party execution path open by design.

GitHub Pages cannot set response headers, so `frame-ancestors`, `report-uri` and header-only directives are unavailable — the only place a CSP can live is a `<meta http-equiv>` tag in the document.

## Decision

Copy Leaflet 1.9.4 into `vendor/leaflet/` (7 files, 164 KB tracked: `leaflet.js`, `leaflet.css`, and the 5 control images) and load it from the site's own origin. Add a CSP as the first element in `<head>`. The committed policy (`ca554b2`):

```
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
img-src 'self' data: https://server.arcgisonline.com; font-src 'self';
connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'
```

Only the basemap tile origin (`server.arcgisonline.com`, Esri) stays remote, because the tiles are not vendorable.

## Alternatives Considered

### Keep the CDN and use Subresource Integrity
`integrity="sha384-…"` on the CDN tags would pin the bytes. Rejected because it still requires the page to allow a third-party script origin in the CSP, still adds a blocking cross-origin request before the map can render, and still fails the map entirely if the CDN is unreachable. SRI also has no control over the stylesheet's `url()` images.

### Keep the CDN and skip the CSP
Rejected: this is the status quo the change was made to leave. It leaves the site with no defence against injected script beyond not having any yet.

### Self-host through a package manager and a build step
Rejected by [ADR-0002](0002-no-build-step.md). Copying two files into `vendor/` achieves the same result without a toolchain.

### A different map library (MapLibre, Leaflet alternatives)
Not recorded in the repository at any point. Not adopted; the map's requirements (raster tiles, one marker per site with clustering, popups, keyboard-reachable markers) were already met.

## Consequences

- The page runs only its own JavaScript. Remote and inline scripts are blocked by policy; whether every view still rendered under it was checked when the policy landed, and the check is not repeated by anything automatic.
- `vendor/leaflet/` is a frozen copy whose only version marker is the banner comment in `leaflet.js` (`Leaflet 1.9.4`). Upgrading is a manual file replacement: nothing in the repository records the upstream checksum or names the source, so provenance lives in the commit message alone.
- Leaflet's own control images must ship beside it. A file-for-file copy is now a deployment requirement; missing `vendor/leaflet/images/*` silently breaks the zoom control and marker icons.
- **`style-src` was committed with `'unsafe-inline'`** because `collapseAttribution()` in `app.js` rebuilds Leaflet's credit markup through `innerHTML`, and that markup carries inline styles. Leaflet's own tile and pin positioning is unaffected either way — CSSOM writes are exempt from `style-src` — so the question is the credit markup alone. A working-tree change at the time of writing drops `'unsafe-inline'` (`style-src 'self'`); whether that ships depends on verifying the credit markup still lays out, which this record does not claim.
- `frame-ancestors 'none'` cannot be expressed in a meta tag — browsers drop the directive. The site cannot refuse framing from inside the document; that needs an HTTP header Pages will not send.
- The CSP has to be repeated in any new HTML entry point. `index.html` is currently the only one, which is what makes a single meta tag sufficient (see [ADR-0005](0005-hash-routing.md)).
- The CSP is a meta tag, so it applies only after the tag is parsed; it is the first element in `<head>` to keep that window as small as the document allows.
