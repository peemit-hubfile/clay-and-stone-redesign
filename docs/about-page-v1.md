# About page v1.1

Replaces the placeholder for `/{th,en}/about/`, the last placeholder route. Template: `src/pages/about.js`. Styles: `src/styles/about.css` (eyebrows and `.kn-h2` reuse `knowledge.css`). Behaviour: shared scripts only (parallax and the horizontal row in `main.js` / `rail.js`, scroll reveals in `motion.js`). Strings: the `about` group in `src/data/seed/i18n/{th,en}.json`. With this page, `routes.js` no longer uses `stub.js`; the file is kept for future placeholder routes.

The live About page has an intro, "What We Do" in four lines, three team portraits and a carousel of owner reviews. The new page keeps all of that content verbatim. It adds what makes the claims checkable: key facts from the seed, the three brand taglines as promises each backed by a published fact, and a closing invitation to meet the architects. Owners keep saying that this is what convinced them.

**v1.1** (feedback: "too plain; focus on good, easy UX; responsive"): an immersive photo header with two quick actions, a floating facts card, a story section (marked key phrases, captioned photos and a team badge), the promises rebuilt as three chapters with real evidence (plan, process photos, handover photo), the team as a dark band of three portraits with an owner's words, a swipeable row of owner cards, and "what to expect" at the showroom. A sticky in-page nav was tried and removed at the client's request.

## 1. Structure

| # | Section | Content | Source |
|---|---|---|---|
| 1 | Header | Full-bleed photo of a delivered Unwind 1 Bed 2 Bath (slow parallax, soft dark gradient) under the header. Over it: breadcrumb, "— About us", H1 "Clay & Stone" with the live subtitle "is a prefabricated home builder" (in English on both pages, as on the live site), and two actions: **Meet the team** (`#team`) and **Book a showroom visit** (`contact#book`). A caption names the design and province (links to the model page) | live `/about-us`, `project-galleries.json` |
| 1b | Key facts | A white card overlapping the photo's foot: **1 team** (architects, engineers and builders under one roof), **15+ years** (each director's experience), **5 provinces** (homes handed over, counted from the galleries), **5 years** (structural warranty). Four across on desktop, 2 × 2 below 1024 px | `team.json` credentials, `project-galleries.json`, `settings.offer.warranty` |
| 2 | Our story | "Designed and built by **one team**" (the phrase in timber with an underline) and the live founding paragraph with its key phrase marked (architects, engineers and construction specialists). Beside it: a Loft exterior with an interior card over it, each captioned with its design, and a floating badge with the three directors' faces, "Led by 3 architects · Meet the team" (`#team`). On phones the badge sits below the photos. In "What we hold to", an earlier version repeated one template (pill label, numeral on the photo, icon cards, a dashed module box) and was replaced. A gable diagram with three discipline cards and a "Homes Beyond Prefab" watermark were tried and removed at the client's request (they read as generic) | live `/about-us`, `team.json` |
| 3 | Three promises | Warm band, no visible section heading (kept for screen readers). Three chapters, each opening with a small "01  Design" label and the brand's tagline set large as a quotation, and each laid out for its own evidence: **01 Design**: a Loft interior photo beside the Loft floor plan (same design, usable area in the caption, links to the model), with the 3 × 6 m module text and a link to Our Homes. **02 Making and installing**: the live "What We Do" steps as four real process photos (3D layout, steel frame, crane, finished home) on a timeline labelled with the published timings (before you order, 60–90 days, delivered at ~70%, ~15 days); a swipe row on phones; link to How We Build. **03 After handover**: an owner's handover photo beside the warranty as plain figures (1 / 5 years), the direct after-sales line and her words; link to Good to Know | `settings.brand.taglines`, `settings.module_system`, `models.json`, `process-steps.json`, `settings.timeline`, `settings.offer.warranty`, `testimonials.json` (t5) |
| 4 | Our Team | **Dark band.** Title and a one-line lead, then the three directors as portraits side by side inside the content width, in `team.json` order (design, founder, construction, so the founder stands in the middle). Each portrait is greyscale under a warm multiply tone that evens out white and grey studio backdrops, 4 : 5 and capped at 32rem tall. Role and name sit over the photo's foot. Where a pointer can hover, the credentials rise on hover or keyboard focus (each card takes focus) and the shade deepens; on touch screens and phones the card becomes photo then text, with the credentials always shown below. Phones: a swipe row (focusable, as the other rows). The band closes with one full-width hairline, an owner's words about speaking directly with the company owner, and **Book with the design team** | `team.json`, `testimonials.json` (t4) |
| 5 | Owners | "What owners say about working with us": three cards (quote; avatar; name; design and province). The avatar is the owner's handover photo, else a photo of the design they built (no letter avatars: a Thai initial such as พ reads like a Latin W). Desktop (≥ 1024 px): three equal cards across the content width, no scroll container, so the card shadows are not clipped. Smaller screens: a swipe row aligned with the container, with room above and below for the shadows, and arrow buttons only when it overflows. The third card is the live page's online review: it exists in English only and is shown in English (with `lang="en"`) on the Thai page too, as on the live site; since its author is a showroom visitor not confirmed as an owner, it is labelled **Online review** instead of a design and province. No excerpt appears twice on the page. Link to Projects | `testimonials.json` (t3, t6, t1), `components/finder.js` (`photoOf`) |
| 6 | Showroom | A photo band (decorative, not the showroom; shaded from the left on desktop, from the top when stacked). "Talk to our architects in person at the showroom", set so it breaks only between its two phrases (`|` in the string). What to expect as a numbered row (01 a real show home, 02 the real materials, 03 an architect) between hairlines, three across from 768 px. A card: showroom name with a pin, address, a "Visits by appointment" pill, **Book a showroom visit** and **LINE** as two equal buttons, then directions and the phone number below a hairline | `settings.contact` |

The shared contact band is left out: section 6 already does its job, and does it in the page's own terms.

JSON-LD: `BreadcrumbList` and `AboutPage` (the site-wide `Organization` is already on every page).

## 2. Decisions

- **Verbatim where it exists.** Intro, subtitle, the four steps, the taglines, the warranty and after-sales lines, and the SEO title and description are the live site's own words. New copy is limited to headings, labels and the team lead.
- **Team as one set.** The client chose a dark band of three equal, full-height portraits over a founder-led layout. Earlier versions (a 3-column card grid; the founder large with the directors as a smaller pair) were replaced. That the "Khun Thep" owners mention is the founder is not stated anywhere on the page (it is not confirmed in the source).
- **Owner excerpts are checked.** Each excerpt must be a verbatim substring of the owner's quote in `testimonials.json`. The page drops any that is not, and `tests/about-check.mjs` checks them too. They are different excerpts from the ones on the homepage, Projects and Contact, chosen because they are about working with the team.
- **Team in English.** `team.json` has roles and credentials in Thai only (the live EN page shows Thai). The page uses **proposed English translations** (`TEAM_EN` in `about.js`) on the EN page and leaves the seed unchanged. They need approval.
- **Responsive.** Phones (< 768 px): the header fills most of the screen with both actions stacked; the facts are 2 × 2; the promises stack photo-first; each director is a small portrait beside name and role with credentials below, so the team takes about one screen instead of three; owner cards swipe; buttons go full width where they would otherwise wrap awkwardly. Tablets (768–1023 px): promises in two columns, the photo pair centred. Desktop (≥ 1024 px): facts four across, promises 6 : 5 alternating.
- **Emphasis without rewording.** The story's highlighted phrases (`story_title_em`, `intro_em`) must appear verbatim in the copy; the i18n script checks it and the page falls back to plain text if not.
- **Quick actions first.** The two most common next steps (who are these people, can I visit) are in the header, and each section ends in one clear link or button.
- **Photos.** Only completed-home photos with no poles or wires in frame (as on the homepage). The hero is from the 1 Bed 2 Bath gallery, the same house as the live page's share image, which is only 640 px wide.

## 3. Webflow notes

| Part | Build |
|---|---|
| Header, facts, promises, showroom | Static sections. The facts can be typed in; the province count would otherwise need a CMS count. |
| Team | CMS Collection "Team" (name, role TH/EN, credentials TH/EN as rich text, photo, order). |
| Owner excerpts | Fields on the existing "Testimonials" Collection: an "About excerpt" plain-text field, shown where filled. |
| Parallax, reveals | Webflow Interactions (scroll, move Y by −10%; fade-up on enter), or the same small scripts. |
| Owner row | A Collection List with horizontal overflow and scroll snap in custom CSS; the arrow buttons need the small rail script. |

## 4. Tests

- `tests/about-check.mjs` (new): TH/EN at 1440 and 390. Checks one h1 and the live intro, four facts, three chapters carrying the taglines, the Loft plan, four steps each with timing, photo alt and text, the warranty figures, every team member with photo, role and credentials (and no Thai left on the EN page), the team in `team.json` order with each portrait card focusable, at least four owner excerpts, each verbatim in the language it is shown in and none shown twice, at least two owner cards, the hero's two actions, the story badge (`#team`), the two marked phrases and two photo captions, the showroom card's three links, no overflow, and no console, page or request errors. Full-page screenshots go to `test-results/about/`. **All passing.**
- `tests/qa-smoke.mjs http://localhost:5173`: 32 routes × 2 viewports, 0 failures.
- `tests/a11y-check.mjs`: no axe violations (WCAG 2.2 AA rule set).
- `npm run seed:validate`: passes.

## 5. Needs approval or data

- The `about` strings that are new copy: `values_title`, the three value labels and links, `team_title`, `team_lead`, `clients_title`, the `visit_*` strings and the fact labels.
- The proposed English team roles and credentials (`TEAM_EN`).
- Republication consent for the owner reviews is still pending for all owners (as on the other pages).
- Not on the live page and not invented here: founding year, legal name, company history.
