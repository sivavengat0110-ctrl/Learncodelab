/* The live editor + output panel used on every lesson and compiler page.
   Reads its settings from <script id="wb-data" type="application/json">. */
(function () {
  var dataEl = document.getElementById('wb-data');
  if (!dataEl) return;
  var cfg = JSON.parse(dataEl.textContent);

  var $ = function (id) { return document.getElementById(id); };
  var runBtn = $('run'), resetBtn = $('reset'), statusEl = $('status');
  var frame = $('preview'), consoleEl = $('console'), resultEl = $('result');
  var editor = null, running = false, outText = '';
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
  function evaluate() {
    if (!cfg.expect || !resultEl || (window.CNLevels && window.CNLevels.mode() !== 'open')) return;   // a locked lesson cannot be finished
    var target = cfg.expect.in === 'code' ? editor.get() : outText;
    var ok = new RegExp(cfg.expect.re, cfg.expect.flags || '').test(target);
    if (mine !== null) {   // an example is open: it is not marked. But if somebody writes the answer right here, it counts
      if (editor.get() === exCode) { exPass = ok; return; }
      var ex = document.getElementById('ex-note');
      if (!ok || exPass) { ex.firstChild.textContent = 'This is still the example. For the challenge, go back to your own code.'; return; }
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
      resultEl.textContent = tries < 3 ? 'Not quite yet. Read the challenge again, change the code and press Run.' : 'Not quite yet. Open the solution above, read it line by line, close it, and then write it yourself.';
    }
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
    if (/could not be loaded/.test(outText)) { statusEl.textContent = 'Could not load'; return; }
    statusEl.textContent = 'Done';
    evaluate();
  }

  function run() {
    if (!editor || running) return;
    running = true;
    runBtn.disabled = true;
    outText = '';
    consoleEl.textContent = ''; delete consoleEl.dataset.full;
    consoleEl.hidden = !textMode;
    if (resultEl) resultEl.hidden = true;
    var code = editor.get();
    if (mine === null) store(false, 'cn:code:' + cfg.key, code);
    statusEl.textContent = 'Running…';
    if (textMode) {
      window.CNRunner[cfg.mode](code, addOut, function (t) { statusEl.textContent = t; }, cfg).then(finish, finish);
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
      note.hidden = false; note.firstChild.textContent = 'You are running an example. Change it and press Run.';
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
    statusEl.textContent = 'Your code is back';
    if (textMode) { consoleEl.textContent = ''; } else run();
  }

  runBtn.addEventListener('click', userRun);
  resetBtn.addEventListener('click', function () {
    if (!editor) return;
    if (mine !== null) back();
    editor.set(cfg.starter);
    store(false, 'cn:code:' + cfg.key, cfg.starter);
    if (resultEl) resultEl.hidden = true;
    statusEl.textContent = 'Code reset';
  });
})();
