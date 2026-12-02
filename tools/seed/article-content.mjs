// Turns each archived live article (docs/source-archive/text/<lang>_blogs_<slug>.txt) into
// structured blocks for the article pages: src/data/seed/article-bodies.json.
//   node tools/seed/article-content.mjs
//
// The archive is a text dump of the live page: one line per paragraph, headings as
// "## " / "### ", bullets as "• ", images as "[IMG alt=…] url", and each link as its
// text on one line followed by "  -> (url)". A link sits inside a paragraph, so a link
// line joins the text before and after it. Text is kept verbatim.
//
// Blocks:  { t: 'h2', id, text } · { t: 'h3', text } · { t: 'p', parts } ·
//          { t: 'quote', text } · { t: 'ul', items: [{ label?, parts }] } · { t: 'img', src, alt }
// parts: [ "text" | { text, href } ]. Links to the live site become internal paths
// (e.g. /th/products/unwind-series → homes/unwind-series); others stay absolute.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const articles = JSON.parse(readFileSync('src/data/seed/articles.json', 'utf8')).items;
const LIVE = /^https?:\/\/(www\.)?clayandstone\.co\.th\/(th|en)\/?/;
const INTERNAL = [
  [/^products\/(unwind|alive)-series\/?$/, (m) => `homes/${m[1]}-series`],
  [/^blogs\/([\w-]+)\/?$/, (m) => `knowledge/${m[1]}`],
  [/^contact-us\/?$/, () => 'contact'],
  [/^projects\/?$/, () => 'projects'],
  [/^process\/?$/, () => 'how-we-build'],
  [/^about-us\/?$/, () => 'about'],
  [/^good-to-know\/?$/, () => 'knowledge'],
  [/^$/, () => ''],
];
const ZW = /[​-‍﻿]/g;

function mapHref(url) {
  const m = url.match(LIVE);
  if (!m) return { href: url, internal: false };
  const rest = url.slice(m[0].length).replace(/[?#].*$/, '');
  for (const [re, to] of INTERNAL) {
    const r = rest.match(re);
    if (r) return { href: to(r), internal: true };
  }
  return { href: url, internal: false };
}

// The space (if any) between two runs of text: English needs one; Thai only between
// Latin/digit runs. Existing spaces and punctuation are respected.
function sepBetween(a, b, lang) {
  if (!a || /\s$/.test(a) || /^\s/.test(b) || /^[,.;:!?)”"’]/.test(b) || /[(“"‘]$/.test(a)) return '';
  if (lang === 'en') return ' ';
  return /[A-Za-z0-9&]$/.test(a) || /^[A-Za-z0-9&]/.test(b) ? ' ' : '';
}
function pushPart(parts, part, lang) {
  const last = parts[parts.length - 1];
  const sep = sepBetween(last == null ? '' : (typeof last === 'string' ? last : last.text), typeof part === 'string' ? part : part.text, lang);
  if (typeof part === 'string' && typeof last === 'string') { parts[parts.length - 1] = last + sep + part; return; }
  if (sep) {
    if (typeof last === 'string') parts[parts.length - 1] = last + sep;
    else if (typeof part === 'string') { parts.push(sep + part); return; }
    else parts.push(sep);
  }
  parts.push(part);
}

const slugId = (text, i) => `s${i + 1}`;

function parse(path, lang) {
  const lines = readFileSync(path, 'utf8').split(/\r?\n/);
  const start = lines.findIndex((l) => /^# /.test(l));
  const end = lines.findIndex((l, i) => i > start && /^Author:/.test(l));
  const raw = lines.slice(start + 1, end).map((l) => l.replace(ZW, ''));
  // Some articles use smaller headings (#### / #####) as their sections.
  const hasH2 = raw.some((l) => /^## \S/.test(l));
  const level = (l) => (l.startsWith('## ') ? 'h2' : l.startsWith('### ') || hasH2 ? 'h3' : 'h2');

  // 1. Tokens: text (with an optional link), heading, image, bullet.
  const tokens = [];
  for (let i = 0; i < raw.length; i += 1) {
    const l = raw[i];
    if (/^\s*->/.test(l)) continue; // link lines are read with the text above them
    const link = raw[i + 1]?.match(/^\s*-> \((.+)\)\s*$/);
    if (/^#{2,6} /.test(l)) { const text = l.replace(/^#+ /, '').trim(); if (text) tokens.push({ k: level(l), text }); continue; }
    if (/^\[IMG/.test(l)) { const m = l.match(/^\[IMG alt="(.*?)"\] (\S+)/); if (m) tokens.push({ k: 'img', alt: m[1], src: m[2] }); continue; }
    const text = l.trim();
    if (!text) continue;
    if (link) {
      // Social links straight after the title have no text of their own.
      if (tokens.length === 0) continue;
      tokens.push({ k: 'link', text, ...mapHref(link[1]) });
    } else if (/^• /.test(text)) tokens.push({ k: 'bullet', text: text.slice(2).trim() });
    else tokens.push({ k: 'text', text });
  }

  // 2. Blocks. A link joins the paragraph before it and the text after it.
  const blocks = [];
  let para = null; let joinNext = false; let list = null; let h2 = 0; let firstImg = true;
  const flush = () => { if (para) blocks.push(para); para = null; };
  const endList = () => { if (list) blocks.push(list); list = null; };
  for (const tk of tokens) {
    if (tk.k === 'h2' || tk.k === 'h3' || tk.k === 'img') {
      flush(); endList(); joinNext = false;
      if (tk.k === 'img') { if (firstImg) { firstImg = false; continue; } blocks.push({ t: 'img', src: tk.src, alt: tk.alt }); continue; }
      blocks.push(tk.k === 'h2' ? { t: 'h2', id: slugId(tk.text, h2++), text: tk.text } : { t: 'h3', text: tk.text });
      continue;
    }
    if (tk.k === 'bullet') {
      flush(); joinNext = false;
      if (!list) list = { t: 'ul', items: [] };
      // "Label:" bullets take the paragraph that follows as their text.
      list.items.push(/:$/.test(tk.text) ? { label: tk.text.replace(/:$/, ''), parts: [] } : { parts: [tk.text] });
      continue;
    }
    if (tk.k === 'link') {
      const target = list && !para ? list.items[list.items.length - 1].parts : (para ??= { t: 'p', parts: [] }).parts;
      pushPart(target, { text: tk.text, href: tk.href, internal: tk.internal }, lang);
      joinNext = true;
      continue;
    }
    // Plain text.
    const openItem = list?.items[list.items.length - 1];
    if (openItem?.label && openItem.parts.length === 0) { openItem.parts.push(tk.text); continue; }
    if (joinNext && (para || list)) {
      const target = para ? para.parts : openItem.parts;
      pushPart(target, tk.text, lang);
      joinNext = false;
      continue;
    }
    endList(); flush();
    if (/^["“].+["”]$/.test(tk.text) && tk.text.length < 90) { blocks.push({ t: 'quote', text: tk.text.replace(/^["“]|["”]$/g, '') }); continue; }
    para = { t: 'p', parts: [tk.text] };
  }
  flush(); endList();
  return blocks;
}

const out = {
  _meta: {
    collection: 'article-bodies',
    generated_by: 'tools/seed/article-content.mjs',
    generated_from: 'docs/source-archive/text/<lang>_blogs_<slug>.txt (verbatim text of the live articles)',
    note: 'img blocks keep the live CDN URL; the page shows an image only once it is in the local image pipeline.',
  },
  items: articles.map((a) => ({
    id: a.id,
    article_id: a.id,
    body: Object.fromEntries(['th', 'en'].map((lang) => {
      const p = a.source_text?.[lang];
      return [lang, p && existsSync(p) ? parse(p, lang) : null];
    })),
  })),
};
writeFileSync('src/data/seed/article-bodies.json', `${JSON.stringify(out, null, 2)}\n`);
for (const x of out.items) console.log(x.id, Object.fromEntries(Object.entries(x.body).map(([l, b]) => [l, b && b.reduce((n, k) => ({ ...n, [k.t]: (n[k.t] ?? 0) + 1 }), {})])));
