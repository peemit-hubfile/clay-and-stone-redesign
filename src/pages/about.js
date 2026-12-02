// About (/about/), see docs/about-page-v1.md. The live page has an intro, "What We Do"
// in four lines, three team portraits and the owner reviews. This page keeps all of that
// (verbatim) and makes it easy to scan and act on:
//   an immersive photo header with two quick actions (meet the team, book a visit),
//   a floating card of key facts, the story, the brand's three taglines as promises backed by published facts,
//   the team, owners' words in a swipeable row, and the showroom invitation.
import { html } from '../lib/html.js';
import { makeT, pick } from '../lib/content.js';
import { makePicture } from '../lib/picture.js';
import { page, href, SITE_URL } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { breadcrumb } from '../components/ui.js';
import { PROVINCES_TH } from '../components/owners.js';
import { PROCESS_ALT } from './home.js';
import { photoOf } from '../components/finder.js';

const P = (f) => `/images/source/projects/${f}.webp`;
// Completed-home photos only, none with poles or wires in frame.
// Hero: a delivered Unwind 1 Bed 2 Bath (Suphanburi), the house in the live page's share image.
const HERO = { src: P('6973bab596eb0953b6c83d71_1bed-2bath-14'), model: 'unwind-1bed-2bath' };
const STORY_PHOTOS = [P('6973b8472c0b641bd8960e9a_loft-14'), P('6973b66941412be4346387c5_standard-05')];
// Promise 1: inside a Loft Type, shown beside the Loft floor plan.
const VALUE_PHOTO = P('6973b847be9db0cf140924a9_loft-04');
// Showroom band: decorative (alt ''), not the showroom itself.
const VISIT_PHOTO = P('6973bab578367c101ea895f2_1bed-2bath-15');

// team.json has the roles and credentials in Thai only (the live EN page shows Thai).
// Proposed English translations, for approval; the Thai originals are unchanged.
const TEAM_EN = {
  'team-1': { role: 'Design Director / Architect', credentials: ['Special lecturer, Faculty of Architecture, Chulalongkorn University', 'MSc in Advanced Sustainable Design, University of Edinburgh, UK', 'More than 15 years in architectural design, green building consultancy and project development'] },
  'team-2': { role: 'Founder / Architect', credentials: ['Master of Real Estate (MRE), Thammasat University', 'More than 15 years in architectural design and residential development'] },
  'team-3': { role: 'Construction Director / Architect', credentials: ['Bachelor of Architecture, Silpakorn University', 'More than 15 years in construction management and construction'] },
};

// Owners' words about working with the team. Each excerpt must be a verbatim substring
// of the owner's quote in testimonials.json (checked here and by tests/about-check.mjs).
const FOUNDER_QUOTE = { id: 't4', excerpt: { th: 'ได้พูดคุยกับเจ้าของบริษัทโดยตรง ซึ่งเป็นผู้ออกแบบและควบคุมงาน', en: 'Speaking directly with the company owner, who oversees both design and construction, gave me clear and thorough information' } };
const OWNER_QUOTES = [
  { id: 't3', excerpt: { th: 'การได้บ้านตัวอย่างกับเจ้าของและสถาปนิกของ Clay & Stone โดยตรงทำให้มั่นใจในคุณภาพ', en: 'Visiting the show house with the owner and architect of Clay & Stone gave me confidence in the quality of the materials' } },
  { id: 't6', excerpt: { th: 'คุณเทพสามารถตอบข้อสงสัยต่างๆ ได้ชัดเจน', en: 'Khun Thep was able to answer our questions clearly and provided helpful assistance and advice' } },
  // Published in English only (the live TH page shows it in English too).
  { id: 't1', excerpt: { en: 'I visited the showroom and met an architect (I believe he is the owner) he provided all information and explained every single detail which I wondered about' } },
];
const AFTERCARE_QUOTE = { id: 't5', excerpt: { th: 'บริษัทรับผิดชอบ ดูแล และให้คำปรึกษาหลังการขายเป็นอย่างดี', en: 'The company is responsible and attentive, offering reliable after-sales care and consultation' } };

export function renderAbout({ lang, content, route }) {
  const t = makeT(content.i18n[lang]);
  const L = (v) => pick(v, lang).text;
  const picture = makePicture(content.images);
  const { settings } = content;
  const tl = settings.timeline;
  const w = settings.offer.warranty;
  const c = settings.contact;
  const pad = (n) => String(n).padStart(2, '0');
  const provinceName = (p) => (lang === 'th' ? PROVINCES_TH[p] ?? p : p);
  const modelOf = (id) => content.models.find((m) => m.id === id);
  const fullName = (m) => L(m.full_name) ?? `${L(content.series.find((s) => s.id === m.series_id).name)} ${L(m.name)}`;
  const provinces = new Set(content.galleries.flatMap((g) => g.locations.map((l) => l.province)));
  const quoteOf = (q) => {
    const tm = content.testimonials.find((x) => x.id === q.id);
    const ql = q.excerpt[lang] && tm?.quote[lang] ? lang : 'en';
    const text = q.excerpt[ql];
    return tm && text && tm.quote[ql]?.includes(text) ? { tm, text, lang: ql } : null; // never show an unverified excerpt
  };
  const ownerMeta = ({ tm }) => {
    const m = modelOf(tm.model_id);
    return html`<strong>${L(tm.name)}</strong><span>${m ? html`<a href="${href(lang, m.path)}">${fullName(m)}</a>` : ''}${tm.province ? html` · ${provinceName(tm.province)}` : ''}</span>`;
  };

  /* 01 Header: full-bleed photo, title and two quick actions; facts float over its foot */
  const crumbs = [{ label: 'Clay & Stone', href: href(lang) }, { label: t('nav.about'), href: href(lang, route.path) }];
  const heroModel = modelOf(HERO.model);
  const heroPlace = content.galleries.find((g) => g.model_id === HERO.model)?.locations[0]?.province;
  const facts = [
    [t('about.fact_team_value'), t('about.fact_team_unit'), t('about.fact_team')],
    [t('about.fact_years_value'), t('about.fact_years_unit'), t('about.fact_years')],
    [String(provinces.size), t('about.fact_provinces_unit'), t('about.fact_provinces')],
    [String(w.structural_years), t('about.fact_warranty_unit'), t('process.stat_warranty')],
  ];
  const hero = html`
<section class="ab-hero" aria-labelledby="ab-title">
  <div class="ab-hero__band">
    <figure class="ab-hero__media" data-parallax>${picture(HERO.src, { alt: t('about.photo_alt'), sizes: '100vw', priority: true })}</figure>
    <div class="container ab-hero__inner">
      <div class="ab-hero__crumbs">${breadcrumb(crumbs, { lang })}</div>
      <div class="ab-hero__text">
        <p class="ab-hero__eyebrow"><span aria-hidden="true">—</span> ${t('about.eyebrow')}</p>
        <h1 class="ab-hero__title" id="ab-title">Clay &amp; Stone <span class="ab-hero__sub" lang="en">${t('about.sub')}</span></h1>
        <div class="ab-hero__actions">
          <a class="btn btn--light btn--rect" href="#team">${t('about.hero_team')} ${icon('arrow-down', { size: 18 })}</a>
          <a class="btn btn--outline-light btn--rect" href="${href(lang, 'contact')}#book" data-track="click_contact">${icon('map-pin', { size: 18 })}${t('about.visit_book')}</a>
        </div>
      </div>
      ${heroModel && heroPlace ? html`<p class="ab-hero__caption"><a href="${href(lang, heroModel.path)}">${t('about.photo_caption', { model: fullName(heroModel), province: provinceName(heroPlace) })}</a></p>` : ''}
    </div>
  </div>
  <div class="container">
    <dl class="ab-facts">
      ${facts.map(([v, unit, label]) => html`<div><dt>${label}</dt><dd><span class="ab-facts__n">${v}</span> ${unit}</dd></div>`)}
    </dl>
  </div>
</section>`;

  /* 02 Story: the live intro with its key phrase marked, two captioned photos, team badge -------------- */
  // Key phrases of the verbatim copy are emphasised, never reworded.
  const emph = (text, phrase, cls) => {
    const i = phrase ? text.indexOf(phrase) : -1;
    return i < 0 ? text : html`${text.slice(0, i)}<span class="${cls}">${phrase}</span>${text.slice(i + phrase.length)}`;
  };
  const storyModels = ['unwind-loft', 'unwind-standard'].map(modelOf);
  const team = [...content.team].sort((a, b) => a.order - b.order);
  const story = html`
<section class="section ab-story" id="story" aria-labelledby="ab-story-title">
  <div class="container ab-story__grid">
    <div class="ab-story__text">
      <p class="kn-eyebrow"><span aria-hidden="true">—</span> ${t('about.story_eyebrow')}</p>
      <h2 class="kn-h2 ab-story__title" id="ab-story-title">${emph(t('about.story_title'), t('about.story_title_em'), 'ab-em')}</h2>
      <p class="ab-story__intro">${emph(t('about.intro'), t('about.intro_em'), 'ab-hl')}</p>
    </div>
    <div class="ab-story__photos">
      ${STORY_PHOTOS.map((src, i) => html`
      <figure class="ab-story__photo ab-story__photo--${i + 1}" data-reveal>
        ${picture(src, { alt: '', sizes: '(min-width: 64em) 26vw, 60vw' })}
        ${storyModels[i] ? html`<figcaption>${fullName(storyModels[i])}</figcaption>` : ''}
      </figure>`)}
      <a class="ab-story__badge" href="#team" data-reveal>
        <span class="ab-story__faces" aria-hidden="true">${team.map((p) => html`<span>${picture(p.photo, { alt: '', sizes: '2.75rem' })}</span>`)}</span>
        <span class="ab-story__badge-text"><strong>${t('about.badge_title', { n: team.length })}</strong><span class="ab-story__badge-link">${t('about.hero_team')} ${icon('arrow-down', { size: 14 })}</span></span>
      </a>
    </div>
  </div>
</section>`;

  /* 03 Three promises: each of the brand's taglines followed by its evidence, and each
     laid out for its own evidence (not one template three times):
       01 Design: a Loft interior photo beside the floor plan of the same design.
       02 Making: the four live steps as a sequence of real process photos on a timeline.
       03 After handover: an owner's handover photo, the warranty in plain figures, the
          direct after-sales line and the owner's words. */
  const taglines = settings.brand.taglines.map((x) => L(x).replace(/^["“]|["”]$/g, ''));
  const loft = modelOf('unwind-loft');
  const after = quoteOf(AFTERCARE_QUOTE);
  const when = [
    t('home.process_when_design'),
    t('about.days', { n: `${tl.production_days.min}–${tl.production_days.max}` }),
    `${t('process.stat_delivery')} ~${tl.delivery_at_production_percent}%`,
    t('about.days', { n: `~${tl.onsite_assembly_days}` }),
  ];
  const chapterHead = (i, label) => html`
      <header class="ab-ch__head">
        <p class="ab-ch__label"><span class="ab-ch__n">${pad(i + 1)}</span>${label}</p>
        <h3 class="ab-ch__tagline">${taglines[i]}</h3>
      </header>`;
  const values = html`
<section class="section ab-values" id="values" aria-labelledby="ab-values-title">
  <div class="container">
    <!-- The chapters speak for themselves; the section title is kept for screen readers and the outline. -->
    <h2 class="visually-hidden" id="ab-values-title">${t('about.values_title')}</h2>

    <article class="ab-ch ab-ch--design">
      ${chapterHead(0, t('about.value1_label'))}
      <div class="ab-ch1">
        <figure class="ab-ch1__photo" data-reveal>
          ${picture(VALUE_PHOTO, { alt: t('about.value1_photo_alt'), sizes: '(min-width: 64em) 52vw, 92vw' })}
          ${loft ? html`<figcaption>${t('about.value1_photo_caption', { model: fullName(loft) })}</figcaption>` : ''}
        </figure>
        <div class="ab-ch1__side">
          <p class="ab-ch__text">${L(settings.module_system.text)}</p>
          ${loft ? html`
          <figure class="ab-ch1__plan" data-reveal>
            <a href="${href(lang, loft.path)}">${picture(loft.images.floor_plan, { alt: t('detail.plan_alt', { name: fullName(loft) }), sizes: '(min-width: 64em) 34vw, 92vw' })}</a>
            <figcaption>${t('about.value1_plan_caption', { model: fullName(loft), area: loft.area_sqm.usable })}</figcaption>
          </figure>` : ''}
          <a class="ab-link" href="${href(lang, 'homes')}">${t('about.value1_link')} ${icon('arrow-right', { size: 16 })}</a>
        </div>
      </div>
    </article>

    <article class="ab-ch ab-ch--make">
      ${chapterHead(1, t('about.value2_label'))}
      <p class="ab-ch__text">${t('about.value2_text')}</p>
      <ol class="ab-seq" role="list" tabindex="0" aria-label="${t('about.value2_label')}">
        ${content.steps.slice(0, 4).map((s, i) => html`
        <li class="ab-seq__step" data-reveal>
          <p class="ab-seq__when">${when[i]}</p>
          <figure class="ab-seq__photo">${picture(s.image, { alt: L(PROCESS_ALT[i]), sizes: '(min-width: 64em) 22vw, 70vw' })}</figure>
          <p class="ab-seq__n">${pad(i + 1)}</p>
          <p class="ab-seq__text">${t(`about.step_${i + 1}`)}</p>
        </li>`)}
      </ol>
      <a class="ab-link" href="${href(lang, 'how-we-build')}">${t('about.value2_link')} ${icon('arrow-right', { size: 16 })}</a>
    </article>

    <article class="ab-ch ab-ch--care">
      ${chapterHead(2, t('about.value3_label'))}
      <div class="ab-ch3">
        ${after?.tm.photo ? html`
        <figure class="ab-ch3__photo" data-reveal>
          ${picture(after.tm.photo, { alt: t('home.projects_handover_alt', { name: L(after.tm.name) }), sizes: '(min-width: 64em) 36vw, 92vw' })}
          <figcaption>${t('home.projects_handover')}</figcaption>
        </figure>` : ''}
        <div class="ab-ch3__body">
          <dl class="ab-figures">
            <div><dt>${t('about.warranty_general')}</dt><dd><span>${w.general_workmanship_years}</span>${t('about.fact_warranty_unit')}</dd></div>
            <div><dt>${t('about.warranty_structure')}</dt><dd><span>${w.structural_years}</span>${t('about.fact_warranty_unit')}</dd></div>
          </dl>
          <p class="ab-ch__text">${L(w.after_sales)}</p>
          ${after ? html`<blockquote class="ab-ch3__quote"><p>${after.text}</p><footer>${ownerMeta(after)}</footer></blockquote>` : ''}
          <a class="ab-link" href="${href(lang, 'knowledge')}">${t('about.value3_link')} ${icon('arrow-right', { size: 16 })}</a>
        </div>
      </div>
    </article>
  </div>
</section>`;

  /* 04 Team: a dark band of three full-height portraits side by side, in team.json order
     (design, founder, construction, so the founder stands in the middle). Name and role sit
     over each photo; the credentials rise on hover or keyboard focus where a pointer can
     hover, and are always shown on touch screens. An owner's words and the booking button
     close the band. */
  const roleOf = (p) => (lang === 'en' ? TEAM_EN[p.id]?.role : null) ?? L(p.role) ?? p.role.th;
  const credsOf = (p) => (lang === 'en' ? TEAM_EN[p.id]?.credentials : null) ?? (L(p.credentials) ?? p.credentials.th).split('\n');
  const founderQuote = quoteOf(FOUNDER_QUOTE);
  const teamSec = html`
<section class="section ab-team" id="team" aria-labelledby="ab-team-title">
  <div class="container">
    <div class="ab-head ab-head--split">
      <div>
        <p class="kn-eyebrow"><span aria-hidden="true">—</span> ${t('about.team_eyebrow')}</p>
        <h2 class="kn-h2" id="ab-team-title">${t('about.team_title')}</h2>
      </div>
      <p class="ab-head__lead">${t('about.team_lead')}</p>
    </div>
    <ul class="ab-crew" role="list" tabindex="0" aria-labelledby="ab-team-title">
    ${team.map((p) => html`
    <li class="ab-crew__item" tabindex="0" aria-labelledby="ab-crew-${p.id}" data-reveal>
      <figure class="ab-crew__photo">${picture(p.photo, { alt: L(p.name), sizes: '(min-width: 48em) 33vw, 80vw' })}</figure>
      <div class="ab-crew__info">
        <p class="ab-crew__role">${roleOf(p)}</p>
        <h3 class="ab-crew__name" id="ab-crew-${p.id}" lang="en">${L(p.name)}</h3>
        <div class="ab-crew__more"><ul class="ab-crew__creds" role="list">${credsOf(p).map((x) => html`<li>${x}</li>`)}</ul></div>
      </div>
    </li>`)}
    </ul>
  </div>
  <div class="container ab-team__foot">
    ${founderQuote ? html`
    <blockquote class="ab-team__quote">
      <p>${founderQuote.text}</p>
      <footer>${ownerMeta(founderQuote)}</footer>
    </blockquote>` : ''}
    <a class="btn btn--light btn--rect" href="${href(lang, 'contact')}#book" data-track="click_contact">${icon('chat', { size: 18 })}${t('about.team_cta')}</a>
  </div>
</section>`;

  /* 05 Owners' words: a row of cards; swipe on phones, arrows on wider screens -------- */
  const ownerQuotes = OWNER_QUOTES.map(quoteOf).filter(Boolean);
  // Avatar: the owner's handover photo; else a photo of the design they built (a Thai
  // initial such as พ reads like a Latin W, so no letter avatars); else none.
  const avatarOf = (tm) => {
    if (tm.photo) return tm.photo;
    const m = modelOf(tm.model_id);
    return m ? photoOf(m).src : null;
  };
  const owners = ownerQuotes.length ? html`
<section class="section ab-owners" id="owners" aria-labelledby="ab-owners-title" data-rail>
  <div class="container">
    <div class="ab-head ab-head--split">
      <div>
        <p class="kn-eyebrow"><span aria-hidden="true">—</span> ${t('about.owners_eyebrow')}</p>
        <h2 class="kn-h2" id="ab-owners-title">${t('about.clients_title')}</h2>
      </div>
      <div class="ab-owners__arrows" data-rail-controls hidden>
        <button type="button" class="ab-arrow" data-rail-prev aria-controls="ab-owners-rail">${icon('arrow-left', { size: 20 })}<span class="visually-hidden">${t('about.owners_prev')}</span></button>
        <button type="button" class="ab-arrow" data-rail-next aria-controls="ab-owners-rail">${icon('arrow-right', { size: 20 })}<span class="visually-hidden">${t('about.owners_next')}</span></button>
      </div>
    </div>
  </div>
  <ul class="ab-owners__rail" id="ab-owners-rail" role="list" tabindex="0" aria-labelledby="ab-owners-title" data-rail-track>
    ${ownerQuotes.map((q) => html`
    <li class="ab-owner">
      <blockquote class="ab-owner__quote"><p${q.lang !== lang ? html` lang="${q.lang}"` : ''}>${q.text}</p></blockquote>
      <footer class="ab-owner__foot">
        ${avatarOf(q.tm) ? html`<span class="ab-owner__photo">${picture(avatarOf(q.tm), { alt: '', sizes: '3.5rem' })}</span>` : ''}
        <span class="ab-owner__meta">${ownerMeta(q)}${q.tm.model_id ? '' : html`<span>${t('about.online_review')}</span>`}</span>
      </footer>
    </li>`)}
  </ul>
  <div class="container"><a class="ab-link" href="${href(lang, 'projects')}">${t('about.owners_more')} ${icon('arrow-right', { size: 16 })}</a></div>
</section>` : '';

  /* 06 Meet us at the showroom (closes the page instead of the generic contact band) ---- */
  const directions = `https://www.google.com/maps/search/?api=1&query=${c.showroom.geo.lat},${c.showroom.geo.lng}`;
  const visit = html`
<section class="ab-visit" id="visit" aria-labelledby="ab-visit-title">
  <div class="ab-visit__media">${picture(VISIT_PHOTO, { alt: '', sizes: '100vw' })}</div>
  <div class="container ab-visit__inner">
    <div class="ab-visit__text">
      <p class="kn-eyebrow"><span aria-hidden="true">—</span> ${t('about.visit_eyebrow')}</p>
      <h2 class="ab-visit__title" id="ab-visit-title">${t('about.visit_title').split('|').map((ph, i) => html`${i ? ' ' : ''}<span class="ab-phrase">${ph}</span>`)}</h2>
      <ol class="ab-visit__expect" role="list">
        ${[1, 2, 3].map((n) => html`<li><span class="ab-visit__n">${pad(n)}</span>${t(`about.visit_expect_${n}`)}</li>`)}
      </ol>
    </div>
    <div class="ab-visit__card">
      <p class="ab-visit__name">${icon('map-pin', { size: 16 })}${L(c.showroom.name)}</p>
      <address>${L(c.showroom.address)}</address>
      <p class="ab-visit__note">${icon('clock', { size: 16 })}${t('contact.showroom_note')}</p>
      <div class="ab-visit__actions">
        <a class="btn btn--primary btn--rect" href="${href(lang, 'contact')}#book" data-track="click_contact">${icon('map-pin', { size: 18 })}${t('about.visit_book')}</a>
        <a class="btn btn--line btn--rect" href="${c.line.href}" rel="noopener" data-track="click_line">${icon('chat', { size: 18 })}${t('cta.line')}</a>
      </div>
      <div class="ab-visit__links">
        <a class="ab-link" href="${directions}" rel="noopener" target="_blank" data-track="click_directions">${icon('arrow-up-right', { size: 16 })}${t('contact.directions')}<span class="visually-hidden"> (${t('footer.new_tab')})</span></a>
        <a class="ab-link" href="${c.phone.href}" data-track="click_phone">${icon('phone', { size: 16 })}${c.phone.display}</a>
      </div>
    </div>
  </div>
</section>`;

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.label, item: `${SITE_URL}${x.href}` })) },
    { '@context': 'https://schema.org', '@type': 'AboutPage', name: t('about.seo_title'), url: `${SITE_URL}${href(lang, route.path)}`, inLanguage: lang },
  ];

  return page({
    lang, content, path: route.path, bodyClass: 'page-about',
    title: t('about.seo_title'), description: t('about.seo_desc'),
    body: [hero, story, values, teamSec, owners, visit],
    jsonLd,
  });
}
