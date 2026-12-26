/* Home page: the banner at the top, demos and questions that are new on every visit. */
(function () {
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function get(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // Deals n cards nobody has seen yet. When all were seen it begins again, but never with the same ones as the last time.
  function deal(key, all, n) {
    var seen = get('cn:seen:' + key).filter(function (x) { return all.indexOf(x) >= 0; }), rest = mix(all.filter(function (x) { return seen.indexOf(x) < 0; })), out = rest.slice(0, n);
    if (out.length < n) { var last = seen.slice(-n); seen = []; out = out.concat(mix(all.filter(function (x) { return out.indexOf(x) < 0 && last.indexOf(x) < 0; })).slice(0, n - out.length)); }
    set('cn:seen:' + key, seen.concat(out)); return out;
  }

  /* ---------- live editor: small projects ---------- */
  var nextDemo = null;
  var S = '<\/script>', DEMOS = {
    card: ['Card', '<style>\n  body { display: grid;\n    place-items: center; }\n  .card {\n    padding: 22px 26px;\n    border-radius: 16px;\n    color: white;\n    background: #2f5bd8;\n  }\n</style>\n\n<div class="card">\n  <h2>My first card</h2>\n  <p>Change my colour!</p>\n</div>'],
    game: ['Click game', '<h2 id="score">0</h2>\n<button id="b">Click me</button>\n\n<script>\n  let score = 0;\n  b.onclick = () => {\n    score += 1;\n    document.querySelector("#score")\n      .textContent = score;\n  };\n' + S],
    ball: ['Bouncing ball', '<style>\n  .ball {\n    width: 56px;\n    height: 56px;\n    border-radius: 50%;\n    background: #2f5bd8;\n    animation: bounce 0.7s\n      infinite alternate ease-in;\n  }\n  @keyframes bounce {\n    to { transform: translateY(140px); }\n  }\n</style>\n\n<div class="ball"></div>'],
    list: ['To-do list', '<input id="t" placeholder="Add a task">\n<button id="add">Add</button>\n<ul id="list"></ul>\n\n<script>\n  add.onclick = () => {\n    const li = document.createElement("li");\n    li.textContent = t.value || "New task";\n    list.append(li);\n    t.value = "";\n  };\n' + S],
    clock: ['Digital clock', '<style>\n  #time {\n    font: 700 44px monospace;\n    color: #2f5bd8;\n  }\n</style>\n\n<p id="time"></p>\n\n<script>\n  function show() {\n    const now = new Date();\n    time.textContent =\n      now.toLocaleTimeString();\n  }\n  show();\n  setInterval(show, 1000);\n' + S],
    mixer: ['Colour mixer', '<div id="box"\n  style="height:120px;border-radius:14px">\n</div>\n<input type="range" id="hue"\n  min="0" max="360" value="222">\n<code id="out"></code>\n\n<script>\n  hue.oninput = () => {\n    const c = `hsl(${hue.value} 70% 50%)`;\n    box.style.background = c;\n    out.textContent = c;\n  };\n  hue.oninput();\n' + S],
    chart: ['Bar chart', '<style>\n  .bar {\n    background: #2f5bd8; color: white;\n    margin: 6px 0; padding: 6px 10px;\n    border-radius: 6px;\n  }\n</style>\n<div id="chart"></div>\n\n<script>\n  const sales = { Mon: 40, Tue: 75, Wed: 55 };\n  for (const day in sales) {\n    chart.innerHTML += `<div class="bar"\n      style="width:${sales[day]}%">\n      ${day} ${sales[day]}</div>`;\n  }\n' + S],
    dark: ['Dark mode', '<style>\n  body { transition: 0.4s; }\n  .dark { background: #0f172e; color: white; }\n</style>\n\n<h2>Good evening</h2>\n<button id="sw">Switch the light</button>\n\n<script>\n  sw.onclick = () => {\n    document.body.classList\n      .toggle("dark");\n  };\n' + S],
    pass: ['Password check', '<input id="p" placeholder="Type a password">\n<p id="say">Waiting ...</p>\n\n<script>\n  p.oninput = () => {\n    let points = 0;\n    if (p.value.length >= 12) points += 2;\n    if (/[0-9]/.test(p.value)) points++;\n    if (/[^a-z0-9]/i.test(p.value)) points++;\n    say.textContent = ["Very weak", "Weak",\n      "Okay", "Good", "Strong"][points];\n  };\n' + S],
    draw: ['Drawing board', '<canvas id="c" width="300" height="180"\n  style="border:1px solid #ccc"></canvas>\n\n<script>\n  const pen = c.getContext("2d");\n  pen.fillStyle = "#2f5bd8";\n  c.onpointermove = (e) => {\n    pen.beginPath();\n    pen.arc(e.offsetX, e.offsetY, 6, 0, 7);\n    pen.fill();\n  };\n' + S],
    tip: ['Split the bill', 'Bill <input id="bill" type="number"\n  value="1200" style="width:90px">\nPeople <input id="n" type="number"\n  value="4" style="width:60px">\n<h2 id="out"></h2>\n\n<script>\n  function count() {\n    const each = bill.value * 1.05 / n.value;\n    out.textContent = "₹" + each.toFixed(0)\n      + " for each";\n  }\n  oninput = count;\n  count();\n' + S],
    dice: ['Dice', '<p id="d" style="font-size:90px;margin:0">\n  ⚀\n</p>\n<button id="roll">Roll</button>\n\n<script>\n  const faces = "⚀⚁⚂⚃⚄⚅";\n  roll.onclick = () => {\n    const n = Math.floor(Math.random() * 6);\n    d.textContent = faces[n];\n  };\n' + S],
    orbit: ['Planet', '<style>\n  body { display: grid; height: 90vh;\n    place-items: center;\n    background: #0f172e; }\n  .orbit { width: 150px; height: 150px;\n    border: 1px solid #40507c;\n    border-radius: 50%;\n    animation: turn 4s linear infinite; }\n  .planet { width: 26px; height: 26px;\n    border-radius: 50%;\n    background: #7ea4ff; }\n  @keyframes turn { to { rotate: 360deg; } }\n</style>\n<div class="orbit"><div class="planet"></div></div>'],
    guess: ['Guess the number', '<p>I think of a number from 1 to 20.</p>\n<input id="g" type="number" style="width:90px">\n<button id="ok">Check</button>\n<p id="say"></p>\n\n<script>\n  const secret = 1 +\n    Math.floor(Math.random() * 20);\n  ok.onclick = () => {\n    const n = Number(g.value);\n    say.textContent = n === secret ? "Yes!"\n      : n < secret ? "Higher" : "Lower";\n  };\n' + S],
    watch: ['Stopwatch', '<h1 id="t">0.0</h1>\n<button id="go">Start / Stop</button>\n\n<script>\n  let run = null, n = 0;\n  go.onclick = () => {\n    if (run) {\n      clearInterval(run);\n      run = null;\n    } else {\n      run = setInterval(() => {\n        n += 1;\n        t.textContent = (n / 10).toFixed(1);\n      }, 100);\n    }\n  };\n' + S],
    filter: ['Search a list', '<input id="q" placeholder="Search a city">\n<ul id="ul"></ul>\n\n<script>\n  const cities = ["Chennai", "Madurai",\n    "Mumbai", "Delhi", "Kochi"];\n  function show() {\n    const word = q.value.toLowerCase();\n    ul.innerHTML = cities\n      .filter(c => c.toLowerCase()\n        .includes(word))\n      .map(c => `<li>${c}</li>`).join("");\n  }\n  q.oninput = show;\n  show();\n' + S],
    loader: ['Loading ring', '<style>\n  body { display: grid; height: 90vh;\n    place-items: center; }\n  .ring {\n    width: 70px; height: 70px;\n    border: 8px solid #dfe7fb;\n    border-top-color: #2f5bd8;\n    border-radius: 50%;\n    animation: spin 1s linear infinite;\n  }\n  @keyframes spin {\n    to { transform: rotate(360deg); }\n  }\n</style>\n\n<div class="ring"></div>'],
    count: ['Letter counter', '<textarea id="text" rows="4">Hello world</textarea>\n<p id="info"></p>\n\n<script>\n  function count() {\n    const words = text.value\n      .split(/\\s+/).filter(Boolean);\n    info.textContent = words.length +\n      " words, " + text.value.length +\n      " letters";\n  }\n  text.oninput = count;\n  count();\n' + S]
  };
  var ta = document.getElementById('pg-code'), frame = document.getElementById('pg-frame'), pre = document.getElementById('pg-hl'), top = $('.live-top');
  var typing = false, stopTyping = function () {};
  if (ta && frame && pre && top) {
    var colour = function (s) {
      return esc(s).replace(/(&lt;\/?[\w-]+|&gt;)|("[^"\n]*")|(\/\/[^\n]*)|\b(let|const|function|return|document|infinite|alternate|if|else|for|in)\b|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|s|%|deg)?)|([\w-]+(?=:\s))/g,
        function (m, tag, str, com, key, num) { return '<i class="' + (tag ? 't' : str ? 's' : com ? 'c' : key ? 'k' : num ? 'n' : 'a') + '">' + m + '</i>'; });
    };
    var show = function () { pre.innerHTML = colour(ta.value) + '\n'; pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; };
    var run = function () { frame.srcdoc = '<!doctype html><meta charset="utf-8">' + (window.CNLoops ? CNLoops.def : '') + '<style>body{font-family:system-ui,sans-serif;margin:20px;line-height:1.5}button,input,textarea{font:inherit;padding:8px 14px;border-radius:8px;border:1px solid #ccc}textarea{width:90%}</style>' + (window.CNLoops ? CNLoops.html(ta.value) : ta.value); };
    var timer = null, load = function (code, slow) {
      clearTimeout(timer); typing = false; ta.scrollTop = 0;
      if (!slow) { ta.value = code; show(); run(); return; }
      var i = 0; typing = true; ta.value = ''; ta.value = code; run(); ta.value = '';   // the result is there at once, then the code types itself
      (function step() { if (!typing) return; i = Math.min(code.length, i + 1); ta.value = code.slice(0, i); show(); if (i < code.length) timer = setTimeout(step, 24); else typing = false; })();
      stopTyping = function () { if (typing) { typing = false; clearTimeout(timer); ta.value = code; show(); } };
    };
    ta.addEventListener('focus', function () { stopTyping(); });
    ta.addEventListener('scroll', function () { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; });
    var own = false; ta.addEventListener('input', function () { own = true; show(); clearTimeout(timer); timer = setTimeout(run, 350); });
    ta.addEventListener('keydown', function (e) { if (e.key === 'Escape') ta.blur(); });
    var chips = $('.live-chips', top), pick = function (id, slow) { $$('.chip', chips).forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-preset') === id ? 'true' : 'false'); }); load(DEMOS[id][1], slow); };
    var fresh = function (slow) { var ids = deal('demo', Object.keys(DEMOS), 3); chips.innerHTML = ids.map(function (id) { return '<button class="chip" type="button" data-preset="' + id + '" aria-pressed="false">' + DEMOS[id][0] + '</button>'; }).join(''); pick(ids[0], slow); };
    chips.addEventListener('click', function (e) { var c = e.target.closest('.chip'); if (c) { own = false; pick(c.getAttribute('data-preset'), false); } });
    $('[data-more-demos]', top).addEventListener('click', function () { own = false; fresh(false); });
    nextDemo = function () { if (own) return; var l = $$('.chip', chips), i = l.findIndex(function (c) { return c.getAttribute('aria-pressed') === 'true'; }) + 1; if (i < l.length) pick(l[i].getAttribute('data-preset'), true); else fresh(true); };   // own code of a visitor is never thrown away
    fresh(!calm);
  }

  /* ---------- a new lesson animation and a new question on every visit ---------- */
  var any = $('.anim[data-any]'); if (any) any.setAttribute('data-anim', deal('anim', ['binary-search', 'bubble-sort', 'stack', 'queue', 'linked-list', 'recursion', 'tree', 'graph', 'neural-net', 'http', 'git', 'docker', 'rag', 'agent', 'llm-call', 'training'], 1)[0]);
  var QUESTIONS = JSON.parse((document.getElementById('home-questions') || { textContent: '[]' }).textContent);   // [topic, course id, question, code, [right, wrong, wrong, wrong], why]
  var qb = document.getElementById('home-quiz');
  if (qb && QUESTIONS.length) {
    var ids = QUESTIONS.map(function (_, i) { return i; }), good = 0, asked = 0, ask = function (focus) {
      var n = deal('question', ids, 1)[0], q = QUESTIONS[n], order = mix([0, 1, 2, 3]); asked++;
      qb.innerHTML = '<p class="hq-top"><span>' + esc(q[0]) + '</span><span>' + (asked > 1 ? good + ' of ' + (asked - 1) + ' right' : 'Quick check') + '</span></p><h3 class="q" id="hq-q" tabindex="-1">' + esc(q[2]) + '</h3>' + (q[3] ? '<pre><code>' + esc(q[3]) + '</code></pre>' : '') + '<div class="opts" role="group" aria-labelledby="hq-q">' + order.map(function (i) { return '<button type="button" data-i="' + i + '"><span>' + esc(q[4][i]) + '</span></button>'; }).join('') + '</div><p class="why" role="status"></p><p class="hq-foot"><button class="btn small primary" type="button" data-next>Next question</button><a class="btn small" href="' + q[1] + '/index.html">Learn this</a></p>';
      var why = $('.why', qb), answered = false;
      $$('.opts button', qb).forEach(function (b) { b.addEventListener('click', function () {
        var ok = b.getAttribute('data-i') === '0'; if (!answered && ok) good++; answered = true; b.classList.add(ok ? 'right' : 'wrong'); b.disabled = true; why.className = 'why ' + (ok ? 'ok' : 'no'); why.innerHTML = '<b>' + (ok ? 'Correct. ' : 'Not this one. ') + '</b>' + (ok ? esc(q[5]) : 'Have another go.');
        if (ok) $$('.opts button', qb).forEach(function (x) { x.disabled = true; });
      }); });
      $('[data-next]', qb).addEventListener('click', function () { ask(true); }); if (focus) $('.q', qb).focus({ preventScroll: true });
    };
    ask(false);
  }

  /* ---------- banner ---------- */
  var bn = $('.hero'), slides = $$('.bn-slide', bn), tabs = $$('.bn-tabs button', bn), at = 0, HOLD = 8000, MINUTE = 6e4, left = HOLD, last = 0, busy = 0, stopped = calm, forGood = calm, pause = $('.bn-pause', bn);
  if (!slides.length) return;
  function go(n, user) {
    at = (n + slides.length) % slides.length; if (at === 0 && !user && last && nextDemo) nextDemo(); left = HOLD;
    slides.forEach(function (s, i) { var on = i === at; s.classList.toggle('on', on); if (on) s.removeAttribute('inert'); else s.setAttribute('inert', ''); });
    tabs.forEach(function (t, i) { t.setAttribute('aria-selected', i === at ? 'true' : 'false'); t.tabIndex = i === at ? 0 : -1; t.style.setProperty('--p', i < at ? 1 : 0); });
    if (user) busy = Date.now();
  }
  function stop(on) { stopped = on; pause.setAttribute('aria-pressed', on ? 'true' : 'false'); pause.setAttribute('aria-label', on ? 'Play the banner' : 'Pause the banner'); bn.classList.toggle('paused', on); if (on) tabs[at].style.setProperty('--p', 1); }
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { go(i, true); }); t.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); go(at + d, true); tabs[at].focus(); } }); });
  pause.addEventListener('click', function () { forGood = !stopped; stop(!stopped); busy = 0; left = HOLD; });
  // whoever types, searches or chooses a picture is not disturbed for one minute. Then the pictures go on by themselves. Only the pause button stops them for good
  ['input', 'keydown', 'pointerdown'].forEach(function (x) { bn.addEventListener(x, function (e) { if (!e.target.closest('.bn-pause')) busy = Date.now(); }); });
  var x0 = null; bn.addEventListener('touchstart', function (e) { x0 = e.target.closest('.live-ed') ? null : [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  bn.addEventListener('touchend', function (e) { if (!x0) return; var dx = e.changedTouches[0].clientX - x0[0], dy = e.changedTouches[0].clientY - x0[1]; if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) go(at + (dx < 0 ? 1 : -1), true); x0 = null; }, { passive: true });
  function tick(t) { var d = Math.min(100, t - last); last = t; if (!stopped && !forGood && !typing && Date.now() - busy > MINUTE) { left -= d; tabs[at].style.setProperty('--p', (1 - left / HOLD).toFixed(3)); if (left <= 0) go(at + 1); } requestAnimationFrame(tick); }
  go(0); stop(stopped); requestAnimationFrame(tick);

  /* the career slide changes its choices while it is open */
  var sw = $('.bn-path'), SETS = [['Python', 'FastAPI', 'React', 'PostgreSQL'], ['Java', 'Spring Boot', 'Angular', 'MySQL'], ['JavaScript', 'Express', 'Vue', 'MongoDB'], ['C#', '.NET', 'React', 'PostgreSQL']], si = 0;
  if (sw && !calm) setInterval(function () { if (!sw.closest('.on') || document.hidden) return; si = (si + 1) % SETS.length; $$('[data-s]', sw).forEach(function (e) { var v = SETS[si][+e.getAttribute('data-s')]; if (e.textContent !== v) { e.textContent = v; e.classList.remove('flip'); void e.offsetWidth; e.classList.add('flip'); } }); }, 2300);
})();
