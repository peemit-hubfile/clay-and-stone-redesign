# Compare Homes page v1

Replaces the placeholder for `/{th,en}/compare/`. Template: `src/pages/compare.js`. Styles: `src/styles/compare.css` (eyebrows, `.kn-h2` and the closing band reuse `knowledge.css`). Behaviour: `src/scripts/compare.js`. Strings: the `compare` group in `src/data/seed/i18n/{th,en}.json`.

The live site has no comparison. The Our Homes page has an "at a glance" table of all five homes; this page is for the next step, when a buyer has two or three in mind and wants to weigh them line by line.

## 1. Structure

| # | Section | Content | Source |
|---|---|---|---|
| 1 | Header and picker | Breadcrumb (Home › Homes › Compare), "— Compare", title and lead on a warm grey band. Below, five picker cards (photo, series, name, area · price) with a tick. A counter shows "2/3"; a status line explains the limit | `models.json` (`show_in_compare`) |
| 2 | Table | A "Show only differences" switch and the price footnote. Column heads: photo (with the visualisation badge where needed), series, name, a remove button. Four groups: **Price** (from price with the pending mark, price per sqm of usable area, estimated total budget = price + 20–30%), **Size** (usable area with a bar scaled to the largest home, interior, terrace, other space), **Living** (bedrooms, bathrooms, storeys, suits, plot), **Floor plan** (opens full screen). Last row: **View details** and **Visit the showroom** (`contact#book-<id>`, which preselects the design in the LINE composer) | `models.json`, `settings.offer.budget_guidance` |
| 3 | Slim bar | Once the column photos scroll away, a bar under the header keeps the picked names and prices in view | — |
| 4 | Same in every home | What the price includes, the warranty and free installation: identical for all, so listed once instead of repeated in the table | `settings.offer` |
| 5 | Still deciding | Dark band: Visit the showroom, Chat on LINE | `settings.contact` |

## 2. Decisions

- **Three at most (two on a phone).** Beyond that the columns get too narrow to read. Picking a fourth is refused with a message rather than silently dropping one. On a phone the row label sits on its own line above the two values.
- **Every home is in the HTML.** The script only hides columns. Without JavaScript the page is one table of all five homes that scrolls sideways (a focusable region), and nothing is lost.
- **Shareable choice.** The picked homes are kept in the address (`#m=unwind-standard,alive-2bed-2bath`). The model pages' "Compare with other homes" link now passes its own home (`compare/#m=<id>`); the page adds the default homes to make a pair or three.
- **Default choice.** Standard Type, 1 Bed 2 Bath and Alive 2 Bed 2 Bath: the smallest, a one-bedroom and the other series (`DEFAULT` in `compare.js`).
- **Show only differences.** Rows where every picked home has the same value are dimmed, and the switch hides them. Group headings hide when all their rows do. The plan and action rows never hide.
- **Estimated total budget.** Uses the company's published rule (set aside 20–30% more for the foundation, utilities and site work) so the buyer sees a realistic total, not only the house price. It is labelled as an estimate and shows the rule under the label.
- **Price per sqm** is derived (price ÷ usable area, rounded to 100 baht). It helps compare value between sizes; it is not a published figure.
- **Pending data stays visible.** Prices awaiting confirmation keep the `*` mark; the footnote says so.

## 3. Webflow build

| Part | Webflow |
|---|---|
| Picker | Collection List of **Homes** (filter: show in compare). Each item: a checkbox embed with `data-cmp-opt` and the model slug as value |
| Table | Webflow has no native CMS table. Build each row as a div grid: a static label cell, then a Collection List of Homes whose item renders that row's field with `data-col="<slug>"`. Or one Collection List of columns (each item is a whole column) laid out with CSS grid. Either way the page script works on the `data-*` attributes |
| Computed rows | Price per sqm and budget range: add them as CMS number fields (filled once) or compute in the script |
| Floor plan | The CMS image links to its full size; the existing lightbox script opens it |
| Slim bar and switch | Static elements plus the page script |

## 4. Open items

- Prices for four homes and the Standard Type area breakdown await client confirmation (already flagged in the seed).
- Plot fit is known for only two homes; the others show "–".
