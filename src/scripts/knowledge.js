// Good to Know: FAQ search + group filter, and videos that load from YouTube
// (privacy-enhanced youtube-nocookie.com) only when a card is pressed.
// Without JS every question is listed and each video links to YouTube.

export function initKnowledge(root) {
  initFaq(root.querySelector('[data-kn-faq]'), root.querySelector('[data-kn-search]'));
  root.querySelectorAll('[data-yt]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(a.dataset.yt)}?autoplay=1&rel=0`;
    frame.title = a.dataset.ytTitle;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.className = 'kn-ep__frame';
    a.replaceWith(frame);
    frame.focus();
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
