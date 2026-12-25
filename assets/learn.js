/* Learner features: quick checks, where-am-I steps, reading progress, "Run this example",
   continue where you left off, search, role picker and the slow course rail. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  function fire(n, d) { try { document.dispatchEvent(new CustomEvent(n, { detail: d })); } catch (e) { /* ignore */ } }
  var slot = document.getElementById('acct-slot');
  var root = (slot && slot.getAttribute('data-root')) || '';

  // ---- Quick check: one question, answer straight away, try again if wrong ----
  $$('.quiz[data-quiz]').forEach(function (box) {
    var d; try { d = JSON.parse(box.getAttribute('data-quiz')); } catch (e) { return; }
    var q = el('p', 'q', d.q), opts = el('div', 'opts'), why = el('p', 'why');
    q.id = 'quiz-q'; opts.setAttribute('role', 'group'); opts.setAttribute('aria-labelledby', 'quiz-q'); why.setAttribute('role', 'status');
    // mix the answers so the right one is not always in the same place
    var order = d.o.map(function (_, i) { return i; });
    for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
    order.forEach(function (n) {
      var b = el('button'); b.type = 'button'; b.appendChild(el('span', '', d.o[n]));
      b.addEventListener('click', function () {
        why.textContent = '';
        var right = n === d.a;
        b.classList.add(right ? 'right' : 'wrong');
        why.className = 'why ' + (right ? 'ok' : 'no');
        why.appendChild(el('b', '', right ? 'Correct. ' : 'Not this one. '));
        why.appendChild(document.createTextNode(right ? d.why : 'Have another go.'));
        if (right) { $$('button', opts).forEach(function (x) { x.disabled = true; }); fire('cn:quiz', { ok: true }); }
        else { b.disabled = true; }
      });
      opts.appendChild(b);
    });
    box.appendChild(el('h2', '', 'Quick check')); box.appendChild(q); box.appendChild(opts); box.appendChild(why);
  });

  // ---- Lesson page ----
  var article = $('.lesson-text'), wb = document.getElementById('wb-data');
  if (article && wb) {
    var cfg = JSON.parse(wb.textContent), h1 = $('h1', article);
    set('cn:last', JSON.stringify({ href: location.href, title: h1.textContent, course: article.getAttribute('data-course') || '' }));

    // reading line under the course bar
    var line = el('div', 'read-bar'); line.setAttribute('aria-hidden', 'true');
    (document.querySelector('.course-strip') || document.body).appendChild(line);
    var paint = function () {
      if (!article.offsetParent) { line.style.transform = 'scaleX(0)'; return; }
      var r = article.getBoundingClientRect(), len = Math.max(1, r.height - window.innerHeight * 0.6);
      line.style.transform = 'scaleX(' + Math.min(1, Math.max(0, -(r.top - 130) / len)) + ')';
    };
    window.addEventListener('scroll', paint, { passive: true }); window.addEventListener('resize', paint); paint();

    // Read > Quick check > Try the code > Challenge
    var hasQuiz = !!$('.quiz', article);
    var names = [['read', 'Read']].concat(hasQuiz ? [['quiz', 'Quick check']] : [], cfg.rounds ? [['try', 'Play the situation'], ['done', '70 percent']] : [['try', 'Run some code'], ['done', 'Challenge']]);
    var state = {}, ul = el('ol', 'loop-steps'); ul.setAttribute('aria-label', 'Steps in this lesson');
    names.forEach(function (n) { var li = el('li', '', n[1]); li.setAttribute('data-k', n[0]); ul.appendChild(li); });
    h1.insertAdjacentElement('afterend', ul);
    var drawSteps = function () {
      state.done = !!(window.CNProgress && window.CNProgress.isDone(cfg.id));
      var found = false;
      $$('li', ul).forEach(function (li) {
        var ok = !!state[li.getAttribute('data-k')];
        li.className = ok ? 'ok' : (found ? '' : 'on');
        if (!ok) found = true;
      });
    };
    document.addEventListener('cn:quiz', function () { state.read = state.quiz = true; drawSteps(); });
    document.addEventListener('cn:run', function () { state['try'] = true; drawSteps(); });
    document.addEventListener('cn:progress', drawSteps);
    var mark = $('.quiz', article) || $('.task', article);
    if ('IntersectionObserver' in window && mark) {
      new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { state.read = true; drawSteps(); o.disconnect(); } }, { threshold: 0.4 }).observe(mark);
    }
    drawSteps();

    // "Run this example" on code blocks that were checked to run on their own
    $$('.ex-run', article).forEach(function (b) {
      b.addEventListener('click', function () {
        var code = $('pre', b.parentNode).textContent;
        if (window.CNWorkbench) window.CNWorkbench.example(code);
      });
    });
  }

  // ---- Continue where you left off (home page) ----
  var res = document.getElementById('resume');
  if (res) {
    var last = null; try { last = JSON.parse(get('cn:last') || 'null'); } catch (e) { /* ignore */ }
    if (last && last.href && last.title) {
      var u = null; try { u = new URL(last.href); } catch (e) { /* ignore */ }
      if (u && u.origin === location.origin) {
        res.href = last.href; $('b', res).textContent = last.title;
        $('small', res).textContent = 'Continue where you left off' + (last.course ? ' \u00b7 ' + last.course : '');
        res.hidden = false;
      }
    }
  }

  // ---- Groups that open one at a time: the menu at the top and the course list at the bottom ----
  var wide = window.matchMedia('(min-width: 761px)');
  function groups(box, hover) {
    var cats = $$('[aria-controls]', box).filter(function (b) { return b.classList.contains('mm-cat') || b.classList.contains('ft-cat'); });
    var show = function (b, on) { cats.forEach(function (x) { var me = x === b && on; x.setAttribute('aria-expanded', me ? 'true' : 'false'); document.getElementById(x.getAttribute('aria-controls')).hidden = !me; }); };
    if (!wide.matches) show(null, false);   // on a phone everything starts closed
    cats.forEach(function (b) {
      var t = null;
      b.addEventListener('click', function () { show(b, (hover && wide.matches) || b.getAttribute('aria-expanded') !== 'true'); });
      if (hover) {
        b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && wide.matches) t = setTimeout(function () { show(b, true); }, 90); });
        b.addEventListener('pointerleave', function () { clearTimeout(t); });
      }
    });
  }
  var mega = $('.mega'), foot = $('.ft-groups');
  if (foot) groups(foot, false);
  if (mega) {
    groups(mega, true);
    document.addEventListener('click', function (e) { if (mega.open && !mega.contains(e.target)) mega.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mega.open) { mega.open = false; $('summary', mega).focus(); } });
  }

  // ---- Numbers that count up when they come into view ----
  $$('[data-count-to]').forEach(function (n) {
    if (reduce || !('IntersectionObserver' in window)) return;
    var end = +n.getAttribute('data-count-to'), o = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; o.disconnect(); var t0 = performance.now();
      (function step(t) { var p = Math.min(1, (t - t0) / 1300), v = 1 - Math.pow(1 - p, 3); n.textContent = Math.round(end * v); if (p < 1) requestAnimationFrame(step); })(t0);
    }); o.observe(n);
  });

  // ---- Play with the code: move a slider and both the picture and the code change ----
  var play = document.getElementById('play');
  if (play) {
    var stage = $('.play-obj', play), code = $('.play-code', play), st = { size: 170, round: 38, turn: -8, lift: 26, hue: 'main' };
    var HUES = { main: ['#4a7bf0', '#2347b0'], deep: ['#2a3a68', '#0f172e'], soft: ['#c9d7fa', '#7fa1f2'] };
    var css = function () { var h = HUES[st.hue]; return [['width', st.size + 'px'], ['height', st.size + 'px'], ['border-radius', st.round + '%'], ['rotate', st.turn + 'deg'], ['background', 'linear-gradient(145deg, ' + h[0] + ', ' + h[1] + ')'], ['box-shadow', '0 ' + st.lift + 'px ' + (st.lift * 1.5) + 'px rgb(13 18 56 / .35)']]; };
    var last = {}, drawPlay = function () {
      var rows = css(); code.innerHTML = '<span class="k">.shape</span> {\n'; rows.forEach(function (r) { stage.style.setProperty(r[0], r[1]); var line = document.createElement('span'), changed = last[r[0]] !== undefined && last[r[0]] !== r[1]; line.className = 'ln' + (changed ? ' hot' : ''); line.innerHTML = '  <i class="a">' + r[0] + '</i>: <i class="n">' + r[1] + '</i>;\n'; code.appendChild(line); last[r[0]] = r[1]; }); code.appendChild(document.createTextNode('}'));
    };
    $$('input[type="range"]', play).forEach(function (i) { var out = $('output', i.parentNode); i.addEventListener('input', function () { st[i.name] = +i.value; out.textContent = i.value + i.getAttribute('data-unit'); drawPlay(); }); });
    $$('[data-hue]', play).forEach(function (b) { b.addEventListener('click', function () { st.hue = b.getAttribute('data-hue'); $$('[data-hue]', play).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); drawPlay(); }); });
    $('[data-mix]', play).addEventListener('click', function () { var hs = Object.keys(HUES).filter(function (h) { return h !== st.hue; }); $('[data-hue="' + hs[Math.floor(Math.random() * hs.length)] + '"]', play).click(); $$('input[type="range"]', play).forEach(function (i) { i.value = Math.round(+i.min + Math.random() * (i.max - i.min)); i.dispatchEvent(new Event('input')); }); });
    $('[data-open]', play).addEventListener('click', function () { set('cn:code:online-html-editor', '<style>\n  body { display: grid; place-items: center; min-height: 90vh; }\n  .shape {\n' + css().map(function (r) { return '    ' + r[0] + ': ' + r[1] + ';'; }).join('\n') + '\n  }\n</style>\n\n<div class="shape"></div>\n'); location.href = root + 'online-html-editor.html'; });
    drawPlay(); $('[data-mix]', play).click(); last = {}; drawPlay();   // a new shape on every visit
  }

  // ---- Which job do you want? ----
  var tabs = $$('.role-tabs [role="tab"]');
  tabs.forEach(function (t, i) {
    function pick() {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    }
    t.addEventListener('click', pick);
    t.addEventListener('keydown', function (e) {
      var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
      if (d) { e.preventDefault(); var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click(); }
    });
  });

  // ---- Slow course rail: 18 pixels a second, whatever the number of courses ----
  var rail = $('.rail-scroll');
  if (rail && !reduce) {
    var firstSet = $$('a', rail), hold = false, wait = 0, x = 0, lastT = 0;
    firstSet.forEach(function (a) { var c = a.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; rail.appendChild(c); });
    ['mouseenter', 'focusin', 'touchstart'].forEach(function (e) { rail.addEventListener(e, function () { hold = true; }, { passive: true }); });
    ['mouseleave', 'focusout', 'touchend'].forEach(function (e) { rail.addEventListener(e, function () { hold = false; wait = performance.now() + 2500; }, { passive: true }); });
    var loop = function (now) {
      var dt = Math.min(60, now - lastT); lastT = now;
      if (!hold && now > wait) {
        var half = $$('a', rail)[firstSet.length].offsetLeft - firstSet[0].offsetLeft;
        if (Math.abs(rail.scrollLeft - x) > 2) x = rail.scrollLeft;
        x += dt * 0.018; if (x >= half) x -= half;
        rail.scrollLeft = x;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

})();
