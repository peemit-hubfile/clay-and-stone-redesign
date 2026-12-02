# Series page v1

Replaces the placeholder for `/{th,en}/homes/unwind-series/` and `/{th,en}/homes/alive-series/`. Template: `src/pages/series.js`. Styles: `src/styles/series.css`. Strings: the `series` group in `src/data/seed/i18n/{th,en}.json`. Section copy and images: `src/data/seed/series-pages.json` (new, hand-authored).

The live product pages carry more than the seed did: a "why" paragraph, size and module copy, six function plans and five or six module-combination plans per series. `series-pages.json` holds that copy **verbatim** from `docs/source-archive/text/*_products_*_series.txt`, with `flags` and `sources` like the other seed files. Because it sits in `src/data/seed/`, `tools/build/images.mjs` picks up its images, and `tools/seed/validate-seed.mjs` checks its `series_id` references.

## 1. Structure

| # | Section | Content | Source |
|---|---|---|---|
| 1 | Hero | Breadcrumb, concept (eyebrow), H1, Thai headline, English tagline; stats (homes, area range, starting price with pending badge, ~15 days on site); a wide photo with a caption linking to the model it shows | `series.json`, `models.json`, `settings.timeline` |
| — | In-page nav | Homes · Design · Functions · Materials · Price · FAQ, sticky under the header | — |
| 2 | Homes in the series | Model cards. A series with one home (Alive) gets a wide side-by-side card through a container query. Link to the comparison table on Our Homes | `models.json` |
| 3 | The four principles | The live "why" copy and the four identity photos with their values (Simplicity, Comfort, …) | `series-pages.why`, `series.values`, `series.images.identity` |
| 4 | Size, functions, modules | Size copy + two diagrams; Flexible Function (3 × 6 m main module) as six plan cards; customise copy + module diagrams; module combinations as plan cards | `series-pages.size/functions/customise/combine` |
| 5 | Materials | Series copy + the six specifications as an accordion (first one open) | `series-pages.materials`, `materials.json` |
| 6 | Price and current offer | Dark band: starting price (pending badge), what the price covers, link to Projects; the three promotions with a pending badge | `settings.offer` |
| 7 | FAQ | The series' own questions (Unwind: 5; Alive: none, so the section and its nav link are left out) | `faqs.json` |
| 8 | Other series | Link cards to the other live series; Humble shows "Coming soon" with a LINE link for early information | `series.json` |
| 9 | Contact band | Shared `contactCta` | — |

On small screens the four principles and both sets of plan cards become swipe rows. They are keyboard-focusable and labelled by their section heading (WCAG 2.1.1, axe `scrollable-region-focusable`).

## 2. Content decisions

- **Hero photo.** The live page's share image is a 453 px portrait, too small and the wrong shape for a wide banner. Unwind uses a completed 1 Bed 2 Bath (`1bed-2bath-12`) with a caption that links to that model. Alive has no completed home, so it uses the model's render, labelled "Visualisation".
- **Price.** The live copy says "from 830,000" while the price cards say 849,000. The page computes the lowest card price and shows the existing pending badge, so it never prints a second, conflicting figure.
- **Plan names** stay in English on both languages, as on the live site.
- **Corrections, all flagged in `series-pages.json`:**
  - The duplicate "Family & Working Studio" combination is left out.
  - "Dinning" is spelled "Dining".
  - The Alive TH customise paragraph names "Unwind Series" on the live site; it is shown with "Alive Series".
  - The Alive materials copy is the Unwind copy on both languages, so a neutral line is used instead.
  - Alive has no English "why" text; that paragraph is omitted on the English page.
- **Thai line breaks.** Section titles keep "บ้านโมดูลาร์", "บ้านสำเร็จรูป" and series names unbroken. The browser otherwise split "โมดู / ลาร์".

## 3. Checks

- `tests/qa-smoke.mjs`: 32 routes × 2 viewports, 0 failures.
- `tests/a11y-check.mjs`: no axe violations (WCAG 2.2 AA rule set).
- `tools/seed/validate-seed.mjs`: seed valid.
- Checked by hand at 1440 and 375 in TH and EN. A diagram grid with no column template widened the page to 604 px on phones; fixed with `minmax(0, 1fr)`.

## 4. Open items for the client

- Confirm the Unwind starting price (830,000 in the copy vs 849,000 on the card).
- An English "why" paragraph and real materials copy for Alive.
- Confirm the Alive TH customise paragraph (live copy names Unwind).
- A wide photograph for each series hero; the live share image is a small portrait.
- Thai names for the room functions and module combinations, if wanted.
