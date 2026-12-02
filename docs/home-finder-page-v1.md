# Home Finder page v1

Replaces the placeholder for `/{th,en}/home-finder/`. Template: `src/pages/finder.js`. Styles: `src/styles/finder.css`. The finder itself is now a shared component, `src/components/finder.js`, used by both this page and the homepage section (`#finder`). Behaviour: `src/scripts/finder-ui.js` (engine unchanged: `finder-engine.js`). Strings: the new `finder_page` group and three new keys in `finder` in `src/data/seed/i18n/{th,en}.json`.

Every "Home Finder" link in the header's Homes panel and in the mobile menu lands here. The homepage already holds the full finder, so this page is not a second copy with a different look. It gives the finder room, and it answers the questions a careful buyer asks next: how did you pick these, what can't this tool know, and how else can I choose?

## 1. Structure

| # | Section | Content | Source |
|---|---|---|---|
| 1 | Header | Breadcrumb (Home › Homes › Home Finder), "— Home Finder", H1 (the finder's own title, Thai phrases kept whole), the lead; beside it three facts: 4 questions with the last optional, about a minute, no name or phone needed. Kept short, so the first question is above the fold at 1440 × 900 | `finder.intro`, `finder.questions` |
| 2 | Finder | The homepage component (live strip of the five homes, then four steps, then results). On this page the strip gets a small "The homes in the running" heading, and "How are homes recommended?" links to section 3 instead of opening a disclosure | `components/finder.js` |
| 3 | How it works | Left (sticky on desktop): the title, the published disclaimer, and three principles (must match: bedrooms and budget; helps the ranking: use and priority; order: most matches, then lower price, at most 3). Right: one disclosure per question (the first one open). Each answer lists its rules with a tag (**Must match** / **Ranks higher** / **Note**), the rule's own reason text and how many homes pass it ("3 of 5 homes") | `finder.json` effects, run against `models.json` with the engine's `test()` at build time |
| 3b | What the finder can't tell you | Your plot (crane or truck access, site survey), your total budget (VAT included; foundation, utilities and site work +20–30%), changes to a design (architects adapt layouts, add modules). Button: **Book with the design team** (`contact#book`) | `finder.results.always_note`, budget question `help`, `finder.results.no_match.text` |
| 4 | Other ways to choose | Three cards: See all homes (`/homes/`), Compare homes (`/compare/`, the floor plan as its picture), See completed homes (`/projects/`, with the province count) | `models.json`, `project-galleries.json` |
| 5 | Contact band | Shared `contactCta` | — |

JSON-LD: `BreadcrumbList`.

## 2. New finder behaviour

| Where | What |
|---|---|
| Page and homepage | **Compare these n**: with two or more results (or close matches), a link opens them on the Compare page, `compare/#m=id,id(,id)`. The Compare page already reads that hash. |
| Page only | **Answers in the address.** Results write `#use=…&space=…&budget=…(&priority=…)` with `history.replaceState` (no new history entries). On load, a valid hash ticks the answers and shows the results in place: no focus move, no scroll, no analytics event. If a required answer is missing, the finder opens at that step. Unknown keys (for example `#how`) are ignored. **Edit answers** and **Start again** clear the hash. |
| Page only | **Copy link to these results** (only where `navigator.clipboard` exists). Copies the address and announces "Link copied" in a `role="status"` line. The homepage leaves its `#finder` anchor alone, so it has neither. |

The variant is set in the component (`variant: 'page'`), which passes `syncUrl` and `share` in the finder's JSON payload. The script reads them; there is no second script.

## 3. Decisions

- **Explain the rules from the data, not from copy.** The rules section is generated from the same `finder.json` effects the engine runs, and the counts use the engine's own `test()`. When a rule or a model changes, the explanation changes with it.
- **Counts, not scores.** "3 of 5 homes" shows how strongly each answer narrows the field. There are still no percentages (docs/home-finder-v2.md §3).
- **Honest limits, in the buyer's terms.** The finder knows nothing about the plot, the full budget or custom changes. The page says so in three published sentences and points to the design team.
- **The finder stays the first thing on the page.** The header is one band with no photograph; the explanation and the alternatives follow the tool instead of preceding it.
- **One component.** The homepage section and this page render the same markup from `components/finder.js`; `HOME_PHOTOS` (the real completed-home photo per model) moved there too and the homepage imports it.
- **Thai tracking.** The small uppercase labels on this page (`.finder__live-title`, `.hf-q__short`) use almost no letter-spacing in Thai, which has no capitals.

## 4. Webflow notes

| Part | Build |
|---|---|
| Header, How it works, other ways | Static sections. The rule rows can be typed in once; or a CMS Collection "Finder rules" (question, answer, type, reason) with a filtered list per question. The "n of 5 homes" counts would then be typed or dropped. |
| Finder | The same embed as the homepage (script + JSON payload); set `syncUrl` and `share` to `true` in the payload on this page. |
| Disclosures | Native `<details>` in an Embed, or Webflow's Dropdown styled as an accordion. |

## 5. Tests

- `tests/finder-page-check.mjs` (new): TH/EN at 1440 and 390. Checks: first question above the fold (desktop), rules for every question and a line per answer, results with answers in the address, compare link, copy-link button, focus moves to results, reload restores the same results without taking focus, Edit clears the address and keeps answers, `#how` does not restore, no-match path, no overflow, no console or page errors. Also checks that the homepage finder still works, offers Compare, has no copy-link and leaves `#finder` alone. Full-page screenshots go to `test-results/finder-page/`. **All passing.**
- `tests/qa-smoke.mjs http://localhost:5173`: 32 routes × 2 viewports, 0 failures.
- `tests/a11y-check.mjs`: no axe violations (WCAG 2.2 AA rule set) on any route.
- `npm run seed:validate`: passes (i18n parity included).

## 6. Copy needing approval

- All `finder_page` strings and the three new `finder` keys (`compare_n`, `share`, `copied`) are new UI copy, TH and EN.
- The principles restate the engine's behaviour; the limits reuse published sentences verbatim.
