# Projects page v1

Replaces the placeholder for `/{th,en}/projects/`. Template: `src/pages/projects.js`. Styles: `src/styles/projects.css`. Behaviour: `src/scripts/projects.js`. Strings: the `projects` group in `src/data/seed/i18n/{th,en}.json`.

The live Projects page lists the series and model descriptions (the same text as the model pages) and seven FAQs; its photos sit behind tabs. The new page is built around what proves the product: photos of completed homes, where they are, and what their owners say.

## 1. Structure

| # | Section | Content | Source |
|---|---|---|---|
| 1 | Header | Breadcrumb, "Homes Beyond Prefab", H1, the live intro (verbatim); stats: provinces (5), designs built (3), photos of real homes (45), owner reviews (4) | `project-galleries.json`, `testimonials.json` |
| 2 | Featured story | Full-bleed photo of the owner's own design (1 Bed 2 Bath, Suphanburi) with the excerpt, handover photo and full review on demand. Same component as the homepage, different photo | `components/owners.js` |
| 3 | Completed homes | One group per design with real photos (Standard, Loft, 1 Bed 2 Bath): name, provinces, link to the design, a bento of 1 large + 4 small photos with "+n" on the last, "View all n photos". Filter chips (All / each design, with photo counts) | `project-galleries.json` |
| 4 | Where homes have been handed over | Dark band: each province with the designs built there, and a LINE button to ask about seeing a home nearby | `project-galleries.locations` |
| 5 | Owner reviews | The other three owners as cards (same component as the homepage) | `components/owners.js` |
| 6 | Designs without completed photos yet | Model cards for Unwind 2 Bed 2 Bath and Alive 2 Bed 2 Bath, labelled "Visualisation" | `models.json` |
| 7 | FAQ | The live Projects page's seven questions (`faq-projects-*`), also as `FAQPage` JSON-LD | `faqs.json` |
| 8 | Contact band | Shared `contactCta` | — |

Without JavaScript all three groups are listed, every photo links to its full-size file and the filter and "View all" buttons stay hidden.

## 2. Shared code introduced

- **`src/scripts/lightbox.js`**: the full-screen viewer, now shared. `createLightbox(dialog).open(items, index, opener, { single })`. The model page uses it for its photos and floor plan; the Projects page uses it per design.
- **`lightboxDialog()`, `jsonData()`, `fullImage()`** in `components/ui.js`: the viewer markup, the JSON payload tag and the largest image derivative.
- **`src/components/owners.js`**: `OWNER_STORIES`, `PROVINCES_TH` and the story and card markup. The homepage, model pages and Projects page all use it. The rendered homepage is byte-for-byte unchanged, and `tests/projects-check.mjs` still passes.

## 3. Honesty rules

- Only galleries marked `photograph` count as completed homes. The two render-only designs get their own section with "Visualisation" badges, instead of being mixed into the photo gallery.
- The stats come from the data (galleries, locations, testimonials). The page never claims a number of homes delivered, because that is not published.
- Owner excerpts are verbatim substrings of the reviews (`tests/projects-check.mjs`).

## 4. Checks

- `tests/qa-smoke.mjs`: 32 routes × 2 viewports, 0 failures.
- `tests/a11y-check.mjs`: no axe violations (WCAG 2.2 AA rule set).
- `tests/projects-check.mjs`: passes.
- Checked by hand at 1440 and 375, TH and EN: filter, the viewer per design, the model-page viewer after the refactor, no horizontal overflow.

## 5. Open items for the client

- Which province each gallery photo was taken in (photos are grouped by design; locations are per design).
- Descriptive alt text for gallery photos (still "photo n").
- Number of homes delivered, if they want it shown.
- Photos of completed Unwind 2 Bed 2 Bath and Alive 2 Bed 2 Bath homes.
- Republication consent for the owner reviews (status: pending).
