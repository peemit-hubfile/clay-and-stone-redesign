// Budget estimate (How We Build): house price + site work at the published 20–30%
// guideline. Designs are radio buttons; the page renders the first design's figures,
// so it reads correctly without JS; this only updates them when another is chosen.

export function initEstimate(root) {
  if (!root.querySelector('[data-estimate-model]')) return;
  const min = Number(root.dataset.min);
  const max = Number(root.dataset.max);
  const fmt = new Intl.NumberFormat(root.dataset.lang === 'th' ? 'th-TH' : 'en-US', { maximumFractionDigits: 0 });
  const round = (n) => Math.round(n / 1000) * 1000;
  const out = Object.fromEntries([...root.querySelectorAll('[data-estimate-out]')].map((el) => [el.dataset.estimateOut, el]));

  const update = () => {
    const picked = root.querySelector('[data-estimate-model]:checked');
    if (!picked) return;
    const price = Number(picked.value);
    const v = { house: price, lo: round(price * min / 100), hi: round(price * max / 100), tlo: round(price * (1 + min / 100)), thi: round(price * (1 + max / 100)) };
    Object.entries(v).forEach(([k, n]) => { if (out[k]) out[k].textContent = fmt.format(n); });
    root.classList.remove('is-updated');
    void root.offsetWidth; // restart the highlight animation
    root.classList.add('is-updated');
  };
  root.addEventListener('change', (e) => { if (e.target.matches('[data-estimate-model]')) update(); });
}
