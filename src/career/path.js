'use strict';
/* careers/software-engineer.html: choose your language, framework, frontend tool and database, and the path changes at once. */
const SE = require('../../assets/path.js');
module.exports = function (h) {
  const { esc, NUDGE, byId, SITE, crumbsLD, page, faqBlock, faqLD } = h, now = SE.read('');
  const every = [...new Set(SE.CHOICES.lang.items.flatMap((l) => SE.CHOICES.fw.items.flatMap((f) => SE.CHOICES.front.items.flatMap((r) => SE.CHOICES.db.items.flatMap((d) => SE.courses({ lang: l[0], fw: f[0], front: r[0], db: d[0] }))))))];
  const missing = every.filter((id) => !byId(id)); if (missing.length) throw new Error('Software engineer path: no course ' + missing.join(', '));
  const info = Object.fromEntries(every.map((id) => { const c = byId(id); return [id, [c.name, c.tagline, c.lessons.length, c.badge]]; }));
  const n = SE.courses(now).length;
  const group = ([k, g]) => `<fieldset data-k="${k}"><legend>${g.title} <small>${g.ask}</small></legend><div class="se-opts">${g.items.map((x, i) => `<label><input type="radio" name="se-${k}" value="${x[0]}"${i ? '' : ' checked'}><span class="se-opt"><i aria-hidden="true">${esc(x[2])}</i><span><b>${esc(x[1])}</b><small>${esc(x[3])}</small></span></span></label>`).join('')}</div></fieldset>`;
  const road = SE.stages(now).map((s, i) => `<li><div class="stage-info"><h3>${i + 1}. ${esc(s[0])}</h3><p>${esc(s[1])}</p><span class="se-tag ${s[3] ? 'own' : ''}">${s[3] ? 'Your choice' : 'Same for everyone'}</span></div><ul class="se-list">${s[2].map((id) => `<li data-id="${id}"><a href="../${id}/index.html"><span class="badge" aria-hidden="true">${esc(info[id][3])}</span><span><b>${esc(info[id][0])}</b><small>${info[id][2]} lessons</small></span></a></li>`).join('')}</ul></li>`).join('');
  const faq = [
    ['Which language should a software engineer learn first?', 'Python if you are new, because it is the easiest to read. Java or C# if you want to work in a big company near you. JavaScript if you want one language for everything. The ideas are the same in all of them, so your second language takes only weeks.'],
    ['Do I have to learn all these languages?', 'No. One backend language, one database and one frontend tool are enough for a first job. This page shows only what belongs to your choice.'],
    ['I already know some of it. What now?', 'Tick "I know this" beside a course. It leaves your list and the hours are calculated again. If you want the badge of that course, you still go through its levels.'],
    ['Can I change my mind later?', 'Yes, at any time. Finished lessons stay finished. The foundations, SQL, Git and problem solving are part of every path.'],
    ['How long does it take to become a software engineer?', 'The lessons of one path take about 40 to 50 hours. Practice and your own projects take much longer. With one hour a day most people need nine to twelve months until they can apply.']
  ];
  const body = `
<div class="wrap careers">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <a href="index.html">Careers</a> / <span>Software Engineer</span></nav>
  <div class="page-head"><h1>Software Engineer: build your own path</h1><p class="lede">HTML, CSS, JavaScript, Git and problem solving are the same for everyone. The language, the database and the frontend tool are your choice. Change one, and the path changes at once.</p></div>
  <div class="se" id="se">
    <div class="se-side">
      <div class="se-quick" role="group" aria-label="Quick choices"><span>What do you want to build?</span>${SE.QUICK.map(([t, v]) => `<button type="button" data-quick="${v}" aria-pressed="false">${esc(t)}</button>`).join('')}</div>
      ${Object.entries(SE.CHOICES).map(group).join('')}
    </div>
    <div class="se-main">
      <section class="se-top" aria-live="polite"><p>Your path</p><h2 id="se-now">Python \u00b7 FastAPI \u00b7 React \u00b7 PostgreSQL</h2><div id="se-sum"><div><b>${n}</b> courses</div></div><div class="se-prog"><div class="progress" id="se-bar"><i></i></div><span>0% ready</span></div>
        <div class="row"><a class="btn light" id="se-go" href="../html/index.html">Start with HTML ${NUDGE()}</a><button class="btn line" type="button" id="se-goal" aria-pressed="false">Make this my goal</button><button class="btn line" type="button" id="se-share">Copy link</button></div></section>
      <ol class="road" id="se-road">${road}</ol>
      <section class="se-after"><h2>Jobs you can apply for with this path</h2><div class="related" id="se-jobs"><a class="btn small" href="full-stack-developer.html">Full Stack Developer</a><a class="btn small" href="backend-developer.html">Backend Developer</a><a class="btn small" href="frontend-developer.html">Frontend Developer</a></div>
      <p>Need dates? <a href="../plans/index.html">Make a study plan</a> with the hours you have.</p></section>
    </div>
  </div>
  <section class="r-sec"><h2>Questions people ask</h2>${faqBlock(faq)}<div class="ad-slot" data-slot="role"></div></section>
  <script id="se-data" type="application/json">${h.jsonScript(info)}</script>
</div>`;
  page('careers/software-engineer.html', 1, 'Software Engineer Roadmap: Choose Your Language, Get Your Path', 'Become a software engineer with your own choices: Python, Java, JavaScript, C#, C++, Go or PHP, React, Angular or Vue, PostgreSQL, MySQL or MongoDB. A free path in the right order, with what you already know left out.', body, [
    { '@context': 'https://schema.org', '@type': 'Occupation', name: 'Software Engineer', description: 'Plans, builds, tests and looks after software together with a team.', skills: 'HTML, CSS, JavaScript, Git, a backend language, SQL, testing, Docker' },
    { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Software engineer learning path', itemListElement: SE.courses(now).map((id, i) => ({ '@type': 'ListItem', position: i + 1, name: byId(id).name, url: `${SITE.url}/${id}/index.html` })) },
    faqLD(faq), crumbsLD([['Home', ''], ['Careers', 'careers/index.html'], ['Software Engineer', 'careers/software-engineer.html']])], ['path.js']);
  return { courses: SE.courses(now) };
};
