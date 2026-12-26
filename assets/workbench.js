/* The live editor + output panel used on every lesson and compiler page.
   Reads its settings from <script id="wb-data" type="application/json">. */
(function () {
  var dataEl = document.getElementById('wb-data');
  if (!dataEl) return;
  var cfg = JSON.parse(dataEl.textContent);

  var $ = function (id) { return document.getElementById(id); };
  // the first run of a language loads its tools. Until they are here, the 3D loader stands over the result
  var slowBox = null;
  function slow(t) { var on = /^(Loading|Getting|Preparing)/.test(t), into = document.querySelector('.out-head'); if (!on || !window.CNLoad || !into) { if (slowBox) { slowBox.remove(); slowBox = null; } return; } if (!slowBox) { slowBox = window.CNLoad.make(''); slowBox.classList.add('ldr-run'); into.parentNode.appendChild(slowBox); } slowBox.lastChild.textContent = t.split('. ')[0].replace(/\u2026$/, ''); }
  var runBtn = $('run'), resetBtn = $('reset'), statusEl = $('status');
  var frame = $('preview'), consoleEl = $('console'), resultEl = $('result');
  var editor = null, running = false, outText = '', errText = '';
  var HERE = (document.currentScript && document.currentScript.src || '').replace(/workbench\.js.*$/, '');
  var tries = 0;
  var mine = null;   // the learner's own code, kept safe while an example is open
  var textMode = ['web', 'js', 'ts'].indexOf(cfg.mode) < 0;

  function store(get, key, val) {
    try {
      if (get) return window.localStorage.getItem(key);
      window.localStorage.setItem(key, val);
    } catch (e) { /* storage blocked: fine */ }
    return null;
  }

  function addOut(text, kind) {
    consoleEl.hidden = false;
    if (kind === 'img') {
      var im = document.createElement('img'); im.src = 'data:image/png;base64,' + text; im.alt = 'Chart drawn by your code';
      outText += '[chart]\n'; consoleEl.appendChild(im); return;
    }
    outText += text + (text.slice(-1) === '\n' ? '' : '\n');
    if (kind === 'err' || kind === 'error') errText += (kind === 'error' ? 'Error: ' : '') + text + (text.slice(-1) === '\n' ? '' : '\n');
    if (consoleEl.childNodes.length > 1500) { if (!consoleEl.dataset.full) { consoleEl.dataset.full = '1'; consoleEl.appendChild(document.createTextNode('\u2026 there is more, but only the first 1500 lines are shown.\n')); } return; }
    var span = document.createElement('span');
    if (kind === 'err' || kind === 'error' || kind === 'warn') span.className = 'err';
    span.textContent = (kind === 'error' ? 'Error: ' : '') + text + (text.slice(-1) === '\n' ? '' : '\n');
    consoleEl.appendChild(span);
  }

  window.addEventListener('message', function (e) {
    if (frame && e.source === frame.contentWindow && e.data && e.data.__cn) addOut(e.data.text, e.data.type);
  });

  function markDone() {
    if (!cfg.id || (window.CNLevels && window.CNLevels.mode() !== 'open')) return;
    if (window.CNProgress) window.CNProgress.markDone(cfg.id);
  }

  var exCode = '', exPass = false;   // the example that is open, and whether it would pass by itself
  function evaluate() {   // gives 'ok', 'no', 'example' or '' (nothing to check)
    if (!cfg.expect || !resultEl || (window.CNLevels && window.CNLevels.mode() !== 'open')) return '';   // a locked lesson cannot be finished
    var target = cfg.expect.in === 'code' ? editor.get() : outText;
    var ok = new RegExp(cfg.expect.re, cfg.expect.flags || '').test(target) && !(errText && /^(java|c\+\+)$/.test(cfg.runtime || ''));   // Java and C++ really run: a program with an error is not finished
    if (mine !== null) {   // an example is open: it is not marked. But if somebody writes the answer right here, it counts
      if (editor.get() === exCode) { exPass = ok; return 'example'; }
      var ex = document.getElementById('ex-note');
      if (!ok || exPass) { ex.firstChild.textContent = 'This is still the example. For the challenge, go back to your own code.'; return 'example'; }
      mine = null; ex.hidden = true;
    }
    resultEl.hidden = false;
    resultEl.className = 'result ' + (ok ? 'ok' : 'no');
    if (ok) {
      tries = 0; var lv = window.CNLevels, all = lv && lv.all, i = all ? all.map(function (l) { return l.id; }).indexOf(cfg.id) : -1, up = i >= 0 && all[i + 1] && all[i + 1].lv > all[i].lv ? all[i + 1].lv : 0;
      markDone();
      var tick = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="draw" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
      resultEl.innerHTML = tick + '<span>Challenge complete. ' + (cfg.nextHref ? '<a href="' + cfg.nextHref + '">' + (up ? 'Go to level ' + up : 'Go to the next lesson') + '</a>' : 'You finished this course. Well done!') + '</span>';
      burst();
    } else {
      tries++;
      if (tries > 2) openAnswer();
      resultEl.textContent = tries < 3 || !answer ? 'Not quite yet. Read the challenge again, or take a clue. Then press Run.' : 'Not quite yet. You can open the answer above: read it line by line, close it, and then write it yourself.';
    }
    return ok ? 'ok' : 'no';
  }

  /* ---- the coach (assets/coach.js): explains errors, and gives clues for the challenge. It loads when it is needed ---- */
  var coachEl = $('coach'), clueEl = $('clue'), clueBtn = $('clue-btn'), answer = document.querySelector('.hint'), coachReady = null, step = 0, clueFor = null;
  function coach(then) {
    if (!coachReady) coachReady = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = HERE + 'coach.js' + '?v=' + (window.CN_V || ''); s.onload = function () { ok(window.CNCoach); }; s.onerror = function () { coachReady = null; no(); }; document.head.appendChild(s); });
    coachReady.then(then, function () { /* no coach: the page works without it */ });
  }
  function quiet() { if (window.CNCoach && coachEl) window.CNCoach.clear(coachEl); if (coachEl) coachEl.parentNode.classList.remove('coached'); if (editor && editor.mark) editor.mark(0); }
  function goLine(n) { editor.go(n); editor.mark(n); var r = $('editor').getBoundingClientRect(); if (r.top < 60 || r.top > window.innerHeight * 0.7) $('editor').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  function help(state) {
    var code = editor.get(), odd = /^(php|c)$/.test(cfg.mode) && /error|warning|not defined|can't read/i.test(outText), tried = state === 'no' && code !== cfg.starter;
    if (!coachEl || state === 'ok' || !(errText || odd || tried || (cfg.mode === 'web' && !cfg.expect))) return;
    coach(function (C) {
      if (editor.get() !== code || running) return;
      var o = { code: code, err: errText, out: outText, mode: cfg.mode, expect: cfg.expect }, r = C.explain(o) || C.look(o) || (tried ? C.nearly(o) : null); if (!r) return;
      C.card(coachEl, r, { code: code, go: goLine }); coachEl.parentNode.classList.add('coached'); coachEl.parentNode.scrollTop = 0; if (r.line) editor.mark(r.line);
    });
  }
  function openAnswer() { if (answer) answer.classList.add('free'); }
  function clue() {
    if (!editor) return; clueBtn.disabled = true;
    coach(function (C) {
      clueBtn.disabled = false; var code = mine !== null ? mine : editor.get();
      if (code !== clueFor) { step = 0; clueFor = code; }
      var first = C.look({ code: code, mode: cfg.mode }), plan = C.clues({ code: code, starter: cfg.starter, solution: answer ? answer.querySelector('code').textContent : '' }), steps = (first ? [first] : []).concat(plan ? plan.steps : []);
      if (step >= steps.length) { openAnswer(); clueBtn.hidden = true; if (answer) { answer.open = true; answer.querySelector('summary').focus(); } return; }
      var now = steps[step++], last = step >= steps.length;
      C.card(clueEl, now, { code: code, go: function (n) { if (mine !== null) back(); goLine(n); } });
      word(C, last);
    });
  }
  function word(C, last) { clueBtn.querySelector('span').textContent = C.t(last ? 'sol' : step ? 'next' : 'first'); clueBtn.setAttribute('data-last', last ? '1' : ''); }
  if (clueBtn) {
    clueBtn.addEventListener('click', clue);
    document.addEventListener('cn:coach-lang', function () { if (window.CNCoach) word(window.CNCoach, !!clueBtn.getAttribute('data-last')); });
    var asGuest = function () { var m = window.CNLevels ? window.CNLevels.mode() : 'open', d = window.CNProgress && window.CNProgress.get()[cfg.id]; clueBtn.parentNode.hidden = m !== 'open'; if (m !== 'open' || d) openAnswer(); };
    asGuest(); document.addEventListener('cn:progress', asGuest);
  }

  function burst() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var r = resultEl.getBoundingClientRect(), colors = ['#2f5bd8', '#9db8f5', '#0b7a4b', '#0f172e'];
    for (var i = 0; i < 22; i++) {
      var p = document.createElement('i');
      p.className = 'burst';
      p.style.left = (r.left + 30) + 'px';
      p.style.top = (r.top + r.height / 2) + 'px';
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--x', (Math.random() * 280 - 40) + 'px');
      p.style.setProperty('--y', (Math.random() * -160 - 20) + 'px');
      p.style.setProperty('--r', (Math.random() * 540 - 270) + 'deg');
      document.body.appendChild(p);
      setTimeout((function (el) { return function () { el.remove(); }; })(p), 1100);
    }
  }

  function finish() {
    running = false;
    runBtn.disabled = false;
    slow(''); if (/could not be loaded/.test(outText)) { statusEl.textContent = 'Could not load'; return; }
    statusEl.textContent = 'Done';
    help(evaluate());
  }

  // a Java or C++ program that reads input gets a small box for it
  function wantsInput() {
    if (!/^(java|c\+\+)$/.test(cfg.runtime || '') || !/\bcin\s*>>|\bgetline\s*\(|\bscanf\s*\(|\bnew\s+Scanner\s*\(\s*System\b|\bSystem\.in\b/.test(editor.get())) { if (inBox) inBox.hidden = true; return false; }
    var first = !inBox; if (first) { inBox = document.createElement('label'); inBox.className = 'wb-in'; inBox.innerHTML = '<span>Input for your program. Type it here, then press Run</span><textarea rows="3" spellcheck="false" autocapitalize="off"></textarea>'; $('editor').parentNode.insertBefore(inBox, $('editor').nextSibling); } inBox.hidden = false; if (first) { inBox.lastChild.focus({ preventScroll: true }); statusEl.textContent = 'Your program waits for input'; } return first;
  }
  var inBox = null;
  function run() {
    if (!editor || running || wantsInput()) return; cfg.input = inBox && !inBox.hidden ? inBox.lastChild.value.replace(/\n?$/, '\n') : '';
    running = true;
    runBtn.disabled = true;
    outText = errText = ''; quiet();
    consoleEl.textContent = ''; delete consoleEl.dataset.full;
    consoleEl.hidden = !textMode;
    if (resultEl) resultEl.hidden = true;
    var code = editor.get();
    if (mine === null) store(false, 'cn:code:' + cfg.key, code);
    statusEl.textContent = 'Running…'; slow('');
    if (textMode) {
      window.CNRunner[cfg.mode](code, addOut, function (t) { statusEl.textContent = t; slow(t); }, cfg).then(finish, finish);
    } else {
      Promise.resolve(window.CNRunner.web(code, cfg.mode, frame, addOut)).then(function () { setTimeout(finish, 700); }, function () { setTimeout(finish, 50); });
    }
  }

  var saved = store(true, 'cn:code:' + cfg.key);
  window.createEditor($('editor'), cfg.lang, saved || cfg.starter, function () { userRun(); }).then(function (ed) {
    editor = ed;
    statusEl.textContent = 'Ready';
    if (textMode) consoleEl.hidden = false;
    if (!textMode) run();
  });

  function userRun() { if (cfg.id && window.CNLevels && !window.CNLevels.allow()) return; try { document.dispatchEvent(new CustomEvent('cn:run')); } catch (e) { /* ignore */ } run(); }

  // Open an example from the lesson text in the editor, run it, and offer the way back
  window.CNWorkbench = {
    example: function (code) {
      if (!editor || running) return;
      if (mine === null) mine = editor.get();
      var note = document.getElementById('ex-note');
      if (!note) {
        note = document.createElement('div'); note.id = 'ex-note'; note.className = 'ex-note';
        note.innerHTML = '<span>You are running an example. Change it and press Run.</span><button type="button">Back to my code</button>';
        $('editor').parentNode.insertBefore(note, $('editor'));
        note.querySelector('button').addEventListener('click', back);
      }
      quiet(); note.hidden = false; note.firstChild.textContent = 'You are running an example. Change it and press Run.';
      if (resultEl) resultEl.hidden = true;
      editor.set(code); exCode = editor.get(); exPass = false;
      var box = $('editor').parentNode, r = box.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.7 || r.bottom < 120) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      userRun();
    }
  };
  function back() {
    if (mine === null) return;
    editor.set(mine); mine = null;
    document.getElementById('ex-note').hidden = true;
    quiet(); statusEl.textContent = 'Your code is back';
    if (textMode) { consoleEl.textContent = ''; } else run();
  }

  runBtn.addEventListener('click', userRun);
  resetBtn.addEventListener('click', function () {
    if (!editor) return;
    if (mine !== null) back();
    quiet(); editor.set(cfg.starter);
    store(false, 'cn:code:' + cfg.key, cfg.starter);
    if (resultEl) resultEl.hidden = true;
    statusEl.textContent = 'Code reset';
  });
})();
