/* The clock of the film "What is in your head right now?". First the worry, then the way out, then the next student thought. */
(function () {
  var box = document.querySelector('.mf'); if (!box) return;
  var $ = function (s) { return box.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(box.querySelectorAll(s)); }, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tabs = $$('.mf-tabs button'), at = -1, seen = false, stop = calm, turn = 0, WORRY = 3300, GOOD = 6600, think = $('.mf-think span'), line = $('.mf-line'), pause = $('.mf-pause');
  function later(ms, fn) { var me = turn; setTimeout(function () { if (me === turn) fn(); }, ms); }
  function words(e, t, gap) { e.innerHTML = ''; t.split(' ').forEach(function (w, i) { var s = document.createElement('b'); s.textContent = w; s.style.setProperty('--w', i * gap + 'ms'); e.appendChild(s); e.appendChild(document.createTextNode(' ')); }); }
  function show(n, slow) {
    turn++; at = n; var t = tabs[n]; box.className = 'mf on worry'; box.setAttribute('data-mood', 'worried');
    tabs.forEach(function (b, i) { b.setAttribute('aria-pressed', i === n ? 'true' : 'false'); }); $$('.mf-v, .mf-text > div').forEach(function (e) { e.classList.toggle('now', +e.getAttribute('data-n') === n); }); $$('.mf-p').forEach(function (e) { e.classList.toggle('now', e.getAttribute('data-who') === t.getAttribute('data-who')); });
    words(think, t.getAttribute('aria-label'), 130); words(line, t.getAttribute('data-line'), 70); void box.offsetWidth; box.style.setProperty('--all', WORRY + GOOD + 'ms'); if (!stop) box.classList.add('run');
    later(calm ? 0 : slow ? WORRY : 2600, function () { box.classList.remove('worry'); box.classList.add('good'); box.setAttribute('data-mood', 'happy'); if (!stop) later(GOOD, function () { if (seen && !document.hidden) show((at + 1) % tabs.length, true); else wait(); }); });
  }
  function wait() { later(700, function () { if (stop) return; if (seen && !document.hidden) show((at + 1) % tabs.length, true); else wait(); }); }
  function setStop(v) { stop = v; box.classList.toggle('still', v); pause.setAttribute('aria-label', v ? 'Play the film' : 'Stop the film'); }
  tabs.forEach(function (b, i) { b.addEventListener('click', function () { show(i, false); }); });
  pause.addEventListener('click', function () { setStop(!stop); if (stop) { box.classList.remove('run'); if (!box.classList.contains('good')) { turn++; box.classList.remove('worry'); box.classList.add('good'); box.setAttribute('data-mood', 'happy'); } else turn++; } else show((at + 1) % tabs.length, true); });
  box.classList.add('on'); setStop(stop);
  if (calm || !window.IntersectionObserver) { seen = true; show(0, true); return; }
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen && at < 0) show(0, true); }, { threshold: .35 }).observe($('.mf-stage'));
})();
