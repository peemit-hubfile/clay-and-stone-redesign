// Contact page: LINE message composer (taps → a message → "Send on LINE" opens a chat
// with the official account with that text filled in; nothing is sent or stored by the
// site), design preselected from #book-<model-id>, copy-address button, and a map that
// loads from Google only when asked.

export function initContact(root) {
  initComposer(root);
  initCopy(root.querySelector('[data-copy]'));
  initMap(root.querySelector('[data-map]'));
}

function initComposer(root) {
  const form = root.querySelector('[data-line-composer]');
  const preview = root.querySelector('[data-line-preview]');
  const send = root.querySelector('[data-line-send]');
  const data = root.querySelector('[data-line-messages]');
  if (!form || !preview || !send || !data) return;
  const msg = JSON.parse(data.textContent);
  const oa = form.dataset.oa;
  const fill = (tpl, v) => tpl.replace('{v}', v);

  const compose = () => {
    const f = new FormData(form);
    const val = (k) => String(f.get(k) ?? '').trim();
    const lines = [`${msg.hello} ${msg.intent[val('intent')] ?? msg.intent.showroom}`];
    if (val('model')) lines.push(fill(msg.model, msg.modelName[val('model')] ?? val('model')));
    if (val('province')) lines.push(fill(msg.province, val('province')));
    if (val('when')) lines.push(fill(msg.when, msg.whenValue[val('when')] ?? val('when')));
    if (val('name')) lines.push(fill(msg.name, val('name')));
    if (val('note')) lines.push('', val('note'));
    return lines.join('\n');
  };
  const update = () => {
    const text = compose();
    preview.textContent = text;
    // LINE's official "send a message to an official account" link.
    send.href = `https://line.me/R/oaMessage/${encodeURIComponent(oa)}/?${encodeURIComponent(text)}`;
  };
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => { e.preventDefault(); send.click(); });

  // #book-unwind-loft → choose that design and bring the composer into view.
  const preselect = () => {
    const m = location.hash.match(/^#book-(.+)$/);
    if (!m) return;
    const radio = form.querySelector(`[data-model="${CSS.escape(m[1])}"]`);
    if (radio) radio.checked = true;
    update();
    document.getElementById('book')?.scrollIntoView({ block: 'start' });
  };
  update();
  preselect();
  addEventListener('hashchange', preselect);
}

function initCopy(btn) {
  if (!btn || !navigator.clipboard) return;
  btn.hidden = false;
  const label = btn.querySelector('span'); // the visible word; the address after it is for screen readers
  const text = label.textContent;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      label.textContent = btn.dataset.copied;
      setTimeout(() => { label.textContent = text; }, 2000);
    } catch { /* clipboard refused: the address is on screen anyway */ }
  });
}

function initMap(box) {
  const btn = box?.querySelector('[data-map-load]');
  if (!btn) return;
  btn.hidden = false;
  btn.addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.src = box.dataset.src;
    frame.title = box.dataset.title;
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer-when-downgrade';
    frame.className = 'contact-map__frame';
    box.replaceChildren(frame);
    frame.focus();
  });
}
