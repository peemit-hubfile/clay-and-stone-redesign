// Article page (/knowledge/<slug>/), v2: docs/article-page-v1.md. The text is the client's
// own, verbatim (src/data/seed/article-bodies.json, built by tools/seed/article-content.mjs).
//
// Built to map onto a Webflow CMS template one to one:
//   Hero     the title, topic, date, reading time over a full-width photo → CMS fields;
//            the photo is the "Hero image" field (the cover's photo band, without the
//            cover's title lettering: tools/seed/article-hero.mjs)
//   Intro    the excerpt as the lead, author, share
//   Body     → ONE rich-text element (.ar-rich): plain h2 / h3 / p / blockquote / ul /
//              figure, no classes inside. Section numbers come from a CSS counter; the
//              contents list is built in the browser from the h2s (src/scripts/article.js).
//   After    share row, author, homes mentioned (multi-reference), more articles
//            (collection list), the contact band.
import { html } from '../lib/html.js';
import { makeT, pick } from '../lib/content.js';
import { makePicture } from '../lib/picture.js';
import { page, href, SITE_URL } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { breadcrumb, contactCta, modelCard } from '../components/ui.js';
import { ARTICLE_TOPIC } from './knowledge.js';

export function renderArticle({ lang, content, route }) {
  const t = makeT(content.i18n[lang]);
  const L = (v) => pick(v, lang).text;
  const picture = makePicture(content.images);
  const a = route.article;
  const card = content.articleCards.find((x) => x.article_id === a.id);
  const blocks = content.articleBodies.find((x) => x.article_id === a.id)?.body?.[lang] ?? [];
  const author = content.team.find((x) => x.id === a.author_id);
  const authorName = card?.author_name?.[lang];
  const authorRole = card?.author_role?.[lang];
  const title = L(a.title);
  const excerpt = card ? L(card.excerpt) : null;
  const topic = ARTICLE_TOPIC[a.id];
  const mins = card?.read_min?.[lang];
  const dateFmt = new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const url = `${SITE_URL}${href(lang, route.path)}`;

  /* Body: the rich text exactly as a CMS editor would hold it ------------------------------ */
  const runs = (parts) => parts.map((p) => {
    if (typeof p === 'string') return p;
    if (p.internal) return html`<a href="${href(lang, p.href)}">${p.text}</a>`;
    return html`<a href="${p.href}" rel="noopener" target="_blank">${p.text}</a>`;
  });
  const isLocal = (src) => Boolean(content.images[src]);
  const rich = blocks.map((b) => {
    switch (b.t) {
      case 'h2': return html`<h2>${b.text}</h2>`;
      case 'h3': return html`<h3>${b.text}</h3>`;
      case 'quote': return html`<blockquote>${b.text}</blockquote>`;
      case 'ul': return html`<ul>${b.items.map((i) => html`<li>${i.label ? html`<strong>${i.label}:</strong> ` : ''}${runs(i.parts)}</li>`)}</ul>`;
      // Inline images show once they are in the local image pipeline.
      case 'img': return isLocal(b.src) ? html`<figure>${picture(b.src, { alt: b.alt, sizes: '(min-width: 48em) 42rem, 100vw' })}</figure>` : '';
      default: {
        // A short line ending in ":" is a bold lead-in, as an editor would type it.
        const only = b.parts.length === 1 && typeof b.parts[0] === 'string' ? b.parts[0] : null;
        return only && only.length < 40 && /[:：]$/.test(only) ? html`<p><strong>${only}</strong></p>` : html`<p>${runs(b.parts)}</p>`;
      }
    }
  });

  // Homes the article talks about (in the CMS: a multi-reference field). Here they are
  // found from headings that name a home ("Loft Type") or a size ("40-50 sqm").
  const unwind = content.models.filter((m) => m.series_id === 'unwind');
  const homesIn = (text) => {
    const named = unwind.filter((m) => new RegExp(`(^|[^\\d])${m.name.en.replace(/ /g, '\\s*')}`, 'i').test(text));
    if (named.length) return named.slice(0, 1);
    if (!/ตร\.ม|sqm/i.test(text)) return [];
    const n = (text.match(/\d+/g) ?? []).map(Number);
    if (!n.length) return [];
    const [lo, hi] = n.length > 1 ? [n[0] - 3, n[1] + 3] : /\+|ขึ้นไป|more|above/i.test(text) ? [n[0] - 3, Infinity] : [n[0] - 8, n[0] + 8];
    return unwind.filter((m) => m.area_sqm.usable >= lo && m.area_sqm.usable <= hi);
  };
  const homes = [...new Set(blocks.filter((b) => b.t === 'h2' || b.t === 'h3').flatMap((b) => homesIn(b.text)))];

  /* Share: copy link (shown by the script), LINE, Facebook --------------------------------- */
  const share = (where) => html`
<div class="ar-share ar-share--${where}" role="group" aria-label="${t('article.share')}">
  <span class="ar-share__label" aria-hidden="true">${t('article.share')}</span>
  <button type="button" class="ar-share__btn" data-ar-copy data-done="${t('article.copied')}" hidden>${icon('link', { size: 18 })}<span class="visually-hidden" data-ar-copy-label aria-live="polite">${t('article.copy')}</span></button>
  <a class="ar-share__btn" href="https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}" rel="noopener" target="_blank" data-track="share_line_${where}">${icon('chat', { size: 18 })}<span class="visually-hidden">${t('article.share_line')} (${t('footer.new_tab')})</span></a>
  <a class="ar-share__btn" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" rel="noopener" target="_blank" data-track="share_facebook_${where}">${icon('facebook', { size: 18 })}<span class="visually-hidden">${t('article.share_facebook')} (${t('footer.new_tab')})</span></a>
</div>`;

  const crumbs = [
    { label: 'Clay & Stone', href: href(lang) },
    { label: t('nav.knowledge'), href: href(lang, 'knowledge') },
    { label: title, href: href(lang, route.path) },
  ];

  /* Hero: the title over a full-width photo (phones: photo, then the title) -------------- */
  // `hero` is the photo alone (tools/seed/article-hero.mjs); without one, the cover is
  // cropped to its photo band.
  const heroSrc = card?.hero ?? card?.cover;
  const sectionCount = blocks.filter((b) => b.t === 'h2').length;
  const head = html`
<header class="ar-hero">
  ${heroSrc ? html`<div class="ar-hero__media${card?.hero ? '' : ' is-cover'}">${picture(heroSrc, { alt: '', sizes: '100vw', priority: true })}</div>` : ''}
  <div class="ar-hero__inner">
    ${breadcrumb(crumbs, { lang })}
    <div class="ar-hero__text">
      ${topic ? html`<p class="ar-hero__topic">${t(`knowledge.cat_${topic}`)}</p>` : ''}
      <h1 class="ar-hero__title">${title}</h1>
      <p class="ar-hero__meta"><time datetime="${a.date}">${dateFmt.format(new Date(a.date))}</time>${mins ? html`<span>${t('knowledge.read_min', { n: mins })}</span>` : ''}${sectionCount > 1 ? html`<span>${t('knowledge.outline_n', { n: sectionCount })}</span>` : ''}</p>
    </div>
  </div>
</header>`;
  const intro = html`
<div class="ar-col ar-intro">
  ${excerpt ? html`<p class="ar-lead">${excerpt}</p>` : ''}
  <div class="ar-byline">
    ${authorName ? html`
    <p class="ar-byline__who">
      ${author?.photo ? html`<span class="ar-avatar">${picture(author.photo, { alt: '', sizes: '3rem' })}</span>` : ''}
      <span><span class="visually-hidden">${t('knowledge.by')} </span><strong>${authorName}</strong>${authorRole ? html`<span class="ar-byline__role">${authorRole}</span>` : ''}</span>
    </p>` : ''}
    ${share('top')}
  </div>
</div>`;

  /* Body with its contents list -------------------------------------------------------------- */
  // The list is filled by the script from the body's h2s: beside the text on wide screens,
  // a bottom sheet opened from a floating button on narrower ones.
  const toc = html`
<div class="ar-side ar-side--toc">
<nav class="ar-toc" aria-labelledby="ar-toc-title" data-ar-toc hidden>
  <p class="ar-toc__title" id="ar-toc-title">${t('knowledge.outline_title')}</p>
  <ol class="ar-toc__list" data-ar-toc-list></ol>
</nav>
</div>
<div class="ar-col ar-rich" data-ar-rich>${rich}</div>
<div class="ar-side ar-side--rail">
<aside class="ar-rail" aria-label="${t('article.rail_label')}">
  <div class="ar-progress" aria-hidden="true">
    <p class="ar-progress__text"><span>${t('article.progress')}</span><strong data-ar-pct>0%</strong></p>
    <span class="ar-progress__bar"><span data-ar-bar></span></span>
  </div>
  ${share('rail')}
  <div class="ar-ask">
    <p class="ar-ask__title">${t('article.ask_title')}</p>
    <p class="ar-ask__lead">${t('article.ask_lead')}</p>
    <a class="ar-ask__btn" href="${content.settings.contact.line.href}" rel="noopener" target="_blank" data-track="click_line">${icon('chat', { size: 18 })}${t('cta.line')}<span class="visually-hidden"> (${t('footer.new_tab')})</span></a>
  </div>
</aside>
</div>`;
  const sheet = html`
<button type="button" class="ar-fab" data-ar-fab aria-haspopup="dialog" hidden>${icon('list', { size: 18 })}<span>${t('knowledge.outline_title')}</span><span class="ar-fab__pos" data-ar-fab-pos></span></button>
<dialog class="ar-sheet" data-ar-sheet aria-labelledby="ar-sheet-title">
  <div class="ar-sheet__in">
    <div class="ar-sheet__head">
      <p class="ar-sheet__title" id="ar-sheet-title">${t('knowledge.outline_title')}</p>
      <button type="button" class="ar-sheet__close" data-ar-sheet-close>${icon('x', { size: 20 })}<span class="visually-hidden">${t('article.close')}</span></button>
    </div>
    <ol class="ar-toc__list" data-ar-sheet-list></ol>
  </div>
</dialog>`;

  /* After the article ------------------------------------------------------------------------ */
  const credentials = author?.credentials?.[lang]?.split('\n').filter(Boolean) ?? [];
  const after = html`
<div class="ar-col ar-after">
  <div class="ar-after__share">
    ${share('end')}
    <a class="ar-back" href="${href(lang, 'knowledge')}#articles">${icon('arrow-left', { size: 16 })}${t('article.back')}</a>
  </div>
  ${authorName ? html`
  <section class="ar-author" aria-labelledby="ar-author-name">
    ${author?.photo ? html`<span class="ar-author__photo">${picture(author.photo, { alt: '', sizes: '5rem' })}</span>` : ''}
    <div>
      <p class="ar-author__label">${t('knowledge.by')}</p>
      <h2 class="ar-author__name" id="ar-author-name">${authorName}</h2>
      ${authorRole ? html`<p class="ar-author__role">${authorRole}</p>` : ''}
      ${credentials.length ? html`<ul class="ar-author__creds">${credentials.map((c) => html`<li>${c}</li>`)}</ul>` : ''}
      <a class="link-arrow" href="${href(lang, 'about')}#team">${t('article.meet_team')} ${icon('arrow-right', { size: 16 })}</a>
    </div>
  </section>` : ''}
</div>`;

  const homesSection = homes.length ? html`
<section class="section ar-homes" aria-labelledby="ar-homes-title">
  <div class="container">
    <h2 class="ar-sec-title" id="ar-homes-title">${t('article.homes_title')}</h2>
    <ul class="ar-homes__list${homes.length > 2 ? ' ar-homes__list--many' : ''}" role="list">
      ${homes.map((m) => html`<li>${modelCard(m, { t, lang, content, picture })}</li>`)}
    </ul>
  </div>
</section>` : '';

  // More to read: the next article large (photo with the title over it), the others as
  // rows beside it. Photos are the clean hero photos, so no title is shown twice.
  const cardOf = (x) => content.articleCards.find((c) => c.article_id === x.id);
  const photoOf = (x) => cardOf(x)?.hero ?? cardOf(x)?.cover;
  const others = content.articles.filter((x) => L(x.title));
  const at = others.findIndex((x) => x.id === a.id);
  const ring = [...others.slice(at + 1), ...others.slice(0, Math.max(at, 0))];
  const [next, ...rest] = ring;
  const metaOf = (x) => html`${ARTICLE_TOPIC[x.id] ? html`<span>${t(`knowledge.cat_${ARTICLE_TOPIC[x.id]}`)}</span>` : ''}${cardOf(x)?.read_min?.[lang] ? html`<span>${t('knowledge.read_min', { n: cardOf(x).read_min[lang] })}</span>` : ''}`;
  const moreSection = next ? html`
<section class="section ar-more" aria-labelledby="ar-more-title">
  <div class="container">
    <div class="ar-more__head">
      <h2 class="ar-sec-title" id="ar-more-title">${t('article.more')}</h2>
      <a class="link-arrow" href="${href(lang, 'knowledge')}#articles">${t('article.back')} ${icon('arrow-right', { size: 16 })}</a>
    </div>
    <div class="ar-more__grid">
      <article class="ar-feature">
        <div class="ar-feature__media">${photoOf(next) ? picture(photoOf(next), { alt: '', sizes: '(min-width: 64em) 55vw, 100vw' }) : ''}</div>
        <div class="ar-feature__body">
          <p class="ar-feature__label">${t('article.next')} ${icon('arrow-right', { size: 16 })}</p>
          <h3 class="ar-feature__title"><a href="${href(lang, `knowledge/${next.slug}`)}">${L(next.title)}</a></h3>
          <p class="ar-feature__meta">${metaOf(next)}</p>
        </div>
      </article>
      ${rest.length ? html`
      <ul class="ar-more__list" role="list">
        ${rest.slice(0, 3).map((x) => html`
        <li>
          <article class="ar-row">
            <div class="ar-row__media">${photoOf(x) ? picture(photoOf(x), { alt: '', sizes: '(min-width: 64em) 11rem, 7.5rem' }) : ''}</div>
            <div class="ar-row__body">
              <p class="ar-row__meta">${metaOf(x)}</p>
              <h3 class="ar-row__title"><a href="${href(lang, `knowledge/${x.slug}`)}">${L(x.title)}</a></h3>
              ${cardOf(x)?.excerpt ? html`<p class="ar-row__excerpt">${L(cardOf(x).excerpt)}</p>` : ''}
            </div>
          </article>
        </li>`)}
      </ul>` : ''}
    </div>
  </div>
</section>` : '';

  /* SEO ------------------------------------------------------------------------------------ */
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.label, item: `${SITE_URL}${x.href}` })) },
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: title,
      description: excerpt ?? undefined,
      datePublished: a.date,
      inLanguage: lang === 'th' ? 'th-TH' : 'en',
      image: card?.cover ? `${SITE_URL}${card.cover}` : undefined,
      author: authorName ? { '@type': 'Person', name: authorName, jobTitle: authorRole ?? undefined } : undefined,
      publisher: { '@type': 'Organization', name: 'Clay & Stone' },
      mainEntityOfPage: url,
    },
  ];

  return page({
    lang, content, path: route.path, bodyClass: 'page-article',
    title: `${title} | Clay & Stone`, description: excerpt ?? title,
    body: [html`<article class="ar">${head}<div class="ar-main">${intro}${toc}${after}</div>${sheet}</article>`, homesSection, moreSection, contactCta({ t, content, picture })],
    jsonLd,
  });
}
