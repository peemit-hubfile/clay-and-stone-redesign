# How We Build page v1

Replaces the placeholder for `/{th,en}/how-we-build/`. Template: `src/pages/process.js`. Styles: `src/styles/process.css`. Strings: the `process` group in `src/data/seed/i18n/{th,en}.json`. Who-does-what content: `src/data/seed/process-page.json` (new, hand-authored).

The live Process page has four steps with one sentence each. A buyer's real questions are what they have to do, when, how long it takes, and what happens to their land and budget. Those answers were already published, but scattered across FAQs and the offer settings. This page brings them together under each step.

## 1. Structure

| # | Section | Content | Source |
|---|---|---|---|
| 1 | Header | Breadcrumb, H1 "From plan to move-in", lead with the durations, a button to the steps and a consultation link; beside it a staggered 2×2 collage of the four real process photos with step tags. Below, a full-width dark band with the key numbers: 60–90 days in the factory, delivered at ~70%, ~15 days on site, 5-year structural warranty | `process-steps.json`, `settings.timeline`, `settings.offer.warranty` |
| 2 | Stepper: who does what | A tab bar drawn as a progress line with numbered dots (01 Design · 02 Production · 03 Delivery · 04 On-site · After handover), each with its duration. One card at a time: photo on the left; step label, duration chip, live title and text (verbatim), **What we do** (dark box) and **What you do** (light box) on the right; Previous / Next buttons, and on the last card "Book a consultation". ← / → / Home / End move between tabs; `#step-n` in the URL opens that step. A note below says durations are approximate | `process-steps.json`, `process-page.json`, `settings.timeline` |
| 4 | Before you start: land and budget | Two full-width rows with the same 5 : 7 frame, each side the same height. **Land** row: photo of a raised home | three facts with short headings and icons (crane/truck access and site assessment; elevated foundation for low-lying plots; the home can be moved later). **Budget** row: what the price includes and what you prepare (tiles) | a dark **estimate** panel (choose a design from five radio cards showing series, name and price; read house price, site work at +20–30% and the approximate total; a bar shows the 100 : 20–30 proportion; a note says it is a guideline, not a quote, and prices await confirmation) | `settings.offer`, `models.json`, FAQs |
| 5 | First-step CTA | Dark card: "Ready to start?", lead, Book a consultation (→ /contact) and LINE side by side; on the right, "In the first conversation" with three published points (tell the design team your needs; adjust the layout before ordering; book a showroom visit in Nonthaburi). A large outlined "01" sits behind the text | `process-steps.json` step 1, `faq-projects-06`, `faq-projects-07` |
| 6 | FAQ | Timeline, customisation, foundation and site survey, land types, relocation, what "move-in ready" includes, after-sales | `faqs.json` |
| 7 | Contact band | Shared `contactCta` | — |

JSON-LD: `BreadcrumbList` and `HowTo` (the four published steps, each with its anchor `#step-n`).

## 2. Content rules

- Every "we do / you do" line restates a published fact; `process-page.json` records the source of each.
- **One placement is a suggestion.** The site says the customer prepares the foundation and the external water and electricity, but not *when*. The page lists them under step 2 (during production, before the modules arrive) with a "pending" badge and a tooltip.
- The design phase has no published duration, so the page does not invent one (its tab reads "before ordering").

## 3. Building it in Webflow

| Part | Webflow |
|---|---|
| Header, land and budget, CTA | Static sections. |
| Stepper | Webflow's native **Tabs** component: Tabs Menu = the five tab links (dot, name, duration), Tabs Content = five panes with the card. Style the menu as a 5-column grid with a 2px line behind it; the filled part of the line is optional (it needs one line of custom code to follow the active tab). Webflow Tabs are static, so either type the five panes, or use a CMS Collection "Process steps" with Finsweet CMS Tabs. Fields: order, title, text, image, duration label, we-do (rich text), you-do (rich text). |
| Previous / Next buttons | Webflow Tabs have no built-in "next"; either leave them out or add a short script that clicks the neighbouring tab link. |
| "Pending" badge | A rich text span with a class, or an option field "timing confirmed" that toggles a badge element through conditional visibility. |
| Land card photo | An Image element at the top of the card with negative margins. |
| Budget estimate | Design picker: a Collection List of Models rendered as radio buttons (Webflow Form > Radio) styled as cards; the figures need ~20 lines of custom code (`src/scripts/estimate.js`) to recompute on change. Without the script, show one worked example (the cheapest design) as static text. |
| Included / prepare tiles | A flex-wrap list of small blocks; the "prepare" ones with a dashed timber border. |
| FAQ | A CMS Collection "FAQs" filtered by a multi-reference to this page, rendered as Webflow dropdowns or `details` in an embed. |

The prototype's stepper is ~60 lines (`src/scripts/stepper.js`, WAI-ARIA tabs pattern). Without JavaScript every step card is shown in order, so the page still works. In Webflow the native Tabs component gives the same keyboard behaviour.

## 4. Checks

- `tests/qa-smoke.mjs`: 32 routes × 2 viewports, 0 failures.
- `tests/a11y-check.mjs`: no axe violations (WCAG 2.2 AA rule set).
- `tests/process-check.mjs` (homepage process section): passes; its alt text now comes from the shared `PROCESS_ALT`.
- `tools/seed/validate-seed.mjs`: seed valid, including `process-page` → `process-steps` references.
- Checked by hand at 1440 and 375 in TH and EN: tab click, Next, ← / → / End, `#step-3` deep link, ARIA roles (tablist / tab / tabpanel), no horizontal overflow.

## 4c. Revision: land and budget

The first version was two plain lists. The land facts now have short headings and icons, and the budget card answers the real question, "how much will I spend in total?", with the published 20–30% guideline applied to each design. The design picker started as a native dropdown; it was replaced with radio cards because the dropdown rendered as a white system list over the dark card and hid the choices until opened.

## 4b. Revision: from long scroll to stepper

v1 listed every step one after another, each a tall block with a rail and a node, plus a separate photo strip and timeline track above. That was a lot of scrolling, step 1's drawing on white looked unfinished in a tall frame, and the three ways of showing the same four steps competed. The stepper replaces all three: the tab bar is the timeline, and each card puts one step's photo beside who does what, on one screen.

## 5. Open items for the client

- When the foundation and utility connections should be ready (the page suggests during production).
- How long the design phase usually takes, and the payment schedule after the first instalment.
- Whether the site survey happens before the contract or before delivery.
