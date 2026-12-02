# Good to Know page v1

Replaces the placeholder for `/{th,en}/knowledge/`. Template: `src/pages/knowledge.js`. Styles: `src/styles/knowledge.css` (the FAQ list reuses `.faq--rich` from `process.css`). Behaviour: `src/scripts/knowledge.js`. Strings: the `knowledge` group in `src/data/seed/i18n/{th,en}.json`. Article covers and excerpts: `src/data/seed/article-cards.json`.

The live site spreads this content over an FAQ page, a YouTube channel and a blog. The new page gathers all three in one place, so a buyer can find an answer without leaving the site.

## 1. Structure

| # | Section | Content | Source |
|---|---|---|---|
| 1 | Header | Breadcrumb, "— Good to know", the title (Thai phrases kept whole), the lead, a **search** pill, and an index of three links with counts (16 questions, 7 videos, 5 articles) | `faqs.json`, `videos.json`, `articles.json` |
| 2 | FAQ | Left column (sticky on desktop): the title, **group buttons** with counts (All, Basics, Homes & price, Strength & warranty, Land, time & showroom), and an "Other questions?" card with LINE and phone. Right column: numbered questions; the first is open. Answers that are written as steps become a numbered list (`faqAnswer`). The search box in the header filters this list, opens the matches and shows a result count; with no match, a message offers **Clear search** and **Ask on LINE** | `faqs.json` (visible only) |
| 3 | Videos | Dark section, "Get to know modular homes in 7 episodes". EP 01 is a wide card; the other six fill two rows of four on desktop. Each card shows the episode number, the title and a **Play** pill | `videos.json` |
| 4 | Articles | A lead article (cover, category, date, excerpt) and four smaller cards. Each opens the article on the live blog in a new tab | `articles.json`, `article-cards.json` |
| 5 | Ask | A dark band, "Still can't find the answer?", with a button to the LINE composer on the contact page (`contact#book`) | — |

SEO: `BreadcrumbList` and `FAQPage` JSON-LD covering every published question.

## 2. Decisions

- **Four groups instead of nine topics.** The seed tags questions with nine topics, some with only one question. They are gathered in `GROUPS` (`knowledge.js`): `basics`; `homes` = homes, price, included; `strength` = strength, warranty; `site` = land, timeline, showroom. Changing a group is one line.
- **Search in the header.** It is the first thing a visitor with a specific question looks for. Typing scrolls the FAQ into view and opens the matching answers, so the answer is visible without another click.
- **No YouTube on page load (privacy and speed).** The cards are plain links with no thumbnails from YouTube. Pressing **Play** swaps in a `youtube-nocookie.com` player with autoplay. Without JavaScript the card opens the video on YouTube.
- **Articles link to the live blog.** The full articles are not migrated in this prototype. When the blog moves to Webflow, change `LIVE_BLOG` and the link becomes an internal CMS link.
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
