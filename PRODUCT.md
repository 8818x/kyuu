# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences.

Visitors are strangers who like Thai food. They arrive from a shared link, usually on a phone, and want to know where this person ate and what it was like. They read and then leave.

The owner is the only writer: one person recording their own meals. They are comfortable editing a data file and pushing to GitHub, and they do not want a CMS, an admin panel, or an account.

## Product Purpose

A public diary and map of one person's meals in Thailand: where they ate, when, what it was, and one photograph. Each entry records a shop, the date, a dish type, a photo, and the shop's Google Maps link, and appears both as a pin on a map and as a plate in the diary and its archive.

Success means a visitor who lands from a link can see one real plate, tell where that shop is, and move through the rest of the collection without confusion.

## Positioning

One person's first-hand record of exactly two dishes, both on one map, hand-picked rather than aggregated. A reviews platform could not copy it truthfully, because the value is that a single named person actually ate there. The scope is deliberately narrow: no ratings, no user submissions, no other dishes, no city guides.

## Operating Context

Adding an entry is a manual file edit: add an object to `data/entries.js` with date, shop, dish type, image path, the full Google Maps link (the one containing `@lat,lng`), and a note; drop the photo in `images/`; commit and push. GitHub Pages republishes about a minute later. There is no draft state and no preview step beyond a local static server.

Visitors have no workflow. They open a link, look, and close it.

## Capabilities and Constraints

- Three views, switched by tabs: **Diary** (default, one plate at a time with a Next plate preview), **Archive** (every plate, masonry), and **Map**.
- Diary filters: `All`, then only dish types that have entries. The filter row lives with the Map; when a filter is active elsewhere, a state line says so and offers a clear.
- Map pins distinguish dish types by colour, legend labels repeat the names, and places sharing an address collapse into one marker with a count.
- The map opens on the densest cluster of places; entries far from it are offered as "N places sit outside this area" rather than zooming the whole country out.
- A pin opens a popup (phones: a bottom sheet) with the shop, visit count, visit dates and the shop's map link.
- Five dish types exist (Pad Thai / Hoi Tod, Roti, A la carte, Khao Kha Mu, Noodles). The stored `type` keys are English identifiers; the filter vocabulary grows only when a new type is first recorded.
- Entries may carry a note; today none do, so the diary must stay legible without one.
- Read-only for every visitor, permanently. No comments, reactions, accounts, submissions, likes, or analytics-driven features.
- Static site: plain HTML, CSS, and vanilla JS, no build step, no framework, no server code, no database.
- Leaflet and Esri World Street Map tiles load from CDNs.
- Entries are hand-edited in `data/entries.js` (or added with `scripts/add_entry.py`); there is no editing UI and none is planned.
- Pin coordinates are parsed from a pasted Google Maps URL, so a short `maps.app.goo.gl` link silently yields no pin.
- Hosted on GitHub Pages, public repository.
- Must work on a phone: one-handed reading from a shared link is the main arrival case.

## Brand Commitments

- Interface language is English. Dish labels are Thai transliterations: **Pad Thai / Hoi Tod** (one combined type for a visit with both ผัดไทย and หอยทอด), **Roti**, **A la carte**, **Khao Kha Mu**, and **Noodles**. The stored `type` keys are English identifiers; a render label maps them to romanised Thai. Photo markers read "PLATE". The brand mark 九 (nine) in the binding rail is a logo, not interface copy.
- The site is named **Kyuu**, read from the mark 九. The wordmark in the masthead and the page title both use "Kyuu".

## Evidence on Hand

- 36 real entries and photographs in `images/`, covering five dish types across Bangkok and one in Koh Samui.
- No notes, ratings, prices, quotes, press, or traffic numbers: no entry has prose attached yet, and the layout must not pretend otherwise.

Future work must not invent shops, visits, photographs, testimonials, or claims about places the owner has not recorded.

## Product Principles

1. If the owner did not eat there, it does not go on the site. Never invent a shop, a visit, or a detail about a meal.
2. The map answers "where", the diary answers "what was it like". Both stay true to the same real visit.
3. A visitor arriving from a shared link must understand the two dishes and find a shop within seconds, on a phone.
4. Every visitor path ends somewhere actionable: pin to card to the shop's map link.
5. The owner's writing stays a single hand-edited file. Protect that simplicity over feature growth.
