// Route table: one entry per page; each renders in every language.
import { renderHome } from './home.js';
import { renderHomes } from './homes.js';
import { renderModel } from './model.js';
import { renderSeries } from './series.js';
import { renderProjects } from './projects.js';
import { renderProcess } from './process.js';
import { renderContact } from './contact.js';
import { renderKnowledge } from './knowledge.js';
import { renderCompare } from './compare.js';
import { renderFinder } from './finder.js';
import { renderAbout } from './about.js';
import { renderArticle } from './article.js';

const L = (th, en) => ({ th, en });

export function buildRoutes(content) {
  const routes = [{ path: '', render: renderHome }];

  routes.push({ path: 'homes', render: renderHomes });
  for (const s of content.series.filter((x) => x.status === 'available')) {
    routes.push({ path: `homes/${s.slug}`, title: s.name, series: s, render: renderSeries });
  }
  for (const m of content.models) {
    const s = content.series.find((x) => x.id === m.series_id);
    routes.push({ path: m.path.replace(/^\//, ''), title: L(`${s.name.th} ${m.name.th}`, `${s.name.en} ${m.name.en}`), model: m, render: renderModel });
  }
  routes.push({ path: 'compare', render: renderCompare });
  routes.push({ path: 'home-finder', render: renderFinder });
  routes.push({ path: 'projects', render: renderProjects });
  routes.push({ path: 'how-we-build', render: renderProcess });
  routes.push({ path: 'knowledge', render: renderKnowledge });
  for (const a of content.articles) {
    if (content.articleBodies.find((x) => x.article_id === a.id)?.body) routes.push({ path: `knowledge/${a.slug}`, title: a.title, article: a, render: renderArticle });
  }
  routes.push({ path: 'about', render: renderAbout });
  routes.push({ path: 'contact', render: renderContact });
  return routes;
}
