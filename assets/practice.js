/* Interview practice: the list of questions (index.html) and the page where one is solved (solve.html). */
(function () {
  var P = window.CNProgress, D = JSON.parse(document.getElementById('iv-data').textContent), LV = D.levels, SETS = D.sets, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function btn(c, x, fn) { var b = el('button', c, x); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function md(s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
  function toast(t) { document.dispatchEvent(new CustomEvent('cn:toast', { detail: t })); }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  function solved(slug) { return P.isDone('@iv/' + slug); }
  var KINDS = [['code', 'Coding'], ['sql', 'SQL'], ['out', 'What does it print?'], ['apt', 'Aptitude'], ['reas', 'Reasoning'], ['comp', 'Computer basics'], ['eng', 'Grammar and communication'], ['proj', 'Projects']];
  function kind(q) { var t = q.topic; return q.kind === 'sql' ? 'sql' : /^Project/.test(t) ? 'proj' : q.kind !== 'pick' ? 'code' : /^Output/.test(t) ? 'out' : /^Apt/.test(t) ? 'apt' : /^Reas/.test(t) ? 'reas' : /^Eng/.test(t) ? 'eng' : 'comp'; }
  function bare(q) { return q.kind === 'pick' || /^Project/.test(q.topic) ? q.topic.replace(/^[^:]+: /, '').replace(/^./, function (c) { return c.toUpperCase(); }) : q.topic; }
  function testText(s) { return (s.quick ? s.quick + ' short questions and ' : '') + s.test[0].length + (s.quick ? ' coding' : '') + ' questions, ' + s.test[1] + ' minutes'; }
  // companies with a similar test share topics, but every one gets its own part of the short questions
  function part(q) { if (q.h == null) { for (var h = 7, i = 0; i < q.slug.length; i++) h = (h * 31 + q.slug.charCodeAt(i)) % 1000003; q.h = h; } return q.h; }
  function fits(s, q) { if (q.kind === 'pick') return (!s.part || part(q) % s.part[1] === s.part[0]) && s.pick.some(function (p) { return q.topic.indexOf(p) === 0; }) && (q.level < 3 || s.levels.indexOf(q.level) >= 0); return s.levels.indexOf(q.level) >= 0 && s.topics.indexOf(q.topic) >= 0; }
  function mock() { try { return JSON.parse(get('cn:mock') || 'null'); } catch (e) { return null; } }
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';

  /* ================= the list ================= */
  var room = document.getElementById('iv-room');
  if (room) {
    var cf = document.getElementById('code-form'), cm = $('.msg', cf), ci = cf.elements.code, list = null;
    var say = function (t, k) { cm.className = 'msg ' + (k || ''); cm.textContent = t; };
    cf.addEventListener('submit', function (e) {
      e.preventDefault(); var c = ci.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase(); if (c.length < 6) { say('Please type the whole code.', 'err'); ci.focus(); return; }
      if (!P.enabled) { say('Accounts are not switched on yet.', 'err'); return; }
      if (!P.session()) { set('cn:code-wait', JSON.stringify([c, Date.now()])); if (window.CNSign) window.CNSign.open({ title: 'Sign in, then your code opens the questions', text: 'The code belongs to your account, so you can use it on every device.', next: location.href.split('#')[0] }); return; }
      var b = $('button', cf); b.disabled = true; say('Checking\u2026'); P.joinCollege(c).then(function (p) { say('Welcome! You are in the plan of ' + p.college + '.', 'ok'); state(); }, function (er) { say(er.message, 'err'); }).then(function () { b.disabled = false; });
    });
    ci.addEventListener('input', function () { var v = ci.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10); ci.value = v.length > 4 ? v.slice(0, 4) + ' ' + v.slice(4) : v; });
    // Who is this? The college email opens the plan alone when Continue with Google is on. A code works always
    var has = document.getElementById('iv-has'), byMail = document.getElementById('iv-mail'), G = !!String(window.CN_GOOGLE_CLIENT_ID || '').trim();
    var showCode = function () { cf.hidden = false; has.hidden = true; has.setAttribute('aria-expanded', 'true'); };
    var gate = function (p) {
      var why = document.getElementById('iv-why'), s = P.session(), t = '', bad = false; byMail.hidden = !!s || !G;
      if (p && p.college && !p.college_on) { t = 'The plan of ' + p.college + ' has ended. Please ask your teacher.'; bad = true; } else if (p && p.full) { t = 'All licences of ' + p.full + ' are used, so you cannot get in at the moment. Please tell your teacher.'; bad = true; }
      else if (p && p.until && p.starts && p.starts > new Date().toISOString().slice(0, 10)) t = 'Your plan starts on ' + date(p.starts) + '. Then the questions open here.'; else if (p && p.until) { t = 'Your plan ended on ' + date(p.until) + '. Write to us if you want to go on.'; bad = true; }
      else if (p && p.known) { t = p.known + ' has a plan, and your email fits. Type the code from your teacher once.'; showCode(); } else if (s) t = 'There is no plan for ' + s.email + '. ' + (G ? 'Sign out and use your college email, or type the code from your teacher.' : 'Type the code from your teacher.');
      else t = G ? 'Continue with your college email. If your college has a plan, the questions open at once.' : 'Your teacher has a code for you. Type it once, then sign in with your college email.'; why.textContent = t; why.className = bad ? 'msg err' : '';
    };
    has.addEventListener('click', function () { showCode(); ci.focus(); }); byMail.addEventListener('click', function () { window.CNSign.open({ title: 'Use your college email', text: 'Press Continue with Google and choose the email of your college.', next: location.href.split('#')[0] }); });
    var hash = function () { if (location.hash === '#iv-code-box') { showCode(); ci.focus({ preventScroll: true }); } }; hash(); window.addEventListener('hashchange', hash);
    var state = function () {
      var p = P.plan(), on = !!(p && p.access); document.getElementById('iv-in').hidden = !on; document.getElementById('iv-code-box').hidden = on || !P.enabled; gate(p); var ps = document.getElementById('plan'); if (ps) ps.hidden = !!(p && p.owner); $('.iv-hero').classList.toggle('in', on); $('.iv-about').hidden = on; $('.iv-comp').hidden = on; document.getElementById('projects').hidden = on;
      var a = $('.iv-hero .btn:not(.primary)'); a.textContent = on ? 'All questions' : 'Get a plan'; a.setAttribute('href', on ? '#all' : '#plan');
      if (on && !list) { room.innerHTML = '<div class="ldr" data-text="Loading the questions"></div>'; if (window.CNLoad) window.CNLoad.fill(room.firstChild); P.ask('iv_list', {}).then(function (r) { all = r; pickAs(AS); }, function () { room.innerHTML = '<p class="db-wait">The questions could not be loaded. Please reload the page.</p>'; }); }
    };
    state(); if (P.session()) P.askPlan(true).then(state); document.addEventListener('cn:plan', state);
    try { var w = JSON.parse(get('cn:code-wait') || 'null'); if (w && P.session()) { set('cn:code-wait', null); if (Date.now() - w[1] < 36e5) { showCode(); ci.value = w[0]; cf.requestSubmit(); } } } catch (e) { /* ignore */ }

    /* the owner can look at the page with the eyes of a student of any plan */
    var all = null, AS = (new URLSearchParams(location.search).get('as') || ''), NAMES = ['basic', 'essential', 'enterprise'];
    var pickAs = function (k) { AS = (P.plan() || {}).owner && NAMES.indexOf(k) >= 0 ? k : ''; list = AS ? all.filter(function (q) { return (q.tier || 1) <= NAMES.indexOf(AS) + 1; }) : all; draw(); };
    var asBar = function () { var b = el('div', 'iv-as'); b.appendChild(el('b', '', 'Look at the page as')); [['', 'Owner']].concat(NAMES.map(function (n) { return [n, n.charAt(0).toUpperCase() + n.slice(1) + ' student']; })).forEach(function (x) { var c = btn('', x[1] + ' (' + all.filter(function (q) { return !x[0] || (q.tier || 1) <= NAMES.indexOf(x[0]) + 1; }).length + ')', function () { pickAs(x[0]); }); c.setAttribute('aria-pressed', AS === x[0] ? 'true' : 'false'); b.appendChild(c); }); return b; };
    var WORD = { apt: 'Percent, ratio, trains, interest and more', reas: 'Series, codes, families, puzzles, pictures', eng: 'Correct sentences, words, polite emails', code: 'Write a program and watch the tests turn green', sql: 'Ask questions to real tables', out: 'Read code and say what it prints', comp: 'Databases, networks, operating systems', proj: 'Build something real, step by step' };
    var PIC = { topic: '<path d="M4 6h16M4 12h16M4 18h10"/><circle cx="19" cy="18" r="1.600"/>', company: '<path d="M5 20V5.500L13 3v17M13 9l6 2v9M3 20h18M8 8.500h2M8 12h2M8 15.500h2M16 14h.500M16 17h.500"/>', surprise: '<path d="M4 7h3.500c5 0 4.500 10 9.500 10h3M4 17h3.500c1.600 0 2.700-1 3.500-2.500M13 9.500C13.800 8 15 7 17 7h3M17.500 4.500L20 7l-2.500 2.500M17.500 14.500L20 17l-2.500 2.500"/>', mock: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 1.800M9.500 3h5M12 3v3"/>' };
    var ORDER = ['apt', 'reas', 'eng', 'code', 'sql', 'out', 'comp', 'proj'], view = null;
    function pic(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + PIC[k] + '</svg>'; }
    function many(n) { return n + (n === 1 ? ' question' : ' questions'); }
    function doneOf(a) { return a.filter(function (q) { return solved(q.slug); }).length; }
    function name1(k) { return KINDS.filter(function (x) { return x[0] === k; })[0][1]; }
    function short(t) { return bare({ topic: t, kind: 'pick' }); }
    // the way through some questions: the next button on the question page follows it
    function walk(name, back, a) { try { sessionStorage.setItem('cn:walk', JSON.stringify({ n: name, b: back, q: a.map(function (q) { return q.slug; }).slice(0, 1500) })); } catch (e) { /* storage blocked */ } }
    function go(name, back, a, q) { walk(name, back, a); location.href = 'solve.html?question=' + (q || a[0]).slug; }
    function plan() { var p = P.plan() || {}; return AS ? { access: true, level: NAMES.indexOf(AS) + 2, plan: AS, college: 'A college', college_on: true, ends_on: '2030-12-31' } : p; }
    function tests() { var p = plan(); return !p.level || p.level > 2; }
    function tile(href, h, t, a, cls) { var e = el('a', 'iv-tile ' + (cls || '')), k = a ? doneOf(a) : 0; e.href = href; e.appendChild(el('b', '', h)); if (t) e.appendChild(el('span', '', t)); if (a) { e.appendChild(el('small', '', (/^Project/.test(a[0] && a[0].topic) && a.length < 20 ? a.length + ' steps' : many(a.length)) + (k ? ', ' + k + ' solved' : ''))); var i = el('i'), u = el('u'); i.appendChild(u); u.style.setProperty('--p', a.length ? k / a.length : 0); e.appendChild(i); } return e; }
    function head(h, t, back) { var d = el('div', 'iv-head'); if (back) { var b = el('a', 'iv-back', back[1]); b.href = back[0]; d.appendChild(b); } d.appendChild(el('h2', '', h)); if (t) d.appendChild(el('p', '', t)); room.appendChild(d); return d; }
    function group(title, kids, cls) { if (title) room.appendChild(el('h3', 'iv-gh', title)); var g = el('div', 'iv-grid ' + (cls || '')); kids.forEach(function (k, i) { k.style.setProperty('--n', Math.min(i, 12)); g.appendChild(k); }); room.appendChild(g); }
    function byTopic(a) { var m = {}; a.forEach(function (q) { (m[q.topic] = m[q.topic] || []).push(q); }); return m; }

    function home() {
      var p = plan(), today = list.filter(function (q) { return q.level < 3; }), day = today[Math.floor(Date.now() / 864e5) * 7 % today.length] || list[0], k = doneOf(list), nm = { basic: 'Basic', essential: 'Essential', enterprise: 'Enterprise' }[p.plan];
      head('What do you want to practise?', p.owner ? 'You are the owner. Everything is open.' : p.college && p.college_on ? p.college + (nm ? ', ' + nm + ' plan' : '') + ', until ' + date(p.ends_on) + '.' : p.until ? 'Your ' + (p.own_plan ? { basic: 'Basic', essential: 'Essential', enterprise: 'Enterprise' }[p.own_plan] + ' ' : '') + 'plan is open until ' + date(p.until) + '.' : '');
      var m = mock(); if (m && m.end > Date.now()) { var g = el('p', 'iv-go'); g.appendChild(document.createTextNode('Your mock test in the style of ' + m.name + ' is still running. ')); var ga = el('a', 'btn small primary', 'Go on'); ga.href = 'solve.html?mock=1&question=' + m.qs[0]; g.appendChild(ga); room.appendChild(g); }
      group('', [['topic', 'By topic', 'Choose one thing, for example Ratio, and get good at it.'], ['company', 'By company', 'Questions in the style of TCS, Zoho, Amazon and more.'], ['mock', 'Mock test', 'Like the real test: a clock, no clues, marks at the end.'], ['surprise', 'Surprise me', 'Mixed questions, one after another.']].map(function (x) { var a = el('a', 'iv-pick'); a.href = '#' + x[0]; a.innerHTML = pic(x[0]) + '<b>' + x[1] + '</b><span>' + x[2] + '</span>'; return a; }), 'four');
      var low = el('div', 'iv-low'), d = el('a', 'iv-day'); d.href = 'solve.html?question=' + day.slug; d.innerHTML = '<small>Question of the day</small><b>' + esc(day.title) + '</b><span>' + LV[day.level - 1] + ' \u00b7 ' + esc(bare(day)) + '</span><em>' + (solved(day.slug) ? 'Solved. Come back tomorrow' : 'Solve it now') + '</em>'; d.addEventListener('click', function () { try { sessionStorage.removeItem('cn:walk'); } catch (e) { /* ignore */ } });
      var you = el('div', 'iv-you'); you.innerHTML = '<h3>So far</h3><p><b>' + k + '</b> of ' + list.length + ' solved</p><i><u style="--p:' + (k / list.length) + '"></u></i>'; var open = list.filter(function (q) { return !solved(q.slug); }); var r = el('p', 'row'); var se = el('a', 'btn small', 'Search all questions'); se.href = '#all'; r.appendChild(se); you.appendChild(r); if (!open.length) you.appendChild(el('p', '', 'You solved everything. Wow.')); low.appendChild(d); low.appendChild(you); room.appendChild(low);
    }
    function topicView(k, t) {
      if (!k) { head('By topic', 'What do you want to get better at?', ['#', 'Back']); group('', ORDER.filter(function (x) { return list.some(function (q) { return kind(q) === x; }); }).map(function (x) { return tile('#topic/' + x, name1(x), WORD[x], list.filter(function (q) { return kind(q) === x; })); })); return; }
      var a = list.filter(function (q) { return kind(q) === k; }), m = byTopic(a), names = Object.keys(m).sort(function (x, y) { return (D.order.indexOf(x) + 1 || 999) - (D.order.indexOf(y) + 1 || 999) || (x < y ? -1 : 1); });
      if (k === 'proj') { projects(a, m); return; }
      if (!t || !m[t]) { head(name1(k), 'Choose a topic. Each one goes from easy to hard.', ['#topic', 'By topic']); group('', names.map(function (x) { return tile('#topic/' + k + '/' + encodeURIComponent(x), short(x), '', m[x], 'low'); })); return; }
      listView({ h: short(t), t: '', a: m[t], back: ['#topic/' + k, name1(k)], learn: D.learn[t] });
    }
    function projects(a, m) {
      var p = plan(), lv = p.owner && !AS ? 4 : p.level || 4, has = {}; a.forEach(function (q) { has[q.slug] = q; }); head('Projects', 'Choose what you want to build. Nothing shows more of what you can do.', ['#topic', 'By topic']);
      var small = Object.keys(m).filter(function (x) { return m[x].length > 1; }); if (small.length) group('Small ones, right here in the browser (Basic)', small.map(function (x) { return tile('#list/' + encodeURIComponent(x), short(x), '', m[x], 'low'); }));
      [['Small ones, on your own computer', 1, 'Basic'], ['Real apps with a server and a database', 2, 'Essential'], ['With AI, live', 3, 'Enterprise', 'ai'], ['Whole platforms, front to back', 3, 'Enterprise', 'full'], ['Front end, like in a product company', 3, 'Enterprise', 'front'], ['Back end that never breaks', 3, 'Enterprise', 'back']].forEach(function (g) {
        group(g[0] + ' (' + g[2] + ')', D.projects.filter(function (x) { return x.tier === g[1] && (!g[3] || x.field === g[3]); }).map(function (x) { var q = has[x.slug], e = el(q ? 'a' : 'div', 'iv-tile bd-tile' + (q ? '' : ' shut')), dn = 0; if (q) e.href = 'solve.html?question=' + x.slug; try { dn = (JSON.parse(get('cn:build:' + x.slug) || '{}').done || []).length; } catch (z) { /* ignore */ } e.appendChild(el('b', '', x.title)); e.appendChild(el('span', '', x.what)); var c = el('p', 'bd-stack'); x.stack.forEach(function (y) { c.appendChild(el('span', '', y)); }); e.appendChild(c); e.appendChild(el('small', '', !q ? 'In the ' + g[2] + ' plan' : solved(x.slug) ? 'Finished' : dn ? dn + ' of ' + x.steps + ' steps done' : x.steps + ' steps, about ' + x.hours + ' hours')); return e; }));
      });
    }
    function setOf(id) { return SETS.filter(function (x) { return x.id === id; })[0]; }
    function startBtn(s) { return btn('btn primary', 'Start the mock test', function () { start(s); }); }
    function companyView(id) {
      var s = setOf(id); if (!s) { head('By company', 'Every company has its own mix of topics. The questions are ours, made in that style.', ['#', 'Back']); group('', SETS.map(function (x) { return [x, list.filter(function (q) { return fits(x, q); })]; }).filter(function (x) { return x[1].length; }).map(function (x) { return tile('#company/' + x[0].id, x[0].name, x[0].about, x[1]); })); note(); return; }
      var seed = SETS.indexOf(s) * 7919 + 13; function rank(q) { return part(q) * seed % 9973; }   // easy first, and every company starts with other questions
      listView({ h: s.name + ' style', t: s.about, a: list.filter(function (q) { return fits(s, q); }).sort(function (x, y) { return x.level - y.level || rank(x) - rank(y); }), back: ['#company', 'By company'], extra: tests() ? startBtn(s) : null, kinds: true }); note();
    }
    function mockView() {
      head('Mock test', tests() ? 'Choose a style. The clock starts when you say so. There are no clues, and you see your marks at the end.' : 'Mock tests with a clock are in the Essential plan. Ask your college about it.', ['#', 'Back']); if (!tests()) return;
      group('', SETS.filter(function (s) { return list.some(function (q) { return fits(s, q); }); }).map(function (s) { var b = btn('iv-tile', '', function () { start(s); }); b.appendChild(el('b', '', s.name)); b.appendChild(el('span', '', testText(s))); b.appendChild(el('small', '', 'Start')); return b; })); note();
    }
    function surpriseView() {
      head('Surprise me', 'Mixed questions that you have not solved yet. Choose what may come.', ['#', 'Back']); function run(k) { var a = list.filter(function (q) { return (!k || kind(q) === k) && kind(q) !== 'proj'; }), o = a.filter(function (q) { return !solved(q.slug); }), x = (o.length ? o : a).slice(), i, j2, z; for (i = x.length - 1; i > 0; i--) { j2 = Math.floor(Math.random() * (i + 1)); z = x[i]; x[i] = x[j2]; x[j2] = z; } go('Surprise me', '#surprise', x.slice(0, 200)); }
      group('', [['', 'Everything']].concat(ORDER.filter(function (x) { return x !== 'proj' && list.some(function (q) { return kind(q) === x; }); }).map(function (x) { return [x, name1(x)]; })).map(function (x) { var b = btn('iv-tile', '', function () { run(x[0]); }); b.appendChild(el('b', '', x[1])); b.appendChild(el('small', '', x[0] ? many(list.filter(function (q) { return kind(q) === x[0]; }).length) : 'A bit of all')); return b; }));
    }
    function note() { room.appendChild(el('p', 'iv-note', 'The names only say which style a set has. All questions are our own. We are not connected with these companies, and real tests can be different.')); }

    /* a list of questions. Only what is on the screen is drawn, so thousands of questions stay fast */
    function listView(o) {
      var d = head(o.h, o.t, o.back), G = { lv: 0, st: '', q: '', kind: '', topic: '', set: '' }, most = 30, now = [], row = el('p', 'row'), first = btn('btn primary', 'Start', function () { var n = now.filter(function (q) { return !solved(q.slug); })[0] || now[0]; go(o.h, location.hash, now, n); }); row.appendChild(first);
      if (o.learn) { var le = el('a', 'btn', 'Learn it first'); le.href = '../' + o.learn; row.appendChild(le); } if (o.extra) { o.extra.className = 'btn'; row.appendChild(o.extra); } d.appendChild(row);
      var f = el('div', 'iv-filter'), ks = KINDS.filter(function (k) { return o.a.some(function (q) { return kind(q) === k[0]; }); });
      f.innerHTML = '<div class="iv-lv" role="group" aria-label="Level"><button type="button" data-lv="0">All</button>' + LV.map(function (n, i) { return '<button type="button" data-lv="' + (i + 1) + '">' + n + '</button>'; }).join('') + '</div><details class="iv-more-f"' + (o.all ? ' open' : '') + '><summary>More filters</summary><div><label class="iv-s">Search<input type="search" placeholder="Title or topic"></label>' + (ks.length > 1 ? '<label>Kind<select data-f="kind"></select></label>' : '') + (o.all || o.kinds ? '<label>Topic<select data-f="topic"></select></label>' : '') + (o.all ? '<label>Company<select data-f="set"></select></label>' : '') + '<label>Show<select data-f="st"><option value="">All</option><option value="open">Not solved</option><option value="done">Solved</option></select></label></div></details>'; room.appendChild(f);
      var info = el('p', 'iv-info'), ol = el('ol', 'iv-list'), none = el('p', 'db-wait', 'Nothing fits. Change the filters.'), more = btn('btn iv-more', 'Show more questions', function () { most += 60; paint(); }); [info, ol, more, none].forEach(function (x) { room.appendChild(x); }); $$('[data-lv]', f).forEach(function (b) { b.appendChild(el('small')); });
      // does a question fit? "but" leaves one filter out: so every button can say how many questions it would show
      function ok(q, but) { var s = G.set && setOf(G.set), w = G.q.toLowerCase().split(/\s+/).filter(Boolean); return (but === 'lv' || !G.lv || q.level === G.lv) && (but === 'kind' || !G.kind || kind(q) === G.kind) && (but === 'topic' || but === 'kind' || !G.topic || q.topic === G.topic) && (but === 'set' || !s || fits(s, q)) && (!G.st || (G.st === 'done') === solved(q.slug)) && w.every(function (x) { return (q.title + ' ' + q.topic).toLowerCase().indexOf(x) >= 0; }); }
      function menu(k, all, items) { var e = $('[data-f="' + k + '"]', f); if (!e) return; e.innerHTML = '<option value="">' + all + '</option>' + items.map(function (x) { return '<option value="' + esc(x[0]) + '">' + esc(x[1]) + ' (' + x[2] + ')</option>'; }).join(''); e.value = G[k]; }
      function apply() {
        now = o.a.filter(function (q) { return ok(q); }); $$('[data-lv]', f).forEach(function (b) { var k = +b.getAttribute('data-lv'), c = o.a.filter(function (q) { return ok(q, 'lv') && (!k || q.level === k); }).length; b.lastChild.textContent = c; b.hidden = !!k && !o.a.some(function (q) { return q.level === k; }); b.disabled = !c && k !== G.lv; b.setAttribute('aria-pressed', k === G.lv ? 'true' : 'false'); });
        menu('kind', 'Every kind', ks.map(function (k) { return [k[0], k[1], o.a.filter(function (q) { return ok(q, 'kind') && kind(q) === k[0]; }).length]; })); var m = byTopic(o.a.filter(function (q) { return ok(q, 'topic'); })), tn = Object.keys(m).sort(); if (G.topic && !m[G.topic]) tn.push(G.topic); menu('topic', 'All topics', tn.map(function (x) { return [x, x, (m[x] || []).length]; })); menu('set', 'All companies', SETS.map(function (s) { return [s.id, s.name, o.a.filter(function (q) { return ok(q, 'set') && fits(s, q); }).length]; }));
        most = 30; ol.innerHTML = ''; paint();
      }
      function paint() {
        for (var i = ol.children.length; i < Math.min(most, now.length); i++) { var q = now[i], yes = solved(q.slug), li = el('li', (yes ? 'done' : '') + (calm ? '' : ' pop')), a = el('a'); li.style.setProperty('--n', Math.min(i % 60, 12)); a.href = 'solve.html?question=' + q.slug; a.innerHTML = '<span class="iv-n">' + (yes ? TICK : '') + '<i>' + (i + 1) + '</i></span><b>' + esc(q.title) + '</b><span class="iv-tp">' + (o.all || o.kinds ? esc(bare(q)) : '') + '</span><span class="iv-l l' + q.level + '">' + LV[q.level - 1] + '</span>'; li.appendChild(a); ol.appendChild(li); }
        none.hidden = now.length > 0; ol.hidden = !now.length; more.hidden = now.length <= most; first.hidden = !now.length; var k = doneOf(now); first.textContent = k && k < now.length ? 'Go on' : 'Start'; info.textContent = many(now.length) + ', ' + k + ' solved.';
      }
      ol.addEventListener('click', function (e) { if (e.target.closest('a')) walk(o.h, location.hash, now); });
      f.addEventListener('click', function (e) { var b = e.target.closest('[data-lv]'); if (b) { G.lv = +b.getAttribute('data-lv'); apply(); } }); f.addEventListener('input', function (e) { if (e.target.type === 'search') { G.q = e.target.value; apply(); } }); f.addEventListener('change', function (e) { var k = e.target.getAttribute('data-f'); if (k) { G[k] = e.target.value; if (k === 'kind') G.topic = ''; apply(); } }); apply();
    }
    var draw = function () {
      var me = P.plan() || {}; room.innerHTML = '';
      if (!list.length) { room.appendChild(el('p', 'db-wait', me.owner ? 'The questions are not in your database yet. Load the question file once, then you see all of them here.' : 'The questions are coming soon.')); if (me.owner) { var ld = el('a', 'btn primary', 'Load the questions'); ld.href = '../owner.html#questions'; room.appendChild(ld); } return; }
      var h = location.hash.slice(1).split('/').map(function (x) { try { return decodeURIComponent(x); } catch (e) { return ''; } }); view = h[0];
      if (h[0] === 'topic') topicView(h[1], h.slice(2).join('/')); else if (h[0] === 'company') companyView(h[1]); else if (h[0] === 'mock') mockView(); else if (h[0] === 'surprise') surpriseView(); else if (h[0] === 'list' && h[1] && byTopic(list)[h[1]]) listView({ h: short(h[1]), t: 'One project, step by step. Begin with the first one.', a: byTopic(list)[h[1]], back: ['#topic/proj', 'Projects'] }); else if (h[0] === 'all') listView({ h: 'All questions', t: '', a: list, back: ['#', 'Back'], all: true }); else home();
      if (me.owner && all.length && all[0].tier) room.appendChild(asBar());
    };
    window.addEventListener('hashchange', function () { if (!list || /^#(plan|iv-|code)/.test(location.hash)) return; draw(); var y = document.getElementById('iv-in').getBoundingClientRect().top; if (y < 0) document.getElementById('iv-in').scrollIntoView(); var hd = $('.iv-head h2', room); if (hd) { hd.tabIndex = -1; hd.focus({ preventScroll: true }); } });
    var start = function (s) {
      var used = [], code = list.filter(function (q) { return q.kind !== 'pick'; }), quick = [];
      function some(n, ks) { var a = list.filter(function (q) { return q.kind === 'pick' && q.level < 3 && fits(s, q) && ks.indexOf(kind(q)) >= 0 && used.indexOf(q.slug) < 0; }), fresh = a.filter(function (q) { return !solved(q.slug); }); if (fresh.length >= n) a = fresh; while (n-- > 0 && a.length) { var x = a.splice(Math.floor(Math.random() * a.length), 1)[0]; used.push(x.slug); quick.push(x.slug); } }
      if (s.quick) { some(4, ['apt']); some(3, ['reas']); some(3, ['out', 'eng', 'comp']); if (quick.length < s.quick) some(s.quick - quick.length, ['apt', 'reas', 'out', 'eng', 'comp']); }
      var qs = quick.concat(s.test[0].map(function (lv) { var a = code.filter(function (q) { return q.level === lv && s.topics.indexOf(q.topic) >= 0 && used.indexOf(q.slug) < 0; }); if (!a.length) a = code.filter(function (q) { return q.level === lv && used.indexOf(q.slug) < 0; }); if (!a.length) a = code.filter(function (q) { return used.indexOf(q.slug) < 0; }).slice(-20); var fresh = a.filter(function (q) { return !solved(q.slug); }); if (fresh.length) a = fresh; var x = a[Math.floor(Math.random() * a.length)]; used.push(x.slug); return x.slug; }));
      if (!confirm('Start a mock test in the style of ' + s.name + '? ' + testText(s) + '. The clock starts now.')) return;
      set('cn:mock', JSON.stringify({ name: s.name, qs: qs, start: Date.now(), end: Date.now() + s.test[1] * 6e4, res: {} })); location.href = 'solve.html?mock=1&question=' + qs[0];
    };
    return;
  }
  function date(d) { return d ? new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; }

  /* ================= one question ================= */
  var sv = document.getElementById('sv'); if (!sv) return;
  var args = new URLSearchParams(location.search), slug = (args.get('question') || 'sample').replace(/[^a-z0-9-]/g, ''), wait = document.getElementById('sv-wait'), Q = null, ed = null, lang = 'python', busy = false, t0 = Date.now(), used = 0, won = false, M = args.get('mock') ? mock() : null, film = null;
  if (M && (M.qs.indexOf(slug) < 0 || M.end < Date.now() - 36e5)) M = null;
  var EDITOR = { python: 'python', js: 'javascript', sql: 'sql', java: 'java', cpp: 'cpp', c: 'c' };
  function stopHere(h, p, links) { if (sv) { sv.remove(); sv = null; } wait.innerHTML = ''; wait.className = 'sv-wait lock'; wait.appendChild(el('h1', '', h)); wait.appendChild(el('p', '', p)); var r = el('p', 'row'); links.forEach(function (l) { if (typeof l[1] === 'function') r.appendChild(btn('btn' + (l[2] ? ' primary' : ''), l[0], l[1])); else { var a = el('a', 'btn' + (l[2] ? ' primary' : ''), l[0]); a.href = l[1]; r.appendChild(a); } }); wait.appendChild(r); }
  function noPlan() { if (P.enabled && !P.session()) stopHere('Sign in to open this question', 'The interview questions are for people with a plan. If you have one, sign in.', [['Sign in', function () { window.CNSign.open({ next: location.href }); }, 1], ['How do I get a plan?', 'index.html#plan']]); else stopHere('This question needs a plan', 'If your college has a plan, type its code on the practice page.', [['Type my code', 'index.html#iv-code-box', 1], ['Ask for a plan', 'index.html#plan'], ['Try the free question', 'solve.html?question=sample']]); }
  var FREE = JSON.parse(document.getElementById('iv-sample').textContent);
  if (FREE[slug]) open(FREE[slug]);
  else if (!P.enabled || !P.session()) setTimeout(noPlan, 0);
  else P.ask('iv_question', { p_slug: slug }).then(function (q) { if (!q) stopHere('This question does not exist', 'Maybe it has a new name now.', [['All questions', 'index.html', 1]]); else open(q); }, function (e) { if (/not in your plan/.test(e.message)) stopHere('This question is in a bigger plan', 'Your college can change its plan at any time. All your solved questions stay.', [['All my questions', 'index.html', 1], ['See the plans', 'index.html#plan']]); else if (/no access|permission|JWT|expired/i.test(e.message)) { P.askPlan(true); noPlan(); } else stopHere('The question could not be loaded', 'Check your internet and try again.', [['Try again', function () { location.reload(); }, 1]]); });

  function fmt(v) { if (lang === 'python') { if (v === null) return 'None'; if (v === true) return 'True'; if (v === false) return 'False'; if (Array.isArray(v)) return '[' + v.map(fmt).join(', ') + ']'; } if (Array.isArray(v)) return '[' + v.map(fmt).join(', ') + ']'; return JSON.stringify(v); }
  function cut(s) { return s.length > 900 ? s.slice(0, 900) + ' \u2026' : s; }
  function starter() { if (Q.kind === 'sql') return '-- Write your query here\nSELECT *\nFROM ' + tables()[0][0] + ';\n'; var a = Q.args.map(function (x) { return x[0]; }).join(', '), old = Q.start ? '\n\n# This is the code of the step before. Take what you need.\n' + Q.start.split('\n').map(function (x) { return '# ' + x; }).join('\n') + '\n' : '', t = Q.args.map(function (x) { return x[0] + ': ' + x[1]; }).join(', '); if (window.CNTyped && window.CNTyped.names[lang]) return window.CNTyped.starter(Q, lang); return lang === 'js' ? 'function solve(' + a + ') {\n  // ' + t + '\n  // gives back: ' + Q.ret + '\n  return null;\n}\n' : 'def solve(' + a + '):\n    # ' + t + '\n    # gives back: ' + Q.ret + '\n    return None\n' + old; }
  function key() { return 'cn:code:iv:' + slug + ':' + lang; }
  function tables() {   // reads the tables of the first data set, so the learner sees them
    var out = []; Q.data[0][0].replace(/CREATE TABLE (\w+) \(([^)]*)\);INSERT INTO \w+ VALUES ((?:'(?:[^']|'')*'|[^';])*);/g, function (m, n, c, v) { var rows = [], row = []; v.replace(/\(|\)|'((?:[^']|'')*)'|NULL|-?[\d.]+/g, function (x, s) { if (x === '(') row = []; else if (x === ')') rows.push(row); else row.push(s !== undefined ? s.replace(/''/g, "'") : x === 'NULL' ? 'NULL' : x); }); out.push([n, c.split(',').map(function (y) { return y.trim().split(' ')[0]; }), rows]); }); return out;
  }
  function table(name, cols, rows, more) { return '<figure class="sv-table"><figcaption>' + esc(name) + '</figcaption><div><table><thead><tr>' + cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.slice(0, more || 20).map(function (r) { return '<tr>' + r.map(function (v) { return '<td' + (v === null || v === 'NULL' ? ' class="nul"' : '') + '>' + esc(v === null ? 'NULL' : v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></figure>'; }
  function askHtml() {
    var h = '<div class="sv-ask">' + Q.ask.split('\n\n').map(function (p) { return '<p>' + md(p) + '</p>'; }).join('') + '</div>';
    if (Q.kind === 'sql') { h += '<h2>The tables</h2>' + tables().map(function (t) { return table(t[0], t[1], t[2]); }).join('') + '<h2>What we want to see</h2>' + table('result', Q.data[0][1], Q.data[0][2]) + '<p class="sv-small">Your query also runs on other data, so do not write the answer by hand. The names of the columns count.' + (Q.ordered ? ' The order counts too.' : '') + '</p>'; return h; }
    for (var i = 0; i < Q.show; i++) { var t = Q.tests[i]; h += '<h2>Example ' + (i + 1) + '</h2><div class="sv-ex"><p><span>Input</span><code>' + Q.args.map(function (a, k) { return esc(a[0] + ' = ' + cut(fmt(t[0][k]))); }).join('<br>') + '</code></p><p><span>Answer</span><code>' + esc(cut(Q.ret === 'str[]' && Q.topic === 'Patterns' ? '' : fmt(t[1]))) + '</code></p>' + (Q.topic === 'Patterns' ? '<pre class="sv-pat">' + esc(t[1].join('\n')) + '</pre>' : '') + (Q.why && Q.why[i] ? '<p><span>Why</span><em>' + md(Q.why[i]) + '</em></p>' : '') + '</div>'; }
    return h + '<h2>Good to know</h2><ul class="sv-lim">' + Q.limits.map(function (x) { return '<li>' + md(x) + '</li>'; }).join('') + (Q.big ? '<li>Best way: <code>' + esc(Q.big) + '</code></li>' : '') + '</ul>';
  }
  function open(q) {
    Q = q; wait.hidden = true; sv.hidden = false; if (q.kind === 'pick' || q.steps) { sv.classList.add('pick'); document.querySelector('.sv').classList.add('pick'); } lang = q.kind === 'sql' ? 'sql' : 'python'; var last = get('cn:iv-lang'); if (q.kind !== 'pick' && !q.steps && choices().some(function (c) { return c[0] === last; })) lang = last; won = !q.free && solved(slug); document.title = q.title + ' | ' + document.title.split('| ').pop(); document.getElementById('sv-t').textContent = q.title;
    document.getElementById('sv-chips').innerHTML = '<span class="iv-l l' + q.level + '">' + LV[q.level - 1] + '</span>' + (q.steps ? '' : '<span>' + esc(bare(q)) + '</span>') + (won ? '<span class="ok">Solved</span>' : '') + (q.free ? '<span>Free example</span>' : '');
    if (q.kind === 'pick') { choose(); tabsOn(); nav(); clock(); return; } if (q.steps) { build(); tabsOn(); nav(); return; }
    document.getElementById('p-ask').innerHTML = askHtml(); clues(); answer(); langs(); tabsOn(); nav(); clock();
    window.createEditor(document.getElementById('sv-ed'), EDITOR[lang], get(key()) || starter(), function () { run(true); }).then(function (e) { ed = e; status('Ready'); });
  }
  /* a question with four answers */
  function colour(s, l) {
    var W = { python: 'def|return|for|in|if|elif|else|while|break|continue|class|import|from|try|except|finally|lambda|yield|with|as|not|and|or|is|None|True|False|pass|raise|global|nonlocal|del|async|await', javascript: 'function|return|for|of|in|if|else|while|do|break|continue|class|extends|new|const|let|var|try|catch|finally|typeof|null|undefined|true|false|this|async|await|static|get|yield|throw|import', c: 'int|char|float|double|void|for|if|else|while|do|switch|case|break|continue|return|struct|union|enum|static|unsigned|sizeof|const', java: 'int|char|double|boolean|void|for|if|else|while|switch|case|default|break|return|class|extends|implements|interface|new|static|public|try|catch|finally|var|this|super|null|true|false' }[l] || 'if';
    return esc(s).replace(new RegExp('((?:#|//)(?![0-9a-f]{3};)[^\\n]*)|(&quot;(?:\\\\.|(?!&quot;)[^\\n])*&quot;|\'(?:\\\\.|[^\'\\n])*\'|`[^`]*`)|\\b(' + W + ')\\b|\\b(\\d[\\d.]*)\\b', 'g'), function (m, c, t, k, n) { return c ? (/^#(def|end)/.test(c) || (l === 'javascript' && c[0] === '#') || (l === 'c' && /^#(define|include)/.test(c)) ? m : '<i class="c">' + c + '</i>') : t ? '<i class="s">' + t + '</i>' : k ? '<i class="k">' + k + '</i>' : '<i class="n">' + n + '</i>'; });
  }
  var figure = window.CNFigure;
  // a project that is built on the own computer: steps with code to copy. "It works" closes a step
  function build() {
    var p = document.getElementById('p-ask'), K = 'cn:build:' + slug, st = {}; try { st = JSON.parse(get(K) || '{}'); } catch (e) { /* begin again */ } st.done = st.done || []; ['t-clue', 't-sol', 't-idea'].forEach(function (x) { var t = document.getElementById(x); if (t) t.remove(); }); document.querySelector('.sv').classList.add('build');
    var at = Math.min(st.at || 0, Q.steps.length - 1); p.innerHTML = '<div class="bd-top"><p class="bd-what">' + md(Q.what) + '</p><p class="bd-stack">' + Q.stack.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</p><p class="sv-small">About ' + Q.hours + ' hours. You need: ' + md(Q.need) + '</p></div>'; var g = el('div', 'bd'), ol = el('ol', 'bd-nav'), box = el('div', 'bd-step'); g.appendChild(ol); g.appendChild(box); p.appendChild(g); box.tabIndex = -1;
    function keep() { st.at = at; set(K, JSON.stringify(st)); }
    function list() { ol.innerHTML = ''; Q.steps.forEach(function (s, i) { var li = el('li', st.done.indexOf(i) >= 0 ? 'done' : ''), b = btn('', '', function () { at = i; keep(); draw(true); }); b.innerHTML = '<i>' + (st.done.indexOf(i) >= 0 ? TICK : i + 1) + '</i><span>' + esc(s.t) + '</span>'; if (i === at) b.setAttribute('aria-current', 'step'); li.appendChild(b); ol.appendChild(li); }); }
    function draw(move) {
      list(); var s = Q.steps[at], h; box.innerHTML = ''; h = el('h2', '', s.t); box.appendChild(el('small', 'bd-no', 'Step ' + (at + 1) + ' of ' + Q.steps.length)); box.appendChild(h);
      s.p.forEach(function (x) {
        if (typeof x === 'string') { var a = el('p'); a.innerHTML = md(x); box.appendChild(a); return; } if (x.list) { var u = el('ul'); x.list.forEach(function (y) { var li = el('li'); li.innerHTML = md(y); u.appendChild(li); }); box.appendChild(u); return; }
        var f = el('div', 'bd-file' + (x.file === 'run' ? ' run' : '')), top = el('div', 'bd-ft'), pre = el('pre'), code = el('code'), c = btn('', 'Copy', function () { (navigator.clipboard ? navigator.clipboard.writeText(x.code) : Promise.reject()).then(function () { c.textContent = 'Copied'; setTimeout(function () { c.textContent = 'Copy'; }, 1600); }, function () { var r = document.createRange(); r.selectNodeContents(code); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); c.textContent = 'Press Ctrl + C'; }); });
        c.setAttribute('aria-label', 'Copy ' + (x.file === 'run' ? 'the commands' : x.file)); top.appendChild(el('b', '', x.file === 'run' ? 'In the terminal' : x.file)); top.appendChild(c); if (/^(python|javascript)$/.test(x.lang)) code.innerHTML = colour(x.code, x.lang); else code.textContent = x.code; pre.tabIndex = 0; pre.setAttribute('aria-label', x.file === 'run' ? 'Commands' : 'Code of ' + x.file); pre.appendChild(code); f.appendChild(top); f.appendChild(pre); box.appendChild(f);
      });
      var w = el('div', 'bd-check'), t = el('p'); t.innerHTML = md(s.check); w.appendChild(el('b', '', 'Check it')); w.appendChild(t); var ok = st.done.indexOf(at) >= 0, r = el('p', 'row'); r.appendChild(btn('btn ' + (ok ? '' : 'primary'), ok ? 'Done. Next step' : 'It works', function (e) { if (st.done.indexOf(at) < 0) st.done.push(at); if (st.done.length === Q.steps.length) { P.mark('@iv/' + slug, true); if (!calm && !ok) rain(e.target); } if (at < Q.steps.length - 1) at++; keep(); draw(true); })); if (at) r.appendChild(btn('btn', 'Back', function () { at--; keep(); draw(true); })); w.appendChild(r); if (st.done.length === Q.steps.length) w.appendChild(el('p', 'bd-all', 'The project is finished. Put its link on your resume!')); box.appendChild(w);
      if (move) { box.focus({ preventScroll: true }); var y = g.getBoundingClientRect().top; if (y < 0) g.scrollIntoView(); }
    }
    draw();
  }
  function choose() {
    var p = document.getElementById('p-ask'), tries = 0, over = false; ['t-clue', 't-sol'].concat(M ? ['t-talk'] : []).forEach(function (x) { document.getElementById(x).remove(); }); if (!window.CNIdeas.pick(Q) || M) document.getElementById('t-idea').remove();
    p.innerHTML = '<div class="sv-ask"><p>' + md(Q.ask) + '</p></div>' + (Q.fig ? '<figure class="pk-fig">' + figure(Q.fig, 'Picture for this question') + '</figure>' : '') + (Q.code ? '<pre class="pk-code" data-l="' + Q.lang + '"><code>' + colour(Q.code, Q.lang) + '</code></pre>' : ''); var box = el('div', 'pk'), after = el('div', 'pk-after'); after.setAttribute('aria-live', 'polite'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Answers');
    Q.options.forEach(function (o, i) { var b = btn('pk-o', '', function () { take(i); }); b.style.setProperty('--i', i); b.appendChild(el('kbd', '', 'ABCD'[i])); if (Q.figs) { var pic1 = el('span', 'pk-pic'); pic1.innerHTML = figure(Q.figs[i], o); b.appendChild(pic1); } else b.appendChild(el('span', Q.code ? 'mono' : '', o)); box.appendChild(b); }); if (Q.figs) box.classList.add('pics'); p.appendChild(box); p.appendChild(after);
    document.addEventListener('keydown', function (e) { var i = 'abcd'.indexOf(e.key.toLowerCase()); if (i >= 0 && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && !box.children[i].disabled) take(i); });
    function lock() { over = true; $$('.pk-o', box).forEach(function (b) { b.disabled = true; }); }
    function why(good) { var d = el('div', 'pk-why' + (good ? ' ok' : '')); d.innerHTML = '<b>' + (good ? (tries ? 'Right now.' : 'Right!') : 'The answer is ' + 'ABCD'[Q.answer] + '.') + '</b>'; Q.how.replace(/([.!?])\s+(?=[^a-z])/g, '$1\n').split('\n').forEach(function (s, i) { var x = el('span'); x.innerHTML = md(s) + ' '; x.style.setProperty('--i', i); d.appendChild(x); }); after.innerHTML = ''; after.appendChild(d); }
    function next() { var r = el('p', 'row'), n = document.getElementById('sv-next'); if (Q.free) { var a = el('a', 'btn primary', 'See all questions'); a.href = 'index.html'; r.appendChild(a); } else if (!n.hidden) r.appendChild(btn('btn primary', 'Next question', function () { n.click(); })); if (document.getElementById('t-idea')) r.appendChild(btn('btn', 'Watch the idea', function () { pickTab(document.getElementById('t-idea')); })); after.appendChild(r); }
    function take(i) {
      if (over) return; var b = box.children[i], ok = i === Q.answer;
      if (M) { lock(); b.classList.add('mine'); M.res[slug] = ok ? 1 : 0; set('cn:mock', JSON.stringify(M)); if (ok) P.mark('@iv/' + slug, true); var left = M.qs.filter(function (x) { return !(x in M.res); }); setTimeout(function () { if (left.length) location.href = 'solve.html?mock=1&question=' + left[0]; else finish(); }, calm ? 0 : 350); return; }
      if (ok) { lock(); b.classList.add('yes'); why(true); next(); if (!Q.free) P.mark('@iv/' + slug, true); won = true; if (!calm) rain(b); return; }
      b.classList.add('no'); b.disabled = true; tries++; if (tries > 1) { lock(); box.children[Q.answer].classList.add('yes'); why(false); next(); return; }
      after.innerHTML = ''; var h = el('div', 'pk-why'); h.appendChild(el('b', '', 'Not this one.')); h.appendChild(el('span', '', 'Look again. You have one more try.')); after.appendChild(h);
    }
    if (M && slug in M.res) { lock(); after.appendChild(el('p', 'sv-small', 'You have answered this one.')); }
  }
  function status(t) { document.getElementById('sv-status').textContent = t; var o = document.getElementById('sv-out'), b = o.querySelector('.ldr'); if (/^(Loading|Getting|Preparing)/.test(t) && busy && window.CNLoad) { if (!b) { b = window.CNLoad.make(''); o.appendChild(b); } b.lastChild.textContent = t.split('. ')[0].replace(/\u2026$/, ''); } else if (b) b.remove(); }
  function choices() { if (Q.kind === 'sql') return [['sql', 'SQL']]; var a = [['python', 'Python']]; if (Q.py) return a; a.push(['js', 'JavaScript']); ['java', 'cpp', 'c'].forEach(function (l) { if (window.CNTyped && window.CNTyped.can(Q, l)) a.push([l, window.CNTyped.names[l]]); }); return a; }
  function langs() {
    var b = document.getElementById('sv-langs'); b.innerHTML = ''; choices().forEach(function (l) { b.appendChild(new Option(l[1], l[0])); }); b.value = lang; b.disabled = b.options.length < 2;
    b.onchange = function () { if (!ed || busy) { b.value = lang; return; } set(key(), ed.get()); lang = b.value; set('cn:iv-lang', lang); ed.set(get(key()) || starter()); if (ed.mark) ed.mark(0); if (window.monaco && monaco.editor.getModels().length) requestAnimationFrame(function () { monaco.editor.setModelLanguage(monaco.editor.getEditors()[0].getModel(), EDITOR[lang]); }); document.getElementById('p-ask').innerHTML = askHtml(); document.getElementById('sv-out').innerHTML = ''; status(lang === 'cpp' || lang === 'c' ? 'Ready. The first run gets the compiler (25 MB, only once)' : lang === 'java' ? 'Ready. The first run gets Java (5 MB, only once)' : 'Ready'); };
  }
  function clues() {
    var p = document.getElementById('p-clue'); p.innerHTML = '<p class="sv-small">Take one clue at a time. Try again after each one.</p>'; if (M) { p.innerHTML = '<p class="sv-small">There are no clues in a mock test. They are here again when the test is over.</p>'; return; } var ol = el('ol', 'sv-clues'); p.appendChild(ol);
    var b = btn('btn small', 'Give me a clue', function () { var li = el('li'); li.innerHTML = md(Q.hints[used]); ol.appendChild(li); used++; if (used >= Q.hints.length) b.remove(); else b.textContent = 'One more clue'; }); p.appendChild(b);
  }
  function answer() {
    var p = document.getElementById('p-sol'); if (M && !won) { p.innerHTML = '<p class="sv-small">The answer is closed during a mock test.</p>'; return; }
    function full() { p.innerHTML = '<h2>The idea</h2><p>' + md(Q.how) + '</p><h2>One good answer' + (Q.kind === 'sql' ? '' : ' in Python') + '</h2><pre class="sv-sol"><code>' + esc(Q.sol) + '</code></pre>' + (Q.big ? '<p class="sv-small">Time: ' + esc(Q.big) + '. There can be other good answers.</p>' : ''); }
    if (won) { full(); return; } p.innerHTML = '<p>Try for ten minutes first. An answer that you found yourself stays in your head.</p>'; p.appendChild(btn('btn small', 'Show the answer', full));
  }
  function tabsOn() { var T = $$('.sv-tabs button'); T.forEach(function (t, i) { t.addEventListener('click', function () { pickTab(t); }); t.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { var n = T[(i + d + T.length) % T.length]; n.focus(); pickTab(n); } }); }); }
  function pickTab(t) {
    $$('.sv-tabs button').forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); if (film) { film.stop(); film = null; }
    if (t.id === 't-idea') film = window.CNIdeas.player(document.getElementById('p-idea'), window.CNIdeas.pick(Q)); if (t.id === 't-talk') { var b = document.getElementById('p-talk'); if (Q.free || !P.enabled) b.innerHTML = '<p class="sv-small">People with a plan can ask and answer here.</p>'; else if (!b.firstChild) { b.classList.add('doubts'); window.CNDoubts.mount(b, '@iv/' + slug); } }
  }
  function clock() {
    var c = document.getElementById('sv-clock'), n = 0, last = Date.now(), box = document.getElementById('sv-mock'); function two(x) { return ('0' + x).slice(-2); } function show(s) { s = Math.max(0, Math.floor(s)); return (s >= 3600 ? Math.floor(s / 3600) + ':' + two(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + two(s % 60); }
    if (M) { box.hidden = false; c.hidden = true; box.innerHTML = '<b></b><span class="sv-qs"></span><time></time>'; $('b', box).textContent = M.name + ' style'; M.qs.forEach(function (x, i) { var a = el('a', x === slug ? 'on' : x in M.res ? 'ok' : '', String(i + 1)); a.setAttribute('aria-label', 'Question ' + (i + 1)); a.href = 'solve.html?mock=1&question=' + x; $('.sv-qs', box).appendChild(a); }); box.appendChild(btn('btn small', 'Finish', function () { if (confirm('Finish the test now?')) finish(); })); }
    (function tick() { var now = Date.now(); if (!document.hidden) n += now - last; last = now; if (M) { var left = (M.end - now) / 1000; $('time', box).textContent = show(left); $('time', box).classList.toggle('hot', left < 300); if (left <= 0) { finish(); return; } } else c.textContent = show(n / 1000); setTimeout(tick, 1000); })();
  }
  function finish() {
    var m = mock() || M, ok = m.qs.filter(function (x) { return m.res[x]; }).length, min = Math.round((Math.min(Date.now(), m.end) - m.start) / 6e4); set('cn:mock', null); M = null; var st = String(m.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'mock'; P.mark('@mock/' + st + '/' + ok + '-' + m.qs.length + '/' + Math.max(1, min) + '/' + m.start.toString(36), true);
    var d = el('div', 'congrats'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.innerHTML = '<div class="cg-card"><h2>' + (ok === m.qs.length ? 'All solved!' : 'Test finished') + '</h2><p class="sv-res"><b>' + ok + '</b> of ' + m.qs.length + ' questions</p><p>' + min + ' minutes, in the style of ' + esc(m.name) + '. ' + (ok === m.qs.length ? 'You are ready for more.' : 'Look at the answers of the open ones now. That is where you learn most.') + '</p><p class="row"></p></div>'; m.qs.forEach(function (x, i) { if (!m.res[x]) { var a = el('a', 'btn', 'Question ' + (i + 1)); a.href = 'solve.html?question=' + x; $('.row', d).appendChild(a); } }); var z = el('a', 'btn primary', 'All questions'); z.href = 'index.html'; $('.row', d).appendChild(z); document.body.appendChild(d); z.focus();
  }
  function nav() {
    var a = document.getElementById('sv-prev'), b = document.getElementById('sv-next'); if (Q.free || M) return;
    var W = null, ba = $('.sv-top > .btn span'); try { W = JSON.parse(sessionStorage.getItem('cn:walk') || 'null'); } catch (e) { /* ignore */ } var wi = W ? W.q.indexOf(slug) : -1;
    if (wi >= 0) { ba.textContent = W.n; ba.parentNode.href = 'index.html' + (W.b || ''); a.hidden = wi < 1; b.hidden = wi >= W.q.length - 1; a.onclick = function () { location.href = 'solve.html?question=' + W.q[wi - 1]; }; b.onclick = function () { location.href = 'solve.html?question=' + W.q[wi + 1]; }; return; }
    P.ask('iv_list', {}).then(function (l) { var i = l.map(function (x) { return x.slug; }).indexOf(slug); a.hidden = i < 1; b.hidden = i >= l.length - 1; a.onclick = function () { location.href = 'solve.html?question=' + l[i - 1].slug; }; b.onclick = function () { location.href = 'solve.html?question=' + l[i + 1].slug; }; }, function () { /* no arrows */ });
  }
  document.getElementById('sv-reset').addEventListener('click', function () { if (ed && confirm('Delete your answer and start again?')) { ed.set(starter()); set(key(), null); document.getElementById('sv-out').innerHTML = ''; status('Ready'); } });
  document.getElementById('sv-try').addEventListener('click', function () { run(false); }); document.getElementById('sv-send').addEventListener('click', function () { run(true); });

  function run(all) {
    if (!ed || busy) return; busy = true; $$('.sv-run button').forEach(function (b) { b.disabled = true; }); var code = ed.get(), n = Q.kind === 'sql' ? Q.data.length : Q.tests.length, cases = []; for (var i = 0; i < (all ? n : Q.kind === 'sql' ? 1 : Q.show); i++) cases.push(i); set(key(), code); if (ed.mark) ed.mark(0);
    var out = document.getElementById('sv-out'); out.innerHTML = ''; var tiles = el('div', 'sv-tiles'); cases.forEach(function (c) { var t = el('span', 'run', String(c + 1)); tiles.appendChild(t); }); out.appendChild(tiles);
    if (window.innerWidth < 980) out.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
    window.CNJudge.check({ q: Q, lang: lang, code: code, cases: cases, status: status }).then(function (r) { show(r, all, code, out, tiles); }, function (e) { status('Stopped'); out.innerHTML = ''; out.appendChild(el('p', 'sv-bad', String(e && e.message || e))); }).then(function () { busy = false; $$('.sv-run button').forEach(function (b) { b.disabled = false; }); });
  }
  function show(r, all, code, out, tiles) {
    if (r.stop) { tiles.remove(); status('Error'); out.appendChild(el('p', 'sv-bad', /^Your code needs/.test(r.stop) ? r.stop : 'Your code has an error.')); if (!/^Your code needs/.test(r.stop)) { out.appendChild(el('pre', 'sv-err', r.stop)); if (r.line && ed.mark) ed.mark(r.line); coach(code, r.stop, out); } return; }
    var good = r.list.filter(function (x) { return x.ok; }).length, step = calm ? 0 : Math.min(130, 900 / r.list.length);
    return new Promise(function (ok) { r.list.forEach(function (x, i) { setTimeout(function () { tiles.children[i].className = x.ok ? 'yes' : x.skip ? 'skip' : 'no'; tiles.children[i].setAttribute('aria-label', 'Test ' + (x.i + 1) + (x.ok ? ' passed' : ' not passed')); if (i === r.list.length - 1) setTimeout(ok, calm ? 0 : 240); }, step * i); }); }).then(function () {
      status(good + ' of ' + r.list.length + ' tests passed');
      if (r.prints) { var d = el('details', 'sv-print'); d.appendChild(el('summary', '', 'What your code printed')); d.appendChild(el('pre', '', r.prints)); out.appendChild(d); }
      if (good === r.list.length) return all ? win(out, r.list.length) : (function () { var p = el('p', 'sv-good', 'The examples are right. Now check all tests.'); out.appendChild(p); })();
      var b = r.list.filter(function (x) { return !x.ok; })[0], c = el('div', 'sv-case'); c.appendChild(el('h3', '', 'Test ' + (b.i + 1) + ' is not right yet'));
      if (Q.kind === 'sql') { if (b.err) { c.appendChild(el('pre', 'sv-err', b.err)); } else { c.appendChild(el('p', '', b.why)); if (b.i > 0) c.appendChild(el('p', 'sv-small', 'This test uses other data than the tables on the left.')); var w = el('div', 'sv-two'); w.innerHTML = table('Your result', b.got.columns.length ? b.got.columns : ['nothing'], b.got.values, 12) + table('Expected', b.want[1], b.want[2], 12); c.appendChild(w); } }
      else { var dl = el('dl'); function row(k, v, cl) { dl.appendChild(el('dt', '', k)); dl.appendChild(el('dd', cl || '', cut(v))); } row('Input', Q.args.map(function (a, k) { return a[0] + ' = ' + fmt(b.args[k]); }).join('\n')); row('Expected', fmt(b.want), 'yes'); if (b.err) row('Error', b.err, 'no'); else row('Your answer', fmt(b.got), 'no'); c.appendChild(dl); if (b.why) c.appendChild(el('p', '', b.why)); }
      out.appendChild(c); if (b.err && Q.kind !== 'sql') { if (b.line && ed.mark) ed.mark(+b.line); coach(code, lang === 'python' ? 'Traceback (most recent call last):\n  File "main.py", line ' + (b.line || 1) + ', in solve\n' + b.err : 'Error: ' + b.err, out); }
    });
  }
  function coach(code, err, out) {
    if (lang === 'sql' || (window.CNTyped && window.CNTyped.names[lang])) return; function go() { var C = window.CNCoach, r = C && C.explain({ code: code, err: err, out: '', mode: lang }); if (!r) return; var b = el('div', 'coach'); out.appendChild(b); C.card(b, r, { code: code, go: function (n) { ed.go(n); ed.mark(n); } }); if (r.line && ed.mark) ed.mark(r.line); }
    if (window.CNCoach) return go(); var s = document.createElement('script'), here = $('script[src*="practice.js"]').src; s.src = here.replace('practice.js', 'coach.js'); s.onload = go; document.head.appendChild(s);
  }
  function win(out, n) {
    var first = !won; won = true; var w = el('div', 'sv-win'); w.innerHTML = '<span>' + TICK + '</span><div><b>Solved! All ' + n + ' tests are green.</b><p>' + (Q.free ? 'This is how every question works.' : used ? 'You took ' + used + (used === 1 ? ' clue' : ' clues') + '. Try it again tomorrow without one.' : 'Without a clue. Very good.') + '</p></div>'; out.appendChild(w);
    if (Q.free) { var a = el('a', 'btn small primary', 'See all questions'); a.href = 'index.html'; w.appendChild(a); } else if (M) { M.res[slug] = 1; set('cn:mock', JSON.stringify(M)); var left = M.qs.filter(function (x) { return !(x in M.res); }); w.appendChild(btn('btn small primary', left.length ? 'Next question' : 'Finish the test', function () { if (left.length) location.href = 'solve.html?mock=1&question=' + left[0]; else finish(); })); } else if (!document.getElementById('sv-next').hidden) w.appendChild(btn('btn small primary', 'Next question', function () { document.getElementById('sv-next').click(); }));
    if (!Q.free) P.mark('@iv/' + slug, true); if (first) answer(); if (!calm) rain(w);
  }
  function rain(w) { var r = w.getBoundingClientRect(), C = ['#2f5bd8', '#9db8f5', '#0b7a4b', '#0f172e']; for (var i = 0; i < 26; i++) { var p = el('i', 'burst'); p.style.cssText = 'left:' + (r.left + 40) + 'px;top:' + (r.top + 20) + 'px;background:' + C[i % 4]; p.style.setProperty('--x', Math.random() * 320 - 60 + 'px'); p.style.setProperty('--y', Math.random() * -190 - 20 + 'px'); p.style.setProperty('--r', Math.random() * 540 - 270 + 'deg'); document.body.appendChild(p); setTimeout((function (e) { return function () { e.remove(); }; })(p), 1100); } }
})();
