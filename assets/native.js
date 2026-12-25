/* C, C++ and Java inside the browser. No server, nothing is sent anywhere.
   C and C++: cpp-worker.js compiles, a second small worker runs the program (so an endless loop can be stopped).
   Java: javac and TeaVM, from the npm package @live-codes/java-wasm (Apache 2.0; OpenJDK: GPL 2 with the Classpath Exception). */
(function () {
  var HERE = (document.currentScript && document.currentScript.src || '').replace(/native\.js.*$/, ''), Q = (document.currentScript && document.currentScript.src.match(/\?.*$/) || [''])[0], maker = null, n = 0, wait = {};
  var JAVA = ['https://cdn.jsdelivr.net/npm/', 'https://unpkg.com/'].map(function (b) { return b + '@live-codes/java-wasm@0.1.0/dist/'; }), LIMIT = 10000;
  var LATE = 'Your program ran for too long, so it was stopped. Is there a loop that never ends?', NET = ' could not be loaded. Check your internet connection and try again.';

  /* ---------- C and C++ ---------- */
  function build(code, c, status) {
    if (!maker) {
      maker = new Worker(HERE + 'cpp-worker.js' + Q, { type: 'module' });
      maker.onmessage = function (e) { var d = e.data; if (d.status) { Object.keys(wait).forEach(function (k) { wait[k].status(d.status); }); return; } var w = wait[d.id]; delete wait[d.id]; if (w) w.ok(d); };
      maker.onerror = function () { var all = wait; wait = {}; maker = null; Object.keys(all).forEach(function (k) { all[k].ok({ fail: 'load' }); }); };
    }
    return new Promise(function (ok) { var id = ++n; wait[id] = { ok: ok, status: status }; status('Starting the compiler\u2026'); maker.postMessage({ id: id, code: code, c: c }); });
  }
  // the program talks to the outside through WASI: read, write, clock, random, exit. This is the small part of it that a learner's program needs
  function runner() {
    self.onmessage = function (e) {
      var mod = e.data.module, input = new TextEncoder().encode(e.data.input || ''), at = 0, mem = null, dec = [null, new TextDecoder(), new TextDecoder()], sent = 0, buf = ['', '', ''];
      function flush() { [1, 2].forEach(function (f) { if (buf[f]) { self.postMessage({ f: f, t: buf[f] }); buf[f] = ''; } }); }
      function dv() { return new DataView(mem.buffer); }
      var W = {
        fd_write: function (fd, p, k, out) { var v = dv(), all = 0; for (var i = 0; i < k; i++) { var a = v.getUint32(p + i * 8, true), l = v.getUint32(p + i * 8 + 4, true); all += l; if (sent < 300000) { sent += l; buf[fd === 2 ? 2 : 1] += dec[fd === 2 ? 2 : 1].decode(new Uint8Array(mem.buffer, a, l), { stream: true }); } } v.setUint32(out, all, true); if (buf[1].length > 4000) flush(); if (sent >= 300000) { flush(); self.postMessage({ end: 1, why: 'Your program printed too much, so it was stopped.' }); self.close(); throw new Error('stop'); } return 0; },
        fd_read: function (fd, p, k, out) { var v = dv(), all = 0; for (var i = 0; i < k; i++) { var a = v.getUint32(p + i * 8, true), l = Math.min(v.getUint32(p + i * 8 + 4, true), input.length - at); new Uint8Array(mem.buffer, a, l).set(input.subarray(at, at + l)); at += l; all += l; } v.setUint32(out, all, true); return 0; },
        fd_close: function () { return 0; }, fd_seek: function () { return 70; }, fd_fdstat_get: function (fd, p) { if (fd > 2) return 8; var v = dv(); v.setUint8(p, 2); v.setUint16(p + 2, 0, true); v.setBigUint64(p + 8, 0x1ffffffbn, true); v.setBigUint64(p + 16, 0n, true); return 0; }, fd_prestat_get: function () { return 8; },
        clock_time_get: function (id, x, p) { dv().setBigUint64(p, BigInt(Math.round((id ? performance.now() : Date.now()) * 1000)) * 1000n, true); return 0; }, clock_res_get: function (id, p) { dv().setBigUint64(p, 1000n, true); return 0; },
        random_get: function (p, l) { for (var i = 0; i < l; i += 65536) crypto.getRandomValues(new Uint8Array(mem.buffer, p + i, Math.min(65536, l - i))); return 0; },
        args_sizes_get: function (a, b) { dv().setUint32(a, 0, true); dv().setUint32(b, 0, true); return 0; }, args_get: function () { return 0; }, environ_sizes_get: function (a, b) { return W.args_sizes_get(a, b); }, environ_get: function () { return 0; }, sched_yield: function () { return 0; },
        proc_exit: function (c) { throw { exit: c }; }
      }, im = { wasi_snapshot_preview1: W }; WebAssembly.Module.imports(mod).forEach(function (x) { im[x.module] = im[x.module] || {}; if (!(x.name in im[x.module])) im[x.module][x.name] = function () { return 52; }; });
      WebAssembly.instantiate(mod, im).then(function (i) { mem = i.exports.memory; var c = 0, why = ''; try { i.exports._start(); } catch (x) { if (x && x.exit !== undefined) c = x.exit; else { c = 1; var m = String(x && x.message || x); why = /divide by zero/.test(m) ? 'The program divided by zero.' : /stack|recursion/i.test(m) ? 'Too many calls inside each other. Does your recursion end?' : /out of bounds/.test(m) ? 'The program used a place in memory that is not its own. Check your indexes and pointers.' : /unreachable/.test(m) ? 'The program stopped itself. Often an index is outside of a list, or a function forgot to return a value.' : m; } } flush(); self.postMessage({ end: 1, code: c, why: why }); }, function (x) { self.postMessage({ end: 1, code: 1, why: String(x && x.message || x) }); });
    };
  }
  var runUrl = '';
  function start(module, input, status) {
    runUrl = runUrl || URL.createObjectURL(new Blob(['(' + runner + ')()'], { type: 'text/javascript' })); status('Running\u2026');
    return new Promise(function (ok) { var w = new Worker(runUrl), r = { ok: true, out: '', err: '' }, late = setTimeout(function () { r.ok = false; r.err += LATE; end(); }, LIMIT); function end() { clearTimeout(late); w.terminate(); r.err = r.err.replace(/(\w+) was thrown in -fno-exceptions mode with message "(.*)"(?:\n[^\n]*)?/, function (m, k, x) { return k === 'out_of_range' ? 'An index is outside of the ' + x + ' (out_of_range).' : k + ': ' + x; }); ok(r); } w.onmessage = function (e) { var d = e.data; if (d.f) { r[d.f === 2 ? 'err' : 'out'] += d.t; return; } if (d.why) { r.ok = false; r.err += (r.err && !/\n$/.test(r.err) ? '\n' : '') + d.why; } end(); }; w.postMessage({ module: module, input: input || '' }); });
  }
  // "main.cpp:5:3: error: expected ';'" becomes "Line 5: expected ';'"
  function plain(diag) { var L = diag.split('\n'), out = [], line = 0; L.forEach(function (x) { var m = /^(?:\.?\/?main\.(?:cpp|c)):(\d+):(\d+): (?:fatal )?error: (.*)$/.exec(x); if (m) { if (!line) line = +m[1]; if (out.length < 5) out.push('Line ' + m[1] + ': ' + m[3]); } else if ((m = /undefined symbol: (.*)$/.exec(x))) out.push(/\bmain\b/.test(m[1]) ? 'Your program needs a function with the name main.' : 'The function ' + m[1] + ' is used but never written.'); else if ((m = /^\S+: (?:fatal )?error: (.*)$/.exec(x)) && !out.length) out.push(m[1]); }); 
    if (/with exceptions disabled/.test(diag)) out = ['Line ' + line + ': try, throw and catch do not work in the browser version of C++. Everything else does. Return a special value instead.']; else if (/'(?:mutex|thread|async|atomic|future|jthread)'/.test(out[0] || '')) out = ['Threads do not work in the browser version of C++. Everything else does.'];
    return { err: out.join('\n') || diag.trim().slice(0, 600), line: line }; }
  function cpp(code, o, status) {
    return build(code, !!o.c, status).then(function (b) { if (b.fail) throw new Error((o.c ? 'The C compiler' : 'The C++ compiler') + NET); if (b.diag !== undefined) { var p = plain(b.diag); return { ok: false, compile: true, out: '', err: p.err, line: p.line, raw: b.diag }; } return start(b.module, o.input, status); });
  }

  /* ---------- Java ---------- */
  var jvm = null;
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function getJava(status) {
    if (jvm) return jvm; status('Getting Java. The first time takes a few seconds\u2026');
    var one = function (i) { return (window.JavaWasm ? Promise.resolve() : script(JAVA[i] + 'java-wasm.iife.js')).then(function () { return window.JavaWasm.createRuntime({ baseUrl: JAVA[i] }); }).catch(function (e) { if (i + 1 < JAVA.length) { window.JavaWasm = null; return one(i + 1); } throw e; }); };
    jvm = one(0); jvm.catch(function () { jvm = null; }); return jvm;
  }
  function java(code, o, status) {
    return getJava(status).then(function (rt) {
      status('Compiling\u2026'); var late, over = new Promise(function (ok) { late = setTimeout(function () { rt.destroy(); jvm = null; ok({ late: true }); }, LIMIT + 10000); });
      return Promise.race([rt.run(code.replace(/\bpublic(\s+(?:final\s+|abstract\s+)*(?:class|interface|enum|record)\s+(?!Main\b))/g, '      $1'), { input: o.input || '', mainClass: 'Main' }), over]).then(function (r) {
        clearTimeout(late); if (r.late) return { ok: false, out: '', err: LATE }; var e = String(r.error || r.stderr || ''), L = e.split('\n'), line = 0, comp = !r.stdout && r.runMs === undefined && /^Main\.java:\d+:/m.test(e);
        if (comp) e = L.filter(function (x) { return /^Main\.java:\d+:/.test(x); }).slice(0, 5).map(function (x) { var m = /^Main\.java:(\d+):\s*(?:error:\s*)?(.*)$/.exec(x); if (!line) line = +m[1]; return 'Line ' + m[1] + ': ' + (/^cannot find symbol$/.test(m[2]) ? 'This name is not known here. Is it spelled right, or is an import missing? (Threads and files do not work in the browser version of Java.)' : m[2]).replace(/java\.(?:lang|util)\./g, ''); }).join('\n');
        else e = e.replace(/^array element access out of bounds$/m, 'An index is outside of the array (ArrayIndexOutOfBoundsException).').replace(/^dereferencing a null pointer$/m, 'Something is null and was used like an object (NullPointerException).').replace(/^(?:\/ by zero|(?:integer )?divide by zero)$/m, 'The program divided by zero (ArithmeticException).').replace(/^Maximum call stack size exceeded$/m, 'Too many calls inside each other. Does your recursion end?');
        return { ok: !!r.ok, compile: comp, out: r.stdout || '', err: e, line: line };
      });
    }, function () { throw new Error(typeof WebAssembly === 'object' && !/Chrome\/(\d+)|Firefox\/(\d+)|Version\/(\d+)/.test(navigator.userAgent) ? 'Java needs a newer browser.' : 'Java' + NET + ' If this happens again, update your browser: Java needs a version from 2025 or newer.'); });
  }
  window.CNNative = { cpp: cpp, java: java };
})();
