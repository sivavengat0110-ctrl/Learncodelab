/* A look at all questions without a database, for the owner. Open practice/?preview=1 and choose the private question file from your own computer.
   The file stays in this browser. Nothing is sent, and visitors see nothing, because they do not have the file. */
(function () {
  var P = window.CNProgress; if (!P || !window.indexedDB) return;
  var K = 'cn:preview', PLANS = ['basic', 'essential', 'enterprise'], mode = null, ask1 = /[?&]preview=1\b/.test(location.search), list = null; try { mode = localStorage.getItem(K); } catch (e) { return; }
  if (!mode && !ask1) return;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function db(fn) { return new Promise(function (ok, no) { var r = indexedDB.open('cn-preview', 1); r.onupgradeneeded = function () { r.result.createObjectStore('f'); }; r.onerror = no; r.onsuccess = function () { var q = fn(r.result.transaction('f', 'readwrite').objectStore('f')); q.onsuccess = function () { r.result.close(); ok(q.result); }; q.onerror = no; }; }); }
  function tier(q) { return q.tier || Math.max(1, q.level - 1); }
  var bar = el('div', 'pv'), wrap = el('div', 'wrap'); bar.appendChild(wrap); document.querySelector('main').prepend(bar);
  if (PLANS.indexOf(mode) < 0) {
    var l = el('label', 'btn primary', 'Choose the question file'), f = el('input'), m = el('span', 'pv-m', 'Only for the owner: see all questions before they are online. The file is interview-questions-new.json.'); f.type = 'file'; f.accept = '.json,application/json'; l.appendChild(f); wrap.appendChild(m); wrap.appendChild(l);
    f.addEventListener('change', function () { if (!f.files[0]) return; f.files[0].text().then(function (t) { var a = JSON.parse(t); if (!Array.isArray(a) || !a[0].slug || !a[0].body) throw 0; return db(function (s) { return s.put(a, 'q'); }); }).then(function () { localStorage.setItem(K, 'enterprise'); location.href = location.pathname; }, function () { m.textContent = 'This is not the question file. Please choose interview-questions-new.json.'; }); });
    return;
  }
  var lv = PLANS.indexOf(mode) + 1, all = db(function (s) { return s.get('q'); }).then(function (a) { if (!a) { localStorage.removeItem(K); location.reload(); } return a || []; }), done = {}; try { done = JSON.parse(localStorage.getItem('cn:preview-done') || '{}'); } catch (e) { /* ignore */ }
  var plan = { access: true, owner: false, level: lv + 1, plan: mode, college: 'Preview', college_on: true, ends_on: '2030-12-31' };
  P.enabled = true; P.session = function () { return { access_token: 'preview' }; }; P.plan = function () { return plan; }; P.askPlan = function () { return Promise.resolve(plan); };
  P.isDone = function (id) { return !!done[id]; }; P.mark = function (id, on) { if (on) done[id] = 1; else delete done[id]; try { localStorage.setItem('cn:preview-done', JSON.stringify(done)); } catch (e) { /* ignore */ } };
  P.ask = function (n, b) { return all.then(function (a) { if (n === 'iv_list') return a.filter(function (q) { return tier(q) <= lv; }).map(function (q) { return { slug: q.slug, title: q.title, level: q.level, topic: q.topic, kind: q.kind }; }); if (n === 'iv_question') { var q = a.filter(function (x) { return x.slug === b.p_slug; })[0]; if (!q) return null; if (tier(q) > lv) throw new Error('not in your plan'); return Object.assign({}, q.body, { slug: q.slug, title: q.title, level: q.level, topic: q.topic, kind: q.kind }); } throw new Error('This part works only online, not in the preview.'); }); };
  all.then(function (a) {
    wrap.appendChild(el('b', '', 'Preview: as a student of')); PLANS.forEach(function (p, i) { var b = el('button', 'btn small', p.charAt(0).toUpperCase() + p.slice(1) + ' (' + a.filter(function (q) { return tier(q) <= i + 1; }).length + ')'); b.type = 'button'; b.setAttribute('aria-pressed', p === mode ? 'true' : 'false'); b.addEventListener('click', function () { localStorage.setItem(K, p); location.reload(); }); wrap.appendChild(b); });
    var off = el('button', 'btn small', 'End the preview'); off.type = 'button'; off.addEventListener('click', function () { localStorage.removeItem(K); localStorage.removeItem('cn:preview-done'); indexedDB.deleteDatabase('cn-preview'); location.href = location.pathname.replace(/solve(\.html)?$/, ''); }); wrap.appendChild(off);
  });
})();
