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
  var KINDS = [['code', 'Coding'], ['sql', 'SQL'], ['out', 'What does it print?'], ['apt', 'Aptitude'], ['reas', 'Reasoning'], ['comp', 'Computer basics'], ['eng', 'English'], ['proj', 'Projects']];
  function kind(q) { var t = q.topic; return q.kind === 'sql' ? 'sql' : /^Project/.test(t) ? 'proj' : q.kind !== 'pick' ? 'code' : /^Output/.test(t) ? 'out' : /^Apt/.test(t) ? 'apt' : /^Reas/.test(t) ? 'reas' : /^Eng/.test(t) ? 'eng' : 'comp'; }
  function bare(q) { return q.kind === 'pick' || /^Project/.test(q.topic) ? q.topic.replace(/^[^:]+: /, '').replace(/^./, function (c) { return c.toUpperCase(); }) : q.topic; }
  function testText(s) { return (s.quick ? s.quick + ' short questions and ' : '') + s.test[0].length + (s.quick ? ' coding' : '') + ' questions, ' + s.test[1] + ' minutes'; }
  function fits(s, q) { if (q.kind === 'pick') return s.pick.some(function (p) { return q.topic.indexOf(p) === 0; }) && (q.level < 3 || s.levels.indexOf(q.level) >= 0); return s.levels.indexOf(q.level) >= 0 && s.topics.indexOf(q.topic) >= 0; }
  function mock() { try { return JSON.parse(get('cn:mock') || 'null'); } catch (e) { return null; } }
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';

  /* ================= the list ================= */
  var room = document.getElementById('iv-room');
  if (room) {
    var cf = document.getElementById('code-form'), cm = $('.msg', cf), ci = cf.elements.code, list = null, F = { lv: 0, kind: '', topic: '', set: '', q: '', st: '' };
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
      else if (p && p.known) { t = p.known + ' has a plan, and your email fits. Type the code from your teacher once.'; showCode(); } else if (s) t = 'There is no plan for ' + s.email + '. ' + (G ? 'Sign out and use your college email, or type the code from your teacher.' : 'Type the code from your teacher.');
      else t = G ? 'Continue with your college email. If your college has a plan, the questions open at once.' : 'Your teacher has a code for you. Type it once, then sign in with your college email.'; why.textContent = t; why.className = bad ? 'msg err' : '';
    };
    has.addEventListener('click', function () { showCode(); ci.focus(); }); byMail.addEventListener('click', function () { window.CNSign.open({ title: 'Use your college email', text: 'Press Continue with Google and choose the email of your college.', next: location.href.split('#')[0] }); });
    var hash = function () { if (location.hash === '#iv-code-box') { showCode(); ci.focus({ preventScroll: true }); } }; hash(); window.addEventListener('hashchange', hash);
    var state = function () {
      var p = P.plan(), on = !!(p && p.access); document.getElementById('iv-in').hidden = !on; document.getElementById('iv-code-box').hidden = on || !P.enabled; gate(p); var ps = document.getElementById('plan'); if (ps) ps.hidden = !!(p && p.owner); $('.iv-hero').classList.toggle('in', on); $('.iv-about').hidden = on;
      var a = $('.iv-hero .btn:not(.primary)'); a.textContent = on ? 'All questions' : 'Get a plan'; a.setAttribute('href', on ? '#iv-in' : '#plan');
      if (on && !list) { room.innerHTML = '<p class="db-wait" role="status">Loading the questions\u2026</p>'; P.ask('iv_list', {}).then(function (r) { all = r; pickAs(AS); }, function () { room.innerHTML = '<p class="db-wait">The questions could not be loaded. Please reload the page.</p>'; }); }
    };
    state(); if (P.session()) P.askPlan(true).then(state); document.addEventListener('cn:plan', state);
    try { var w = JSON.parse(get('cn:code-wait') || 'null'); if (w && P.session()) { set('cn:code-wait', null); if (Date.now() - w[1] < 36e5) { showCode(); ci.value = w[0]; cf.requestSubmit(); } } } catch (e) { /* ignore */ }
    $$('.iv-set').forEach(function (d) { var s = SETS.filter(function (x) { return x.id === d.getAttribute('data-set'); })[0]; if (s.about) d.appendChild(el('p', '', s.about)); });

    /* the owner can look at the page with the eyes of a student of any plan */
    var all = null, AS = (new URLSearchParams(location.search).get('as') || ''), NAMES = ['basic', 'essential', 'enterprise'];
    var pickAs = function (k) { AS = (P.plan() || {}).owner && NAMES.indexOf(k) >= 0 ? k : ''; list = AS ? all.filter(function (q) { return (q.tier || 1) <= NAMES.indexOf(AS) + 1; }) : all; F = { lv: 0, kind: '', topic: '', set: '', q: '', st: '' }; $$('.iv-can').forEach(function (e) { e.remove(); }); $$('.iv-set.can').forEach(function (e) { e.classList.remove('can'); }); draw(); };
    var asBar = function () { var b = el('div', 'iv-as'); b.appendChild(el('b', '', 'Look at the page as')); [['', 'Owner']].concat(NAMES.map(function (n) { return [n, n.charAt(0).toUpperCase() + n.slice(1) + ' student']; })).forEach(function (x) { var c = btn('', x[1] + ' (' + all.filter(function (q) { return !x[0] || (q.tier || 1) <= NAMES.indexOf(x[0]) + 1; }).length + ')', function () { pickAs(x[0]); }); c.setAttribute('aria-pressed', AS === x[0] ? 'true' : 'false'); b.appendChild(c); }); return b; };
    var draw = function () {
      var p = P.plan() || {}, me = p; if (AS) p = { access: true, level: NAMES.indexOf(AS) + 2, plan: AS, college: 'A college', college_on: true, ends_on: '2030-12-31' }; var tests = !p.level || p.level > 2, done = list.filter(function (q) { return solved(q.slug); }).length, today = list.filter(function (q) { return q.level < 3 && q.kind !== 'pick'; }), day = today[Math.floor(Date.now() / 864e5) % today.length] || list[0]; room.innerHTML = '';
      if (!list.length) { room.appendChild(el('p', 'db-wait', p.owner ? 'The questions are not in your database yet. Load the question file once, then you see all of them here.' : 'The questions are coming soon.')); if (p.owner) { var ld = el('a', 'btn primary', 'Load the questions'); ld.href = '../owner.html#questions'; room.appendChild(ld); } return; }
      if (me.owner && all.length && all[0].tier) room.appendChild(asBar());
      var top = el('div', 'iv-dash'), l = el('div', 'iv-you'); l.innerHTML = '<h2>Your questions</h2><p>' + (p.owner ? 'You are the owner. Everything is open.' : p.college && p.college_on ? esc(p.college) + ', ' + ({ basic: 'Basic', essential: 'Essential', enterprise: 'Enterprise' }[p.plan] || '') + ' plan, until ' + date(p.ends_on) + '.' : p.until ? 'Your plan is open until ' + date(p.until) + '.' : '') + '</p>'; var bars = el('ol', 'iv-bars');
      LV.forEach(function (n, i) { var a = list.filter(function (q) { return q.level === i + 1; }); if (!a.length && p.level && p.level < i + 1) { var no = el('li', 'no'); no.innerHTML = '<span><b>' + n + '</b><em>in a bigger plan</em></span><i></i>'; bars.appendChild(no); return; } var k = a.filter(function (q) { return solved(q.slug); }).length, li = el('li'); li.style.setProperty('--p', a.length ? k / a.length : 0); li.style.setProperty('--i', i); li.innerHTML = '<span><b>' + n + '</b><em>' + (k ? k + ' solved' : 'not started') + '</em></span><i><u></u></i>'; bars.appendChild(li); }); l.appendChild(bars); top.appendChild(l);
      var t = el('a', 'iv-day'); t.href = 'solve.html?question=' + day.slug; t.innerHTML = '<small>Question of the day</small><b>' + esc(day.title) + '</b><span>' + LV[day.level - 1] + ' \u00b7 ' + esc(bare(day)) + '</span><em>' + (solved(day.slug) ? 'Solved. Come back tomorrow' : 'Solve it now') + '</em>'; top.appendChild(t); room.appendChild(top);
      var m = mock(); if (m && m.end > Date.now()) { var go = el('p', 'iv-go'); go.appendChild(document.createTextNode('Your mock test in the style of ' + m.name + ' is still running. ')); var ga = el('a', 'btn small primary', 'Go on'); ga.href = 'solve.html?mock=1&question=' + m.qs[0]; go.appendChild(ga); room.appendChild(go); }
      var f = el('div', 'iv-filter'), has = KINDS.filter(function (k) { return list.some(function (q) { return kind(q) === k[0]; }); });
      function topics(fit) { var c = {}; list.forEach(function (q) { if (fit(q)) c[q.topic] = (c[q.topic] || 0) + 1; }); var e = $('[data-f="topic"]', f), tp = Object.keys(c).sort(); if (F.topic && !c[F.topic]) tp.push(F.topic); e.innerHTML = '<option value="">All topics (' + tp.length + ')</option>' + tp.map(function (x) { return '<option value="' + esc(x) + '">' + esc(F.kind ? bare({ topic: x, kind: 'pick' }) : x) + ' (' + (c[x] || 0) + ')</option>'; }).join(''); e.value = F.topic; }
      f.innerHTML = '<div class="iv-lv iv-kd" role="group" aria-label="Kind of question"><button type="button" data-kd="">Everything</button>' + has.map(function (k) { return '<button type="button" data-kd="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div><div class="iv-lv" role="group" aria-label="Level"><button type="button" data-lv="0">All</button>' + LV.map(function (n, i) { return '<button type="button" data-lv="' + (i + 1) + '">' + n + '</button>'; }).join('') + '</div><label class="iv-s">Search<input type="search" placeholder="Title or topic" value=""></label><label>Topic<select data-f="topic"></select></label><label>Company style<select data-f="set"><option value="">All styles</option>' + SETS.map(function (s) { return '<option value="' + s.id + '">' + esc(s.name) + ' style</option>'; }).join('') + '</select></label><label>Show<select data-f="st"><option value="">All</option><option value="open">Not solved</option><option value="done">Solved</option></select></label>'; room.appendChild(f);
      var info = el('div', 'iv-info'), ul = el('ol', 'iv-list'), none = el('p', 'db-wait', 'Nothing fits. Change the filters.'), most = 40, more = btn('btn iv-more', 'Show more questions', function () { most += 60; apply(true); }); room.appendChild(info); room.appendChild(ul); room.appendChild(more); room.appendChild(none);
      list.forEach(function (q, i) { var li = el('li', solved(q.slug) ? 'done' : ''), a = el('a'); a.href = 'solve.html?question=' + q.slug; a.innerHTML = '<span class="iv-n">' + (solved(q.slug) ? TICK : '') + '<i></i></span><b>' + esc(q.title) + '</b><span class="iv-tp">' + esc(bare(q)) + '</span><span class="iv-l l' + q.level + '">' + LV[q.level - 1] + '</span>'; li.appendChild(a); ul.appendChild(li); q.li = li; q.no = $('.iv-n i', a); });
      $$('[data-kd]', f).concat($$('[data-lv]', f)).forEach(function (b) { b.appendChild(el('small')); });
      function apply(keep) {
        if (keep !== true) most = 40; var s = SETS.filter(function (x) { return x.id === F.set; })[0], n = 0, sol = 0, w = F.q.toLowerCase().split(/\s+/).filter(Boolean);
        // does a question fit all filters? "but" leaves one filter out: so every button can say how many questions it would show
        function ok(q, but) { return (but === 'kind' || !F.kind || kind(q) === F.kind) && (but === 'lv' || !F.lv || q.level === F.lv) && (but === 'topic' || but === 'kind' || !F.topic || q.topic === F.topic) && (but === 'set' || !s || fits(s, q)) && (!F.st || (F.st === 'done') === solved(q.slug)) && w.every(function (x) { return (q.title + ' ' + q.topic).toLowerCase().indexOf(x) >= 0; }); }
        function count(but, more) { return list.filter(function (q) { return ok(q, but) && more(q); }).length; }
        $$('[data-kd]', f).forEach(function (b) { var k = b.getAttribute('data-kd'), c = count('kind', function (q) { return !k || kind(q) === k; }); b.lastChild.textContent = c; b.disabled = !c && k !== F.kind; b.setAttribute('aria-pressed', k === F.kind ? 'true' : 'false'); });
        $$('[data-lv]', f).forEach(function (b) { var k = +b.getAttribute('data-lv'), c = count('lv', function (q) { return !k || q.level === k; }); b.lastChild.textContent = c; b.disabled = !c && k !== F.lv; b.setAttribute('aria-pressed', k === F.lv ? 'true' : 'false'); });
        [].forEach.call($('[data-f="set"]', f).options, function (o) { var x = SETS.filter(function (y) { return y.id === o.value; })[0], c = count('set', function (q) { return !x || fits(x, q); }); o.textContent = (x ? x.name + ' style' : 'All styles') + ' (' + c + ')'; o.disabled = !c && o.value !== F.set; });
        topics(function (q) { return ok(q, 'topic'); });
        list.forEach(function (q) { var yes = ok(q); if (yes) { n++; if (solved(q.slug)) sol++; q.no.textContent = n; } var ok2 = yes && n <= most; if (ok2 && q.li.hidden && !calm) { q.li.classList.remove('pop'); void q.li.offsetWidth; q.li.style.setProperty('--n', Math.min(n % 60, 12)); q.li.classList.add('pop'); } q.li.hidden = !ok2; });
        none.hidden = n > 0; more.hidden = n <= most; info.innerHTML = ''; info.appendChild(el('p', '', (s ? s.name + ' style: ' + s.about + ' ' : '') + n + (n === 1 ? ' question' : ' questions') + ', ' + sol + ' solved.')); if (s && tests) { info.appendChild(btn('btn small primary', 'Start a mock test: ' + testText(s), function () { start(s); })); }
      }
      f.addEventListener('click', function (e) { var d = e.target.closest('[data-kd]'); if (d) { F.kind = d.getAttribute('data-kd'); F.topic = ''; apply(); return; } var b = e.target.closest('[data-lv]'); if (b) { F.lv = +b.getAttribute('data-lv'); apply(); } }); f.addEventListener('input', function (e) { if (e.target.type === 'search') { F.q = e.target.value; apply(); } }); f.addEventListener('change', function (e) { var k = e.target.getAttribute('data-f'); if (k) { F[k] = e.target.value; apply(); } }); apply();
      $$('.iv-set').forEach(function (d) { if (d.classList.contains('can')) return; d.classList.add('can'); var s = SETS.filter(function (x) { return x.id === d.getAttribute('data-set'); })[0], r = el('p', 'iv-can'); r.appendChild(btn('btn small', 'Questions', function () { F.set = s.id; f.querySelector('[data-f="set"]').value = s.id; apply(); room.querySelector('.iv-filter').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); })); if (tests) r.appendChild(btn('btn small primary', 'Mock test', function () { start(s); })); d.appendChild(r); });
    };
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
    Q = q; wait.hidden = true; sv.hidden = false; if (q.kind === 'pick') { sv.classList.add('pick'); document.querySelector('.sv').classList.add('pick'); } lang = q.kind === 'sql' ? 'sql' : 'python'; var last = get('cn:iv-lang'); if (choices().some(function (c) { return c[0] === last; })) lang = last; won = !q.free && solved(slug); document.title = q.title + ' | ' + document.title.split('| ').pop(); document.getElementById('sv-t').textContent = q.title;
    document.getElementById('sv-chips').innerHTML = '<span class="iv-l l' + q.level + '">' + LV[q.level - 1] + '</span><span>' + esc(bare(q)) + '</span>' + (won ? '<span class="ok">Solved</span>' : '') + (q.free ? '<span>Free example</span>' : '');
    if (q.kind === 'pick') { choose(); tabsOn(); nav(); clock(); return; }
    document.getElementById('p-ask').innerHTML = askHtml(); clues(); answer(); langs(); tabsOn(); nav(); clock();
    window.createEditor(document.getElementById('sv-ed'), EDITOR[lang], get(key()) || starter(), function () { run(true); }).then(function (e) { ed = e; status('Ready'); });
  }
  /* a question with four answers */
  function colour(s, l) {
    var W = { python: 'def|return|for|in|if|elif|else|while|break|continue|class|import|from|try|except|finally|lambda|yield|with|as|not|and|or|is|None|True|False|pass|raise|global|nonlocal|del|async|await', javascript: 'function|return|for|of|in|if|else|while|do|break|continue|class|extends|new|const|let|var|try|catch|finally|typeof|null|undefined|true|false|this|async|await|static|get|yield|throw|import', c: 'int|char|float|double|void|for|if|else|while|do|switch|case|break|continue|return|struct|union|enum|static|unsigned|sizeof|const', java: 'int|char|double|boolean|void|for|if|else|while|switch|case|default|break|return|class|extends|implements|interface|new|static|public|try|catch|finally|var|this|super|null|true|false' }[l] || 'if';
    return esc(s).replace(new RegExp('((?:#|//)(?![0-9a-f]{3};)[^\\n]*)|(&quot;(?:\\\\.|(?!&quot;)[^\\n])*&quot;|\'(?:\\\\.|[^\'\\n])*\'|`[^`]*`)|\\b(' + W + ')\\b|\\b(\\d[\\d.]*)\\b', 'g'), function (m, c, t, k, n) { return c ? (/^#(def|end)/.test(c) || (l === 'javascript' && c[0] === '#') || (l === 'c' && /^#(define|include)/.test(c)) ? m : '<i class="c">' + c + '</i>') : t ? '<i class="s">' + t + '</i>' : k ? '<i class="k">' + k + '</i>' : '<i class="n">' + n + '</i>'; });
  }
  function choose() {
    var p = document.getElementById('p-ask'), tries = 0, over = false; ['t-clue', 't-sol'].concat(M ? ['t-talk'] : []).forEach(function (x) { document.getElementById(x).remove(); }); if (!window.CNIdeas.pick(Q) || M) document.getElementById('t-idea').remove();
    p.innerHTML = '<div class="sv-ask"><p>' + md(Q.ask) + '</p></div>' + (Q.code ? '<pre class="pk-code" data-l="' + Q.lang + '"><code>' + colour(Q.code, Q.lang) + '</code></pre>' : ''); var box = el('div', 'pk'), after = el('div', 'pk-after'); after.setAttribute('aria-live', 'polite'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Answers');
    Q.options.forEach(function (o, i) { var b = btn('pk-o', '', function () { take(i); }); b.style.setProperty('--i', i); b.appendChild(el('kbd', '', 'ABCD'[i])); b.appendChild(el('span', Q.code ? 'mono' : '', o)); box.appendChild(b); }); p.appendChild(box); p.appendChild(after);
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
  function status(t) { document.getElementById('sv-status').textContent = t; }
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
    var m = mock() || M, ok = m.qs.filter(function (x) { return m.res[x]; }).length, min = Math.round((Math.min(Date.now(), m.end) - m.start) / 6e4); set('cn:mock', null); M = null;
    var d = el('div', 'congrats'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.innerHTML = '<div class="cg-card"><h2>' + (ok === m.qs.length ? 'All solved!' : 'Test finished') + '</h2><p class="sv-res"><b>' + ok + '</b> of ' + m.qs.length + ' questions</p><p>' + min + ' minutes, in the style of ' + esc(m.name) + '. ' + (ok === m.qs.length ? 'You are ready for more.' : 'Look at the answers of the open ones now. That is where you learn most.') + '</p><p class="row"></p></div>'; m.qs.forEach(function (x, i) { if (!m.res[x]) { var a = el('a', 'btn', 'Question ' + (i + 1)); a.href = 'solve.html?question=' + x; $('.row', d).appendChild(a); } }); var z = el('a', 'btn primary', 'All questions'); z.href = 'index.html'; $('.row', d).appendChild(z); document.body.appendChild(d); z.focus();
  }
  function nav() {
    var a = document.getElementById('sv-prev'), b = document.getElementById('sv-next'); if (Q.free || M) return;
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
