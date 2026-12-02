// Model detail page (/homes/<series>/<model>/): title, photo mosaic + lightbox, then a
// two-column body (content left, sticky price/contact summary right). See docs/model-page-v1.md.
import { html } from '../lib/html.js';
import { makeT, pick, formatTHB, formatSqm } from '../lib/content.js';
import { makePicture } from '../lib/picture.js';
import { page, href, SITE_URL } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { sectionHead, specList, modelSpecs, price, badge, modelCard, contactCta, breadcrumb, lightboxDialog, jsonData, fullImage } from '../components/ui.js';
import { OWNER_STORIES, PROVINCES_TH } from '../components/owners.js';

// Questions that apply to every home, shown after the series' own questions.
const GENERAL_FAQ = ['faq-projects-04', 'faq-projects-05', 'faq-unwind-series-05', 'faq-projects-07'];
const MAX_FAQ = 6;
const paragraphs = (text) => text.split(/\n{2,}/).map((p) => html`<p>${p}</p>`);

export function renderModel({ lang, content, route }) {
  const t = makeT(content.i18n[lang]);
  const L = (v) => pick(v, lang).text;
  const picture = makePicture(content.images);
  const { settings, models, series } = content;
  const m = route.model;
  const s = series.find((x) => x.id === m.series_id);
  const name = `${L(s.name)} ${L(m.name)}`;
  const sqm = (n) => `${formatSqm(n, lang)} ${t('model.sqm')}`;
  const gallery = content.galleries.find((g) => g.id === m.images.gallery_id);
  const isRender = m.images.cover_is_visualisation || gallery?.media_type !== 'photograph';
  const provinceName = (p) => (lang === 'th' ? PROVINCES_TH[p] ?? p : p);
  const places = [...new Set((gallery?.locations ?? []).map((l) => l.province))];
  const offer = settings.offer;
  const tl = settings.timeline;

  const fullSrc = (src) => fullImage(content.images, src);

  // Photos: the cover first, then the rest of the gallery in its own order.
  const galleryPhotos = (gallery?.photos ?? []).map((p) => ({ src: p.src, alt: L(p.alt) || name }));
  const photos = [
    galleryPhotos.find((p) => p.src === m.images.cover) ?? { src: m.images.cover, alt: name },
    ...galleryPhotos.filter((p) => p.src !== m.images.cover),
  ];

  /* 01 Title + photo mosaic ------------------------------------------------------ */
  const specLine = modelSpecs(m, { t, lang });
  // Every photo is a tile: small screens swipe through all of them, the desktop mosaic shows five.
  const tiles = photos;
  // One trail for the visible breadcrumb and the BreadcrumbList JSON-LD.
  const crumbs = [
    { label: 'Clay & Stone', href: href(lang) },
    { label: t('nav.homes'), href: href(lang, 'homes') },
    { label: L(s.name), href: href(lang, `homes/${s.slug}`) },
    { label: L(m.name), href: href(lang, m.path) },
  ];
  const head = html`
<section class="model-hero" aria-labelledby="model-title">
  <div class="container">
    ${breadcrumb(crumbs, { lang })}
    <div class="model-hero__head">
      <div>
        <p class="eyebrow">${L(s.name)}</p>
        <h1 class="model-hero__title" id="model-title"><span class="visually-hidden">${L(s.name)} </span>${L(m.name)}</h1>
      </div>
      ${specList(specLine, 'model-hero__specs')}
    </div>
    <div class="mosaic mosaic--${Math.min(tiles.length, 5)}" data-gallery>
      <div class="mosaic__track" data-gallery-track>
      ${tiles.map((p, i) => html`
      <a class="mosaic__tile" href="${fullSrc(p.src)}" data-index="${i}" aria-label="${t('detail.gallery_open', { i: i + 1, n: photos.length })}">
        ${picture(p.src, { alt: p.alt, sizes: i === 0 ? '(min-width: 64em) 58vw, 100vw' : '(min-width: 48em) 20vw, 100vw', priority: i === 0 })}
      </a>`)}
      </div>
      ${isRender ? badge(t('status.visualisation'), 'overlay') : ''}
      ${photos.length > 1 ? html`<button type="button" class="mosaic__all" data-gallery-open="0" hidden>${icon('layers', { size: 18 })}${t('detail.gallery_all', { n: photos.length })}</button>` : ''}
      <p class="mosaic__count" aria-hidden="true"><span data-gallery-current>1</span> / ${photos.length}</p>
    </div>
  </div>
</section>`;

  /* 02 Body sections ------------------------------------------------------------- */
  const desc = L(m.description);
  const uses = m.uses.map((u) => t(`detail.use_${u.replace(/-/g, '_')}`));
  if (m.plot_fit) uses.push(t(`detail.plot_${m.plot_fit}`));
  const features = m.features?.[lang];
  const overview = html`
<section class="model-sec" id="overview" aria-labelledby="overview-title">
  <h2 class="model-sec__title" id="overview-title">${t('detail.overview_title')}</h2>
  ${desc ? html`<p class="model-overview__desc">${desc}</p>` : html`<p class="muted">${L(s.tagline)}</p>`}
  <dl class="model-facts">
    <div><dt>${t('detail.suits')}</dt><dd><ul class="model-facts__run" role="list">${uses.map((u) => html`<li>${u}</li>`)}</ul></dd></div>
    ${places.length ? html`<div><dt>${t('detail.built_in')}</dt><dd><ul class="model-facts__run" role="list">${places.map((p) => html`<li>${icon('map-pin', { size: 16 })}${provinceName(p)}</li>`)}</ul></dd></div>` : ''}
    <div><dt>${t('model.series')}</dt><dd><a href="${href(lang, `homes/${s.slug}`)}">${L(s.name)}</a> · <span lang="en">${s.concept.en}</span></dd></div>
  </dl>
  ${features ? html`
  <div class="model-features">
    <h3>${t('detail.features_title')}</h3>
    <ul role="list">${features.map((f) => html`<li>${icon('check', { size: 18 })}${f}</li>`)}</ul>
  </div>` : ''}
</section>`;

  // Floor plan + area split. The bar is proportional to the usable area.
  const a = m.area_sqm;
  const parts = [
    a.interior_incl_toilet != null && { key: 'interior', label: t('model.interior'), value: a.interior_incl_toilet },
    a.terrace != null && { key: 'terrace', label: t('model.terrace'), value: a.terrace },
    a.other?.pet_house != null && { key: 'pet', label: t('model.pet_house'), value: a.other.pet_house },
  ].filter(Boolean);
  const partsSum = parts.reduce((n, p) => n + p.value, 0);
  const pendingArea = a.status === 'pending-confirmation';
  const planAlt = t('detail.plan_alt', { name });
  const plan = html`
<section class="model-sec" id="plan" aria-labelledby="plan-title">
  <h2 class="model-sec__title" id="plan-title">${t('detail.plan_title')}</h2>
  <p class="model-sec__lead">${t('detail.plan_lead', { area: formatSqm(a.usable, lang) })}</p>
  <figure class="model-plan">
    <a class="model-plan__frame" href="${fullSrc(m.images.floor_plan)}" data-plan-open aria-label="${t('detail.plan_enlarge')}">
      ${picture(m.images.floor_plan, { alt: planAlt, sizes: '(min-width: 64em) 52vw, 92vw' })}
      <span class="model-plan__zoom" aria-hidden="true">${icon('arrow-up-right', { size: 16 })}${t('detail.plan_enlarge')}</span>
    </a>
    <figcaption class="visually-hidden">${t('model.floor_plan')}</figcaption>
  </figure>
  ${parts.length ? html`
  <div class="area-bar">
    <div class="area-bar__track" aria-hidden="true">
      ${parts.map((p) => html`<span class="area-bar__seg area-bar__seg--${p.key}" style="flex-grow:${p.value}"></span>`)}
    </div>
    <dl class="area-bar__legend">
      ${parts.map((p) => html`<div><dt><span class="area-bar__dot area-bar__dot--${p.key}" aria-hidden="true"></span>${p.label}</dt><dd>${sqm(p.value)}</dd></div>`)}
      <div class="area-bar__total"><dt>${t('detail.area_total')}</dt><dd>${sqm(a.usable)} ${pendingArea || Math.abs(partsSum - a.usable) > 0.1 ? badge(t('status.pending'), 'pending', t('detail.area_pending')) : ''}</dd></div>
    </dl>
  </div>` : ''}
</section>`;

  // Owner stories for this model (excerpts are verbatim, see components/owners.js).
  const stories = content.testimonials
    .filter((x) => x.model_id === m.id && x.quote[lang])
    .map((x) => ({ t: x, excerpt: OWNER_STORIES.find((o) => o.id === x.id)?.excerpt[lang] }));
  const owners = stories.length ? html`
<section class="model-sec" id="owners" aria-labelledby="owners-title">
  <h2 class="model-sec__title" id="owners-title">${t('detail.owner_title')}</h2>
  <ul class="model-owners" role="list">
    ${stories.map((o) => html`
    <li class="model-owner">
      ${o.t.photo ? html`<figure class="model-owner__photo">${picture(o.t.photo, { alt: t('home.projects_handover_alt', { name: L(o.t.name) }), sizes: '(min-width: 64em) 12rem, 30vw' })}</figure>` : ''}
      <div class="model-owner__body">
        <blockquote class="model-owner__quote"><p>${o.excerpt ?? o.t.quote[lang]}</p></blockquote>
        <p class="model-owner__meta"><strong>${L(o.t.name)}</strong>${o.t.province ? html` · ${provinceName(o.t.province)}` : ''}</p>
        ${o.excerpt ? html`<details class="owner__full"><summary>${t('home.projects_read_full')}<span class="visually-hidden"> · ${L(o.t.name)}</span></summary><p>${o.t.quote[lang]}</p></details>` : ''}
      </div>
    </li>`)}
  </ul>
</section>` : '';

  const promoPending = offer.promotions_status === 'pending-confirmation';
  const covers = html`
<section class="model-sec" id="price" aria-labelledby="price-title">
  <h2 class="model-sec__title" id="price-title">${t('detail.price_title')}</h2>
  <p class="model-sec__lead">${t('detail.price_lead')}</p>
  <div class="model-cost">
    <div class="model-cost__col model-cost__col--in">
      <h3>${t('model.included')}</h3>
      <ul role="list" class="model-cost__list">${offer.included.map((x) => html`<li>${icon('check', { size: 18 })}${L(x)}</li>`)}</ul>
    </div>
    <div class="model-cost__col model-cost__col--prep">
      <h3>${t('model.customer_prepares')}</h3>
      <ul role="list" class="model-cost__list">${offer.customer_prepares.map((x) => html`<li>${icon('arrow-right', { size: 18 })}${L(x)}</li>`)}</ul>
      <p class="model-cost__budget">
        <span class="model-cost__pct" aria-hidden="true">+${offer.budget_guidance.extra_percent_min}–${offer.budget_guidance.extra_percent_max}%</span>
        <span>${t('homes.cost_budget', { min: offer.budget_guidance.extra_percent_min, max: offer.budget_guidance.extra_percent_max })}</span>
      </p>
    </div>
  </div>
  <div class="model-offer">
    <h3>${t('detail.offer_title')} ${promoPending ? badge(t('status.pending'), 'pending') : ''}</h3>
    <ul role="list">${offer.promotions.map((x) => html`<li>${icon('check', { size: 16 })}${L(x)}</li>`)}</ul>
  </div>
</section>`;

  const days = lang === 'th' ? 'วัน' : 'days';
  const timeline = html`
<section class="model-sec" id="timeline" aria-labelledby="timeline-title">
  <h2 class="model-sec__title" id="timeline-title">${t('detail.timeline_title')}</h2>
  <p class="model-sec__lead">${t('detail.timeline_lead')}</p>
  <ol class="model-steps" role="list">
    <li><span class="model-steps__num">01</span><strong>${t('home.process_track_design')}</strong><span>${t('home.process_when_design')}</span></li>
    <li><span class="model-steps__num">02</span><strong>${t('home.process_track_production')}</strong><span>${tl.production_days.min}–${tl.production_days.max} ${days}</span></li>
    <li><span class="model-steps__num">03</span><strong>${t('home.process_track_delivery')}</strong><span>${t('home.process_when_delivery', { p: tl.delivery_at_production_percent })}</span></li>
    <li><span class="model-steps__num">04</span><strong>${t('home.process_track_onsite')}</strong><span>~${tl.onsite_assembly_days} ${days}</span></li>
  </ol>
  <a class="link-arrow" href="${href(lang, 'how-we-build')}">${t('detail.timeline_more')} ${icon('arrow-right', { size: 18 })}</a>
</section>`;

  // Materials: a list of parts beside one photo + description (tabs, wired up in
  // scripts/model.js from 48em); a swipe row of cards on phones and without JS.
  const mats = content.materials.filter((x) => x.applies_to.includes(m.series_id));
  const matName = (x) => t(`detail.mat_${x.id.replace(/-/g, '_')}`);
  const materials = mats.length ? html`
<section class="model-sec" id="materials" aria-labelledby="materials-title">
  <h2 class="model-sec__title" id="materials-title">${t('detail.materials_title')}</h2>
  <p class="model-sec__lead">${t('detail.materials_lead', { series: L(s.name) })}</p>
  <div class="model-mats" data-mats>
    <ol class="model-mats__tabs" aria-label="${t('detail.materials_title')}" hidden>
      ${mats.map((x, i) => html`<li><button type="button" id="mat-tab-${x.id}" aria-controls="mat-${x.id}"><span class="model-mats__n">${String(i + 1).padStart(2, '0')}</span>${matName(x)}</button></li>`)}
    </ol>
    <div class="model-mats__panels" role="group" tabindex="0" aria-labelledby="materials-title">
    ${mats.map((x, i) => html`
      <article class="model-mat" id="mat-${x.id}" aria-labelledby="mat-title-${x.id}">
        <figure class="model-mat__photo">${picture(x.image, { alt: '', sizes: '(min-width: 64em) 34rem, (min-width: 48em) 55vw, 80vw' })}</figure>
        <div class="model-mat__body">
          <p class="model-mats__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</p>
          <h3 id="mat-title-${x.id}">${matName(x)}${lang === 'th' ? html` <span lang="en">${x.name.en}</span>` : ''}</h3>
          <p>${L(x.text)}</p>
        </div>
      </article>`)}
    </div>
  </div>
</section>` : '';

  const faqs = [
    ...content.faqs.filter((q) => q.series_id === m.series_id),
    ...GENERAL_FAQ.map((id) => content.faqs.find((q) => q.id === id)),
  ].filter((q, i, all) => q && q.visible !== false && L(q.question) && L(q.answer) && all.indexOf(q) === i).slice(0, MAX_FAQ);
  const faq = faqs.length ? html`
<section class="model-sec" id="faq" aria-labelledby="faq-title">
  <h2 class="model-sec__title" id="faq-title">${t('detail.faq_title')}</h2>
  <div class="faq__list">
    ${faqs.map((q) => html`
    <details class="faq__item">
      <summary><h3>${L(q.question)}</h3>${icon('chevron-down')}</summary>
      <div class="faq__answer">${paragraphs(L(q.answer))}</div>
    </details>`)}
  </div>
</section>` : '';

  /* Summary (sticky on desktop) ---------------------------------------------------- */
  const c = settings.contact;
  const summary = html`
<aside class="model-summary" aria-labelledby="summary-title" data-summary>
  <div class="model-summary__card">
    <p class="model-summary__name" id="summary-title"><span>${L(s.name)}</span> ${L(m.name)}</p>
    ${price(m, { t, lang, size: 'lg' })}
    <ul class="model-summary__quick" role="list">
      <li>${icon('clock', { size: 16 })}${t('detail.quick_production', { min: tl.production_days.min, max: tl.production_days.max })}</li>
      <li>${icon('home', { size: 16 })}${t('detail.quick_onsite', { d: tl.onsite_assembly_days })}</li>
      <li>${icon('shield', { size: 16 })}${t('detail.quick_warranty', { s: offer.warranty.structural_years })}</li>
      <li>${icon('truck', { size: 16 })}${t('detail.quick_install', { km: offer.free_installation_radius_km })}${promoPending ? html` ${badge(t('status.pending'), 'pending')}` : ''}</li>
    </ul>
    <div class="model-summary__actions">
      <a class="btn btn--primary" href="${c.line.href}" rel="noopener" data-track="click_line">${icon('chat', { size: 18 })}${t('cta.line')}</a>
      <a class="btn btn--ghost" href="${href(lang, 'contact')}#book-${m.id}" data-track="click_contact">${icon('map-pin', { size: 18 })}${t('cta.visit_showroom')}</a>
    </div>
    <p class="model-summary__more">
      <a href="${c.phone.href}" data-track="click_phone">${icon('phone', { size: 16 })}${c.phone.display}</a>
      <a href="${href(lang, 'compare')}#m=${m.id}">${t('detail.summary_compare')}</a>
    </p>
  </div>
</aside>`;

  const jump = [['overview', 'nav_overview'], ['plan', 'nav_plan'], ['price', 'nav_price'], mats.length && ['materials', 'nav_materials'], faqs.length && ['faq', 'nav_faq']].filter(Boolean);
  const body = html`
<div class="container model-layout">
  ${summary}
  <div class="model-main">
    <nav class="model-jump" aria-label="${t('detail.jump_label')}">
      <ul role="list">${jump.map(([id, key]) => html`<li><a href="#${id}">${t(`detail.${key}`)}</a></li>`)}</ul>
    </nav>
    ${overview}${plan}${owners}${covers}${timeline}${materials}${faq}
  </div>
</div>`;

  /* 03 Other homes ---------------------------------------------------------------- */
  const others = models.filter((x) => x.id !== m.id)
    .sort((x, y) => (x.series_id === m.series_id ? 0 : 1) - (y.series_id === m.series_id ? 0 : 1));
  const more = html`
<section class="section model-more" aria-labelledby="more-title">
  <div class="container">
    <div class="model-more__head">
      ${sectionHead({ eyebrow: t('nav.homes'), title: t('detail.others_title'), id: 'more-title' })}
      <a class="link-arrow" href="${href(lang, 'homes')}">${t('cta.explore_homes')} ${icon('arrow-right', { size: 18 })}</a>
    </div>
    <div class="model-more__grid">
      ${others.slice(0, 4).map((x) => modelCard(x, { t, lang, content, picture }))}
    </div>
  </div>
</section>`;

  /* Mobile price bar + lightbox ---------------------------------------------------- */
  const bar = html`
<div class="model-bar" data-model-bar aria-label="${t('detail.sticky_label')}" role="region" hidden>
  <p class="model-bar__price"><span>${t('model.price_from')}</span><strong>${formatTHB(m.price.display_thb, lang)}</strong> ${t('model.currency')}</p>
  <a class="btn btn--primary btn--sm" href="${c.line.href}" rel="noopener" data-track="click_line">${icon('chat', { size: 16 })}${t('cta.line')}</a>
</div>`;

  const lightbox = lightboxDialog({
    t,
    label: t('detail.lb_label', { name }),
    total: photos.length,
    note: isRender ? t('detail.visualisation_note') : null,
    data: [
      jsonData('data-lb-photos', photos.map((p) => ({ src: fullSrc(p.src), alt: p.alt }))),
      jsonData('data-lb-plan', { src: fullSrc(m.images.floor_plan), alt: planAlt }),
    ],
  });

  /* SEO -------------------------------------------------------------------------- */
  const roomsText = specLine[1].text;
  const seoVars = { name, area: formatSqm(a.usable, lang), price: formatTHB(m.price.display_thb, lang), rooms: roomsText };
  const url = `${SITE_URL}${href(lang, m.path)}`;
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: `${SITE_URL}${c.href}` })),
  };
  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description: desc || L(s.tagline),
    image: photos.slice(0, 3).map((p) => `${SITE_URL}${fullSrc(p.src)}`),
    brand: { '@type': 'Brand', name: 'Clay & Stone' },
    url,
    offers: { '@type': 'Offer', price: m.price.display_thb, priceCurrency: 'THB', url },
  };

  return page({
    lang, content, path: route.path, bodyClass: 'page-model',
    title: t('detail.seo_title', seoVars), description: t('detail.seo_desc', seoVars),
    body: [head, body, more, contactCta({ t, content, picture }), bar, lightbox],
    jsonLd: [breadcrumbLd, productLd],
  });
}
