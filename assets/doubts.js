/* Doubts: learners ask and answer below a lesson. Only first names are shown, no private messages, and everything can be reported. */
(function () {
  var P = window.CNProgress, slot = document.getElementById('acct-slot'), root = (slot && slot.getAttribute('data-root')) || '';
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function btn(c, x, fn) { var b = el('button', c, x); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function toast(t) { document.dispatchEvent(new CustomEvent('cn:toast', { detail: t })); }
  function ago(d) { var s = (Date.now() - new Date(d)) / 1000, n = function (x, w) { x = Math.round(x); return x + ' ' + w + (x === 1 ? '' : 's') + ' ago'; }; return s < 90 ? 'just now' : s < 3500 ? n(s / 60, 'minute') : s < 84000 ? n(s / 3600, 'hour') : s < 5184000 ? n(s / 86400, 'day') : new Date(d).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }); }
  function mount(box, lesson) {
    if (!P || !P.enabled) return; box.hidden = false; box.innerHTML = '';
    var head = el('h2', '', 'Doubts'), sub = el('p', 'db-sub', 'Ask when you are stuck, and answer when you can. Explaining is the best way to learn.'), body = el('div', 'db-body'); box.appendChild(head); box.appendChild(sub); box.appendChild(body);
    if (!P.session()) { var g = el('p', 'db-in'); g.appendChild(btn('btn small', 'Sign in to see and ask doubts', function () { if (window.CNSign) window.CNSign.open({ title: 'Sign in to see the doubts', text: 'It is free. Others see only your first name.', next: location.href }); })); body.appendChild(g); return; }
    body.appendChild(window.CNLoad ? window.CNLoad.make('Loading the doubts') : el('p', 'db-wait', 'Loading\u2026'));
    P.ask('doubts_for', { p_lesson: lesson }).then(draw, function (e) { if (/could not find|not find the function|404/i.test(e.message)) { box.hidden = true; return; } body.innerHTML = ''; body.appendChild(el('p', 'db-wait', 'The doubts could not be loaded. Please try again later.')); });
    function act(id, what) { P.ask('doubt_do', { p_id: id, p_do: what }).then(draw, function () { toast('That did not work. Please try again.'); }); }
    function form(parent, label, done) {
      var f = el('form', 'db-form'), ta = el('textarea'), row = el('div', 'db-row'), m = el('p', 'msg'), send = el('button', 'btn small primary', parent ? 'Send my answer' : 'Ask'); send.type = 'submit'; ta.rows = parent ? 2 : 3; ta.maxLength = 800; ta.placeholder = label; ta.setAttribute('aria-label', label); m.setAttribute('role', 'status');
      row.appendChild(send); if (done) row.appendChild(btn('btn small ghost2', 'Cancel', done)); f.appendChild(ta); f.appendChild(row); f.appendChild(m);
      f.addEventListener('submit', function (e) { e.preventDefault(); if (ta.value.trim().length < 3) { m.className = 'msg err'; m.textContent = 'Please write a little more.'; return; } send.disabled = true; P.ask('add_doubt', { p_lesson: lesson, p_parent: parent, p_body: ta.value }).then(function (r) { if (r && r.error) { send.disabled = false; m.className = 'msg err'; m.textContent = r.error; return; } draw(r); toast(parent ? 'Your answer is online.' : 'Your doubt is online.'); }, function () { send.disabled = false; m.className = 'msg err'; m.textContent = 'That did not work. Please try again.'; }); });
      return f;
    }
    function post(d, reply) {
      var a = el('article', 'db-post' + (d.hidden ? ' off' : '')), h = el('header'), av = el('span', 'db-av', d.name.charAt(0).toUpperCase()); av.setAttribute('aria-hidden', 'true'); h.appendChild(av); h.appendChild(el('b', '', d.mine ? 'You' : d.name)); if (d.mark) h.appendChild(el('span', 'db-mark', d.mark)); h.appendChild(el('time', '', ago(d.created_at))); if (d.hidden) h.appendChild(el('span', 'db-mark off', 'Hidden')); a.appendChild(h);
      var p = el('div', 'db-text'); d.body.split(/(```[\s\S]*?```|`[^`\n]+`)/).forEach(function (x) { if (/^```/.test(x)) p.appendChild(el('pre', '', x.replace(/^```\w*\n?|```$/g, ''))); else if (/^`/.test(x)) p.appendChild(el('code', '', x.slice(1, -1))); else p.appendChild(document.createTextNode(x)); }); a.appendChild(p);
      var r = el('div', 'db-acts'), v = btn('db-v' + (d.voted ? ' on' : ''), (d.votes || '') + (d.votes ? ' ' : '') + 'Helpful', function () { act(d.id, 'vote'); }); v.setAttribute('aria-pressed', d.voted ? 'true' : 'false'); if (d.mine) v.disabled = true; r.appendChild(v); if (reply) r.appendChild(btn('', 'Answer', reply));
      if (d.mine) r.appendChild(btn('', 'Delete', function () { if (confirm('Delete this text?')) act(d.id, 'delete'); })); else r.appendChild(d.reported ? el('span', '', 'Reported') : btn('', 'Report', function () { if (confirm('Is this rude, wrong on purpose, or spam? We check it.')) act(d.id, 'report'); })); a.appendChild(r); return a;
    }
    function draw(list) {
      if (!list) { box.hidden = true; return; } body.innerHTML = ''; body.appendChild(form(null, 'What do you not understand? Say what you tried.'));
      var tops = list.filter(function (d) { return !d.parent; }).sort(function (a, b) { return b.votes - a.votes || b.id - a.id; }); if (!tops.length) body.appendChild(el('p', 'db-wait', 'No doubts yet. Be the first one.'));
      tops.forEach(function (d) { var w = el('div', 'db-thread'), an = list.filter(function (x) { return x.parent === d.id; }).sort(function (a, b) { return (b.mark ? 1 : 0) - (a.mark ? 1 : 0) || b.votes - a.votes || a.id - b.id; }), ph = el('div', 'db-reply'); w.appendChild(post(d, function () { ph.innerHTML = ''; ph.appendChild(form(d.id, 'Your answer', function () { ph.innerHTML = ''; })); ph.querySelector('textarea').focus(); })); if (an.length) { var u = el('div', 'db-an'); an.forEach(function (x) { u.appendChild(post(x)); }); w.appendChild(u); } w.appendChild(ph); body.appendChild(w); });
      trainer(); body.appendChild(el('p', 'db-rules', 'Be kind. No phone numbers, no links, no private chats. Three reports hide a text until we have checked it.'));
    }
    function trainer() {
      var c = lesson.split('/')[0], info = (window.CN_COURSES || {})[c], pl = P.plan() || {}; if (!info || c.charAt(0) === '@') return; var d = P.get(), n = Object.keys(d).filter(function (k) { return k.indexOf(c + '/') === 0; }).length, st = (pl.trainer || {})[c]; if (n < info.t) return;
      var p = el('p', 'db-tr'); if (st === true) p.textContent = 'You are a trainer of this course. Your answers have a mark.'; else if (st === false) p.textContent = 'You asked to be a trainer of this course. We will look at it.'; else { p.textContent = 'You finished this course. Do you like to explain things? '; p.appendChild(btn('btn small', 'Become a trainer', function () { P.ask('ask_trainer', { p_course: c }).then(function () { p.textContent = 'Thank you. We will look at it.'; P.askPlan(true); }, function () { toast('That did not work. Please try again.'); }); })); } body.appendChild(p);
    }
  }
  window.CNDoubts = { mount: mount };
  Array.prototype.forEach.call(document.querySelectorAll('.doubts[data-lesson]'), function (box) {
    if (!P || !P.enabled) return; box.hidden = false; box.innerHTML = '<h2>Doubts</h2>'; var id = box.getAttribute('data-lesson'), was = !!P.session();
    function go() { mount(box, id); } if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); go(); } }, { rootMargin: '300px' }); o.observe(box); } else go();
    document.addEventListener('cn:progress', function () { var now = !!P.session(); if (now !== was) { was = now; go(); } });
  });
})();
