# ADR-0006: Photos stay in the repository until about 1 GB

## Status

Accepted as a plan. **Not triggered yet.** This record has no implementation to point at: the thresholds below are the owner's stated intention, and nothing in the repository enforces or detects them.

## Date

2026-11-29

## Context

Photographs are repository content. The JPG originals are git-ignored and stay on the owner's disk; the AVIF derivatives are committed and served by GitHub Pages ([ADR-0001](0001-avif-only-three-widths.md), [ADR-0004](0004-author-time-image-derivatives.md)).

**Provenance of this decision:** it is the owner's stated plan, given in conversation. It is not written down anywhere in the repository — no document, comment or commit message states the 1 GB threshold — which is the reason this record exists. Treat the number as what the owner said, not as something the code can confirm.

Current state, measured in the tree:

- 36 entries, 216 derivative files, **11.39 MB** of tracked images and **11.82 MB** tracked in total at the committed state (`ca554b2`). The uncommitted 880→928 thumb rung adds about 0.9%, to 11.49 MB of images.
- About **324–327 KB per plate**, so about **32 MB per 100 plates** and about **324 MB per 1,000 plates** at today's sizes.
- A 1 GB image set is therefore roughly **3,200 plates** away — the threshold is far, not near.

GitHub's published limits are a *recommended* 1 GB for a Pages source repository and a 1 GB cap on the published site, with a soft 100 GB monthly bandwidth limit ([GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)). Those are host limits, not the owner's numbers.

The relevant forces:

- **One writer, no CMS, no account.** The whole authoring loop is a file edit plus a push; moving photographs behind an upload step breaks that loop for one person's convenience.
- **The repository is the deployment.** Any host that is not the repository needs a second, separately maintained copy of the images.
- **The growth curve is linear and slow.** At 324 KB per plate the 1 GB line is thousands of plates away, not hundreds.
- **Git stores every version forever.** Re-encoding photographs, as `c73f1a8` and `ca554b2` both did, leaves the old bytes in history permanently; the packfile is already 91.88 MB for a working tree of 11.82 MB tracked.

## Decision

Keep photographs in the repository — both the commit and the Pages deployment — **until the tracked image set reaches roughly 1 GB**, then move the photographs to another host and leave the repository holding only the data and the code.

The plan is about the *threshold and the move*, not about the destination. **No provider has been chosen, and this record deliberately does not name one.** When the threshold is reached, choosing the host is a new decision with its own record.

Nothing currently measures the size. The number has to be checked by hand (`git ls-files images | …` or `git count-objects -vH`).

## Alternatives Considered

### Move the photographs to external storage now
Rejected because the problem does not exist yet: 11.39 MB is about 1% of the limit. It would trade the simplest possible authoring loop for a service, a credential and a second copy of every photograph, years before the reason to do it.

### A content delivery network in front of Pages
GitHub's own guidance when a site exceeds its limits includes putting a CDN in front. Not adopted: it does not solve storage, only bandwidth, and bandwidth is not the binding constraint at this size.

### Keep images out of git and deploy them separately from the start
GitHub Pages deploys from the repository, so "out of git" means "not on Pages". That is the same decision as moving them, taken earlier. Not recorded as tried.

### Git LFS
Not recorded as tried. It would keep large binaries out of the main object database but on GitHub, and Pages does not serve LFS objects — the deployment would still need the real files present at build time, which conflicts with serving from the repository as-is.

## Consequences

- The authoring loop stays one push for as long as the threshold holds.
- Every clone and every Pages deployment carries all the photographs. A contributor who only wants to read the code downloads 11.39 MB of images regardless.
- Re-encoding is expensive forever: the packfile holds every derivative version ever committed (91.88 MB packed against 11.82 MB tracked) and cannot shrink without a history rewrite.
- The move, when it comes, is not a config change. It touches `data/entries.js` (every `display`/`thumb` path), the CSP's `img-src` ([ADR-0003](0003-vendored-leaflet-and-csp.md)), the derivative script's output paths ([ADR-0004](0004-author-time-image-derivatives.md)), and the privacy posture — a third-party host sees every visitor's request for every photograph, which GitHub Pages currently does too, but with a different party. It also breaks [ADR-0002](0002-no-build-step.md)'s "the repository is the deployment" invariant for the photographs only, so the site would keep working with a data file that can no longer be read without network access.
- Because the threshold is a stated intention with no instrumentation, it will be noticed late rather than early. There is no warning at 50% and no build that fails at 90%.
- Deleting the images from the repository after the move does not remove them from history; the 1 GB would still be in the packfile. The real decision at that point is whether to rewrite history, not just to move files.
- This record must be superseded, not edited, when the threshold is actually crossed and a destination is chosen.
