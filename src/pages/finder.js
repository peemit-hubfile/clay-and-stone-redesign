// Home Finder (/home-finder/), see docs/home-finder-page-v1.md. The destination of
// every "Home Finder" link in the header and menu. The page leads with the finder
// itself (the same component as the homepage, components/finder.js), then explains
// the rules behind each answer, says what the finder cannot judge, and offers the
// other ways to choose. Rules and counts are read from finder.json and models.json
// at build time, so the explanation cannot drift from what the engine does.
import { html } from '../lib/html.js';
import { makeT, pick } from '../lib/content.js';
import { makePicture } from '../lib/picture.js';
import { page, href, SITE_URL } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { breadcrumb, contactCta } from '../components/ui.js';
import { finderSection } from '../components/finder.js';
import { test } from '../scripts/finder-engine.js';

export function renderFinder({ lang, content, route }) {
  const t = makeT(content.i18n[lang]);
  const L = (v) => pick(v, lang).text;
  const picture = makePicture(content.images);
  const f = content.finder;
  const pool = content.models.filter((m) => m.show_in_finder);
  const provinces = new Set(content.galleries.flatMap((g) => g.locations.map((l) => l.province)));
  const pad = (n) => String(n).padStart(2, '0');

  /* 01 Header ------------------------------------------------------------------------ */
  const crumbs = [
    { label: 'Clay & Stone', href: href(lang) },
    { label: t('nav.homes'), href: href(lang, 'homes') },
    { label: t('nav.finder'), href: href(lang, route.path) },
  ];
  const facts = [
    ['layers', t('finder_page.fact_questions', { n: f.questions.length })],
    ['clock', t('finder_page.fact_time')],
    ['shield', t('finder_page.fact_private')],
  ];
  // Thai: keep each phrase whole so the title only breaks between phrases.
  const title = L(f.intro.title);
  const hero = html`
<section class="hf-hero" aria-labelledby="hf-title">
  <div class="container">
    ${breadcrumb(crumbs, { lang })}
    <div class="hf-hero__grid">
      <div>
        <p class="kn-eyebrow"><span aria-hidden="true">—</span> ${t('finder_page.eyebrow')}</p>
        <h1 class="hf-hero__title" id="hf-title">${lang === 'th' ? title.split(' ').map((ph, i) => html`${i ? ' ' : ''}<span class="nowrap">${ph}</span>`) : title}</h1>
        <p class="hf-hero__lead">${L(f.intro.lead)}</p>
      </div>
      <ul class="hf-facts" role="list">
        ${facts.map(([ic, text]) => html`<li>${icon(ic, { size: 18 })}<span>${text}</span></li>`)}
      </ul>
    </div>
  </div>
</section>`;

  /* 02 The finder (shared component; answers kept in the address) ---------------------- */
  const finder = finderSection({ lang, content, t, picture, variant: 'page', labelledBy: 'hf-title' });

  /* 03 How it works: principles, then every question's rules with live counts ---------- */
  const principles = [
    ['check', t('finder_page.rule_require_title'), t('finder_page.rule_require_text')],
    ['layers', t('finder_page.rule_boost_title'), t('finder_page.rule_boost_text')],
    ['arrow-down', t('finder_page.rule_order_title'), t('finder_page.rule_order_text', { max: f.results.max_results })],
  ];
  const tagOf = { require: 'tag_require', boost: 'tag_boost', note: 'tag_note' };
  const effectRow = (e) => {
    const n = pool.filter((m) => test(m, e)).length;
    return html`
              <li class="hf-effect hf-effect--${e.type}">
                <span class="hf-tag">${t(`finder_page.${tagOf[e.type]}`)}</span>
                <span class="hf-effect__text">${L(e.reason)}</span>
                ${e.type === 'note' ? '' : html`<span class="hf-effect__n">${t('finder_page.fits', { n, total: pool.length })}</span>`}
              </li>`;
  };
  const rules = html`
      <div class="hf-rules">
        <h3 class="hf-rules__label">${t('finder_page.rules_label')}</h3>
        ${f.questions.map((q, qi) => html`
        <details class="hf-q"${qi === 0 ? html` open` : ''}>
          <summary class="hf-q__summary">
            <span class="hf-q__num">${pad(qi + 1)}</span>
            <span class="hf-q__text"><span class="hf-q__short">${L(q.short)}${q.optional ? html` <span class="hf-q__opt">${t('finder_page.optional')}</span>` : ''}</span>${L(q.label)}</span>
            <span class="hf-q__icon" aria-hidden="true">${icon('chevron-down', { size: 18 })}</span>
          </summary>
          <dl class="hf-q__options">
            ${q.options.map((o) => html`
            <div class="hf-opt">
              <dt>${L(o.label)}</dt>
              <dd><ul class="hf-effects" role="list">${o.effects.length ? o.effects.map(effectRow) : html`<li class="hf-effect"><span class="hf-effect__text hf-effect__text--muted">${t('finder_page.no_filter')}</span></li>`}</ul></dd>
            </div>`)}
          </dl>
        </details>`)}
      </div>`;
  const budgetQ = f.questions.find((q) => q.id === 'budget');
  const limits = [
    ['map-pin', t('finder_page.limit_plot'), L(f.results.always_note)],
    ['area', t('finder_page.limit_budget'), L(budgetQ?.help)],
    ['layers', t('finder_page.limit_change'), L(f.results.no_match.text)],
  ].filter(([, , text]) => text);
  const how = html`
<section class="section hf-how" id="how" aria-labelledby="hf-how-title">
  <div class="container">
    <div class="hf-how__grid">
      <div class="hf-how__intro">
        <p class="kn-eyebrow"><span aria-hidden="true">—</span> ${t('finder_page.how_eyebrow')}</p>
        <h2 class="kn-h2" id="hf-how-title">${t('finder_page.how_title')}</h2>
        <p class="hf-how__lead">${L(f.intro.disclaimer)}</p>
        <ol class="hf-principles" role="list">
          ${principles.map(([ic, h, text]) => html`<li><span class="hf-principles__icon">${icon(ic, { size: 18 })}</span><div><h3>${h}</h3><p>${text}</p></div></li>`)}
        </ol>
      </div>
      ${rules}
    </div>

    <div class="hf-limits">
      <h2 class="hf-limits__title">${t('finder_page.limits_title')}</h2>
      <ul class="hf-limits__list" role="list">
        ${limits.map(([ic, h, text]) => html`<li>${icon(ic, { size: 22 })}<h3>${h}</h3><p>${text}</p></li>`)}
      </ul>
      <a class="btn btn--primary btn--rect" href="${href(lang, 'contact')}#book" data-track="click_contact">${icon('map-pin', { size: 18 })}${t('finder_page.limits_cta')}</a>
    </div>
  </div>
</section>`;

  /* 04 Other ways to choose ------------------------------------------------------------- */
  const ways = [
    { path: 'homes', title: t('finder_page.alt_homes'), text: t('finder_page.alt_homes_text', { n: content.models.length }), img: content.models.find((m) => m.id === 'unwind-loft')?.images.cover },
    { path: 'compare', title: t('finder_page.alt_compare'), text: t('finder_page.alt_compare_text'), img: content.models.find((m) => m.id === 'unwind-standard')?.images.floor_plan, plan: true },
    { path: 'projects', title: t('finder_page.alt_projects'), text: t('finder_page.alt_projects_text', { n: provinces.size }), img: '/images/source/projects/6973bab4d476f82d4bdef766_1bed-2bath-07.webp' },
  ];
  const alt = html`
<section class="section hf-alt" aria-labelledby="hf-alt-title">
  <div class="container">
    <p class="kn-eyebrow"><span aria-hidden="true">—</span> ${t('finder_page.alt_eyebrow')}</p>
    <h2 class="kn-h2" id="hf-alt-title">${t('finder_page.alt_title')}</h2>
    <ul class="hf-ways" role="list">
      ${ways.map((w) => html`
      <li>
        <a class="hf-way" href="${href(lang, w.path)}">
          <span class="hf-way__media${w.plan ? ' hf-way__media--plan' : ''}">${w.img ? picture(w.img, { alt: '', sizes: '(min-width: 64em) 30vw, 92vw' }) : ''}</span>
          <span class="hf-way__body">
            <span class="hf-way__title">${w.title}</span>
            <span class="hf-way__text">${w.text}</span>
          </span>
          <span class="hf-way__arrow" aria-hidden="true">${icon('arrow-right', { size: 20 })}</span>
        </a>
      </li>`)}
    </ul>
  </div>
</section>`;

  const jsonLd = [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.label, item: `${SITE_URL}${x.href}` })) }];

  return page({
    lang, content, path: route.path, bodyClass: 'page-finder',
    title: t('finder_page.seo_title'), description: t('finder_page.seo_desc'),
    body: [hero, finder, how, alt, contactCta({ t, content, picture })],
    jsonLd,
  });
}
