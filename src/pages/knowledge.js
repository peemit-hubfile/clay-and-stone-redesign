// Good to Know (/knowledge/): every published FAQ (searchable, filterable by four
// groups), the seven-episode video series (YouTube loads only on play), the articles,
// and a closing "ask on LINE". See docs/knowledge-page-v1.md.
// Webflow: three CMS collections (FAQs, Videos, Articles); search/filter via Finsweet
// CMS Filter or the small script in src/scripts/knowledge.js.
import { html } from '../lib/html.js';
import { makeT, pick } from '../lib/content.js';
import { makePicture } from '../lib/picture.js';
import { page, href, SITE_URL } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { breadcrumb, faqAnswer } from '../components/ui.js';

// The seed's nine topics, gathered into four groups a visitor can scan.
const GROUPS = {
  basics: ['basics'],
  homes: ['homes', 'price', 'included'],
  strength: ['strength', 'warranty'],
  site: ['land', 'timeline', 'showroom'],
};
const groupOf = (topic) => Object.keys(GROUPS).find((g) => GROUPS[g].includes(topic)) ?? 'basics';

// Video posters: the site's own photos chosen per episode, so nothing loads from YouTube
// until a visitor presses play. Replace with the real video thumbnails when they are
// downloaded into the asset pipeline.
const VIDEO_POSTER = {
  'ep-1': '/images/source/unwind/694acd6b9cd45665704b6a7a_unwind-img-01.webp',
  'ep-2': '/images/source/unwind/694acd6b802a0ed904111e67_unwind-img-06.webp',
  'ep-3': '/images/source/process/69471406798f62cda028eef1_process-img-2.webp',
  'ep-4': '/images/source/unwind/694acd6bf5bd4a8396d40ad1_unwind-img-02.webp',
  'ep-5': '/images/source/process/6947140674a0c42e1ddd8700_process-img-3.webp',
  'ep-6': '/images/source/projects/6973bab42483e43311742af3_1bed-2bath-16.webp',
  'ep-7': '/images/source/process/694714063e7ac6bfe43e87fd_process-img-4.webp',
};
const FAQ_THUMB = '/images/source/unwind/694acd6b784db25ede0acc8d_unwind-img-03.webp';
// The live blog files every article under one category ("Educated / Informative"), so
// each is shown under the FAQ group it answers instead.
export const ARTICLE_TOPIC = {
  'prefab-homes-lifespan': 'strength',
  'modular-house-rainy-season-problems': 'strength',
  'modular-house-price': 'homes',
  'modular-vs-knockdown-house': 'basics',
  'knockdown-house-ideas': 'homes',
};
const OUTLINE_SHOWN = 4;

export function renderKnowledge({ lang, content, route }) {
  const t = makeT(content.i18n[lang]);
  const L = (v) => pick(v, lang).text;
  const picture = makePicture(content.images);
  const c = content.settings.contact;
  const faqs = content.faqs.filter((q) => q.visible !== false && L(q.question) && L(q.answer))
    .sort((a, b) => Object.keys(GROUPS).indexOf(groupOf(a.topic)) - Object.keys(GROUPS).indexOf(groupOf(b.topic)));
  const videos = [...content.videos].sort((a, b) => a.order - b.order);
  const cards = Object.fromEntries(content.articleCards.map((x) => [x.article_id, x]));
  const articles = content.articles.filter((a) => L(a.title));
  const dateFmt = new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const pad = (n) => String(n).padStart(2, '0');
  const epTitle = (v) => L(v.title).replace(/^EP\.\s*\d+\s*:\s*/, '');
  const ytUrl = (v) => `https://www.youtube.com/watch?v=${v.youtube_id}`;
  const lead = videos[0];
  // A new episode without a chosen poster falls back to a finished home.
  const posterOf = (v) => VIDEO_POSTER[v.id] ?? VIDEO_POSTER['ep-1'];

  /* 01 Header: title, search, counts ----------------------------------------------------- */
  const crumbs = [{ label: 'Clay & Stone', href: href(lang) }, { label: t('nav.knowledge'), href: href(lang, route.path) }];
  const hero = html`
<section class="kn-hero" aria-labelledby="kn-title">
  <div class="container">
    ${breadcrumb(crumbs, { lang })}
    <div class="kn-hero__grid">
      <div>
        <p class="kn-eyebrow"><span aria-hidden="true">—</span> ${t('knowledge.eyebrow')}</p>
        <h1 class="kn-hero__title" id="kn-title">${lang === 'th' ? t('knowledge.title').split(' ').map((ph, i) => html`${i ? ' ' : ''}<span class="nowrap">${ph}</span>`) : t('knowledge.title')}</h1>
        <p class="kn-hero__lead">${t('knowledge.lead')}</p>
        <div class="kn-search" role="search">
          <label class="visually-hidden" for="kn-q">${t('knowledge.search_label')}</label>
          ${icon('search', { size: 18 })}
          <input id="kn-q" type="search" placeholder="${t('knowledge.search_ph')}" autocomplete="off" data-kn-search>
        </div>
      </div>
      <nav class="kn-index" aria-label="${t('detail.jump_label')}">
        ${[
          ['faq', faqs.length, 'stat_faq', 'index_faq', FAQ_THUMB],
          ['videos', videos.length, 'stat_video', 'index_video', posterOf(videos[0])],
          ['articles', articles.length, 'stat_article', 'index_article', cards[articles[0]?.id]?.cover],
        ].map(([id, n, label, sub, img]) => html`
        <a href="#${id}">
          <span class="kn-index__thumb">${img ? picture(img, { alt: '', sizes: '6rem' }) : ''}</span>
          <span class="kn-index__num">${n}</span>
          <span class="kn-index__text"><strong>${t(`knowledge.${label}`)}</strong><span>${t(`knowledge.${sub}`)}</span></span>
          ${icon('arrow-down', { size: 16 })}
        </a>`)}
      </nav>
    </div>
  </div>
</section>`;

  /* 02 FAQ: group filter beside the list; search narrows both --------------------------------- */
  const counts = Object.fromEntries(Object.keys(GROUPS).map((g) => [g, faqs.filter((q) => groupOf(q.topic) === g).length]));
  const faq = html`
<section class="section faq faq--rich kn-faq" id="faq" aria-labelledby="faq-title" data-kn-faq>
  <div class="container faq__grid">
    <div class="faq__side">
      <h2 class="kn-h2" id="faq-title">${t('knowledge.faq_title')}</h2>
      <div class="kn-cats" role="group" aria-label="${t('knowledge.faq_title')}" data-kn-cats hidden>
        <button type="button" class="kn-cat" aria-pressed="true" data-cat="all"><span>${t('knowledge.cat_all')}</span><span class="kn-cat__n">${faqs.length}</span></button>
        ${Object.keys(GROUPS).map((g) => html`<button type="button" class="kn-cat" aria-pressed="false" data-cat="${g}"><span>${t(`knowledge.cat_${g}`)}</span><span class="kn-cat__n">${counts[g]}</span></button>`)}
      </div>
      <aside class="faq-help" aria-labelledby="kn-help-title">
        <p class="faq-help__title" id="kn-help-title">${t('process.faq_more_title')}</p>
        <p class="faq-help__lead">${t('process.faq_more_lead')}</p>
        <div class="faq-help__actions">
          <a class="btn btn--primary btn--sm" href="${c.line.href}" rel="noopener" data-track="click_line">${icon('chat', { size: 16 })}${t('cta.line')}</a>
          <a class="btn btn--ghost btn--sm" href="${c.phone.href}" data-track="click_phone">${icon('phone', { size: 16 })}${c.phone.display}</a>
        </div>
      </aside>
    </div>
    <div>
      <p class="kn-results" aria-live="polite" data-kn-results data-template="${t('knowledge.results')}"></p>
      <div class="faq__list">
        ${faqs.map((q, i) => html`
        <details class="faq__item" data-cat="${groupOf(q.topic)}" data-text="${`${L(q.question)} ${L(q.answer)}`.toLowerCase()}"${i === 0 ? html` open` : ''}>
          <summary><span class="faq__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3>${L(q.question)}</h3>${icon('chevron-down')}</summary>
          <div class="faq__answer">${faqAnswer(L(q.answer))}</div>
        </details>`)}
      </div>
      <div class="kn-empty" data-kn-empty hidden>
        <p>${t('knowledge.no_results')}</p>
        <div class="kn-empty__actions">
          <button type="button" class="btn btn--ghost btn--sm" data-kn-clear>${t('knowledge.clear')}</button>
          <a class="btn btn--primary btn--sm" href="${href(lang, 'contact')}#book">${icon('chat', { size: 16 })}${t('knowledge.ask_cta')}</a>
        </div>
      </div>
    </div>
  </div>
</section>`;

  /* 03 Videos: the selected episode large (stage + its details), then every episode in
     a rail with arrows. Works for any number of episodes. ------------------------------ */
  const topicOf = (v) => t(`knowledge.cat_${groupOf(v.topic)}`);
  const video = html`
<section class="section kn-videos" id="videos" aria-labelledby="videos-title">
  <div class="container">
    <div class="kn-head kn-head--light">
      <div>
        <p class="kn-eyebrow"><span aria-hidden="true">—</span> YouTube</p>
        <h2 class="kn-h2" id="videos-title">${t('knowledge.video_title')}</h2>
      </div>
      <p class="kn-head__lead">${t('knowledge.video_lead')}</p>
    </div>
    <div class="kn-cinema" data-kn-player data-yt-tpl="${t('knowledge.video_frame', { title: '{title}' })}">
      <div class="kn-feature">
        <div class="kn-stage" data-kn-stage>
          <a class="kn-stage__poster" href="${ytUrl(lead)}" rel="noopener" target="_blank" data-kn-poster>
            <span class="kn-stage__img">${picture(posterOf(lead), { alt: '', sizes: '(min-width: 64em) 62vw, 100vw' })}</span>
            <span class="kn-stage__play" aria-hidden="true">${icon('play', { size: 28 })}</span>
            <span class="visually-hidden">${t('knowledge.video_play')}: <span data-kn-f-title>${epTitle(lead)}</span> (${t('footer.new_tab')})</span>
          </a>
        </div>
        <div class="kn-feature__info" aria-live="polite">
          <p class="kn-feature__num" aria-hidden="true" data-kn-f-num>${pad(lead.order)}</p>
          <p class="kn-feature__meta"><span>EP <span data-kn-f-ep>${pad(lead.order)}</span></span><span data-kn-f-topic>${topicOf(lead)}</span></p>
          <p class="kn-feature__title" data-kn-f-title>${epTitle(lead)}</p>
          <div class="kn-feature__actions">
            <button type="button" class="btn btn--light btn--rect" data-kn-play hidden>${icon('play', { size: 16 })}${t('knowledge.video_play')}</button>
            <button type="button" class="kn-feature__next" data-kn-next hidden><span>${t('knowledge.video_next')}</span><span data-kn-next-title></span>${icon('arrow-right', { size: 16 })}</button>
          </div>
        </div>
      </div>
      <div class="kn-reel" data-rail>
        <div class="kn-reel__bar">
          <div class="kn-reel__arrows" data-rail-controls hidden>
            <button type="button" class="rail-btn" data-rail-prev aria-controls="kn-reel">${icon('arrow-left', { size: 20 })}<span class="visually-hidden">${t('knowledge.video_prev')}</span></button>
            <button type="button" class="rail-btn" data-rail-next aria-controls="kn-reel">${icon('arrow-right', { size: 20 })}<span class="visually-hidden">${t('knowledge.video_more')}</span></button>
          </div>
        </div>
        <ol class="kn-reel__track" id="kn-reel" role="list" tabindex="0" aria-label="${t('knowledge.video_list')}" data-rail-track>
          ${videos.map((v, i) => html`
          <li>
            <a class="kn-ep" href="${ytUrl(v)}" rel="noopener" target="_blank" data-ep="${v.youtube_id}" data-ep-order="${pad(v.order)}" data-ep-title="${epTitle(v)}" data-ep-topic="${topicOf(v)}"${i === 0 ? html` aria-current="true"` : ''}>
              <span class="kn-ep__thumb">
                ${picture(posterOf(v), { alt: '', sizes: '(min-width: 64em) 20rem, (min-width: 48em) 40vw, 75vw' })}
                <span class="kn-ep__icon" aria-hidden="true">${icon('play', { size: 14 })}</span>
                <span class="kn-ep__now" aria-hidden="true">${t('knowledge.video_now')}</span>
              </span>
              <span class="kn-ep__num" aria-hidden="true">${pad(v.order)}</span>
              <span class="kn-ep__body">
                <span class="kn-ep__topic">${topicOf(v)}</span>
                <span class="kn-ep__title"><span class="visually-hidden">EP ${v.order}: </span>${epTitle(v)}</span>
              </span>
              <span class="visually-hidden"> (${t('footer.new_tab')})</span>
            </a>
          </li>`)}
        </ol>
      </div>
    </div>
    <p class="kn-note">${icon('info', { size: 14 })}${t('knowledge.video_note')}</p>
  </div>
</section>`;

  /* 04 Articles ------------------------------------------------------------------------- */
  const article = html`
<section class="section kn-articles" id="articles" aria-labelledby="articles-title">
  <div class="container">
    <div class="kn-head kn-head--tools">
      <div>
        <p class="kn-eyebrow"><span aria-hidden="true">—</span> Blog</p>
        <h2 class="kn-h2" id="articles-title">${t('knowledge.article_title')}</h2>
        <p class="kn-head__lead">${t('knowledge.article_lead')}</p>
      </div>
      <div class="kn-view" role="group" aria-label="${t('knowledge.view_label')}" data-kn-view hidden>
        <button type="button" class="kn-view__btn" data-view="grid" aria-pressed="true">${icon('grid', { size: 18 })}<span>${t('knowledge.view_grid')}</span></button>
        <button type="button" class="kn-view__btn" data-view="list" aria-pressed="false">${icon('list', { size: 18 })}<span>${t('knowledge.view_list')}</span></button>
      </div>
    </div>
    <ul class="kn-posts" role="list" data-view="grid" data-kn-posts>
      ${articles.map((a, i) => {
        const card = cards[a.id];
        const excerpt = card ? L(card.excerpt) : null;
        const bodyOf = content.articleBodies.find((x) => x.article_id === a.id)?.body?.[lang] ?? [];
        const outline = bodyOf.filter((b) => b.t === 'h2').map((b) => b.text.replace(/^\d+\.\s*/, ''));
        const mins = card?.read_min?.[lang];
        const author = content.team.find((x) => x.id === a.author_id);
        const authorName = card?.author_name?.[lang];
        const url = href(lang, `knowledge/${a.slug}`);
        const topic = ARTICLE_TOPIC[a.id];
        return html`
      <li class="kn-post${i === 0 ? ' kn-post--lead' : ''}">
        <article class="kn-post__card" aria-labelledby="post-${a.id}">
          <a class="kn-post__media" href="${url}" tabindex="-1" aria-hidden="true">
            ${card ? picture(card.cover, { alt: '', sizes: i === 0 ? '(min-width: 64em) 58vw, 92vw' : '(min-width: 64em) 28vw, (min-width: 48em) 45vw, 92vw' }) : ''}
            ${mins ? html`<span class="kn-post__time">${icon('clock', { size: 14 })}${t('knowledge.read_min', { n: mins })}</span>` : ''}
          </a>
          <div class="kn-post__body">
            <p class="kn-post__meta">${topic ? html`<span class="kn-post__topic">${t(`knowledge.cat_${topic}`)}</span>` : ''}<time datetime="${a.date}">${dateFmt.format(new Date(a.date))}</time></p>
            <h3 class="kn-post__title" id="post-${a.id}"><a href="${url}">${L(a.title)}</a></h3>
            ${excerpt ? html`<p class="kn-post__excerpt">${excerpt}</p>` : ''}
            ${outline.length ? html`
            <div class="kn-post__outline">
              <p class="kn-post__outline-title">${t('knowledge.outline_title')} <span>${t('knowledge.outline_n', { n: outline.length })}</span></p>
              <ol role="list">${outline.slice(0, OUTLINE_SHOWN).map((h) => html`<li>${h}</li>`)}</ol>
              ${outline.length > OUTLINE_SHOWN ? html`<p class="kn-post__outline-more">${t('knowledge.outline_more', { n: outline.length - OUTLINE_SHOWN })}</p>` : ''}
            </div>` : ''}
            <div class="kn-post__foot">
              ${authorName ? html`<p class="kn-post__author">${author?.photo ? html`<span class="kn-post__avatar">${picture(author.photo, { alt: '', sizes: '2.5rem' })}</span>` : ''}<span><span class="visually-hidden">${t('knowledge.by')} </span><strong>${authorName}</strong><span>${card.author_role?.[lang] ?? ''}</span></span></p>` : ''}
              <span class="kn-post__more" aria-hidden="true">${t('knowledge.article_read')} ${icon('arrow-right', { size: 14 })}</span>
            </div>
          </div>
        </article>
      </li>`;
      })}
    </ul>
  </div>
</section>`;

  /* 05 Ask ---------------------------------------------------------------------------- */
  const ask = html`
<section class="kn-ask" aria-labelledby="ask-title">
  <div class="container kn-ask__inner">
    <div>
      <h2 class="kn-ask__title" id="ask-title">${t('knowledge.ask_title')}</h2>
      <p class="kn-ask__lead">${t('knowledge.ask_lead')}</p>
    </div>
    <a class="btn btn--light btn--rect" href="${href(lang, 'contact')}#book" data-track="click_contact">${icon('chat', { size: 18 })}${t('knowledge.ask_cta')}</a>
  </div>
</section>`;

  /* SEO: breadcrumb + FAQPage (every published question) ---------------------------------- */
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.label, item: `${SITE_URL}${x.href}` })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((q) => ({ '@type': 'Question', name: L(q.question), acceptedAnswer: { '@type': 'Answer', text: L(q.answer) } })) },
  ];

  return page({
    lang, content, path: route.path, bodyClass: 'page-knowledge',
    title: t('knowledge.seo_title'), description: t('knowledge.seo_desc', { n: faqs.length }),
    body: [hero, faq, video, article, ask],
    jsonLd,
  });
}
