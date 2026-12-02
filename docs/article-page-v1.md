# Article page (v3)

Each article has its own page: `/{th,en}/knowledge/<slug>/`. Until now the article cards on the Good to Know page opened the client's live blog in a new tab. They now open this page.

| | File |
|---|---|
| Template | `src/pages/article.js` (`renderArticle`) |
| Styles | `src/styles/article.css` |
| Behaviour | `src/scripts/article.js` (loaded for `body.page-article`) |
| Strings | the `article` group in `src/data/seed/i18n/{th,en}.json`; the page also reuses `knowledge.read_min`, `outline_title`, `by` and `cat_*` |
| Article text | `src/data/seed/article-bodies.json`, built by `node tools/seed/article-content.mjs` |
| Routes | `src/pages/routes.js`: one route per article that has a body |

## 1. Layout (v3, 2026-12-02)

History:

- **v1 / v1.1** had a tinted header, three columns, a side panel, and cards and bands mixed into the text. It was judged dated.
- **v2** used one reading column with a centred title above the cover graphic. It was still judged dated, because the cover graphic repeats the title in its own lettering.
- **v3** keeps v2's reading column and replaces the header with a **full-width photo hero**.

| # | Part | Detail |
|---|---|---|
| 1 | Hero | **From 48em:** the photo fills the hero (`clamp(30rem, 72vh, 46rem)`, cropped to fill). It is darkened at the top for the breadcrumb and strongly at the bottom, where the topic (light timber), the title (up to 4rem, light, white) and the meta row (date · reading time · n sections) sit. **Phones:** the breadcrumb, then the photo full width (16:10), then the topic, title and meta in ink on white |
| 2 | Hero photo | The cover's **photo band only**, without the cover's title lettering. `tools/seed/article-hero.mjs` finds the band (rows that are not the light grey background) and crops it to `public/images/source/blog-hero/<article>.webp`. The "Knockdown house ideas" cover is a captioned collage, so that article uses a site photo of an Unwind home. Without a hero photo, the cover is cropped to its lower part (`.is-cover`) |
| 3 | Intro | In the 42rem reading column: the excerpt as a large light lead. Below it, a row between two rules with the author (photo, name, role) and **Share** (copy link, LINE, Facebook) |
| 4 | Body | 42rem wide, 18px, line height 1.85 for Thai. The first paragraph is larger. Each `h2` is numbered 01, 02… in timber above the heading. Quotes have a timber rule. Links are underlined in timber |
| 5 | Contents | **From 80em:** a sticky list left of the text that marks the section being read. **Below 80em:** a floating dark button at the bottom, "In this article · 3/7", that opens the list as a **bottom sheet** (`<dialog>`) |
| 6 | After the text | Share again and "All articles", then the author card |
| 7 | Homes in this article | The site's standard model cards |
| 8 | More to read | The next article large, three more as rows (v3.2), on a stone background |
| 9 | Contact band | `contactCta` |

**v3.1: content area.**

- **One frame.** The hero text, the contents list and the reading column share one left edge (`--ar-wrap`). Below 80em it is 42rem. From 80em it is 64rem: contents (14rem), a gap, then the 42rem column. The pair is centred as a unit, so wide screens no longer show a contents list adrift on the far left.
- **Contents list.** Numbered links sit on a thin vertical rail, and the section being read is marked on the rail in timber, in medium weight. There are no rules between items. The title is plain Thai with no letter-spacing or capitals. Thai text is never letter-spaced on this page.
- **Text.** It is a slightly softer ink (`#3a3738`); headings, bold and quotes stay full ink. Paragraph spacing is 1.3em. Sections are spaced 2.8em apart. The first paragraph is no longer enlarged, since the excerpt above it is already the lead.

**v3.2: header-wide frame, side rail, More to read.**

- **Frame as wide as the header.** From 80em, `--ar-wrap` is the header's width (`--container`). The text is three columns: contents (12–15rem) | text (42rem) | rail (13–16rem). The text sits centred between the side columns. Below 80em it is one 42rem column, as before.
- **Rail** (right column, 80em+). Reading progress ("อ่านแล้ว 42%" with a thin timber bar), share (copy link, LINE, Facebook) and a small "มีคำถามเรื่องบ้าน?" box with a LINE button. The share row under the byline is hidden there, since the rail carries it.
- **Side columns stop with the text.** The contents list and the rail are sticky inside wrappers (`.ar-side`) that span only the text's grid row. They therefore stop where the text ends and never run beside the share row, the author card or into the next section.
- **More to read.** The next article is large, with its title over its hero photo and "อ่านต่อ →". The other three are rows beside it, each with a photo, topic · reading time, title and a two-line excerpt (64em+). Whole cards are links. The photos are the clean hero crops, so no title appears twice. In the CMS this is two collection lists: one item, then three items with an offset of one.

Reading progress also still shows on the line under the header.

SEO: the title is `<article title> | Clay & Stone`, and the description is the excerpt. JSON-LD has a `BreadcrumbList` and a `BlogPosting` (headline, description, date, image, author, publisher).

## 2. CMS (Webflow)

The page maps onto a **Blog Posts** CMS collection one to one:

| Page part | CMS field |
|---|---|
| Title, slug, date, excerpt | Name, Slug, Date, Plain text |
| Hero photo | Image: "Hero image", a photo with no lettering. The cover (card image) stays a separate field |
| Topic | Option (or a reference to a Topics collection) |
| Reading time | Number (minutes) |
| Cover | Image |
| Author | Reference → Team (photo, name, role, credentials) |
| **Body** | **One Rich Text field**, with class `ar-rich` on the Rich Text element |
| Homes in this article | Multi-reference → Models (a collection list of model cards) |
| More to read | Two collection lists of Blog Posts, excluding the current one: the feature (limit 1), then rows (offset 1, limit 3) |

Rules that make the body work in a CMS:

- **No classes inside the body.** `article.css` styles `.ar-rich` by element only: `h2`, `h3`, `p`, `strong`, `a`, `blockquote`, `ul`, `ol`, `li`, `figure`, `img` and `figcaption`. What an editor types in Webflow's rich-text editor looks right.
- **Section numbers** come from a CSS counter on `h2`, so editors never type them.
- **Contents list.** The script gives each `h2` an id and builds both the side list and the bottom sheet from them. Paste `src/scripts/article.js` into the template's custom code.
- **Bold lead-ins.** A line such as "**Quick payback:**" followed by a paragraph is a normal bold paragraph.
- **Images.** Images in the body become `figure` elements, as Webflow outputs them.

The prototype renders the bodies from `article-bodies.json` to exactly this plain HTML. The same blocks can be exported as HTML for the CMS import.

## 3. Content

The text is the client's own, **verbatim**. `tools/seed/article-content.mjs` reads the archived live pages (`docs/source-archive/text/<lang>_blogs_<slug>.txt`) and turns each one into blocks:

| Block | Shape | HTML |
|---|---|---|
| `h2` | `{ t, id, text }` | `<h2>` |
| `h3` | `{ t, text }` | `<h3>` |
| `p` | `{ t, parts: [text \| { text, href, internal }] }` | `<p>` with links |
| `quote` | `{ t, text }` | `<blockquote>`: a short line that was in quotation marks on its own |
| `ul` | `{ t, items: [{ label?, parts }] }` | `<ul>`, where a "Label:" becomes `<strong>Label:</strong>` |
| `img` | `{ t, src, alt }` | `<figure>`, **only** once the image is in the local image pipeline (see 5) |

Parsing rules:

- The first image (the cover) and the social links after the title are skipped.
- A link joins the text before and after it. Thai adds a space only next to Latin letters or digits.
- Links to the live site become internal paths. For example, `products/unwind-series` becomes `homes/unwind-series`, `blogs/<slug>` becomes `knowledge/<slug>`, `contact-us` becomes `contact` and `process` becomes `how-we-build`. Other links open in a new tab.
- Some English articles use `####` as their sections. When an article has no `##`, those headings become sections.

**Homes in this article.** For the prototype, these are found from headings that name a home ("Loft Type", "1 Bed 2 Bath") or a size ("40-50 sqm", "Around 80 sqm", "120+ sqm"), using `homesIn()` in `article.js`. In the CMS this becomes the multi-reference field, chosen by the editor.

The Good to Know cards take their "In this article" outline from the same `h2` blocks, so the card and the page always match.

## 4. Behaviour (`src/scripts/article.js`)

- **Current section.** It is the last `h2` above 35% of the screen height. It updates on scroll, once per frame. The link gets `aria-current="location"`. On phones the button shows "n/total".
- **Bottom sheet.** It uses a native `<dialog>` with `showModal()`. Focus moves to the current section, and Escape, ✕ or the backdrop closes it. Focus then returns to the button.
- **Copy link.** It is hidden until the script confirms the Clipboard API is available. After a copy the button turns timber and its label, announced through `aria-live`, reads "Link copied" for 2s.
- **Without JavaScript** the text reads normally. There is no contents list, and the LINE and Facebook share links still work.

## 5. Open items

- **Inline images.** The articles' own photos, about five per article, are hosted only on the client's Webflow CDN. A body image shows once its file is in `public/images/source/` and the image manifest. Downloading them needs the client's go-ahead.
