// Compare Homes (/compare/): pick up to three designs (two on a phone) and read them
// side by side: price and estimated total budget, size, living, floor plan. Every home
// is in the HTML; the script only hides the columns that are not picked, so without JS
// the page is one table of all homes that scrolls sideways. See docs/compare-page-v1.md.
// Webflow: one CMS Collection List per row is heavy; build the table from a single
// "Homes" Collection List of columns (each column one item) and keep this page script.
import { html } from '../lib/html.js';
import { makeT, pick, formatTHB, formatSqm } from '../lib/content.js';
import { makePicture } from '../lib/picture.js';
import { page, href, SITE_URL } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { breadcrumb, badge, lightboxDialog, jsonData, fullImage } from '../components/ui.js';

// Shown first on a wide screen: the smallest, a one-bedroom and the other series.
const DEFAULT = ['unwind-standard', 'unwind-1bed-2bath', 'alive-2bed-2bath'];

export function renderCompare({ lang, content, route }) {
  const t = makeT(content.i18n[lang]);
  const L = (v) => pick(v, lang).text;
  const picture = makePicture(content.images);
  const c = content.settings.contact;
  const offer = content.settings.offer;
  const budget = offer.budget_guidance;
  const models = content.models.filter((m) => m.show_in_compare);
  const seriesOf = (m) => content.series.find((s) => s.id === m.series_id);
  const fullName = (m) => `${L(seriesOf(m).name)} ${L(m.name)}`;
  const maxUsable = Math.max(...models.map((m) => m.area_sqm.usable));
  const millions = (n) => (n / 1e6).toFixed(2);
  const pending = (m) => m.price.status === 'pending-confirmation';
  const rooms = (m) => (m.sleeping === 'open-plan' ? t('model.open_plan') : m.sleeping === 'loft' ? t('model.loft') : String(m.bedrooms));
  const sqm = (n) => (n == null ? '–' : html`${formatSqm(n, lang)} <span class="cmp-unit">${t('model.sqm')}</span>`);

  /* 01 Header and picker -------------------------------------------------------------- */
  const crumbs = [
    { label: 'Clay & Stone', href: href(lang) },
    { label: t('nav.homes'), href: href(lang, 'homes') },
    { label: t('compare.title'), href: href(lang, route.path) },
  ];
  const hero = html`
<section class="cmp-hero" aria-labelledby="cmp-title">
  <div class="container">
    ${breadcrumb(crumbs, { lang })}
    <div class="cmp-hero__head">
      <div>
        <p class="kn-eyebrow"><span aria-hidden="true">—</span> ${t('compare.eyebrow')}</p>
        <h1 class="cmp-hero__title" id="cmp-title">${lang === 'th' ? t('compare.title').split(' ').map((ph, i) => html`${i ? ' ' : ''}<span class="nowrap">${ph}</span>`) : t('compare.title')}</h1>
      </div>
      <p class="cmp-hero__lead">${t('compare.lead')}</p>
    </div>
    <fieldset class="cmp-pick" data-cmp-pick hidden>
      <legend class="cmp-pick__legend"><span>${t('compare.pick_label')}</span><span class="cmp-pick__count" data-cmp-count aria-hidden="true"></span></legend>
      <div class="cmp-pick__grid">
        ${models.map((m) => html`
        <label class="cmp-opt">
          <input type="checkbox" value="${m.id}" data-cmp-opt>
          <span class="cmp-opt__media">${picture(m.images.cover, { alt: '', sizes: '(min-width: 64em) 14rem, 40vw' })}</span>
          <span class="cmp-opt__body">
            <span class="cmp-opt__series">${L(seriesOf(m).name)}</span>
            <span class="cmp-opt__name">${L(m.name)}</span>
            <span class="cmp-opt__meta">${formatSqm(m.area_sqm.usable, lang)} ${t('model.sqm')} · ${formatTHB(m.price.display_thb, lang)}</span>
          </span>
          <span class="cmp-opt__tick" aria-hidden="true">${icon('check', { size: 14 })}</span>
        </label>`)}
      </div>
      <p class="cmp-pick__status" role="status" data-cmp-status data-max="${t('compare.max')}" data-empty="${t('compare.empty')}" data-picked="${t('compare.picked')}"></p>
    </fieldset>
  </div>
</section>`;

  /* 02 The table ------------------------------------------------------------------------ */
  // One row: label (+ optional hint), then a cell per home. `v` is what "show only
  // differences" compares; rows marked keep are never hidden.
  const row = (label, cell, { hint = null, v = null, keep = false, cls = '' } = {}) => html`
          <tr class="cmp-row ${cls}" data-cmp-row${keep ? html` data-keep` : ''}>
            <th scope="row">${label}${hint ? html`<span class="cmp-row__hint">${hint}</span>` : ''}</th>
            ${models.map((m) => html`<td data-col="${m.id}" data-v="${v ? v(m) : ''}">${cell(m)}</td>`)}
          </tr>`;
  const group = (label) => html`
          <tr class="cmp-group" data-cmp-group><th scope="colgroup" colspan="${models.length + 1}">${label}</th></tr>`;
  const anyOther = models.some((m) => m.area_sqm.other);
  const otherText = (m) => (m.area_sqm.other?.pet_house ? html`${formatSqm(m.area_sqm.other.pet_house, lang)} <span class="cmp-unit">${t('model.sqm')}</span><span class="cmp-cell__note">${t('model.pet_house')}</span>` : '–');
  const uses = (m) => html`<ul class="cmp-tags" role="list">${m.uses.map((u) => html`<li>${t(`detail.use_${u.replace(/-/g, '_')}`)}</li>`)}</ul>`;

  const table = html`
<section class="section cmp" aria-labelledby="cmp-caption" data-cmp>
  <div class="container">
    <div class="cmp-tools" data-cmp-tools hidden>
      <label class="cmp-switch">
        <input type="checkbox" role="switch" data-cmp-diff>
        <span class="cmp-switch__track" aria-hidden="true"></span>
        <span>${t('compare.diff')}</span>
      </label>
      <p class="cmp-tools__note">${t('homes.price_footnote')}</p>
    </div>
    <div class="cmp-wrap" role="region" aria-labelledby="cmp-caption" tabindex="0" data-cmp-wrap>
      <table class="cmp-table" data-cmp-table>
        <caption id="cmp-caption" class="visually-hidden">${t('compare.table_caption')}</caption>
        <thead>
          <tr class="cmp-headrow">
            <td class="cmp-corner"><span class="cmp-corner__label">${t('compare.col_label')}</span></td>
            ${models.map((m) => html`
            <th scope="col" data-col="${m.id}">
              <div class="cmp-home">
                <a class="cmp-home__media" href="${href(lang, m.path)}" tabindex="-1" aria-hidden="true">
                  ${picture(m.images.cover, { alt: '', sizes: '(min-width: 64em) 22vw, 45vw' })}
                  ${m.images.cover_is_visualisation ? badge(t('status.visualisation'), 'overlay') : ''}
                </a>
                <span class="cmp-home__series">${L(seriesOf(m).name)}</span>
                <a class="cmp-home__name" href="${href(lang, m.path)}">${L(m.name)}</a>
                <button type="button" class="cmp-home__remove" data-cmp-remove="${m.id}" aria-label="${t('compare.remove', { name: fullName(m) })}" hidden>${icon('x', { size: 16 })}</button>
              </div>
            </th>`)}
          </tr>
        </thead>
        <tbody>
          ${group(t('compare.g_price'))}
          ${row(html`${t('model.price_from')} <span class="cmp-unit">(${t('model.currency')})</span>`,
            (m) => html`<span class="cmp-price">${formatTHB(m.price.display_thb, lang)}${pending(m) ? html`<span class="cmp-mark" title="${t('status.price_pending')}">*</span>` : ''}</span>`,
            { v: (m) => m.price.display_thb, cls: 'cmp-row--price' })}
          ${row(t('compare.price_sqm'), (m) => formatTHB(Math.round(m.price.display_thb / m.area_sqm.usable / 100) * 100, lang),
            { v: (m) => Math.round(m.price.display_thb / m.area_sqm.usable / 100) })}
          ${row(t('compare.budget'),
            (m) => html`${millions(m.price.display_thb * (1 + budget.extra_percent_min / 100))}–${millions(m.price.display_thb * (1 + budget.extra_percent_max / 100))} <span class="cmp-unit">${t('compare.million')}</span>`,
            { hint: t('compare.budget_hint', { min: budget.extra_percent_min, max: budget.extra_percent_max }), v: (m) => m.price.display_thb })}

          ${group(t('compare.g_size'))}
          ${row(t('model.usable_area'),
            (m) => html`<span class="cmp-area">${sqm(m.area_sqm.usable)}</span><span class="cmp-bar" aria-hidden="true"><span style="--w:${(m.area_sqm.usable / maxUsable * 100).toFixed(1)}%"></span></span>`,
            { v: (m) => m.area_sqm.usable, cls: 'cmp-row--area' })}
          ${row(t('model.interior'), (m) => sqm(m.area_sqm.interior_incl_toilet), { v: (m) => m.area_sqm.interior_incl_toilet })}
          ${row(t('model.terrace'), (m) => sqm(m.area_sqm.terrace), { v: (m) => m.area_sqm.terrace })}
          ${anyOther ? row(t('compare.extra'), otherText, { v: (m) => m.area_sqm.other?.pet_house ?? '' }) : ''}

          ${group(t('compare.g_living'))}
          ${row(t('model.bedrooms'), rooms, { v: rooms })}
          ${row(t('model.bathrooms'), (m) => m.bathrooms ?? '–', { v: (m) => m.bathrooms })}
          ${row(t('model.storeys'), (m) => m.storeys, { v: (m) => m.storeys })}
          ${row(t('compare.suits'), uses, { v: (m) => m.uses.join() })}
          ${row(t('compare.land'), (m) => (m.plot_fit ? t(`detail.plot_${m.plot_fit}`) : '–'), { v: (m) => m.plot_fit ?? '' })}

          ${group(t('compare.g_plan'))}
          ${row(html`<span class="visually-hidden">${t('model.floor_plan')}</span>`, (m) => html`
            <a class="cmp-plan" href="${fullImage(content.images, m.images.floor_plan)}" data-cmp-plan="${m.id}">
              ${picture(m.images.floor_plan, { alt: t('detail.plan_alt', { name: fullName(m) }), sizes: '(min-width: 64em) 22vw, 45vw' })}
              <span class="cmp-plan__zoom">${icon('area', { size: 14 })}<span class="visually-hidden">${t('compare.plan_open', { name: fullName(m) })}</span></span>
            </a>`, { keep: true, cls: 'cmp-row--plan' })}
          ${row(html`<span class="visually-hidden">${t('compare.view')}</span>`, (m) => html`
            <div class="cmp-actions">
              <a class="btn btn--primary btn--sm" href="${href(lang, m.path)}">${t('compare.view')}<span class="visually-hidden"> ${fullName(m)}</span></a>
              <a class="cmp-actions__book" href="${href(lang, 'contact')}#book-${m.id}" data-track="click_contact">${icon('map-pin', { size: 15 })}${t('compare.book')}<span class="visually-hidden"> (${fullName(m)})</span></a>
            </div>`, { keep: true, cls: 'cmp-row--actions' })}
        </tbody>
      </table>
    </div>
  </div>
  <div class="cmp-bar-top" aria-hidden="true" data-cmp-bar>
    <div class="container cmp-bar-top__grid">
      <span class="cmp-bar-top__label">${t('compare.eyebrow')}</span>
      ${models.map((m) => html`<span class="cmp-bar-top__item" data-col="${m.id}"><span class="cmp-bar-top__name">${L(m.name)}</span><span class="cmp-bar-top__price">${formatTHB(m.price.display_thb, lang)}</span></span>`)}
    </div>
  </div>
</section>`;

  /* 03 Same in every home ---------------------------------------------------------------- */
  const same = html`
<section class="section cmp-same" aria-labelledby="same-title">
  <div class="container cmp-same__grid">
    <div>
      <p class="kn-eyebrow"><span aria-hidden="true">—</span> ${t('compare.same_eyebrow')}</p>
      <h2 class="kn-h2" id="same-title">${t('compare.same_title')}</h2>
      <p class="cmp-same__lead">${t('compare.same_lead')}</p>
    </div>
    <ul class="cmp-same__list" role="list">
      ${offer.included.map((x) => html`<li>${icon('check', { size: 16 })}${L(x)}</li>`)}
      <li>${icon('shield', { size: 16 })}${t('detail.warranty_title')} ${t('detail.warranty_text', { g: offer.warranty.general_workmanship_years, s: offer.warranty.structural_years })}</li>
      <li>${icon('truck', { size: 16 })}${t('detail.quick_install', { km: offer.free_installation_radius_km })}</li>
    </ul>
  </div>
</section>`;

  /* 04 Still deciding --------------------------------------------------------------------- */
  const help = html`
<section class="kn-ask" aria-labelledby="cmp-help-title">
  <div class="container kn-ask__inner">
    <div>
      <h2 class="kn-ask__title" id="cmp-help-title">${t('compare.help_title')}</h2>
      <p class="kn-ask__lead">${t('compare.help_lead')}</p>
    </div>
    <div class="cmp-help__actions">
      <a class="btn btn--light btn--rect" href="${href(lang, 'contact')}#book" data-track="click_contact">${icon('map-pin', { size: 18 })}${t('compare.book')}</a>
      <a class="btn btn--outline-light btn--rect" href="${c.line.href}" rel="noopener" data-track="click_line">${icon('chat', { size: 18 })}${t('cta.line')}</a>
    </div>
  </div>
</section>`;

  const lightbox = lightboxDialog({
    t,
    label: t('model.floor_plan'),
    data: jsonData('data-cmp-plans', Object.fromEntries(models.map((m) => [m.id, { src: fullImage(content.images, m.images.floor_plan), alt: t('detail.plan_alt', { name: fullName(m) }) }]))),
  });
  const defaults = jsonData('data-cmp-default', DEFAULT.filter((id) => models.some((m) => m.id === id)));

  const jsonLd = [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.label, item: `${SITE_URL}${x.href}` })) }];

  return page({
    lang, content, path: route.path, bodyClass: 'page-compare',
    title: t('compare.seo_title'), description: t('compare.seo_desc', { n: models.length }),
    body: [hero, table, same, help, lightbox, defaults],
    jsonLd,
  });
}
