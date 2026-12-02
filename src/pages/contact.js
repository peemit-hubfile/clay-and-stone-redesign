// Contact (/contact/): the three ways to reach the team (LINE first), a LINE message
// composer (taps build a message that opens in LINE, ready to send), the showroom with
// directions and a click-to-load map, free-installation radius, and social links.
// See docs/contact-page-v1.md. A link to /contact/#book-<model-id> (the model pages'
// "Visit the showroom") opens the composer with that design already chosen.
import { html } from '../lib/html.js';
import { makeT, pick } from '../lib/content.js';
import { makePicture } from '../lib/picture.js';
import { page, href, SITE_URL } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { badge, breadcrumb, jsonData } from '../components/ui.js';
import { owners } from '../components/owners.js';

const HERO = '/images/source/misc/694722e5b5351c705601b75d_contact-banner.webp';
const INTERIORS = [
  '/images/source/misc/6947227ec290d2303cbd848f_contact-img-1.webp',
  '/images/source/misc/6947227e5eaa2b1d7aede238_contact-img-2.webp',
  '/images/source/misc/6947227e8e251d0a6ad18993_contact-img-3.webp',
];

export function renderContact({ lang, content, route }) {
  const t = makeT(content.i18n[lang]);
  const L = (v) => pick(v, lang).text;
  const picture = makePicture(content.images);
  const { settings, models, series } = content;
  const c = settings.contact;
  const offer = settings.offer;
  const km = offer.free_installation_radius_km;
  const geo = c.showroom.geo;
  const directions = `https://www.google.com/maps/search/?api=1&query=${geo.lat},${geo.lng}`;
  const mapSrc = `https://www.google.com/maps?q=${geo.lat},${geo.lng}&z=15&output=embed`;
  const seriesShort = (m) => L(series.find((s) => s.id === m.series_id).name).replace(/\s+Series$/, '');

  /* 01 Hero: title + the three channels, beside the photo ------------------------------- */
  const crumbs = [{ label: 'Clay & Stone', href: href(lang) }, { label: t('nav.contact'), href: href(lang, route.path) }];
  const channels = [
    { key: 'line', icon: 'chat', label: 'LINE', value: c.line.display, href: c.line.href, hint: t('contact.ch_line_hint'), track: 'click_line', primary: true, ext: true },
    { key: 'phone', icon: 'phone', label: t('cta.call'), value: c.phone.display, href: c.phone.href, hint: t('contact.ch_phone_hint'), track: 'click_phone' },
    { key: 'email', icon: 'mail', label: t('cta.email'), value: c.email.display, href: c.email.href, hint: t('contact.ch_email_hint'), track: 'click_email' },
  ];
  const hero = html`
<section class="contact-hero" aria-labelledby="contact-page-title">
  <!-- Full-bleed photo (slow parallax) with the title over it; the three channels
       overlap its foot inside the container. -->
  <div class="contact-hero__band">
    <figure class="contact-hero__media" data-parallax>
      ${picture(HERO, { alt: t('contact.hero_alt'), sizes: '100vw', priority: true })}
    </figure>
    <div class="container contact-hero__inner">
      <div class="contact-hero__crumbs">${breadcrumb(crumbs, { lang })}</div>
      <div class="contact-hero__text">
        <p class="contact-hero__eyebrow"><span aria-hidden="true">—</span> ${t('contact.eyebrow')}</p>
        <h1 class="contact-hero__title" id="contact-page-title">${t('contact.title').split(/(Clay & Stone)/).map((part, i) => (i % 2 ? html`<span class="nowrap">${part}</span>` : part))}</h1>
        <p class="contact-hero__lead">${t('contact.lead')}</p>
      </div>
      <p class="contact-hero__badge">${icon('map-pin', { size: 16 })}<span><strong>${L(c.showroom.name)}</strong>${t('contact.showroom_note')}</span></p>
    </div>
  </div>
  <div class="container">
    <ul class="channels" role="list">
      ${channels.map((ch) => html`
      <li>
        <a class="channel${ch.primary ? ' channel--primary' : ''}" href="${ch.href}"${ch.ext ? html` rel="noopener"` : ''} data-track="${ch.track}">
          <span class="channel__icon" aria-hidden="true">${icon(ch.icon, { size: 20 })}</span>
          <span class="channel__body">
            <span class="channel__label">${ch.label}${ch.primary ? html` <span class="channel__tag">${t('contact.ch_recommended')}</span>` : ''}</span>
            <span class="channel__value">${ch.value}</span>
            <span class="channel__hint">${ch.hint}</span>
          </span>
          ${icon('arrow-up-right', { size: 16 })}
        </a>
      </li>`)}
    </ul>
  </div>
</section>`;

  /* 02 LINE message composer --------------------------------------------------------
     A few taps build a message; "Send on LINE" opens a chat with the official account
     (line.me/R/oaMessage/<id>/?<text>) with that message filled in, and the visitor
     presses send in LINE. Nothing is sent or stored by the website. Without JS the
     button opens the LINE account and the preview shows the default message. */
  const oaId = c.line.display; // "@claystone"
  const intents = ['showroom', 'design', 'price'];
  const whens = ['weekday', 'weekend', 'unsure'];
  const msg = {
    hello: t('contact.msg_hello'),
    intent: Object.fromEntries(intents.map((k) => [k, t(`contact.msg_intent_${k}`)])),
    model: t('contact.msg_model'),
    province: t('contact.msg_province'),
    when: t('contact.msg_when'),
    whenValue: Object.fromEntries(whens.map((k) => [k, t(`contact.when_${k}`)])),
    name: t('contact.msg_name'),
    modelName: Object.fromEntries([...models.map((m) => [m.id, `${L(series.find((s) => s.id === m.series_id).name)} ${L(m.name)}`]), ['unsure', t('contact.interest_unsure')]]),
  };
  const defaultMessage = `${msg.hello} ${msg.intent.showroom}`;
  const lineUrl = (text) => `https://line.me/R/oaMessage/${encodeURIComponent(oaId)}/?${encodeURIComponent(text)}`;
  const chips = (name, options, checked = null) => html`
          <div class="choice-chips">
            ${options.map((o) => html`
            <label class="choice-chip"><input type="radio" name="${name}" value="${o.value}"${o.value === checked ? html` checked` : ''}${o.model ? html` data-model="${o.value}"` : ''}><span>${o.series ? html`<span class="choice-chip__series">${o.series}</span>` : ''}${o.label}</span></label>`)}
          </div>`;
  const form = html`
<section class="section contact-book" id="book" aria-labelledby="book-title">
  <div class="container">
    <div class="book">
      <div class="book__form">
        <p class="eyebrow">${icon('chat', { size: 14 })} LINE ${oaId}</p>
        <h2 class="book__title" id="book-title">${t('contact.book_title')}</h2>
        <p class="book__lead">${t('contact.book_lead')}</p>
        <form class="composer" data-line-composer data-oa="${oaId}" novalidate>
          <div class="composer__pair">
            <fieldset class="q">
              <legend class="q__label"><span class="q__num" aria-hidden="true">1</span>${t('contact.q_intent')}</legend>
              ${chips('intent', intents.map((k) => ({ value: k, label: t(`contact.intent_${k}`) })), 'showroom')}
            </fieldset>
            <fieldset class="q">
              <legend class="q__label"><span class="q__num" aria-hidden="true">2</span>${t('contact.q_when')} <span class="q__opt">${t('contact.optional')}</span></legend>
              ${chips('when', whens.map((k) => ({ value: k, label: t(`contact.when_${k}`) })))}
            </fieldset>
          </div>
          <fieldset class="q">
            <legend class="q__label"><span class="q__num" aria-hidden="true">3</span>${t('contact.q_model')} <span class="q__opt">${t('contact.optional')}</span></legend>
            ${chips('model', [...models.map((m) => ({ value: m.id, series: seriesShort(m), label: L(m.name), model: true })), { value: 'unsure', label: t('contact.interest_unsure') }])}
          </fieldset>
          <div class="q q--more">
            <p class="q__label"><span class="q__num" aria-hidden="true">4</span>${t('contact.q_more')} <span class="q__opt">${t('contact.optional')}</span></p>
            <div class="q__fields">
              ${[
                { name: 'name', icon: 'users', label: t('contact.q_name'), ph: t('contact.ph_name'), ac: 'name' },
                { name: 'province', icon: 'map-pin', label: t('contact.q_province'), ph: t('contact.ph_province'), ac: 'address-level1' },
                { name: 'note', icon: 'chat', label: t('contact.q_note'), ph: t('contact.ph_note'), ac: 'off', wide: true },
              ].map((f) => html`
              <label class="q__field${f.wide ? ' q__field--wide' : ''}">
                <span class="q__field-label">${f.label}</span>
                <span class="q__control">${icon(f.icon, { size: 18 })}<input name="${f.name}" type="text" autocomplete="${f.ac}" placeholder="${f.ph}"></span>
              </label>`)}
            </div>
          </div>
        </form>
      </div>
      <div class="book__send">
        <p class="book__send-label">${t('contact.preview_label')}</p>
        <!-- A phone showing the LINE chat: the message updates as answers are tapped. -->
        <div class="phone">
          <div class="phone__screen chat" aria-live="polite">
            <div class="chat__head">${icon('arrow-left', { size: 16 })}<span class="chat__avatar" aria-hidden="true">C&amp;S</span><span><strong>Clay &amp; Stone</strong><span>LINE ${oaId}</span></span></div>
            <div class="chat__body">
              <span class="chat__day" aria-hidden="true">${t('contact.chat_today')}</span>
              <p class="chat__bubble" data-line-preview>${defaultMessage}</p>
            </div>
            <div class="chat__input" aria-hidden="true"><span>Aa</span>${icon('arrow-up', { size: 14 })}</div>
          </div>
        </div>
        <a class="btn btn--primary btn--rect book__btn" href="${lineUrl(defaultMessage)}" rel="noopener" data-line-send data-track="click_line">${icon('chat', { size: 18 })}${t('contact.send_line')}</a>
        <p class="book__note">${icon('info', { size: 14 })}${t('contact.send_note')}</p>
        ${jsonData('data-line-messages', msg)}
      </div>
    </div>
  </div>
</section>`;

  /* 03 Showroom ----------------------------------------------------------------------
     One card: details on the left; on the right a drawn map (CSS roads and river, a
     pulsing pin) that turns into the real Google map only when asked. Below, the three
     interior photos and a dark "follow our work" tile in one even row. */
  const promoPending = offer.promotions_status === 'pending-confirmation';
  const showroom = html`
<section class="section contact-showroom" aria-labelledby="showroom-title">
  <div class="container">
    <div class="showroom-card">
      <div class="showroom-card__info">
        <p class="eyebrow">${t('contact.showroom_title')}</p>
        <h2 class="contact-showroom__name" id="showroom-title">${L(c.showroom.name)}</h2>
        <div class="contact-showroom__address">${icon('map-pin', { size: 18 })}<address>${L(c.showroom.address)}</address></div>
        <p class="contact-showroom__appt">${icon('clock', { size: 16 })}${t('contact.showroom_note')}</p>
        <div class="contact-showroom__actions">
          <a class="btn btn--primary btn--rect" href="${directions}" rel="noopener" target="_blank" data-track="click_directions">${icon('map-pin', { size: 18 })}${t('contact.directions')}<span class="visually-hidden"> (${t('footer.new_tab')})</span></a>
          <button type="button" class="btn btn--ghost btn--rect" data-copy="${L(c.showroom.address)}" data-copied="${t('contact.copied')}" hidden><span>${t('contact.copy')}</span><span class="visually-hidden"> ${L(c.showroom.address)}</span></button>
        </div>
        <div class="contact-install">
          <span class="contact-install__icon" aria-hidden="true">${icon('truck', { size: 22 })}</span>
          <div>
            <p class="contact-install__title">${t('contact.install_title', { km })} ${promoPending ? badge(t('status.pending'), 'pending') : ''}</p>
            <p class="contact-install__text">${t('contact.install_text')}</p>
          </div>
        </div>
      </div>
      <div class="contact-map" data-map data-src="${mapSrc}" data-title="${t('contact.map_title')}">
        <div class="contact-map__art" aria-hidden="true"><span class="contact-map__river"></span><span class="contact-map__road contact-map__road--a"></span><span class="contact-map__road contact-map__road--b"></span><span class="contact-map__road contact-map__road--c"></span></div>
        <div class="contact-map__placeholder">
          <span class="contact-map__pin" aria-hidden="true">${icon('home', { size: 24 })}</span>
          <p class="contact-map__place"><strong>Clay &amp; Stone</strong>${L(c.showroom.address).split(',').slice(-3).join(',').trim()}</p>
          <button type="button" class="btn btn--primary btn--sm contact-map__load" data-map-load hidden>${icon('map-pin', { size: 16 })}${t('contact.map_load')}</button>
          <p class="contact-map__note">${t('contact.map_note')}</p>
        </div>
      </div>
    </div>

    <p class="contact-gallery__title">${t('contact.gallery_title')}</p>
    <ul class="contact-gallery" role="list">
      ${INTERIORS.map((src, i) => html`<li class="contact-gallery__photo">${picture(src, { alt: t('contact.gallery_alt', { n: i + 1 }), sizes: '(min-width: 64em) 22vw, 45vw' })}</li>`)}
      <li class="contact-social">
        <p class="contact-social__title">${t('contact.social_title')}</p>
        <ul class="contact-social__list" role="list">
          <li><a href="${c.social.facebook}" rel="noopener">${icon('facebook', { size: 20 })}<span>Facebook</span>${icon('arrow-up-right', { size: 14 })}</a></li>
          <li><a href="${c.social.instagram}" rel="noopener">${icon('instagram', { size: 20 })}<span>Instagram</span>${icon('arrow-up-right', { size: 14 })}</a></li>
          <li><a href="${c.social.line}" rel="noopener" data-track="click_line">${icon('chat', { size: 20 })}<span>LINE ${c.line.display}</span>${icon('arrow-up-right', { size: 14 })}</a></li>
        </ul>
      </li>
    </ul>
  </div>
</section>`;

  /* 04 Closing: the brand's promise and one owner's words about talking to the team ------------
     The tagline is the brand's third ("Peace of mind... that lasts beyond delivery"); the
     first is already the footer statement. The review is the one about the consultation. */
  const own = owners({ lang, t, content, picture });
  const story = own.stories.find((o) => o.id === 't6') ?? own.stories[0];
  const promise = L(settings.brand.taglines[2]).replace(/^"|"$/g, '').replace(/\.{3,}\s*/, '…\n');
  const quote = html`
<section class="contact-quote" aria-labelledby="quote-title">
  <div class="container contact-quote__inner">
    <p class="contact-quote__eyebrow"><span aria-hidden="true">—</span> Clay &amp; Stone</p>
    <h2 class="contact-quote__promise" id="quote-title">${promise.split('\n').map((line, i) => html`${i ? html`<br>` : ''}${line}`)}</h2>
    ${story ? html`
    <figure class="contact-quote__owner">
      <blockquote><p>${story.excerpt[lang]}</p></blockquote>
      <figcaption>${own.ownerMeta(story)}</figcaption>
    </figure>` : ''}
    <a class="btn btn--light btn--rect contact-quote__cta" href="#book">${icon('chat', { size: 18 })}${t('contact.book_title')}</a>
  </div>
</section>`;

  /* SEO: breadcrumb + ContactPage with the business's contact points --------------------------- */
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.label, item: `${SITE_URL}${x.href}` })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: t('contact.title'),
      url: `${SITE_URL}${href(lang, route.path)}`,
    },
  ];

  return page({
    lang, content, path: route.path, bodyClass: 'page-contact',
    title: t('contact.seo_title'), description: t('contact.seo_desc', { km }),
    body: [hero, form, showroom, quote],
    jsonLd,
  });
}
