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
const LIVE_BLOG = 'https://www.clayandstone.co.th';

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
        <a href="#faq"><span class="kn-index__num">${faqs.length}</span><span>${t('knowledge.stat_faq')}</span>${icon('arrow-down', { size: 16 })}</a>
        <a href="#videos"><span class="kn-index__num">${videos.length}</span><span>${t('knowledge.stat_video')}</span>${icon('arrow-down', { size: 16 })}</a>
        <a href="#articles"><span class="kn-index__num">${articles.length}</span><span>${t('knowledge.stat_article')}</span>${icon('arrow-down', { size: 16 })}</a>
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

  /* 03 Videos: episode cards; the player replaces a card only when it is pressed -------------------- */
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
    <ol class="kn-eps" role="list">
      ${videos.map((v, i) => html`
      <li class="kn-ep${i === 0 ? ' kn-ep--lead' : ''}">
        <a class="kn-ep__card" href="https://www.youtube.com/watch?v=${v.youtube_id}" rel="noopener" target="_blank" data-yt="${v.youtube_id}" data-yt-title="${t('knowledge.video_frame', { title: L(v.title) })}">
          <span class="kn-ep__num" aria-hidden="true">${String(v.order).padStart(2, '0')}</span>
          <span class="kn-ep__title">${L(v.title).replace(/^EP\.\s*\d+\s*:\s*/, '')}</span>
          <span class="kn-ep__play">${icon('play', { size: 14 })}${t('knowledge.video_play')}<span class="visually-hidden"> EP.${v.order} (${t('footer.new_tab')})</span></span>
        </a>
      </li>`)}
    </ol>
    <p class="kn-note">${icon('info', { size: 14 })}${t('knowledge.video_note')}</p>
  </div>
</section>`;

  /* 04 Articles ------------------------------------------------------------------------- */
  const article = html`
<section class="section kn-articles" id="articles" aria-labelledby="articles-title">
  <div class="container">
    <div class="kn-head">
      <div>
        <p class="kn-eyebrow"><span aria-hidden="true">—</span> Blog</p>
        <h2 class="kn-h2" id="articles-title">${t('knowledge.article_title')}</h2>
      </div>
      <p class="kn-head__lead">${t('knowledge.article_lead')}</p>
    </div>
    <ul class="kn-posts" role="list">
      ${articles.map((a, i) => {
        const card = cards[a.id];
        const excerpt = card ? L(card.excerpt) : null;
        return html`
      <li class="kn-post${i === 0 ? ' kn-post--lead' : ''}">
        <a class="kn-post__link" href="${LIVE_BLOG}/${lang}${a.legacy_path}" rel="noopener" target="_blank">
          <span class="kn-post__media">${card ? picture(card.cover, { alt: '', sizes: i === 0 ? '(min-width: 64em) 50vw, 92vw' : '(min-width: 64em) 25vw, 92vw' }) : ''}</span>
          <span class="kn-post__body">
            <span class="kn-post__meta"><span>${a.category}</span><time datetime="${a.date}">${dateFmt.format(new Date(a.date))}</time></span>
            <span class="kn-post__title">${L(a.title)}</span>
            ${excerpt ? html`<span class="kn-post__excerpt">${excerpt}</span>` : ''}
            <span class="kn-post__more">${t('knowledge.article_read')} ${icon('arrow-up-right', { size: 14 })}<span class="visually-hidden"> (${t('knowledge.article_ext')}, ${t('footer.new_tab')})</span></span>
          </span>
        </a>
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
