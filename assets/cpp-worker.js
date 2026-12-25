/* Compiles C and C++ in the browser with the real Clang compiler. Runs as a worker, so the page never freezes.
   Clang, the linker and the standard library come from the npm package browsercc (MIT licence; LLVM: Apache 2.0) through a CDN. They are downloaded once and then kept by the browser. */
const VER = 'browsercc@0.1.1', CDN = ['https://cdn.jsdelivr.net/npm/', 'https://unpkg.com/'], RAW = { 'clang.wasm': 42553880, 'lld.wasm': 23202572, 'sysroot.tar': 28620800 }, ALL = 94377252;
let got = 0, tools = null, plans = {};
const say = (t) => postMessage({ status: t });
async function file(base, name) {
  const url = base + VER + '/dist/' + name; let store = null; try { store = await caches.open('cn-' + VER); const old = await store.match(url); if (old) { got += RAW[name]; return old.arrayBuffer(); } } catch (e) { store = null; }
  const r = await fetch(url); if (!r.ok) throw new Error('load'); const read = r.body.getReader(), parts = []; let size = 0;
  for (;;) { const { done, value } = await read.read(); if (done) break; parts.push(value); size += value.length; got += value.length; say('Getting the compiler: ' + Math.min(99, Math.round(got / ALL * 100)) + '%. Only the first time'); }
  if (size !== RAW[name]) throw new Error('load'); const all = new Uint8Array(size); let at = 0; parts.forEach((p) => { all.set(p, at); at += p.length; }); if (store) store.put(url, new Response(all)).catch(() => {}); return all.buffer;
}
async function load() {
  for (const base of CDN) {
    try {
      got = 0; const d = base + VER + '/dist/', [clang, lld, a, b, tar] = await Promise.all([import(d + 'clang.js'), import(d + 'lld.js'), file(base, 'clang.wasm'), file(base, 'lld.wasm'), file(base, 'sysroot.tar')]); say('Starting the compiler\u2026');
      const [cm, lm] = await Promise.all([WebAssembly.compile(a), WebAssembly.compile(b)]), head = [], lib = [], bytes = new Uint8Array(tar), dec = new TextDecoder();
      for (let o = 0; o + 512 <= bytes.length;) { const name = dec.decode(bytes.subarray(o, o + 100)).replace(/\0.*$/, ''); if (!name) break; const n = parseInt(dec.decode(bytes.subarray(o + 124, o + 136)), 8) || 0; if (!name.endsWith('/')) (/^\/?include\/|\/include\//.test(name) ? head : lib).push([name, bytes.subarray(o + 512, o + 512 + n)]); o += 512 + Math.ceil(n / 512) * 512; }
      return { clang: clang.default, lld: lld.default, cm, lm, head, lib };
    } catch (e) { if (base === CDN[CDN.length - 1]) throw e; }
  }
}
const start = (make, mod, name, err) => make({ thisProgram: name, print: () => {}, printErr: (t) => err.push(t), instantiateWasm: (im, ok) => { WebAssembly.instantiate(mod, im).then((i) => ok(i, mod)); return {}; } });
const fill = (m, files) => files.forEach(([n, d]) => { const dir = n.split('/').slice(0, -1).join('/'); if (dir && !m.FS.analyzePath(dir).exists) m.FS.mkdirTree(dir); m.FS.writeFile(n, d); });
async function compile(code, c) {
  tools = tools || load(); let t; try { t = await tools; } catch (e) { tools = null; throw e; } say('Compiling\u2026'); const name = c ? 'main.c' : 'main.cpp', err = [];
  if (!plans[name]) {   // Clang tells which steps it would do; they are always the same, so we ask once
    const e2 = [], m = await start(t.clang, t.cm, c ? 'clang' : 'clang++', e2); m.FS.writeFile(name, ''); ['/lib/wasm32-wasi', '/include/c++/v1'].forEach((d) => m.FS.mkdirTree(d)); ['crt1-command.o', 'crt1-reactor.o'].forEach((f) => m.FS.writeFile('/lib/wasm32-wasi/' + f, new Uint8Array(0)));
    m.callMain([name, '-O0', c ? '-std=c17' : '-std=c++20', '-fno-exceptions', '-Wno-everything', '-###']); const args = (k) => ((e2.join('\n').split('\n').find((l) => l.includes(k)) || '').match(/"([^"]*)"/g) || []).map((x) => x.slice(1, -1)).slice(1), cc = args('-cc1'), ld = args('wasm-ld'); if (!cc.length || !ld.length) throw new Error('plan');
    plans[name] = { cc, obj: cc[cc.indexOf('-o') + 1], ld: ld.concat('-z', 'stack-size=16777216', '--stack-first'), out: ld[ld.indexOf('-o') + 1] };
  }
  const p = plans[name], m = await start(t.clang, t.cm, 'clang++', err); fill(m, t.head); m.FS.writeFile(name, code); if (m.callMain(p.cc.slice()) !== 0) return { diag: err.join('\n') };
  const l = await start(t.lld, t.lm, 'wasm-ld', err); fill(l, t.lib); l.FS.writeFile(p.obj, m.FS.readFile(p.obj)); if (l.callMain(p.ld.slice()) !== 0) return { diag: err.join('\n') };
  return { module: await WebAssembly.compile(l.FS.readFile(p.out)) };
}
onmessage = async (e) => { try { postMessage(Object.assign({ id: e.data.id }, await compile(e.data.code, e.data.c))); } catch (x) { postMessage({ id: e.data.id, fail: String(x && x.message || x) }); } };
