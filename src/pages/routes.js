// Route table: one entry per page; each renders in every language.
import { renderHome } from './home.js';
import { renderStub } from './stub.js';
import { renderHomes } from './homes.js';
import { renderModel } from './model.js';
import { renderSeries } from './series.js';
import { renderProjects } from './projects.js';
import { renderProcess } from './process.js';
import { renderContact } from './contact.js';
import { renderKnowledge } from './knowledge.js';
import { renderCompare } from './compare.js';

const L = (th, en) => ({ th, en });

export function buildRoutes(content) {
  const routes = [{ path: '', render: renderHome }];
  const stub = (path, title, lead = null, extra = {}) => routes.push({ path, title, lead, render: renderStub, ...extra });

  routes.push({ path: 'homes', render: renderHomes });
  for (const s of content.series.filter((x) => x.status === 'available')) {
    routes.push({ path: `homes/${s.slug}`, title: s.name, series: s, render: renderSeries });
  }
  for (const m of content.models) {
    const s = content.series.find((x) => x.id === m.series_id);
    routes.push({ path: m.path.replace(/^\//, ''), title: L(`${s.name.th} ${m.name.th}`, `${s.name.en} ${m.name.en}`), model: m, render: renderModel });
  }
  routes.push({ path: 'compare', render: renderCompare });
  stub('home-finder', L('ค้นหาบ้านที่ใช่', 'Home Finder'), content.finder.intro.lead);
  routes.push({ path: 'projects', render: renderProjects });
  routes.push({ path: 'how-we-build', render: renderProcess });
  routes.push({ path: 'knowledge', render: renderKnowledge });
  stub('about', L('เกี่ยวกับเรา', 'About Clay & Stone'));
  routes.push({ path: 'contact', render: renderContact });
  return routes;
}
