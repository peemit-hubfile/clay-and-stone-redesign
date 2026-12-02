# Contact page v1

Replaces the placeholder for `/{th,en}/contact/`. Template: `src/pages/contact.js`. Styles: `src/styles/contact.css`. Behaviour: `src/scripts/contact.js`. Strings: the `contact` group (new) and the existing `form` group in `src/data/seed/i18n/{th,en}.json`.

Every "Book a consultation", "Visit the showroom" and "Book with the design team" button on the site lands here. The live page is a banner, the address, three contact lines and a Google Maps embed. The new page leads with the quickest ways to talk, then offers a short booking form for people who would rather be called back.

## 1. Structure

| # | Section | Content | Source |
|---|---|---|---|
| 1 | Header | Full-bleed photo (the live banner) under the header with a slow parallax and a soft dark gradient; breadcrumb, a letter-spaced "— Contact" line, a large light title ("Clay & Stone" kept on one line) and the lead in white; a frosted pill names the showroom and "Visits by appointment". The three channel cards overlap the photo's foot: **LINE** (ink, "Recommended"), **phone**, **email** | `settings.contact` |
| 2 | LINE message composer | One card. Left: tap answers (1 what you'd like to do, 2 when suits you, 3 design of interest, 4 optional name / province / note as icon pills with example placeholders). Right, on a dark panel: a phone showing the LINE chat with the message as it is being written, then **Send on LINE** and a note that the website stores nothing. The button opens `line.me/R/oaMessage/@claystone/?<message>`: LINE opens a chat with the official account with the text filled in, and the visitor presses send | `settings.contact.line`, `models.json` |
| 3 | Showroom | One card: name, address, "by appointment", **Directions in Google Maps**, **Copy**, free installation within 200 km (pending). Beside it a drawn map (CSS land, river, roads and a pulsing pin) with **Show map**, which swaps in the Google map only on request | `settings.contact.showroom`, `settings.offer` |
| 4 | Interiors and social | One even row: the three interior photos from the live contact page and a dark "Follow our work" tile (Facebook, Instagram, LINE) of the same height | live `/contact-us`, `settings.contact.social` |
| 5 | Closing promise | A dark band: the brand's third tagline ("Peace of mind… that lasts beyond delivery"; the first is already the footer statement) on the left, and on the right K. Pornsak's words about the consultation, his design and province, and a button back to the LINE composer | `settings.brand.taglines`, `testimonials.json` (t6), `components/owners.js` |

There is no closing contact band on this page; it would repeat the header.

### Coming from a design

The model pages' "Visit the showroom" button now links to `/contact/#book-<model-id>`. The script picks that design in the composer and scrolls to it. A hash is used instead of a query string so the static route and the smoke test's link check stay simple.

## 2. Decisions

- **Quiet, premium finish.** Light (200–300) headings with letter-spaced small caps above them; white sections separated by space and hairlines instead of grey bands; one long, low-contrast shadow for every floating card (new tokens `--shadow-soft` / `--shadow-lift`); slower, eased hover motion.

- **LINE instead of a web form.** The client's only channel is LINE. The official `oaMessage` link needs no server, no Messaging API setup and no stored data, and the team receives the message in the LINE OA chat they already use. (LINE Notify, once common for form alerts, was shut down in 2025.) A web form posting to LINE would need the Messaging API plus a backend or Make/Zapier.
- **Taps, not typing.** The first version was a nine-field form; it was replaced because it looked like work. Everything required is a chip; free text is optional.

- **LINE first.** It is the only channel where a buyer can send photos of their land, and the site already treats it as the primary action.
- **Radio chips, not a dropdown,** for the design of interest. All choices are visible in one glance (and the dropdown style was rejected on How We Build).
- **Click-to-load map.** Embedding Google Maps on load sends every visitor's request to Google and slows the page. The placeholder shows the address and a directions link; the iframe is created only on request.
- **No opening hours, no response-time promise.** Neither is published (`opening_hours: null`); the page says "by appointment" only.
- **Interior photos are not called "the showroom".** The live page shows them under the address, but nothing confirms they are the showroom unit.

## 3. Building it in Webflow

| Part | Webflow |
|---|---|
| Channel cards | Link blocks (`line.me`, `tel:`, `mailto:`). |
| LINE composer | Chips are Webflow radio buttons styled as pills inside a Form Block (no submit). ~40 lines of custom code (`src/scripts/contact.js`) build the message and update the button's `href`. Without it, the button links straight to the LINE account. |
| Preselect from `#book-<id>` | ~10 lines of custom code; optional. |
| Map on request | An Embed with a button that swaps in the iframe (or a static map image linking to Google Maps). |
| Copy address | Optional custom code; the address is on screen either way. |

## 4. Checks

- `tests/qa-smoke.mjs`: 32 routes × 2 viewports, 0 failures.
- `tests/a11y-check.mjs`: no axe violations (WCAG 2.2 AA rule set).
- Composer tested in the browser: answers update the preview and the button; the link decodes to the exact Thai/English message; `#book-unwind-loft` preselects Loft Type; Show map inserts the iframe; Copy appears only where the clipboard API exists.
- Checked at 1440 and 375 in TH and EN; no horizontal overflow.

## 5. Open items for the client

- Confirm `@claystone` is the LINE OA basic ID (the `oaMessage` link needs it) and that someone watches the OA chat.
- Showroom opening hours, if they want them shown.
- Whether the interior photos are the showroom unit.
- A domain email address instead of the Gmail address.
