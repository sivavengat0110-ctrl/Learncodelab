'use strict';
/* Reads the role profiles, technologies and certificates written as plain text in this folder.
   Marks: ! must have   + should have   ~ good to have   ? optional */
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const MARK = { '!': 'must', '+': 'should', '~': 'good', '?': 'optional' };
const PRI = { must: 'Must have', should: 'Should have', good: 'Good to have', optional: 'Optional' };
const list = s => s.split(';').map(x => x.trim()).filter(Boolean);
const problems = [];

const TECH = {}, TECH_GROUPS = [];
for (const l of read('tech.txt').split('\n')) {
  if (l.startsWith('## ')) { TECH_GROUPS.push({ name: l.slice(3).trim(), ids: [] }); continue; }
  if (!l.trim() || l.startsWith('#')) continue;
  const [id, name, what, url, course] = l.split('|').map(x => x.trim());
  if (TECH[id]) problems.push('two technologies called ' + id);
  TECH[id] = { id, name, what, url, course: course || '', group: TECH_GROUPS[TECH_GROUPS.length - 1].name };
  TECH_GROUPS[TECH_GROUPS.length - 1].ids.push(id);
}
const CERTS = {};
for (const l of read('certs.txt').split('\n')) {
  if (!l.trim()) continue;
  const [id, name, by, url] = l.split('|').map(x => x.trim());
  CERTS[id] = { id, name, by, url };
}

const items = (s, where) => (s || '').split(/\s+/).filter(Boolean).map(t => {
  const m = t.match(/^(.+?)([!+~?])$/);
  if (!m) { problems.push(where + ': no mark on ' + t); return null; }
  if (!TECH[m[1]]) { problems.push(where + ': unknown technology ' + m[1]); return null; }
  return { ...TECH[m[1]], pri: MARK[m[2]] };
}).filter(Boolean);
const ORDER = ['must', 'should', 'good', 'optional'];
const sorted = a => a.slice().sort((x, y) => ORDER.indexOf(x.pri) - ORDER.indexOf(y.pri));

const HIRE = { T: 'Technical skill', P: 'Problem solving', D: 'Debugging', C: 'Communication', A: 'Architecture', F: 'Performance', O: 'Production' };
const ROLES = [];
for (const f of fs.readdirSync(__dirname).filter(f => /^roles-\d+\.txt$/.test(f)).sort()) {
  for (const block of read(f).split(/^== /m).slice(1)) {
    const lines = block.trim().split('\n');
    const [id, name, group] = lines[0].split('|').map(x => x.trim());
    const v = {};
    for (const l of lines.slice(1)) { const i = l.indexOf(':'); if (i > 0) v[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }
    for (const k of ['sum', 'does', 'day', 'builds', 'where', 'lang', 'fw', 'db', 'tool', 'cloud', 'con', 'b', 'i', 'a', 'p', 'cert', 'pb', 'pi', 'pa', 'px', 'hire'])
      if (!v[k]) problems.push(id + ': "' + k + '" is missing');
    const level = s => { const [t, c] = (s || '').split('@'); return { topics: list(t), courses: (c || '').trim().split(/\s+/).filter(Boolean) }; };
    const r = {
      id, name, group, isNew: v.new === '1', sum: v.sum, does: v.does, day: list(v.day || ''), builds: list(v.builds || ''), where: v.where,
      langs: sorted((v.lang || '').split(' | ').map(x => {
        const m = x.trim().match(/^(\S+?)([!+~?]) (.+)$/);
        if (!m || !TECH[m[1]]) { problems.push(id + ': language line "' + x + '"'); return null; }
        return { ...TECH[m[1]], pri: MARK[m[2]], why: m[3] };
      }).filter(Boolean)),
      fw: sorted(items(v.fw, id)), db: sorted(items(v.db, id)), tools: sorted(items(v.tool, id)), cloud: sorted(items(v.cloud, id)),
      concepts: list(v.con || ''),
      levels: { b: level(v.b), i: level(v.i), a: level(v.a), p: level(v.p) },
      certs: (v.cert || '').split('|').flatMap(part => {
        const m = part.trim().match(/^(mandatory|useful|optional):\s*(.+)$/);
        if (!m) { problems.push(id + ': certificates "' + part + '"'); return []; }
        return m[2].split(/\s+/).map(c => CERTS[c] ? { ...CERTS[c], need: m[1] } : (problems.push(id + ': unknown certificate ' + c), null)).filter(Boolean);
      }),
      projects: [['Beginner', v.pb], ['Intermediate', v.pi], ['Advanced', v.pa], ['Industry level', v.px]].flatMap(([lv, s]) => list(s || '').map(name => ({ level: lv, name }))),
      hire: list(v.hire || '').map(x => ({ kind: HIRE[x[0]], text: x.slice(2) })),
    };
    if (r.projects.length < 5) problems.push(id + ': only ' + r.projects.length + ' projects');
    if (r.hire.length !== 7) problems.push(id + ': hiring points ' + r.hire.length);
    if (ROLES.some(x => x.id === id)) problems.push('two roles called ' + id);
    ROLES.push(r);
  }
}
/* Related roles: the ones that share the most important technologies and courses. */
const weight = { must: 3, should: 2, good: 1, optional: 0 };
const bag = r => { const m = {}; for (const t of [...r.langs, ...r.fw, ...r.db, ...r.cloud]) m[t.id] = weight[t.pri]; for (const l of Object.values(r.levels)) l.courses.forEach(c => { m['c:' + c] = 2; }); return m; };
const bags = Object.fromEntries(ROLES.map(r => [r.id, bag(r)]));
const cos = (a, b) => { let s = 0, x = 0, y = 0; for (const k in a) { x += a[k] ** 2; if (b[k]) s += a[k] * b[k]; } for (const k in b) y += b[k] ** 2; return s / Math.sqrt(x * y); };
for (const r of ROLES) r.related = ROLES.filter(o => o !== r).map(o => [cos(bags[r.id], bags[o.id]) + (o.group === r.group ? 0.08 : 0), o.id]).sort((a, b) => b[0] - a[0]).slice(0, 4).map(x => x[1]);

const GROUPS = [...new Set(ROLES.map(r => r.group))];
module.exports = { ROLES, GROUPS, TECH, TECH_GROUPS, CERTS, PRI, ORDER, problems };
if (require.main === module) {
  console.log(ROLES.length, 'roles,', ROLES.filter(r => r.isNew).length, 'new;', Object.keys(TECH).length, 'technologies');
  console.log(problems.join('\n') || 'no problems');
  const { COURSES } = require('../data.js'); const have = new Set(COURSES.map(c => c.id));
  const want = {}; for (const r of ROLES) for (const l of Object.values(r.levels)) for (const c of l.courses) want[c] = (want[c] || 0) + 1;
  for (const t of Object.values(TECH)) if (t.course) want[t.course] = want[t.course] || 0;
  console.log('missing courses:', Object.keys(want).filter(c => !have.has(c)).map(c => c + ':' + want[c]).join(' '));
  console.log('have:', [...have].join(' '));
}
