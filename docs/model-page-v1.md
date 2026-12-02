# Model detail page v1.1

Replaces the placeholder (`stub.js`) for the five model pages, `/{th,en}/homes/<series>/<model>/`. Template: `src/pages/model.js`; styles: `src/styles/model.css`; behaviour: `src/scripts/model.js`; strings: the `detail` group in `src/data/seed/i18n/{th,en}.json`.

The model page is where a visitor decides whether to get in touch. People reach it from the Homes panel in the header, the Our Homes page, the homepage rail and the footer. So the page answers four questions in order: what does it look like, what does it cost, does it fit (size, layout, land), and what happens next.

## 1. Structure

| # | Block | Content | Source |
|---|---|---|---|
| 1 | Title | Breadcrumb (Clay & Stone / Our Homes / Series / Model), series eyebrow, H1, the four key specs | `models.json` |
| 2 | Photo mosaic | Desktop: 1 large photo and 4 small ones, plus "View all n photos". Small screens: every photo in a full-width swipe row with an `n / total` counter | `project-galleries.json` (cover first) |
| 3 | Summary card | Price (with the pending badge), production / on-site / warranty / free-installation facts, LINE (primary), showroom visit, phone, compare. Sticky beside the content on desktop; directly under the photos on small screens, where the model name is hidden (the H1 is right above) | `models.json`, `settings.json` |
| 4 | In-page nav | Overview · Floor plan · Price · Materials · FAQ; sticky under the header and highlights the section being read | — |
| 5 | Overview | Description, "Suits" as a plain run of text separated by · (uses + plot fit), provinces where it has been built, series and concept, room features where published | `models.json`, `project-galleries.json` |
| 6 | Floor plan and space | Plan (opens full screen), a proportional bar of interior / terrace / pet house with the total | `models.json` |
| 7 | From an owner | Owner reviews for this model: verbatim excerpt, handover photo, full review on demand | `testimonials.json`, `OWNER_STORIES` in `home.js` |
| 8 | What the price covers | Included (two sub-columns) and customer prepares side by side, split by a hairline; the budget guide as a large +20–30% figure; current offer as a hairline row of three | `settings.offer` |
| 9 | From order to move-in | Four steps with published durations; link to How We Build | `settings.timeline` |
| 10 | Materials and structure | Six parts with Thai names (`detail.mat_*` in i18n; the English name under it). From 48 em: a numbered tab list beside one 16:10 photo and its description. Phones and no-JS: a swipe row of cards | `materials.json` (by series) |
| 11 | FAQ | The series' own questions, then general ones (what is included, foundation, timeline, showroom); max 6 | `faqs.json` |
| 12 | Other homes | Model cards, same series first: 4 columns from 64 em, 2 from 48 em, a swipe row on small screens; cards top-aligned | `models.json` |
| 13 | Contact band | Shared `contactCta` | — |
| — | Mobile price bar | Price + LINE, fixed to the bottom on small screens once the summary card has scrolled away; hidden over the contact band | — |

## 1.1 Changes in v1.1

| Block | v1 | v1.1 |
|---|---|---|
| Summary card | Repeated the name and the four specs (2×2 grid) shown just above | Specs removed (they sit beside the H1); the name only on the sticky desktop card |
| Overview | "Suits" and provinces as grey pills | Plain text with · separators; a pin icon before each province |
| Price | Two bordered boxes, a dashed rule and a grey offer box | Two columns divided by a hairline, no boxes; large +20–30% budget figure; offer as a row of three |
| Timeline | Design step drawn with a dashed line | A lighter solid line |
| Materials | English names in an accordion with 56 px thumbnails, also on Thai pages | Thai names; tab viewer with a large photo (desktop/tablet), swipe cards (phones) |
| Other homes | auto-fill grid left an empty fifth column at 1440 | Fixed 4 / 2 columns, cards no longer stretch to the tallest one |

## 2. Honesty rules carried over

- **Renders are labelled.** The Unwind 2 Bed 2 Bath and Alive 2 Bed 2 Bath galleries are `visualisation-suspected`. The mosaic shows a "Visualisation" badge and the lightbox adds a note.
- **Pending figures are marked.** Prices carry the existing "Price pending" badge. When the area parts do not add up to the usable area (Standard Type: 23 + 21 ≠ 43.5), or the area status is `pending-confirmation`, the total shows "Pending" with the reason as a tooltip. The free-installation radius and promotions are pending too.
- **No invented copy.** Room features are only published in English (1 Bed 2 Bath), so Thai pages leave that block out instead of showing a translation the client has not approved. The unverified claim "Our most popular model" is not shown.
- **Owner excerpts** reuse the verbatim excerpts checked by `tests/projects-check.mjs`.

## 3. Interaction and accessibility

- Without JavaScript, the photos and the plan are links to the full-size images, and the "View all" button stays hidden.
- Materials tabs (`scripts/model.js` `initMats`): applied only at ≥ 48 em; `role=tablist` (vertical) / `tab` / `tabpanel`, `aria-selected`, roving tabindex, ↑ ↓ ← → Home End. Below 48 em the roles are removed, every card is shown, and the swipe row is a focusable `role=group` named by the section title (axe `scrollable-region-focusable`).
- The lightbox is a modal `<dialog>`: ← / → keys, swipe, buttons, Escape or a click outside to close, focus returns to the photo that opened it. The counter is `aria-live`. The `<img>` is created on first open, so the page never contains an image without a source.
- The mobile swipe row has its own scroll container. Its counter is `aria-hidden` (the lightbox has the accessible one).
- The "other homes" swipe row is `position: relative`. Without it, the cards' absolutely positioned parts escaped the scroll clip and widened the page to 989 px on phones.
- `tests/a11y-check.mjs`: no axe violations (WCAG 2.2 AA rule set) on any route at 1440 and 390. `tests/qa-smoke.mjs`: 32 routes × 2 viewports, 0 failures.

## 4. SEO

- Title and description per model, with area and price: "Unwind Series Loft Type บ้านโมดูลาร์ 47 ตร.ม. ราคา 1,210,000 บาท | Clay & Stone".
- JSON-LD: `BreadcrumbList` and `Product` (name, description, first three photos, brand, `Offer` in THB).

## 5. Open items for the client

- Confirm prices (two figures on the live site for every model) and the Standard Type area split.
- Room features in Thai for every model (only 1 Bed 2 Bath has them, in English).
- Photographs of completed Unwind 2 Bed 2 Bath and Alive 2 Bed 2 Bath homes.
- Gallery alt text is still the draft "photo n" wording; describe each photo.
- Minimum plot size / footprint per model (would add a "Fits a plot of at least…" fact).
