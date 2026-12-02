// Projects (/projects/): completed homes. Intro, a featured owner story, every real
// photograph grouped by design (filterable, full-screen viewer), where homes have been
// handed over, owner reviews, designs that only have renders, FAQ. See docs/projects-page-v1.md.
import { html } from '../lib/html.js';
import { makeT, pick } from '../lib/content.js';
import { makePicture } from '../lib/picture.js';
import { page, href, SITE_URL } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { sectionHead, modelCard, contactCta, breadcrumb, lightboxDialog, jsonData, fullImage } from '../components/ui.js';
import { owners } from '../components/owners.js';

// The featured story's photo: a wide shot of the owner's own design (1 Bed 2 Bath,
// Suphanburi), different from the one the homepage uses.
const FEATURE = {
  photo: '/images/source/projects/6973bab42483e43311742af3_1bed-2bath-16.webp',
  model: 'unwind-1bed-2bath',
  province: 'Suphanburi',
  alt: { th: 'บ้าน Unwind 1 Bed 2 Bath ที่สร้างเสร็จแล้ว ริมสระน้ำ ท่ามกลางสนามหญ้าและต้นไม้', en: 'A completed Unwind 1 Bed 2 Bath home by a pond, among lawn and trees' },
};
const TILES = 5; // photos shown per design (one large, four small) before "+n"
const paragraphs = (text) => text.split(/\n{2,}/).map((p) => html`<p>${p}</p>`);

export function renderProjects({ lang, content, route }) {
  const t = makeT(content.i18n[lang]);
  const L = (v) => pick(v, lang).text;
  const picture = makePicture(content.images);
  const own = owners({ lang, t, content, picture });
  const { provinceName, modelOf } = own;
  const seriesOf = (m) => content.series.find((s) => s.id === m.series_id);

  const built = content.galleries.filter((g) => g.media_type === 'photograph' && g.photos.length);
  const renders = content.models.filter((m) => !built.some((g) => g.model_id === m.id));
  const photoCount = built.reduce((n, g) => n + g.photos.length, 0);
  const provinces = [...new Set(content.galleries.flatMap((g) => g.locations.map((l) => l.province)))];
  const [lead, ...others] = own.stories;

  /* 01 Hero ---------------------------------------------------------------------- */
  const crumbs = [{ label: 'Clay & Stone', href: href(lang) }, { label: t('nav.projects'), href: href(lang, route.path) }];
  const hero = html`
<section class="homes-hero projects-hero" aria-labelledby="projects-title">
  <div class="container">
    ${breadcrumb(crumbs, { lang })}
    <div class="homes-hero__grid">
      <div>
        <p class="eyebrow" lang="en">${t('projects.eyebrow')}</p>
        <h1 class="homes-hero__title" id="projects-title">${t('projects.title')}</h1>
        <p class="homes-hero__lead">${t('projects.intro')}</p>
      </div>
      <dl class="homes-stats">
        <div><dt>${t('projects.stat_provinces')}</dt><dd>${provinces.length}</dd></div>
        <div><dt>${t('projects.stat_designs')}</dt><dd>${built.length}</dd></div>
        <div><dt>${t('projects.stat_photos')}</dt><dd>${photoCount}</dd></div>
        <div><dt>${t('projects.stat_reviews')}</dt><dd>${own.stories.length}</dd></div>
      </dl>
    </div>
  </div>
</section>`;

  /* 02 Featured owner story -------------------------------------------------------- */
  const featureModel = modelOf(FEATURE.model);
  const feature = lead ? own.story(lead, { photo: FEATURE.photo, alt: L(FEATURE.alt), caption: `${L(featureModel.full_name)} · ${provinceName(FEATURE.province)}` }) : '';

  /* 03 Completed homes, grouped by design ------------------------------------------------- */
  const lbData = {};
  const group = (g) => {
    const m = modelOf(g.model_id);
    const s = seriesOf(m);
    const name = `${L(s.name)} ${L(m.name)}`;
    const places = [...new Set(g.locations.map((l) => l.province))];
    // The model's cover first, then the rest of the gallery.
    const photos = [...g.photos].sort((a, b) => (b.src === m.images.cover) - (a.src === m.images.cover));
    lbData[g.id] = photos.map((p) => ({ src: fullImage(content.images, p.src), alt: L(p.alt) || name }));
    const shown = photos.slice(0, TILES);
    const extra = photos.length - shown.length;
    return html`
  <article class="project" id="${g.id}" data-project="${g.id}" aria-labelledby="${g.id}-title">
    <header class="project__head">
      <div>
        <p class="eyebrow">${L(s.name)}</p>
        <h3 class="project__title" id="${g.id}-title"><span class="visually-hidden">${L(s.name)} </span>${L(m.name)}</h3>
      </div>
      <div class="project__meta">
        ${places.length ? html`<p class="project__places"><span class="visually-hidden">${t('projects.built_in')}: </span>${places.map((p) => html`<span>${icon('map-pin', { size: 14 })}${provinceName(p)}</span>`)}</p>` : ''}
        <a class="link-arrow" href="${href(lang, m.path)}" data-track="view_product">${t('projects.view_model')} ${icon('arrow-right', { size: 18 })}</a>
      </div>
    </header>
    <ul class="project__grid" role="list">
      ${shown.map((p, i) => html`
      <li class="project__tile${i === 0 ? ' project__tile--lead' : ''}">
        <a href="${fullImage(content.images, p.src)}" data-lb-group="${g.id}" data-lb-index="${i}" aria-label="${t('projects.photo_open', { i: i + 1, n: photos.length, name })}">
          ${picture(p.src, { alt: L(p.alt) || name, sizes: i === 0 ? '(min-width: 64em) 44vw, 92vw' : '(min-width: 64em) 22vw, 46vw' })}
          ${i === shown.length - 1 && extra > 0 ? html`<span class="project__more" aria-hidden="true">${t('projects.more_photos', { n: extra })}</span>` : ''}
        </a>
      </li>`)}
    </ul>
    ${extra > 0 ? html`<button type="button" class="btn btn--ghost btn--sm project__all" data-lb-group="${g.id}" data-lb-index="0" hidden>${icon('layers', { size: 16 })}${t('projects.view_all', { n: photos.length })}</button>` : ''}
  </article>`;
  };

  const chips = html`
  <div class="toolbar projects-filter" data-projects-filter hidden>
    <div class="toolbar__group">
      <span class="toolbar__label" id="projects-filter-label">${t('projects.filter_label')}</span>
      <div class="toolbar__chips" role="group" aria-labelledby="projects-filter-label">
        <button type="button" class="chip" aria-pressed="true" data-filter="all">${t('projects.filter_all')}</button>
        ${built.map((g) => { const m = modelOf(g.model_id); return html`<button type="button" class="chip" aria-pressed="false" data-filter="${g.id}">${L(m.name)} <span class="chip__count">${g.photos.length}</span></button>`; })}
      </div>
    </div>
  </div>`;

  const gallery = html`
<section class="section projects-gallery" aria-labelledby="gallery-title" data-projects>
  <div class="container">
    ${sectionHead({ eyebrow: t('nav.projects'), title: t('projects.gallery_title'), lead: t('projects.gallery_lead', { n: photoCount }), id: 'gallery-title' })}
    ${chips}
    <div class="projects-list">${built.map(group)}</div>
  </div>
</section>`;

  /* 04 Where homes have been handed over --------------------------------------------- */
  const byProvince = provinces.map((p) => ({
    p,
    models: content.galleries.filter((g) => g.locations.some((l) => l.province === p)).map((g) => modelOf(g.model_id)),
  }));
  const places = html`
<section class="section projects-places" aria-labelledby="places-title">
  <div class="container projects-places__grid">
    <div>
      <h2 class="projects-places__title" id="places-title">${t('projects.places_title', { n: provinces.length })}</h2>
      <p class="projects-places__lead">${t('projects.places_lead')}</p>
      <a class="btn btn--light" href="${content.settings.contact.line.href}" rel="noopener" data-track="click_line">${icon('chat', { size: 18 })}${t('cta.line')}</a>
    </div>
    <ul class="places" role="list">
      ${byProvince.map(({ p, models }) => html`
      <li class="place">
        <p class="place__name">${icon('map-pin', { size: 18 })}${provinceName(p)}</p>
        <ul class="place__models" role="list">${models.map((m) => html`<li><a href="${href(lang, m.path)}">${L(seriesOf(m).name)} ${L(m.name)}</a></li>`)}</ul>
      </li>`)}
    </ul>
  </div>
</section>`;

  /* 05 Owner reviews ---------------------------------------------------------------- */
  const ownersSec = others.length ? html`
<section class="section projects-owners" aria-labelledby="owners-title">
  <div class="container">
    ${sectionHead({ eyebrow: t('home.projects_story_label'), title: t('home.projects_title'), lead: t('projects.owners_lead'), id: 'owners-title' })}
    ${own.cards(others)}
  </div>
</section>` : '';

  /* 06 Designs with renders only -------------------------------------------------------- */
  const rendersSec = renders.length ? html`
<section class="section projects-renders" aria-labelledby="renders-title">
  <div class="container">
    ${sectionHead({ eyebrow: t('nav.homes'), title: t('projects.renders_title'), lead: t('projects.renders_lead'), id: 'renders-title' })}
    <div class="projects-renders__grid">${renders.map((m) => modelCard(m, { t, lang, content, picture }))}</div>
  </div>
</section>` : '';

  /* 07 FAQ (the live Projects page's questions) ------------------------------------------- */
  const faqs = content.faqs.filter((q) => q.id.startsWith('faq-projects-') && q.visible !== false && L(q.question) && L(q.answer));
  const faq = faqs.length ? html`
<section class="section faq" aria-labelledby="faq-title">
  <div class="container faq__grid">
    <div>${sectionHead({ eyebrow: 'FAQ', title: t('detail.faq_title'), id: 'faq-title' })}</div>
    <div class="faq__list">
      ${faqs.map((q) => html`
      <details class="faq__item">
        <summary><h3>${L(q.question)}</h3>${icon('chevron-down')}</summary>
        <div class="faq__answer">${paragraphs(L(q.answer))}</div>
      </details>`)}
    </div>
  </div>
</section>` : '';

  const lightbox = lightboxDialog({ t, label: t('projects.lb_label'), data: jsonData('data-lb-groups', lbData) });

  /* SEO ----------------------------------------------------------------------------- */
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: `${SITE_URL}${c.href}` })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((q) => ({ '@type': 'Question', name: L(q.question), acceptedAnswer: { '@type': 'Answer', text: L(q.answer) } })),
    },
  ].filter((x) => x['@type'] !== 'FAQPage' || x.mainEntity.length);

  return page({
    lang, content, path: route.path, bodyClass: 'page-projects',
    title: t('projects.seo_title'), description: t('projects.seo_desc', { n: provinces.length, photos: photoCount }),
    body: [hero, feature, gallery, places, ownersSec, rendersSec, faq, contactCta({ t, content, picture }), lightbox],
    jsonLd,
  });
}
