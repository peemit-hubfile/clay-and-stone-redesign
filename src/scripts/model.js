// Model detail page: photo lightbox (also opens the floor plan), the swipe counter on
// small screens, the in-page navigation highlight and the mobile price bar.
// Without JS the photos and the plan are plain links to the full-size images.
import { createLightbox } from './lightbox.js';

export function initModel(root) {
  initLightbox(root);
  initCounter(root.querySelector('[data-gallery]'));
  initJump(root.querySelector('.model-jump'));
  initBar(root.querySelector('[data-model-bar]'), root.querySelector('[data-summary]'), root.querySelector('#contact'));
  initMats(root.querySelector('[data-mats]'));
}

// Materials: from 48em the cards become tabs (a numbered list of parts beside one
// photo + description). Narrower screens keep the swipe row of cards.
function initMats(box) {
  const list = box?.querySelector('.model-mats__tabs');
  if (!list) return;
  const tabs = [...list.querySelectorAll('button')];
  const panels = tabs.map((b) => document.getElementById(b.getAttribute('aria-controls')));
  // The swipe row is keyboard-scrollable on phones; as tabs it is just a wrapper.
  const row = box.querySelector('.model-mats__panels');
  let current = 0;
  const select = (i, focus = false) => {
    current = i;
    tabs.forEach((b, j) => {
      b.setAttribute('aria-selected', String(j === i));
      b.tabIndex = j === i ? 0 : -1;
      panels[j].hidden = j !== i;
    });
    if (focus) tabs[i].focus();
  };
  const on = () => {
    box.classList.add('is-tabs');
    list.hidden = false;
    ['tabindex', 'role', 'aria-labelledby'].forEach((a) => row.removeAttribute(a));
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-orientation', 'vertical');
    list.querySelectorAll('li').forEach((li) => li.setAttribute('role', 'presentation'));
    tabs.forEach((b) => b.setAttribute('role', 'tab'));
    panels.forEach((p, j) => { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', tabs[j].id); p.tabIndex = 0; });
    select(current);
  };
  const off = () => {
    box.classList.remove('is-tabs');
    list.hidden = true;
    row.setAttribute('role', 'group');
    row.setAttribute('aria-labelledby', 'materials-title');
    row.tabIndex = 0;
    panels.forEach((p) => { p.hidden = false; p.removeAttribute('role'); p.removeAttribute('tabindex'); p.setAttribute('aria-labelledby', p.querySelector('h3').id); });
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => select(i));
    b.addEventListener('keydown', (e) => {
      const n = tabs.length;
      const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      select((to + n) % n, true);
    });
  });
  const mq = matchMedia('(min-width: 48em)');
  const apply = () => (mq.matches ? on() : off());
  mq.addEventListener('change', apply);
  apply();
}

function initLightbox(root) {
  const dlg = root.querySelector('[data-lightbox]');
  const lb = createLightbox(dlg);
  if (!lb) return;
  const photos = JSON.parse(dlg.querySelector('[data-lb-photos]').textContent);
  const plan = JSON.parse(dlg.querySelector('[data-lb-plan]').textContent);

  root.querySelectorAll('.mosaic__tile').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    lb.open(photos, Number(a.dataset.index), a);
  }));
  const all = root.querySelector('[data-gallery-open]');
  if (all) { all.hidden = false; all.addEventListener('click', () => lb.open(photos, 0, all)); }
  root.querySelector('[data-plan-open]')?.addEventListener('click', (e) => { e.preventDefault(); lb.open([plan], 0, e.currentTarget, { single: true }); });
}

// Small screens: the mosaic is a swipe row; keep the "n / total" counter current.
function initCounter(row) {
  const out = row?.querySelector('[data-gallery-current]');
  if (!out) return;
  const track = row.querySelector('[data-gallery-track]');
  const tiles = [...track.querySelectorAll('.mosaic__tile')];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) out.textContent = String(tiles.indexOf(e.target) + 1); });
  }, { root: track, threshold: 0.6 });
  tiles.forEach((t) => io.observe(t));
}

// Highlight the section currently being read in the in-page navigation (also used by
// the series page).
export function initJump(nav) {
  if (!nav) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => (a.hash === `#${e.target.id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  sections.forEach((s) => io.observe(s));
}

// Mobile price bar: shown once the summary card has scrolled away, hidden again
// over the closing contact band (which repeats the same actions).
function initBar(bar, summary, contact) {
  if (!bar || !summary) return;
  bar.hidden = false;
  bar.classList.add('is-away');
  const state = { summary: true, contact: false };
  const update = () => bar.classList.toggle('is-away', state.summary || state.contact || summary.getBoundingClientRect().top > 0);
  new IntersectionObserver(([e]) => { state.summary = e.isIntersecting; update(); }).observe(summary);
  if (contact) new IntersectionObserver(([e]) => { state.contact = e.isIntersecting; update(); }).observe(contact);
}
