/* Runs the learner's answer on all tests of a question. Everything happens in the browser: Python, JavaScript, SQL, and with typed.js and native.js also Java, C++ and C. */
(function () {
  function same(a, b, kind) {
    if (kind === 'float') return typeof a === 'number' && Math.abs(a - b) < 1e-6;
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every(function (x, i) { return same(x, b[i]); });
    return a === b;
  }
  var MARK = '@@cn@@';
  function python(code, q, cases, status) {
    var out = [], prints = '', err = '', lines = code.split('\n').length;
    var tail = '\n\nimport json as _j, traceback as _tb\nif "solve" not in globals(): print(' + JSON.stringify(MARK) + ' + _j.dumps({"no": 1}))\nelse:\n    for _i, _t in _j.loads(' + JSON.stringify(JSON.stringify(cases.map(function (i) { return [i, q.tests[i][0]]; }))) + '):\n        try:\n            _r = solve(*_t)\n            print()\n            print(' + JSON.stringify(MARK) + ' + _j.dumps({"i": _i, "r": _r}))\n        except Exception as _e:\n            _l = [f.lineno for f in _tb.extract_tb(_e.__traceback__) if f.filename == "main.py" and f.lineno <= ' + lines + ']\n            print()\n            print(' + JSON.stringify(MARK) + ' + _j.dumps({"i": _i, "e": type(_e).__name__ + ": " + str(_e), "l": _l[-1] if _l else 0}))\n';
    return window.CNRunner.python(code + tail, function (t, k) {
      String(t).split('\n').forEach(function (l) { if (k === 'err') { if (l.trim()) err += l + '\n'; return; } var p = l.indexOf(MARK); if (p < 0) { if (l && !/^\(the program printed nothing\)$/.test(l) && prints.length < 4000) prints += l + '\n'; return; } out.push(JSON.parse(l.slice(p + MARK.length))); });
    }, status).then(function () { return { rows: out, prints: prints, err: err }; });
  }
  function js(code, q, cases, status) {
    status('Running\u2026');
    return new Promise(function (ok) {
      var f = document.createElement('iframe'), rows = [], prints = '', err = '', L = window.CNLoops || { def: '', js: function (c) { return c; } }, late;
      f.setAttribute('sandbox', 'allow-scripts'); f.title = 'Runs your code'; f.style.cssText = 'position:absolute;width:1px;height:1px;border:0;clip-path:inset(50%)';
      function end() { clearTimeout(late); window.removeEventListener('message', hear); f.remove(); ok({ rows: rows, prints: prints, err: err }); }
      function hear(e) { if (e.source !== f.contentWindow || !e.data) return; var d = e.data; if (d.t === 'end') end(); else if (d.t === 'row') rows.push(d.v); else if (d.t === 'log') { if (prints.length < 4000) prints += d.v + '\n'; } else if (d.t === 'err') err += d.v + '\n'; }
      window.addEventListener('message', hear); late = setTimeout(function () { err += 'Your code ran for too long, so it was stopped. Is there a loop that never ends?\n'; end(); }, 15000);
      var safe = function (t) { return t.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--'); };
      f.srcdoc = '<!doctype html><meta charset="utf-8">' + L.def + '<script>(function(){function s(t,v){parent.postMessage({t:t,v:v},"*")}window.__say=s;["log","info","warn","error"].forEach(function(k){console[k]=function(){s("log",[].map.call(arguments,function(x){try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(" "))}});window.onerror=function(m,u,l){s("err",m+(l?" (line "+l+")":""));return true}})()<\/script>\n<script>' + safe(L.js(code)) + '\n<\/script><script>(function(){var T=' + safe(JSON.stringify(cases.map(function (i) { return [i, JSON.stringify(q.tests[i][0])]; }))) + ',s=window.__say;if(typeof solve!=="function"){s("row",{no:1});s("end");return}var n=0;(function go(){if(n>=T.length){s("end");return}var i=T[n][0],a=JSON.parse(T[n][1]);n++;try{var r=solve.apply(null,a);s("row",{i:i,r:r===undefined?null:JSON.parse(JSON.stringify(r)),u:r===undefined})}catch(e){s("row",{i:i,e:String(e&&e.message||e)});if(/so it was stopped/.test(String(e&&e.message))){s("end");return}}setTimeout(go,0)})()})()<\/script>';
      document.body.appendChild(f);
    });
  }
  function norm(v) { return typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v; }
  function sql(code, q, cases, status) {
    var rows = [];
    return cases.reduce(function (p, i) {
      return p.then(function () { return window.CNRunner.sqlRows(q.data[i][0], code, status).then(function (r) { rows.push({ i: i, r: { columns: r.columns, values: r.values.map(function (x) { return x.map(norm); }) } }); }, function (e) { rows.push({ i: i, e: String(e && e.message || e) }); }); });
    }, Promise.resolve()).then(function () { return { rows: rows, prints: '', err: '' }; });
  }
  function sqlSame(got, want, ordered) {
    if (got.columns.length !== want[1].length) return 'Your table has ' + got.columns.length + (got.columns.length === 1 ? ' column' : ' columns') + ', but ' + want[1].length + (want[1].length === 1 ? ' is' : ' are') + ' needed.';
    for (var c = 0; c < want[1].length; c++) if (got.columns[c].toLowerCase() !== want[1][c].toLowerCase()) return 'Column ' + (c + 1) + ' must be called ' + want[1][c] + '. Yours is ' + got.columns[c] + '.';
    if (got.values.length !== want[2].length) return 'Your table has ' + got.values.length + (got.values.length === 1 ? ' row' : ' rows') + ', but ' + want[2].length + (want[2].length === 1 ? ' is' : ' are') + ' needed.';
    var A = got.values.map(function (r) { return JSON.stringify(r); }), B = want[2].map(function (r) { return JSON.stringify(r.map(norm)); });
    if (JSON.stringify(A) === JSON.stringify(B)) return ''; if (JSON.stringify(A.slice().sort()) === JSON.stringify(B.slice().sort())) return ordered ? 'The rows are right, but the order is not.' : '';
    return 'Some values are not right.';
  }
  // gives { list: [{ i, ok, got, want, err, line, why }], stop: text or '', prints }
  function check(o) {
    var q = o.q, run = { python: python, js: js, sql: sql }[o.lang] || function (code, q2, cases, status) { return window.CNTyped.run(o.lang, code, q2, cases, status); };
    return run(o.code, q, o.cases, o.status || function () {}).then(function (r) {
      var stop = '', by = {}; r.rows.forEach(function (x) { if (x.no) stop = r.err.trim() || 'Your code needs a function with the name solve.'; else by[x.i] = x; });
      if (r.err && !r.rows.length) stop = r.err.trim();
      var slow = false, list = o.cases.map(function (i) {
        var x = by[i], t = q.kind === 'sql' ? q.data[i] : q.tests[i], out = { i: i, ok: false, args: q.kind === 'sql' ? null : t[0], want: q.kind === 'sql' ? t : t[1] };
        if (!x) { out.skip = slow; if (!slow) { out.err = r.err.trim() || 'No answer came back.'; slow = true; } return out; }
        if (x.e) { if (/so it was stopped/.test(x.e)) slow = true; out.err = x.e; out.line = x.l || (/\(line (\d+)\)/.exec(x.e) || [])[1]; return out; }
        out.got = x.r; if (q.kind === 'sql') { out.why = sqlSame(x.r, t, q.ordered); out.ok = !out.why; } else { out.ok = same(x.r, t[1], q.cmp); if (!out.ok && x.r === null) out.why = 'Your function gives nothing back. Is there a return?'; }
        return out;
      });
      return { list: stop ? [] : list, stop: stop, line: r.line || 0, prints: r.prints, err: r.err };
    });
  }
  window.CNJudge = { check: check, same: same, sqlSame: sqlSame };
})();
