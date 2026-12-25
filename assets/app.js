/* Site-wide behaviour: scroll reveal, progress, animated hero, live demo, optional ads. */
(function () {
  // ---- Settings you may change ----
  // Paste your AdSense publisher id here after Google approves your site, e.g. "ca-pub-1234567890123456".
  var ADSENSE_CLIENT = '';
  // ---------------------------------

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  // ---- Reveal on scroll ----
  var rev = $$('.reveal');
  if (rev.length) {
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      rev.forEach(function (el) { io.observe(el); });
    } else { rev.forEach(function (el) { el.classList.add('in'); }); }
  }

  // ---- Saved progress (re-drawn whenever progress changes) ----
  function done() { return window.CNProgress ? window.CNProgress.get() : {}; }
  function countFor(d, id) { var n = 0; Object.keys(d).forEach(function (k) { if (k.indexOf(id + '/') === 0) n++; }); return n; }
  var courseMap = null;
  try { var cm = document.getElementById('course-map'); if (cm) courseMap = JSON.parse(cm.textContent); } catch (e) {}

  function ring0() { var r = $('[data-ring]'); return r ? r.getAttribute('data-ring') : ''; }
  function renderProgress() {
    var d = done();
    $$('[data-course]').forEach(function (row) {
      var id = row.getAttribute('data-course'), total = +row.getAttribute('data-total'), n = countFor(d, id);
      var bar = $('.progress i', row);
      if (bar && total) bar.style.width = Math.round((n / total) * 100) + '%';
      var label = $('[data-progress-label]', row);
      if (label) label.textContent = n ? (n + ' of ' + total + ' done') : (total + ' lessons');
      row.classList.toggle('complete', total > 0 && n >= total);
      var next = $('[data-next]', row);
      if (next && courseMap && courseMap[id]) {
        var nx = courseMap[id].filter(function (l) { return !d[l.id]; })[0];
        next.innerHTML = nx ? 'Level ' + nx.lv + ' of ' + courseMap[id][courseMap[id].length - 1].lv + '. Next: ' + esc(nx.title) : 'Course complete';
      }
    });
    $$('[data-lesson-id]').forEach(function (a) {
      var isDone = !!d[a.getAttribute('data-lesson-id')];
      a.classList.toggle('done', isDone);
      if (a.parentNode.tagName === 'LI') a.parentNode.classList.toggle('done', isDone);
    });
    $$('[data-pill]').forEach(function (a) {
      var id = a.getAttribute('data-pill'), total = +a.getAttribute('data-total'), n = countFor(d, id);
      a.classList.toggle('complete', total > 0 && n >= total);
      var i = $('.mini u', a); if (i) i.style.width = (total ? Math.round(n / total * 100) : 0) + '%';
    });
    $$('[data-c]').forEach(function (a) {
      var id = a.getAttribute('data-c'), total = +a.getAttribute('data-total'), n = countFor(d, id), full = total > 0 && n >= total;
      a.classList.toggle('complete', full);
      var em = $('em', a); if (em) em.textContent = full ? 'Done \u2713' : (n ? n + ' of ' + total + ' done' : total + ' lessons');
    });
    var rb = $('.road-bar');
    if (rb) {
      var seen = {}, rt = 0, rn = 0;
      $$('.road [data-c]').forEach(function (a) { var id = a.getAttribute('data-c'); if (seen[id]) return; seen[id] = 1; rt += +a.getAttribute('data-total'); rn += countFor(d, id); });
      $('.progress i', rb).style.width = (rt ? rn / rt * 100 : 0) + '%'; $('span', rb).textContent = rn + ' of ' + rt + ' lessons done';
      $$('.road > li').forEach(function (li) { var as = $$('[data-c]', li); li.classList.toggle('complete', as.length > 0 && as.every(function (a) { return a.classList.contains('complete'); })); });
    }
    $$('[data-start]').forEach(function (start) {
      var links = $$('.path a[data-lesson-id]'), nx2 = links.filter(function (l) { return !d[l.getAttribute('data-lesson-id')]; })[0], any = links.some(function (l) { return d[l.getAttribute('data-lesson-id')]; });
      start.href = nx2 ? nx2.getAttribute('href') : '../badges/' + ring0() + '.html';
      start.textContent = !nx2 ? 'See my badge' : any ? 'Continue: ' + $('b', nx2).textContent : 'Start lesson 1';
    });
    var ring = $('[data-ring]');
    if (ring) {
      var cid = ring.getAttribute('data-ring'), tot = +ring.getAttribute('data-total'), c = countFor(d, cid);
      var fg = $('.fg', ring);
      if (fg) fg.style.strokeDashoffset = String(289 - 289 * (c / tot));
      ring.classList.toggle('zero', !c);
      var b = $('b', ring); if (b) b.textContent = c + '/' + tot;
    }
    var bn = $('[data-banner]');
    if (bn) {
      var bid = bn.getAttribute('data-banner'), bt = +bn.getAttribute('data-total'), bd = countFor(d, bid);
      bn.hidden = false; bn.classList.toggle('is-complete', bd >= bt);
      bn.textContent = bd >= bt ? '\u2713 Course complete. Well done!' : (window.CNLevels && bd ? 'Level ' + window.CNLevels.next().lv + ' of ' + window.CNLevels.order.levels + ', ' : '') + (bd ? (bt - bd) + (bt - bd === 1 ? ' lesson' : ' lessons') + ' to go.' : 'Not started yet.');
    }
    var sum = $('#dash-summary');
    if (sum && courseMap) {
      var all = 0, doneAll = 0, courses = 0;
      Object.keys(courseMap).forEach(function (id) { var t = courseMap[id].length, n = countFor(d, id); all += t; doneAll += n; if (n >= t) courses++; });
      $('[data-sum="lessons"]', sum).textContent = doneAll + ' / ' + all;
      $('[data-sum="courses"]', sum).textContent = courses;
      $('[data-sum="percent"]', sum).textContent = (all ? Math.round(doneAll / all * 100) : 0) + '%';
    }
    // dashboard: badges, and the level the learner has reached in each course
    var bl = $('#badges');
    if (bl && courseMap) {
      var won = Object.keys(courseMap).filter(function (id) { return courseMap[id].every(function (l) { return d[l.id]; }); }), names = window.CN_COURSES || {};
      bl.hidden = !won.length; $('ul', bl).innerHTML = won.map(function (id) { var t = Math.max.apply(null, courseMap[id].map(function (l) { return d[l.id]; })); return '<li><a href="badges/' + id + '.html"><img src="assets/badges/' + id + '.jpg" width="1200" height="630" alt="" loading="lazy"><b>' + esc((names[id] || { n: id }).n) + '</b><small>' + (t > 1 ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '. ' : '') + 'Open and share</small></a></li>'; }).join('');
    }
    // dashboard: the job the learner chose on a career page
    var goal = $('#goal'), gm = document.getElementById('goal-map');
    if (goal && gm) {
      var chosen = Object.keys(d).filter(function (k) { return k.indexOf('@goal/') === 0; })[0], roles = JSON.parse(gm.textContent), rid = chosen && chosen.slice(6);
      goal.hidden = !(rid && roles[rid]);
      if (rid && roles[rid] && courseMap) {
        var mine = roles[rid][1]; if (rid === 'software-engineer') try { mine = JSON.parse(localStorage.getItem('cn:secourses')) || mine; } catch (e) { /* the standard path */ }
        var gt = 0, gd = 0; mine.forEach(function (id) { var len = (courseMap[id] || []).length; gt += len; gd += d['@know/' + id] ? len : countFor(d, id); });
        goal.href = 'careers/' + rid + '.html'; $('b', goal).textContent = roles[rid][0]; $('i', goal).style.width = (gt ? gd / gt * 100 : 0) + '%'; $('em', goal).textContent = gd + ' of ' + gt + ' lessons';
      }
    }
  }
  document.addEventListener('cn:progress', renderProgress);
  setTimeout(renderProgress, 60);

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  // ---- Ads: only load once you have set ADSENSE_CLIENT ----
  if (ADSENSE_CLIENT) {
    var s = document.createElement('script');
    s.async = true; s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ADSENSE_CLIENT;
    document.head.appendChild(s);
    $$('.ad-slot').forEach(function (slot) {
      slot.innerHTML = '<ins class="adsbygoogle" style="display:block" data-ad-client="' + ADSENSE_CLIENT + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* ignore */ }
    });
  }
})();

// ---- My progress page without accounts (signin.js draws the box when accounts are set up) ----
(function () {
  var box = document.getElementById('account-body');
  if (box && !(window.CNProgress && window.CNProgress.enabled)) box.innerHTML = '<p>Your progress is saved in this browser. Accounts to keep progress on every device will be available soon.</p>';
})();

// ---- Header: profile at the top right ----
(function () {
  var slot = document.getElementById('acct-slot');
  if (!slot) return;
  var root = slot.getAttribute('data-root') || '';
  function esc3(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function draw() {
    var P = window.CNProgress;
    if (!P || !P.enabled) { slot.innerHTML = ''; return; }
    var s = P.session();
    if (!s) { slot.innerHTML = '<a class="acct-in" href="' + root + 'dashboard.html#account">Sign in</a>'; return; }
    var name = s.name || (s.email || 'You').split('@')[0], pl = P.plan();
    slot.innerHTML = '<details class="acct-menu"><summary aria-label="Account menu for ' + esc3(name) + '"><span class="avatar" aria-hidden="true">' + esc3(name.charAt(0).toUpperCase()) + '</span><span class="acct-name">' + esc3(name) + '</span></summary>' +
      '<div class="acct-pop"><p><strong>' + esc3(name) + '</strong><br><small>' + esc3(s.email || '') + '</small></p><a href="' + root + 'dashboard.html">My progress</a>' + (pl && pl.owner ? '<a href="' + root + 'owner.html">Owner page</a>' : '') + (pl && pl.college ? '<a href="' + root + 'college.html">' + esc3(pl.college) + '</a>' : '') + '<button type="button" id="acct-out">Sign out</button></div></details>';
    document.getElementById('acct-out').addEventListener('click', function () { P.signOut(); });
  }
  draw();
  document.addEventListener('cn:progress', draw); document.addEventListener('cn:plan', draw);
  document.addEventListener('click', function (e) { var m = slot.querySelector('details[open]'); if (m && !m.contains(e.target)) m.removeAttribute('open'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var m = slot.querySelector('details[open]'); if (m) { m.removeAttribute('open'); m.querySelector('summary').focus(); } } });
})();

// ---- Only for the owner: a line with the way to the dashboard on the main pages ----
(function () {
  var P = window.CNProgress, slot = document.getElementById('acct-slot'), main = document.querySelector('main'); if (!P || !P.enabled || !slot || !main || !/(^|\/)(index(\.html)?|dashboard(\.html)?|college(\.html)?)?$/.test(location.pathname)) return;
  var root = slot.getAttribute('data-root') || '', bar = null;
  function draw() {
    var p = P.session() && P.plan(); if (!p || !p.owner) { if (bar) { bar.remove(); bar = null; } return; } if (bar) return;
    bar = document.createElement('nav'); bar.className = 'own-bar'; bar.setAttribute('aria-label', 'Only for you, the owner'); bar.innerHTML = '<div class="wrap"><b>Owner</b>' + [['overview', 'Dashboard'], ['colleges', 'Colleges'], ['single', 'Single students'], ['messages', 'Inbox'], ['questions', 'Plans and questions'], ['courses', 'Courses']].map(function (x) { return '<a href="' + root + 'owner.html#' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</div>'; main.prepend(bar);
    if (/owner(\.html)?$/.test(location.pathname)) return; P.ask('owner_overview', {}).then(function (o) { var n = o.requests.filter(function (r) { return !r.done; }).length; if (n && bar) { var e = document.createElement('em'); e.textContent = n; e.setAttribute('aria-label', n + ' open'); bar.querySelector('[href$="#messages"]').appendChild(e); } }, function () { /* the links are enough */ });
  }
  draw(); document.addEventListener('cn:plan', draw); document.addEventListener('cn:progress', draw);
})();

// ---- Toast and congratulations ----
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = (document.getElementById('acct-slot') || { getAttribute: function () { return ''; } }).getAttribute('data-root') || '';
  function toast(text) {
    var t = document.getElementById('cn-toast');
    if (!t) { t = document.createElement('div'); t.id = 'cn-toast'; t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.textContent = text; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }
  document.addEventListener('cn:toast', function (e) { toast(e.detail); });
  document.addEventListener('cn:lesson', function (e) {
    var d = e.detail; if (!d || (d.total && d.done >= d.total) || document.querySelector('.congrats')) return;
    toast('Lesson complete! ' + d.done + ' of ' + d.total + ' done.');
  });
  document.addEventListener('cn:coursecomplete', function (e) {
    var name = (e.detail && e.detail.name) || 'this', cid = (e.detail && e.detail.course) || '';
    var wrap = document.createElement('div');
    wrap.className = 'congrats'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-labelledby', 'cg-h');
    var conf = '';
    if (!reduce) { var cols = ['#2f5bd8', '#9db8f5', '#0b7a4b', '#0f172e', '#c9d7fa']; for (var i = 0; i < 40; i++) conf += '<i style="left:' + Math.round(Math.random() * 100) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (Math.random() * 0.8).toFixed(2) + 's"></i>'; }
    wrap.innerHTML = '<div class="cg-card"><div class="cg-confetti" aria-hidden="true">' + conf + '</div><img class="cg-badge" src="' + root + 'assets/badges/' + cid + '.jpg" width="1200" height="630" alt=""><h2 id="cg-h">Congratulations!</h2><p>Course complete. You finished every level of <strong>' + name.replace(/[<>&]/g, '') + '</strong> and earned the badge.</p><p class="row"><a class="btn primary" href="' + root + 'badges/' + cid + '.html">See and share my badge</a><button class="btn" type="button" id="cg-close">Keep learning</button></p></div>';
    document.body.appendChild(wrap);
    var close = document.getElementById('cg-close'), prev = document.activeElement;
    function done() { wrap.remove(); document.removeEventListener('keydown', esc); if (prev && prev.focus) prev.focus(); }
    function esc(ev) { if (ev.key === 'Escape') done(); }
    close.addEventListener('click', done); document.addEventListener('keydown', esc); wrap.querySelector('a.primary').focus();
  });
})();

// ---- Charts on the My progress page ----
(function () {
  var donut = document.getElementById('donut'), week = document.getElementById('week');
  if (!donut || !week) return;
  var cm = null; try { cm = JSON.parse(document.getElementById('course-map').textContent); } catch (e) { return; }
  function draw() {
    var d = window.CNProgress ? window.CNProgress.get() : {}, all = 0, n = 0;
    Object.keys(cm).forEach(function (id) { all += cm[id].length; cm[id].forEach(function (l) { if (d[l.id]) n++; }); });
    var pct = all ? Math.round(n / all * 100) : 0, C = 264;
    donut.innerHTML = '<svg viewBox="0 0 100 100" width="140" height="140" role="img" aria-label="' + pct + ' percent of all lessons finished"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--line)" stroke-width="10"/><circle cx="50" cy="50" r="42" fill="none" stroke="var(--leaf)" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (C * pct / 100) + ' ' + C + '" transform="rotate(-90 50 50)" style="transition:stroke-dasharray .6s"/><text x="50" y="55" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">' + pct + '%</text></svg>';
    var days = [], names = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], today = new Date(); today.setHours(0, 0, 0, 0);
    for (var i = 6; i >= 0; i--) { var day = new Date(today); day.setDate(today.getDate() - i); days.push({ t: day.getTime(), n: 0, label: names[day.getDay()] }); }
    Object.keys(d).forEach(function (k) { var ts = d[k]; if (k.charAt(0) === '@') return; if (ts > 1) days.forEach(function (x) { if (ts >= x.t && ts < x.t + 86400000) x.n++; }); });
    var max = Math.max(3, Math.max.apply(null, days.map(function (x) { return x.n; })));
    var total = days.reduce(function (s, x) { return s + x.n; }, 0);
    var bars = days.map(function (x, i) {
      var h = Math.round(x.n / max * 70), cx = 14 + i * 38;
      return '<rect x="' + (cx - 11) + '" y="' + (80 - h) + '" width="22" height="' + Math.max(h, 3) + '" rx="5" fill="' + (x.n ? 'var(--leaf)' : 'var(--line)') + '"/>' + (x.n ? '<text x="' + cx + '" y="' + (76 - h) + '" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">' + x.n + '</text>' : '') + '<text x="' + cx + '" y="94" text-anchor="middle" font-size="9" fill="var(--muted)">' + x.label + '</text>';
    }).join('');
    week.innerHTML = '<svg viewBox="0 0 270 100" width="100%" height="140" role="img" aria-label="' + total + ' lessons finished in the last 7 days">' + bars + '</svg>';
    // streak: consecutive days up to today (or yesterday) with at least one lesson
    var set = {}; Object.keys(d).forEach(function (k) { if (k.charAt(0) !== '@' && d[k] > 1) { var x = new Date(d[k]); x.setHours(0, 0, 0, 0); set[x.getTime()] = 1; } });
    var streak = 0, cur = new Date(today); if (!set[cur.getTime()]) cur.setDate(cur.getDate() - 1);
    while (set[cur.getTime()]) { streak++; cur.setDate(cur.getDate() - 1); }
    var st = document.getElementById('streak'); if (st) st.textContent = streak ? '\u00b7 ' + streak + '-day streak' : '';
  }
  draw(); document.addEventListener('cn:progress', draw);
})();

// ---- The course bar steps aside while you read down and comes back when you scroll up.
(function () {
  var strip = document.querySelector('.course-strip'), last = window.scrollY, wide = window.matchMedia('(min-width: 761px)');
  function at() { var y = window.scrollY; if (strip && Math.abs(y - last) > 6) { strip.classList.toggle('away', wide.matches && y > last && y > 160 && !strip.querySelector(':focus-visible')); last = y; } }
  window.addEventListener('scroll', at, { passive: true }); at();
})();

// ---- Course bar: arrows and drag. It never moves on its own.
(function () {
  var nav = document.querySelector('.course-strip');
  var box = nav && nav.querySelector('.strip-scroll');
  if (!box) return;
  function mk(dir, label) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'strip-btn strip-' + dir; b.setAttribute('aria-label', label);
    b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="' + (dir === 'prev' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.addEventListener('click', function () { box.scrollBy({ left: (dir === 'prev' ? -1 : 1) * Math.round(box.clientWidth * 0.6), behavior: 'smooth' }); });
    return b;
  }
  nav.appendChild(mk('prev', 'Scroll courses left'));
  nav.appendChild(mk('next', 'Scroll courses right'));
  function edges() {
    nav.classList.toggle('at-start', box.scrollLeft < 4);
    nav.classList.toggle('at-end', box.scrollLeft + box.clientWidth >= box.scrollWidth - 4);
  }
  box.addEventListener('scroll', edges, { passive: true });
  window.addEventListener('resize', edges);
  var down = false, startX = 0, startL = 0, moved = false;
  box.addEventListener('dragstart', function (e) { e.preventDefault(); });
  box.addEventListener('mousedown', function (e) { down = true; moved = false; startX = e.pageX; startL = box.scrollLeft; });
  window.addEventListener('mouseup', function () { down = false; });
  window.addEventListener('mousemove', function (e) {
    if (!down) return;
    var dx = e.pageX - startX; if (Math.abs(dx) > 4) moved = true;
    box.scrollLeft = startL - dx;
  });
  box.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  var cur = box.querySelector('[aria-current]');
  if (cur) box.scrollLeft = window.innerWidth > 760 ? Math.max(0, cur.offsetLeft - (box.clientWidth - cur.offsetWidth) / 2) : Math.max(0, cur.offsetLeft - box.offsetLeft - 12);
  edges();
})();

// ---- Home: filter courses by track
(function () {
  var bar = document.querySelector('.filters');
  if (!bar) return;
  var items = document.querySelectorAll('.course-list > li[data-cat]');
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-filter]'); if (!b) return;
    var f = b.getAttribute('data-filter');
    Array.prototype.forEach.call(bar.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    var n = 0;
    Array.prototype.forEach.call(items, function (li) {
      var show = f === 'all' || (f === 'popular' ? li.hasAttribute('data-pop') : li.getAttribute('data-cat') === f);
      li.hidden = !show;
      li.classList.remove('pop'); if (show) { void li.offsetWidth; li.style.setProperty('--n', Math.min(n++, 14)); li.classList.add('pop'); }
    });
  });
})();
