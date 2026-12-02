// Home Finder page checks (docs/home-finder-page-v1.md).
//   node tests/finder-page-check.mjs [baseUrl] [outDir]
// TH/EN at 1440 and 390: header and first question on screen; answering leads to
// results; the answers are written to the address and restored on reload (no focus
// jump); "Edit answers" clears the address; the compare link carries the shown homes;
// the no-match path offers the consultation card and close matches; the rules
// explainer lists every question; no horizontal overflow; no page or console errors.
// Also checks the homepage finder still works and does not touch the address.
// Saves full-page screenshots to outDir.

import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';

const BASE = (process.argv[2] || 'http://localhost:5173').replace(/\/$/, '');
const OUT = process.argv[3] || 'test-results/finder-page';
mkdirSync(OUT, { recursive: true });
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync);
const finder = JSON.parse(readFileSync('src/data/seed/finder.json', 'utf8')).items;
const fails = [];
const check = (ok, msg) => { if (!ok) { fails.push(msg); console.log('FAIL', msg); } };

const MULTI = { use: 'primary-home', space: '1', budget: 'lte-2m' }; // priority skipped
const NOMATCH = { use: 'resort', space: '2', budget: 'lte-1m', priority: 'outdoor' };

async function answer(page, picks) {
  for (const q of finder.questions) {
    const v = picks[q.id];
    const visible = async () => page.evaluate(() => [...document.querySelectorAll('[data-q]')].find((f) => !f.hidden)?.dataset.q);
    if (v == null) { await page.locator('[data-finder-skip]').click(); continue; }
    await page.locator(`[data-q="${q.id}"] input[value="${v}"]`).check();
    await page.waitForTimeout(300);
    if ((await visible()) === q.id) await page.locator('[data-finder-next]').click();
  }
  await page.locator('[data-finder-results]:not([hidden])').waitFor();
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
for (const [lang, width, height] of [['th', 1440, 900], ['en', 1440, 900], ['th', 390, 844], ['en', 390, 844]]) {
  const mobile = width < 768;
  const tag = `${lang} ${width}`;
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const url = `${BASE}/${lang}/home-finder/`;
  await page.goto(url, { waitUntil: 'networkidle' });

  // Start state
  const start = await page.evaluate(() => {
    const q = [...document.querySelectorAll('[data-q]')].find((f) => !f.hidden);
    const first = q?.querySelector('.choice')?.getBoundingClientRect();
    return {
      h1: document.querySelector('h1')?.textContent.trim(),
      q: q?.dataset.q,
      firstChoiceTop: first ? first.top : null,
      rules: document.querySelectorAll('.hf-q').length,
      effects: document.querySelectorAll('.hf-effect').length,
      ways: document.querySelectorAll('.hf-way').length,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  check(start.h1, `${tag}: h1 present`);
  check(start.q === finder.questions[0].id, `${tag}: first question visible`);
  if (!mobile) check(start.firstChoiceTop < height, `${tag}: first choice above the fold (${start.firstChoiceTop})`);
  check(start.rules === finder.questions.length, `${tag}: rules for every question (${start.rules})`);
  check(start.effects >= finder.questions.flatMap((q) => q.options).length, `${tag}: an effect line per option (${start.effects})`);
  check(start.ways === 3, `${tag}: three other ways to choose`);
  check(start.overflow <= 0, `${tag}: no horizontal overflow at start (${start.overflow})`);
  await page.screenshot({ path: `${OUT}/${lang}-${width}-full.png`, fullPage: true });

  // Results + address
  await answer(page, MULTI);
  const res = await page.evaluate(() => ({
    hash: location.hash,
    names: [...document.querySelectorAll('.result__name')].map((x) => x.textContent.trim()),
    compare: document.querySelector('.results__foot a[href*="compare"]')?.getAttribute('href'),
    share: !!document.querySelector('[data-share]'),
    focused: document.activeElement?.matches('[data-finder-results]'),
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  check(res.hash === '#use=primary-home&space=1&budget=lte-2m', `${tag}: answers in the address (${res.hash})`);
  check(res.names.length >= 2, `${tag}: two or more results (${res.names.length})`);
  check(res.compare && /compare\/#m=[\w-]+,[\w-]+/.test(res.compare), `${tag}: compare link carries the results (${res.compare})`);
  check(res.share, `${tag}: copy-link button`);
  check(res.focused, `${tag}: results receive focus`);
  check(res.overflow <= 0, `${tag}: no overflow on results (${res.overflow})`);
  await page.locator('[data-finder]').screenshot({ path: `${OUT}/${lang}-${width}-results.png` });

  // Reload restores the same results, in place
  await page.reload({ waitUntil: 'networkidle' });
  const restored = await page.evaluate(() => ({
    formHidden: document.querySelector('[data-finder-form]').hidden,
    names: [...document.querySelectorAll('.result__name')].map((x) => x.textContent.trim()),
    focused: document.activeElement?.matches('[data-finder-results]'),
  }));
  check(restored.formHidden && restored.names.join() === res.names.join(), `${tag}: reload restores the results (${restored.names})`);
  check(!restored.focused, `${tag}: restored results do not take focus`);

  // Edit answers clears the address and returns to the first step with answers kept
  await page.locator('.results__foot [data-edit="0"]').click();
  const edited = await page.evaluate(() => ({ hash: location.hash, q: [...document.querySelectorAll('[data-q]')].find((f) => !f.hidden)?.dataset.q, kept: document.querySelector('[data-q="use"] input:checked')?.value }));
  check(edited.hash === '' && edited.q === 'use' && edited.kept === 'primary-home', `${tag}: edit clears the address and keeps answers (${JSON.stringify(edited)})`);

  // An unrelated anchor restores nothing
  await page.goto(`${url}#how`, { waitUntil: 'networkidle' });
  check(await page.locator('[data-finder-form]').isVisible(), `${tag}: #how leaves the finder at the start`);

  // No match: consultation card + close matches
  await page.goto(url, { waitUntil: 'networkidle' });
  await answer(page, NOMATCH);
  const nm = await page.evaluate(() => ({ consult: !!document.querySelector('.results__consult'), close: document.querySelectorAll('.result').length }));
  check(nm.consult && nm.close > 0, `${tag}: no-match shows consultation and close matches (${JSON.stringify(nm)})`);

  check(errors.length === 0, `${tag}: no errors (${errors.join(' | ')})`);
  await ctx.close();
}

// Homepage finder: still works, offers compare, leaves the address alone.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/th/#finder`, { waitUntil: 'networkidle' });
  await answer(page, MULTI);
  const home = await page.evaluate(() => ({ hash: location.hash, n: document.querySelectorAll('.result').length, compare: !!document.querySelector('.results__foot a[href*="compare"]'), share: !!document.querySelector('[data-share]') }));
  check(home.hash === '#finder' && home.n >= 2 && home.compare && !home.share, `home: finder unchanged apart from compare (${JSON.stringify(home)})`);
  await ctx.close();
}

await browser.close();
console.log(fails.length ? `\n${fails.length} failure(s)` : '\nall finder page checks passed');
process.exit(fails.length ? 1 : 0);
