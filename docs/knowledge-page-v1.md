# Good to Know page v1

Replaces the placeholder for `/{th,en}/knowledge/`. Template: `src/pages/knowledge.js`. Styles: `src/styles/knowledge.css` (the FAQ list reuses `.faq--rich` from `process.css`). Behaviour: `src/scripts/knowledge.js`. Strings: the `knowledge` group in `src/data/seed/i18n/{th,en}.json`. Article covers and excerpts: `src/data/seed/article-cards.json`.

The live site spreads this content over an FAQ page, a YouTube channel and a blog. The new page gathers all three in one place, so a buyer can find an answer without leaving the site.

## 1. Structure

| # | Section | Content | Source |
|---|---|---|---|
| 1 | Header | Breadcrumb, "— Good to know", the title (Thai phrases kept whole), the lead, a **search** pill, and an index of three links with counts (16 questions, 7 videos, 5 articles) | `faqs.json`, `videos.json`, `articles.json` |
| 2 | FAQ | Left column (sticky on desktop): the title, **group buttons** with counts (All, Basics, Homes & price, Strength & warranty, Land, time & showroom), and an "Other questions?" card with LINE and phone. Right column: numbered questions; the first is open. Answers that are written as steps become a numbered list (`faqAnswer`). The search box in the header filters this list, opens the matches and shows a result count; with no match, a message offers **Clear search** and **Ask on LINE** | `faqs.json` (visible only) |
| 3 | Videos | (v1; replaced in v1.2, see section 5) Dark section, "Get to know modular homes in 7 episodes". EP 01 is a wide card; the other six fill two rows of four on desktop. Each card shows the episode number, the title and a **Play** pill | `videos.json` |
| 4 | Articles | A lead article (cover, category, date, excerpt) and four smaller cards. Each opens the article page `/knowledge/<slug>/` (v1.3; v1 opened the live blog) | `articles.json`, `article-cards.json` |
| 5 | Ask | A dark band, "Still can't find the answer?", with a button to the LINE composer on the contact page (`contact#book`) | — |

SEO: `BreadcrumbList` and `FAQPage` JSON-LD covering every published question.

## 2. Decisions

- **Four groups instead of nine topics.** The seed tags questions with nine topics, some with only one question. They are gathered in `GROUPS` (`knowledge.js`): `basics`; `homes` = homes, price, included; `strength` = strength, warranty; `site` = land, timeline, showroom. Changing a group is one line.
- **Search in the header.** It is the first thing a visitor with a specific question looks for. Typing scrolls the FAQ into view and opens the matching answers, so the answer is visible without another click.
- **No YouTube on page load (privacy and speed).** The cards are plain links with no thumbnails from YouTube. Pressing **Play** swaps in a `youtube-nocookie.com` player with autoplay. Without JavaScript the card opens the video on YouTube.
- **Articles open on our own article page** (v1.3, see section 5). v1 linked to the live blog in a new tab.
- **Progressive enhancement.** Without JavaScript every question is listed and the group buttons stay hidden (`hidden` is removed by the script).
- **Mobile.** The group buttons scroll sideways in one row. The "Other questions?" card moves below the list, so the questions come first. The video cards are two per row and the lead is full width.

## 3. Webflow build

| Part | Webflow |
|---|---|
| FAQ | CMS collection **FAQs** (question, answer rich text, group option, order, visible switch). Collection List with each item as a native Dropdown or a custom `details` embed |
| Group filter and search | Finsweet Attributes **CMS Filter** (`fs-cmsfilter-field` on the group buttons and the search input), or paste `src/scripts/knowledge.js` as a page script; it only needs the `data-*` attributes |
| Videos | CMS collection **Videos** (title, episode number, YouTube ID). The card is a link block; the click-to-play script sets the iframe `src` from the ID |
| Articles | CMS collection **Articles** (title, category, date, cover, excerpt, URL). First item gets the lead style via a Collection List with "Show 1 item", then a second list that skips 1 |
| JSON-LD | FAQPage built with a Collection List inside an embed, or with a Finsweet/JSON-LD app |

## 4. Open items

- The client to confirm whether every question in `faqs.json` is still current (several prices and timings come from the live site).
- English titles for the videos are translations; the videos themselves are in Thai.

## 5. v1.1–v1.3 (2026-12-02): richer videos and articles, article pages

Feedback: the page was too plain; articles needed details about each article, a list/grid view, and a more engaging video section.

| Part | Change |
|---|---|
| Header index | Each of the three links (questions, videos, articles) has a photo thumbnail, the count, the label and a one-line description |
| Videos | **Feature + reel** (v1.2, after the playlist layout was judged dull): the selected episode on a large 16:9 stage, with its details beside it (below on phones): a large outlined episode number, EP + topic, the title, **Play** and **Next: EP nn · title**. Below, every episode in a horizontal reel (4 across on desktop, 2.5 on tablets, 1.3 on phones) with prev/next arrows (`data-rail`); each card has the poster, a play mark, the number, topic and title, and the selected one is outlined and marked "Now showing". Pressing the stage, Play or a card loads that episode from `youtube-nocookie.com` with autoplay. No copy states the number of episodes, so new episodes need only a row in `videos.json`. Without JS every poster and card links to YouTube |
| Video posters | `VIDEO_POSTER` in `knowledge.js`: the site's own photos chosen per episode (finished home, half-built frame, steel frame, window, crane, the 1 Bed 2 Bath home, footings), so nothing loads from YouTube before play. A new episode without a poster falls back to the EP 1 photo. The client chose to keep these photos rather than YouTube thumbnails |
| Articles | Each card now shows the topic (`ARTICLE_TOPIC`, mapped to the FAQ groups because the live blog files every article as "Educated / Informative"), date, **reading time**, excerpt, the article's own **section headings** ("In this article", first 4 + "and n more") and the **author** (photo from `team.json`, name and role from the byline) |
| Grid / list | A toggle above the articles; the choice is remembered (`localStorage` `cs-kn-view`). Grid: the lead article wide with its outline, then four cards. List: one row per article with the cover, text and, on desktop, the outline in its own column; on phones a thumbnail beside the title |
| Data | `tools/seed/article-outline.mjs` reads `docs/source-archive/text/<lang>_blogs_<slug>.txt` and writes `outline`, `read_min`, `author_name`, `author_role` into `article-cards.json` (H2 headings verbatim; Thai 900 characters/min, English 220 words/min) |
| Article pages (v1.3) | Each card opens our own article page, `/knowledge/<slug>/` (`docs/article-page-v1.md`), not the live blog. The card's outline now comes from the article body (`article-bodies.json`), so it matches the page's contents list. The English "Knockdown house ideas" article, whose sections use smaller headings, now has an outline too |
