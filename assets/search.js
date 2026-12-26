/* Search for courses, lessons, careers, tools and guides. It understands short names (js, k8s, ml), typing mistakes, other words for
   the same thing and whole questions ("how to undo a commit"), looks inside every page, and moves up what fits the learner. */
(function () {
  function $(s, r) { return (r || document).querySelector(s); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  var slot = document.getElementById('acct-slot'), root = (slot && slot.getAttribute('data-root')) || '';

  /* ---- the engine ---- */
  var ALIAS = { js: 'javascript', ts: 'typescript', py: 'python', k8s: 'kubernetes', kube: 'kubernetes', ml: 'machine learning', dl: 'deep learning', csharp: 'c#', cpp: 'c++', db: 'database', postgres: 'postgresql', reactjs: 'react', vuejs: 'vue', nodejs: 'node.js', node: 'node.js', nextjs: 'next.js', expressjs: 'express', golang: 'go', gcp: 'google cloud', dsa: 'data structures', oops: 'object-oriented', oop: 'object-oriented', mongo: 'mongodb', html5: 'html', css3: 'css', dotnet: '.net', genai: 'generative ai', chatgpt: 'llm', gpt: 'llm', claude: 'llm', ios: 'swift', iphone: 'swift', linux: 'bash', shell: 'bash', terminal: 'bash', github: 'git', tester: 'testing', sre: 'reliability', apis: 'api', center: 'centre', hook: 'hooks', sheet: 'excel', spreadsheet: 'excel', jobs: 'career', cv: 'checklist', resume: 'checklist', roadmap: 'plan', dict: 'dictionaries', hashmap: 'dictionary', array: 'arrays', println: 'print', signin: 'login', authentication: 'login', auth: 'login', popup: 'dialog', modal: 'dialog', responsive: 'media queries', colour: 'colors', color: 'colors', regexp: 'regex', func: 'functions', async: 'async', cors: 'cors', jwt: 'jwt', npm: 'npm', sklearn: 'scikit-learn', tf: 'tensorflow', vba: 'excel', dax: 'dax', scss: 'sass', yaml: 'yaml', macos: 'swift', hacking: 'ethical', pentest: 'ethical', scrum: 'agile', kanban: 'agile', jira: 'agile', wordpress: 'php', laravel: 'php', numpy: 'numpy', matplotlib: 'charts', graph: 'graph', chart: 'charts', button: 'button' };
  // other words for the same thing: they count a little less than the typed word
  var MORE = { validation: ['check', 'checks', 'validate', 'validators'], validate: ['check', 'validation'], website: ['page', 'site'], undo: ['reset', 'revert'], delete: ['remove'], remove: ['delete'], middle: ['center', 'centre'], centre: ['center'], center: ['centre'], loop: ['for', 'while', 'loops'], repeat: ['loop', 'loops'], sort: ['sorting', 'sorted'], array: ['list', 'lists'], list: ['lists', 'array'], join: ['joins', 'merge'], combine: ['join', 'merge'], error: ['errors', 'exception', 'exceptions'], exception: ['errors', 'try'], crash: ['errors', 'exception'], bug: ['debug', 'errors'], fast: ['speed', 'faster', 'performance'], slow: ['speed', 'performance', 'index'], hide: ['display', 'hidden'], picture: ['image', 'images'], photo: ['image', 'images'], image: ['images', 'picture'], login: ['sign-in', 'auth', 'session', 'password'], hash: ['hashing'], encrypt: ['encryption', 'hashing'], test: ['testing', 'tests', 'pytest'], deploy: ['publish', 'online', 'hosting'], host: ['deploy', 'publish'], upload: ['file', 'files', 'push'], download: ['file', 'fetch'], save: ['store', 'storage'], store: ['save', 'storage'], date: ['dates', 'time', 'datetime'], random: ['chance'], convert: ['change', 'types', 'cast'], string: ['strings', 'text'], text: ['strings', 'string'], number: ['numbers', 'integer'], duplicate: ['distinct', 'unique', 'duplicates'], unique: ['distinct', 'set'], count: ['counting', 'length'], salary: ['career'], interview: ['algorithms', 'dsa', 'checklist'], app: ['android', 'apps'], game: ['games', 'unity'], bot: ['chatbot', 'agent'], chatbot: ['chat', 'llm', 'agents'], prompt: ['prompts'], animation: ['animations', 'keyframes', 'transition'], responsive: ['media', 'phone', 'mobile'], mobile: ['phone', 'android', 'responsive'], menu: ['navigation', 'nav-bar'], navbar: ['navigation', 'nav-bar'], thread: ['threads', 'concurrency', 'goroutine'], parallel: ['threads', 'concurrency', 'async'], branch: ['branches', 'merge'], commit: ['commits'], rollback: ['revert', 'transaction', 'rollout'], cache: ['caching', 'redis'], scale: ['scaling', 'load'], variable: ['variables'], function: ['functions'], class: ['classes', 'objects'], inheritance: ['extends', 'inheritance'], recursion: ['recursive'], money: ['decimal', 'price'], secret: ['secrets', 'keys', 'env'], port: ['ports'] };
  var STOP = Object.create(null); 'how to do i a an the is are what in of for on and with learn learning study course courses tutorial tutorials lesson lessons about me want my become be please teach class basics difference between vs versus when why which does can explain meaning question questions simple easy best way'.split(' ').forEach(function (w) { STOP[w] = 1; });
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k) ? o[k] : ''; }
  function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9+#.\s-]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function near(a, b, max) {   // number of typing mistakes between two words, up to max; swapped letters count as one
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var p2 = null, p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      var c = [i], low = i;
      for (j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (p2 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
        if (c[j] < low) low = c[j];
      }
      if (low > max) return max + 1; p2 = p; p = c;
    }
    return p[b.length];
  }
  // Whole phrases that people type, changed to the words used on this site
  var PHRASE = [[/\bc[ -]?sharp\b/g, 'csharp'], [/\bc plus plus\b/g, 'cpp'], [/\b(next|node|react|vue|express|angular) js\b/g, '$1js'], [/\bjava script\b/g, 'javascript'], [/\btype script\b/g, 'typescript'], [/\bstudy plans?\b/g, 'roadmap'], [/\bmachine learning\b/g, 'ml'], [/\bdeep learning\b/g, 'dl'], [/\bweb (dev|developer|designer|designing)\b/g, 'web development'], [/\b(make|build|create) (a |my )?(website|web ?page|web ?site)\b/g, 'website'], [/\bdata structures?( and algorithms?)?\b/g, 'dsa'], [/\bfront end\b/g, 'frontend'], [/\bback end\b/g, 'backend'], [/\bcyber security\b/g, 'cybersecurity']];
  var SPLIT = /[\s(/-]+/;
  function clean(q) { var t = norm(q); PHRASE.forEach(function (p) { t = t.replace(p[0], p[1]); }); return t.split(' ').map(function (w) { return w.replace(/^[.-]+(?!net)|[.-]+$/g, ''); }).filter(Boolean); }
  function same(w, x) {   // how well a typed word fits a word on the page
    if (x === w) return 1; if (x === w + 's' || w === x + 's') return x.length > 2 && w.length > 2 ? 0.97 : 0;
    if (w.length < 3) return w.length === 2 && x.indexOf(w) === 0 ? 0.55 : 0;
    if (w.length > 4 && /[sy]$/.test(w)) { var st = w.replace(/(ies|s|y)$/, ''); if (x === st) return 0.95; if (x.indexOf(st) === 0) return 0.8; }   // loops = loop, dictionary = dictionaries
    var at = x.indexOf(w); return at === 0 ? 0.8 : at > 0 && w.length > 3 ? 0.45 : 0;
  }
  function typo(w, x) {   // the same with a typing mistake
    if (w.length === 3) return x.length > 2 && x.length < 5 && w[0] === x[0] && near(w, x, 1) <= 1 ? 0.42 : 0;   // jva, gti, sqk
    if (w.length < 4 || x.length < 4) return 0;
    if (near(w, x, w.length > 6 ? 2 : 1) <= (w.length > 6 ? 2 : 1)) return 0.42 - (w[0] === x[0] ? 0 : 0.1);
    return w.length > 4 && x.length > w.length && near(w, x.slice(0, w.length), w.length > 7 ? 2 : 1) <= (w.length > 7 ? 2 : 1) ? 0.3 : 0;
  }
  var rows = null, vocab = null, deep = null, TYPES = ['Course', 'Lesson', 'Career', 'Tool', 'Guide'], BOOST = [16, 0, 10, 9, 5];
  function prepare() {
    if (rows || !window.CN_SEARCH) return;
    var seen = Object.create(null); vocab = [];
    var cut = function (t) { return t.replace(/\.(?=\s|$)/g, '').split(SPLIT).filter(function (x) { if (x && seen[x] !== 1) { seen[x] = 1; vocab.push(x); } return x; }); };
    var order = {}, n = 0; window.CN_SEARCH.forEach(function (r) { if (r[1] === 0) order[r[2].split('/')[0]] = n++; });
    rows = window.CN_SEARCH.map(function (r) { var o = order[r[2].split('/')[0]], t = norm(r[0]), s = norm(r[3] + (r[7] ? ' ' + r[7] : '')), d = norm(r[4]); return { t: r[0], k: r[1], u: r[2], s: r[3], d: r[4], c: r[5], b: r[6] || '', id: r[1] < 2 ? r[2].split('/')[0] : '', pop: o === undefined ? 0 : Math.max(0, 5 - o * 0.22), n: t, main: norm(r[0].split(':')[0]), w: cut(t), sn: s, sw: cut(s), dn: d, dw: cut(d) }; });
  }
  function inside() {   // the words inside the pages, once that second file is here
    if (deep || !rows || !window.CN_TEXT) return; deep = Object.create(null); rows.forEach(function (r, i) { r.x = Object.create(null); String(window.CN_TEXT[i] || '').split(' ').forEach(function (w, n) { if (!w) return; r.x[w] = 1 - n / 160; (deep[w] = deep[w] || []).push(i); }); });
  }
  // what this learner is busy with: courses in work, the chosen job, the last page
  function mine() {
    var d = window.CNProgress ? window.CNProgress.get() : {}, m = {}, C = window.CN_COURSES || {}, now = Date.now();
    Object.keys(d).forEach(function (k) { var c = k.split('/')[0]; if (C[c]) m[c] = Math.max(m[c] || 0, now - d[k] < 12096e5 ? 6 : 4); if (k.indexOf('@goal/') === 0) m['careers/' + k.slice(6)] = 6; });
    try { var last = JSON.parse(get('cn:last') || 'null'); if (last && last.href) { var p = new URL(last.href).pathname.split('/').slice(-2)[0]; if (C[p]) m[p] = 7; } JSON.parse(get('cn:opened') || '[]').forEach(function (u) { var c = u.split('/')[0]; if (C[c]) m[c] = Math.max(m[c] || 0, 3); }); } catch (e) { /* ignore */ }
    return m;
  }
  function table(x, mistakes) { var m = Object.create(null), top = 0; vocab.forEach(function (v) { var n = same(x, v); if (n) { m[v] = n; if (n > top) top = n; } }); if (mistakes && (x.length === 3 ? !top && !(deep && deep[x]) : top < 0.8)) vocab.forEach(function (v) { var n = typo(x, v); if (n > (m[v] || 0)) m[v] = n; }); return m; }
  function best(m, words) { var b = 0; for (var i = 0; i < words.length; i++) { var v = m[words[i]]; if (v > b) b = v; } return b; }
  function find(q) {
    prepare(); inside(); if (!rows) return { hits: [], loose: false };
    var all = clean(q), words = all.filter(function (w) { return !STOP[w]; }); if (!words.length) words = all; if (!words.length) return { hits: [], loose: false };
    var full = words.join(' '), likes = mine();
    // a word that names a course ("python", "react") means: inside that course
    var scope = {}, inCourse = words.map(function (w) { var a = own(ALIAS, w) || w, ids = rows.filter(function (r) { return r.k === 0 && (r.n === w || r.n === a || r.id === w || r.id === a || norm(r.s).split(' ')[0] === w && r.n.split(' ')[0] === w); }).map(function (r) { return r.id; }); ids.forEach(function (i) { scope[i] = 1; }); return ids; }), topics = inCourse.filter(function (x) { return !x.length; }).length;
    var forms = words.map(function (w) { var a = own(ALIAS, w) && ALIAS[w] !== w ? ALIAS[w] : '', st = w.replace(/(ies|ing|es|s|y)$/, ''); return [{ m: table(w, !a), v: 1 }].concat(a ? [/[\s-]/.test(a) ? { p: a, v: .96 } : { m: table(a), v: .96 }] : [], (own(MORE, w) || own(MORE, st) || own(MORE, w.replace(/s$/, '')) || []).map(function (o) { return { m: table(o), v: .62, o: 1 }; })); });
    // words inside the pages: exact, or the same word with another ending
    var body = words.map(function (w, n) { var m = {}, put = function (x, v) { if (deep && deep[x]) deep[x].forEach(function (i) { m[i] = Math.max(m[i] || 0, v * rows[i].x[x]); }); }; [w, w + 's', w.replace(/s$/, ''), w.replace(/(ies|y)$/, 'ies'), w.replace(/ies$/, 'y'), w.replace(/ing$/, ''), w + 'ing'].concat(own(ALIAS, w) || []).forEach(function (x) { put(x, 1); }); (own(MORE, w) || own(MORE, w.replace(/s$/, '')) || []).forEach(function (o) { put(o, .55); }); void n; return m; });
    // rare words say more than common ones
    var W = forms.map(function (fs, n) { var c = 0; rows.forEach(function (r, i) { if (best(fs[0].m, r.w) > .7 || best(fs[0].m, r.sw) > .7 || best(fs[0].m, r.dw) > .7 || body[n][i]) c++; }); return Math.log(1 + rows.length / (1 + c)); }), all1 = W.reduce(function (a, b) { return a + b; }, 0) || 1;
    var score = function (r, any, i) {
      var sum = 0, hit = 0, share = 0, title = 0;
      forms.forEach(function (fs, n) {
        var top = 0; fs.forEach(function (f) { var v = f.p ? (r.n.indexOf(f.p) >= 0 ? 60 : r.sn.indexOf(f.p) >= 0 ? 16 : r.dn.indexOf(f.p) >= 0 ? 10 : 0) : Math.max(60 * best(f.m, r.w), 24 * best(f.m, r.sw), 19 * best(f.m, r.dw)); top = Math.max(top, v * f.v); });
        if (top >= 40) title += W[n]; if (topics && r.id && inCourse[n].indexOf(r.id) >= 0) { top = r.k === 1 ? 54 : Math.min(top, 46); } top = Math.max(top, (r.k ? 14 : 6) * (body[n][i] || 0));
        if (top) { hit++; share += W[n]; } sum += top * W[n];
      });
      if (!hit || (!any && hit < words.length)) return 0;
      sum = sum / all1 * (share / all1); if (topics && r.k === 1 && scope[r.id]) sum += 9;
      if (r.n === full || own(ALIAS, full) === r.n || r.main === full) sum += 60; else if (r.n.indexOf(full) === 0 && (full.length > 2 || !/[a-z]/.test(r.n[full.length]))) sum += 26 - Math.min(20, (r.n.length - full.length) * 0.7); else if (r.n.indexOf(full) > 0) sum += 9;
      if (r.k !== 1 && full.length > 3 && r.n.indexOf(full) < 0 && r.sn.indexOf(full) >= 0) sum += 34;
      if (r.u.split('/').pop().replace(/\.html$/, '') === full.replace(/ /g, '-')) sum += 14;   // the lesson that carries this name comes before its follow-up
      var like = likes[r.u.split('/')[0]] || likes[r.u.replace(/\.html$/, '')] || 0;
      return Math.max(0.1, sum + BOOST[r.k] * Math.pow(title / all1, 2) + r.pop - Math.min(6, r.w.length) + like);
    };
    var run = function (any) { return rows.map(function (r, i) { return { r: r, s: score(r, any, i), i: i }; }).filter(function (h) { return h.s > (any ? 9 : 0); }).sort(function (a, b) { return b.s - a.s || a.i - b.i; }).map(function (h) { return h.r; }); };
    var hits = run(false), loose = false;
    if (hits.length < 5 && words.length > 1) { loose = !hits.length; hits = hits.concat(run(true).filter(function (r) { return hits.indexOf(r) < 0; }).slice(0, 12)); }
    return { hits: hits, loose: loose && hits.length > 0, words: words.concat(words.map(function (w) { return own(ALIAS, w) || ''; }), words.map(function (w) { return w.replace(/s$/, ''); })).filter(Boolean) };
  }
  window.CNSearch = { find: find, ready: load, fits: function (text, q) { var t = norm(text), w = t.split(SPLIT); return clean(q).every(function (x) { var a = own(ALIAS, x); return (a && t.indexOf(a) >= 0) || w.some(function (y) { return same(x, y) > 0.4 || (x.length > 4 && near(x, y, 1) <= 1); }); }); } };

  function load(cb) {
    var add = function (f, then) { var s = document.createElement('script'); s.src = root + 'assets/' + f + '?v=' + (window.CN_V || ''); s.onload = then; s.onerror = then; document.head.appendChild(s); };
    var more = function () { cb(); if (!window.CN_TEXT) add('search-text.js', cb); };
    if (window.CN_SEARCH) more(); else add('search-index.js', more);
  }

  /* ---- the window ---- */
  var dlg = null;
  function paintName(box, name, words) {
    var low = name.toLowerCase(), marks = [];
    (words || []).forEach(function (w) { if (w.length < 2 && !/^[cr]$/.test(w)) return; var at = low.indexOf(w); if (at >= 0) marks.push([at, at + w.length]); });
    marks.sort(function (a, b) { return a[0] - b[0]; }); var i = 0;
    marks.forEach(function (m) { if (m[0] < i) return; box.appendChild(document.createTextNode(name.slice(i, m[0]))); box.appendChild(el('mark', '', name.slice(m[0], m[1]))); i = m[1]; });
    box.appendChild(document.createTextNode(name.slice(i)));
  }
  function open(start) {
    if (dlg) { if (start != null) { $('input', dlg).value = start; $('input', dlg).dispatchEvent(new Event('input')); } return; }
    var from = document.activeElement, kind = -1, sel = 0, shown = [];
    dlg = el('div', 'search'); dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', 'Search');
    var box = el('div', 'search-box'), top = el('div', 'sr-top'), input = el('input'), x = el('button', 'sr-x', 'Close'), tabs = el('div', 'sr-tabs'), list = el('ul'), note = el('p', 'none');
    top.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
    input.type = 'search'; input.placeholder = 'What do you want to learn?'; input.setAttribute('aria-label', 'Search courses, lessons, careers and tools'); input.setAttribute('role', 'combobox'); input.setAttribute('aria-expanded', 'true'); input.setAttribute('aria-controls', 'sr-list'); input.autocomplete = 'off'; input.spellcheck = false; input.value = start || '';
    x.type = 'button'; list.id = 'sr-list'; list.setAttribute('role', 'listbox'); note.setAttribute('role', 'status'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Show only');
    top.appendChild(input); top.appendChild(x); [top, tabs, note, list].forEach(function (n) { box.appendChild(n); });
    var foot = el('p', 'sr-foot'); foot.innerHTML = '<span><kbd>\u2191</kbd> <kbd>\u2193</kbd> to move</span><span><kbd>Enter</kbd> to open</span><span><kbd>Esc</kbd> to close</span>'; box.appendChild(foot);
    dlg.appendChild(box); document.body.appendChild(dlg); document.documentElement.style.overflow = 'hidden'; input.focus();
    function close() { if (!dlg) return; dlg.remove(); dlg = null; document.documentElement.style.overflow = ''; if (from && from.focus) from.focus({ preventScroll: true }); }
    function remember(q) { if (q.length < 2) return; var r = []; try { r = JSON.parse(get('cn:searches') || '[]'); } catch (e) { /* ignore */ } r = [q].concat(r.filter(function (y) { return y !== q; })).slice(0, 5); set('cn:searches', JSON.stringify(r)); }
    function chips(title, arr) { var li = el('li', 'sr-chips'); li.appendChild(el('span', '', title)); arr.forEach(function (t) { var b = el('button', '', t); b.type = 'button'; b.addEventListener('click', function () { input.value = t; kind = -1; draw(); input.focus(); }); li.appendChild(b); }); list.appendChild(li); }
    function row(r, words) {
      var li = el('li'), a = el('a'), t = el('span', 'sr-t'), n = el('b'), i = shown.length; a.href = root + r.u; li.id = 'sr-' + i; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', i === sel ? 'true' : 'false');
      a.appendChild(el('span', 'sr-ic', r.b)); paintName(n, r.t, words); t.appendChild(n); t.appendChild(el('small', '', r.k === 1 ? r.s + ' \u00b7 Level ' + r.c + ' \u00b7 ' + r.d : (r.d || r.s))); a.appendChild(t); a.appendChild(el('em', '', r.k === 1 ? 'Lesson' : TYPES[r.k])); li.appendChild(a); list.appendChild(li); shown.push(li);
      a.addEventListener('click', function () { remember(input.value.trim()); var o = []; try { o = JSON.parse(get('cn:opened') || '[]'); } catch (e) { /* ignore */ } set('cn:opened', JSON.stringify([r.u].concat(o.filter(function (y) { return y !== r.u; })).slice(0, 12))); });
      li.addEventListener('pointermove', function () { if (sel !== i) mark(i, true); });
    }
    function related(r) {   // under the first result: what belongs to it
      var id = r.u.split('/')[0], rel = r.k < 2 && window.CN_RELATED ? (r.k === 1 ? [[(window.CN_COURSES[id] || {}).n + ' course', id + '/index.html']] : []).concat(window.CN_RELATED[id] || []) : []; if (!rel.length) return;
      var li = el('li', 'sr-rel'); li.setAttribute('role', 'presentation'); rel.slice(0, 4).forEach(function (x) { var a = el('a', '', x[0]); a.href = root + x[1]; li.appendChild(a); }); list.appendChild(li);
    }
    function mark(i, quiet) { if (!shown.length) return; if (shown[sel]) shown[sel].setAttribute('aria-selected', 'false'); sel = (i + shown.length) % shown.length; shown[sel].setAttribute('aria-selected', 'true'); input.setAttribute('aria-activedescendant', shown[sel].id); if (!quiet) shown[sel].scrollIntoView({ block: 'nearest' }); }
    function draw() {
      var q = input.value.trim(); list.innerHTML = ''; tabs.innerHTML = ''; shown = []; sel = 0; note.hidden = true; input.removeAttribute('aria-activedescendant');
      if (!window.CN_SEARCH) { note.hidden = false; note.textContent = 'Loading\u2026'; return; }
      if (!q) {
        tabs.hidden = true; var last = []; try { last = JSON.parse(get('cn:searches') || '[]'); } catch (e) { /* ignore */ }
        if (last.length) chips('Your last searches', last);
        chips('People often look for', ['Python', 'React', 'AI Engineer', 'SQL joins', 'Data structures', 'System design', 'Docker']);
        prepare(); rows.filter(function (r) { return r.k === 0; }).slice(0, 6).forEach(function (r) { row(r, []); }); return;
      }
      var f = find(q), count = [0, 0, 0, 0, 0]; f.hits.forEach(function (r) { count[r.k]++; });
      if (kind >= 0 && !count[kind]) kind = -1;
      tabs.hidden = !f.hits.length;
      [['All', -1, f.hits.length], ['Courses', 0, count[0]], ['Lessons', 1, count[1]], ['Careers', 2, count[2]], ['Tools', 3, count[3]], ['Guides', 4, count[4]]].forEach(function (t) { if (!t[2]) return; var b = el('button', '', t[0]), s = el('small', '', String(t[2])); b.type = 'button'; b.appendChild(s); b.setAttribute('aria-pressed', kind === t[1] ? 'true' : 'false'); b.addEventListener('click', function () { kind = t[1]; draw(); input.focus(); }); tabs.appendChild(b); });
      if (!f.hits.length) { note.hidden = false; note.textContent = 'Nothing found for "' + q + '". Try one word, or pick one of these.'; chips('Try', ['HTML', 'Python', 'Loops', 'Git', 'Careers']); return; }
      if (f.loose) { note.hidden = false; note.textContent = 'No exact match. These are close:'; }
      f.hits.filter(function (r) { return kind < 0 || r.k === kind; }).slice(0, kind < 0 ? 16 : 40).forEach(function (r, i) { row(r, f.words); if (!i && kind < 0) related(r); }); list.scrollTop = 0;
    }
    var wait = null; input.addEventListener('input', function () { clearTimeout(wait); wait = setTimeout(draw, 40); });
    x.addEventListener('click', close);
    dlg.addEventListener('keydown', function (e) {
      if (e.isComposing) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); mark(sel + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); mark(sel - 1); }
      else if (e.key === 'Enter' && document.activeElement === input) { e.preventDefault(); clearTimeout(wait); draw(); var a = shown[0] && $('a', shown[Math.min(sel, shown.length - 1)]); if (a) { remember(input.value.trim()); a.click(); } }
      else if (e.key === 'Tab') { var f = Array.prototype.filter.call(dlg.querySelectorAll('input,button,a'), function (n) { return n.offsetParent; }), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
    dlg.addEventListener('mousedown', function (e) { if (e.target === dlg) close(); });
    draw(); load(function () { if (dlg) draw(); });
  }
  var b = document.getElementById('search-open');
  if (b) {
    if (/Mac|iPhone|iPad/.test(navigator.platform || '')) { var k = $('kbd', b); if (k) k.textContent = '\u2318K'; }
    b.addEventListener('click', function () { open(); });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); open(); }
      else if (e.key === '/' && !dlg && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !e.target.isContentEditable) { e.preventDefault(); open(); }
    });
  }
  var hero = document.getElementById('hero-search');
  if (hero) {
    var words = ['Python', 'how to use git', 'AI Engineer', 'SQL joins', 'React hooks', 'system design'], span = $('span', hero), n = 0;
    hero.addEventListener('click', function () { open(); });
    if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) setInterval(function () { if (document.hidden || dlg) return; n = (n + 1) % words.length; span.classList.add('out'); setTimeout(function () { span.textContent = 'Try "' + words[n] + '"'; span.classList.remove('out'); }, 260); }, 3200);
  }
  var q0 = new URLSearchParams(location.search).get('q'); if (q0) open(q0.slice(0, 80));
})();
