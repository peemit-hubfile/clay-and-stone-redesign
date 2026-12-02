// Owner stories, shared by the homepage (docs/projects-v2.md), the Projects page and
// the model pages. Each excerpt must be a verbatim substring of the owner's quote in
// testimonials.json (checked by tests/projects-check.mjs); the full quote is one click away.
import { html } from '../lib/html.js';
import { pick } from '../lib/content.js';
import { href } from './layout.js';

export const OWNER_STORIES = [
  { id: 't3', excerpt: { th: 'บ้านอยู่ได้จริง อยู่สบาย พร้อมฟังก์ชันที่รองรับการใช้งานได้อย่างคุ้มค่า', en: 'The house is comfortable, functional, and truly livable' } },
  { id: 't4', excerpt: { th: 'หลังได้รับมอบบ้านรู้สึกภูมิใจที่ตัดสินใจให้ CLAY & STONE สร้างบ้านให้', en: 'After the handover, I felt proud of my decision' } },
  { id: 't5', excerpt: { th: 'พื้นแน่น กันความร้อนได้ดีไม่ต้องกังวลปัญหาในระยะยาว', en: 'It feels solid, comfortable, and well insulated, making it suitable for long-term living' } },
  { id: 't6', excerpt: { th: 'คุณเทพสามารถตอบข้อสงสัยต่างๆ ได้ชัดเจน พร้อมให้ความช่วยเหลือและคำแนะนำเป็นอย่างดี', en: 'Khun Thep was able to answer our questions clearly and provided helpful assistance and advice' } },
];

export const PROVINCES_TH = { Nonthaburi: 'นนทบุรี', Prachinburi: 'ปราจีนบุรี', Suphanburi: 'สุพรรณบุรี', Saraburi: 'สระบุรี', Bangkok: 'กรุงเทพฯ' };

// Markup helpers bound to one page render.
export function owners({ lang, t, content, picture }) {
  const L = (v) => pick(v, lang).text;
  const provinceName = (p) => (lang === 'th' ? PROVINCES_TH[p] ?? p : p);
  const modelOf = (id) => content.models.find((m) => m.id === id);
  const stories = OWNER_STORIES.map((o) => ({ ...o, t: content.testimonials.find((x) => x.id === o.id) }))
    .filter((o) => o.t && o.t.quote[lang]);

  const ownerMeta = (o) => {
    const m = modelOf(o.t.model_id);
    return html`<p class="owner__meta"><strong class="owner__name">${L(o.t.name)}</strong>
      <span>${m ? html`<a href="${href(lang, m.path)}">${L(m.full_name)}</a>` : ''}${o.t.province ? html` · ${provinceName(o.t.province)}` : ''}</span></p>`;
  };
  const fullQuote = (o) => html`
      <details class="owner__full">
        <summary>${t('home.projects_read_full')}<span class="visually-hidden"> · ${L(o.t.name)}</span></summary>
        <p>${o.t.quote[lang]}</p>
      </details>`;
  const initialOf = (o) => L(o.t.name).replace(/^(คุณ|K\.)\s*/, '').charAt(0);

  // Full-bleed photograph with the owner's words over it.
  const story = (o, { photo, alt, caption }) => html`
  <article class="owner-story" aria-label="${t('home.projects_story_label')}: ${L(o.t.name)}">
    <div class="owner-story__photo">${picture(photo, { alt, sizes: '100vw' })}</div>
    <div class="container owner-story__inner">
      <div class="owner-story__body owner" data-reveal>
        <p class="owner-story__label">${t('home.projects_story_label')}</p>
        <blockquote class="owner__quote owner__quote--lg"><p>${o.excerpt[lang]}</p></blockquote>
        ${ownerMeta(o)}
        ${fullQuote(o)}
      </div>
      ${o.t.photo ? html`<figure class="owner-story__handover" data-reveal>${picture(o.t.photo, { alt: t('home.projects_handover_alt', { name: L(o.t.name) }), sizes: '(min-width: 64em) 15rem, 8rem' })}<figcaption>${t('home.projects_handover')}</figcaption></figure>` : ''}
    </div>
    <p class="owner-story__caption">${caption}</p>
  </article>`;

  // Cards with the handover photo (or a quote mark when there is none).
  const cards = (list) => html`
    <ul class="owners" role="list">
      ${list.map((o) => html`
      <li class="owner owner-card${o.t.photo ? '' : ' owner-card--quote'}" data-reveal>
        ${o.t.photo
          ? html`<figure class="owner-card__photo">${picture(o.t.photo, { alt: t('home.projects_handover_alt', { name: L(o.t.name) }), sizes: '(min-width: 64em) 30vw, (min-width: 48em) 46vw, 92vw' })}<figcaption>${t('home.projects_handover')}</figcaption></figure>`
          : html`<span class="owner-card__mark" aria-hidden="true">“</span>`}
        <div class="owner-card__body">
          <blockquote class="owner__quote"><p>${o.excerpt[lang]}</p></blockquote>
          <div class="owner-card__foot">
            ${o.t.photo ? '' : html`<span class="owner-card__initial" aria-hidden="true">${initialOf(o)}</span>`}
            ${ownerMeta(o)}
          </div>
          ${fullQuote(o)}
        </div>
      </li>`)}
    </ul>`;

  return { stories, provinceName, modelOf, ownerMeta, fullQuote, story, cards };
}
