// About page checks (docs/about-page-v1.md).
//   node tests/about-check.mjs [baseUrl] [outDir]
// TH/EN at 1440 and 390: one h1 with the live intro; four key facts; three promise
// chapters carrying the three brand taglines; the Loft plan beside its interior; the four
// live "What We Do" steps, each with a timing, a photo and text; the warranty figures; three team members
// with photo, role and credentials (English on the EN page, no Thai left in it); owner
// excerpts that are verbatim substrings of testimonials.json (owner cards and the
// after-sales quote); the hero offers #team and booking;
// the showroom card links to
// the booking composer, LINE and directions; no overflow; no page or console errors.
// Saves full-page screenshots (images forced to load) to outDir.

import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';

const BASE = (process.argv[2] || 'http://localhost:5173').replace(/\/$/, '');
const OUT = process.argv[3] || 'test-results/about';
mkdirSync(OUT, { recursive: true });
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync);
const seed = (f) => JSON.parse(readFileSync(`src/data/seed/${f}`, 'utf8')).items;
const settings = seed('settings.json');
const testimonials = seed('testimonials.json');
const team = seed('team.json');
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const fails = [];
const check = (ok, msg) => { if (!ok) { fails.push(msg); console.log('FAIL', msg); } };

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
for (const [lang, width, height] of [['th', 1440, 900], ['en', 1440, 900], ['th', 390, 844], ['en', 390, 844]]) {
  const mobile = width < 768;
  const tag = `${lang} ${width}`;
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('requestfailed', (r) => errors.push(`requestfailed ${r.url()}`));
  await page.goto(`${BASE}/${lang}/about/`, { waitUntil: 'networkidle' });

  const d = await page.evaluate(() => ({
    h1: document.querySelectorAll('h1').length,
    intro: document.querySelector('.ab-story__intro')?.textContent,
    facts: document.querySelectorAll('.ab-facts > div').length,
    promises: [...document.querySelectorAll('.ab-ch__tagline')].map((x) => x.textContent),
    steps: [...document.querySelectorAll('.ab-seq__step')].map((li) => ({ when: li.querySelector('.ab-seq__when')?.textContent.trim(), alt: li.querySelector('img')?.alt, text: li.querySelector('.ab-seq__text')?.textContent.trim() })),
    plan: document.querySelector('.ab-ch1__plan img')?.alt ?? '',
    figures: [...document.querySelectorAll('.ab-figures dd span')].map((x) => x.textContent),
    people: [...document.querySelectorAll('.ab-crew__item')].map((p) => ({ img: !!p.querySelector('img'), role: p.querySelector('[class$="__role"]')?.textContent ?? '', creds: [...p.querySelectorAll('[class$="__creds"] li')].map((x) => x.textContent) })),
    order: [...document.querySelectorAll('.ab-crew__name')].map((x) => x.textContent.trim()),
    focusable: [...document.querySelectorAll('.ab-crew__item')].every((x) => x.tabIndex === 0 && x.getAttribute('aria-labelledby')),
    quotes: [...document.querySelectorAll('.ab-ch3__quote > p, .ab-team__quote > p, .ab-owner__quote > p')].map((x) => ({ text: x.textContent, lang: x.closest('[lang]').getAttribute('lang') })),
    owners: document.querySelectorAll('.ab-owner').length,
    heroActions: [...document.querySelectorAll('.ab-hero__actions a')].map((a) => a.getAttribute('href')),
    badge: document.querySelector('.ab-story__badge')?.getAttribute('href'),
    marked: [...document.querySelectorAll('.ab-story .ab-em, .ab-story .ab-hl')].length,
    captions: document.querySelectorAll('.ab-story__photo figcaption').length,
    book: document.querySelector('.ab-visit a[href$="contact/#book"]') != null,
    line: document.querySelector('.ab-visit a[href*="lin.ee"], .ab-visit a[href*="line.me"]') != null,
    maps: document.querySelector('.ab-visit a[href*="google.com/maps"]') != null,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  check(d.h1 === 1, `${tag}: one h1 (${d.h1})`);
  check(d.intro && d.intro.length > 80, `${tag}: live intro paragraph`);
  check(d.facts === 4, `${tag}: four key facts (${d.facts})`);
  const taglines = settings.brand.taglines.map((x) => x[lang].replace(/^["“]|["”]$/g, ''));
  check(d.promises.length === 3 && d.promises.every((p, i) => norm(p) === norm(taglines[i])), `${tag}: three promises carry the taglines (${d.promises})`);
  check(d.steps.length === 4 && d.steps.every((x) => x.when && x.alt && x.text), `${tag}: four steps, each with timing, photo alt and text (${JSON.stringify(d.steps)})`);
  check(d.plan.length > 5, `${tag}: Loft floor plan beside the interior (${d.plan})`);
  check(d.figures.join() === `${settings.offer.warranty.general_workmanship_years},${settings.offer.warranty.structural_years}`, `${tag}: warranty figures (${d.figures})`);
  check(d.people.length === team.length && d.people.every((p) => p.img && p.role && p.creds.length), `${tag}: every team member has photo, role and credentials`);
  check(d.order.join() === [...team].sort((a, b) => a.order - b.order).map((x) => x.name.en).join(), `${tag}: team in team.json order, founder in the middle (${d.order})`);
  check(d.focusable, `${tag}: each portrait card can take keyboard focus (credentials open on focus)`);
  if (lang === 'en') check(d.people.every((p) => !/[\u0E00-\u0E7F]/.test(p.role + p.creds.join(''))), `${tag}: team details in English`);
  // Each excerpt is checked against the owner's words in the language it is shown in
  // (an English-only review keeps lang="en" on the Thai page).
  const verbatim = (q) => testimonials.some((x) => norm(x.quote[q.lang] ?? '').includes(norm(q.text)));
  check(d.quotes.length >= 4 && d.quotes.every(verbatim), `${tag}: owner excerpts are verbatim (${d.quotes.length}; ${d.quotes.filter((q) => !verbatim(q)).map((q) => q.text).join(' | ')})`);
  check(new Set(d.quotes.map((q) => q.text)).size === d.quotes.length, `${tag}: no excerpt shown twice`);
  check(d.owners >= 2, `${tag}: owner cards (${d.owners})`);
  check(d.heroActions.includes('#team') && d.heroActions.some((h) => h.endsWith('contact/#book')), `${tag}: hero actions (${d.heroActions})`);
  check(d.badge === '#team' && d.marked === 2 && d.captions === 2, `${tag}: story badge, emphasis and captions (${d.badge}, ${d.marked}, ${d.captions})`);
  check(d.book && d.line && d.maps, `${tag}: showroom card links (book ${d.book}, LINE ${d.line}, maps ${d.maps})`);
  check(d.overflow <= 0, `${tag}: no horizontal overflow (${d.overflow})`);

  await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }));
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${lang}-${width}-full.png`, fullPage: true });
  check(errors.length === 0, `${tag}: no errors (${errors.join(' | ')})`);
  await ctx.close();
}
await browser.close();
console.log(fails.length ? `\n${fails.length} failure(s)` : '\nall about page checks passed');
process.exit(fails.length ? 1 : 0);
