// How We Build stepper: progressive enhancement of a list of step panels into tabs
// (WAI-ARIA tabs pattern). ← / → / Home / End move between tabs; "Next" buttons in each
// panel; a #step-n hash opens that step. Without JS every panel is shown in order.

export function initStepper(root) {
  const bar = root.querySelector('[data-stepper-tabs]');
  const tabs = [...root.querySelectorAll('[data-stepper-tab]')];
  const panels = [...root.querySelectorAll('[data-stepper-panel]')];
  if (!bar || !tabs.length) return;

  bar.hidden = false;
  bar.setAttribute('role', 'tablist');
  root.classList.add('is-tabs');
  root.querySelectorAll('[data-stepper-nav]').forEach((n) => { n.hidden = false; });
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    panels[i].tabIndex = 0;
  });

  let current = -1;
  const select = (i, { focus = false, scroll = false } = {}) => {
    i = Math.max(0, Math.min(tabs.length - 1, i));
    if (i === current) return;
    current = i;
    tabs.forEach((tab, k) => {
      const on = k === i;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      tab.classList.toggle('is-done', k < i);
      panels[k].hidden = !on;
    });
    // How far along the line is filled: from the first dot to the active one.
    bar.style.setProperty('--progress', tabs.length > 1 ? i / (tabs.length - 1) : 0);
    tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (focus) tabs[i].focus();
    if (scroll) root.scrollIntoView({ block: 'start' });
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (e) => {
      const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select(next, { focus: true });
    });
  });
  // "Next / previous step" buttons: bring the stepper back into view on long panels.
  root.querySelectorAll('[data-stepper-go]').forEach((b) => b.addEventListener('click', () => {
    select(Number(b.dataset.stepperGo), { scroll: root.getBoundingClientRect().top < 0 });
    tabs[current].focus({ preventScroll: true });
  }));

  const fromHash = () => {
    const i = panels.findIndex((p) => `#${p.id}` === location.hash);
    if (i >= 0) { select(i); root.scrollIntoView({ block: 'start' }); }
  };
  select(0);
  fromHash();
  addEventListener('hashchange', fromHash);
}
