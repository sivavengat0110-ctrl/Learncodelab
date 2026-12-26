// Static site generator. Run:  node src/build.js
// Output goes to the "site" folder. That folder is what you upload / deploy.
const fs = require('fs');
const path = require('path');
const { COURSES, COMPILERS, CATEGORIES, CATEGORY_OF, POPULAR, AI_ROAD } = require('./data');
const RUNNABLE = (() => { try { return require('./runnable.json'); } catch (e) { return {}; } })();   // examples that run on their own (made by verify.js)
const { svg, CAT } = require('./icons');
const QUIZ = require('./quizzes');
COURSES.forEach((c) => c.lessons.forEach((l) => { if (l.quiz) QUIZ[c.id + '/' + l.slug] = l.quiz; }));
const SHOWS = (() => { try { return require('./outputs.json'); } catch (e) { return {}; } })();         // real output, recorded by src/record.js

// ---------- SETTINGS: change these ----------
const SITE = {
  name: 'LearnCodeLab',
  url: 'https://learncodelab.in',          // <- your domain (no trailing slash). Change it if you buy a different one
  tagline: 'Learn to code by running it',
  email: 'hellolearncodelab@gmail.com',    // <- shown on the About and Privacy pages. It must be a real mailbox
  adsense: 'ca-pub-9740224149910218'       // <- your AdSense publisher id, like 'ca-pub-1234567890123456'. It proves to Google that the site is yours. No ads are shown yet
};
// --------------------------------------------

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'site');
const TODAY = new Date().toISOString().slice(0, 10);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const stripTags = (s) => String(s).replace(/<[^>]*>/g, '');
const jsonScript = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
const urls = [];

const ICON = {
  bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.500 18h5M10.500 21h3M8.300 14.800a6 6 0 1 1 7.400 0c-.7.500-1.200 1.200-1.200 2v1.200h-5v-1.200c0-.8-.5-1.500-1.200-2z"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  check: '<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-label="Completed"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  logo: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="var(--accent)"/><path d="M25 21 14 32l11 11M39 21l11 11-11 11" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lock: '<svg class="lk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="5.500" y="11" width="13" height="9" rx="2.500" fill="currentColor" stroke="none"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16zM4 21.5A2.5 2.5 0 0 1 6.5 19H20"/></svg>',
  pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1zM14 7l3 3"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4m0 0h11l-2 4 2 4H5"/></svg>'
};

const VERSION = '17b';
const NUDGE = () => ICON.arrow.replace('<svg', '<svg class="nudge"');
const badge = (c) => `<span class="badge${c.badge.length > 3 ? ' long' : ''}" aria-hidden="true">${esc(c.badge)}</span>`;
const has = (id) => COURSES.some((c) => c.id === id);
const byId = (id) => COURSES.find((c) => c.id === id);
// The course bar. On a course page the courses of the same group come first.
const STRIP = (root, active) => {
  const group = active && CATEGORIES.find((x) => x[0] === CATEGORY_OF[active]), near = group ? group[1].filter(has).map(byId) : [], rest = COURSES.filter((c) => !near.includes(c));
  const pill = (c) => `<a href="${root}${c.id}/index.html" data-pill="${c.id}" data-total="${c.lessons.length}"${c.id === active ? ' aria-current="page"' : ''}>${esc(c.short)}<i class="mini" aria-hidden="true"><u></u></i></a>`;
  return `<nav class="course-strip at-start" aria-label="All courses"><div class="strip-scroll">${group ? `<span class="strip-name">${svg(CAT[group[0]][0])}${esc(group[0])}</span>` : ''}${near.map(pill).join('')}${near.length ? '<span class="strip-gap" aria-hidden="true"></span>' : ''}${rest.map(pill).join('')}</div></nav>`;
};
// The bottom of every page: choose a group, then its links open
const FOOT = (root) => {
  const link = (h, n) => `<li${h === 'dashboard.html' ? ' class="own"' : ''}><a href="${root}${h}">${esc(n)}</a></li>`;
  const g = CATEGORIES.map(([n, ids]) => [n, CAT[n][0], CAT[n][1], ids.filter(has).map((id) => link(`${id}/index.html`, byId(id).short))])
    .concat([['Online compilers', 'code', 'blue', COMPILERS.map((c) => link(`${c.slug}.html`, c.h1.replace(/^(Online|Free Online) /, '')))], ['Careers and guides', 'compass', 'violet', [['careers/index.html', 'All careers'], ['practice/index.html', 'Interview practice'], ['plans/index.html', 'Study plans'], ['guides/index.html', 'Guides'], ['guides/job-checklist.html', 'Job checklist'], ['ai-engineer.html', 'AI Engineer roadmap'], ['learn-ai.html', 'Learn AI'], ['dashboard.html', 'My progress']].map((x) => link(x[0], x[1]))]]);
  return `<div class="ft-groups">${g.map(([n, ic, t, links], i) => `<section><h2><button type="button" class="ft-cat" aria-expanded="${i === 0}" aria-controls="ft-${i}"><span class="ico">${svg(ic)}</span>${esc(n)}</button></h2><div class="ft-list" id="ft-${i}"${i ? ' hidden' : ''}><ul>${links.join('')}</ul></div></section>`).join('')}</div>`;
};
// The menu shows one group at a time: groups on the left, the courses of the chosen group on the right.
const MEGA = (root, active) => {
  const open = CATEGORY_OF[active] || CATEGORIES[0][0];
  const quick = [['careers/index.html', 'Careers', 'compass'], ['plans/index.html', 'Study plans', 'flag'], ['guides/index.html', 'Guides', 'book'], ['practice/index.html', 'Interviews', 'cap'], ['online-compilers.html', 'Online compiler', 'code'], ['dashboard.html', 'My progress', 'chart']];
  return `<div class="mm">${CATEGORIES.map(([n, ids], i) => `<section><button type="button" class="mm-cat" aria-expanded="${n === open}" aria-controls="mm-${i}"><span class="ico">${svg(CAT[n][0])}</span><span>${esc(n)}</span><small>${ids.filter(has).length}</small></button>
    <div class="mm-list" id="mm-${i}"${n === open ? '' : ' hidden'}><h2>${esc(n)}</h2><ul>${ids.filter(has).map((id) => `<li><a href="${root}${id}/index.html"${id === active ? ' aria-current="page"' : ''}>${esc(byId(id).short)}</a></li>`).join('')}</ul></div></section>`).join('')}</div>
  <div class="mm-quick">${quick.map(([h, n, ic]) => `<a${h === 'dashboard.html' ? ' class="own"' : ''} href="${root}${h}">${ICON[ic] || svg(ic)}${n}</a>`).join('')}</div>`;
};
// Rules for the browser. Pages without an editor may only run our own scripts and Google's sign-in button.
// Editor pages stay a little more open, because a learner's page may load a library from another address.
const crypto = require('crypto');
const ADS = /ADSENSE_CLIENT = '[^']+'/.test(fs.readFileSync(path.join(ROOT, 'assets', 'app.js'), 'utf8'));   // ads need scripts from many addresses
// Clean addresses: learncodelab.in/python/lists, without index.html or .html. On your own computer (localhost) the full names stay, so Live Server keeps working.
const clean = (u) => u.replace(/(^|\/)index\.html(?=$|[?#])/, '$1').replace(/\.html(?=$|[?#])/, '');
const S1 = "document.documentElement.classList.add('js');if(self!==top)document.documentElement.style.display='none';(function(l){var p=l.pathname,c=p.replace(/\\/index\\.html$/,'/').replace(/\\.html$/,'');if(c!==p&&/^http/.test(l.protocol)&&!/^(localhost|127\\.|192\\.168\\.)/.test(l.hostname))try{history.replaceState(history.state,'',c+l.search+l.hash)}catch(e){}})(location)";
// Every update gives the styles and scripts a new address (?v=...), so no browser mixes an old style file with a new page.
const STAMP = (() => { const h = crypto.createHash('sha256'), walk = (d) => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).forEach((e) => { const f = path.join(d, e.name); if (e.isDirectory()) return e.name === 'badges' ? 0 : walk(f); if (!/^(config|google-id)\.js$/.test(e.name)) h.update(e.name).update(fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')); }); walk(path.join(ROOT, 'assets')); walk(__dirname); return h.digest('hex').slice(0, 8); })();
const stamped = (f) => (/^(config|google-id)\.js$/.test(f) ? f : `${f}?v=${STAMP}`);
const S2 = `window.CN_V='${STAMP}';window.CN_COURSES=${jsonScript(Object.fromEntries(COURSES.map((c) => [c.id, { n: c.name, t: c.lessons.length }])))}`;
const sha = (t) => `'sha256-${crypto.createHash('sha256').update(t).digest('base64')}'`;
const csp = (open) => `${open || ADS ? '' : `script-src 'self' ${sha(S1)} ${sha(S2)} https://accounts.google.com https://www.googletagmanager.com; `}object-src 'none'; base-uri 'self'; form-action 'self'`;
function layout({ file, depth, title, desc, body, ld = [], scripts = [], styles = [], noindex = false, active = '', image = 'assets/og.jpg', badge = false }) {
  const root = '../'.repeat(depth);
  const canonical = SITE.url + '/' + clean(file);
  if (!noindex) urls.push({ loc: canonical, pri: file === 'index.html' ? '1.0' : depth === 0 ? '0.8' : '0.7' });
  const ldTags = ld.map((o) => `<script type="application/ld+json">${jsonScript(o)}</script>`).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp(file === 'index.html' || scripts.includes('runner.js'))}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${badge ? '' : `<link rel="canonical" href="${canonical}">
`}${noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
${/^ca-pub-\d{16}$/.test(SITE.adsense) ? `<meta name="google-adsense-account" content="${SITE.adsense}">
` : ''}<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
${badge ? '' : `<meta property="og:url" content="${canonical}">
`}<meta property="og:image" content="${SITE.url}/${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400..600&family=Plus+Jakarta+Sans:wght@400..800&display=swap" rel="stylesheet">
${['style.css'].concat(styles).map((f) => `<link rel="stylesheet" href="${root}assets/${stamped(f)}">`).join('\n')}${body.includes('id="level-map"') ? `\n<link rel="preload" as="script" href="${root}assets/${stamped('map3d.js')}" fetchpriority="low">` : ''}
<script>${S1}</script>
${ldTags}
</head>
<body${file === 'index.html' ? ' class="home"' : ''}>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="bar">
  <a class="brand" href="${root}index.html" aria-label="${esc(SITE.name)} home">${ICON.logo}<span>${esc(SITE.name)}</span></a>
  <nav aria-label="Main">
    <details class="mega"><summary${active ? ' class="here"' : ''}><i class="nv" aria-hidden="true"><svg class="burger" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 7.5h14M5 12h14M5 16.500h9"/></svg></i><span class="w">Courses</span><span class="n">Menu</span> ${ICON.down}</summary><div class="mega-panel"><div class="mega-in">${MEGA(root, active)}</div></div></details>
    ${[['online-compilers.html', 'Online compiler'], ['careers/', 'Careers'], ['plans/', 'Study plans'], ['guides/', 'Guides'], ['practice/', 'Interviews'], ['dashboard.html', 'My progress']].map(([h, n]) => { const on = file.startsWith(h) || (h === 'guides/' && file.startsWith('compare/')) || (h === 'online-compilers.html' && COMPILERS.some((c) => file === c.slug + '.html')), to = h.endsWith('/') ? h + 'index.html' : h; return `<a class="nav-a wide${on ? ' here' : ''}${h === 'dashboard.html' ? ' own' : ''}" href="${root}${to}"${file === to ? ' aria-current="page"' : ''}>${n}</a>`; }).join('\n    ')}
    <div class="nav-end">
      <button class="search-btn" id="search-open" type="button" aria-label="Search courses and lessons">${ICON.search}<span>Search</span><kbd>Ctrl K</kbd></button>
      <span id="acct-slot" data-root="${root}"></span>
    </div>
  </nav>
</div></header>
${STRIP(root, active)}
<main id="main">
${body}
</main>
<footer class="site-footer"><div class="wrap">
  <div class="ft-top"><a class="brand" href="${root}index.html">${ICON.logo}<span>${esc(SITE.name)}</span></a><p>Choose a topic to see its courses.</p></div>
  ${FOOT(root)}
  <p class="copy"><span>&copy; ${new Date().getFullYear()} ${esc(SITE.name)}. All lessons are original. Version ${VERSION}.</span><span><a href="${root}about.html">About</a><a href="${root}privacy.html">Privacy policy</a></span></p>
</div></footer>
<script>${S2}</script>
${['config.js', 'google-id.js', 'loader.js', 'progress.js', 'levels.js', 'loops.js'].concat(scripts, 'learn.js', 'search.js', 'signin.js', badge || ['owner.html', 'college.html', 'dashboard.html', 'connect.html'].includes(file) ? [] : 'visits.js').map((s) => `<script src="${root}assets/${stamped(s)}"></script>`).join('\n')}
</body>
</html>`;
}

function write(rel, content) {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  // full addresses (for Google, for sharing) are always the clean ones
  fs.writeFileSync(p, /\.html$/.test(rel) ? content.replace(FULL, (m, u) => SITE.url + '/' + clean(u)) : content);
}
const FULL = new RegExp(SITE.url.replace(/[.]/g, '\\.') + '/([\\w./-]*\\.html)', 'g');

function crumbsLD(items) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: SITE.url + '/' + it[1] }))
  };
}
const provider = { '@type': 'Organization', name: SITE.name, url: SITE.url };

function workbench(mode, titleLabel) {
  return `<section class="workbench" data-mode="${mode}" aria-label="Code editor and result">
  <div class="wb-bar">
    <span class="wb-title">${esc(titleLabel)}</span>
    <div class="wb-actions">
      <button id="reset" class="btn small ghost" type="button">Reset</button>
      <button id="run" class="btn small run" type="button">${ICON.play} Run <kbd>Ctrl Enter</kbd></button>
    </div>
  </div>
  <div id="editor" class="editor" role="group" aria-label="Code editor"></div>
  <div class="wb-out">
    <div class="out-head"><span>Result</span><span id="status" role="status" aria-live="polite">Loading editor…</span></div>
    <div id="coach" class="coach" aria-live="polite" hidden></div>
    <iframe id="preview" title="Preview of your code" sandbox="allow-scripts allow-modals allow-forms" allow="clipboard-write"></iframe>
    <pre id="console" class="console" aria-live="polite" hidden></pre>
  </div>
</section>`;
}

// Soft skills: the box where the learner plays the situation (assets/scene.js)
const SCENE = `<section class="workbench scene" id="scene" data-mode="scene" aria-label="Play the situation">
  <div class="sc-top"><ol class="sc-dots" aria-label="Rounds"></ol></div>
  <div class="sc-main"><div class="sc-stage"></div><div class="sc-body"></div></div>
  <p class="sc-live" aria-live="polite"></p>
</section>`;

// ---------- Home ----------
const HQ = require('./home-questions');
HQ.forEach((q) => { if (q.length !== 6 || q[4].length !== 4 || !COURSES.some((c) => c.id === q[1])) throw new Error('Home question: ' + q[2]); });
function home() {
  const totalLessons = COURSES.reduce((n, c) => n + c.lessons.length, 0);
  const pop = POPULAR.filter(has);
  const ordered = pop.map(byId).concat(COURSES.filter((c) => !pop.includes(c.id)));
  const rows = ordered.map((c, i) => `
    <li data-cat="${esc(CATEGORY_OF[c.id] || 'Other')}"${pop.includes(c.id) ? ' data-pop' : ' hidden'}><a class="course-row" href="${c.id}/index.html" data-course="${c.id}" data-total="${c.lessons.length}">
      ${badge(c)}
      <span><h3>${esc(c.name)}</h3><p>${esc(c.tagline)}</p><p><span data-progress-label>${c.lessons.length} lessons</span></p><div class="progress"><i></i></div></span>
    </a></li>`).join('');
  const filters = [['popular', 'Popular', pop.length]].concat(CATEGORIES.map(([n, ids]) => [n, n, ids.filter(has).length]), [['all', 'All courses', COURSES.length]])
    .map(([k, n, x], i) => `<button type="button" aria-pressed="${i === 0}" data-filter="${esc(k)}">${esc(n)}<small>${x}</small></button>`).join('');
  const tools = COMPILERS.map((c) => `<a class="tool" href="${c.slug}.html">${esc(c.h1.replace(/^(Online|Free Online) /, ''))} ${ICON.arrow}</a>`).join('');
  const body = `
<a class="ribbon" href="practice/index.html"><span class="rb-in">${svg('cap')}<b>College student?</b><span>Crack your coding interviews.</span><em>See how ${NUDGE()}</em></span></a>
<section class="hero" aria-roledescription="carousel" aria-label="What you can do here">
  <div class="wrap bn">
    <div class="bn-stack">
    <div class="bn-slide on" role="tabpanel" id="bn-0" aria-labelledby="bt-0">
      <div class="bn-text">
      <a class="resume" id="resume" href="html/first-page.html" hidden><span><small>Continue where you left off</small><b></b></span>${ICON.arrow}</a>
      <h1 class="rise">${'Learn to code by running it'.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ')}</h1>
      <p class="lede">Read a little, watch it move, then change the code yourself. Every lesson ends with something that works.</p>
      <div class="cta"><a class="btn primary" href="html/first-page.html">Start with HTML ${NUDGE()}</a><a class="btn" href="#courses">See all courses</a></div></div>
      <div class="hero-stage"><div class="live-ed">
        <div class="live-top"><div class="live-chips" role="group" aria-label="Pick an example"></div><button class="chip chip-more" type="button" data-more-demos aria-label="Show me other examples">${svg('shuffle')}Show me others</button></div>
        <div class="live-body">
          <div class="code-pad"><pre id="pg-hl" aria-hidden="true"></pre><textarea id="pg-code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code. Change it and the result updates."></textarea></div>
          <div class="live-out"><iframe id="pg-frame" title="Result of the code" sandbox="allow-scripts allow-modals allow-forms" allow="clipboard-write"></iframe></div>
        </div>
        <p class="live-hint">This is a real editor. Click in the code and change something.</p>
      </div></div>
    </div>
    <div class="bn-slide" role="tabpanel" id="bn-1" aria-labelledby="bt-1" inert>
      <div class="bn-text"><h2>Level by level, from the basics to advanced</h2>
      <p class="lede">Each course is cut into small levels. Finish one, and the next one opens. So you always know enough for the next step.</p>
      <div class="cta"><a class="btn primary" href="python/index.html">See the levels of Python ${NUDGE()}</a><a class="btn" href="#courses">See all courses</a></div></div>
      <div class="hero-stage"><div class="bn-stairs" aria-hidden="true">${['Variables', 'Decisions', 'Lists', 'Functions', 'Classes', 'Projects'].map((t, i) => `<div class="st" style="--i:${i}"><span class="st-n"><b>${i + 1}</b>${ICON.check.replace(' aria-label="Completed"', ' aria-hidden="true"')}${ICON.lock}</span><em>${t}</em></div>`).join('')}<i class="st-me"></i></div></div>
    </div>
    <div class="bn-slide" role="tabpanel" id="bn-2" aria-labelledby="bt-2" inert>
      <div class="bn-text"><h2>Choose your career. We put it in order</h2>
      <p class="lede">${CAREER.ROLES.length + 1} careers with everything you must study. As a software engineer you choose the language, the database and the tools yourself.</p>
      <div class="cta"><a class="btn primary" href="careers/software-engineer.html">Build my path ${NUDGE()}</a><a class="btn" href="careers/index.html">See all careers</a></div></div>
      <div class="hero-stage"><div class="bn-path" aria-hidden="true"><p>Software Engineer</p><ol>${[['Same for everyone', 'HTML, CSS, JavaScript, Git'], ['Language', 'Python', 0], ['Server', 'FastAPI', 1], ['Page', 'React', 2], ['Database', 'PostgreSQL', 3], ['Same for everyone', 'Testing, Docker, CI/CD']].map(([a, b, k], i) => `<li style="--i:${i}"${k === undefined ? '' : ' class="own"'}><small>${a}</small><b${k === undefined ? '' : ` data-s="${k}"`}>${b}</b></li>`).join('')}</ol></div></div>
    </div>
    <div class="bn-slide" role="tabpanel" id="bn-3" aria-labelledby="bt-3" inert>
      <div class="bn-text"><h2>Finish the course. Earn your badge</h2>
      <p class="lede">With your name, the date and what you learned. Share it on LinkedIn with one click, and everybody can check that it is real.</p>
      <div class="cta"><a class="btn primary" href="badges/python.html">See the Python badge ${NUDGE()}</a><a class="btn own" href="dashboard.html">My progress</a></div></div>
      <div class="hero-stage"><div class="bn-badge"><img src="assets/badge-sample.jpg" width="1200" height="630" alt="A badge with your name, the course, what you learned and the date" loading="lazy"></div></div>
    </div>
    <div class="bn-slide" role="tabpanel" id="bn-4" aria-labelledby="bt-4" inert>
      <div class="bn-text"><h2>College students, crack your interviews</h2>
      <p class="lede">Coding, SQL, aptitude and reasoning, from easy to expert, in the style of big companies. Plans for colleges and students.</p>
      <div class="cta"><a class="btn primary" href="practice/index.html">See the questions ${NUDGE()}</a><a class="btn" href="#colleges">For colleges</a></div></div>
      <div class="hero-stage">${PRACTICE.show()}</div>
    </div>
    </div>
    <div class="bn-bar"><div class="bn-tabs" role="tablist" aria-label="Choose a picture">${['Run real code', 'Go level by level', 'Choose a career', 'Earn a badge', 'Crack interviews'].map((t, i) => `<button type="button" role="tab" id="bt-${i}" aria-controls="bn-${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}><i aria-hidden="true"><u></u></i>${t}</button>`).join('')}</div><button class="bn-pause" type="button" aria-label="Pause the banner" aria-pressed="false"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path class="pa" d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/><path class="pl" d="M8 5l11 7-11 7z"/></svg></button></div>
  </div>
</section>

<section class="find"><div class="wrap">
  <button class="hero-search" id="hero-search" type="button" aria-label="Search courses, lessons and careers">${ICON.search}<span>Try "Python"</span><b>Search</b></button>
  <p class="proof"><span><b data-count-to="${COURSES.length}">${COURSES.length}</b> courses</span><span><b data-count-to="${totalLessons}">${totalLessons}</b> lessons</span><span><b data-count-to="${CAREER.ROLES.length + 1}">${CAREER.ROLES.length + 1}</b> careers</span><span>Free to learn</span></p>
</div></section>

<nav class="rail" aria-label="More courses"><div class="rail-scroll">${COURSES.slice(12, 48).map((c) => `<a class="" href="${c.id}/index.html"><b aria-hidden="true">${esc(c.badge)}</b>${esc(c.short)}</a>`).join('')}</div></nav>

<section class="section doors-sec"><div class="wrap">
  <div class="sec-head reveal"><h2>Three ways to start</h2><p>Learn one skill, aim for a job, or let a plan guide you.</p></div>
  <div class="doors">
  <a class="door reveal" href="#courses"><span class="door-t"><b>Learn a skill</b><span><i data-count-to="${COURSES.length}">${COURSES.length}</i> courses and <i data-count-to="${totalLessons}">${totalLessons}</i> short lessons. The code runs on the page.</span><em>See the courses ${NUDGE()}</em></span>
    <span class="fan" aria-hidden="true">${['html', 'python', 'react', 'sql', 'ai-basics'].map((id, i) => `<span class="tile" style="--i:${i}">${esc(byId(id).badge)}</span>`).join('')}</span></a>
  <a class="door reveal" href="careers/index.html"><span class="door-t"><b>Get a job in tech</b><span><i data-count-to="${CAREER.ROLES.length + 1}">${CAREER.ROLES.length + 1}</i> careers. For each one: what to study first, next and last.</span><em>Choose a career ${NUDGE()}</em></span>
    <span class="rungs" aria-hidden="true">${['Beginner', 'Intermediate', 'Advanced', 'Professional'].map((n, i) => `<span style="--i:${i}"><i></i>${n}</span>`).join('')}</span></a>
  <a class="door reveal" href="plans/index.html"><span class="door-t"><b>Follow a plan</b><span>30, 90 or 180 days, with dates that fit the hours you have.</span><em>Make my plan ${NUDGE()}</em></span>
    <span class="cal" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => `<i style="--i:${i}"${i < 17 ? ' class="d"' : ''}></i>`).join('')}</span></a>
</div></div></section>

<section class="section" id="courses"><div class="wrap">
  <div class="sec-head reveal"><h2>Pick a course</h2><p>Choose a topic to see its courses.</p></div>
  <div class="filters topics" role="group" aria-label="Choose a topic">${filters}</div>
  <ul class="course-list">${rows}</ul>
</div></section>

<section class="section"><div class="wrap">
  <div class="play reveal" id="play">
    <div class="play-left"><h2>Move a slider, watch the code change</h2><p>This is all that code is: small words that change what you see.</p>
      <div class="play-in">${[['size', 'Size', 90, 230, 170, 'px'], ['round', 'Round corners', 0, 50, 38, '%'], ['turn', 'Turn', -45, 45, -8, 'deg'], ['lift', 'Shadow', 0, 50, 26, 'px']].map(([k, n, lo, hi, v, u]) => `<label><span>${n}</span><output>${v}${u}</output><input type="range" name="${k}" min="${lo}" max="${hi}" value="${v}" data-unit="${u}"></label>`).join('')}</div>
      <div class="play-row"><div class="hues" role="group" aria-label="Colour">${[['main', 'Blue'], ['deep', 'Navy'], ['soft', 'Light blue']].map(([k, n], i) => `<button type="button" class="h-${k}" data-hue="${k}" aria-label="${n}" aria-pressed="${!i}"></button>`).join('')}</div><button class="btn small" type="button" data-mix>Surprise me</button><button class="btn small primary" type="button" data-open>Open in the editor ${NUDGE()}</button></div></div>
    <div class="play-stage" aria-hidden="true"><div class="play-obj"></div></div>
    <pre class="play-code" aria-label="The CSS code of the shape"></pre>
  </div>
</div></section>

<section class="section tint"><div class="wrap">
  <div class="sec-head reveal"><h2>This is what a lesson feels like</h2><p>Play the steps at your own speed, answer one question, then write the code.</p></div>
  <div class="sample reveal">
    <div class="anim" data-anim="binary-search" data-any></div>
    <section class="quiz home-quiz" id="home-quiz" aria-label="A question for you"><h3>${esc(HQ[0][2])}</h3></section>
  </div>
  <script id="home-questions" type="application/json">${jsonScript(HQ)}</script>
</div></section>

<section class="section"><div class="wrap">
  <div class="sec-head reveal"><h2>What do you want to become?</h2><p>Pick a job and see exactly what to study for it, in order.</p></div>
  ${CAREER.homeRoles()}
  <p class="all-roles"><a class="btn" href="careers/index.html">See all ${CAREER.ROLES.length + 1} careers ${NUDGE()}</a><a class="btn" href="plans/index.html">Make my study plan</a></p>
  <div class="ad-slot" data-slot="home"></div>
</div></section>

<section class="section tint" id="colleges"><div class="wrap">
  <div class="sec-head reveal"><h2>For colleges and students</h2><p>Your students practise interview problems, from easy to expert. You see who is ready.</p></div>
  ${PRACTICE.plans(true)}
</div></section>

<section class="section" id="tools"><div class="wrap">
  <div class="sec-head reveal"><h2>Online compilers</h2><p>Just want to run some code? Open one and type.</p></div>
  <div class="tools">${tools}</div>
</div></section>

<section class="section"><div class="wrap mf-sec">
  <div class="sec-head reveal"><h2>What is in your head right now?</h2></div>
  ${PRACTICE.mind('home', '')}
</div></section>

<section class="closing">
  <h2>Write your first line of code today</h2><p>It takes about ten minutes.</p>
  <a class="btn primary" href="html/first-page.html">Start the first lesson ${NUDGE()}</a>
</section>`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url + '/', description: SITE.tagline, potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: SITE.url + '/?q={search_term_string}' }, 'query-input': 'required name=search_term_string' } },
    { '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, url: SITE.url + '/', logo: SITE.url + '/assets/favicon.svg' },
  ];
  write('index.html', layout({
    file: 'index.html', depth: 0,
    title: `${SITE.name}: Free Coding Lessons and Online Compilers`,
    desc: `Learn HTML, CSS, JavaScript, Python, SQL and AI with ${totalLessons} free interactive lessons. Run code in your browser with built-in online compilers.`,
    body, ld, scripts: ['home.js', 'anim.js', 'plans.js', 'mind.js', 'app.js'], styles: ['career.css', 'practice.css', 'mind.css']
  }));
}

// Adds a "Run this example" button to code blocks that verify.js proved can run on their own
function withRunButtons(c, l) {
  const ok = RUNNABLE[c.id + '/' + l.slug] || [];
  let n = -1;
  return l.body.replace(/<pre><code>[\s\S]*?<\/code><\/pre>/g, (m) => {
    n++;
    return ok.includes(n) ? `<div class="ex">${m}<button class="ex-run" type="button">${ICON.play} Run this example</button></div>` : m;
  });
}

// Java and C++ run in the browser (assets/native.js), but without threads and without C++ exceptions. These lessons are checked, not run.
const NO_NATIVE = new Set(['java/threads', 'cpp/raii', 'cpp/threads-and-build']);
// ---------- Course + lesson pages ----------
function courses() {
  COURSES.forEach((c) => {
    const LV = ['', 'Basics', 'Intermediate', 'Advanced'], LVE = ['Beginner', 'Beginner', 'Intermediate', 'Advanced'];
    const row = (l, i) => `
      <li><span class="n" aria-hidden="true">${i + 1}</span><a href="${l.slug}.html" data-lesson-id="${c.id}/${l.slug}"><b>${esc(l.title)}</b><small>${esc(l.desc)}</small>${ICON.check}${ICON.lock}</a></li>`;
    const list = Array.from({ length: c.levels }, (_, n) => { const some = c.lessons.filter((l) => l.lv === n + 1), k = some.length; return `<section class="lvl${n ? '' : ' show'}" id="lvl-${n + 1}" data-lv="${n + 1}" aria-labelledby="lv-${n + 1}"><div class="lvl-h"><span class="lvl-n" aria-hidden="true"><b>${n + 1}</b>${ICON.check}${ICON.lock}</span><div><h2 id="lv-${n + 1}">Level ${n + 1}</h2><p>${LV[c.stage(n + 1)]} \u00b7 ${k} lesson${k === 1 ? '' : 's'}</p></div><span class="lvl-s"></span><button class="lvl-t" type="button" hidden aria-label="Show the lessons of level ${n + 1}">${ICON.down}</button></div><ol class="path">${some.map((l) => row(l, c.lessons.indexOf(l))).join('')}</ol></section>`; }).join('');
    // the way through the course: one stop for each level, and the badge at the end. assets/levels.js draws the road
    // the places of the stops for a wide and a narrow map, so the map is right from the first moment (levels.js uses the same rule)
    const wide = c.levels + 1 === 5 ? 5 : Math.min(4, c.levels + 1), spot = (i) => [['w', wide], ['s', Math.min(3, c.levels + 1)]].map(([k, m]) => { const r = Math.floor(i / m), q = i % m; return `--${k}:${r + 1}/${(r % 2 ? m - 1 - q : q) + 1};--${k}y:${q % 2 ? 14 : 0}px`; }).join(';');
    const map = `<div class="lm" id="level-map"><svg class="lm-road" aria-hidden="true"><path class="e"/><path class="a"/><path class="b"/><path class="c"/></svg><ol style="--k:${wide};--ks:${Math.min(3, c.levels + 1)}" aria-label="Levels of this course">${Array.from({ length: c.levels }, (_, n) => { const first = c.lessons.filter((l) => l.lv === n + 1)[0]; return `<li class="st${c.stage(n + 1)} ${n ? 'locked' : 'now'}" style="${spot(n)}" data-lv="${n + 1}"><button type="button" aria-controls="lvl-${n + 1}"><span class="lm-t"><b>${n + 1}</b>${ICON.check}${ICON.lock}</span><strong>Level ${n + 1}</strong><small>${esc(first.title)}</small></button></li>`; }).join('')}<li class="lm-end" style="${spot(c.levels)}"><a href="../badges/${c.id}.html"><span class="lm-t"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9.500" r="6"/><path d="M8.500 14.500L7 21.500l5-2.700 5 2.700-1.500-7M9.700 9.700l1.700 1.700 3-3.500"/></svg></span><strong>Badge</strong><small>Finish line</small></a></li></ol><span class="lm-me" aria-hidden="true"><i></i></span></div>`;
    const order = { id: c.id, name: c.name, levels: c.levels, lessons: c.lessons.map((l) => [l.slug, l.title, l.lv]) };
    const runs = { web: 'In your browser', js: 'In your browser', ts: 'In your browser', python: 'In your browser', sql: 'In your browser', pg: 'In your browser', lua: 'In your browser', ruby: 'In your browser', php: 'In your browser', scss: 'In your browser', c: 'In your browser', r: 'In your browser', mysql: 'In your browser', node: 'In your browser', mongo: 'In your browser', redis: 'In your browser' }[c.mode] || (['java', 'cpp'].includes(c.id) ? 'In your browser' : 'Your code is checked'), kind = c.soft ? 'Course' : 'Tutorial';
    const body = `
<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <span>${esc(c.name)}</span></nav>
  <noscript><style>.lm, .lm-h { display: none !important; } .mapped .lvl { display: block !important; }</style></noscript>
  <div class="course-page">
    <div class="mapped">
      <div class="course-head"><span class="ch-badge" aria-hidden="true">${esc(c.badge)}</span><h1>${esc(c.name)}${c.soft ? '' : ' Tutorial'}</h1>
      <p class="lede">${esc(c.desc)}</p><a class="btn primary head-go" data-start href="${c.lessons[0].slug}.html">Start lesson 1</a></div>
      ${map}
      <h2 class="lm-h">What you will learn in ${esc(c.name)}</h2>
      ${list}
      <div class="ad-slot" data-slot="course"></div>
    </div>
    <aside class="course-side" aria-label="Your progress">
      <div class="top"><div class="ring zero" data-ring="${c.id}" data-total="${c.lessons.length}" role="img" aria-label="Your progress in this course"><svg viewBox="0 0 104 104" aria-hidden="true"><circle class="bg" cx="52" cy="52" r="46"/><circle class="fg" cx="52" cy="52" r="46"/></svg><b>0/${c.lessons.length}</b></div>
      <p class="course-banner" data-banner="${c.id}" data-total="${c.lessons.length}" role="status">Not started yet.</p></div>
      <dl><div><dt>Lessons</dt><dd>${c.lessons.length}</dd></div><div><dt>Levels</dt><dd>${c.levels}, basics to advanced</dd></div><div><dt>Time</dt><dd>About ${c.lessons.length * 10 >= 90 ? Math.round(c.lessons.length / 6) + ' hours' : c.lessons.length * 10 + ' minutes'}</dd></div>${c.soft ? '<div><dt>You play</dt><dd>15 rounds with real situations</dd></div>' : `<div><dt>Code runs</dt><dd>${runs}</dd></div>`}</dl>
      <a class="btn primary" data-start href="${c.lessons[0].slug}.html">Start lesson 1</a>
      <a class="side-badge" href="../badges/${c.id}.html"><img src="../assets/badges/${c.id}.jpg" width="1200" height="630" alt="" loading="lazy"><span data-badge-text>Finish all ${c.levels} levels to earn this badge</span></a>
    </aside>
  </div>
  <script id="order" type="application/json">${jsonScript(order)}</script>
</div>`;
    const ld = [
      { '@context': 'https://schema.org', '@type': 'Course', name: `${c.name} ${kind}`, description: c.desc, provider, isAccessibleForFree: true, inLanguage: 'en', educationalLevel: 'Beginner to advanced' },
      crumbsLD([['Home', ''], [c.name, `${c.id}/index.html`]])
    ];
    write(`${c.id}/index.html`, layout({
      file: `${c.id}/index.html`, depth: 1,
      title: `${c.name} ${kind}: Basics to Advanced, Free | ${SITE.name}`,
      desc: `${c.desc.replace(/\s+$/, '')} ${c.lessons.length} lessons in ${c.levels} levels, with ${c.soft ? 'situations to play' : 'a live editor'} and a badge at the end.`, body, ld, scripts: ['app.js'], active: c.id
    }));

    c.lessons.forEach((l, i) => {
      const prev = c.lessons[i - 1], next = c.lessons[i + 1];
      const nextHref = next ? `${next.slug}.html` : `index.html`;
      const cfg = {
        id: `${c.id}/${l.slug}`, key: `${c.id}/${l.slug}`, mode: l.mode || c.mode, lang: l.lang || c.lang, runtime: NO_NATIVE.has(c.id + '/' + l.slug) ? 'none' : l.runtime || c.runtime, file: c.file, starter: l.starter, shows: l.shows || SHOWS[c.id + '/' + l.slug] || undefined,
        expect: l.expect ? { in: l.expect.in, re: l.expect.re.source, flags: l.expect.re.flags } : null,
        nextHref: next ? nextHref : null, rounds: l.rounds
      };
      const mates = c.lessons.filter((x) => x.lv === l.lv), at = mates.indexOf(l) + 1, stepDots = mates.map((x) => [x, c.lessons.indexOf(x)]).map(([x, j]) => `<li><a href="${x.slug}.html" data-lesson-id="${c.id}/${x.slug}" title="${esc(x.title)}"${j === i ? ' aria-current="page"' : ''}><span>Lesson ${j + 1}: ${esc(x.title)}</span></a></li>`).join('');
      const bodyHtml = `
<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <a href="index.html">${esc(c.name)}</a> / <span>${esc(l.title)}</span></nav>
  <div class="lesson-top">
    <p><span><b>Level ${l.lv}</b> of ${c.levels} \u00b7 ${LV[c.stage(l.lv)]}</span><span>Lesson ${at} of ${mates.length} in this level</span></p>
    <ol class="steps" aria-label="Lessons in level ${l.lv}">${stepDots}</ol>
  </div>
  <div class="lesson-shell">
    <article class="lesson-text" data-course="${esc(c.name)}">
      <h1>${esc(l.title)}</h1>
      ${withRunButtons(c, l)}
      ${QUIZ[c.id + '/' + l.slug] ? `<section class="quiz" aria-label="Check your understanding" data-quiz="${esc(JSON.stringify(QUIZ[c.id + '/' + l.slug]))}"></section>` : ''}
      <section class="task" aria-labelledby="task-h"><h2 id="task-h">Your challenge</h2><p>${l.task}</p></section>
      ${l.solution ? `<p class="clue-row"><button id="clue-btn" class="btn small" type="button">${ICON.bulb}<span>Give me a clue</span></button></p>
      <div id="clue" class="coach" aria-live="polite" hidden></div>
      <details class="hint"><summary>Show a possible answer</summary><pre><code>${esc(l.solution)}</code></pre></details>` : ''}
      <div id="result" class="result" role="status" aria-live="polite" hidden></div>
      <div class="ad-slot" data-slot="lesson"></div>
      <nav class="pager" aria-label="Lesson navigation">
        ${prev ? `<a class="btn" href="${prev.slug}.html">${ICON.back} Previous</a>` : `<a class="btn" href="index.html">${ICON.back} All lessons</a>`}
        ${next ? `<a class="btn primary" data-go href="${next.slug}.html">${ICON.lock}<span>${next.lv > l.lv ? 'Go to level ' + next.lv : 'Next lesson'}</span> ${NUDGE()}</a>` : `<a class="btn primary" data-go href="../badges/${c.id}.html">${ICON.lock}<span>See my badge</span> ${NUDGE()}</a>`}
      </nav>
      <section class="doubts" data-lesson="${c.id}/${l.slug}" hidden></section>
      <section class="more"><h2>All ${esc(c.name)} lessons</h2><ol>
        ${c.lessons.map((x, j) => `<li>${j === i ? `<a href="${x.slug}.html" data-lesson-id="${c.id}/${x.slug}" aria-current="page">${esc(x.title)}</a>` : `<a href="${x.slug}.html" data-lesson-id="${c.id}/${x.slug}">${esc(x.title)}</a>`}</li>`).join('')}
      </ol></section>
    </article>
    <div class="wb-side">${c.soft ? SCENE : workbench(l.mode || c.mode, ({ python: 'Python editor', sql: 'SQL editor', pg: 'PostgreSQL editor', ts: 'TypeScript editor', js: 'JavaScript editor' })[l.mode || c.mode] || (c.mode === 'web' && ['html', 'css', 'javascript'].includes(c.id) ? 'HTML, CSS and JavaScript editor' : c.name + ' editor'))}</div>
  </div>
  <script id="wb-data" type="application/json">${jsonScript(cfg)}</script>
  <script id="order" type="application/json">${jsonScript(order)}</script>
</div>`;
      const ld = [
        {
          '@context': 'https://schema.org', '@type': 'LearningResource', name: l.title, description: l.desc, inLanguage: 'en',
          educationalLevel: LVE[l.level || 0], learningResourceType: 'Interactive lesson', isAccessibleForFree: true,
          teaches: `${c.name}: ${l.title}`, isPartOf: { '@type': 'Course', name: `${c.name} ${kind}`, provider },
          dateModified: TODAY, publisher: provider
        },
        crumbsLD([['Home', ''], [c.name, `${c.id}/index.html`], [l.title, `${c.id}/${l.slug}.html`]])
      ];
      write(`${c.id}/${l.slug}.html`, layout({
        file: `${c.id}/${l.slug}.html`, depth: 1,
        title: `${l.title}: ${c.name} ${kind} | ${SITE.name}`,
        desc: l.desc, body: bodyHtml, ld, scripts: c.soft ? ['scene.js', 'doubts.js', 'app.js'] : ['editor.js', 'runner.js', 'workbench.js', 'anim.js', 'doubts.js', 'app.js'], styles: (c.soft ? ['scene.css'] : []).concat('practice.css'), active: c.id
      }));
    });
  });
}

// ---------- One badge page for every course ----------
// Six short lesson titles, spread over the whole course: "what was covered"
function topics(c) {
  const t = c.lessons.map((l) => ({ title: l.title.replace(/\s*\([^)]*\)/g, '') })).filter((l) => l.title.length <= 27 && !/project|^(your first|what is|why )/i.test(l.title)), n = Math.min(6, t.length);
  return Array.from({ length: n }, (_, i) => t[Math.floor((i + .5) * t.length / n)].title);
}
const LI = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.500 3.200a2.100 2.100 0 1 1 0 4.200 2.100 2.100 0 0 1 0-4.200zM2.700 9h3.600v11.800H2.700zM9 9h3.500v1.600c.6-1 1.800-1.900 3.600-1.900 3.500 0 4.200 2.200 4.200 5.200v6.900h-3.600v-6.100c0-1.500-.1-3.100-2-3.100-2 0-2.100 1.500-2.100 3v6.200H9z"/></svg>';
function badges() {
  const LV = ['', 'Basics', 'Intermediate', 'Advanced'];
  COURSES.forEach((c) => {
    const data = { course: c.name, course_id: c.id, mark: c.badge, levels: c.levels, lessons: c.lessons.length, topics: topics(c), ids: c.lessons.map((l) => l.slug), url: `${SITE.url}/badges/${c.id}.html`, li: LI };
    const covered = Array.from({ length: c.levels }, (_, n) => { const some = c.lessons.filter((l) => l.lv === n + 1); return `<li><b>Level ${n + 1} <small>${LV[c.stage(n + 1)]}</small></b><span>${some.map((l) => esc(l.title)).join(', ')}</span></li>`; }).join('');
    write(`badges/${c.id}.html`, layout({
      file: `badges/${c.id}.html`, depth: 1, title: `${c.name} badge | ${SITE.name}`, noindex: true, badge: true, image: `assets/badges/${c.id}.jpg`,
      desc: `All ${c.levels} levels and ${c.lessons.length} lessons of ${c.name}, from the basics to advanced, finished on ${SITE.name}. Every lesson ends with ${c.soft ? 'situations that have to be solved' : 'a coding task that has to work'}.`,
      body: `<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <a href="../${c.id}/index.html">${esc(c.name)}</a> / <span>Badge</span></nav>
  <div class="bd"><div class="bd-stage"><div class="bd-card" id="badge"><canvas width="1200" height="630" role="img" aria-label="The ${esc(c.name)} badge"></canvas></div></div><div class="bd-side" id="badge-side"><h1>${esc(c.name)} badge</h1></div></div>
  <section class="bd-cover" aria-labelledby="bd-c"><h2 id="bd-c">What this badge covers</h2><ol>${covered}</ol></section>
  <script id="badge-data" type="application/json">${jsonScript(data)}</script>
</div>`, ld: [], scripts: ['app.js', 'badge.js']
    }));
  });
}

// ---------- Online compiler pages ----------
function compilers() {
  // all compilers on one page
  write('online-compilers.html', layout({ file: 'online-compilers.html', depth: 0, title: `Online Compilers for ${COMPILERS.length} Languages | ${SITE.name}`, desc: 'Write and run Python, Java, C, C++, JavaScript, SQL, PHP and more in your browser. Free, no installation.', scripts: ['app.js'], ld: [],
    body: `<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <span>Online compilers</span></nav><div class="page-head"><h1>Online compilers</h1><p class="lede">Choose a language, write your code and press Run. Nothing to install, no account needed.</p></div><ul class="cc-grid">${COMPILERS.map((c) => { const k = byId(c.related[0]) || {}; return `<li><a href="${c.slug}.html"><span class="badge" aria-hidden="true">${esc(k.badge && k.short.toLowerCase().startsWith(c.name.toLowerCase().slice(0, 3)) ? k.badge : c.name.slice(0, 3))}</span><span><b>${esc(c.name)}</b><small>Open the editor</small></span>${ICON.arrow}</a></li>`; }).join('')}</ul></div>` }));
  COMPILERS.forEach((t) => {
    const cfg = { id: null, key: t.slug, mode: t.mode, lang: t.lang, runtime: t.runtime, file: t.file, starter: t.starter, expect: null, nextHref: null };
    const related = t.related.map((id) => COURSES.find((c) => c.id === id)).filter(Boolean)
      .map((c) => `<a class="btn small" href="${c.id}/index.html">${esc(c.name)} course</a>`).join('');
    const body = `
<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <span>${esc(t.h1)}</span></nav>
  <div class="page-head"><h1>${esc(t.h1)}</h1><p class="lede">${esc(t.desc)}</p></div>
  <nav class="switch" aria-label="Choose a tool">${COMPILERS.map((x) => `<a href="${x.slug}.html"${x.slug === t.slug ? ' aria-current="page"' : ''}>${esc(x.name)}</a>`).join('')}</nav>
  <div class="tool-page">
    ${workbench(t.mode, `${t.name} editor`)}
    <div class="prose">
      ${t.intro.map((p) => `<p>${p}</p>`).join('')}
      <h2>How to use it</h2>
      <ol>${t.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      <div class="ad-slot" data-slot="tool"></div>
      <h2>Frequently asked questions</h2>
      <div class="faq">${t.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>
      <h2>Learn it step by step</h2>
      <div class="related">${related}</div>
    </div>
  </div>
  <script id="wb-data" type="application/json">${jsonScript(cfg)}</script>
</div>`;
    const ld = [
      { '@context': 'https://schema.org', '@type': 'WebApplication', name: t.h1, url: `${SITE.url}/${t.slug}.html`, description: t.desc, applicationCategory: 'DeveloperApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
      crumbsLD([['Home', ''], [t.h1, `${t.slug}.html`]])
    ];
    write(`${t.slug}.html`, layout({
      file: `${t.slug}.html`, depth: 0, title: `${t.title} | ${SITE.name}`, desc: t.desc, body, ld,
      scripts: ['editor.js', 'runner.js', 'workbench.js', 'app.js']
    }));
  });
}


// ---------- Learn AI hub page (landing page for AI searches) ----------
function learnAi() {
  const stages = [
    ['Python first', 'python', 'Every AI library is written for Python. Learn variables, loops, functions, lists and dictionaries.'],
    ['Data skills', 'data', 'NumPy and Pandas let you load, clean and summarise the data that models learn from.'],
    ['Databases and APIs', 'sql', 'AI apps read data with SQL and talk to models through REST APIs.'],
    ['How machine learning works', 'ai-basics', 'Build regression, gradient descent, k-nearest neighbours and a neuron from scratch.'],
    ['Generative AI development', 'genai', 'Tokens, embeddings, retrieval (RAG), prompt design, evaluation and safety.']
  ];
  const faq = [
    { q: 'How do I learn AI from scratch?', a: 'Start with Python, then learn data skills with NumPy and Pandas, then machine learning basics, and finally generative AI topics such as prompts and retrieval. Each step on this page is a free course with a live editor.' },
    { q: 'Do I need maths to learn AI?', a: 'Basic school maths is enough to begin. The lessons explain mean, slope and distance in simple words and show them as short programs.' },
    { q: 'Is it free?', a: 'Yes. Every lesson and every editor on LearnCodeLab is free. A free account saves your progress.' },
    { q: 'What is the difference between AI, machine learning and generative AI?', a: 'AI is the big field of making computers act smart. Machine learning is the part where computers learn rules from data. Generative AI is machine learning that creates new text, images or code, such as chatbots.' }
  ];
  const body = `
<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <span>Learn AI</span></nav>
  <div class="page-head"><h1>Learn AI and Machine Learning, Free</h1>
  <p class="lede">A clear path from your first line of Python to building with generative AI. Every step has short lessons, a live editor and a small challenge.</p></div>
  <div class="road" style="max-width:760px"><ul>
  ${stages.map((st, i) => { const c = COURSES.find((x) => x.id === st[1]); return `<li><a href="${c.id}/index.html" data-c="${c.id}" data-total="${c.lessons.length}"><b>${i + 1}. ${esc(st[0])}</b><small>${esc(st[2])}</small><em>${c.lessons.length} lessons</em></a></li>`; }).join('')}
  </ul></div>
  <div class="prose">
    <h2>What an AI developer needs to know</h2>
    <p>The same few skills appear again and again in AI engineering roadmaps: programming in Python, working with data, understanding how models learn, using language model APIs, retrieving documents with embeddings, and keeping applications safe and tested. This path follows that order, one small idea at a time.</p>
    <div class="ad-slot" data-slot="tool"></div>
    <h2>Frequently asked questions</h2>
    <div class="faq">${faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>
    <p><a class="btn primary" href="python/index.html">Start with Python</a> <a class="btn" href="ai-engineer.html">See the AI Engineer roadmap</a></p>
  </div>
</div>`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    crumbsLD([['Home', ''], ['Learn AI', 'learn-ai.html']])
  ];
  write('learn-ai.html', layout({ file: 'learn-ai.html', depth: 0, title: `Learn AI and Machine Learning Free: Step by Step Path | ${SITE.name}`, desc: 'Learn AI from zero with a free step by step path: Python, NumPy and Pandas, machine learning, and generative AI with a live code editor.', body, ld, scripts: ['app.js'] }));
}


// ---------- AI Engineer roadmap ----------
function aiEngineer() {
  const stages = AI_ROAD.map((s) => ({ title: s.title, why: s.why, items: s.items.filter((x) => has(x[0])).map((x) => ({ c: byId(x[0]), text: x[1] })) }));
  const total = [...new Set(stages.flatMap((s) => s.items.map((x) => x.c.id)))];
  const lessons = total.reduce((n, id) => n + byId(id).lessons.length, 0);
  const faq = [
    { q: 'What does an AI engineer do?', a: 'An AI engineer builds products that use AI models. They call or run a model, give it the right data, check its answers, and put the finished app online for people to use.' },
    { q: 'Do I have to learn everything on this page?', a: 'No. Python, SQL, basic data skills, one machine learning library, generative AI and one way to deploy are enough for a first project. Learn the rest when a project needs it.' },
    { q: 'Do I need a degree or advanced maths?', a: 'Not to start. School maths is enough for the first stages, and the Maths for AI course explains the rest with short programs. Some research jobs do ask for a degree.' },
    { q: 'How long does it take?', a: `It depends on your time. This roadmap has ${lessons} short lessons of about ten minutes each. Building your own small projects along the way takes longer and teaches the most.` },
    { q: 'Should I learn PyTorch or TensorFlow?', a: 'Start with PyTorch, because most new research code and open models use it. Learn TensorFlow and Keras when a job or an existing project uses them.' }
  ];
  const body = `
<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <span>AI Engineer roadmap</span></nav>
  <div class="page-head"><h1>AI Engineer roadmap</h1>
  <p class="lede">Everything an AI engineer needs, in the order that makes sense: ${total.length} free courses in five stages. Start at the top and go one lesson at a time.</p>
  <div class="cta"><a class="btn primary" href="python/index.html">Start with Python ${NUDGE()}</a></div>
  <div class="road-bar"><div class="progress"><i></i></div><span>0 of ${lessons} lessons done</span></div></div>
  <ol class="road">${stages.map((s, i) => `<li><div class="stage-info"><h2>${i + 1}. ${esc(s.title)}</h2><p>${esc(s.why)}</p></div><ul>${s.items.map((x) => `<li><a href="${x.c.id}/index.html" data-c="${x.c.id}" data-total="${x.c.lessons.length}"><b>${esc(x.c.name)}</b><small>${esc(x.text)}</small><em>${x.c.lessons.length} lessons</em></a></li>`).join('')}</ul></li>`).join('')}</ol>
  <div class="prose">
    <h2>How to use this roadmap</h2>
    <p>Finish stage 1 for Python and SQL, then move to stage 2. After stage 3, build one small project of your own, such as a price predictor. After stage 4, build a chatbot that answers from your own notes. In stage 5, put that chatbot online. Two finished projects say more than ten half-read courses.</p>
    <div class="ad-slot" data-slot="tool"></div>
    <h2>Questions people ask</h2>
    <div class="faq">${faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>
  </div>
</div>`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'ItemList', name: 'AI Engineer roadmap', itemListElement: total.map((id, i) => ({ '@type': 'ListItem', position: i + 1, name: byId(id).name, url: `${SITE.url}/${id}/index.html` })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    crumbsLD([['Home', ''], ['AI Engineer roadmap', 'ai-engineer.html']])
  ];
  write('ai-engineer.html', layout({ file: 'ai-engineer.html', depth: 0, title: `AI Engineer Roadmap: What to Learn, in Order (Free) | ${SITE.name}`, desc: 'A free step by step AI engineer roadmap: Python, SQL, data, machine learning, PyTorch, LLM APIs, RAG, agents, FastAPI, vector databases and Docker.', body, ld, scripts: ['app.js'] }));
}

function searchIndex() {
  const rows = [],  cut = (t) => { const x = stripTags(t); return x.length > 120 ? x.slice(0, 117).replace(/\s+\S*$/, '') + '…' : x; };
  // words people type that are not in the title
  const KEYS = { html: 'web development website webpage beginner', css: 'web development website style design', javascript: 'web development website frontend', 'ai-basics': 'chatgpt artificial intelligence beginner', dsa: 'dsa leetcode algorithms coding interview', bash: 'linux terminal shell command line', git: 'version control', powerbi: 'tableau looker dashboard', python: 'beginner first language', excel: 'spreadsheet google sheets', oop: 'oops oop', dl: 'neural network', cybersec: 'cybersecurity hacking', 'ethical-hacking': 'cybersecurity penetration testing kali' };
  const LKEYS = { 'css/flexbox': 'centre a div align middle', 'css/grid': 'layout columns', 'react/state': 'hooks usestate', 'react/effects': 'hooks useeffect', 'nodejs/async-await': 'promise', 'rest-api/async-await': 'promise' };
  COURSES.forEach((c) => rows.push([c.name, 0, `${c.id}/index.html`, c.short + ' ' + CATEGORY_OF[c.id] + (KEYS[c.id] ? ' ' + KEYS[c.id] : ''), c.tagline, 0, c.badge]));
  CAREER.search.forEach((r) => rows.push(r));
  rows.push(['AI Engineer roadmap', 4, 'ai-engineer.html', 'plan', 'Every AI course in five stages', 'plum', 'AI'], ['Learn AI', 4, 'learn-ai.html', 'machine learning', 'From your first line of Python to generative AI', 'plum', 'AI']);
  rows.push(['Interview practice', 4, 'practice/index.html', 'leetcode dsa coding aptitude reasoning questions tcs infosys wipro cognizant accenture capgemini zoho amazon placement campus interview crack', 'Coding, SQL, aptitude and reasoning', 'plum', 'IV']);
  require('./topics').GROUPS.forEach((g) => { rows.push([g.name, 4, `${g.id}/index.html`, 'placement campus test exam interview', 'Short lessons with solved examples', 'plum', 'IV']); g.list.forEach((t) => rows.push([t.name.replace(/^./, (c) => c.toUpperCase()), 4, t.href, g.name + ' placement test tricks questions', cut(t.idea), 'plum', 'IV'])); });
  COMPILERS.forEach((t) => rows.push([t.h1, 3, `${t.slug}.html`, t.name + ' compiler editor', 'Write and run code in your browser', 'blue', '>_']));
  COURSES.forEach((c) => c.lessons.forEach((l) => rows.push([l.title, 1, `${c.id}/${l.slug}.html`, c.name, cut(l.desc), l.lv, c.badge].concat(LKEYS[`${c.id}/${l.slug}`] ? [LKEYS[`${c.id}/${l.slug}`]] : []))));
  rows.push(['Software Engineer: build your own path', 2, 'careers/software-engineer.html', 'full stack developer programmer backend frontend roadmap', 'Choose your language, database and tools', 'blue', 'SE']);
  // what belongs to a course: its tool, jobs, comparison. Shown under the first result.
  const rel = {};
  COURSES.forEach((c) => {
    const t = COMPILERS.find((x) => x.related[0] === c.id || x.related.includes(c.id) && x.name.toLowerCase() === c.short.toLowerCase()), jobs = CAREER.ROLES.filter((r) => r.name.toLowerCase().split(/[ /]/).some((w) => w.length > 2 && c.short.toLowerCase().split(/[ .]/)[0] === w) || (r.levels.b.courses[0] === c.id && r.levels.i.courses.length < 6)).slice(0, 2);
    rel[c.id] = [t && [t.h1, `${t.slug}.html`]].concat(jobs.map((r) => [r.name, `careers/${r.id}.html`]), CAREER.compareFor(c.id).map((x) => [x.short, `compare/${x.id}.html`]).slice(0, 1)).filter(Boolean);
  });
  write('assets/search-index.js', 'window.CN_SEARCH=' + JSON.stringify(rows) + ';window.CN_RELATED=' + JSON.stringify(rel) + ';\n');
  // The words inside every page, the most telling ones first. Loaded after the first index, so the window opens at once.
  const stop = new Set('the and for that this with you are not from but can its has have was all one two your they them then than when what which who how why will would should could into out use used uses using get gets got make makes made only also very more most some any each other same here there where does did done do is it in on of to a an as at be by or if so no we he she his her our their my me i up down over under about after before again just now new old like want need needs see show shows look looks let put say says said write writes read run runs give gives take takes work works because without within between both many much few first second last next step steps lesson lessons course courses challenge solution result code example examples free page home learncodelab level levels sign start back previous stuck possible editor reset ctrl enter ready loading quick check wrong right correct another press run change'.split(' '));
  const words = (h) => stripTags(h.replace(/<(script|style|nav|header|footer)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/&[a-z#0-9]+;/g, ' ').toLowerCase().match(/[a-z][a-z0-9+#]*(?:[._-][a-z0-9]+)*/g) || [];
  const docs = rows.map((r) => { const m = {}, h = fs.readFileSync(path.join(OUT, r[2].split('#')[0]), 'utf8'), main = r[1] === 1 ? (h.match(/<article[\s\S]*?(?=<section class="more")/) || [''])[0] : (h.match(/<main[\s\S]*<\/main>/) || [''])[0]; words(main).forEach((w) => { if (w.length > 2 && w.length < 26 && !stop.has(w)) m[w] = (m[w] || 0) + 1; }); return m; });
  const df = {}; docs.forEach((m) => Object.keys(m).forEach((w) => { df[w] = (df[w] || 0) + 1; }));
  const text = docs.map((m, i) => { const known = new Set(words(rows[i][0] + ' ' + rows[i][4])); return Object.keys(m).filter((w) => !known.has(w)).map((w) => [w, (1 + Math.log(m[w])) * Math.log(docs.length / df[w])]).sort((a, b) => b[1] - a[1]).slice(0, rows[i][1] === 1 ? 70 : 50).map((x) => x[0]).join(' '); });
  write('assets/search-text.js', 'window.CN_TEXT=' + JSON.stringify(text) + ';\n');
}

// ---------- My progress page ----------
function dashboard() {
  const map = {};
  COURSES.forEach((c) => { map[c.id] = c.lessons.map((l) => ({ id: `${c.id}/${l.slug}`, title: l.title, lv: l.lv, href: `${c.id}/${l.slug}.html` })); });
  const rows = COURSES.map((c) => `
    <li><a class="course-row" href="${c.id}/index.html" data-course="${c.id}" data-total="${c.lessons.length}">
      ${badge(c)}
      <span><h3>${esc(c.name)}</h3><p data-progress-label>${c.lessons.length} lessons</p><p data-next></p><div class="progress"><i></i></div></span>
    </a></li>`).join('');
  const body = `
<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <span>My progress</span></nav>
  <div class="page-head"><h1>My progress</h1><p class="lede own">Your city, your numbers, and what comes next.</p><p class="lede only-out">Sign in to see your finished lessons, your levels and your badges.</p></div>
  <a class="goal own" id="goal" hidden href="careers/index.html"><span><small>Your goal</small><b></b></span><span class="progress"><i></i></span><em></em></a>
  <div id="mine" class="own"></div>
  <div class="sum own" id="dash-summary" hidden><b data-sum="lessons">0</b><b data-sum="courses">0</b><b data-sum="percent">0%</b></div>
  <section id="badges" class="own" hidden aria-labelledby="bg-h"><h2 class="sec-title" id="bg-h">Your badges</h2><ul class="my-badges"></ul></section>
  <h2 class="sec-title own">Your courses</h2>
  <ul class="course-list own">${rows}</ul>
  <section id="account" class="account" aria-labelledby="acc-h"><h2 id="acc-h">Your account</h2><div id="account-body"></div></section>
  <script id="course-map" type="application/json">${jsonScript(map)}</script>
  <script id="group-map" type="application/json">${jsonScript(Object.fromEntries(CATEGORIES.map(([n, ids]) => [n, ids.filter(has)])))}</script>
  <script id="goal-map" type="application/json">${jsonScript(Object.assign({ 'software-engineer': ['Software Engineer', CAREER.seCourses()] }, Object.fromEntries(CAREER.ROLES.map((r) => [r.id, [r.name, [...new Set(Object.values(r.levels).flatMap((l) => l.courses))]]]))))}</script>
</div>`;
  write('dashboard.html', layout({ file: 'dashboard.html', depth: 0, title: `My Progress | ${SITE.name}`, desc: 'See which lessons you have finished on LearnCodeLab and pick up where you left off.', body, ld: [], styles: ['trainer.css', 'mine.css'], scripts: ['trainer.js', 'app.js', 'mine.js'], noindex: true }));
}

// ---------- About / Privacy / 404 ----------
function legal() {
  write('about.html', layout({
    file: 'about.html', depth: 0, title: `About ${SITE.name}`, desc: `About ${SITE.name}, a free place to learn coding with interactive lessons and online compilers.`,
    body: `<div class="wrap"><div class="page-head prose"><h1>About ${esc(SITE.name)}</h1>
<p>${esc(SITE.name)} is a free website for learning to code. Every lesson has a real code editor next to it, so you learn by trying things instead of only reading.</p>
<p>All lesson text and challenges are written for this site. The editors run in your own browser, so your code stays on your device.</p>
<h2>Contact</h2><p>Questions or corrections? Email <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>.</p></div></div>`,
    scripts: ['app.js']
  }));
  write('privacy.html', layout({
    file: 'privacy.html', depth: 0, title: `Privacy Policy | ${SITE.name}`, desc: `How ${SITE.name} handles data, cookies and advertising.`,
    body: `<div class="wrap"><div class="page-head prose"><h1>Privacy policy</h1>
<p><em>Last updated: 25 December 2026</em></p>
<h2>Your code</h2><p>Code you type in the editors runs in your browser. We do not receive it. A copy of your latest code and your lesson progress is saved in your browser's local storage so you can come back later. You can clear it any time in your browser settings.</p>
<h2>Accounts</h2><p>You can look around, read guides and use the online compilers without an account. Opening a course asks for a free account. With an account we store your name, your email address, the lessons you have finished and the skills and goals you ticked, with our database provider Supabase. If you choose Continue with Google, Google gives us your name, your email address and the address of your profile picture. We do not get your Google password or access to your mail, files or contacts. Email passwords are handled by Supabase and we never see them. We do not sell or share your data. You can delete your account yourself at any time on the page <a href="dashboard.html#account">My progress</a>. Your name, email, progress and badges are then deleted at once. When you sign out, your progress is removed from the browser you used.</p>
<h2>Interview practice and college plans</h2><p>When you join the plan of your college, we store which college you belong to. The head of that college and the trainer of your class can then see your name, your email address, which lessons, questions and mock tests you finished, when you were on the site and for how long, and which lesson is open at that moment. For this we store the first and last minute and the time on the site for each day, only for members of a college. They cannot see your code. You can leave the college at any time on the page <a href="college.html">My college</a>. When you or your college ask for a plan, we store what you write in the form (plan, name, college, email, phone, number of students, message) to answer you.</p>
<h2>Doubts</h2><p>When you ask or answer below a lesson, other signed-in learners see your text and your first name. They never see your email. Please do not write private things there. You can delete your texts yourself, and they are deleted together with your account. Texts that three people report are hidden until we have checked them.</p>
<h2>Badges</h2><p>When you finish a course you can make a badge. It shows the name you choose, the course and the date. Only people who have the link of your badge can open it. The link stops working when you delete your account. The buttons for LinkedIn, WhatsApp, X and Facebook only open these sites when you press them.</p>
<h2>Third-party services</h2><p>We load fonts from Google Fonts, the Continue with Google button from Google when a sign-in window opens, and the code editor and language runtimes from the jsDelivr content network (or from unpkg, if jsDelivr does not answer). A few lessons call a public practice API (jsonplaceholder.typicode.com) or install a Python package from PyPI when you press Run. The study planner works in your browser. Only when you put your plan into Google Calendar or Microsoft Outlook, the study days are sent there. You sign in at Google or Microsoft, so we never see your password. The permission stays in the open page and is gone when you close it, and we do not read your other events. These services may receive your IP address when your browser fetches those files.</p>
<h2>Counting visits</h2><p>We use Google Analytics to see how many people visit, which pages they read, from which country and city, and with which kind of device. For this Google sets cookies and receives your IP address. We do not send your name, your email or your code. In the European Union, the United Kingdom and Switzerland we do not use these cookies. You can block it in every browser with the <a href="https://tools.google.com/dlpage/gaoptout">Google Analytics opt-out</a>. The pages My progress, My college, the owner page and the badge pages are not counted.</p>
<h2>Advertising</h2><p>${SITE.name} is free, and we plan to pay for it with ads. When ads are shown:</p>
<ul><li>Third-party vendors, including Google, use cookies to show ads based on your earlier visits to this site or other sites.</li>
<li>Google's advertising cookies let Google and its partners show you ads based on your visits to this site and other sites on the internet.</li>
<li>You can turn off personalised ads in <a href="https://www.google.com/settings/ads">Google Ads Settings</a>. You can also turn off personalised ads of many other companies at <a href="https://www.aboutads.info">aboutads.info</a>.</li></ul>
<h2>Contact</h2><p>Email <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a> with any privacy question.</p></div></div>`,
    scripts: ['app.js']
  }));
  write('connect.html', layout({
    file: 'connect.html', depth: 0, title: `Calendar | ${SITE.name}`, desc: 'This window closes by itself.', noindex: true, scripts: ['connect.js'],
    body: `<div class="wrap"><div class="page-head"><h1>Your calendar</h1><p class="lede" id="cn-say" role="status">One moment\u2026</p></div></div>`
  }));
  write('404.html', layout({
    file: '404.html', depth: 0, title: `Page not found | ${SITE.name}`, desc: 'This page could not be found.', noindex: true,
    body: `<div class="wrap"><div class="page-head"><h1>That page does not exist</h1><p class="lede">It may have moved. Try the course list instead.</p><a class="btn primary" href="index.html#courses">See all courses</a></div></div>`
  }));
}

// ---------- Careers, comparisons, guides, plans ----------
const CAREER = require('./career/pages')({ layout, write, esc, ICON, NUDGE, byId, SITE, crumbsLD, provider, TODAY, COURSES, jsonScript });

// ---------- Interview practice, owner page, college page ----------
const TOPICS = require('./topics');
const PRACTICE = require('./practice')({ layout, write, esc, ICON, NUDGE, SITE, crumbsLD, provider, jsonScript });

// ---------- Run ----------
// Your keys live in assets/config.js and assets/google-id.js. Git ignores both files (see .gitignore), so they are never pushed.
// On GitHub the build takes them from the repository's secrets instead: SUPABASE_URL, SUPABASE_KEY, GOOGLE_CLIENT_ID, RUNNER_URL.
const KEYS = (() => {
  const A = (f) => path.join(ROOT, 'assets', f), read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''), val = (t, k) => (t.match(new RegExp(k + `\\s*[:=]\\s*['"]([^'"]*)['"]`)) || [])[1] || '';
  for (const n of ['config', 'google-id']) if (!fs.existsSync(A(n + '.js'))) fs.copyFileSync(A(n + '.example.js'), A(n + '.js'));
  // typed into the finished site by mistake? Keep them: copy them back before the build replaces that folder.
  let cf = read(A('config.js')); const c2 = read(path.join(OUT, 'assets', 'config.js')), g2 = read(path.join(OUT, 'assets', 'google-id.js'));
  for (const k of ['SUPABASE_URL', 'SUPABASE_KEY', 'RUNNER_URL']) if (!val(cf, k) && val(c2, k)) { cf = cf.replace(new RegExp(`(${k}\\s*:\\s*)['"][^'"]*['"]`), (m, x) => x + `'${val(c2, k)}'`); fs.writeFileSync(A('config.js'), cf); console.log(`Kept ${k} from site/assets/config.js`); }
  if (!val(read(A('google-id.js')), 'CLIENT_ID') && val(g2, 'CLIENT_ID')) { fs.writeFileSync(A('google-id.js'), g2); console.log('Kept the Google Client ID from site/assets/google-id.js'); }
  const E = process.env, out = { SUPABASE_URL: E.SUPABASE_URL || val(cf, 'SUPABASE_URL'), SUPABASE_KEY: E.SUPABASE_KEY || val(cf, 'SUPABASE_KEY'), RUNNER_URL: E.RUNNER_URL || val(cf, 'RUNNER_URL'), GOOGLE_CLIENT_ID: E.GOOGLE_CLIENT_ID || val(read(A('google-id.js')), 'CLIENT_ID') };
  // A secret key in a web page would give everybody full access to the database. So the build stops.
  const role = (k) => { try { return JSON.parse(Buffer.from(k.split('.')[1], 'base64url')).role; } catch (e) { return ''; } };
  for (const [k, v] of Object.entries(out)) if (/^sb_secret_|^GOCSPX-/i.test(v) || role(v) === 'service_role') { console.error(`\nSTOPPED: ${k} is a SECRET key. It must never be in a website.\nMake a new secret key where you got it, throw this one away, and use the publishable key (sb_publishable_...) or the Google Client ID.\n`); process.exit(1); }
  return out;
})();
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(ROOT, 'assets'), path.join(OUT, 'assets'), { recursive: true, filter: (f) => !f.endsWith('.example.js') });
if (KEYS.SUPABASE_URL && KEYS.SUPABASE_KEY) fs.writeFileSync(path.join(OUT, 'assets', 'config.js'), `window.CN_CONFIG = {\n  SUPABASE_URL: '${KEYS.SUPABASE_URL}',\n  SUPABASE_KEY: '${KEYS.SUPABASE_KEY}',\n  RUNNER_URL: '${KEYS.RUNNER_URL}'\n};\n`);
if (KEYS.GOOGLE_CLIENT_ID) fs.writeFileSync(path.join(OUT, 'assets', 'google-id.js'), `window.CN_GOOGLE_CLIENT_ID = '${KEYS.GOOGLE_CLIENT_ID}';\n`);
home(); courses(); badges(); compilers(); learnAi(); aiEngineer(); CAREER.run(); PRACTICE.run(); TOPICS.pages({ layout, write, esc, ICON, NUDGE, SITE, crumbsLD }); dashboard(); legal(); searchIndex();

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${TODAY}</lastmod><priority>${u.pri}</priority></url>`).join('\n') + `\n</urlset>\n`);
// When GitHub publishes the site, the links inside the pages are the clean ones too
if (process.env.GITHUB_ACTIONS || process.env.CLEAN_LINKS) {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    const f = path.join(d, e.name); if (e.isDirectory()) return e.name === 'assets' ? 0 : walk(f); if (!/\.html$/.test(e.name)) return;
    const t = fs.readFileSync(f, 'utf8'), n = t.replace(/(<a\b[^>]*? href=")([^":?#]*\.html)([?#][^"]*)?"/g, (m, a, u, z) => fs.existsSync(path.join(d, u)) ? a + (clean(u) || './') + (z || '') + '"' : m);
    if (n !== t) fs.writeFileSync(f, n);
  });
  walk(OUT);
}
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
// ads.txt is made from SITE.adsense. If you use more ad companies, put all the lines in a file called ads.txt next to README.md: then that file is used.
write('ads.txt', fs.existsSync(path.join(ROOT, 'ads.txt')) ? fs.readFileSync(path.join(ROOT, 'ads.txt'), 'utf8') : SITE.adsense ? `google.com, ${SITE.adsense.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n` : '# No ads yet\n');

// The database file: the number of lessons of each course is filled in, so the database can check a badge.
fs.mkdirSync(path.join(ROOT, 'supabase'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'supabase', 'schema.sql'), fs.readFileSync(path.join(__dirname, 'schema.template.sql'), 'utf8').replace('__SIZES__', COURSES.map((c) => `('${c.id}', ${c.lessons.length})`).join(', ')));

console.log(`Built ${urls.length} pages into ${OUT}`);
