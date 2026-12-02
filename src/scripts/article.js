// Article page. Works on any rich-text body (`[data-ar-rich]`), as on a Webflow CMS
// template:
//   - gives each h2 an id and builds the contents list from them;
//   - wide screens (80em+): the list sits beside the text and marks the section in view;
//   - narrower screens: a floating "In this article · 3/7" button opens the same list
//     as a bottom sheet (<dialog>); picking a section jumps there and closes it;
//   - "Copy link" appears where the Clipboard API exists.
export function initArticle(root) {
  initContents(root);
  initProgress(root);
  root.querySelectorAll('[data-ar-copy]').forEach(initCopy);
}

// Reading progress in the side rail: how far through the text the reader is.
function initProgress(root) {
  const body = root.querySelector('[data-ar-rich]');
  const pct = root.querySelector('[data-ar-pct]');
  const bar = root.querySelector('[data-ar-bar]');
  if (!body || !pct) return;
  let queued = false;
  const update = () => {
    queued = false;
    const r = body.getBoundingClientRect();
    const done = Math.min(1, Math.max(0, (innerHeight * 0.5 - r.top) / r.height));
    pct.textContent = `${Math.round(done * 100)}%`;
    bar.style.transform = `scaleX(${done})`;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
}

function initContents(root) {
  const body = root.querySelector('[data-ar-rich]');
  const heads = body ? [...body.querySelectorAll('h2')] : [];
  if (heads.length < 2) return;
  heads.forEach((h, i) => { if (!h.id) h.id = `s${i + 1}`; });

  const nav = root.querySelector('[data-ar-toc]');
  const sheet = root.querySelector('[data-ar-sheet]');
  const fab = root.querySelector('[data-ar-fab]');
  const pos = root.querySelector('[data-ar-fab-pos]');
  const build = (list) => {
    list.replaceChildren(...heads.map((h, i) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${h.id}`;
      const n = document.createElement('span');
      n.className = 'ar-toc__n';
      n.setAttribute('aria-hidden', 'true');
      n.textContent = String(i + 1).padStart(2, '0');
      a.append(n, document.createTextNode(h.textContent.trim()));
      li.append(a);
      return li;
    }));
    return [...list.querySelectorAll('a')];
  };
  const navLinks = build(nav.querySelector('[data-ar-toc-list]'));
  const sheetLinks = build(sheet.querySelector('[data-ar-sheet-list]'));
  nav.hidden = false;

  // Current section: the last heading above 35% of the screen.
  let current = -2;
  let queued = false;
  const update = () => {
    queued = false;
    const line = innerHeight * 0.35;
    let i = -1;
    heads.forEach((h, j) => { if (h.getBoundingClientRect().top < line) i = j; });
    // The button shows from the start of the text until near its end.
    const r = body.getBoundingClientRect();
    fab.classList.toggle('is-on', r.top < line && r.bottom > innerHeight * 0.6);
    if (i === current) return;
    current = i;
    [navLinks, sheetLinks].forEach((links) => links.forEach((a, j) => (j === i ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'))));
    pos.textContent = i >= 0 ? `${i + 1}/${heads.length}` : '';
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();

  // Bottom sheet.
  if (typeof sheet.showModal !== 'function') return;
  fab.hidden = false;
  fab.addEventListener('click', () => {
    sheet.showModal();
    sheetLinks[Math.max(current, 0)].focus();
  });
  sheet.querySelector('[data-ar-sheet-close]').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet) { sheet.close(); return; } // the backdrop
    const link = e.target.closest('a');
    if (!link) return;
    e.preventDefault();
    sheet.close();
    document.getElementById(link.hash.slice(1)).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', link.hash);
  });
  sheet.addEventListener('close', () => fab.focus({ preventScroll: true }));
}

function initCopy(btn) {
  if (!navigator.clipboard) return;
  btn.hidden = false;
  const label = btn.querySelector('[data-ar-copy-label]');
  const text = label.textContent;
  btn.title = text;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href.split('#')[0]);
      label.textContent = btn.dataset.done;
      btn.title = btn.dataset.done;
      btn.classList.add('is-done');
      setTimeout(() => { label.textContent = text; btn.title = text; btn.classList.remove('is-done'); }, 2000);
    } catch { /* clipboard refused: nothing to do */ }
  });
}
