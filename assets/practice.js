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
  function fits(s, q) { return s.levels.indexOf(q.level) >= 0 && s.topics.indexOf(q.topic) >= 0; }
  function mock() { try { return JSON.parse(get('cn:mock') || 'null'); } catch (e) { return null; } }
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';

  /* ================= the list ================= */
  var room = document.getElementById('iv-room');
  if (room) {
    var cf = document.getElementById('code-form'), cm = $('.msg', cf), ci = cf.elements.code, list = null, F = { lv: 0, topic: '', set: '', q: '', st: '' };
    var say = function (t, k) { cm.className = 'msg ' + (k || ''); cm.textContent = t; };
    cf.addEventListener('submit', function (e) {
      e.preventDefault(); var c = ci.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase(); if (c.length < 6) { say('Please type the whole code.', 'err'); ci.focus(); return; }
      if (!P.enabled) { say('Accounts are not switched on yet.', 'err'); return; }
      if (!P.session()) { set('cn:code-wait', JSON.stringify([c, Date.now()])); if (window.CNSign) window.CNSign.open({ title: 'Sign in, then your code opens the questions', text: 'The code belongs to your account, so you can use it on every device.', next: location.href.split('#')[0] }); return; }
      var b = $('button', cf); b.disabled = true; say('Checking\u2026'); P.joinCollege(c).then(function (p) { say('Welcome! You are in the plan of ' + p.college + '.', 'ok'); state(); }, function (er) { say(er.message, 'err'); }).then(function () { b.disabled = false; });
    });
    ci.addEventListener('input', function () { var v = ci.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10); ci.value = v.length > 4 ? v.slice(0, 4) + ' ' + v.slice(4) : v; });
    var state = function () {
      var p = P.plan(), on = !!(p && p.access); document.getElementById('iv-in').hidden = !on; document.getElementById('iv-code-box').hidden = on || !P.enabled; $('.iv-hero').classList.toggle('in', on); $('.iv-about').hidden = on;
      var a = $('.iv-hero .btn:not(.primary)'); a.textContent = on ? 'All questions' : 'Get a plan'; a.setAttribute('href', on ? '#iv-in' : '#plan');
      if (p && p.college && !p.college_on && !on) say('The plan of ' + p.college + ' has ended. Please ask your teacher.', 'err');
      if (on && !list) { room.innerHTML = '<p class="db-wait" role="status">Loading the questions\u2026</p>'; P.ask('iv_list', {}).then(function (r) { list = r; draw(); }, function () { room.innerHTML = '<p class="db-wait">The questions could not be loaded. Please reload the page.</p>'; }); }
    };
    state(); if (P.session()) P.askPlan(true).then(state); document.addEventListener('cn:plan', state);
    try { var w = JSON.parse(get('cn:code-wait') || 'null'); if (w && P.session()) { set('cn:code-wait', null); if (Date.now() - w[1] < 36e5) { ci.value = w[0]; cf.requestSubmit(); } } } catch (e) { /* ignore */ }
    $$('.iv-set').forEach(function (d) { var s = SETS.filter(function (x) { return x.id === d.getAttribute('data-set'); })[0]; if (s.about) d.appendChild(el('p', '', s.about)); });

    var draw = function () {
      var p = P.plan() || {}, tests = !p.level || p.level > 2, done = list.filter(function (q) { return solved(q.slug); }).length, today = list.filter(function (q) { return q.level < 3; }), day = today[Math.floor(Date.now() / 864e5) % today.length] || list[0]; room.innerHTML = '';
      if (!list.length) { room.appendChild(el('p', 'db-wait', p.owner ? 'There are no questions in the database yet. Open the owner page and load the question file.' : 'The questions are coming soon.')); return; }
      var top = el('div', 'iv-dash'), l = el('div', 'iv-you'); l.innerHTML = '<h2>Your questions</h2><p>' + (p.owner ? 'You are the owner. Everything is open.' : p.college && p.college_on ? esc(p.college) + ', ' + ({ basic: 'Basic', essential: 'Essential', enterprise: 'Enterprise' }[p.plan] || '') + ' plan, until ' + date(p.ends_on) + '.' : p.until ? 'Your plan is open until ' + date(p.until) + '.' : '') + '</p>'; var bars = el('ol', 'iv-bars');
      LV.forEach(function (n, i) { var a = list.filter(function (q) { return q.level === i + 1; }); if (!a.length && p.level && p.level < i + 1) { var no = el('li', 'no'); no.innerHTML = '<span><b>' + n + '</b><em>in a bigger plan</em></span><i></i>'; bars.appendChild(no); return; } var k = a.filter(function (q) { return solved(q.slug); }).length, li = el('li'); li.style.setProperty('--p', a.length ? k / a.length : 0); li.style.setProperty('--i', i); li.innerHTML = '<span><b>' + n + '</b><em>' + k + ' / ' + a.length + '</em></span><i><u></u></i>'; bars.appendChild(li); }); l.appendChild(bars); top.appendChild(l);
      var t = el('a', 'iv-day'); t.href = 'solve.html?question=' + day.slug; t.innerHTML = '<small>Question of the day</small><b>' + esc(day.title) + '</b><span>' + LV[day.level - 1] + ' \u00b7 ' + esc(day.topic) + '</span><em>' + (solved(day.slug) ? 'Solved. Come back tomorrow' : 'Solve it now') + '</em>'; top.appendChild(t); room.appendChild(top);
      var m = mock(); if (m && m.end > Date.now()) { var go = el('p', 'iv-go'); go.appendChild(document.createTextNode('Your mock test in the style of ' + m.name + ' is still running. ')); var ga = el('a', 'btn small primary', 'Go on'); ga.href = 'solve.html?mock=1&question=' + m.qs[0]; go.appendChild(ga); room.appendChild(go); }
      var f = el('div', 'iv-filter'), tp = list.map(function (q) { return q.topic; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort();
      f.innerHTML = '<div class="iv-lv" role="group" aria-label="Level"><button type="button" data-lv="0">All</button>' + LV.map(function (n, i) { return '<button type="button" data-lv="' + (i + 1) + '">' + n + '</button>'; }).join('') + '</div><label class="iv-s">Search<input type="search" placeholder="Title or topic" value=""></label><label>Topic<select data-f="topic"><option value="">All topics</option>' + tp.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select></label><label>Company style<select data-f="set"><option value="">All styles</option>' + SETS.map(function (s) { return '<option value="' + s.id + '">' + esc(s.name) + ' style</option>'; }).join('') + '</select></label><label>Show<select data-f="st"><option value="">All</option><option value="open">Not solved</option><option value="done">Solved</option></select></label>'; room.appendChild(f);
      var info = el('div', 'iv-info'), ul = el('ol', 'iv-list'), none = el('p', 'db-wait', 'Nothing fits. Change the filters.'), most = 40, more = btn('btn iv-more', 'Show more questions', function () { most += 60; apply(true); }); room.appendChild(info); room.appendChild(ul); room.appendChild(more); room.appendChild(none);
      list.forEach(function (q, i) { var li = el('li', solved(q.slug) ? 'done' : ''), a = el('a'); a.href = 'solve.html?question=' + q.slug; a.innerHTML = '<span class="iv-n">' + (solved(q.slug) ? TICK : i + 1) + '</span><b>' + esc(q.title) + '</b><span class="iv-tp">' + esc(q.topic) + '</span><span class="iv-l l' + q.level + '">' + LV[q.level - 1] + '</span>'; li.appendChild(a); ul.appendChild(li); q.li = li; });
      function apply(keep) {
        if (keep !== true) most = 40;
        var s = SETS.filter(function (x) { return x.id === F.set; })[0], n = 0, w = F.q.toLowerCase().split(/\s+/).filter(Boolean); $$('[data-lv]', f).forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-lv') === F.lv ? 'true' : 'false'); });
        list.forEach(function (q) { var ok = (!F.lv || q.level === F.lv) && (!F.topic || q.topic === F.topic) && (!s || fits(s, q)) && (!F.st || (F.st === 'done') === solved(q.slug)) && w.every(function (x) { return (q.title + ' ' + q.topic).toLowerCase().indexOf(x) >= 0; }); if (ok) n++; var ok2 = ok && n <= most; if (ok2 && q.li.hidden && !calm) { q.li.classList.remove('pop'); void q.li.offsetWidth; q.li.style.setProperty('--n', Math.min(n % 60, 12)); q.li.classList.add('pop'); } q.li.hidden = !ok2; });
        none.hidden = n > 0; more.hidden = n <= most; info.innerHTML = ''; info.appendChild(el('p', '', n + (n === 1 ? ' question' : ' questions') + (done ? ', ' + done + ' solved in all' : ''))); if (s && tests) { info.appendChild(btn('btn small primary', 'Start a mock test: ' + s.test[0].length + ' questions, ' + s.test[1] + ' minutes', function () { start(s); })); }
      }
      f.addEventListener('click', function (e) { var b = e.target.closest('[data-lv]'); if (b) { F.lv = +b.getAttribute('data-lv'); apply(); } }); f.addEventListener('input', function (e) { if (e.target.type === 'search') { F.q = e.target.value; apply(); } }); f.addEventListener('change', function (e) { var k = e.target.getAttribute('data-f'); if (k) { F[k] = e.target.value; apply(); } }); apply();
      $$('.iv-set').forEach(function (d) { if (d.classList.contains('can')) return; d.classList.add('can'); var s = SETS.filter(function (x) { return x.id === d.getAttribute('data-set'); })[0], r = el('p', 'iv-can'); r.appendChild(btn('btn small', 'Questions', function () { F.set = s.id; f.querySelector('[data-f="set"]').value = s.id; apply(); room.querySelector('.iv-filter').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); })); if (tests) r.appendChild(btn('btn small primary', 'Mock test', function () { start(s); })); d.appendChild(r); });
    };
    var start = function (s) {
      var used = [], qs = s.test[0].map(function (lv) { var a = list.filter(function (q) { return q.level === lv && s.topics.indexOf(q.topic) >= 0 && used.indexOf(q.slug) < 0; }); if (!a.length) a = list.filter(function (q) { return q.level === lv && used.indexOf(q.slug) < 0; }); if (!a.length) a = list.filter(function (q) { return used.indexOf(q.slug) < 0; }).slice(-20); var fresh = a.filter(function (q) { return !solved(q.slug); }); if (fresh.length) a = fresh; var x = a[Math.floor(Math.random() * a.length)]; used.push(x.slug); return x.slug; });
      if (!confirm('Start a mock test in the style of ' + s.name + '? ' + qs.length + ' questions, ' + s.test[1] + ' minutes. The clock starts now.')) return;
      set('cn:mock', JSON.stringify({ name: s.name, qs: qs, start: Date.now(), end: Date.now() + s.test[1] * 6e4, res: {} })); location.href = 'solve.html?mock=1&question=' + qs[0];
    };
    return;
  }
  function date(d) { return d ? new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; }

  /* ================= one question ================= */
  var sv = document.getElementById('sv'); if (!sv) return;
  var args = new URLSearchParams(location.search), slug = (args.get('question') || 'sample').replace(/[^a-z0-9-]/g, ''), wait = document.getElementById('sv-wait'), Q = null, ed = null, lang = 'python', busy = false, t0 = Date.now(), used = 0, won = false, M = args.get('mock') ? mock() : null, film = null;
  if (M && (M.qs.indexOf(slug) < 0 || M.end < Date.now() - 36e5)) M = null;
  function stopHere(h, p, links) { if (sv) { sv.remove(); sv = null; } wait.innerHTML = ''; wait.className = 'sv-wait lock'; wait.appendChild(el('h1', '', h)); wait.appendChild(el('p', '', p)); var r = el('p', 'row'); links.forEach(function (l) { if (typeof l[1] === 'function') r.appendChild(btn('btn' + (l[2] ? ' primary' : ''), l[0], l[1])); else { var a = el('a', 'btn' + (l[2] ? ' primary' : ''), l[0]); a.href = l[1]; r.appendChild(a); } }); wait.appendChild(r); }
  function noPlan() { if (P.enabled && !P.session()) stopHere('Sign in to open this question', 'The interview questions are for people with a plan. If you have one, sign in.', [['Sign in', function () { window.CNSign.open({ next: location.href }); }, 1], ['How do I get a plan?', 'index.html#plan']]); else stopHere('This question needs a plan', 'If your college has a plan, type its code on the practice page.', [['Type my code', 'index.html#iv-code-box', 1], ['Ask for a plan', 'index.html#plan'], ['Try the free question', 'solve.html?question=sample']]); }
  if (slug === 'sample') open(JSON.parse(document.getElementById('iv-sample').textContent));
  else if (!P.enabled || !P.session()) setTimeout(noPlan, 0);
  else P.ask('iv_question', { p_slug: slug }).then(function (q) { if (!q) stopHere('This question does not exist', 'Maybe it has a new name now.', [['All questions', 'index.html', 1]]); else open(q); }, function (e) { if (/not in your plan/.test(e.message)) stopHere('This question is in a bigger plan', 'Your college can change its plan at any time. All your solved questions stay.', [['All my questions', 'index.html', 1], ['See the plans', 'index.html#plan']]); else if (/no access|permission|JWT|expired/i.test(e.message)) { P.askPlan(true); noPlan(); } else stopHere('The question could not be loaded', 'Check your internet and try again.', [['Try again', function () { location.reload(); }, 1]]); });

  function fmt(v) { if (lang === 'python') { if (v === null) return 'None'; if (v === true) return 'True'; if (v === false) return 'False'; if (Array.isArray(v)) return '[' + v.map(fmt).join(', ') + ']'; } if (Array.isArray(v)) return '[' + v.map(fmt).join(', ') + ']'; return JSON.stringify(v); }
  function cut(s) { return s.length > 900 ? s.slice(0, 900) + ' \u2026' : s; }
  function starter() { if (Q.kind === 'sql') return '-- Write your query here\nSELECT *\nFROM ' + tables()[0][0] + ';\n'; var a = Q.args.map(function (x) { return x[0]; }).join(', '), t = Q.args.map(function (x) { return x[0] + ': ' + x[1]; }).join(', '); return lang === 'js' ? 'function solve(' + a + ') {\n  // ' + t + '\n  // gives back: ' + Q.ret + '\n  return null;\n}\n' : 'def solve(' + a + '):\n    # ' + t + '\n    # gives back: ' + Q.ret + '\n    return None\n'; }
  function key() { return 'cn:code:iv:' + slug + ':' + lang; }
  function tables() {   // reads the tables of the first data set, so the learner sees them
    var out = []; Q.data[0][0].replace(/CREATE TABLE (\w+) \(([^)]*)\);INSERT INTO \w+ VALUES ((?:'(?:[^']|'')*'|[^';])*);/g, function (m, n, c, v) { var rows = [], row = []; v.replace(/\(|\)|'((?:[^']|'')*)'|NULL|-?[\d.]+/g, function (x, s) { if (x === '(') row = []; else if (x === ')') rows.push(row); else row.push(s !== undefined ? s.replace(/''/g, "'") : x === 'NULL' ? 'NULL' : x); }); out.push([n, c.split(',').map(function (y) { return y.trim().split(' ')[0]; }), rows]); }); return out;
  }
  function table(name, cols, rows, more) { return '<figure class="sv-table"><figcaption>' + esc(name) + '</figcaption><div><table><thead><tr>' + cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.slice(0, more || 20).map(function (r) { return '<tr>' + r.map(function (v) { return '<td' + (v === null || v === 'NULL' ? ' class="nul"' : '') + '>' + esc(v === null ? 'NULL' : v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></figure>'; }
  function askHtml() {
    var h = '<div class="sv-ask">' + Q.ask.split('\n\n').map(function (p) { return '<p>' + md(p) + '</p>'; }).join('') + '</div>';
    if (Q.kind === 'sql') { h += '<h2>The tables</h2>' + tables().map(function (t) { return table(t[0], t[1], t[2]); }).join('') + '<h2>What we want to see</h2>' + table('result', Q.data[0][1], Q.data[0][2]) + '<p class="sv-small">Your query also runs on other data, so do not write the answer by hand. The names of the columns count.' + (Q.ordered ? ' The order counts too.' : '') + '</p>'; return h; }
    for (var i = 0; i < Q.show; i++) { var t = Q.tests[i]; h += '<h2>Example ' + (i + 1) + '</h2><div class="sv-ex"><p><span>Input</span><code>' + Q.args.map(function (a, k) { return esc(a[0] + ' = ' + cut(fmt(t[0][k]))); }).join('<br>') + '</code></p><p><span>Answer</span><code>' + esc(cut(Q.ret === 'str[]' && Q.topic === 'Patterns' ? '' : fmt(t[1]))) + '</code></p>' + (Q.topic === 'Patterns' ? '<pre class="sv-pat">' + esc(t[1].join('\n')) + '</pre>' : '') + (Q.why && Q.why[i] ? '<p><span>Why</span><em>' + md(Q.why[i]) + '</em></p>' : '') + '</div>'; }
    return h + '<h2>Good to know</h2><ul class="sv-lim">' + Q.limits.map(function (x) { return '<li>' + md(x) + '</li>'; }).join('') + '<li>Best way: <code>' + esc(Q.big) + '</code></li></ul>';
  }
  function open(q) {
    Q = q; wait.hidden = true; sv.hidden = false; lang = q.kind === 'sql' ? 'sql' : get('cn:iv-lang') === 'js' ? 'js' : 'python'; won = !q.free && solved(slug); document.title = q.title + ' | ' + document.title.split('| ').pop(); document.getElementById('sv-t').textContent = q.title;
    document.getElementById('sv-chips').innerHTML = '<span class="iv-l l' + q.level + '">' + LV[q.level - 1] + '</span><span>' + esc(q.topic) + '</span>' + (won ? '<span class="ok">Solved</span>' : '') + (q.free ? '<span>Free example</span>' : '');
    document.getElementById('p-ask').innerHTML = askHtml(); clues(); answer(); langs(); tabsOn(); nav(); clock();
    window.createEditor(document.getElementById('sv-ed'), { python: 'python', js: 'javascript', sql: 'sql' }[lang], get(key()) || starter(), function () { run(true); }).then(function (e) { ed = e; status('Ready'); });
  }
  function status(t) { document.getElementById('sv-status').textContent = t; }
  function langs() { var b = document.getElementById('sv-langs'); b.innerHTML = ''; (Q.kind === 'sql' ? [['sql', 'SQL']] : [['python', 'Python'], ['js', 'JavaScript']]).forEach(function (l) { var x = btn('', l[1], function () { if (lang === l[0] || !ed) return; set(key(), ed.get()); lang = l[0]; set('cn:iv-lang', lang); ed.set(get(key()) || starter()); if (window.monaco && monaco.editor.getModels().length) requestAnimationFrame(function () { monaco.editor.setModelLanguage(monaco.editor.getEditors()[0].getModel(), lang === 'js' ? 'javascript' : 'python'); }); langs(); document.getElementById('p-ask').innerHTML = askHtml(); document.getElementById('sv-out').innerHTML = ''; }); x.setAttribute('aria-pressed', lang === l[0] ? 'true' : 'false'); b.appendChild(x); }); }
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
    if (M) { box.hidden = false; c.hidden = true; box.innerHTML = '<b></b><span class="sv-qs"></span><time></time>'; $('b', box).textContent = M.name + ' style'; M.qs.forEach(function (x, i) { var a = el('a', x === slug ? 'on' : M.res[x] ? 'ok' : '', 'Q' + (i + 1)); a.href = 'solve.html?mock=1&question=' + x; $('.sv-qs', box).appendChild(a); }); box.appendChild(btn('btn small', 'Finish', function () { if (confirm('Finish the test now?')) finish(); })); }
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
    if (r.stop) { tiles.remove(); status('Error'); out.appendChild(el('p', 'sv-bad', /^Your code needs/.test(r.stop) ? r.stop : 'Your code has an error.')); if (!/^Your code needs/.test(r.stop)) { out.appendChild(el('pre', 'sv-err', r.stop)); coach(code, r.stop, out); } return; }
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
    if (lang === 'sql') return; function go() { var C = window.CNCoach, r = C && C.explain({ code: code, err: err, out: '', mode: lang }); if (!r) return; var b = el('div', 'coach'); out.appendChild(b); C.card(b, r, { code: code, go: function (n) { ed.go(n); ed.mark(n); } }); if (r.line && ed.mark) ed.mark(r.line); }
    if (window.CNCoach) return go(); var s = document.createElement('script'), here = $('script[src$="practice.js"]').src; s.src = here.replace('practice.js', 'coach.js'); s.onload = go; document.head.appendChild(s);
  }
  function win(out, n) {
    var first = !won; won = true; var w = el('div', 'sv-win'); w.innerHTML = '<span>' + TICK + '</span><div><b>Solved! All ' + n + ' tests are green.</b><p>' + (Q.free ? 'This is how every question works.' : used ? 'You took ' + used + (used === 1 ? ' clue' : ' clues') + '. Try it again tomorrow without one.' : 'Without a clue. Very good.') + '</p></div>'; out.appendChild(w);
    if (Q.free) { var a = el('a', 'btn small primary', 'See all ' + D.count.total + ' questions'); a.href = 'index.html'; w.appendChild(a); } else if (M) { M.res[slug] = 1; set('cn:mock', JSON.stringify(M)); var left = M.qs.filter(function (x) { return !M.res[x]; }); w.appendChild(btn('btn small primary', left.length ? 'Next question' : 'Finish the test', function () { if (left.length) location.href = 'solve.html?mock=1&question=' + left[0]; else finish(); })); } else if (!document.getElementById('sv-next').hidden) w.appendChild(btn('btn small primary', 'Next question', function () { document.getElementById('sv-next').click(); }));
    if (!Q.free) P.mark('@iv/' + slug, true); if (first) answer(); if (!calm) rain(w);
  }
  function rain(w) { var r = w.getBoundingClientRect(), C = ['#2f5bd8', '#9db8f5', '#0b7a4b', '#0f172e']; for (var i = 0; i < 26; i++) { var p = el('i', 'burst'); p.style.cssText = 'left:' + (r.left + 40) + 'px;top:' + (r.top + 20) + 'px;background:' + C[i % 4]; p.style.setProperty('--x', Math.random() * 320 - 60 + 'px'); p.style.setProperty('--y', Math.random() * -190 - 20 + 'px'); p.style.setProperty('--r', Math.random() * 540 - 270 + 'deg'); document.body.appendChild(p); setTimeout((function (e) { return function () { e.remove(); }; })(p), 1100); } }
})();
