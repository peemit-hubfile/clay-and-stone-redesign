// Good to Know: FAQ search + group filter, and videos that load from YouTube
// (privacy-enhanced youtube-nocookie.com) only when a card is pressed.
// Without JS every question is listed and each video links to YouTube.

export function initKnowledge(root) {
  initFaq(root.querySelector('[data-kn-faq]'), root.querySelector('[data-kn-search]'));
  initPlayer(root.querySelector('[data-kn-player]'));
  initView(root.querySelector('[data-kn-view]'), root.querySelector('[data-kn-posts]'));
}

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Videos: the stage shows the selected episode (poster, number, topic, title). Pressing
// the stage or "Play" swaps in the youtube-nocookie player with autoplay; pressing an
// episode in the reel selects and plays it; "Next" selects the following episode.
// Without JS every poster and card links to YouTube.
function initPlayer(player) {
  if (!player) return;
  const stage = player.querySelector('[data-kn-stage]');
  const poster = stage.querySelector('[data-kn-poster]');
  const eps = [...player.querySelectorAll('[data-ep]')];
  const playBtn = player.querySelector('[data-kn-play]');
  const nextBtn = player.querySelector('[data-kn-next]');
  const tpl = player.dataset.ytTpl;
  let current = eps.find((e) => e.getAttribute('aria-current')) ?? eps[0];

  const nextOf = (ep) => eps[(eps.indexOf(ep) + 1) % eps.length] ?? null;
  const setText = (sel, text) => player.querySelectorAll(sel).forEach((el) => { el.textContent = text; });
  const syncNext = () => {
    const n = nextOf(current);
    nextBtn.hidden = !n || n === current;
    if (n) nextBtn.querySelector('[data-kn-next-title]').textContent = `EP ${n.dataset.epOrder} · ${n.dataset.epTitle}`;
  };

  const showPoster = () => { if (!stage.contains(poster)) stage.replaceChildren(poster); };
  const play = () => {
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(current.dataset.ep)}?autoplay=1&rel=0`;
    frame.title = tpl.replace('{title}', current.dataset.epTitle);
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.className = 'kn-ep__frame';
    stage.replaceChildren(frame);
    frame.focus();
  };

  // Put an episode on the stage. Its poster is the reel thumbnail, re-sized for the stage.
  const select = (ep) => {
    current = ep;
    eps.forEach((x) => (x === ep ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')));
    showPoster();
    poster.href = ep.href;
    const pic = ep.querySelector('picture').cloneNode(true);
    pic.querySelectorAll('[sizes]').forEach((el) => el.setAttribute('sizes', '(min-width: 64em) 62vw, 100vw'));
    poster.querySelector('.kn-stage__img').replaceChildren(pic);
    setText('[data-kn-f-num], [data-kn-f-ep]', ep.dataset.epOrder);
    setText('[data-kn-f-topic]', ep.dataset.epTopic);
    setText('[data-kn-f-title]', ep.dataset.epTitle);
    syncNext();
  };
  const bringIntoView = () => {
    const r = stage.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) stage.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
  };

  poster.addEventListener('click', (e) => { e.preventDefault(); play(); });
  playBtn.hidden = false;
  playBtn.addEventListener('click', () => { play(); bringIntoView(); });
  nextBtn.addEventListener('click', () => { const n = nextOf(current); if (n) { select(n); n.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); } });
  eps.forEach((ep) => ep.addEventListener('click', (e) => {
    e.preventDefault();
    select(ep);
    play();
    bringIntoView();
  }));

  syncNext();
}

// Articles: grid or list. The choice is remembered for the next visit.
function initView(group, list) {
  if (!group || !list) return;
  const KEY = 'cs-kn-view';
  const btns = [...group.querySelectorAll('[data-view]')];
  const set = (view) => {
    list.dataset.view = view;
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
  };
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* storage blocked */ }
  if (saved === 'list' || saved === 'grid') set(saved);
  group.hidden = false;
  btns.forEach((b) => b.addEventListener('click', () => {
    set(b.dataset.view);
    try { localStorage.setItem(KEY, b.dataset.view); } catch { /* storage blocked */ }
  }));
}

function initFaq(section, search) {
  if (!section) return;
  const bar = section.querySelector('[data-kn-cats]');
  const cats = [...section.querySelectorAll('[data-cat]')].filter((el) => el.tagName === 'BUTTON');
  const items = [...section.querySelectorAll('.faq__item')];
  const results = section.querySelector('[data-kn-results]');
  const empty = section.querySelector('[data-kn-empty]');
  let cat = 'all';
  bar.hidden = false;

  const apply = () => {
    const q = (search?.value || '').trim().toLowerCase();
    let shown = 0;
    items.forEach((it) => {
      const ok = (cat === 'all' || it.dataset.cat === cat) && (!q || it.dataset.text.includes(q));
      it.hidden = !ok;
      if (ok) shown += 1;
    });
    // When searching, open the matches so the answer is visible at once.
    if (q) items.forEach((it) => { if (!it.hidden) it.open = true; });
    results.textContent = q || cat !== 'all' ? results.dataset.template.replace('{n}', shown) : '';
    empty.hidden = shown > 0;
  };

  cats.forEach((b) => b.addEventListener('click', () => {
    cat = b.dataset.cat;
    cats.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    apply();
  }));
  search?.addEventListener('input', () => {
    apply();
    if (search.value.trim() && section.getBoundingClientRect().top > innerHeight * 0.6) {
      section.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  });
  section.querySelector('[data-kn-clear]')?.addEventListener('click', () => {
    if (search) search.value = '';
    cat = 'all';
    cats.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.cat === 'all')));
    apply();
    search?.focus();
  });
}
