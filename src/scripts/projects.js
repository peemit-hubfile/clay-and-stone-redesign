// Projects page: design filter and the full-screen viewer for each design's photos.
// Without JS every design is listed and each photo links to its full-size file.
import { createLightbox } from './lightbox.js';

export function initProjects(root) {
  const dlg = document.querySelector('[data-lightbox]');
  const lb = createLightbox(dlg);
  if (lb) {
    const groups = JSON.parse(dlg.querySelector('[data-lb-groups]').textContent);
    root.querySelectorAll('[data-lb-group]').forEach((el) => {
      if (el.hidden) el.hidden = false; // "View all" buttons are JS-only
      el.addEventListener('click', (e) => {
        e.preventDefault();
        lb.open(groups[el.dataset.lbGroup], Number(el.dataset.lbIndex), el);
      });
    });
  }

  const bar = root.querySelector('[data-projects-filter]');
  if (!bar) return;
  bar.hidden = false;
  const chips = [...bar.querySelectorAll('[data-filter]')];
  const projects = [...root.querySelectorAll('[data-project]')];
  chips.forEach((chip) => chip.addEventListener('click', () => {
    const key = chip.dataset.filter;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    projects.forEach((p) => { p.hidden = key !== 'all' && p.dataset.project !== key; });
  }));
}
