/* Runs user code safely in the browser.
   - HTML/CSS/JS: inside a sandboxed iframe (cannot touch the main site).
   - Python: Pyodide (Python compiled to WebAssembly). */
(function () {
  var HERE = (document.currentScript && document.currentScript.src || '').replace(/runner\.js.*$/, '');
  var PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  // Runs a program with fresh variables and stops loops that never end, so the page cannot freeze
  var GUARD = "\nimport warnings as _w\nimport ast as _ast, time as _time, inspect as _inspect, builtins as _b, js as _js\nclass StoppedEarly(BaseException): pass\n_cn = {\"t\": 0.0}\nclass _Guard(_ast.NodeTransformer):\n    def _loop(self, node):\n        self.generic_visit(node)\n        node.body.insert(0, _ast.copy_location(_ast.parse(\"__cn_tick__()\").body[0], node.body[0]))\n        return node\n    visit_While = visit_For = visit_AsyncFor = _loop\ndef _cn_tick():\n    if _time.perf_counter() - _cn[\"t\"] > 8:\n        raise StoppedEarly(\"Your code ran for 8 seconds, so it was stopped. Is there a loop that never ends?\")\ndef _cn_input(prompt=\"\"):\n    t = _time.perf_counter(); r = _js.prompt(prompt) or \"\"; _cn[\"t\"] += _time.perf_counter() - t\n    print(str(prompt) + r); return r\n_b.input = _cn_input\nimport asyncio as _aio\n_cn_later = []\ndef _cn_aio_run(coro, **kw):\n    # finish at once when nothing really waits; otherwise go on in the page's own loop\n    try:\n        first = coro.send(None)\n    except StopIteration as e:\n        return e.value\n    async def rest(fut):\n        while True:\n            err = None\n            try:\n                if fut is None: await _aio.sleep(0)\n                else:\n                    fut._asyncio_future_blocking = False\n                    await fut\n            except Exception as e:\n                err = e\n            try:\n                fut = coro.throw(err) if err else coro.send(None)\n            except StopIteration:\n                return\n    _cn_later.append(rest(first))\n_aio.run = _cn_aio_run\nfor _m in (\".*non-GUI backend.*\", r\"\\s*Pyarrow will become\"): _w.filterwarnings(\"ignore\", message=_m)\nasync def _cn_run(src):\n    g = {\"__name__\": \"__main__\", \"__builtins__\": _b, \"__cn_tick__\": _cn_tick}      # every run starts clean\n    tree = _Guard().visit(_ast.parse(src, \"main.py\")); _ast.fix_missing_locations(tree)\n    code = compile(tree, \"main.py\", \"exec\", flags=_ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)\n    _cn[\"t\"] = _time.perf_counter()\n    r = eval(code, g)\n    if _inspect.isawaitable(r): await r\n    while _cn_later: await _cn_later.pop(0)\n";
  // Turns every open Matplotlib figure into a picture, then closes it
  var CHARTS = 'def _cn_figs():\n    import sys, io, base64\n    plt = sys.modules.get("matplotlib.pyplot")\n    out = []\n    if plt:\n        for n in plt.get_fignums():\n            b = io.BytesIO()\n            plt.figure(n).savefig(b, format="png", dpi=120, bbox_inches="tight")\n            out.append(base64.b64encode(b.getvalue()).decode())\n        plt.close("all")\n    return out\n_cn_figs()';
  // Libraries that need a key, a server or a big download get a small stand-in (assets/practice.py)
  var PRACTICE = /^\s*(?:import|from)\s[^\n#]*\b(?:openai|anthropic|google|ollama|sentence_transformers|faiss|chromadb|langgraph|fastapi|mcp)\b/m, practice = null;
  // pure Python libraries that Pyodide does not carry, fetched from PyPI when a lesson needs them
  var FROM_PYPI = [[/^\s*(?:import|from)\s+flask\b/m, 'flask==3.0.3']], fetched = {};
  var pyReady = null, sqlReady = null, pgReady = null, tsReady = null;
  var TSLIB = 'https://cdn.jsdelivr.net/npm/typescript@5.6.3/lib/typescript.js';
  var PGLITE = 'https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.2.17/dist/';
  var SQLJS = 'https://cdn.jsdelivr.net/npm/sql.js@1.8.0/dist/';
  var NPM = 'https://cdn.jsdelivr.net/npm/';
  // Loads a library without letting it register with the code editor's own module loader
  function loadLib(src) {
    return fetch(src).then(function (r) { if (!r.ok) throw new Error('Could not load ' + src); return r.text(); })
      .then(function (t) { new Function('define', 'module', 'exports', t).call(window); });
  }
  // Java and C++ really run here, in the browser (native.js)
  function native(lang, code, o, onOut, onStatus) {
    return (window.CNNative ? Promise.resolve() : loadScript(HERE + 'native.js' + (window.CN_V ? '?v=' + window.CN_V : ''))).then(function () { return window.CNNative[lang](code, o, onStatus); }).then(function (r) {
      if (r.out) onOut(r.out.slice(-1) === '\n' ? r.out : r.out + '\n'); if (r.err) onOut(r.err + '\n', 'err'); if (!r.out && !r.err) onOut('(the program printed nothing)\n');
    }).catch(function (e) { onOut(String(e && e.message || e) + '\n', 'err'); });
  }
  var libs = {};   // languages load once, the first time they are needed
  function once(key, load) { if (!libs[key]) { libs[key] = load(); libs[key].catch(function () { libs[key] = null; }); } return libs[key]; }
  function language(name, key, load, run) {
    return function (code, onOut, onStatus) {
      if (!libs[key]) onStatus('Loading ' + name + '. The first run takes a few seconds\u2026');
      return once(key, load).then(function (rt) {
        onStatus('Running\u2026');
        var said = false;
        function say(t, k) { if (t) { said = true; onOut(t, k); } }
        return Promise.resolve().then(function () { return run(rt, code, say); })
          .catch(function (e) { say(String(e && e.message || e).trim() + '\n', 'err'); })
          .then(function () { if (!said) onOut('(the program printed nothing)\n'); });
      }, function () { onOut(name + ' could not be loaded. Check your internet connection and try again.\n', 'err'); });
    };
  }
  var SEED_PG = "CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);INSERT INTO students VALUES (1,'Asha','Chennai',82),(2,'Ravi','Madurai',67),(3,'Meena','Chennai',91),(4,'Karthik','Coimbatore',55),(5,'Divya','Trichy',74),(6,'Suresh','Madurai',48);";
  var SEED = "CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);" +
    "INSERT INTO students VALUES (1,'Asha','Chennai',82),(2,'Ravi','Madurai',67),(3,'Meena','Chennai',91),(4,'Karthik','Coimbatore',55),(5,'Divya','Trichy',74),(6,'Suresh','Madurai',48);";

  var LOOP = window.CNLoops || { def: '', js: function (c) { return c; }, html: function (c) { return c; } };
  var HOOK = LOOP.def + '<style>body{font-family:system-ui,sans-serif;margin:12px;line-height:1.5}</style>' +
    '<script>(function(){' +
    'function send(t,a){if(/in-browser Babel transformer|React DevTools/.test(String(a[0])))return;var s=a.map(function(x){try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(" ");parent.postMessage({__cn:1,type:t,text:s},"*")}' +
    '["log","info","warn","error"].forEach(function(k){var o=console[k];console[k]=function(){send(k,[].slice.call(arguments));try{o.apply(console,arguments)}catch(e){}}});' +
    'window.addEventListener("error",function(e){send("error",[e.message+(e.lineno?" (line "+e.lineno+")":"")])});' +
    'window.addEventListener("unhandledrejection",function(e){send("error",[String(e.reason)])});' +
    // a form is not really sent here. The learner sees what would go to the server
    'window.addEventListener("submit",function(e){if(e.defaultPrevented)return;e.preventDefault();var a=[];new FormData(e.target).forEach(function(v,k){var f=e.target.elements[k];a.push(k+"="+(f&&f.type==="password"?"***":v&&v.name!==undefined?v.name:v))});send("info",["The form was sent"+(a.length?" with: "+a.join(", "):". No field has a name, so nothing was in it.")])});' +
    '})();<\/script>';

  function insertHook(code) {
    var m = /<head[^>]*>/i.exec(code) || /<html[^>]*>/i.exec(code) || /<!doctype[^>]*>/i.exec(code);
    if (m) { var i = m.index + m[0].length; return code.slice(0, i) + HOOK + code.slice(i); }
    return HOOK + code;
  }

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = function () { rej(new Error('Could not load ' + src)); };
      document.head.appendChild(s);
    });
  }

  function tidyPyError(e) {
    var lines = String(e && e.message || e).trim().split('\n');
    var last = lines[lines.length - 1];
    if (/^StoppedEarly: /.test(last)) return last.slice(14);
    // show only the part about the learner's own file
    var from = lines.findIndex(function (l) { return /File "main\.py"/.test(l); });
    return from < 0 ? lines.slice(-4).join('\n') : lines.slice(Math.max(from, lines.length - 12)).join('\n');
  }

  function asTable(res) {
    var cols = res.columns, rows = res.values.map(function (r) { return r.map(function (v) { return v === null ? 'NULL' : String(v); }); });
    var w = cols.map(function (c, i) { return Math.max.apply(null, [c.length].concat(rows.map(function (r) { return r[i].length; }))); });
    function line(a) { return a.map(function (v, i) { return v + new Array(w[i] - v.length + 1).join(' '); }).join(' | '); }
    return [line(cols), w.map(function (n) { return new Array(n + 1).join('-'); }).join('-+-')].concat(rows.map(line)).join('\n');
  }

  // Node, MongoDB and Redis lessons run in their own thread (assets/lab.js), which is stopped after 8 seconds
  function lab(mode) {
    return function (code, onOut, onStatus) {
      onStatus('Running\u2026');
      return new Promise(function (ok) {
        var w, said = false, late;
        function end() { clearTimeout(late); w.terminate(); if (!said) onOut('(the program printed nothing)\n'); ok(); }
        try { w = new Worker(HERE + 'lab.js' + '?v=' + (window.CN_V || '')); } catch (e) { onOut('The practice lab could not be loaded. Open the site through a web server, for example Live Server.\n', 'err'); return ok(); }
        late = setTimeout(function () { said = true; onOut('Your code ran for 8 seconds, so it was stopped. Is there a loop that never ends?\n', 'err'); end(); }, 8000);
        w.onerror = function (e) { said = true; onOut((e.message || 'The practice lab could not be loaded.') + '\n', 'err'); end(); };
        w.onmessage = function (e) { if (e.data.type === 'done') return end(); said = true; onOut(e.data.text, e.data.type === 'err' ? 'err' : undefined); };
        w.postMessage({ mode: mode, code: code, base: HERE });
      });
    };
  }

  function loadSql(onStatus) {
    if (!sqlReady) {
      onStatus('Loading SQL. The first run takes a few seconds\u2026');
      sqlReady = loadScript(SQLJS + 'sql-wasm.js').then(function () { return window.initSqlJs({ locateFile: function (f) { return SQLJS + f; } }); });
      sqlReady.catch(function () { sqlReady = null; });
    }
    return sqlReady;
  }

  window.CNRunner = {
    node: lab('node'), mongo: lab('mongo'), redis: lab('redis'),
    web: function (code, mode, frame, onOut) {
      var doc;
      if (mode === 'ts') {
        if (!tsReady) { tsReady = loadScript(TSLIB); tsReady.catch(function () { tsReady = null; }); }
        return tsReady.then(function () {
          var js = window.ts.transpileModule(code, { compilerOptions: { target: window.ts.ScriptTarget.ES2020 } }).outputText;
          frame.srcdoc = '<!doctype html><html><head><meta charset="utf-8">' + HOOK + '</head><body><script>' + LOOP.js(js).replace(/<\/script/gi, '<\\/script') + '<\/script></body></html>';
        }, function () { onOut('TypeScript could not be loaded. Check your internet connection and try again.\n', 'err'); });
      }
      if (mode === 'js') {
        doc = '<!doctype html><html><head><meta charset="utf-8">' + HOOK + '</head><body><script>' +
          LOOP.js(code).replace(/<\/script/gi, '<\\/script') + '<\/script></body></html>';
      } else {
        doc = insertHook(LOOP.html(code));
      }
      frame.srcdoc = doc;
    },
    // one query on its own small database: gives { columns, values } or throws the message of the database
    sqlRows: function (ddl, code, onStatus) {
      return loadSql(onStatus).then(function (SQL) { var db = new SQL.Database(); try { db.run(ddl); var r = db.exec(code); return r.length ? r[r.length - 1] : { columns: [], values: [] }; } finally { db.close(); } });
    },
    sql: function (code, onOut, onStatus, cfg, setup) {
      return loadSql(onStatus).then(function (SQL) {
        onStatus('Running…');
        var db = new SQL.Database();
        if (setup) setup(db);
        try {
          db.run(SEED);
          var res = db.exec(code);
          if (!res.length) onOut('Query ran. No rows to show.\n');
          res.forEach(function (t) { onOut(asTable(t) + '\n\n'); });
        } catch (e) { onOut(String(e.message || e) + '\n', 'err'); }
        db.close();
      }, function () { onOut('SQL could not be loaded. Check your internet connection and try again.\n', 'err'); });
    },
    remote: function (code, onOut, onStatus, cfg) {
      if (cfg.runtime === 'cc') return native('cpp', code, { c: true, input: cfg.input }, onOut, onStatus);   // C with the real compiler
      if (cfg.runtime === 'java' || cfg.runtime === 'c++') return native(cfg.runtime === 'java' ? 'java' : 'cpp', code, { input: cfg.input }, onOut, onStatus);
      var url = (window.CN_CONFIG || {}).RUNNER_URL;
      if (!url || cfg.runtime === 'none') {
        var right = cfg.expect && new RegExp(cfg.expect.re, cfg.expect.flags || '').test(code);
        if (!cfg.expect) onOut('Browsers cannot run this language by themselves, so there is no output here yet. Copy the code and run it on your computer.\n');
        else if (right && cfg.shows) onOut('Your code is right. On your computer you would see:\n\n' + cfg.shows + '\n');
        else if (right) onOut('Your code is right. It runs on your computer or a server, not inside a web page.\n');
        else onOut('This code runs on your computer or a server, not inside a web page. Here we check it for you.\n');
        return Promise.resolve();
      }
      onStatus('Compiling and running\u2026');
      return fetch(url.replace(/\/$/, '') + '/api/v2/execute', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: cfg.runtime, version: '*', files: [{ name: cfg.file, content: code }], compile_timeout: 10000, run_timeout: 5000 })
      }).then(function (r) { return r.json(); }).then(function (j) {
        var c = j.compile, run = j.run || {};
        if (c && c.code !== 0 && (c.output || c.stderr)) { onOut((c.output || c.stderr) + '\n', 'err'); return; }
        if (run.stdout) onOut(run.stdout);
        if (run.stderr) onOut(run.stderr, 'err');
        if (!run.stdout && !run.stderr) onOut('(the program printed nothing)\n');
      }).catch(function () { onOut('Could not reach the code runner. Please try again in a moment.\n', 'err'); });
    },
    // MySQL lessons run on the SQLite engine with the MySQL words translated
    mysql: function (code, onOut, onStatus) {
      var tidy = code.replace(/\b(?:INT|INTEGER|BIGINT)\s+(?:NOT\s+NULL\s+)?AUTO_INCREMENT\s+PRIMARY\s+KEY/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT')
        .replace(/\)\s*ENGINE\s*=\s*\w+[^;]*;/gi, ');')
        .replace(/\bSHOW\s+TABLES\b/gi, "SELECT name AS Tables FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
        .replace(/\b(?:DESCRIBE|DESC)\s+(\w+)\s*;/gi, "SELECT name AS Field, type AS Type FROM pragma_table_info('$1');");
      return window.CNRunner.sql(tidy, onOut, onStatus, null, function (db) {
// one function for each number of parts (SQLite ignores capitals, sql.js does not, so each gets its own spelling)
        var join = function (a) { return a.some(function (x) { return x === null; }) ? null : a.join(''); };
        [function (a) { return join([a]); }, function (a, b) { return join([a, b]); }, function (a, b, c) { return join([a, b, c]); }, function (a, b, c, d) { return join([a, b, c, d]); }, function (a, b, c, d, e) { return join([a, b, c, d, e]); }, function (a, b, c, d, e, f) { return join([a, b, c, d, e, f]); }]
          .forEach(function (fn, n) { db.create_function('CONCAT'.slice(0, n) + 'CONCAT'.slice(n).toLowerCase(), fn); });
        ['NOW', 'CURDATE'].forEach(function (f) { db.create_function(f, function () { var d = new Date(), z = function (n) { return ('0' + n).slice(-2); }, day = d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); return f === 'NOW' ? day + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()) + ':' + z(d.getSeconds()) : day; }); });
      });
    },
    lua: language('Lua', 'lua', function () { return loadLib(NPM + 'fengari-web@0.1.4/dist/fengari-web.js').then(function () { return window.fengari; }); }, function (F, code, say) {
      window.__luaOut = function (t) { say(String(t) + '\n'); };
      var head = 'local js=require "js"; local out=js.global.__luaOut; print=function(...) local t={}; for i=1,select("#",...) do t[i]=tostring((select(i,...))) end; out(js.global, table.concat(t,"\\t")) end\n';
      F.load(head)();
      var f; try { f = F.load(code, '@main.lua'); } catch (e) { throw new Error(String(e && e.message || e)); }
      f();
    }),
    ruby: language('Ruby', 'ruby', function () {
      return Promise.all([
        loadLib(NPM + '@ruby/wasm-wasi@2.10.1/dist/browser.umd.js'),
        fetch(NPM + '@ruby/3.3-wasm-wasi@2.10.1/dist/ruby.wasm').then(function (r) { if (!r.ok) throw new Error('load'); return r.arrayBuffer(); }).then(function (b) { return WebAssembly.compile(b); })
      ]).then(function (a) { return window['ruby-wasm-wasi'].DefaultRubyVM(a[1], { consolePrint: false }); }).then(function (r) { return r.vm; });
    }, function (vm, code, say) {
      vm.eval('class CNOut; attr_reader :b; def initialize; @b = +""; end; def write(*a); a.each { |x| @b << x.to_s }; a.sum { |x| x.to_s.bytesize }; end; def print(*a); write(*a); nil; end; def puts(*a); a = [""] if a.empty?; a.flatten.each { |x| s = x.to_s; write(s.end_with?("\\n") ? s : s + "\\n") }; nil; end; def flush; self; end; def sync=(x); end; def tty?; false; end; end; $stdout = CNOut.new');
      try { vm.eval(code); } catch (e) { say(vm.eval('$stdout.b').toString()); throw e; }
      say(vm.eval('$stdout.b').toString());
    }),
    php: language('PHP', 'php', function () {
      return import(NPM + 'php-wasm@0.2.0/PhpWeb.mjs').then(function (m) { var p = new m.PhpWeb({ version: '8.3' }); return p.binary.then(function () { return p; }); });
    }, function (php, code, say) {
      var out = '', err = '';
      function a(e) { out += e.detail.join ? e.detail.join('') : e.detail; } function b(e) { err += e.detail.join ? e.detail.join('') : e.detail; }
      php.addEventListener('output', a); php.addEventListener('error', b);
      return php.refresh ? Promise.resolve(php.refresh()).then(go) : go();
      function go() {
        return php.run(code).then(function () { php.removeEventListener('output', a); php.removeEventListener('error', b); say(out && out.slice(-1) !== '\n' ? out + '\n' : out); say(err, 'err'); },
          function (e) { php.removeEventListener('output', a); php.removeEventListener('error', b); say(out); throw e; });
      }
    }),
    scss: language('Sass', 'scss', function () {
      // the official Sass compiler; it needs Immutable first
      return loadLib(NPM + 'immutable@4.3.7/dist/immutable.min.js').then(function () { return loadLib(NPM + 'sass@1.77.8/sass.dart.js'); }).then(function () { var out = {}; window._cliPkgExports.pop().load({ immutable: window.Immutable }, out); return out; });
    }, function (Sass, code, say) {
      try { say('/* The CSS that Sass made */\n' + (Sass.compileString(code, { logger: { warn: function (m) { say('Note: ' + m + '\n', 'err'); }, debug: function (m) { say(m + '\n'); } } }).css || '/* empty */') + '\n'); }
      catch (e) { var l = e.span && e.span.start ? 'Line ' + (e.span.start.line + 1) + ': ' : ''; say(l + (e.sassMessage || e.message || String(e)) + '\n', 'err'); }
    }),
    c: language('C', 'c', function () { return loadLib(NPM + 'picoc-js@1.0.12/dist/bundle.umd.js').then(function () { return window.picocjs; }); }, function (P, code, say) {
      return new Promise(function (ok) {   // this interpreter does not say when it is finished
        var late = setTimeout(ok, 3000), done = null;
        P.runC(code, function (t) { t = String(t); var wrong = /file\.c:\d+:\d+ /.test(t); t = t.replace(/file\.c:(\d+):\d+ /g, 'line $1: '); say(t.slice(-1) === '\n' ? t : t + '\n', wrong ? 'err' : undefined); clearTimeout(late); if (!done) done = setTimeout(ok, 60); });
      });
    }),
    r: language('R', 'r', function () {
      return import(NPM + 'webr@0.6.1/dist/webr.js').then(function (m) { var w = new m.WebR({ baseUrl: NPM + 'webr@0.6.1/dist/', interactive: false }); return w.init().then(function () { return new w.Shelter(); }); });
    }, function (sh, code, say) {
      return sh.captureR(code, { withAutoprint: true, captureGraphics: false }).then(function (r) { r.output.forEach(function (o) { if (o.type === 'stdout') say(o.data + '\n'); else if (o.type === 'stderr') say(o.data + '\n', 'err'); }); return sh.purge(); });
    }),
    pg: function (code, onOut, onStatus) {
      if (!pgReady) {
        onStatus('Loading PostgreSQL. The first run takes a few seconds…');
        pgReady = Promise.all([import(PGLITE + 'index.js'), import(PGLITE + 'vector/index.js')]).then(function (m) { var db = new m[0].PGlite({ extensions: { vector: m[1].vector } }); return db.waitReady.then(function () { return db; }); });
        pgReady.catch(function () { pgReady = null; });
      }
      return pgReady.then(function (db) {
        onStatus('Running…');
        return db.exec('DROP SCHEMA public CASCADE; CREATE SCHEMA public;' + SEED_PG).then(function () {
          return db.exec(code);
        }).then(function (results) {
          var shown = 0;
          (results || []).forEach(function (t) {
            if (t.fields && t.fields.length) {
              shown++;
              onOut(asTable({ columns: t.fields.map(function (f) { return f.name; }), values: t.rows.map(function (row) { return t.fields.map(function (f) { return row[f.name]; }); }) }) + '\n\n');
            }
          });
          if (!shown) onOut('Done. No rows to show.\n');
        }).catch(function (e) { onOut(String(e.message || e) + '\n', 'err'); });
      }, function () { onOut('PostgreSQL could not be loaded. Check your internet connection and try again.\n', 'err'); });
    },
    python: function (code, onOut, onStatus) {
      if (!pyReady) {
        onStatus('Loading Python. The first run takes a few seconds…');
        pyReady = loadScript(PYODIDE + 'pyodide.js')
          .then(function () { return window.loadPyodide({ indexURL: PYODIDE }); })
          .then(function (py) {
            py.runPython(GUARD);
            return py;
          });
        pyReady.catch(function () { pyReady = null; });
      }
      return pyReady.then(function (py) {
        onStatus('Preparing\u2026');
        py.setStdout({ batched: function (s) { onOut(s + '\n'); } });
        py.setStderr({ batched: function (s) { onOut(s + '\n', 'err'); } });
        var charts = /^\s*(import|from)\s+(matplotlib|seaborn)/m.test(code), sea = /^\s*(import|from)\s+seaborn/m.test(code);
        return py.loadPackagesFromImports(code).then(function () {
          // scrypt and pbkdf2 live in an extra part of hashlib
          if (!/hashlib\.(scrypt|pbkdf2_hmac)/.test(code) || fetched.ssl) return;
          return py.loadPackage('hashlib').then(function () { py.runPython('import importlib, hashlib; importlib.reload(hashlib)'); fetched.ssl = 1; });
        }).then(function () {
          var want = FROM_PYPI.filter(function (x) { return x[0].test(code) && !fetched[x[1]]; }).map(function (x) { return x[1]; });
          if (!want.length) return;
          onStatus('Loading a Python library\u2026');
          return py.loadPackage('micropip').then(function () { py.globals.set('_cn_want', JSON.stringify(want)); return py.runPythonAsync('import micropip, json\nawait micropip.install(json.loads(_cn_want))'); })
            .then(function () { want.forEach(function (w) { fetched[w] = 1; }); });
        }).then(function () {
          if (!PRACTICE.test(code) || practice) return;
          return py.loadPackage(['numpy', 'pydantic']).then(function () { return fetch(HERE + 'practice.py' + '?v=' + (window.CN_V || '')); }).then(function (r) { if (!r.ok) throw new Error('The practice library could not be loaded.'); return r.text(); })
            .then(function (src) { var d = py.globals.get('dict')(); d.set('__name__', 'practice'); py.runPython(src, { globals: d }); practice = d; });
        }).then(function () {
          if (!charts) return;
          onStatus('Loading the chart library\u2026');
          py.runPython('import os; os.environ["MPLBACKEND"] = "AGG"');
          return py.loadPackage(sea ? ['matplotlib', 'pandas', 'micropip'] : ['matplotlib']).then(function () {
            if (sea) return py.runPythonAsync('try:\n    import seaborn\nexcept ImportError:\n    import micropip\n    await micropip.install("seaborn==0.13.2")');
          });
        }).then(function () {
          onStatus('Running\u2026');
          py.globals.set('_cn_src', code);
          return py.runPythonAsync('await _cn_run(_cn_src)');
        }).then(function () {
          if (!charts) return;
          var figs = py.runPython(CHARTS).toJs();
          figs.forEach(function (b64) { onOut(b64, 'img'); });
        }).catch(function (e) { onOut(tidyPyError(e) + '\n', 'err'); });
      }, function () {
        onOut('Python could not be loaded. Check your internet connection and try again.\n', 'err');
      });
    }
  };
})();
