// Compare Homes: pick up to three homes (two on a phone); the table shows only their
// columns. "Show only differences" hides rows where the picked homes are the same.
// The choice is kept in the address (#m=id,id) so it can be shared, and a model page
// links here with its own home preselected. Without JS every home is shown.
import { createLightbox } from './lightbox.js';

const wide = matchMedia('(min-width: 48em)');

export function initCompare(root) {
  const doc = root.ownerDocument;
  const pick = doc.querySelector('[data-cmp-pick]');
  const opts = [...pick.querySelectorAll('[data-cmp-opt]')];
  const ids = opts.map((o) => o.value);
  const status = pick.querySelector('[data-cmp-status]');
  const count = pick.querySelector('[data-cmp-count]');
  const table = root.querySelector('[data-cmp-table]');
  const cols = [...doc.querySelectorAll('[data-col]')];
  const rows = [...table.querySelectorAll('[data-cmp-row]')];
  const groups = [...table.querySelectorAll('[data-cmp-group]')];
  const diff = root.querySelector('[data-cmp-diff]');
  const bar = root.querySelector('[data-cmp-bar]');
  const defaults = JSON.parse(doc.querySelector('[data-cmp-default]')?.textContent || '[]');
  const limit = () => (wide.matches ? 3 : 2);

  // Start from the address, then the model page's home, then the defaults.
  const fromHash = (decodeURIComponent(location.hash).match(/^#m=([\w,-]+)$/)?.[1] ?? '').split(',').filter((id) => ids.includes(id));
  let picked = [...new Set([...fromHash, ...(fromHash.length < 2 ? defaults : [])])].filter((id) => ids.includes(id)).slice(0, limit());

  pick.hidden = false;
  root.querySelector('[data-cmp-tools]').hidden = false;
  root.querySelectorAll('[data-cmp-remove]').forEach((b) => { b.hidden = false; });
  root.classList.add('is-enhanced');
  // The table no longer scrolls sideways, so it needs no focusable scroll region.
  const wrap = root.querySelector('[data-cmp-wrap]');
  wrap.removeAttribute('tabindex');
  wrap.removeAttribute('role');

  const say = (msg) => { status.textContent = msg; };
  const fill = (key, n) => status.dataset[key].replace('{n}', n).replace('{max}', limit());

  const apply = ({ announce = false } = {}) => {
    cols.forEach((el) => { el.hidden = !picked.includes(el.dataset.col); });
    // Columns follow the order the homes appear in, not the order they were picked.
    table.style.setProperty('--n', String(Math.max(1, picked.length)));
    // A fixed-layout table counts columns from colspans, so the group rows span only the shown ones.
    groups.forEach((g) => { g.firstElementChild.colSpan = picked.length + 1; });
    bar.style.setProperty('--n', String(Math.max(1, picked.length)));
    opts.forEach((o) => {
      o.checked = picked.includes(o.value);
      o.closest('.cmp-opt').classList.toggle('is-off', !o.checked && picked.length >= limit());
    });
    count.textContent = `${picked.length}/${limit()}`;
    // Rows where every picked home has the same value.
    rows.forEach((r) => {
      const vals = [...r.querySelectorAll('td[data-col]')].filter((td) => !td.hidden).map((td) => td.dataset.v);
      const same = !r.hasAttribute('data-keep') && picked.length > 1 && new Set(vals).size === 1;
      r.classList.toggle('is-same', same);
      r.hidden = same && diff.checked;
    });
    // A group heading hides when every row under it is hidden.
    groups.forEach((g) => {
      let n = g.nextElementSibling;
      let visible = false;
      while (n && !n.hasAttribute('data-cmp-group')) { if (!n.hidden) visible = true; n = n.nextElementSibling; }
      g.hidden = !visible;
    });
    if (picked.length < 2) say(status.dataset.empty);
    else if (announce) say(fill('picked', picked.length));
    history.replaceState(null, '', `#m=${picked.join(',')}`);
  };

  opts.forEach((o) => o.addEventListener('change', () => {
    if (o.checked) {
      if (picked.length >= limit()) { o.checked = false; say(fill('max')); return; }
      picked = ids.filter((id) => id === o.value || picked.includes(id));
    } else {
      picked = picked.filter((id) => id !== o.value);
    }
    apply({ announce: true });
  }));
  root.querySelectorAll('[data-cmp-remove]').forEach((b) => b.addEventListener('click', () => {
    picked = picked.filter((id) => id !== b.dataset.cmpRemove);
    apply({ announce: true });
    // The button's column is gone; keep focus in the picker.
    pick.querySelector(`[data-cmp-opt][value="${b.dataset.cmpRemove}"]`)?.focus();
  }));
  diff.addEventListener('change', () => apply());
  wide.addEventListener('change', () => { picked = picked.slice(0, limit()); apply(); });

  // Floor plans open full screen.
  const dlg = doc.querySelector('[data-lightbox]');
  const lb = createLightbox(dlg);
  const plans = JSON.parse(dlg?.querySelector('[data-cmp-plans]')?.textContent || '{}');
  if (lb) root.querySelectorAll('[data-cmp-plan]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    lb.open([plans[a.dataset.cmpPlan]], 0, a, { single: true });
  }));

  // A slim bar with the picked names and prices once their photos scroll away.
  const head = table.querySelector('thead');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const top = parseFloat(getComputedStyle(doc.documentElement).getPropertyValue('--header-h-compact')) * 16 || 60;
    const h = head.getBoundingClientRect();
    const tb = table.getBoundingClientRect();
    bar.classList.toggle('is-shown', h.bottom < top && tb.bottom > top + 160);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  apply();
  onScroll();
}
