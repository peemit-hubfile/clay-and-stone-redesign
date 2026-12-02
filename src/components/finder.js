// Smart Home Finder section (docs/home-finder-v2.md), shared by the homepage (#finder)
// and the Home Finder page (/home-finder/, docs/home-finder-page-v1.md).
// Verified model data (photo, name, specs, price, limitations) is rendered here into
// <template>s; src/scripts/finder-ui.js only adds the rule-based reasons and the ranking.
//
// variant 'home': its own H2 title and lead, "How are homes recommended?" disclosure.
// variant 'page': the page's H1 names it (labelledBy); the strip gets a small H2, the
//   disclosure becomes a link to the page's #how section, answers are kept in the
//   address (#use=…&space=…) so results can be shared, and a "Copy link" button shows.
import { html, raw, attrs } from '../lib/html.js';
import { pick, formatTHB } from '../lib/content.js';
import { href } from './layout.js';
import { icon } from './icons.js';
import { modelSpecs, badge } from './ui.js';

// Card photo per model. Real completed-home photos where they exist; the two
// render-only models use their cover and carry a "Visualisation" badge.
export const HOME_PHOTOS = {
  'unwind-standard': { src: '/images/source/projects/6973b669fbc3fdd253829882_standard-13.webp', focus: '40% 55%' },
  'unwind-loft': { src: '/images/source/projects/6973b8474458238b820645c1_loft-13.webp', focus: '55% 45%' },
  'unwind-1bed-2bath': { src: '/images/source/projects/6973bab42483e43311742af3_1bed-2bath-16.webp', focus: '45% 50%' },
};
export const photoOf = (m) => HOME_PHOTOS[m.id] ?? { src: m.images.cover, focus: '50% 50%' };
export const isRenderOnly = (m) => !HOME_PHOTOS[m.id] && m.images.cover_is_visualisation;

export function finderSection({ lang, content, t, picture, variant = 'home', labelledBy = 'finder-title' }) {
  const L = (v) => pick(v, lang).text;
  const { settings, series } = content;
  const f = content.finder;
  const onPage = variant === 'page';
  const available = content.models.filter((m) => m.show_in_finder);
  const total = available.length;
  const seriesName = (m) => L(series.find((s) => s.id === m.series_id).name);
  const nameOf = (m) => `${seriesName(m)} ${L(m.name)}`;
  const limitsOf = (m) => [
    isRenderOnly(m) && t('finder.lim_render'),
    // Price pending is already shown as a badge next to the price.
    m.area_sqm.status === 'pending-confirmation' && t('finder.lim_area'),
    m.sleeping === 'open-plan' && t('finder.lim_open'),
    m.sleeping === 'loft' && t('finder.lim_loft'),
  ].filter(Boolean);
  const hintOf = (q, o) => {
    if (o.hint) return L(o.hint);
    if (q.id !== 'budget') return null;
    const cap = o.effects.find((e) => e.field === 'price.display_thb');
    return cap ? t('finder.budget_count', { n: available.filter((m) => m.price.display_thb <= cap.value).length }) : t('finder.budget_any');
  };
  const finderData = {
    lang,
    finder: f,
    i18n: content.i18n[lang].finder,
    noMatch: { title: L(f.results.no_match.title), text: L(f.results.no_match.text) },
    alwaysNote: L(f.results.always_note),
    contact: { line: settings.contact.line.href, phone: settings.contact.phone.href, phoneLabel: t('finder.call', { phone: settings.contact.phone.display }), lineLabel: t('cta.line') },
    compareHref: href(lang, 'compare'),
    syncUrl: onPage,
    share: onPage,
    models: available.map((m) => ({
      id: m.id, price: m.price, area_sqm: m.area_sqm, bedrooms: m.bedrooms, uses: m.uses, household: m.household,
      plot_fit: m.plot_fit, lifestyle: m.lifestyle, sleeping: m.sleeping, show_in_finder: true,
    })),
  };

  // Results v3 (docs/home-finder-v2.md §6): an editorial recommendation, not a scorecard.
  // The first card is the feature; further matches are compact rows. Reasons arrive as prose.
  const resultCard = (m) => {
    const specs = modelSpecs(m, { t, lang });
    const pending = m.price.status === 'pending-confirmation';
    const limits = limitsOf(m);
    const facts = [
      [t('model.usable_area'), specs[0].text],
      [t('model.bedrooms'), specs[1].text],
      [t('model.bathrooms'), m.bathrooms ?? '–'],
      [t('model.storeys'), m.storeys],
    ];
    return html`
      <article class="result" data-model="${m.id}">
        <a class="result__media" href="${href(lang, m.path)}" tabindex="-1" aria-hidden="true" style="--focus:${photoOf(m).focus}">
          ${picture(photoOf(m).src, { alt: '', sizes: '(min-width: 64em) 44vw, 92vw' })}
          ${isRenderOnly(m) ? badge(t('status.visualisation'), 'overlay') : ''}
        </a>
        <div class="result__body">
          <p class="result__rank" data-result-rank></p>
          <h4 class="result__name"><a href="${href(lang, m.path)}" data-track="view_product">${nameOf(m)}</a></h4>
          <p class="result__why" data-result-why></p>
          <p class="result__specs">${specs.map((x) => x.text).join(' · ')}</p>
          <dl class="result__facts">${facts.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
          <p class="result__price"><span>${t('model.price_from')}</span> <strong>${formatTHB(m.price.display_thb, lang)}</strong> <span>${t('model.currency')} · ${t('model.price_incl_vat')}</span>${pending ? badge(t('status.price_pending'), 'pending') : ''}</p>
          <p class="result__note" data-result-note${attrs({ hidden: limits.length === 0 })}><span class="result__note-label">${t('finder.limits')}</span> <span data-result-limits>${limits.join(' · ')}</span></p>
          <div class="result__actions">
            <a class="btn btn--primary btn--rect btn--sm" href="${href(lang, m.path)}" data-track="view_product">${t('cta.view_home')} ${icon('arrow-right', { size: 16 })}</a>
            <a class="result__line" href="${settings.contact.line.href}" rel="noopener" data-track="click_line">${icon('chat', { size: 18 })}${t('finder.ask_line')}</a>
          </div>
        </div>
      </article>`;
  };

  const intro = onPage
    ? html`
      <h2 class="finder__live-title">${t('finder_page.live_title')}</h2>`
    : html`
      <h2 class="finder__title" id="finder-title">${L(f.intro.title)}</h2>
      <p class="finder__lead">${L(f.intro.lead)}</p>`;
  const how = onPage
    ? html`<a class="finder__how-link" href="#how">${icon('info', { size: 16 })}<span>${t('finder.how')}</span></a>`
    : html`
      <details class="finder__how">
        <summary>${icon('info', { size: 16 })}<span>${t('finder.how')}</span></summary>
        <p>${L(f.intro.disclaimer)}</p>
      </details>`;

  return html`
<section class="section finder${onPage ? ' finder--page' : ''}" id="finder" aria-labelledby="${labelledBy}">
  <div class="container finder__layout">
    <div class="finder__intro">
      ${intro}
      <div class="finder__live">
        <p class="finder__live-count" data-finder-count aria-live="polite">${t('finder.live_all', { total })}</p>
        <ul class="finder__homes" role="list">
          ${available.map((m) => html`
          <li class="finder-home" data-finder-home="${m.id}">
            <a href="${href(lang, m.path)}" data-track="view_product">
              <span class="finder-home__img" style="--focus:${photoOf(m).focus}">${picture(photoOf(m).src, { alt: '', sizes: '8rem' })}</span>
              <span class="finder-home__name"><span>${seriesName(m)}</span>${L(m.name)}</span>
            </a>
          </li>`)}
        </ul>
      </div>
      ${how}
    </div>

    <div class="finder__panel" data-finder>
      <noscript><p class="finder__noscript">${t('home.finder_noscript')} <a href="${href(lang, 'homes')}">${t('nav.homes')}</a></p></noscript>
      <form class="finder__form" data-finder-form hidden novalidate aria-labelledby="${labelledBy}">
        <div class="finder__progress">
          <p class="finder__stepcount" data-finder-step></p>
          <ol class="finder__steps" role="list">
            ${f.questions.map((q, i) => html`<li><button type="button" class="finder__step" data-finder-goto="${i}" disabled><span class="finder__step-bar" aria-hidden="true"></span><span class="finder__step-label">${L(q.short)}</span></button></li>`)}
          </ol>
        </div>
        ${f.questions.map((q, qi) => html`
        <fieldset class="finder__question" data-q="${q.id}"${attrs({ 'data-optional': q.optional ? 'true' : null, hidden: qi > 0 })}>
          <legend class="finder__legend">${L(q.label)}</legend>
          ${q.help ? html`<p class="finder__help">${L(q.help)}</p>` : ''}
          <div class="finder__choices${q.options.some((o) => o.icon) ? '' : ' finder__choices--plain'}">
            ${q.options.map((o) => html`
            <label class="choice">
              <input class="choice__input" type="radio" name="${q.id}" value="${o.id}">
              ${o.icon ? html`<span class="choice__icon">${icon(o.icon, { size: 22 })}</span>` : ''}
              <span class="choice__text"><span class="choice__label">${L(o.label)}</span>${hintOf(q, o) ? html`<span class="choice__hint">${hintOf(q, o)}</span>` : ''}</span>
              <span class="choice__mark" aria-hidden="true">${icon('check', { size: 14 })}</span>
            </label>`)}
          </div>
        </fieldset>`)}
        <div class="finder__nav">
          <button type="button" class="finder__back" data-finder-back>${icon('arrow-left', { size: 18 })}${t('finder.back')}</button>
          <div class="finder__nav-end">
            <button type="button" class="finder__skip" data-finder-skip hidden>${t('finder.skip')}</button>
            <button type="button" class="btn btn--primary btn--rect" data-finder-next>${t('finder.next')} ${icon('arrow-right', { size: 18 })}</button>
          </div>
        </div>
      </form>
      <div class="finder__results" data-finder-results hidden tabindex="-1"></div>
      ${available.map((m) => html`<template data-finder-card="${m.id}">${resultCard(m)}</template>`)}
      <script type="application/json" data-finder-data>${raw(JSON.stringify(finderData).replace(/</g, '\\u003c'))}</script>
    </div>
  </div>
</section>`;
}
