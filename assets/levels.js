/* Levels: every course is cut into Level 1, 2, 3 ... A lesson opens when the one before it is finished.
   Course page: which levels are open. Lesson page: open, locked, or read only for a visitor who came from a search engine. */
(function () {
  var P = window.CNProgress, box = document.getElementById('order'), O = null;
  try { O = box && JSON.parse(box.textContent); } catch (e) { /* not a course */ }
  var slot = document.getElementById('acct-slot'), root = (slot && slot.getAttribute('data-root')) || '';
  if (!O || !P) { window.CNLevels = null; return; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function toast(t) { document.dispatchEvent(new CustomEvent('cn:toast', { detail: t })); }
  var TICK = '<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
  var LOCK = '<svg class="lk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path class="sh" d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="5.500" y="11" width="13" height="9" rx="2.500" fill="currentColor" stroke="none"/></svg>';

  var ALL = O.lessons.map(function (x, i) { return { id: O.id + '/' + x[0], href: x[0] + '.html', title: x[1], lv: x[2], i: i }; });
  function find(id) { return ALL.filter(function (l) { return l.id === id; })[0]; }
  function next() { var d = P.get(); return ALL.filter(function (l) { return !d[l.id]; })[0] || null; }
  function boss() { var p = P.plan && P.plan(); return !!(p && p.owner); }   // the owner of the site may look at every lesson
  // new lessons can come into a course later. Whoever was already further keeps the place
  function reach() { var d = P.get(), k = -1; ALL.forEach(function (l) { if (d[l.id]) k = l.i; }); return ALL[k + 1] || null; }
  function isOpen(id) { if (boss()) return true; var n = next(), f = reach(); return !!P.get()[id] || !!(n && n.id === id) || !!(f && f.id === id); }
  function level(n) { var d = P.get(), some = ALL.filter(function (l) { return l.lv === n; }), k = some.filter(function (l) { return d[l.id]; }).length, nx = next(), far = reach(); return { n: n, total: some.length, done: k, first: some[0], state: k === some.length ? 'done' : (!nx || nx.lv >= n || (far && far.lv >= n) || boss() ? 'now' : 'locked') }; }
  function stones() { var h = ''; for (var i = 1; i <= O.levels; i++) { var v = level(i); h += '<li class="' + v.state + '"><span><b>' + i + '</b>' + TICK + LOCK + '</span><i>Level ' + i + ({ done: ', finished', now: ', open', locked: ', locked' })[v.state] + '</i></li>'; } return '<ol class="stones" aria-label="Levels of this course">' + h + '</ol>'; }

  /* ---- which kind of visitor is this? ---- */
  var cfgEl = document.getElementById('wb-data'), me = null;
  try { me = cfgEl && find(JSON.parse(cfgEl.textContent).id); } catch (e) { /* ignore */ }
  function started() { var d = P.get(); return ALL.some(function (l) { return d[l.id]; }); }
  function fromInside() { try { return !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) { return false; } }
  // guest: may read this one page. With accounts: everyone who is not signed in. Without accounts: someone who landed here from outside.
  function guest() { return P.enabled ? !P.session() : !!me && !started() && !isOpen(me.id) && !fromInside(); }
  function mode() { return !me ? 'course' : guest() ? 'guest' : isOpen(me.id) ? 'open' : 'locked'; }

  /* ---- the map of the course: stops on a road, only one level is open below it ---- */
  var map = document.getElementById('level-map'), chosen = 0;
  function drawMap(n) {
    if (!map) return; map.hidden = false; map.parentNode.classList.add('mapped'); var here = n ? n.lv : O.levels, now = chosen || here;
    $$('li[data-lv]', map).forEach(function (li) { var k = +li.getAttribute('data-lv'), v = level(k), b = $('button', li); li.classList.remove('done', 'now', 'locked'); li.classList.add(v.state); li.classList.toggle('here', k === here && !!n); b.setAttribute('aria-pressed', k === now ? 'true' : 'false'); b.setAttribute('aria-label', 'Level ' + k + ': ' + v.first.title + ({ done: ', finished', now: ', open', locked: ', locked' })[v.state]); });
    $('.lm-end', map).classList.toggle('won', !n); $$('.lvl').forEach(function (s) { s.classList.toggle('show', +s.getAttribute('data-lv') === now); s.classList.toggle('here', !!n && +s.getAttribute('data-lv') === here); }); road(n ? here : O.levels + 1);
  }
  function road(here) {
    var ol = $('ol', map), li = $$('li', ol), w = ol.clientWidth; if (!w) return; var cols = Math.min(w > 640 ? (li.length === 5 ? 5 : 4) : 3, li.length), far = w > 640 ? 118 : 64;
    ol.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))';
    li.forEach(function (e, i) { var r = Math.floor(i / cols), c = i % cols; e.style.gridRow = r + 1; e.style.gridColumn = (r % 2 ? cols - 1 - c : c) + 1; e.style.setProperty('--dy', (c % 2 ? 14 : 0) + 'px'); });
    var o = map.getBoundingClientRect(), P2 = li.map(function (e) { var t = $('.lm-t', e).getBoundingClientRect(); return [t.left - o.left + t.width / 2, t.top - o.top + t.height / 2]; });
    function line(a, z) { var d = ''; for (var i = a; i < z; i++) { var p = P2[i], q = P2[i + 1]; if (!q) break; if (!d) d = 'M' + p; var down = Math.floor((i + 1) / cols) !== Math.floor(i / cols), out = Math.floor(i / cols) % 2 ? -1 : 1; d += down ? 'C' + [p[0] + out * far, p[1] + 6, q[0] + out * far, q[1] - 6, q[0], q[1]] : 'C' + [(p[0] + q[0]) / 2, p[1], (p[0] + q[0]) / 2, q[1], q[0], q[1]]; } return d || 'M0 0'; }
    var s = $('.lm-road', map); s.setAttribute('viewBox', '0 0 ' + o.width + ' ' + o.height); $('.a', s).setAttribute('d', line(0, li.length - 1)); $('.e', s).setAttribute('d', line(0, li.length - 1)); $('.c', s).setAttribute('d', line(0, li.length - 1)); $('.b', s).setAttribute('d', line(0, here - 1));
    var me2 = $('.lm-me', map), at = P2[Math.min(here, li.length) - 1]; me2.style.transform = 'translate(' + (at[0] - 30) + 'px,' + (at[1] - 110) + 'px)';
    shape = { w: Math.round(o.width), h: Math.round(o.height), points: P2.map(function (p) { return p.map(Math.round); }), cols: cols, far: far, here: here, chosen: chosen, states: li.map(function (e) { return e.classList.contains('done') || e.classList.contains('won') ? 'done' : e.classList.contains('now') ? 'now' : 'locked'; }), colors: li.map(function (e) { return getComputedStyle($('.lm-t', e)).getPropertyValue('--c').trim(); }), labels: $$('strong, small', ol).map(function (e) { var r = e.getBoundingClientRect(); return [r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top].map(Math.round); }) }; if (M3) M3.set(shape);
  }
  /* the 3D picture: loaded when the map comes into view. Without it (old phone, no graphics) the flat map stays */
  var M3 = null, shape = null;
  function load3d() {
    var c = document.createElement('canvas'), gl = null, weak = false; try { gl = c.getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!gl) { weak = true; gl = document.createElement('canvas').getContext('webgl2'); } } catch (e) { /* no graphics */ } if (!gl) { map.classList.add('flat'); return; } var g = gl.getExtension('WEBGL_debug_renderer_info'); if (g && /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(g.UNMASKED_RENDERER_WEBGL))) weak = true; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
    // weak: no graphics card. Then the 3D picture stands still, so the page stays fast
    var s = document.createElement('script'); s.src = root + 'assets/map3d.js?v=' + (window.CN_V || ''); s.onload = function () { (document.fonts && document.fonts.ready || Promise.resolve()).then(function () { M3 = window.CNMap3D && window.CNMap3D(map, weak && !window.CN_MOVE); if (!M3) { map.classList.add('flat'); return; } map.classList.add('d3'); drawMap(next()); }); }; s.onerror = function () { map.classList.add('flat'); }; if (weak && !window.CN_MOVE) setTimeout(function () { document.head.appendChild(s); }, 900); else document.head.appendChild(s);
  }
  if (map) {
    if ('IntersectionObserver' in window && !(navigator.connection && navigator.connection.saveData)) { var eye = new IntersectionObserver(function (e) { if (e[0].isIntersecting && innerWidth) { eye.disconnect(); load3d(); } }, { rootMargin: '200px' }); eye.observe(map); } else map.classList.add('flat');
    $$('li', map).forEach(function (li, i) { li.addEventListener('mouseenter', function () { if (M3) M3.hover(i); }); li.addEventListener('mouseleave', function () { if (M3) M3.hover(-1); }); });
    map.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; chosen = +b.parentNode.getAttribute('data-lv'); links(); var s = document.getElementById('lvl-' + chosen); s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); var r = s.getBoundingClientRect(); if (r.top > innerHeight - 160 || r.bottom > innerHeight) s.scrollIntoView({ block: r.height > innerHeight - 180 ? 'start' : 'nearest', behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
    var w0 = 0; window.addEventListener('resize', function () { if (innerWidth !== w0) { w0 = innerWidth; links(); } }); window.addEventListener('load', function () { links(); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { links(); });
  }

  /* ---- links to lessons ---- */
  function links() {
    $$('a[data-lesson-id]').forEach(function (a) {
      var l = find(a.getAttribute('data-lesson-id')); if (!l) return; var shut = !isOpen(l.id) && a.getAttribute('aria-current') !== 'page', li = a.parentNode;
      a.classList.toggle('locked', shut); if (li.tagName === 'LI') li.classList.toggle('locked', shut);
      if (shut) a.setAttribute('aria-disabled', 'true'); else a.removeAttribute('aria-disabled');
    });
    var n = next();
    $$('.lvl').forEach(function (s) {
      var v = level(+s.getAttribute('data-lv')); s.classList.remove('done', 'now', 'locked'); s.classList.add(v.state);
      var t = $('.lvl-t', s); t.hidden = v.state !== 'done' || O.levels < 4; if (!t.hidden && !t.hasAttribute('aria-expanded')) t.setAttribute('aria-expanded', 'false'); if (t.hidden) t.removeAttribute('aria-expanded');   // finished levels are folded
      $('.lvl-s', s).textContent = v.state === 'done' ? 'Finished' : v.state === 'locked' ? 'Finish level ' + (v.n - 1) + ' first' : v.done ? v.done + ' of ' + v.total + ' done' : 'Open';
    });
    drawMap(n);
    $$('.path li').forEach(function (li) { var a = $('a', li); li.classList.toggle('next', !!n && a.getAttribute('data-lesson-id') === n.id); });
    var bt = $('[data-badge-text]'); if (bt && !n) bt.textContent = 'You earned this badge. Open it and share it.';
    var sb = $('.side-badge'); if (sb) sb.classList.toggle('won', !n);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-lesson-id].locked'); if (!a) return;
    e.preventDefault(); e.stopPropagation(); var n = next(), li = a.parentNode; li.classList.remove('nope'); void li.offsetWidth; li.classList.add('nope');
    if (n) toast('Locked. First finish \u201c' + n.title + '\u201d in level ' + n.lv + '.');
  }, true);

  $$('.lvl-t').forEach(function (t) { t.addEventListener('click', function () { t.setAttribute('aria-expanded', t.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'); }); });

  /* ---- the lesson page ---- */
  var shell = $('.lesson-shell'), top = $('.lesson-top'), panel = null, waited = !P.session();
  function lockPage(loading) {
    var n = next() || ALL[0];
    if (!panel) { panel = document.createElement('section'); panel.className = 'lock-page'; shell.parentNode.insertBefore(panel, shell); }
    panel.innerHTML = loading ? '<p class="lock-wait" role="status">Loading your progress\u2026</p>' : '<span class="lock-big">' + LOCK + '</span><h1>This lesson is locked</h1><p>\u201c' + esc(me.title) + '\u201d is in level ' + me.lv + '. The levels open one after another, so you always know enough for the next step.</p>' + stones() +
      '<p class="row"><a class="btn primary" href="' + n.href + '">Go to my lesson: ' + esc(n.title) + '</a><a class="btn" href="index.html">See all levels</a></p>';
    shell.hidden = true; if (top) top.hidden = true;
  }
  var scene = !!document.getElementById('scene'), go = $('.pager [data-go]'), run = document.getElementById('run');
  function page() {
    links(); if (!me) return;
    var m = mode(); document.documentElement.setAttribute('data-lesson', m);
    if (m === 'locked') lockPage(!waited); else if (panel) { panel.remove(); panel = null; shell.hidden = false; if (top) top.hidden = false; window.dispatchEvent(new Event('resize')); }
    var d = !!P.get()[me.id]; if (go) { d = d || boss(); go.classList.toggle('locked', !d); go.setAttribute('aria-disabled', d ? 'false' : 'true'); }
    var g = $('.guest-note');
    if (m === 'guest' && !g) {
      g = document.createElement('div'); g.className = 'guest-note';
      g.innerHTML = '<span>' + LOCK + '</span><p>' + '<b>You can read this lesson' + (scene ? ' and play the first round' : '') + '.</b> ' + (P.enabled ? 'Sign in to ' + (scene ? 'play all rounds' : 'run the code, finish the challenge') + ' and earn the badge.' : 'The course starts with level 1. Begin there to ' + (scene ? 'play all rounds' : 'run the code') + ' and earn the badge.') + '</p>' + (P.enabled ? '<button class="btn small primary" type="button">Sign in</button>' : '<a class="btn small primary" href="' + ALL[0].href + '">Start level 1</a>');
      var wb = $('.workbench'); wb.parentNode.insertBefore(g, wb);
      var b = $('button', g); if (b) b.addEventListener('click', ask);
    } else if (g && m !== 'guest') g.hidden = true; else if (g) g.hidden = false;
  }
  function ask() { if (window.CNSign) window.CNSign.open({ course: O.name, title: 'Sign in to start ' + O.name, text: 'It is free and takes a few seconds. You begin with level 1, and your progress is saved.', next: new URL(isOpen(me.id) ? me.href : (next() || ALL[0]).href, location.href).href }); }
  if (go) go.addEventListener('click', function (e) {
    if (go.getAttribute('aria-disabled') !== 'true') return; e.preventDefault(); e.stopPropagation();
    if (mode() === 'guest') { if (P.enabled) ask(); else location.href = ALL[0].href; return; }
    var t = $('.task'); toast('First finish the challenge. Then the next lesson opens.');
    if (t) { t.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); t.classList.remove('nope'); void t.offsetWidth; t.classList.add('nope'); }
  });

  /* ---- a level is finished ---- */
  document.addEventListener('cn:lesson', function (e) {
    var l = find(e.detail && e.detail.id); if (!l) return; var v = level(l.lv); if (v.state !== 'done' || !next()) return;   // the end of the course has its own message
    var n = level(l.lv + 1), w = document.createElement('div'), prev = document.activeElement;
    w.className = 'congrats level'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'lu-h');
    w.innerHTML = '<div class="cg-card"><h2 id="lu-h">Level ' + v.n + ' finished!</h2>' + stones() + '<p>Level ' + n.n + ' is open now. It begins with <strong>' + esc(n.first.title) + '</strong>.</p><p class="row"><a class="btn primary" href="' + n.first.href + '">Start level ' + n.n + '</a><button class="btn" type="button">Stay on this page</button></p></div>';
    var li = $$('.stones li', w); li[v.n - 1].classList.add('just'); li[n.n - 1].classList.add('opening');
    document.body.appendChild(w); var ls = $('.stones', w), at = li[n.n - 1]; ls.scrollLeft = at.offsetLeft - ls.clientWidth / 2;
    function close() { w.remove(); document.removeEventListener('keydown', key); if (prev && prev.focus) prev.focus(); }
    function key(ev) { if (ev.key === 'Escape') close(); }
    $('button', w).addEventListener('click', close); document.addEventListener('keydown', key); $('a.primary', w).focus();
  });

  window.CNLevels = { order: O, all: ALL, next: next, isOpen: isOpen, level: level, mode: mode, stones: stones,
    // called by the editor before it runs the learner's code
    allow: function () { var m = mode(); if (m === 'guest') { if (P.enabled) ask(); else toast('This course starts with level 1. Begin there.'); return false; } return m === 'open'; } };
  page(); document.addEventListener('cn:progress', page); document.addEventListener('cn:plan', page);
  if (!waited) { var end = function () { if (!waited) { waited = true; page(); } }; P.ready.then(end, end); setTimeout(end, 6000); }
})();
