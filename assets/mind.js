/* The clock of the film "What is in your head right now?". First the worry, then the way out, then the next story.
   Two voices: the student asks, somebody else answers. Browsers allow sound only after a tap, so it begins without sound. */
(function () {
  var box = document.querySelector('.mf'); if (!box) return;
  var $ = function (s) { return box.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(box.querySelectorAll(s)); }, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var L = JSON.parse(box.getAttribute('data-stories')), src = box.getAttribute('data-src'), v = window.CN_V ? '?v=' + window.CN_V : '', at = -1, seen = false, stop = calm, turn = 0, loud = false, now = null, ctx = null, ear = null;
  var think = $('.mf-think span'), line = $('.mf-line'), pause = $('.mf-pause'), snd = $('.mf-snd'), sad = $('.mf-sad'), glad = $('.mf-glad'), talk = $('.mf-talk');
  function later(ms, fn) { var me = turn; setTimeout(function () { if (me === turn) fn(); }, ms); }
  function words(e, t, gap) { e.innerHTML = ''; t.split(' ').forEach(function (w, i) { var s = document.createElement('b'); s.textContent = w; s.style.setProperty('--w', i * gap + 'ms'); e.appendChild(s); e.appendChild(document.createTextNode(' ')); }); }
  function load(n) { var s = L[n % L.length]; $$('.mf-v')[n % L.length].querySelectorAll('[data-href]').forEach(function (i) { i.setAttribute('href', src + i.getAttribute('data-href') + v); i.removeAttribute('data-href'); }); [s[1], s[2]].forEach(function (x) { new Image().src = src + x + '.webp' + v; }); }
  /* ---- the voices. The person moves with the loudness of the voice ---- */
  function hush() { if (now) { now.onended = now.onerror = null; now.pause(); now = null; } talk.style.setProperty('--v', 0); }
  function speak(name, done) {
    hush(); var me = turn, a = now = new Audio(src + name + '.mp3' + v), fin = false, end = function () { if (!fin) { fin = true; talk.style.setProperty('--v', 0); if (me === turn) done(); } };
    a.onended = end; a.onerror = end; setTimeout(end, 12000);
    if (ctx && /-ask$/.test(name)) { try { var n = ctx.createMediaElementSource(a), d = new Uint8Array(256); ear = ear || ctx.createAnalyser(); ear.fftSize = 256; n.connect(ear); ear.connect(ctx.destination); (function move() { if (now !== a || fin) return; ear.getByteTimeDomainData(d); var m = 0; for (var i = 0; i < 256; i++) m = Math.max(m, Math.abs(d[i] - 128)); talk.style.setProperty('--v', Math.min(1, m / 80).toFixed(2)); requestAnimationFrame(move); })(); } catch (e) { /* sound without movement */ } }
    var p = a.play(); if (p && p.catch) p.catch(end);
  }
  function show(n) {
    turn++; hush(); at = n; load(n); load(n + 1); var s = L[n]; sad.src = src + s[1] + '.webp' + v; glad.src = src + s[2] + '.webp' + v; box.className = 'mf on worry' + (loud ? ' loud' : '') + (stop ? ' still' : '');
    $$('.mf-v').forEach(function (e) { e.classList.toggle('now', +e.getAttribute('data-n') === n); }); words(think, s[3], loud ? 210 : 130); words(line, s[4], loud ? 190 : 80); void box.offsetWidth; bar();
    var ok = function () { box.classList.remove('worry'); box.classList.add('good'); bar(); var left = 2, on = function () { if (--left === 0 && !stop) later(loud ? 900 : 300, go); }; later(6000, on); if (loud) later(450, function () { speak(s[0] + '-say', on); }); else on(); };
    if (calm && !loud) return ok(); if (loud) later(500, function () { speak(s[0] + '-ask', function () { later(450, ok); }); }); else later(3300, ok);
  }
  function bar() { $('.mf-bar u').style.transform = 'scaleX(' + (at + (box.classList.contains('good') ? 1 : .45)) / L.length + ')'; }
  function go() { if (stop) return; if (seen && !document.hidden) show((at + 1) % L.length); else later(700, go); }
  function setStop(x) { stop = x; box.classList.toggle('still', x); pause.setAttribute('aria-label', x ? 'Play the film' : 'Stop the film'); }
  function setLoud(x) { loud = x; box.classList.toggle('loud', x); snd.setAttribute('aria-pressed', x ? 'true' : 'false'); snd.querySelector('span').textContent = x ? 'Sound off' : 'Play with sound'; }
  pause.addEventListener('click', function () { setStop(!stop); if (stop) { turn++; hush(); if (box.classList.contains('worry')) { box.classList.remove('worry'); box.classList.add('good'); } } else show(at < 0 ? 0 : (at + 1) % L.length); });
  snd.addEventListener('click', function () { setLoud(!loud); if (!loud) { hush(); if (stop) return; return show(at); } try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) { ctx = null; } setStop(false); show(Math.max(0, at)); });
  $('.mf-next').addEventListener('click', function () { setStop(false); show((at + 1) % L.length); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && loud && !stop) { hush(); turn++; later(700, go); } });
  box.classList.add('on'); setStop(stop);
  if (calm || !window.IntersectionObserver) { seen = true; show(0); return; }
  new IntersectionObserver(function (e) { var was = seen; seen = e[0].isIntersecting; if (seen && at < 0) show(0); else if (was && !seen && loud && !stop) { hush(); turn++; later(700, go); } }, { threshold: .3 }).observe($('.mf-stage'));
})();
