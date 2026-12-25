'use strict';
/* Reads compare.txt, guides.txt and plans.txt */
const fs = require('fs'), path = require('path');
const { TECH } = require('./index');
const { COURSES } = require('../data');
const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
const list = (s) => (s || '').split(';').map((x) => x.trim()).filter(Boolean);
const course = (id) => { const c = COURSES.find((x) => x.id === id); if (!c) throw new Error('unknown course ' + id); return c; };
const tech = (id) => { if (!TECH[id]) throw new Error('unknown technology ' + id); return TECH[id]; };

const COMPARE = read('compare.txt').split(/^== /m).slice(1).map((b) => {
  const [head, ...rest] = b.split(/^## /m), [id, title, short, question] = head.trim().split('|').map((x) => x.trim());
  return { id, title, short, question, items: rest.map((r) => {
    const l = r.trim().split('\n'), [name, t, what, level, used] = l[0].split('|').map((x) => x.trim()), pick = (ch) => { const x = l.find((y) => y.startsWith(ch + ' ')); if (!x) throw new Error('compare ' + id + '/' + name + ' needs ' + ch); return x.slice(2); };
    return { name, tech: t === '-' ? null : tech(t), what, level: +level, used, pros: list(pick('+')), cons: list(pick('-')), best: list(pick('*')), pick: pick('>') };
  }) };
});
const G = {};
for (const b of read('guides.txt').split(/^@/m).slice(1)) { const nl = b.indexOf('\n'); G[b.slice(0, nl).trim()] = b.slice(nl + 1).split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.split(' | ').map((x) => x.trim())); }
const COMMON = G.common.map(([n, name, pri, c, why]) => ({ n: +n, name, pri, courses: c.split(' ').map(course), why }));
const AIMAP = G.aimap.map((r) => { const l = r.join(' | ').split('|').map((x) => x.trim()); return { id: l[0], name: l[1], stage: +l[2], needs: l[3].split(' ').filter(Boolean), pri: l[4], course: course(l[5]), after: l[6] }; });
AIMAP.forEach((x) => x.needs.forEach((n) => { if (!AIMAP.some((y) => y.id === n)) throw new Error('AI map: ' + x.id + ' needs ' + n); }));
const LAYERS = G.layers.map(([name, what, must, next]) => ({ name, what, must: must.split(' ').map(tech), next: next.split(' ').map(tech) }));
const JOURNEY = G.journey.map(([t, x]) => ({ title: t, text: x }));
const JOB = G.job.map(([t, x]) => ({ title: t, items: list(x) }));
const link = (s) => { const [name, url] = s.split(' > ').map((x) => x.trim()); return { name, url }; };
const RESOURCES = G.resources.map(([t, c, v, g, p]) => ({ tech: tech(t), course: link(c), video: { name: v, url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(v.replace(/ \(official\)/, '') + ' ' + tech(t).name + ' tutorial').replace(/%20/g, '+') }, code: link(g), practice: link(p) }));
const PLACES = G.places.map(([group, name, url, why]) => ({ group, name, url, why }));

const lessons = (s) => s === '-' ? [] : s.split(/\s+/).flatMap((r) => {
  const m = /^([\w-]+):(\d+)-(\d+)$/.exec(r); if (!m) throw new Error('plan: ' + r);
  const c = course(m[1]); if (+m[3] > c.lessons.length) throw new Error('plan: ' + r + ' but the course has ' + c.lessons.length);
  return c.lessons.slice(m[2] - 1, +m[3]).map((l) => ({ c, l }));
});
const PLANS = read('plans.txt').split(/^== /m).slice(1).map((b) => {
  const l = b.trim().split('\n').filter((x) => x.trim() && !x.startsWith('#')), [id, title, long, goal, intro, kind] = l[0].split('|').map((x) => x.trim());
  const rows = l.slice(1).map((x) => x.split(' | ').map((y) => y.trim()));
  if (kind === 'days') return { id, title, long, goal, intro, kind, days: rows.map(([n, name, ls, ex]) => ({ n: +n, name, lessons: lessons(ls), ex })) };
  return { id, title, long, goal, intro, kind, weeks: rows.map(([name, ls, ex, project, test, docs], i) => {
    const all = lessons(ls), e = list(ex); if (e.length !== 5) throw new Error('plan ' + id + ' week ' + (i + 1) + ': ' + e.length + ' exercises');
    const days = [0, 1, 2, 3, 4].map((d) => ({ lessons: all.slice(Math.floor(d * all.length / 5), Math.floor((d + 1) * all.length / 5)), ex: e[d] }));
    return { n: i + 1, name, days, project, test, docs: docs.split(' ').map(tech), courses: [...new Set(all.map((x) => x.c))] };
  }) };
});
module.exports = { COMPARE, COMMON, AIMAP, LAYERS, JOURNEY, JOB, RESOURCES, PLACES, PLANS };
if (require.main === module) console.log(COMPARE.length, 'comparisons;', COMMON.length, 'skills;', AIMAP.length, 'AI topics;', RESOURCES.length, 'resource rows;', PLANS.map((p) => p.id + ':' + (p.days || p.weeks).length).join(' '));
