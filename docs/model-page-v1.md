# Model detail page v1

Replaces the placeholder (`stub.js`) for the five model pages, `/{th,en}/homes/<series>/<model>/`. Template: `src/pages/model.js`; styles: `src/styles/model.css`; behaviour: `src/scripts/model.js`; strings: the `detail` group in `src/data/seed/i18n/{th,en}.json`.

The model page is where a visitor decides whether to get in touch. People reach it from the Homes panel in the header, the Our Homes page, the homepage rail and the footer. So the page answers four questions in order: what does it look like, what does it cost, does it fit (size, layout, land), and what happens next.

## 1. Structure

| # | Block | Content | Source |
|---|---|---|---|
| 1 | Title | Breadcrumb (Clay & Stone / Our Homes / Series / Model), series eyebrow, H1, the four key specs | `models.json` |
| 2 | Photo mosaic | Desktop: 1 large photo and 4 small ones, plus "View all n photos". Small screens: every photo in a full-width swipe row with an `n / total` counter | `project-galleries.json` (cover first) |
| 3 | Summary card | Price (with the pending badge), 2×2 specs, production / on-site / warranty / free-installation facts, LINE (primary), showroom visit, phone, compare. Sticky beside the content on desktop; directly under the photos on small screens | `models.json`, `settings.json` |
| 4 | In-page nav | Overview · Floor plan · Price · FAQ; sticky under the header and highlights the section being read | — |
| 5 | Overview | Description, "Suits" tags (uses + plot fit), provinces where it has been built, series and concept, room features where published | `models.json`, `project-galleries.json` |
| 6 | Floor plan and space | Plan (opens full screen), a proportional bar of interior / terrace / pet house with the total | `models.json` |
| 7 | From an owner | Owner reviews for this model: verbatim excerpt, handover photo, full review on demand | `testimonials.json`, `OWNER_STORIES` in `home.js` |
| 8 | What the price covers | Included / customer prepares, the 20–30% budget guide, current offer | `settings.offer` |
| 9 | From order to move-in | Four steps with published durations; link to How We Build | `settings.timeline` |
| 10 | Materials and structure | Six specifications as an accordion with thumbnails | `materials.json` (by series) |
| 11 | FAQ | The series' own questions, then general ones (what is included, foundation, timeline, showroom); max 6 | `faqs.json` |
| 12 | Other homes | Model cards, same series first; a swipe row on small screens | `models.json` |
| 13 | Contact band | Shared `contactCta` | — |
| — | Mobile price bar | Price + LINE, fixed to the bottom on small screens once the summary card has scrolled away; hidden over the contact band | — |

## 2. Honesty rules carried over

- **Renders are labelled.** The Unwind 2 Bed 2 Bath and Alive 2 Bed 2 Bath galleries are `visualisation-suspected`. The mosaic shows a "Visualisation" badge and the lightbox adds a note.
- **Pending figures are marked.** Prices carry the existing "Price pending" badge. When the area parts do not add up to the usable area (Standard Type: 23 + 21 ≠ 43.5), or the area status is `pending-confirmation`, the total shows "Pending" with the reason as a tooltip. The free-installation radius and promotions are pending too.
- **No invented copy.** Room features are only published in English (1 Bed 2 Bath), so Thai pages leave that block out instead of showing a translation the client has not approved. The unverified claim "Our most popular model" is not shown.
- **Owner excerpts** reuse the verbatim excerpts checked by `tests/projects-check.mjs`.

## 3. Interaction and accessibility

- Without JavaScript, the photos and the plan are links to the full-size images, and the "View all" button stays hidden.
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
