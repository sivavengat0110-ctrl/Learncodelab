/* Career pages: ticks that are remembered, "how ready am I", job finder, comparisons, AI map and the journey of a click. */
(function () {
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function json(id) { var e = document.getElementById(id); try { return e ? JSON.parse(e.textContent) : null; } catch (x) { return null; } }
  var P = window.CNProgress, W = { must: 3, should: 2, good: 1, optional: 0 };
  function marks() { return P ? P.get() : {}; }
  function count(d, prefix) { var n = 0; Object.keys(d).forEach(function (k) { if (k.indexOf(prefix) === 0) n++; }); return n; }

  /* ---- ticks ---- */
  $$('[data-mark]').forEach(function (b) { b.addEventListener('change', function () { if (P) P.mark(b.getAttribute('data-mark'), b.checked); }); });
  function paint() {
    var d = marks();
    $$('[data-mark]').forEach(function (b) { b.checked = !!d[b.getAttribute('data-mark')]; });
    $$('[data-bar]').forEach(function (bar) {
      var pre = bar.getAttribute('data-bar'), all = $$('[data-mark^="' + pre + '"]'), n = all.filter(function (b) { return b.checked; }).length;
      $('.progress i', bar).style.width = (all.length ? n / all.length * 100 : 0) + '%';
      $('span', bar).textContent = n + ' of ' + all.length + (all.length && n === all.length ? ' \u2713' : '');
    });
    role(d); cards(d);
  }

  /* ---- one role ---- */
  var page = $('[data-role]');
  function role(d) {
    if (!page) return;
    var have = 0, all = 0;
    $$('[data-layer]', page).forEach(function (li) {
      var rows = $$('#' + li.getAttribute('data-layer') + ' .tech', page), key = rows.filter(function (r) { return W[r.getAttribute('data-p')] > 1; });
      if (!key.length) key = rows;
      var n = key.filter(function (r) { return $('input', r).checked; }).length;
      $('[data-count]', li).textContent = n + '/' + key.length; $('u', li).style.width = (key.length ? n / key.length * 100 : 0) + '%';
      li.classList.toggle('full', key.length > 0 && n === key.length);
      rows.forEach(function (r) { var w = W[r.getAttribute('data-p')]; all += w; if ($('input', r).checked) have += w; });
    });
    $('[data-ready]', page).textContent = Math.round(have / Math.max(1, all) * 100) + '%';
    var info = json('role-data'), next = $('[data-next-course]', page);
    if (info && next) {
      var nx = info.courses.filter(function (c) { return count(d, c[0] + '/') < c[2]; })[0], begun = info.courses.some(function (c) { return count(d, c[0] + '/') > 0; });
      if (nx) { next.href = '../' + nx[0] + '/index.html'; next.firstChild.textContent = (begun ? 'Continue with ' : 'Start with ') + nx[1] + ' '; }
    }
    var g = $('[data-goal]', page), on = !!d['@goal/' + page.getAttribute('data-role')];
    g.setAttribute('aria-pressed', on ? 'true' : 'false'); g.textContent = on ? 'This is my goal \u2713' : 'Make this my goal';
  }
  if (page) {
    var rid = page.getAttribute('data-role');
    $('[data-goal]', page).addEventListener('click', function () {
      if (!P) return; var d = marks(), on = !!d['@goal/' + rid];
      Object.keys(d).forEach(function (k) { if (k.indexOf('@goal/') === 0) P.unmark(k); });
      if (!on) P.mark('@goal/' + rid, true);
    });
    var pf = $$('[data-pf]', page);
    pf.forEach(function (b) {
      b.addEventListener('click', function () {
        var want = b.getAttribute('data-pf');
        pf.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        $$('.tech-group', page).forEach(function (g) {
          var left = 0; $$('.tech', g).forEach(function (t) { var show = want === 'all' || t.getAttribute('data-p') === want; t.hidden = !show; if (show) left++; });
          g.hidden = !left;
        });
      });
    });
    var links = $$('.role-nav a', page), secs = links.map(function (a) { return $(a.getAttribute('href')); });
    var where = function () {
      var i = 0; secs.forEach(function (s, n) { if (s && s.getBoundingClientRect().top < 220) i = n; });
      links.forEach(function (a, n) { if (n === i) { if (a.getAttribute('aria-current') !== 'true') { a.setAttribute('aria-current', 'true'); var box = a.parentNode; box.scrollLeft = a.offsetLeft - box.clientWidth / 2 + a.offsetWidth / 2; } } else a.removeAttribute('aria-current'); });
    };
    window.addEventListener('scroll', where, { passive: true }); where();
  }

  /* ---- all roles: how close am I, search, filter, short quiz ---- */
  var data = json('career-data'), byRole = {};
  if (data) data.roles.forEach(function (r) { byRole[r.id] = r; });
  function closeness(r, d) { var a = 0, h = 0; r.t.forEach(function (t) { var w = t.charAt(0) === '!' ? 3 : 2; a += w; if (d['@skill/' + t.slice(1)]) h += w; }); return a ? h / a : 0; }
  function card(r, note) {
    var li = el('li'), a = el('a'), f = el('span', 'rc-foot'); a.href = r.id + '.html'; a.appendChild(el('b', '', r.n)); a.appendChild(el('small', '', r.s)); f.appendChild(el('span', '', note)); a.appendChild(f); li.appendChild(a); return li;
  }
  function cards(d) {
    if (!data) return;
    var any = count(d, '@skill/') > 0, sec = document.getElementById('match');
    $$('.role-group [data-rid]').forEach(function (a) { var em = $('[data-pct]', a), p = Math.round(closeness(byRole[a.getAttribute('data-rid')], d) * 100); em.hidden = !p; em.textContent = p + '% ready'; });
    sec.hidden = !any;
    if (any) {
      var ul = $('ul', sec); ul.innerHTML = '';
      data.roles.map(function (r) { return [closeness(r, d), r]; }).sort(function (x, y) { return y[0] - x[0]; }).slice(0, 3).forEach(function (x) { ul.appendChild(card(x[1], Math.round(x[0] * 100) + '% ready')); });
    }
  }
  if (data) {
    var q = document.getElementById('role-q'), rg = $$('[data-rg]'), group = 'all';
    var sift = function () {
      var words = q.value.toLowerCase().split(/\s+/).filter(Boolean), total = 0;
      $$('.role-group').forEach(function (g) {
        var n = 0, inGroup = group === 'all' || g.getAttribute('data-g') === group;
        $$('[data-find]', g).forEach(function (li) { var t = li.getAttribute('data-find'), ok = inGroup && (!words.length || (window.CNSearch ? window.CNSearch.fits(t, q.value) : words.every(function (w) { return t.indexOf(w) >= 0; }))); li.hidden = !ok; if (ok) n++; });
        g.hidden = !n; total += n;
      });
      document.getElementById('role-none').hidden = total > 0;
    };
    q.addEventListener('input', sift);
    rg.forEach(function (b) { b.addEventListener('click', function () { group = b.getAttribute('data-rg'); rg.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); sift(); }); });

    var box = document.getElementById('quiz-box'), start = document.getElementById('quiz-start'), at = 0, said = [];
    var ask = function () {
      var it = data.quiz[at]; box.innerHTML = ''; box.className = 'qz';
      var top = el('p', 'qz-top', 'Question ' + (at + 1) + ' of ' + data.quiz.length), h = el('h3', '', it[0]), bar = el('div', 'progress'), fill = el('i'); fill.style.width = (at / data.quiz.length * 100) + '%'; bar.appendChild(fill);
      box.appendChild(top); box.appendChild(bar); box.appendChild(h);
      var opts = el('div', 'opts');
      it[1].forEach(function (o) { var b = el('button', '', o[0]); b.type = 'button'; b.addEventListener('click', function () { said[at] = o[1]; at++; if (at < data.quiz.length) ask(); else tell(); }); opts.appendChild(b); });
      box.appendChild(opts);
      if (at) { var back = el('button', 'btn small', 'Back'); back.type = 'button'; back.addEventListener('click', function () { at--; ask(); }); box.appendChild(back); }
      h.tabIndex = -1; h.focus({ preventScroll: true });
    };
    var tell = function () {
      var want = {}, all = said.join(''); all.split('').forEach(function (c) { want[c] = (want[c] || 0) + 1; });
      var size = function (m) { return Math.sqrt(Object.keys(m).reduce(function (s, k) { return s + m[k] * m[k]; }, 0)); };
      var best = data.roles.map(function (r) { var m = {}, s = 0; r.k.split('').forEach(function (c) { m[c] = (m[c] || 0) + 1; }); Object.keys(m).forEach(function (k) { s += m[k] * (want[k] || 0); }); return [s / (size(m) * size(want)), r]; }).sort(function (a, b) { return b[0] - a[0]; });
      var pick = [], per = {}; best.forEach(function (x) { if (pick.length < 4 && (per[x[1].g] || 0) < 2) { pick.push(x[1]); per[x[1].g] = (per[x[1].g] || 0) + 1; } });
      box.innerHTML = ''; box.className = 'qz done'; var h = el('h3', '', 'These fit you best'), ul = el('ul', 'role-cards');
      pick.forEach(function (r) { ul.appendChild(card(r, r.g)); }); box.appendChild(h); box.appendChild(ul);
      box.appendChild(el('p', 'sub', 'This is a hint, not a test. Open two of them and read "A normal day".'));
      var again = el('button', 'btn small', 'Start again'); again.type = 'button'; again.addEventListener('click', function () { at = 0; said = []; ask(); }); box.appendChild(again); h.tabIndex = -1; h.focus({ preventScroll: true });
    };
    start.addEventListener('click', function () { start.parentNode.hidden = true; $('.careers-top').classList.add('busy'); box.hidden = false; ask(); });
  }

  /* ---- comparisons ---- */
  var table = $('table.cmp:not(.res)');
  if (table) {
    var picks = $$('[data-pick]'), boxes = $$('[data-col]');
    var cols = function () { boxes.forEach(function (b) { $$('[data-n="' + b.getAttribute('data-col') + '"]', table).forEach(function (c) { c.hidden = !b.checked; }); }); };
    if (window.innerWidth < 760 && boxes.length > 2) { boxes.forEach(function (b, i) { b.checked = i < 2; }); }
    boxes.forEach(function (b) { b.addEventListener('change', function () { if (!boxes.some(function (x) { return x.checked; })) b.checked = true; cols(); }); }); cols();
    picks.forEach(function (p) {
      p.addEventListener('click', function () {
        var n = p.getAttribute('data-pick'), on = p.getAttribute('aria-pressed') !== 'true';
        picks.forEach(function (x) { x.setAttribute('aria-pressed', x === p && on ? 'true' : 'false'); });
        $$('.hit', table).forEach(function (c) { c.classList.remove('hit'); });
        if (!on) return;
        boxes[+n].checked = true; cols(); $$('[data-n="' + n + '"]', table).forEach(function (c) { c.classList.add('hit'); });
        var th = $('th[data-n="' + n + '"]', table), wrap = table.parentNode; wrap.scrollTo({ left: Math.max(0, th.offsetLeft - 150), behavior: 'smooth' });
      });
    });
  }

  /* ---- AI map ---- */
  var map = document.getElementById('aimap'), ai = json('ai-data');
  if (map && ai) {
    var info = document.getElementById('ai-info'), NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), now = null; svg.setAttribute('aria-hidden', 'true'); map.appendChild(svg);
    var btn = function (id) { return $('[data-id="' + id + '"]', map); };
    var before = function (id, out) { ai[id].w.forEach(function (x) { if (!out[x]) { out[x] = 1; before(x, out); } }); return out; };
    var wires = function () {
      svg.innerHTML = ''; if (!now) return; var r0 = map.getBoundingClientRect(); svg.setAttribute('width', map.scrollWidth); svg.setAttribute('height', map.scrollHeight);
      var draw = function (a, b, cls) {
        var x = btn(a).getBoundingClientRect(), y = btn(b).getBoundingClientRect(), wide = window.innerWidth >= 980, p = document.createElementNS(NS, 'path');
        if (!wide) return;
        var x1 = x.right - r0.left, y1 = x.top + x.height / 2 - r0.top, x2 = y.left - r0.left, y2 = y.top + y.height / 2 - r0.top;
        if (Math.abs(x.left - y.left) < 10) { x1 = x.left - r0.left; x2 = x1; p.setAttribute('d', 'M' + x1 + ' ' + y1 + ' C' + (x1 - 26) + ' ' + y1 + ' ' + (x2 - 26) + ' ' + y2 + ' ' + x2 + ' ' + y2); }
        else p.setAttribute('d', 'M' + x1 + ' ' + y1 + ' C' + (x1 + (x2 - x1) / 2) + ' ' + y1 + ' ' + (x1 + (x2 - x1) / 2) + ' ' + y2 + ' ' + x2 + ' ' + y2);
        p.setAttribute('class', cls); p.setAttribute('pathLength', '1'); svg.appendChild(p);
      };
      var set = before(now, {}); set[now] = 1;
      Object.keys(set).forEach(function (id) { ai[id].w.forEach(function (w) { draw(w, id, 'need'); }); });
      Object.keys(ai).forEach(function (id) { if (ai[id].w.indexOf(now) >= 0) draw(now, id, 'open'); });
    };
    var choose = function (id) {
      now = id; var need = before(id, {}), opens = Object.keys(ai).filter(function (k) { return ai[k].w.indexOf(id) >= 0; }), t = ai[id];
      $$('[data-id]', map).forEach(function (b) { var k = b.getAttribute('data-id'); b.setAttribute('aria-pressed', k === id ? 'true' : 'false'); b.className = k === id ? '' : need[k] ? 'need' : opens.indexOf(k) >= 0 ? 'open' : 'far'; });
      info.innerHTML = ''; info.appendChild(el('h2', '', t.n)); info.appendChild(el('p', '', t.a + '.'));
      var names = function (a) { return a.map(function (k) { return ai[k].n; }).join(', '); }, order = Object.keys(ai).filter(function (k) { return need[k]; });
      info.appendChild(el('p', 'line', order.length ? 'Learn before: ' + names(order) : 'You can start here right away.'));
      if (opens.length) info.appendChild(el('p', 'line', 'Opens the way to: ' + names(opens)));
      var a = el('a', 'btn primary', 'Course: ' + t.cn); a.href = '../' + t.c + '/index.html'; info.appendChild(a); wires();
    };
    $$('[data-id]', map).forEach(function (b) { b.addEventListener('click', function () { choose(b.getAttribute('data-id')); }); });
    window.addEventListener('resize', wires); choose('rag');
  }

  /* ---- journey of one click ---- */
  var jr = document.getElementById('journey'), jd = json('j-data');
  if (jr && jd) {
    var i = 0, items = $$('li', jr), text = document.getElementById('j-text');
    var go = function (n) {
      i = (n + jd.length) % jd.length; items.forEach(function (li, k) { li.className = k < i ? 'past' : k === i ? 'on' : ''; });
      text.innerHTML = ''; text.appendChild(el('b', '', jd[i].title + '. ')); text.appendChild(document.createTextNode(jd[i].text)); text.classList.remove('in'); void text.offsetWidth; text.classList.add('in');
      $('[data-j-next]', jr).textContent = i === jd.length - 1 ? 'Start again' : 'Next step';
      var ol = $('ol', jr); ol.scrollTo({ left: items[i].offsetLeft - ol.clientWidth / 2 + items[i].offsetWidth / 2, behavior: 'smooth' });
    };
    $$('[data-j]', jr).forEach(function (b) { b.addEventListener('click', function () { go(+b.getAttribute('data-j')); }); });
    $('[data-j-next]', jr).addEventListener('click', function () { go(i + 1); }); $('[data-j-prev]', jr).addEventListener('click', function () { go(Math.max(0, i - 1)); });
  }

  /* ---- search in the list of technologies ---- */
  var tq = document.getElementById('tech-q');
  if (tq) tq.addEventListener('input', function () {
    var words = tq.value.toLowerCase().split(/\s+/).filter(Boolean), total = 0;
    $$('.tech-group.dir').forEach(function (g) { var n = 0; $$('li', g).forEach(function (li) { var t = li.getAttribute('data-find'), ok = !words.length || (window.CNSearch ? window.CNSearch.fits(t, tq.value) : words.every(function (w) { return t.indexOf(w) >= 0; })); li.hidden = !ok; if (ok) n++; }); g.hidden = !n; total += n; });
    document.getElementById('tech-none').hidden = total > 0;
  });

  document.addEventListener('cn:progress', paint); paint();
})();
