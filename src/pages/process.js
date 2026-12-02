// How We Build (/how-we-build/): the four steps with who does what at each one, the
// timeline at a glance, land and budget, after handover, FAQ. See docs/process-page-v1.md.
// Webflow: the steps map to a CMS collection (process-steps + process-page fields);
// everything else is static sections.
import { html } from '../lib/html.js';
import { makeT, pick, formatTHB } from '../lib/content.js';
import { makePicture } from '../lib/picture.js';
import { page, href, SITE_URL } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { sectionHead, badge, contactCta, breadcrumb, faqAnswer } from '../components/ui.js';
import { PROCESS_ALT } from './home.js';

const FAQ_IDS = ['faq-unwind-series-05', 'faq-projects-06', 'faq-projects-05', 'faq-projects-03', 'faq-unwind-series-04', 'faq-projects-04', 'faq-home-05'];
// A completed home, lived in: the photo for the "after handover" step.
const AFTER_PHOTO = {
  src: '/images/source/projects/6973b669fbc3fdd253829882_standard-13.webp',
  alt: { th: 'บ้าน Unwind Standard Type ที่ส่งมอบแล้ว ระเบียงไม้และประตูกระจกบานใหญ่', en: 'A handed-over Unwind Standard Type home with a timber deck and large glass doors' },
};
// A completed home standing on its raised posts: the land card's photo.
const LAND_PHOTO = {
  src: '/images/source/projects/6973bab578367c101ea895f2_1bed-2bath-15.webp',
  alt: { th: 'บ้าน Unwind 1 Bed 2 Bath ที่ติดตั้งแล้ว ยกพื้นบนเสา กลางสนามหญ้า', en: 'An installed Unwind 1 Bed 2 Bath home raised on posts, on an open lawn' },
};

export function renderProcess({ lang, content, route }) {
  const t = makeT(content.i18n[lang]);
  const L = (v) => pick(v, lang).text;
  const picture = makePicture(content.images);
  const { settings } = content;
  const tl = settings.timeline;
  const offer = settings.offer;
  const days = lang === 'th' ? 'วัน' : 'days';
  const durations = { min: tl.production_days.min, max: tl.production_days.max, d: tl.onsite_assembly_days };
  const who = Object.fromEntries(content.processPage.map((x) => [x.id, x]));

  /* 01 Hero ---------------------------------------------------------------------- */
  const crumbs = [{ label: 'Clay & Stone', href: href(lang) }, { label: t('nav.how_we_build'), href: href(lang, route.path) }];
  // Header: title beside a 2×2 collage of the four real process photos (the sources are
  // 453 px squares, sharp at collage size), then the key numbers on a dark band.
  const hero = html`
<section class="process-hero" aria-labelledby="process-title">
  <div class="container">
    ${breadcrumb(crumbs, { lang })}
    <div class="process-hero__grid">
      <div class="process-hero__text">
        <p class="eyebrow">${t('nav.how_we_build')}</p>
        <h1 class="process-hero__title" id="process-title">${t('home.process_title').split(' ').map((ph, i) => html`${i ? ' ' : ''}<span class="nowrap">${ph}</span>`)}</h1>
        <p class="process-hero__lead">${t('process.lead', durations)}</p>
        <div class="process-hero__actions">
          <a class="btn btn--primary btn--rect" href="#steps-title">${t('process.steps_title')} ${icon('arrow-down', { size: 18 })}</a>
          <a class="link-arrow" href="${href(lang, 'contact')}" data-track="click_contact">${t('home.process_cta')} ${icon('arrow-right', { size: 18 })}</a>
        </div>
      </div>
      <ol class="process-collage" role="list">
        ${content.steps.map((s, i) => html`
        <li class="process-collage__item process-collage__item--${s.order}">
          ${picture(s.image, { alt: L(PROCESS_ALT[i]), sizes: '(min-width: 64em) 22vw, 46vw', priority: i < 2 })}
          <span class="process-collage__tag"><span aria-hidden="true">0${s.order}</span> ${t(`home.process_track_${['design', 'production', 'delivery', 'onsite'][i]}`)}</span>
        </li>`)}
      </ol>
    </div>
  </div>
  <div class="process-band">
    <dl class="container process-band__stats">
      <div><dt>${t('process.stat_production')}</dt><dd>${tl.production_days.min}–${tl.production_days.max} <span>${days}</span></dd></div>
      <div><dt>${t('process.stat_delivery')}</dt><dd>~${tl.delivery_at_production_percent}%</dd></div>
      <div><dt>${t('process.stat_onsite')}</dt><dd>~${tl.onsite_assembly_days} <span>${days}</span></dd></div>
      <div><dt>${t('process.stat_warranty')}</dt><dd>${offer.warranty.structural_years} <span>${t('process.years')}</span></dd></div>
    </dl>
  </div>
</section>`;

  /* 02 Stepper: the four steps (plus after handover) as tabs. One step at a time, its
     photo beside who does what. Without JS every panel is shown in order and the tab
     bar stays hidden. Webflow: the native Tabs component (Tabs Menu + Tabs Content). */
  const when = [
    t('home.process_when_design'),
    `${tl.production_days.min}–${tl.production_days.max} ${days}`,
    t('home.process_when_delivery', { p: tl.delivery_at_production_percent }),
    `~${tl.onsite_assembly_days} ${days}`,
  ];
  const TRACK_KEYS = ['design', 'production', 'delivery', 'onsite'];
  const list = (items, cls) => html`
    <ul class="pstep__list ${cls}" role="list">
      ${items.map((x) => html`<li>${icon(cls === 'pstep__list--we' ? 'check' : 'arrow-right', { size: 16 })}<span>${L(x)}${x.pending ? html` ${badge(t('status.pending'), 'pending', t('process.pending_timing'))}` : ''}</span></li>`)}
    </ul>`;
  const whoBlock = (w) => html`
      <div class="pstep__who">
        <div class="pstep__col">
          <h4 class="pstep__label">${t('process.we_label')}</h4>
          ${list(w.we, 'pstep__list--we')}
        </div>
        <div class="pstep__col pstep__col--you">
          <h4 class="pstep__label">${t('process.you_label')}</h4>
          ${list(w.you, 'pstep__list--you')}
        </div>
      </div>`;
  const items = [
    ...content.steps.map((s, i) => ({
      id: `step-${s.order}`, dot: `0${s.order}`, name: t(`home.process_track_${TRACK_KEYS[i]}`), time: when[i],
      label: t('process.step_label', { n: s.order }), title: L(s.title), text: L(s.text),
      image: s.image, alt: L(PROCESS_ALT[i]), who: who[s.id],
    })),
    ...(who.after ? [{
      id: 'after', dot: null, name: t('process.after_label'), time: `${offer.warranty.structural_years} ${t('process.years')}`,
      label: t('process.after_label'), title: L(who.after.title), text: L(who.after.text),
      image: AFTER_PHOTO.src, alt: L(AFTER_PHOTO.alt), who: who.after,
    }] : []),
  ];
  const steps = html`
<section class="section process-steps" aria-labelledby="steps-title">
  <div class="container">
    ${sectionHead({ title: t('process.steps_title'), id: 'steps-title' })}
    <div class="stepper" data-stepper>
      <div class="stepper__tabs" data-stepper-tabs hidden aria-label="${t('process.tabs_label')}" style="--count:${items.length}">
        ${items.map((it, i) => html`
        <button type="button" class="stepper__tab" id="tab-${it.id}" data-stepper-tab="${i}" aria-controls="${it.id}">
          <span class="stepper__dot" aria-hidden="true">${it.dot ?? icon('shield', { size: 18 })}</span>
          <span class="stepper__name">${it.name}</span>
          <span class="stepper__time">${it.time}</span>
        </button>`)}
      </div>
      <div class="stepper__panels">
        ${items.map((it, i) => html`
        <article class="pstep" id="${it.id}" data-stepper-panel="${i}" aria-labelledby="${it.id}-title">
          <figure class="pstep__media">
            ${picture(it.image, { alt: it.alt, sizes: '(min-width: 64em) 40vw, 92vw', priority: i === 0 })}
            ${it.dot ? html`<span class="pstep__num" aria-hidden="true">${it.dot}</span>` : ''}
          </figure>
          <div class="pstep__body">
            <p class="pstep__meta"><span>${it.label}</span><span class="pstep__time">${icon('clock', { size: 15 })}<span class="visually-hidden">${t('home.process_duration')}: </span>${it.time}</span></p>
            <h3 class="pstep__title" id="${it.id}-title">${it.title}</h3>
            <p class="pstep__text">${it.text}</p>
            ${it.who ? whoBlock(it.who) : ''}
            <div class="pstep__nav" data-stepper-nav hidden>
              ${i > 0 ? html`<button type="button" class="btn btn--ghost btn--sm" data-stepper-go="${i - 1}">${icon('arrow-left', { size: 16 })}${t('process.prev')}</button>` : ''}
              ${i < items.length - 1 ? html`<button type="button" class="btn btn--primary btn--sm" data-stepper-go="${i + 1}">${t('process.next')}: ${items[i + 1].name} ${icon('arrow-right', { size: 16 })}</button>` : html`<a class="btn btn--primary btn--sm" href="${href(lang, 'contact')}" data-track="click_contact">${t('home.process_cta')} ${icon('arrow-right', { size: 16 })}</a>`}
            </div>
          </div>
        </article>`)}
      </div>
    </div>
    <p class="process-steps__note">${icon('info', { size: 16 })}${t('process.overview_note')}</p>
  </div>
</section>`;

  /* 04 Land and budget --------------------------------------------------------------------
     Land: three facts with short headings. Budget: an estimate from the published
     20–30% guideline (pick a design, see house + site work = total), then what the
     price includes and what you prepare as tiles. The estimate is computed here for the
     first design, so it reads correctly without JS; scripts/estimate.js updates it. */
  const budget = offer.budget_guidance;
  const pMin = budget.extra_percent_min;
  const pMax = budget.extra_percent_max;
  const round = (n) => Math.round(n / 1000) * 1000;
  const thb = (n) => formatTHB(n, lang);
  const estimate = (price) => ({ house: price, lo: round(price * pMin / 100), hi: round(price * pMax / 100), tlo: round(price * (1 + pMin / 100)), thi: round(price * (1 + pMax / 100)) });
  const models = [...content.models].sort((a, b) => a.price.display_thb - b.price.display_thb);
  const est = estimate(models[0].price.display_thb);
  const seriesName = (m) => L(content.series.find((x) => x.id === m.series_id).name);
  const unit = t('model.currency');
  const landPoints = [
    { icon: 'truck', title: t('process.land_access_title'), text: t('process.land_access') },
    { icon: 'layers', title: t('process.land_lowlying_title'), text: t('process.land_lowlying') },
    { icon: 'arrow-up-right', title: t('process.land_move_title'), text: t('process.land_move') },
  ];
  const land = html`
<section class="section process-land" aria-labelledby="land-title">
  <div class="container">
    ${sectionHead({ title: t('process.land_title'), lead: t('process.land_lead'), id: 'land-title' })}
    <div class="process-land__rows">
      <article class="process-row process-row--land" aria-labelledby="land-heading">
        <figure class="process-row__media">
          ${picture(LAND_PHOTO.src, { alt: L(LAND_PHOTO.alt), sizes: '(min-width: 64em) 40vw, 92vw' })}
          <figcaption class="process-row__tag">${icon('layers', { size: 14 })}${t('process.land_photo_tag')}</figcaption>
        </figure>
        <div class="process-row__body">
          <h3 class="process-card__title" id="land-heading">${icon('map-pin', { size: 20 })}${t('process.land_heading')}</h3>
          <ol class="land-points" role="list">
            ${landPoints.map((p) => html`
            <li class="land-point">
              <span class="land-point__icon" aria-hidden="true">${icon(p.icon, { size: 20 })}</span>
              <span><strong class="land-point__title">${p.title}</strong><span class="land-point__text">${p.text}</span></span>
            </li>`)}
          </ol>
        </div>
      </article>
      <article class="process-row process-row--budget" aria-labelledby="budget-heading">
        <div class="process-row__body">
          <h3 class="process-card__title" id="budget-heading">${icon('area', { size: 20 })}${t('process.budget_heading')}</h3>
          <p class="process-card__lead">${t('process.budget_lead', { min: pMin, max: pMax })}</p>
          <div class="process-card__split">
            <div>
              <h4 class="pstep__label">${t('model.included')}</h4>
              <ul role="list" class="tiles">${offer.included.map((x) => html`<li class="tile">${icon('check', { size: 16 })}${L(x)}</li>`)}</ul>
            </div>
            <div>
              <h4 class="pstep__label">${t('model.customer_prepares')}</h4>
              <ul role="list" class="tiles tiles--prep">${offer.customer_prepares.map((x) => html`<li class="tile">${icon('arrow-right', { size: 16 })}${L(x)}</li>`)}</ul>
            </div>
          </div>
        </div>
        <div class="estimate" data-estimate data-min="${pMin}" data-max="${pMax}" data-lang="${lang}">
          <fieldset class="estimate__pick">
            <legend class="estimate__title">${t('process.estimate_title')} <span class="estimate__hint">· ${t('process.estimate_model')}</span></legend>
            <div class="estimate__opts">
              ${models.map((m, i) => html`
              <label class="estimate__opt">
                <input type="radio" name="estimate-model" value="${m.price.display_thb}" data-estimate-model${i === 0 ? html` checked` : ''}>
                <span class="estimate__opt-series">${seriesName(m).replace(/\s+Series$/, '')}</span>
                <span class="estimate__opt-name">${L(m.name)}</span>
                <span class="estimate__opt-price">${thb(m.price.display_thb)}</span>
              </label>`)}
            </div>
          </fieldset>
          <div class="estimate__bar" role="img" aria-label="${t('process.estimate_bar')}: 100% + ${pMin}–${pMax}%" style="--house:100; --lo:${pMin}; --hi:${pMax}">
            <span class="estimate__seg estimate__seg--house"></span>
            <span class="estimate__seg estimate__seg--lo"></span>
            <span class="estimate__seg estimate__seg--range"></span>
          </div>
          <dl class="estimate__rows" aria-live="polite">
            <div><dt><span class="estimate__key estimate__key--house" aria-hidden="true"></span>${t('process.estimate_house')}</dt><dd><span data-estimate-out="house">${thb(est.house)}</span> ${unit}</dd></div>
            <div><dt><span class="estimate__key estimate__key--extra" aria-hidden="true"></span>${t('process.estimate_extra', { min: pMin, max: pMax })}</dt><dd><span data-estimate-out="lo">${thb(est.lo)}</span>–<span data-estimate-out="hi">${thb(est.hi)}</span> ${unit}</dd></div>
            <div class="estimate__total"><dt>${t('process.estimate_total')}</dt><dd><span data-estimate-out="tlo">${thb(est.tlo)}</span>–<span data-estimate-out="thi">${thb(est.thi)}</span> <span class="estimate__unit">${unit}</span></dd></div>
          </dl>
          <p class="estimate__note">${icon('info', { size: 14 })}${t('process.estimate_note')}</p>
        </div>
      </article>
    </div>
  </div>
</section>`;

  /* 05 Start: first step CTA --------------------------------------------------------------- */
  const start = html`
<section class="process-start" aria-labelledby="start-title">
  <div class="container">
    <div class="process-start__inner">
      <span class="process-start__mark" aria-hidden="true">01</span>
      <div class="process-start__text">
        <p class="eyebrow eyebrow--light">${t('process.step_label', { n: 1 })}</p>
        <h2 class="process-start__title" id="start-title">${t('home.process_cta_lead')}</h2>
        <p class="process-start__lead">${t('process.cta_lead')}</p>
        <div class="process-start__actions">
          <a class="btn btn--light btn--rect" href="${href(lang, 'contact')}" data-track="click_contact">${t('home.process_cta')} ${icon('arrow-right', { size: 18 })}</a>
          <a class="btn btn--outline-light btn--rect" href="${settings.contact.line.href}" rel="noopener" data-track="click_line">${icon('chat', { size: 18 })}${t('cta.line')}</a>
        </div>
      </div>
      <div class="process-start__panel">
        <h3 class="process-start__panel-title">${t('process.start_list_title')}</h3>
        <ol class="process-start__list" role="list">
          ${[['users', 'start_item_1'], ['layers', 'start_item_2'], ['map-pin', 'start_item_3']].map(([ic, key], i) => html`
          <li><span class="process-start__num" aria-hidden="true">${icon(ic, { size: 18 })}</span><span>${t(`process.${key}`)}</span></li>`)}
        </ol>
      </div>
    </div>
  </div>
</section>`;

  /* 06 FAQ ------------------------------------------------------------------------------- */
  const faqs = FAQ_IDS.map((id) => content.faqs.find((q) => q.id === id)).filter((q) => q && q.visible !== false && L(q.question) && L(q.answer));
  // FAQ: numbered questions (the first open), answers formatted (step runs → list),
  // and a sticky "still have a question?" card beside them.
  const c = settings.contact;
  const faq = faqs.length ? html`
<section class="section faq faq--rich" aria-labelledby="faq-title">
  <div class="container faq__grid">
    <div class="faq__side">
      ${sectionHead({ eyebrow: 'FAQ', title: t('detail.faq_title'), lead: t('process.faq_lead', { n: faqs.length }), id: 'faq-title' })}
      <aside class="faq-help" aria-labelledby="faq-help-title">
        <p class="faq-help__title" id="faq-help-title">${t('process.faq_more_title')}</p>
        <p class="faq-help__lead">${t('process.faq_more_lead')}</p>
        <div class="faq-help__actions">
          <a class="btn btn--primary btn--sm" href="${c.line.href}" rel="noopener" data-track="click_line">${icon('chat', { size: 16 })}${t('cta.line')}</a>
          <a class="btn btn--ghost btn--sm" href="${c.phone.href}" data-track="click_phone">${icon('phone', { size: 16 })}${c.phone.display}</a>
        </div>
        <a class="link-arrow faq-help__more" href="${href(lang, 'knowledge')}">${t('home.faq_more')} ${icon('arrow-right', { size: 16 })}</a>
      </aside>
    </div>
    <div class="faq__list">
      ${faqs.map((q, i) => html`
      <details class="faq__item"${i === 0 ? html` open` : ''}>
        <summary><span class="faq__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3>${L(q.question)}</h3>${icon('chevron-down')}</summary>
        <div class="faq__answer">${faqAnswer(L(q.answer))}</div>
      </details>`)}
    </div>
  </div>
</section>` : '';

  /* SEO: breadcrumb + HowTo (the four published steps) ------------------------------------------ */
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: `${SITE_URL}${c.href}` })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: t('home.process_title'),
      step: content.steps.map((s) => ({ '@type': 'HowToStep', position: s.order, name: L(s.title), text: L(s.text), url: `${SITE_URL}${href(lang, route.path)}#step-${s.order}` })),
    },
  ];

  return page({
    lang, content, path: route.path, bodyClass: 'page-process',
    title: t('process.seo_title'), description: t('process.seo_desc', durations),
    body: [hero, steps, land, start, faq, contactCta({ t, content, picture })],
    jsonLd,
  });
}
