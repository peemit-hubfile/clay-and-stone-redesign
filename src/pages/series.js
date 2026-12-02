// Series page (/homes/<series>/): concept, the homes in the series, the four principles,
// size, flexible functions, module combinations, materials, price, FAQ. See docs/series-page-v1.md.
// Section copy lives in src/data/seed/series-pages.json (verbatim from the live product pages).
import { html } from '../lib/html.js';
import { makeT, pick, formatTHB, formatSqm } from '../lib/content.js';
import { makePicture } from '../lib/picture.js';
import { page, href, SITE_URL } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { sectionHead, badge, modelCard, contactCta, breadcrumb } from '../components/ui.js';

// Hero photographs: a wide photo of a completed home, with the model it shows.
// Alive has no completed home yet, so its render (the model cover) is labelled.
const HERO = {
  unwind: { src: '/images/source/projects/6973bab4cc0db2e223aef1a9_1bed-2bath-12.webp', model: 'unwind-1bed-2bath' },
};
const paragraphs = (text) => text.split(/\n{2,}/).map((p) => html`<p>${p}</p>`);
// Keep words the Thai line breaker splits ("บ้านโมดู/ลาร์") and series names on one line.
const KEEP = /(บ้านโมดูลาร์|บ้านสำเร็จรูป|[A-Z][a-z]+ Series)/;
const keep = (text) => text.split(KEEP).map((part, i) => (i % 2 ? html`<span class="nowrap">${part}</span>` : part));

export function renderSeries({ lang, content, route }) {
  const t = makeT(content.i18n[lang]);
  const L = (v) => pick(v, lang).text;
  const picture = makePicture(content.images);
  const { settings, series } = content;
  const s = route.series;
  const sp = content.seriesPages.find((x) => x.series_id === s.id);
  const name = L(s.name);
  const models = content.models.filter((m) => m.series_id === s.id);
  const areas = models.map((m) => m.area_sqm.usable);
  const minPrice = Math.min(...models.map((m) => m.price.display_thb));
  const pricePending = models.some((m) => m.price.status === 'pending-confirmation' && m.price.display_thb === minPrice);
  const price = formatTHB(minPrice, lang);
  const days = settings.timeline.onsite_assembly_days;
  const heroModel = models.find((m) => m.id === HERO[s.id]?.model) ?? models[0];
  const heroSrc = HERO[s.id]?.src ?? heroModel.images.cover;
  const heroIsRender = !HERO[s.id] && heroModel.images.cover_is_visualisation;

  /* 01 Hero ---------------------------------------------------------------------- */
  const crumbs = [
    { label: 'Clay & Stone', href: href(lang) },
    { label: t('nav.homes'), href: href(lang, 'homes') },
    { label: name, href: href(lang, route.path) },
  ];
  const lead = L(s.headline);
  const hero = html`
<section class="series-hero" aria-labelledby="series-title">
  <div class="container">
    ${breadcrumb(crumbs, { lang })}
    <div class="series-hero__grid">
      <div>
        <p class="eyebrow" lang="en">${s.concept.en}</p>
        <h1 class="series-hero__title" id="series-title">${name}</h1>
        ${lead ? html`<p class="series-hero__lead">${lead}</p>` : ''}
        <p class="series-hero__tagline" lang="en">${s.tagline.en.replace(/\s+:\s+/, ': ')}</p>
      </div>
      <dl class="homes-stats series-hero__stats">
        <div><dt>${t('homes.stat_homes')}</dt><dd>${models.length}</dd></div>
        <div><dt>${t('homes.stat_area')}</dt><dd>${models.length > 1 ? html`${formatSqm(Math.min(...areas), lang)}–${formatSqm(Math.max(...areas), lang)}` : formatSqm(areas[0], lang)} <span>${t('model.sqm')}</span></dd></div>
        <div><dt>${t('homes.stat_price')}</dt><dd>${price} <span>${t('model.currency')}</span>${pricePending ? html` ${badge(t('status.pending'), 'pending')}` : ''}</dd></div>
        <div><dt>${t('homes.stat_onsite')}</dt><dd>~${days} <span>${t('homes.days')}</span></dd></div>
      </dl>
    </div>
  </div>
  <figure class="series-hero__media container">
    ${picture(heroSrc, { alt: t('series.hero_alt', { series: name }), sizes: '(min-width: 90em) 88rem, 100vw', priority: true })}
    ${heroIsRender ? badge(t('status.visualisation'), 'overlay') : ''}
    <figcaption class="series-hero__caption"><a href="${href(lang, heroModel.path)}">${name} ${L(heroModel.name)} ${icon('arrow-right', { size: 14 })}</a></figcaption>
  </figure>
</section>`;

  /* Jump navigation ---------------------------------------------------------------- */
  const faqs = content.faqs.filter((q) => q.series_id === s.id && q.visible !== false && L(q.question) && L(q.answer));
  const jump = [['homes', 'nav_homes'], ['design', 'nav_design'], ['functions', 'nav_functions'], ['materials', 'nav_materials'], ['price', 'nav_price'], faqs.length && ['faq', 'nav_faq']].filter(Boolean);
  const jumpNav = html`
<nav class="series-jump" aria-label="${t('series.jump_label')}">
  <div class="container"><ul role="list">${jump.map(([id, key]) => html`<li><a href="#${id}">${t(`series.${key}`)}</a></li>`)}</ul></div>
</nav>`;

  /* 02 Homes in the series --------------------------------------------------------- */
  const homesLead = t(models.length > 1 ? 'series.homes_lead' : 'series.homes_lead_one', {
    n: models.length, min: formatSqm(Math.min(...areas), lang), max: formatSqm(Math.max(...areas), lang), price,
  });
  const homes = html`
<section class="section series-sec series-homes" id="homes" aria-labelledby="homes-title">
  <div class="container">
    <div class="series-sec__head">
      ${sectionHead({ eyebrow: t('nav.homes'), title: t('series.homes_title', { series: name }), lead: homesLead, id: 'homes-title' })}
      ${models.length > 1 ? html`<a class="link-arrow" href="${href(lang, 'homes')}#glance-title">${t('series.homes_compare')} ${icon('arrow-right', { size: 18 })}</a>` : ''}
    </div>
    <div class="series-homes__grid${models.length === 1 ? ' series-homes__grid--single' : ''}">
      ${models.map((m, i) => modelCard(m, { t, lang, content, picture, priority: false, level: 3 }))}
    </div>
  </div>
</section>`;

  /* 03 Principles (the four values with the identity images) ----------------------------- */
  const whyText = L(sp.why.text);
  const design = html`
<section class="section series-sec series-why" id="design" aria-labelledby="why-title">
  <div class="container">
    <div class="series-why__head">
      <div>
        <p class="eyebrow">${t('series.values_label')}</p>
        <h2 class="series-sec__title" id="why-title">${keep(L(sp.why.title))}</h2>
      </div>
      ${whyText ? html`<p class="series-sec__text">${whyText}</p>` : ''}
    </div>
    <ol class="series-values" role="list" tabindex="0" aria-labelledby="why-title">
      ${s.values.map((v, i) => html`
      <li class="series-value" data-reveal>
        <figure>${s.images.identity?.[i] ? picture(s.images.identity[i], { alt: t('series.value_alt', { value: v }), sizes: '(min-width: 64em) 22vw, (min-width: 48em) 45vw, 70vw' }) : ''}</figure>
        <p class="series-value__name"><span class="series-value__num" aria-hidden="true">0${i + 1}</span><span lang="en">${v}</span></p>
      </li>`)}
    </ol>
  </div>
</section>`;

  /* 04 Size, functions, modules ------------------------------------------------------- */
  const diagrams = (srcs, offset = 0) => html`
    <div class="series-diagrams series-diagrams--${srcs.length}">
      ${srcs.map((src, i) => html`<figure class="series-diagram">${picture(src, { alt: t('series.diagram_alt', { series: name, i: offset + i + 1 }), sizes: '(min-width: 64em) 40vw, 92vw' })}</figure>`)}
    </div>`;
  const textBlock = (block, id, eyebrow = null) => html`
    <div class="series-block__text">
      ${eyebrow ? html`<p class="eyebrow">${eyebrow}</p>` : ''}
      <h2 class="series-sec__title" id="${id}"${block.title.en === block.title.th ? html` lang="en"` : ''}>${keep(L(block.title))}</h2>
      ${L(block.text) ? html`<p class="series-sec__text">${L(block.text)}</p>` : ''}
    </div>`;
  // The rows scroll sideways on small screens, so they take keyboard focus (WCAG 2.1.1).
  const planCards = (items, cls, labelledby) => html`
    <ul class="plan-cards ${cls}" role="list" tabindex="0" aria-labelledby="${labelledby}">
      ${items.map((it, i) => html`
      <li class="plan-card">
        <figure>${picture(it.image, { alt: t('series.plan_alt', { name: it.name }), sizes: '(min-width: 64em) 28vw, (min-width: 48em) 44vw, 80vw' })}</figure>
        <p class="plan-card__name"><span aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><span lang="en">${it.name}</span></p>
      </li>`)}
    </ul>`;
  const build = html`
<section class="section series-sec series-build" aria-labelledby="size-title">
  <div class="container">
    <div class="series-block">
      ${textBlock(sp.size, 'size-title')}
      ${diagrams(sp.size.images)}
    </div>
    <div class="series-block series-block--functions" id="functions">
      ${textBlock(sp.functions, 'functions-title', t('series.module_kicker'))}
      ${planCards(sp.functions.items, 'plan-cards--functions', 'functions-title')}
    </div>
    <div class="series-block">
      ${textBlock(sp.customise, 'customise-title')}
      ${diagrams(sp.customise.images, sp.size.images.length)}
    </div>
    <div class="series-block series-block--combine">
      ${textBlock(sp.combine, 'combine-title')}
      ${planCards(sp.combine.items, 'plan-cards--combine', 'combine-title')}
    </div>
  </div>
</section>`;

  /* 05 Materials ------------------------------------------------------------------ */
  const mats = content.materials.filter((x) => x.applies_to.includes(s.id));
  const materials = html`
<section class="section series-sec series-materials" id="materials" aria-labelledby="materials-title">
  <div class="container series-materials__grid">
    <div>
      <h2 class="series-sec__title" id="materials-title">${L(sp.materials.title)}</h2>
      <p class="series-sec__text">${L(sp.materials.text) ?? t('series.materials_fallback', { series: name })}</p>
      <a class="link-arrow" href="${href(lang, 'how-we-build')}">${t('home.process_more')} ${icon('arrow-right', { size: 18 })}</a>
    </div>
    <div class="model-mats">
      ${mats.map((x, i) => html`
      <details class="model-mat"${i === 0 ? html` open` : ''}>
        <summary>
          <span class="model-mat__thumb">${picture(x.image, { alt: '', sizes: '4rem' })}</span>
          <h3 lang="en">${x.name.en}</h3>
          ${icon('chevron-down')}
        </summary>
        <p>${L(x.text)}</p>
      </details>`)}
    </div>
  </div>
</section>`;

  /* 06 Price and offer --------------------------------------------------------------- */
  const offer = settings.offer;
  const promoPending = offer.promotions_status === 'pending-confirmation';
  const priceSec = html`
<section class="section series-sec series-price" id="price" aria-labelledby="price-title">
  <div class="container">
    <div class="series-price__inner">
      <div>
        <h2 class="series-sec__title" id="price-title">${t('series.price_title')}</h2>
        <p class="series-sec__text">${t('series.price_lead', { price })} ${pricePending ? badge(t('status.price_pending'), 'pending') : ''}</p>
        <p class="series-price__links">
          <a class="link-arrow" href="${href(lang, 'projects')}">${t('series.projects_link')} ${icon('arrow-right', { size: 18 })}</a>
        </p>
      </div>
      <div>
        <h3 class="series-offer__label">${t('detail.offer_title')} ${promoPending ? badge(t('status.pending'), 'pending') : ''}</h3>
        <ol class="series-offer" role="list">
          ${offer.promotions.map((x, i) => html`<li><span class="series-offer__num" aria-hidden="true">${i + 1}</span><span>${L(x)}</span></li>`)}
        </ol>
      </div>
    </div>
  </div>
</section>`;

  /* 07 FAQ -------------------------------------------------------------------------- */
  const faq = faqs.length ? html`
<section class="section series-sec faq" id="faq" aria-labelledby="faq-title">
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

  /* 08 Other series ------------------------------------------------------------------ */
  const others = series.filter((x) => x.id !== s.id);
  const otherSec = html`
<section class="section series-sec series-others" aria-labelledby="others-title">
  <div class="container">
    <h2 class="series-sec__title" id="others-title">${t('series.others_title')}</h2>
    <ul class="series-others__list" role="list">
      ${others.map((x) => {
        const ms = content.models.filter((m) => m.series_id === x.id);
        const live = x.status === 'available' && ms.length;
        const img = x.images.identity?.[0];
        const inner = html`
          <span class="series-other__media">${img ? picture(img, { alt: '', sizes: '8rem' }) : ''}</span>
          <span class="series-other__body">
            <span class="series-other__name">${L(x.name)} ${live ? '' : badge(t('status.coming_soon'), 'neutral')}</span>
            ${x.tagline?.en ? html`<span class="series-other__tagline" lang="en">${x.tagline.en}</span>` : L(x.intro) ? html`<span class="series-other__tagline">${L(x.intro)}</span>` : ''}
            ${live ? html`<span class="series-other__meta">${t(ms.length === 1 ? 'homes.series_homes_one' : 'homes.series_homes', { n: ms.length })} · ${t('model.price_from')} ${formatTHB(Math.min(...ms.map((m) => m.price.display_thb)), lang)} ${t('model.currency')}</span>` : ''}
          </span>
          ${live ? icon('arrow-right', { size: 20 }) : ''}`;
        return html`<li>${live
          ? html`<a class="series-other" href="${href(lang, `homes/${x.slug}`)}">${inner}</a>`
          : html`<a class="series-other series-other--soon" href="${settings.contact.line.href}" rel="noopener" data-track="click_line">${inner}<span class="series-other__cta">${icon('chat', { size: 16 })}${t('homes.coming_soon_cta')}</span></a>`}</li>`;
      })}
    </ul>
  </div>
</section>`;

  /* SEO ------------------------------------------------------------------------------ */
  const areaText = models.length > 1 ? `${formatSqm(Math.min(...areas), lang)}–${formatSqm(Math.max(...areas), lang)}` : formatSqm(areas[0], lang);
  const seoVars = { series: name, n: models.length, price, area: areaText };
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: `${SITE_URL}${c.href}` })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: t('series.homes_title', { series: name }),
      itemListElement: models.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: `${name} ${L(m.name)}`, url: `${SITE_URL}${href(lang, m.path)}` })),
    },
  ];

  return page({
    lang, content, path: route.path, bodyClass: 'page-series',
    title: t('series.seo_title', seoVars), description: t('series.seo_desc', seoVars),
    body: [hero, jumpNav, homes, design, build, materials, priceSec, faq, otherSec, contactCta({ t, content, picture })],
    jsonLd,
  });
}
