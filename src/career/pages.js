'use strict';
/* Career pages: 92 role profiles, comparisons, guides and study plans. build.js calls this with its helpers. */
const { ROLES, GROUPS, TECH, TECH_GROUPS, PRI } = require('./index');
const { COMPARE, COMMON, AIMAP, LAYERS, JOURNEY, JOB, RESOURCES, PLACES, PLANS } = require('./guides');

const { svg, GROUP } = require('../icons');
const ico = (g) => `<span class="ico">${svg(GROUP[g][0])}</span>`;

module.exports = function (h) {
  const { layout, write, esc, ICON, NUDGE, byId, SITE, crumbsLD, provider, TODAY, COURSES } = h;
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const role = (id) => ROLES.find((r) => r.id === id);
  const join = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const an = (s) => (/^(AI|AR|Ang|And|App|API|AWS|Azu|Ana|Eth|Emb|Edg|iOS|Int|IoT|LLM|MLO|NLP|RPA|SRE|Unr)/.test(s) ? 'an ' : 'a ') + s;
  const LEVELS = [['b', 'Beginner', 'You know the basics and can finish small tasks.'], ['i', 'Intermediate', 'You can build a normal project on your own.'], ['a', 'Advanced', 'You handle the hard parts that others avoid.'], ['p', 'Professional', 'You can be trusted with a real system and a team.']];
  const STACK = [['langs', 'Languages', 'languages'], ['fw', 'Frameworks and libraries', 'frameworks'], ['db', 'Databases', 'databases'], ['tools', 'Tools', 'tools'], ['cloud', 'Cloud and deployment', 'cloud']];
  const coursesOf = (r) => [...new Set(Object.values(r.levels).flatMap((l) => l.courses))];
  const meter = (p) => `<span class="pri ${p}"><i aria-hidden="true"></i>${PRI[p]}</span>`;
  const courseCard = (c, root, note) => `<li><a href="${root}${c.id}/index.html" data-c="${c.id}" data-total="${c.lessons.length}"><b>${esc(c.name)}</b><small>${esc(note || c.tagline)}</small><em>${c.lessons.length} lessons</em></a></li>`;
  const tick = (key, text, cls) => `<label class="tick-row${cls ? ' ' + cls : ''}"><input type="checkbox" data-mark="${esc(key)}"><span class="box" aria-hidden="true"></span><span>${text}</span></label>`;
  const out = (u) => `href="${esc(u)}" target="_blank" rel="noopener"`;
  const faqBlock = (faq) => `<div class="faq">${faq.map((f) => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</div>`;
  const faqLD = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) });
  const page = (file, depth, title, desc, body, ld, scripts) => write(file, layout({ file, depth, title: `${title} | ${SITE.name}`, desc, body, ld, scripts: ['app.js', 'career.js'].concat(scripts || []), styles: ['career.css'] }));
  const cmpFor = (r) => { const names = new Set([...r.langs, ...r.fw, ...r.db, ...r.cloud].map((t) => t.id)); return COMPARE.map((c) => [c.items.filter((i) => i.tech && names.has(i.tech.id)).length, c]).filter((x) => x[0] > 1).sort((a, b) => b[0] - a[0]).slice(0, 3).map((x) => x[1]); };

  /* ---------- one role ---------- */
  function rolePage(r) {
    const root = '../', cs = coursesOf(r).map(byId), lessons = cs.reduce((n, c) => n + c.lessons.length, 0);
    const all = STACK.flatMap(([k]) => r[k]), must = all.filter((t) => t.pri === 'must');
    const first = byId(r.levels.b.courses[0]);
    const mustLang = r.langs.filter((t) => t.pri === 'must').map((t) => t.name);
    // the first language is the one the path begins with
    const inPath = (p) => r.levels.b.courses.map((id) => r.langs.find((t) => t.course === id && t.pri === p)).find(Boolean);
    const firstC = r.langs.find((t) => t.course === r.levels.b.courses[0] && (t.pri === 'must' || t.pri === 'should'));
    const start = firstC || inPath('must') || r.langs.find((t) => t.pri === 'must') || inPath('should') || r.langs[0], others = mustLang.filter((n) => n !== start.name);
    const useful = r.certs.filter((c) => c.need === 'useful');
    const faq = [
      [`What does ${an(r.name)} do?`, r.does],
      [`Which language should I learn first to become ${an(r.name)}?`, `Start with ${start.name}. ${start.why}.${others.length ? ` After that ${others.length > 1 ? 'come' : 'comes'} ${join(others)}.` : ''}`],
      [`What are the must-have skills for ${an(r.name)}?`, `${join(must.map((t) => t.name))}. Everything else on this page can wait until a project or a job needs it.`],
      [`Do I need a certificate to become ${an(r.name)}?`, `No. No certificate is needed by law for this job, and most companies look at your projects first.${useful.length ? ' If you want one, ' + join(useful.map((c) => c.name)) + (useful.length > 1 ? ' are' : ' is') + ' the most useful here.' : ''}`]
    ];
    const row = (t, why) => `<li class="tech" data-p="${t.pri}">
      ${tick('@skill/' + t.id, `<b>${esc(t.name)}</b>`)}
      <p>${esc(why || t.what)}</p>${meter(t.pri)}
      <span class="tl">${t.course ? `<a href="${root}${t.course}/index.html">Free course</a>` : ''}<a ${out(t.url)}>Official site<span class="vh"> of ${esc(t.name)}</span></a></span></li>`;
    const body = `
<div class="wrap role-page" data-role="${r.id}" data-name="${esc(r.name)}">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="${root}index.html">Home</a> / <a href="index.html">Careers</a> / <span>${esc(r.name)}</span></nav>
  <header class="role-hero">
    <div>
      <p class="role-g">${ico(r.group)}${esc(r.group)}</p>
      <h1>${esc(r.name)}</h1>
      <p class="lede">${esc(r.sum)}</p>
      <div class="cta"><a class="btn primary" href="${root}${first.id}/index.html" data-next-course>Start with ${esc(first.name)} ${NUDGE()}</a><button class="btn" type="button" data-goal aria-pressed="false">Make this my goal</button></div>
      <dl class="facts"><div><dt>Must-have skills</dt><dd>${must.length}</dd></div><div><dt>Free courses here</dt><dd>${cs.length}</dd></div><div><dt>Lessons</dt><dd>${lessons}</dd></div><div><dt>Projects to build</dt><dd>${r.projects.length}</dd></div></dl>
    </div>
    <section class="stack" aria-labelledby="stack-h">
      <div class="stack-top"><h2 id="stack-h">What you must know</h2><p><b data-ready>0%</b> ready</p></div>
      <ol>${STACK.slice().reverse().map(([k, n, a], i) => { const m = r[k].filter((t) => t.pri === 'must'), show = m.length ? m : r[k].slice(0, 2); return `<li style="--i:${4 - i}" data-layer="${a}"><a href="#${a}"><span><b>${n}</b><small>${esc(show.slice(0, 4).map((t) => t.name).join(', '))}${show.length > 4 ? ' +' + (show.length - 4) : ''}</small></span><em data-count>0/${r[k].filter((t) => t.pri === 'must' || t.pri === 'should').length || r[k].length}</em><i aria-hidden="true"><u></u></i></a></li>`; }).join('')}</ol>
      <p class="stack-hint">Tick what you know further down. The layers fill up, and other jobs remember it too.</p>
    </section>
  </header>
  <nav class="role-nav" aria-label="On this page"><a href="#overview">Overview</a><a href="#skills">Skills</a><a href="#concepts">Concepts</a><a href="#path">Learning path</a><a href="#certificates">Certificates</a><a href="#hiring">Getting hired</a></nav>

  <section class="r-sec" id="overview"><h2>What ${an(esc(r.name))} does</h2>
    <p class="big">${esc(r.does)}</p>
    <div class="ov"><div><h3>A normal day</h3><ol class="day">${r.day.map((d) => `<li>${esc(d)}</li>`).join('')}</ol></div>
    <div><h3>What you build</h3><ul>${r.builds.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></div>
    <div><h3>Where you work</h3><p>${esc(r.where)}</p></div></div>
  </section>

  <section class="r-sec" id="skills"><h2>What you must study</h2>
    <p class="sub">Begin with the must-have skills. The rest makes you better, but nobody expects all of it on day one.</p>
    <div class="filters" role="group" aria-label="Show skills"><button type="button" data-pf="all" aria-pressed="true">All ${all.length}</button>${['must', 'should', 'good', 'optional'].filter((p) => all.some((t) => t.pri === p)).map((p) => `<button type="button" data-pf="${p}" aria-pressed="false">${PRI[p]} ${all.filter((t) => t.pri === p).length}</button>`).join('')}</div>
    ${STACK.map(([k, n, a]) => `<div class="tech-group" id="${a}"><h3>${n}</h3><ul>${r[k].map((t) => row(t, t.why)).join('')}</ul></div>`).join('')}
  </section>

  <section class="r-sec" id="concepts"><h2>Ideas you should be able to explain</h2>
    <p class="sub">Say each one aloud in two sentences. If that works, tick it.</p>
    <div class="concepts">${r.concepts.map((c, i) => tick(`@con/${r.id}/${i}`, esc(c), 'pill')).join('')}</div>
  </section>

  <section class="r-sec" id="path"><h2>Your learning path</h2>
    <p class="sub">Four levels, in order. Learn, then build something with it.</p>
    <div class="road-bar"><div class="progress"><i></i></div><span>0 of ${lessons} lessons done</span></div>
    <ol class="road">${LEVELS.map(([k, n, t], i) => `<li><div class="stage-info"><h3>${i + 1}. ${n}</h3><p>${t}</p><ul class="topics">${r.levels[k].topics.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div><ul>${r.levels[k].courses.map((c) => courseCard(byId(c), root)).join('')}</ul>
      <div class="build"><h4>Build</h4>${r.projects.map((p, j) => [p, j]).filter(([p]) => p.level === ['Beginner', 'Intermediate', 'Advanced', 'Industry level'][i]).map(([p, j]) => tick(`@project/${r.id}/${j}`, esc(p.name))).join('')}</div></div></li>`).join('')}</ol>
  </section>

  <section class="r-sec" id="certificates"><h2>Certificates</h2>
    <p class="sub">None of them is mandatory for this job. They help most when you have no work experience yet. Names and exams change, so check the official page before you book.</p>
    <ul class="certs">${r.certs.map((c) => `<li><a ${out(c.url)}><b>${esc(c.name)}</b><small>${esc(c.by)}</small></a><span class="need ${c.need}">${c.need === 'mandatory' ? 'Required' : c.need === 'useful' ? 'Useful' : 'Optional'}</span></li>`).join('')}</ul>
  </section>

  <section class="r-sec" id="hiring"><h2>What companies look for</h2>
    <p class="sub">Tick a line when you can show it with a project or a story.</p>
    <div class="hire">${r.hire.map((x, i) => tick(`@hire/${r.id}/${i}`, `<b>${esc(x.kind)}</b> ${esc(x.text)}`)).join('')}</div>
    <p><a class="btn" href="${root}guides/job-checklist.html">Open the full job checklist ${NUDGE()}</a></p>
  </section>

  <section class="r-sec"><h2>Questions people ask</h2>${faqBlock(faq)}<div class="ad-slot" data-slot="role"></div></section>

  <section class="r-sec"><h2>Close to this job</h2>
    <ul class="role-cards">${r.related.map((id) => roleCard(role(id), '')).join('')}</ul>
    ${cmpFor(r).length ? `<p class="also">Compare: ${cmpFor(r).map((c) => `<a href="${root}compare/${c.id}.html">${esc(c.short)}</a>`).join(' ')}</p>` : ''}
  </section>
  <script id="role-data" type="application/json">${h.jsonScript({ id: r.id, name: r.name, courses: cs.map((c) => [c.id, c.name, c.lessons.length]) })}</script>
</div>`;
    const ld = [
      { '@context': 'https://schema.org', '@type': 'Occupation', name: r.name, description: r.does, skills: must.map((t) => t.name).join(', '), responsibilities: r.day.join('. ') },
      { '@context': 'https://schema.org', '@type': 'ItemList', name: `${r.name} learning path`, itemListElement: cs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: `${SITE.url}/${c.id}/index.html` })) },
      faqLD(faq), crumbsLD([['Home', ''], ['Careers', 'careers/index.html'], [r.name, `careers/${r.id}.html`]])
    ];
    page(`careers/${r.id}.html`, 1, `${r.name} Roadmap: Skills, Tools and Projects, in Order`, `How to become ${an(r.name)}: the languages, frameworks, databases and tools you must learn, a four-level path with free courses, ${r.projects.length} projects and a hiring checklist.`, body, ld);
  }
  const roleCard = (r, base) => `<li data-group="${esc(r.group)}" data-find="${esc((r.name + ' ' + r.group + ' ' + r.langs.concat(r.fw, r.cloud).filter((t) => t.pri === 'must').map((t) => t.name).join(' ')).toLowerCase())}"><a href="${base}${r.id}.html" data-rid="${r.id}">${ico(r.group)}<b>${esc(r.name)}</b><small>${esc(r.sum)}</small><span class="rc-foot"><span>${esc(r.langs.filter((t) => t.pri === 'must').slice(0, 3).map((t) => t.name).join(', ') || r.langs[0].name)}</span><em data-pct hidden></em></span></a></li>`;

  /* ---------- all roles ---------- */
  // What each group likes: v = visual, s = systems, d = data, g = guard and test, m = maths, t = things and devices, p = people, q = quick start
  const LIKE = { 'Programming languages': 'ss', 'Web development': 'vvsq', 'AI and machine learning': 'ddms', Data: 'dddmpq', 'Cloud and operations': 'sssg', Security: 'gggs', Networks: 'ssgt', Databases: 'sdd', Testing: 'gggpq', Mobile: 'vvvst', Games: 'vvvmt', Blockchain: 'ssgm', Devices: 'ttts', Architecture: 'ssppp', 'APIs and integration': 'ssp', 'Business platforms': 'ppsq', 'Design and experience': 'vvvvpq', Support: 'pppqs', 'New and growing': 's' };
  const OWN = { 'frontend-developer': 'vvvq', 'backend-developer': 'sssd', 'full-stack-developer': 'vvsss', 'ui-developer': 'vvvvq', 'ux-engineer': 'vvvpp', 'ai-product-engineer': 'vvdpp', 'forward-deployed-engineer': 'ddppps', 'developer-advocate': 'ppppv', 'robotics-engineer': 'tttmm', 'edge-ai-engineer': 'tttdd', 'xr-developer': 'vvvtt', 'quantum-developer': 'mmmm', 'finops-engineer': 'ddspp', 'data-governance-engineer': 'ddgpp', 'analytics-engineer': 'dddsp', 'cloud-security-engineer': 'gggss', 'ai-red-teamer': 'gggdd', 'computer-vision-engineer': 'ddmmvt', 'data-analyst': 'dddppqq', 'game-developer': 'vvvvmm', 'c-developer': 'ssst', 'cpp-developer': 'sssmt', 'php-developer': 'ssvq', 'javascript-developer': 'vvsq', 'network-engineer': 'sssgt', 'ai-engineer': 'dddsv', 'machine-learning-engineer': 'dddmms', 'deep-learning-engineer': 'ddmmmm', 'data-scientist': 'dddmmp', 'rpa-developer': 'ppsqq', 'technical-support-engineer': 'ppppqq', 'accessibility-specialist': 'vvvggp', 'qa-engineer': 'gggppqq', 'solutions-architect': 'sspppp' };
  const QUIZ = [
    ['What sounds most fun?', [['Making something people see and touch', 'vv'], ['Building the machine behind the scenes', 'ss'], ['Finding answers in data', 'dd'], ['Finding the mistake nobody else saw', 'gg']]],
    ['How do you feel about maths?', [['I like it a lot', 'mm'], ['It is fine when I need it', 'd'], ['As little as possible, please', 'vpq']]],
    ['What would make you proud?', [['A friend uses my app', 'vv'], ['A system that never stops', 'ss'], ['A smart assistant that really helps', 'dd'], ['A device that does what I say', 'tt']]],
    ['Who would you like to work with?', [['Customers and other teams, often', 'pp'], ['A small team', 'sv'], ['Mostly alone, deep in a problem', 'md']]],
    ['When would you like to apply for a first job?', [['As soon as I can', 'qq'], ['In a year is fine', 's'], ['I have time and want to go deep', 'm']]],
    ['Pick a Sunday project.', [['Redesign an ugly app', 'vv'], ['Break into my own practice computer', 'gg'], ['Teach a computer to sort my photos', 'dd'], ['Build a plant watering robot', 'tt'], ['Help my uncle with his shop software', 'pp']]]
  ];
  function careersIndex() {
    const faq = [
      ['Which tech job is easiest to start with?', 'Web development, testing, data analysis and technical support have the shortest way to a first job. They need fewer things at the start, and you can show your work early.'],
      ['Which tech job has the best future?', 'Nobody can promise that. Skills that carry over to many jobs are the safest: one programming language, SQL, Git, testing, cloud basics and knowing how to use AI well.'],
      ['Do I need a degree?', 'For most of these jobs, no. Some companies ask for one, and research-heavy jobs in AI, robotics or quantum computing often do. For the rest, projects you can show count more.'],
      ['How do I choose?', 'Answer the six short questions on this page, open the two best matches and read "A normal day". If that day sounds good, try the first course for one week.']
    ];
    const body = `
<div class="wrap careers">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <span>Careers</span></nav>
  <div class="careers-top"><div class="page-head"><h1>Pick a job. See exactly what to study.</h1>
  <p class="lede">${ROLES.length + 1} tech jobs, each with its languages, tools, projects and a path of free courses in the right order.</p></div>
  <section class="finder" aria-labelledby="finder-h"><div><h2 id="finder-h">Not sure which job?</h2><p>Answer six short questions about what you like. You get the four jobs that fit you best, and what to study for each.</p><button class="btn primary" type="button" id="quiz-start">Find my job ${NUDGE()}</button></div><div id="quiz-box" hidden></div></section></div>
  <a class="se-door" href="software-engineer.html"><span class="se-stack" aria-hidden="true">${['Python', 'Java', 'JavaScript', 'C#', 'Go'].map((x, i) => `<i style="--i:${i}">${x}</i>`).join('')}</span><span><b>Software Engineer: build your own path</b><small>Choose your language, database and frontend tool. Tick what you already know. The path changes at once.</small></span><em>Build my path ${NUDGE()}</em></a>
  <section id="match" class="match" hidden><h2>Closest to what you know</h2><p class="sub">Based on the skills you ticked.</p><ul class="role-cards"></ul></section>
  <div class="role-find"><label class="field">${ICON.search}<input type="search" id="role-q" placeholder="Search a job or a skill, such as Python" aria-label="Search a job or a skill" autocomplete="off"></label>
  <div class="filters" role="group" aria-label="Filter jobs"><button type="button" data-rg="all" aria-pressed="true">All ${ROLES.length}</button>${GROUPS.map((g) => `<button type="button" data-rg="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join('')}</div></div>
  <p class="none" id="role-none" hidden>No job found. Try one word, such as "cloud" or "Java".</p>
  ${GROUPS.map((g) => `<section class="role-group" id="${slug(g)}" data-g="${esc(g)}"><h2>${ico(g)}${esc(g)}</h2><ul class="role-cards">${ROLES.filter((r) => r.group === g).map((r) => roleCard(r, '')).join('')}</ul></section>`).join('')}
  <div class="ad-slot" data-slot="careers"></div>
  <section class="r-sec"><h2>Questions people ask</h2>${faqBlock(faq)}</section>
  <script id="career-data" type="application/json">${h.jsonScript({ quiz: QUIZ, roles: ROLES.map((r) => ({ id: r.id, n: r.name, s: r.sum, g: r.group, k: OWN[r.id] || LIKE[r.group], t: STACK.flatMap(([k]) => r[k]).filter((t) => t.pri === 'must' || t.pri === 'should').map((t) => (t.pri === 'must' ? '!' : '+') + t.id) })) })}</script>
</div>`;
    page('careers/index.html', 1, `${ROLES.length + 1} Tech Careers: What to Study for Each Job`, `Choose a tech job and see exactly what to study: ${ROLES.length + 1} roles from Frontend and AI Engineer to Cloud, Security and Games, with skills, projects and free courses.`, body, [
      { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Tech careers', itemListElement: ROLES.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.name, url: `${SITE.url}/careers/${r.id}.html` })) },
      faqLD(faq), crumbsLD([['Home', ''], ['Careers', 'careers/index.html']])]);
  }

  /* ---------- comparisons ---------- */
  const dots = (n) => `<span class="dots" role="img" aria-label="${n} of 5"><i${n > 0 ? ' class="on"' : ''}></i><i${n > 1 ? ' class="on"' : ''}></i><i${n > 2 ? ' class="on"' : ''}></i><i${n > 3 ? ' class="on"' : ''}></i><i${n > 4 ? ' class="on"' : ''}></i></span> ${['', 'Easy', 'Quite easy', 'Medium', 'Hard', 'Very hard'][n]}`;
  function compare() {
    COMPARE.forEach((c) => {
      const li = (a, k) => `<ul class="${k}">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
      const rows = [['What it is for', (i) => esc(i.what)], ['Good', (i) => li(i.pros, 'pro')], ['Not so good', (i) => li(i.cons, 'con')], ['Best for', (i) => li(i.best, 'plain')], ['How hard to learn', (i) => dots(i.level)], ['How widely used', (i) => esc(i.used)], ['Start here', (i) => i.tech ? `${i.tech.course ? `<a href="../${i.tech.course}/index.html">Free course</a><br>` : ''}<a ${out(i.tech.url)}>Official site</a>` : (() => { const r = ROLES.find((x) => x.name === i.name) || role({ 'Software engineering': 'software-architect', 'AI engineering': 'ai-engineer', 'Machine Learning Engineer': 'machine-learning-engineer', 'Manual testing': 'qa-engineer', 'Automation testing': 'qa-automation-engineer', 'Performance testing': 'performance-testing-engineer', DevOps: 'devops-engineer', SRE: 'sre', 'Platform engineering': 'platform-engineer' }[i.name]); return r ? `<a href="../careers/${r.id}.html">Career page</a>` : ''; })()]];
      const faq = [[c.question, c.items.map((i) => `${i.name}: ${i.pick}`).join(' ')]].concat(c.items.slice(0, 3).map((i) => [`What is ${i.name} good for?`, `${i.what}. Best for: ${join(i.best.map((x) => x.toLowerCase()))}. ${i.pick}`]));
      const body = `
<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <a href="index.html">Comparisons</a> / <span>${esc(c.short)}</span></nav>
  <div class="page-head"><h1>${esc(c.title)}</h1><p class="lede">${esc(c.question)} Find the sentence that sounds like you.</p></div>
  <div class="picks" role="group" aria-label="${esc(c.question)}">${c.items.map((i, n) => `<button type="button" aria-pressed="false" data-pick="${n}"><span>${esc(i.pick)}</span><b>${esc(i.name)}</b></button>`).join('')}</div>
  <div class="cmp-tools" role="group" aria-label="Show columns"><span>Show</span>${c.items.map((i, n) => `<label><input type="checkbox" checked data-col="${n}"> ${esc(i.name)}</label>`).join('')}</div>
  <div class="cmp-wrap" tabindex="0" role="region" aria-label="Comparison table"><table class="cmp"><thead><tr><td></td>${c.items.map((i, n) => `<th scope="col" data-n="${n}">${esc(i.name)}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(([n, f]) => `<tr><th scope="row">${n}</th>${c.items.map((i, k) => `<td data-n="${k}">${f(i)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <div class="ad-slot" data-slot="compare"></div>
  <section class="r-sec"><h2>More comparisons</h2><div class="related">${COMPARE.filter((x) => x !== c).map((x) => `<a class="btn small" href="${x.id}.html">${esc(x.short)}</a>`).join('')}</div></section>
</div>`;
      page(`compare/${c.id}.html`, 1, c.title, `${c.question} A clear table: what each is for, advantages, disadvantages, difficulty and best use, with one-line advice.`, body, [faqLD(faq), crumbsLD([['Home', ''], ['Comparisons', 'compare/index.html'], [c.short, `compare/${c.id}.html`]])]);
    });
    page('compare/index.html', 1, 'Compare Languages, Frameworks, Databases and Clouds', 'Ten honest comparisons for learners: programming languages, front-end and back-end frameworks, databases, clouds, AI libraries and job types.', `
<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <span>Comparisons</span></nav>
  <div class="page-head"><h1>Which one should I choose?</h1><p class="lede">Ten comparisons. Each one ends with a clear answer for your case.</p></div>
  <ul class="role-cards">${COMPARE.map((c) => `<li><a href="${c.id}.html"><b>${esc(c.short)}</b><small>${esc(c.question)}</small><span class="rc-foot"><span>${esc(c.items.map((i) => i.name).join(', '))}</span></span></a></li>`).join('')}</ul>
</div>`, [crumbsLD([['Home', ''], ['Comparisons', 'compare/index.html']])]);
  }

  /* ---------- guides ---------- */
  function guides() {
    const crumb = (n) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <a href="index.html">Guides</a> / <span>${esc(n)}</span></nav>`;
    const ld = (n, f) => crumbsLD([['Home', ''], ['Guides', 'guides/index.html'], [n, `guides/${f}.html`]]);
    // skills every developer needs
    page('guides/common-skills.html', 1, 'Skills Every Developer Needs, in Order', `${COMMON.length} skills that every software job shares, from Git and SQL to testing and system design: why each one matters and in which order to learn them.`, `
<div class="wrap">${crumb('Skills every developer needs')}
  <div class="page-head"><h1>Skills every developer needs</h1><p class="lede">Whatever job you choose, these ${COMMON.length} come back. They are in the order that makes sense, so start at the top.</p></div>
  <div class="bar-line" data-bar="@common/"><div class="progress"><i></i></div><span>0 of ${COMMON.length}</span></div>
  <ol class="skill-list">${COMMON.map((s) => `<li>${tick('@common/' + s.n, `<b>${s.n}. ${esc(s.name)}</b><small>${esc(s.why)}</small>`)}${meter(s.pri)}<span class="tl">${s.courses.map((c) => `<a href="../${c.id}/index.html">${esc(c.short)}</a>`).join('')}</span></li>`).join('')}</ol>
  <div class="ad-slot" data-slot="guide"></div></div>`, [ld('Skills every developer needs', 'common-skills'), { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Skills every developer needs', itemListElement: COMMON.map((s) => ({ '@type': 'ListItem', position: s.n, name: s.name })) }]);

    // AI map
    const stages = ['Foundation', 'Data and models', 'Language models', 'Your own data', 'Tools, agents and safety', 'In real use'];
    page('guides/ai-map.html', 1, 'AI and Generative AI Map: What to Learn First', 'An interactive map of AI skills: what to learn first, what depends on what, and which topics you need for real AI apps with RAG, agents, MCP, evaluation and MLOps.', `
<div class="wrap">${crumb('AI map')}
  <div class="page-head"><h1>AI map: what depends on what</h1><p class="lede">Tap a topic. You see what you need before it and what it opens up afterwards.</p></div>
  <div class="aimap" id="aimap">${stages.map((s, i) => `<section><h2>${i + 1}. ${s}</h2>${AIMAP.filter((x) => x.stage === i + 1).map((x) => `<button type="button" data-id="${x.id}" data-needs="${x.needs.join(' ')}" aria-pressed="false"><b>${esc(x.name)}</b><small>${PRI[x.pri]}</small></button>`).join('')}</section>`).join('')}</div>
  <div class="ai-info" id="ai-info" aria-live="polite"><p>Choose a topic above.</p></div>
  <section class="r-sec"><h2>What a real AI app needs</h2><p class="sub">A demo works once. A product works every day. This is the difference.</p>
  <div class="hire">${['A clear job: one task, for one group of people', 'Your own data, cut and searched well (RAG)', 'Answers with sources, and an honest "I do not know"', 'A test set of at least 50 real questions, run on every change', 'Guards against prompt injection and private data in answers', 'Tools with small rights, and a person for risky steps', 'Limits for cost, time and number of steps', 'Logs and traces of every call, without private data', 'A second model or a normal search when the main model fails', 'A button for feedback, and somebody who reads it'].map((x, i) => tick('@aiapp/' + i, esc(x))).join('')}</div></section>
  <p><a class="btn primary" href="../ai-engineer.html">Open the AI Engineer roadmap ${NUDGE()}</a></p>
  <script id="ai-data" type="application/json">${h.jsonScript(Object.fromEntries(AIMAP.map((x) => [x.id, { n: x.name, a: x.after, c: x.course.id, cn: x.course.name, l: x.course.lessons.length, w: x.needs, p: PRI[x.pri] }])))}</script></div>`, [ld('AI map', 'ai-map')]);

    // full stack map
    page('guides/full-stack-map.html', 1, 'Full Stack Map: How the Parts of a Web App Connect', 'See how front end, back end, database, DNS, HTTPS, Docker and the cloud work together, with an animated journey of one click and the technologies of each layer.', `
<div class="wrap">${crumb('Full stack map')}
  <div class="page-head"><h1>How a web app fits together</h1><p class="lede">Follow one click on "Buy" through the whole system.</p></div>
  <section class="journey" id="journey" aria-label="The journey of one click"><ol>${JOURNEY.map((j, i) => `<li${i ? '' : ' class="on"'}><button type="button" data-j="${i}"><i>${i + 1}</i><span>${esc(j.title)}</span></button></li>`).join('')}</ol>
  <div class="j-box"><p id="j-text" aria-live="polite"><b>${esc(JOURNEY[0].title)}.</b> ${esc(JOURNEY[0].text)}</p><div class="j-bar"><button class="btn small" type="button" data-j-prev>Back</button><button class="btn small primary" type="button" data-j-next>Next step</button></div></div>
  <script id="j-data" type="application/json">${h.jsonScript(JOURNEY)}</script></section>
  <section class="r-sec"><h2>The technologies of each layer</h2><p class="sub">The first line is enough to build a complete product. The second line comes later.</p>
  <ol class="layers">${LAYERS.map((l) => `<li><div><h3>${esc(l.name)}</h3><p>${esc(l.what)}</p></div><div><p class="lt"><span>Learn first</span>${l.must.map((t) => `<a href="${t.course ? '../' + t.course + '/index.html' : esc(t.url)}"${t.course ? '' : ' target="_blank" rel="noopener"'} title="${esc(t.what)}">${esc(t.name)}</a>`).join('')}</p><p class="lt later"><span>Later</span>${l.next.map((t) => `<a href="${t.course ? '../' + t.course + '/index.html' : esc(t.url)}"${t.course ? '' : ' target="_blank" rel="noopener"'} title="${esc(t.what)}">${esc(t.name)}</a>`).join('')}</p></div></li>`).join('')}</ol></section>
  <section class="r-sec"><h2>Words you will meet</h2>${faqBlock([['What is DNS?', 'The phone book of the internet. It turns a name such as learncodelab.in into an address that computers can use.'], ['What is an SSL or TLS certificate?', 'Proof that a server really belongs to the name in the address bar. It also makes the encryption of HTTPS possible. Most hosts give you one for free.'], ['What does a web server such as Nginx do?', 'It takes every request first. It sends files quickly, passes the rest to your program and handles HTTPS.'], ['What is CI/CD?', 'A pipeline that tests every change by itself and releases it when all tests are green.']])}</section>
  <p><a class="btn primary" href="../careers/full-stack-developer.html">See the Full Stack Developer path ${NUDGE()}</a></p></div>`, [ld('Full stack map', 'full-stack-map')]);

    // resources
    page('guides/resources.html', 1, 'Free Learning Resources for Every Technology', `Official documentation for ${Object.keys(TECH).length} technologies, plus free courses, videos, code and practice sites for the ${RESOURCES.length} most important ones.`, `
<div class="wrap">${crumb('Resources')}
  <div class="page-head"><h1>Good places to learn more</h1><p class="lede">Official pages first, then the free courses that other people like. We earn nothing from these links.</p></div>
  <section class="r-sec first"><h2>The most important technologies</h2>
  <div class="cmp-wrap" tabindex="0" role="region" aria-label="Resources table"><table class="cmp res"><thead><tr><th scope="col">Technology</th><th scope="col">Our course</th><th scope="col">Official pages</th><th scope="col">Free course</th><th scope="col">Videos</th><th scope="col">Code</th><th scope="col">Practice</th></tr></thead><tbody>
  ${RESOURCES.map((r) => `<tr><th scope="row">${esc(r.tech.name)}</th><td>${r.tech.course ? `<a href="../${r.tech.course}/index.html">Open</a>` : ''}</td><td><a ${out(r.tech.url)}>Docs</a></td>${[r.course, r.video, r.code, r.practice].map((x) => `<td><a ${out(x.url)}>${esc(x.name)}</a></td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="sub">The video column opens a YouTube search, so it always shows current videos.</p></section>
  <section class="r-sec"><h2>Interviews, practice and open source</h2><ul class="places">${PLACES.map((p) => `<li><a ${out(p.url)}><b>${esc(p.name)}</b><small>${esc(p.why)}</small></a><span>${esc(p.group)}</span></li>`).join('')}</ul></section>
  <section class="r-sec" id="all"><h2>All ${Object.keys(TECH).length} technologies</h2><p class="sub">What each one is for, in one line.</p>
  <label class="field">${ICON.search}<input type="search" id="tech-q" placeholder="Search, such as Kubernetes" aria-label="Search technologies" autocomplete="off"></label><p class="none" id="tech-none" hidden>Nothing found.</p>
  ${TECH_GROUPS.map((g) => `<div class="tech-group dir"><h3>${esc(g.name)}</h3><ul>${g.ids.map((id) => TECH[id]).map((t) => `<li data-find="${esc((t.name + ' ' + t.what).toLowerCase())}"><b>${esc(t.name)}</b><p>${esc(t.what)}</p><span class="tl">${t.course ? `<a href="../${t.course}/index.html">Free course</a>` : ''}<a ${out(t.url)}>Official site<span class="vh"> of ${esc(t.name)}</span></a></span></li>`).join('')}</ul></div>`).join('')}</section></div>`, [ld('Resources', 'resources')]);

    // job checklist
    const total = JOB.reduce((n, j) => n + j.items.length, 0);
    page('guides/job-checklist.html', 1, 'Job Readiness Checklist for Developers', `${total} points to check before you apply for a tech job: skills, projects, profile, CV, interview and applications. Your ticks are saved.`, `
<div class="wrap">${crumb('Job checklist')}
  <div class="page-head"><h1>Are you ready to apply?</h1><p class="lede">${total} points. You do not need all of them. From about 70 percent on, start to apply and learn the rest on the way.</p></div>
  <div class="bar-line sticky" data-bar="@job/"><div class="progress"><i></i></div><span>0 of ${total}</span></div>
  ${JOB.map((j, a) => `<section class="job-sec"><h2>${esc(j.title)}</h2><div class="hire">${j.items.map((x, i) => tick(`@job/${a}-${i}`, esc(x))).join('')}</div></section>`).join('')}
  <div class="ad-slot" data-slot="guide"></div></div>`, [ld('Job checklist', 'job-checklist')]);

    // index
    const cards = [['../plans/index.html', 'My study plan', 'Choose a job and your free time. You get a day-by-day plan with dates.'], ['../plans/30-days.html', '30-day beginner plan', 'From zero to your first small app.'], ['../plans/90-days.html', '90-day intermediate plan', 'From basics to a full stack project.'], ['../plans/6-months.html', '6-month professional plan', 'From zero to AI full stack engineer.'], ['../compare/index.html', 'Comparisons', 'React or Angular? AWS or Azure? Ten clear answers.'], ['common-skills.html', 'Skills every developer needs', `${COMMON.length} skills that every job shares, in order.`], ['ai-map.html', 'AI map', 'What to learn first, and what depends on what.'], ['full-stack-map.html', 'Full stack map', 'Follow one click through a whole web app.'], ['job-checklist.html', 'Job checklist', 'Check your skills, projects, CV and interview.'], ['resources.html', 'Resources', `Official pages for ${Object.keys(TECH).length} technologies.`]];
    page('guides/index.html', 1, 'Study Plans, Maps and Checklists for Developers', 'Study plans for 30, 90 and 180 days, technology comparisons, an AI skills map, a full stack map and a job checklist. Free and interactive.', `
<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <span>Guides</span></nav>
  <div class="page-head"><h1>Plans, maps and checklists</h1><p class="lede">For the moment when you ask yourself: what now?</p></div>
  <ul class="role-cards">${cards.map((c) => `<li><a href="${c[0]}"><b>${esc(c[1])}</b><small>${esc(c[2])}</small></a></li>`).join('')}</ul></div>`, [crumbsLD([['Home', ''], ['Guides', 'guides/index.html']])]);
  }

  /* ---------- study plans ---------- */
  function plans() {
    const DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const ls = (a) => a.length ? `<ul class="pl">${a.map((x) => `<li><a href="../${x.c.id}/${x.l.slug}.html" data-lesson-id="${x.c.id}/${x.l.slug}">${esc(x.l.title)}<small>${esc(x.c.short)}</small></a></li>`).join('')}</ul>` : '';
    PLANS.forEach((p) => {
      const n = (p.days || p.weeks).length, lessons = p.days ? p.days.flatMap((d) => d.lessons) : p.weeks.flatMap((w) => w.days.flatMap((d) => d.lessons));
      const inner = p.days
        ? `<ol class="days">${p.days.map((d) => `<li id="d${d.n}">${tick(`@plan/${p.id}/${d.n}`, `<b>Day ${d.n}. ${esc(d.name)}</b>`)}${ls(d.lessons)}<p><b>Exercise.</b> ${esc(d.ex)}</p></li>`).join('')}</ol>`
        : p.weeks.map((w) => `<details class="week"${w.n === 1 ? ' open' : ''}><summary><span><b>Week ${w.n}. ${esc(w.name)}</b><small>${w.courses.length ? esc(w.courses.map((c) => c.short).join(', ')) : 'Your own project'}</small></span></summary>
          <ol class="days">${w.days.map((d, i) => `<li>${tick(`@plan/${p.id}/${w.n}-${i + 1}`, `<b>${DAY[i]}</b>`)}${ls(d.lessons)}<p><b>Exercise.</b> ${esc(d.ex)}</p></li>`).join('')}
          <li>${tick(`@plan/${p.id}/${w.n}-6`, '<b>Saturday: build</b>')}<p>${esc(w.project)}</p></li>
          <li>${tick(`@plan/${p.id}/${w.n}-7`, '<b>Sunday: test yourself, then rest</b>')}<p>${esc(w.test)}</p></li></ol>
          <p class="docs">Look things up: ${w.docs.map((t) => `<a ${out(t.url)}>${esc(t.name)}</a>`).join(' ')}</p></details>`).join('');
      const steps = p.days ? n : n * 7;
      const body = `
<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <a href="index.html">Study plans</a> / <span>${esc(p.title)}</span></nav>
  <div class="page-head"><h1>${esc(p.title)}</h1><p class="lede">${esc(p.goal)}. ${esc(p.intro)}</p></div>
  <div class="bar-line sticky" data-bar="@plan/${p.id}/"><div class="progress"><i></i></div><span>0 of ${steps}</span></div>
  <section class="two-h" aria-labelledby="two-h"><h2 id="two-h">Your two hours</h2><ol><li style="--w:45"><b>45 min</b> Lessons</li><li style="--w:45"><b>45 min</b> Exercise</li><li style="--w:20"><b>20 min</b> Repeat</li><li style="--w:10"><b>10 min</b> Notes</li></ol><p>Only one hour? Do the lessons today and the exercise tomorrow. The plan then takes twice as long, and that is fine.</p></section>
  ${inner}
  <section class="r-sec"><h2>At the end you have</h2><div class="hire">${(p.id === '30-days' ? ['Two small programs on GitHub', 'A page of your own', 'Queries that answer real questions', 'A clear idea of what to learn next'] : p.id === '90-days' ? ['A full stack app online, with accounts and tests', 'Four smaller projects with README files', 'A portfolio page and a one-page CV', 'Practice with interview tasks'] : ['Project 1: a web app with accounts and tests', 'Project 2: an AI assistant for documents, with a quality score', 'Project 3: your own AI product in the cloud', 'A portfolio, a CV and at least three practice interviews']).map((x, i) => tick(`@planend/${p.id}/${i}`, esc(x))).join('')}</div>
  <p><a class="btn" href="../guides/job-checklist.html">Open the job checklist ${NUDGE()}</a></p></section><div class="ad-slot" data-slot="plan"></div></div>`;
      page(`plans/${p.id}.html`, 1, `${p.title}: ${p.goal}`, `A free ${p.long} study plan with two hours a day: daily lessons, exercises, weekend projects and tests. ${p.goal}.`, body, [
        { '@context': 'https://schema.org', '@type': 'Course', name: p.title, description: p.intro, provider, isAccessibleForFree: true, inLanguage: 'en' },
        crumbsLD([['Home', ''], ['Study plans', 'plans/index.html'], [p.title, `plans/${p.id}.html`]])]);
      void lessons;
    });
    write('assets/plan-data.js', 'window.CN_PLAN=' + JSON.stringify({
      roles: ROLES.map((r) => ({ id: r.id, n: r.name, g: r.group, l: LEVELS.map(([k, n]) => ({ n, c: r.levels[k].courses, p: r.projects.filter((p) => p.level === { b: 'Beginner', i: 'Intermediate', a: 'Advanced', p: 'Industry level' }[k]).map((p) => p.name) })) })),
      courses: Object.fromEntries(COURSES.map((c) => [c.id, [c.short, c.lessons.map((l) => [l.slug, l.title])]]))
    }) + ';\n');
    page('plans/index.html', 1, 'Make Your Own Study Plan for Any Tech Job', 'Choose one of 92 tech jobs and your free time per day. You get a day-by-day study plan with dates, free lessons and projects, ready for your calendar.', `
<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <span>Study plans</span></nav>
  <div class="page-head"><h1>Your plan, day by day</h1><p class="lede">Choose a job and your free time. Then put the plan into your Google, Outlook or Teams calendar.</p></div>
  <form class="planner" id="planner"><label>I want to become<select id="p-role">${GROUPS.map((g) => `<optgroup label="${esc(g)}">${ROLES.filter((r) => r.group === g).map((r) => `<option value="${r.id}"${r.id === 'full-stack-developer' ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>
  <label>Time per day<select id="p-min"><option value="30">30 minutes</option><option value="60" selected>1 hour</option><option value="90">1.5 hours</option><option value="120">2 hours</option></select></label>
  <label>Days per week<select id="p-days"><option>3</option><option>4</option><option selected>5</option><option>6</option><option>7</option></select></label>
  <label>At what time?<input type="time" id="p-time" value="19:00"></label>
  <label>First day<input type="date" id="p-start"></label></form>
  <div id="plan-out" class="plan-out" aria-live="polite"><p>Loading your plan…</p></div>
  <section class="r-sec"><h2>Or follow a ready plan</h2><p class="sub">With exercises for every day, a project each weekend and a small test on Sunday.</p><ul class="role-cards">${PLANS.map((p) => `<li><a href="${p.id}.html"><b>${esc(p.title)}</b><small>${esc(p.goal)}</small><span class="rc-foot"><span>${esc(p.long)}, 2 hours a day</span></span></a></li>`).join('')}</ul></section></div>`, [crumbsLD([['Home', ''], ['Study plans', 'plans/index.html']])], ['plan-data.js', 'calendar.js', 'planner.js']);
  }

  /* ---------- pieces for the home page, menus and search ---------- */
  const HOME = ['ai-engineer', 'full-stack-developer', 'frontend-developer', 'backend-developer', 'data-analyst', 'devops-engineer', 'mobile-app-developer', 'cybersecurity-engineer', 'qa-automation-engineer', 'game-developer'];
  function homeRoles() {
    const rs = HOME.map(role);
    return `<div class="roles"><div class="role-tabs" role="tablist" aria-label="Jobs">${rs.map((r, i) => `<button type="button" role="tab" id="role-t${i}" aria-controls="role-p${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${ico(r.group)}${esc(r.name)}</button>`).join('')}</div>
    <div>${rs.map((r, i) => `<div class="role-panel hr" role="tabpanel" id="role-p${i}" aria-labelledby="role-t${i}"${i ? ' hidden' : ''}>
      <p class="hr-sum">${esc(r.sum)}</p>
      <ol class="hr-stack">${STACK.map(([k, n], j) => `<li style="--i:${j}"><b>${n}</b><span>${esc(r[k].filter((t) => t.pri === 'must').concat(r[k].filter((t) => t.pri === 'should')).slice(0, 5).map((t) => t.name).join(', '))}</span></li>`).join('')}</ol>
      <div class="hr-path">${LEVELS.map(([k, n], j) => `<div style="--i:${j + 5}"><b>${j + 1}. ${n}</b>${r.levels[k].courses.slice(0, 3).map((c) => `<a href="${c}/index.html" data-c="${c}" data-total="${byId(c).lessons.length}">${esc(byId(c).short)}</a>`).join('')}</div>`).join('')}</div>
      <p class="hr-more"><a class="btn primary" href="careers/${r.id}.html">See the full ${esc(r.name)} path ${NUDGE()}</a></p></div>`).join('')}</div></div>`;
  }
  const homeGuides = () => `<ul class="role-cards three">${[['plans/index.html', 'My study plan', 'Choose a job and your free time. You get a plan with dates for your calendar.', '30, 90 and 180 days'], ['compare/index.html', 'Which one should I choose?', 'React or Angular? AWS or Azure? Clear answers for learners.', `${COMPARE.length} comparisons`], ['guides/ai-map.html', 'AI map', 'Tap a topic and see what you need to learn before it.', `${AIMAP.length} topics`], ['guides/full-stack-map.html', 'Full stack map', 'Follow one click on "Buy" through a whole web app.', `${JOURNEY.length} steps`], ['guides/common-skills.html', 'Skills every developer needs', 'What comes back in every job, in the right order.', `${COMMON.length} skills`], ['guides/job-checklist.html', 'Am I ready to apply?', 'Check your projects, your CV and your interview.', `${JOB.reduce((n, j) => n + j.items.length, 0)} points`]].filter((_, i) => i === 0 || i === 1 || i === 5).map((c, i) => `<li><a href="${c[0]}"><span class="ico">${svg(['flag', 'blocks', 'shield'][i])}</span><b>${esc(c[1])}</b><small>${esc(c[2])}</small><span class="rc-foot"><span>${esc(c[3])}</span></span></a></li>`).join('')}</ul>`;
  const search = [].concat(
    ROLES.map((r) => [r.name, 2, `careers/${r.id}.html`, r.group + ' career job ' + (/^(frontend|full-stack|javascript|php)/.test(r.id) ? 'web development website ' : '') + r.langs.concat(r.fw, r.cloud).filter((t) => t.pri === 'must').slice(0, 8).map((t) => t.name).join(' '), r.sum, GROUP[r.group][1], r.name.replace(/[^A-Za-z .]/g, '').split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase()]),
    COMPARE.map((c) => [c.title, 4, `compare/${c.id}.html`, 'comparison versus vs ' + c.short, c.question, 'indigo', 'vs']),
    PLANS.map((p) => [p.title, 4, `plans/${p.id}.html`, 'study plan roadmap', p.goal, 'violet', p.id.split('-')[0]]),
    [['All careers', 'careers/index.html', 'job jobs role', 'Pick a job and see what to study'], ['Make my study plan', 'plans/index.html', 'roadmap calendar', 'Choose a job and your free time'], ['Skills every developer needs', 'guides/common-skills.html', 'common', 'In the right order'], ['AI map', 'guides/ai-map.html', 'machine learning llm rag agents', 'What depends on what'], ['Full stack map', 'guides/full-stack-map.html', 'web dns https server', 'How a web app fits together'], ['Job checklist', 'guides/job-checklist.html', 'interview resume cv apply', 'Are you ready to apply?'], ['Learning resources', 'guides/resources.html', 'docs youtube practice books', 'Official pages for every technology']].map(([n, u, w, d]) => [n, 4, u, w, d, 'violet', 'Go']));
  return { compareFor: (id) => COMPARE.filter((c) => c.items.some((i) => i.tech && i.tech.course === id)), seCourses: () => require('../../assets/path.js').courses(require('../../assets/path.js').read('')), run() { ROLES.forEach(rolePage); require('./path')(Object.assign({}, h, { page, faqBlock, faqLD })); careersIndex(); compare(); guides(); plans(); void TODAY; }, homeRoles, homeGuides, search, ROLES, GROUPS };
};
