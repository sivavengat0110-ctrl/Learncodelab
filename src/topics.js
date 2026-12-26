// Free lessons for aptitude, reasoning and grammar: one short page for each topic. The texts are in src/topics/*.txt, the worked examples in src/topics/examples.json.
// The questions to practise are NOT here. They live in the database, see src/practice.js.
const fs = require('fs'), path = require('path'), figure = require('../assets/figure.js'), DIR = path.join(__dirname, 'topics'), EX = JSON.parse(fs.readFileSync(path.join(DIR, 'examples.json'), 'utf8'));
const GROUPS = [
  { id: 'aptitude', pre: 'Aptitude: ', kind: 'apt', name: 'Aptitude', h1: 'Aptitude, explained simply', title: 'Aptitude Topics with Simple Lessons and Solved Examples', desc: 'Percentages, ratio, time and work, trains, probability and more: short lessons in easy words, with solved examples for campus tests.', lede: 'Number questions for campus tests. Each topic in a few minutes: the idea, the tricks, and three solved examples.' },
  { id: 'reasoning', pre: 'Reasoning: ', kind: 'reas', name: 'Reasoning', h1: 'Reasoning, step by step', title: 'Reasoning Topics with Simple Lessons and Solved Examples', desc: 'Number series, blood relations, seating, syllogism, mirror images, dice and more: short lessons in easy words, with solved examples.', lede: 'Series, families, seats, puzzles and pictures. See how each kind works, then solve it yourself.' },
  { id: 'grammar', pre: 'English: ', kind: 'eng', name: 'Grammar and communication', h1: 'English that helps you get the job', title: 'English Grammar and Communication for Placement Tests', desc: 'Articles, prepositions, tenses, emails, meetings and interview answers: short lessons in simple English, with solved examples.', lede: 'Correct sentences, good words, clear emails and calm interview answers. Short lessons in simple English.' }];
const cap = (s) => s.replace(/^./, (c) => c.toUpperCase()), slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
GROUPS.forEach((g) => {
  const txt = fs.readFileSync(path.join(DIR, (g.id === 'grammar' ? 'english' : g.id) + '.txt'), 'utf8');
  g.list = txt.split(/^@ /m).slice(1).map((b) => {
    const L = b.trim().split('\n'), t = { name: L[0].trim(), rules: [], own: [] }; t.topic = g.pre + t.name; t.slug = slug(t.name); t.href = `${g.id}/${t.slug}.html`;
    L.slice(1).forEach((l) => { const x = l.slice(2); if (l[0] === '%') t.idea = x; else if (l[0] === '-') t.rules.push(x); else if (l[0] === '!') t.trap = x; else if (l[0] === '=') { const p = x.split(' || '); if (p.length !== 3) throw new Error('topics: ' + l); t.own.push({ q: p[0], a: p[1], w: p[2] }); } else throw new Error('topics: ' + l); });
    t.ex = t.own.concat(EX[t.topic] || []).slice(0, 3); if (!t.idea || !t.trap || t.rules.length < 3 || t.ex.length < 2) throw new Error('topics: not complete: ' + t.topic + ' ' + t.ex.length); return t;
  });
});
const ALL = [].concat(...GROUPS.map((g) => g.list));
module.exports = { order: ALL.map((t) => t.topic), learn: Object.fromEntries(ALL.map((t) => [t.topic, t.href])), GROUPS };
module.exports.pages = function ({ layout, write, esc, ICON, NUDGE, SITE, crumbsLD }) {
  const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  const steps = (w) => w.replace(/([.!?])\s+(?=[^a-z\s])/g, '$1\n').split('\n').reduce((a, s) => { if (a.length && (a[a.length - 1].length < 26 || s.length < 14)) a[a.length - 1] += ' ' + s; else a.push(s); return a; }, []);
  const goal = (g, t) => `../practice/index.html#topic/${g.kind}${t ? '/' + encodeURIComponent(t.topic) : ''}`;
  GROUPS.forEach((g) => {
    write(`${g.id}/index.html`, layout({
      file: `${g.id}/index.html`, depth: 1, title: `${g.title} | ${SITE.name}`, desc: g.desc, styles: ['practice.css'], ld: [crumbsLD([['Home', ''], [g.name, `${g.id}/index.html`]])], scripts: ['app.js'],
      body: `<div class="wrap tp"><nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <span>${g.name}</span></nav>
  <div class="page-head"><h1>${g.h1}</h1><p class="lede">${g.lede}</p></div>
  <div class="iv-grid">${g.list.map((t, i) => `<a class="iv-tile" style="--n:${Math.min(i, 12)}" href="${t.slug}.html"><b>${esc(cap(t.name))}</b><span>${md(t.idea.split(/(?<=[.?!]) /)[0])}</span></a>`).join('')}</div>
  <p class="tp-more">Other subjects: ${GROUPS.filter((x) => x !== g).map((x) => `<a href="../${x.id}/index.html">${x.name}</a>`).join(', ')}. Ready to practise? <a href="../practice/index.html">Go to the interview questions</a>.</p></div>`
    }));
    g.list.forEach((t, i) => {
      const p = g.list[i - 1], n = g.list[i + 1], N = cap(t.name);
      write(t.href, layout({
        file: t.href, depth: 1, title: `${N}: Simple Lesson and Solved Examples | ${SITE.name}`, desc: `${N} in easy words: ${t.rules.length} rules to remember, the usual mistake, and ${t.ex.length} solved examples, step by step. Free.`, styles: ['practice.css'], ld: [crumbsLD([['Home', ''], [g.name, `${g.id}/index.html`], [N, t.href]])], scripts: ['ideas.js', 'topic.js', 'app.js'],
        body: `<div class="wrap tp"><nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <a href="index.html">${g.name}</a> / <span>${esc(N)}</span></nav>
  <article class="tp-one"><h1>${esc(N)}</h1><p class="lede">${md(t.idea)}</p>
  <section class="tp-film" id="tp-film" data-topic="${esc(t.topic)}" aria-label="The idea as a small film" hidden></section>
  <h2>Remember this</h2><ul class="tp-rules">${t.rules.map((r, k) => `<li style="--i:${k}">${ICON.check.replace(' aria-label="Completed"', ' aria-hidden="true"')}<span>${md(r)}</span></li>`).join('')}</ul>
  <p class="tp-trap"><b>Watch out</b><span>${md(t.trap)}</span></p>
  <h2>Solved examples</h2>${t.ex.map((x, k) => `<section class="tp-ex" aria-label="Example ${k + 1}"><h3>Example ${k + 1}</h3><p class="tp-q">${md(x.q)}</p>${x.fig ? `<figure class="pk-fig">${figure(x.fig, 'Picture for this example')}</figure>` : ''}<ol class="tp-steps">${steps(x.w).map((s) => `<li>${md(s)}</li>`).join('')}</ol><p class="tp-a"><span>Answer</span> ${typeof x.a === 'object' ? figure(x.a, 'The answer') : `<b>${md(String(x.a))}</b>`}</p></section>`).join('')}
  <div class="tp-go"><div><h2>Now you</h2><p>Practise ${esc(t.name)} from easy to hard, with an answer for every question.</p></div><a class="btn primary" href="${goal(g, t)}">Practise this topic ${NUDGE()}</a></div>
  <nav class="tp-nav" aria-label="Other topics">${p ? `<a href="${p.slug}.html"><small>Before</small><b>${esc(cap(p.name))}</b></a>` : '<span></span>'}${n ? `<a class="nx" href="${n.slug}.html"><small>Next</small><b>${esc(cap(n.name))}</b></a>` : ''}</nav></article></div>`
      }));
    });
  });
};
