// Shared full-screen photo viewer for the <dialog class="lightbox"> made by ui.js
// lightboxDialog(). open(items, index, opener) shows a list of { src, alt };
// { single: true } shows one image with no navigation (e.g. a floor plan).
// ← / → keys, swipe, buttons; Escape or a click outside closes; focus returns to the opener.

export function createLightbox(dlg) {
  if (!dlg?.showModal) return null;
  // The image is created on first open: an <img> without a source reads as broken.
  const img = new Image();
  const stage = dlg.querySelector('[data-lb-stage]');
  const indexEl = dlg.querySelector('[data-lb-index]');
  const totalEl = dlg.querySelector('[data-lb-total]');
  const prev = dlg.querySelector('[data-lb-prev]');
  const next = dlg.querySelector('[data-lb-next]');
  let items = [];
  let i = 0;
  let opener = null;

  const show = (n) => {
    i = (n + items.length) % items.length;
    if (!img.isConnected) stage.prepend(img);
    img.src = items[i].src;
    img.alt = items[i].alt ?? '';
    indexEl.textContent = String(i + 1);
    // Warm the neighbours so swiping feels instant.
    if (items.length > 1) [i + 1, i - 1].forEach((k) => { new Image().src = items[(k + items.length) % items.length].src; });
  };

  const open = (list, n = 0, from = null, { single = false } = {}) => {
    items = list;
    opener = from;
    dlg.classList.toggle('is-plan', single);
    totalEl.textContent = String(items.length);
    prev.hidden = next.hidden = single || items.length < 2;
    show(n);
    if (!dlg.open) dlg.showModal();
  };

  const step = (d) => { if (!dlg.classList.contains('is-plan') && items.length > 1) show(i + d); };
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  dlg.querySelector('[data-lb-close]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => opener?.focus());
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });
  // A click on the dark area around the image closes.
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target === stage) dlg.close(); });
  // Swipe on touch screens.
  let x0 = null;
  dlg.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') x0 = e.clientX; });
  dlg.addEventListener('pointerup', (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });

  return { open };
}
