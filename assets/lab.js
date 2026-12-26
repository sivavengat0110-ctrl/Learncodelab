/* A small practice lab that runs in its own thread, so an endless loop can be stopped and the page never freezes.
   node  : Node-style code. require('graphql') is the real library. require('express') and require('supertest')
           are small stand-ins with the same commands for lessons, because a browser cannot open a server port.
   mongo : MongoDB shell commands on data in memory (query engine: mingo).
   redis : the common Redis commands on data in memory. */
var LAB = self.LAB || {}; self.LAB = LAB;
(function () {
  var send = function (type, text) { self.postMessage({ type: type, text: text }); };

  /* ---------- printing ---------- */
  function show(v, depth, inside) {
    depth = depth || 0;
    if (v === null) return 'null';
    if (v === undefined) return 'undefined';
    if (typeof v === 'string') return inside ? "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'" : v;
    if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint') return String(v) + (typeof v === 'bigint' ? 'n' : '');
    if (typeof v === 'function') return v.name ? '[Function: ' + v.name + ']' : '[Function (anonymous)]';
    if (typeof v === 'symbol') return v.toString();
    if (v instanceof Date) return inside === 'mongo' ? "ISODate('" + v.toISOString() + "')" : v.toISOString();
    if (v instanceof Error) return inside ? '[' + v + ']' : (v.stack && depth === 0 ? v.name + ': ' + v.message : String(v));
    if (v && v.__oid) return "ObjectId('" + v.__oid + "')";
    if (depth > 4) return Array.isArray(v) ? '[Array]' : '[Object]';
    var pad = new Array(depth + 2).join('  '), end = new Array(depth + 1).join('  '), k = inside || true;
    if (v instanceof Map) { var m = []; v.forEach(function (b, a) { m.push(show(a, depth + 1, k) + ' => ' + show(b, depth + 1, k)); }); return 'Map(' + v.size + ') {' + (m.length ? ' ' + m.join(', ') + ' ' : '') + '}'; }
    if (v instanceof Set) { var s = []; v.forEach(function (b) { s.push(show(b, depth + 1, k)); }); return 'Set(' + v.size + ') {' + (s.length ? ' ' + s.join(', ') + ' ' : '') + '}'; }
    var parts, a = Array.isArray(v);
    if (a) parts = v.map(function (x) { return show(x, depth + 1, k); });
    else parts = Object.keys(v).map(function (n) { return (/^[A-Za-z_$][\w$]*$/.test(n) ? n : "'" + n + "'") + ': ' + show(v[n], depth + 1, k); });
    if (!parts.length) return a ? '[]' : '{}';
    var one = (a ? '[ ' : '{ ') + parts.join(', ') + (a ? ' ]' : ' }');
    if (one.length <= 72 && one.indexOf('\n') < 0) return one;
    return (a ? '[' : '{') + '\n' + pad + parts.join(',\n' + pad) + '\n' + end + (a ? ']' : '}');
  }
  ['log', 'info', 'warn', 'error'].forEach(function (k) {
    self.console[k] = function () {
      var args = [].slice.call(arguments);
      send(k === 'error' || k === 'warn' ? 'err' : 'out', args.map(function (x) { return show(x); }).join(' ') + '\n');
    };
  });

  /* ---------- a small stand-in for Express ---------- */
  function compile(path, whole) {
    var keys = [];
    var re = String(path).replace(/[.+*?^${}()|[\]\\]/g, '\\$&').replace(/:(\w+)/g, function (m, k) { keys.push(k); return '([^/]+)'; }).replace(/\/$/, '');
    return { re: new RegExp('^' + re + (whole ? '/?$' : '(?=/|$)')), keys: keys };
  }
  function Router() {
    function router(req, res, out) { handle(req, res, out); }
    router.stack = [];
    router.use = function (path) {
      var fns = [].slice.call(arguments), p = '/';
      if (typeof path === 'string') { p = path; fns.shift(); }
      [].concat.apply([], fns).forEach(function (f) { if (typeof f !== 'function') throw new TypeError('app.use() requires a middleware function'); router.stack.push({ m: compile(p === '/' ? '' : p, false), fn: f, mount: true }); });
      return router;
    };
    ['get', 'post', 'put', 'patch', 'delete', 'all'].forEach(function (verb) {
      router[verb] = function (path) {
        [].concat.apply([], [].slice.call(arguments, 1)).forEach(function (f) { if (typeof f !== 'function') throw new TypeError('Route.' + verb + '() requires a callback function'); router.stack.push({ verb: verb, m: compile(path, true), fn: f }); });
        return router;
      };
    });
    function handle(req, res, out) {
      var i = 0, base = req.baseUrl || '', saved = req.path;
      function next(err) {
        req.baseUrl = base; req.path = saved;
        if (i >= router.stack.length) return out(err);
        var l = router.stack[i++], hit = l.m.re.exec(req.path === '/' ? '/' : req.path) || (l.mount && l.m.re.source === '^(?=/|$)' ? [''] : null);
        if (!hit) return next(err);
        if (!l.mount && l.verb !== 'all' && l.verb !== req.method.toLowerCase() && !(l.verb === 'get' && req.method === 'HEAD')) return next(err);
        if (err ? l.fn.length !== 4 : l.fn.length === 4) return next(err);
        if (!l.mount) { req.params = {}; l.m.keys.forEach(function (k, n) { req.params[k] = decodeURIComponent(hit[n + 1]); }); }
        if (l.mount && l.fn.stack) { req.baseUrl = base + hit[0]; req.path = req.path.slice(hit[0].length) || '/'; }
        try {
          var r = err ? l.fn(err, req, res, next) : l.fn(req, res, next);
          if (r && r.catch) r.catch(next);
        } catch (e) { next(e); }
      }
      next();
    }
    router.handle = handle;
    return router;
  }
  function express() {
    var app = Router();
    app.set = function () { return app; };
    app.listen = function (port, cb) { setTimeout(function () { if (cb) cb(); }, 0); return { close: function (f) { if (f) f(); } }; };
    app.request = function (method, url, headers, body) {
      return new Promise(function (ok) {
        var u = new URL(url, 'http://localhost'), h = {}, q = {};
        Object.keys(headers).forEach(function (k) { h[k.toLowerCase()] = headers[k]; });
        u.searchParams.forEach(function (v, k) { q[k] = v; });
        var req = { method: method, url: url, originalUrl: url, path: u.pathname, query: q, params: {}, headers: h, ip: '127.0.0.1', raw: body, body: undefined, get: function (k) { return h[k.toLowerCase()]; } };
        var out = { status: 200, headers: {}, done: false };
        function end(text) { if (out.done) throw new Error('Cannot set headers after they are sent to the client'); out.done = true; var b = {}; if (/json/.test(out.headers['content-type'] || '')) b = text ? JSON.parse(text) : ''; ok({ status: out.status, statusCode: out.status, headers: out.headers, text: text, body: b }); }
        var res = {
          locals: {},
          status: function (n) { out.status = n; return res; },
          set: function (k, v) { out.headers[k.toLowerCase()] = String(v); return res; },
          get: function (k) { return out.headers[k.toLowerCase()]; },
          json: function (o) { if (!out.headers['content-type']) out.headers['content-type'] = 'application/json; charset=utf-8'; end(o === undefined ? '' : JSON.stringify(o)); return res; },
          send: function (o) { if (o !== null && typeof o === 'object') return res.json(o); if (!out.headers['content-type']) out.headers['content-type'] = 'text/html; charset=utf-8'; end(o === undefined ? '' : String(o)); return res; },
          sendStatus: function (n) { out.status = n; var t = { 200: 'OK', 201: 'Created', 204: '', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 429: 'Too Many Requests', 500: 'Internal Server Error' }[n]; end(t === undefined ? String(n) : t); return res; },
          end: function () { end(''); return res; },
          redirect: function (a, b) { out.status = b ? a : 302; out.headers.location = b || a; end(''); }
        };
        Object.defineProperty(res, 'statusCode', { get: function () { return out.status; }, set: function (n) { out.status = n; } });
        res.setHeader = res.set; res.header = res.set;
        app.handle(req, res, function (err) {
          if (out.done) return;
          out.headers['content-type'] = 'text/html; charset=utf-8';
          if (err) { out.status = err.status || 500; end(String(err.message || err)); }
          else { out.status = 404; end('Cannot ' + method + ' ' + u.pathname); }
        });
      });
    };
    return app;
  }
  express.Router = Router;
  express.json = function () {
    return function jsonParser(req, res, next) {
      if (req.raw === undefined || !/json/.test(req.headers['content-type'] || '')) return next();
      try { req.body = JSON.parse(req.raw); } catch (e) { e.status = 400; return next(e); }
      next();
    };
  };
  express.urlencoded = express.static = function () { return function (req, res, next) { next(); }; };
  function supertest(app) {
    var o = {};
    ['get', 'post', 'put', 'patch', 'delete'].forEach(function (verb) {
      o[verb] = function (url) {
        var headers = {}, body;
        var t = {
          set: function (k, v) { if (typeof k === 'object') Object.assign(headers, k); else headers[k] = v; return t; },
          send: function (b) { if (typeof b === 'object') { headers['Content-Type'] = headers['Content-Type'] || 'application/json'; body = JSON.stringify(b); } else body = b; return t; },
          query: function (q) { url += (url.indexOf('?') < 0 ? '?' : '&') + new URLSearchParams(q); return t; },
          expect: function (n) { t.want = n; return t; },
          then: function (a, b) { return app.request(verb.toUpperCase(), url, headers, body).then(function (r) { if (typeof t.want === 'number' && r.status !== t.want) throw new Error('expected ' + t.want + ', got ' + r.status); return r; }).then(a, b); }
        };
        return t;
      };
    });
    return o;
  }

  function assert(x, m) { if (!x) throw new Error(m || 'Assertion failed'); }
  assert.ok = assert;
  assert.equal = assert.strictEqual = function (a, b, m) { if (a !== b) throw new Error(m || 'Expected ' + show(b, 0, true) + ' but got ' + show(a, 0, true)); };
  assert.deepEqual = assert.deepStrictEqual = function (a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m || 'Expected ' + show(b, 0, true) + ' but got ' + show(a, 0, true)); };
  var MODULES = { express: function () { return express; }, supertest: function () { return supertest; }, graphql: function () { return LAB.graphql; }, assert: function () { return assert; }, crypto: function () { return { randomUUID: function () { return crypto.randomUUID(); } }; } };
  // small stand-ins for the most used parts of Node. Files live in the memory and are gone after the run
  function Emitter() { this._l = {}; }
  Emitter.prototype = { on: function (n, f) { (this._l[n] = this._l[n] || []).push(f); return this; }, off: function (n, f) { this._l[n] = (this._l[n] || []).filter(function (g) { return g !== f && g.f !== f; }); return this; }, once: function (n, f) { var me = this; function g() { me.off(n, g); f.apply(me, arguments); } g.f = f; return me.on(n, g); }, listenerCount: function (n) { return (this._l[n] || []).length; },
    emit: function (n) { var a = [].slice.call(arguments, 1), l = (this._l[n] || []).slice(), me = this; if (!l.length && n === 'error') throw a[0]; l.forEach(function (f) { f.apply(me, a); }); return !!l.length; } };
  Emitter.EventEmitter = Emitter;
  function clean(p) { var abs = p[0] === '/', out = []; p.split('/').forEach(function (x) { if (!x || x === '.') return; if (x === '..' && out.length && out[out.length - 1] !== '..') out.pop(); else if (x !== '..' || !abs) out.push(x); }); return (abs ? '/' : '') + out.join('/') || (abs ? '/' : '.'); }
  var path = { sep: '/', join: function () { return clean([].filter.call(arguments, Boolean).join('/')); }, resolve: function () { var r = ''; [].forEach.call(arguments, function (x) { r = x[0] === '/' ? x : r + '/' + x; }); return clean(r[0] === '/' && [].some.call(arguments, function (x) { return x[0] === '/'; }) ? r : '/app/' + r); }, normalize: clean, isAbsolute: function (p) { return p[0] === '/'; },
    extname: function (p) { var m = /[^/.][^/]*?(\.[^./]*)$/.exec(p); return m ? m[1] : ''; }, basename: function (p, e) { var b = p.replace(/\/+$/, '').split('/').pop(); return e && b.slice(-e.length) === e ? b.slice(0, -e.length) : b; }, dirname: function (p) { return p.indexOf('/') < 0 ? '.' : p.replace(/\/[^/]*$/, '') || '/'; } };
  path.posix = path;
  function files() {
    var F = {}, at = function (p) { return path.resolve(String(p)); }, no = function (p, op) { var e = new Error("ENOENT: no such file or directory, " + op + " '" + p + "'"); e.code = 'ENOENT'; return e; };
    var fs = { existsSync: function (p) { p = at(p); return p in F || Object.keys(F).some(function (k) { return k.indexOf(p + '/') === 0; }); }, readFileSync: function (p) { if (!(at(p) in F)) throw no(p, 'open'); return F[at(p)]; }, writeFileSync: function (p, t) { F[at(p)] = String(t); }, appendFileSync: function (p, t) { F[at(p)] = (F[at(p)] || '') + t; }, unlinkSync: function (p) { if (!(at(p) in F)) throw no(p, 'unlink'); delete F[at(p)]; }, mkdirSync: function () { /* folders come with their files */ },
      readdirSync: function (p) { var b = at(p).replace(/\/$/, '') + '/', o = {}; Object.keys(F).forEach(function (k) { if (k.indexOf(b) === 0) o[k.slice(b.length).split('/')[0]] = 1; }); return Object.keys(o).sort(); }, promises: {} };
    ['readFile', 'writeFile', 'appendFile', 'unlink', 'readdir', 'mkdir'].forEach(function (n) { fs.promises[n] = function () { var a = arguments; return Promise.resolve().then(function () { return fs[n + 'Sync'].apply(null, a); }); }; }); return fs;
  }
  var disk = null;
  MODULES.events = function () { return Emitter; }; MODULES.path = function () { return path; }; MODULES.fs = function () { return disk = disk || files(); }; MODULES['fs/promises'] = function () { return MODULES.fs().promises; };
  MODULES['timers/promises'] = function () { return { setTimeout: function (ms, v) { return new Promise(function (ok) { self.setTimeout(function () { ok(v); }, ms); }); } }; };
  MODULES.util = function () { return { promisify: function (f) { return function () { var a = [].slice.call(arguments); return new Promise(function (ok, no) { f.apply(null, a.concat(function (e, v) { if (e) no(e); else ok(v); })); }); }; }, inspect: function (v) { return show(v, 0, true); } }; };
  function require(name) {
    var n = String(name).replace(/^node:/, '');
    if (!MODULES[n]) throw new Error("The practice lab does not have '" + name + "'. It works in Node.js on your computer after: npm install " + name);
    return MODULES[n]();
  }
  function node(code, base) {
    if (/['"]graphql['"]/.test(code) && !LAB.graphql) importScripts(base + 'vendor/graphql.js');
    var open = 0, idle = null;
    // wait until timers are finished, like Node does
    var st = self.setTimeout, ct = self.clearTimeout, live = {};
    return new Promise(function (ok, bad) {
      function check() { ct(idle); idle = st(function () { if (!open) { self.setTimeout = st; self.clearTimeout = ct; ok(); } }, 25); }
      self.setTimeout = function (f, ms) { open++; var a = [].slice.call(arguments, 2); var id = st(function () { delete live[id]; open--; try { f.apply(null, a); } catch (e) { bad(e); } check(); }, ms); live[id] = 1; return id; };
      self.clearTimeout = function (id) { if (live[id]) { delete live[id]; open--; ct(id); check(); } };
      self.onunhandledrejection = function (e) { e.preventDefault(); bad(e.reason); };
      var mod = { exports: {} };
      var F = Object.getPrototypeOf(async function () {}).constructor;
      open++;
      new F('require', 'module', 'exports', 'process', '__dirname', '"use strict";\n' + code)(require, mod, mod.exports, { env: {}, argv: ['node', 'main.js'], on: function () {}, exit: function () {} }, '/app')
        .then(function () { open--; check(); }, bad);
    });
  }

  /* ---------- MongoDB shell ---------- */
  function oid(n) { return { __oid: '66f0a1b2c3d4e5f6a7b8c' + ('00' + n).slice(-3), toString: function () { return this.__oid; } }; }
  var SEED = {
    students: [
      { _id: 1, name: 'Asha', city: 'Chennai', marks: 82, skills: ['python', 'sql'] },
      { _id: 2, name: 'Ravi', city: 'Madurai', marks: 67, skills: ['java'] },
      { _id: 3, name: 'Meena', city: 'Chennai', marks: 91, skills: ['python', 'ai'] },
      { _id: 4, name: 'Karthik', city: 'Coimbatore', marks: 55, skills: [] },
      { _id: 5, name: 'Divya', city: 'Trichy', marks: 74, skills: ['sql', 'excel'] },
      { _id: 6, name: 'Suresh', city: 'Madurai', marks: 48, skills: ['java', 'sql'] }
    ]
  };
  function mongoDb() {
    var M = LAB.mingo, data = JSON.parse(JSON.stringify(SEED)), ids = 0;
    var clean = function (a) { return a.map(function (d) { return JSON.parse(JSON.stringify(d, function (k, v) { return v; }), function (k, v) { return v; }); }); };
    function coll(name) {
      function docs() { return data[name] || (data[name] = []); }
      function hits(q) { return new M.Query(q || {}).find(docs()).all(); }
      function add(d) { d = Object.assign({}, d); if (d._id === undefined) d = Object.assign({ _id: oid(++ids) }, d); if (docs().some(function (x) { return String(x._id) === String(d._id); })) throw new Error('E11000 duplicate key error collection: test.' + name + ' index: _id_ dup key: { _id: ' + show(d._id, 0, 'mongo') + ' }'); ((data.__ix || {})[name] || []).forEach(function (i) { if (i.unique && docs().some(function (x) { return i.f.every(function (f) { return JSON.stringify(x[f]) === JSON.stringify(d[f]); }); })) throw new Error('E11000 duplicate key error collection: test.' + name + ' index: ' + i.f.join('_1_') + '_1 dup key: { ' + i.f.map(function (f) { return f + ': ' + show(d[f], 0, 'mongo'); }).join(', ') + ' }'); }); docs().push(d); return d._id; }
      function update(q, u, o, many) {
        if (!Object.keys(u).length || Object.keys(u)[0][0] !== '$') throw new Error('MongoInvalidArgumentError: Update document requires atomic operators');
        var h = hits(q); if (!many) h = h.slice(0, 1);
        if (!h.length && o && o.upsert) {
          var base = {}; Object.keys(q).forEach(function (k) { if (k[0] !== '$' && (q[k] === null || typeof q[k] !== 'object')) base[k] = q[k]; });
          var id = add(base), nd = docs()[docs().length - 1]; M.update(nd, u);
          return { acknowledged: true, insertedId: id, matchedCount: 0, modifiedCount: 0, upsertedCount: 1 };
        }
        var changed = 0; h.forEach(function (d) { var before = JSON.stringify(d); M.update(d, u); if (JSON.stringify(d) !== before) changed++; });
        return { acknowledged: true, insertedId: null, matchedCount: h.length, modifiedCount: changed, upsertedCount: 0 };
      }
      return {
        find: function (q, p) { var c = new M.Query(q || {}).find(docs(), p); var w = { __cursor: true, sort: function (s) { c.sort(s); return w; }, limit: function (n) { c.limit(n); return w; }, skip: function (n) { c.skip(n); return w; }, projection: function (x) { return coll(name).find(q, x); }, toArray: function () { return c.all(); }, count: function () { return c.all().length; }, forEach: function (f) { c.all().forEach(f); }, map: function (f) { return c.all().map(f); }, pretty: function () { return w; },
          explain: function () { var fs = Object.keys(q || {}), ix = ((data.__ix || {})[name] || []).filter(function (i) { return fs.indexOf(i.f[0]) >= 0; })[0], got = c.all().length, part = {}; if (ix) ix.f.every(function (f) { if (fs.indexOf(f) < 0) return false; part[f] = q[f]; return true; }); var seen = ix ? hits(part).length : docs().length; return { winningPlan: ix ? { stage: 'FETCH', inputStage: { stage: 'IXSCAN', indexName: ix.f.join('_1_') + '_1' } } : { stage: 'COLLSCAN' }, executionStats: { nReturned: got, totalKeysExamined: ix ? seen : 0, totalDocsExamined: seen } }; } }; return w; },
        findOne: function (q, p) { var r = new M.Query(q || {}).find(docs(), p).all(); return r.length ? r[0] : null; },
        aggregate: function (p) { var r = new M.Aggregator(p, { collectionResolver: function (n) { return data[n] || []; } }).run(docs()); return { __cursor: true, toArray: function () { return r; }, forEach: function (f) { r.forEach(f); } }; },
        insertOne: function (d) { return { acknowledged: true, insertedId: add(d) }; },
        insertMany: function (a) { var o = {}; a.forEach(function (d, i) { o[i] = add(d); }); return { acknowledged: true, insertedIds: o }; },
        updateOne: function (q, u, o) { return update(q, u, o, false); },
        updateMany: function (q, u, o) { return update(q, u, o, true); },
        deleteOne: function (q) { var h = hits(q)[0]; if (h) data[name] = docs().filter(function (d) { return d !== h; }); return { acknowledged: true, deletedCount: h ? 1 : 0 }; },
        deleteMany: function (q) { var h = hits(q); data[name] = docs().filter(function (d) { return h.indexOf(d) < 0; }); return { acknowledged: true, deletedCount: h.length }; },
        countDocuments: function (q) { return hits(q).length; },
        distinct: function (f, q) { var s = []; hits(q).forEach(function (d) { [].concat(d[f]).forEach(function (v) { if (s.indexOf(v) < 0) s.push(v); }); }); return s.sort(); },
        createIndex: function (k, o) {
          var fs = Object.keys(k), list = data.__ix || (data.__ix = {});
          if (o && o.unique) { var seen = {}; docs().forEach(function (d) { var v = JSON.stringify(fs.map(function (f) { return d[f]; })); if (seen[v]) throw new Error('E11000 duplicate key error collection: test.' + name + ' index: ' + fs.join('_1_') + '_1 dup key: { ' + fs[0] + ': ' + JSON.stringify(d[fs[0]]) + ' }'); seen[v] = 1; }); }
          (list[name] = list[name] || []).push({ f: fs, unique: !!(o && o.unique) });
          return fs.map(function (f) { return f + '_' + k[f]; }).join('_');
        },
        getIndexes: function () { return [{ v: 2, key: { _id: 1 }, name: '_id_' }].concat(((data.__ix || {})[name] || []).map(function (i) { var key = {}; i.f.forEach(function (f) { key[f] = 1; }); return { v: 2, key: key, name: i.f.join('_1_') + '_1' }; })); },
        findOneAndUpdate: function (q, u, o) { var h = hits(q)[0], before = h && JSON.parse(JSON.stringify(h)); if (!h) return null; update({ _id: h._id }, u, null, false); return o && o.returnDocument === 'after' ? hits({ _id: h._id })[0] : before; },
        drop: function () { var had = !!data[name]; delete data[name]; return had; }
      };
    }
    return new Proxy({}, { get: function (t, k) { if (k === 'getCollectionNames') return function () { return Object.keys(data).filter(function (n) { return n !== '__ix'; }).sort(); }; if (typeof k !== 'string') return undefined; return coll(k); } });
  }
  // cut the code into statements at the top level, so the answer of each one can be shown like in the real shell
  function statements(code) {
    var out = [], cur = '', depth = 0, q = null;
    for (var i = 0; i < code.length; i++) {
      var ch = code[i];
      if (q) { cur += ch; if (ch === '\\') cur += code[++i] || ''; else if (ch === q) q = null; continue; }
      if (ch === '/' && code[i + 1] === '/') { while (i < code.length && code[i] !== '\n') i++; ch = '\n'; }
      if (ch === '"' || ch === "'" || ch === '`') { q = ch; cur += ch; continue; }
      if ('([{'.indexOf(ch) >= 0) depth++;
      if (')]}'.indexOf(ch) >= 0) depth--;
      if (depth <= 0 && (ch === ';' || (ch === '\n' && !/^\s*\./.test(code.slice(i + 1))))) { if (cur.trim()) out.push(cur.trim()); cur = ''; depth = 0; continue; }
      cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function mongo(code, base) {
    if (!LAB.mingo) importScripts(base + 'vendor/mingo.js');
    var db = mongoDb(), names = [], vals = [];
    statements(code).forEach(function (s) {
      if (/^(use|show)\s+\w+$/.test(s)) { send('out', /^use/.test(s) ? 'switched to db ' + s.slice(4) + '\n' : db.getCollectionNames().join('\n') + '\n'); return; }
      var m = /^(?:const|let|var)\s+(\w+)\s*=\s*([\s\S]+)$/.exec(s);
      var v = new Function('db', 'ObjectId', 'ISODate', 'print', names.join(',') || '__none', 'return (' + (m ? m[2] : s) + '\n)').apply(null, [db, function (x) { return { __oid: x, toString: function () { return x; } }; }, function (x) { return new Date(x); }, function () { console.log.apply(null, arguments); }].concat(vals));
      if (m) { names.push(m[1]); vals.push(v); return; }
      if (v === undefined) return;
      if (v && v.__cursor) v = v.toArray();
      send('out', show(v, 0, 'mongo') + '\n');
    });
  }

  /* ---------- Redis ---------- */
  function redis(code) {
    var store = {}, now = 0;
    var ARG = { GET: [1], SET: [2, 9], DEL: [1, 99], EXISTS: [1, 99], EXPIRE: [2], TTL: [1], PERSIST: [1], INCR: [1], DECR: [1], INCRBY: [2], DECRBY: [2], APPEND: [2], STRLEN: [1], MSET: [2, 99], MGET: [1, 99], SETNX: [2], SETEX: [3], GETDEL: [1], TYPE: [1], KEYS: [1], MULTI: [0], EXEC: [0], DISCARD: [0], SCAN: [1, 5], XADD: [4, 99], XLEN: [1], XRANGE: [3, 5], PING: [0, 1], ECHO: [1], FLUSHALL: [0], DBSIZE: [0], LPUSH: [2, 99], RPUSH: [2, 99], LPOP: [1], RPOP: [1], LRANGE: [3], LLEN: [1], LTRIM: [3], SADD: [2, 99], SREM: [2, 99], SMEMBERS: [1], SISMEMBER: [2], SCARD: [1], SINTER: [1, 99], SUNION: [1, 99], HSET: [3, 99], HGET: [2], HGETALL: [1], HDEL: [2, 99], HINCRBY: [3], HKEYS: [1], HEXISTS: [2], HLEN: [1], ZADD: [3, 99], ZRANGE: [3, 5], ZREVRANGE: [3, 4], ZSCORE: [2], ZINCRBY: [3], ZRANK: [2], ZREVRANK: [2], ZCARD: [1], ZREM: [2, 99], PUBLISH: [2] };
    var ERR = function (m) { var e = new Error(m); e.redis = 1; return e; }, INT = function (n) { return { int: n }; }, OK = { ok: 'OK' };
    var WRONG = 'WRONGTYPE Operation against a key holding the wrong kind of value';
    function live(k) { var e = store[k]; if (e && e.at !== undefined && e.at <= now) { delete store[k]; return undefined; } return e; }
    function need(k, t, make) { var e = live(k); if (e && e.t !== t) throw ERR(WRONG); if (!e && make) e = store[k] = { t: t, v: t === 'list' ? [] : t === 'string' ? '0' : {} }; return e; }
    function num(x, m) { if (!/^-?\d+$/.test(x)) throw ERR(m || 'ERR value is not an integer or out of range'); return parseInt(x, 10); }
    function range(a, s, e) { s = num(s); e = num(e); if (s < 0) s = Math.max(0, a.length + s); if (e < 0) e = a.length + e; return a.slice(s, e + 1); }
    function tidy(k) { var e = store[k]; if (e && e.t !== 'string' && !(Array.isArray(e.v) ? e.v.length : Object.keys(e.v).length)) delete store[k]; }
    function ranked(k, rev) { var e = need(k, 'zset'); if (!e) return []; var a = Object.keys(e.v).map(function (m) { return [m, e.v[m]]; }).sort(function (x, y) { return x[1] - y[1] || (x[0] < y[0] ? -1 : 1); }); return rev ? a.reverse() : a; }
    function add(k, n) { var e = need(k, 'string', true); var v = num(e.v) + n; e.v = String(v); return INT(v); }
    var queue = null, seq = 0;
    function run(a) {
      var c = a[0].toUpperCase(), k = a[1], e, n = 0, x = a.slice(1), spec = ARG[c];
      if (!spec) throw ERR("ERR unknown command '" + a[0] + "', with args beginning with: " + x.map(function (y) { return "'" + y + "' "; }).join(''));
      if (x.length < spec[0] || x.length > (spec[1] === undefined ? spec[0] : spec[1])) throw ERR("ERR wrong number of arguments for '" + c.toLowerCase() + "' command");
      if (queue && !/^(EXEC|DISCARD|MULTI)$/.test(c)) { queue.push(a); return { ok: 'QUEUED' }; }
      switch (c) {
        case 'MULTI': if (queue) throw ERR('ERR MULTI calls can not be nested'); queue = []; return OK;
        case 'DISCARD': if (!queue) throw ERR('ERR DISCARD without MULTI'); queue = null; return OK;
        case 'EXEC': { if (!queue) throw ERR('ERR EXEC without MULTI'); var todo = queue; queue = null; return todo.map(function (y) { try { return run(y); } catch (er) { if (!er.redis) throw er; return { ok: '(error) ' + er.message }; } }); }
        case 'SCAN': { var pat = x.map(function (y) { return y.toUpperCase(); }).indexOf('MATCH'); return ['0', run(['KEYS', pat > 0 ? x[pat + 1] : '*'])]; }
        case 'XADD': { if (x[1] !== '*') throw ERR('ERR this practice version only makes ids by itself: use *'); if (x.length % 2) throw ERR("ERR wrong number of arguments for 'xadd' command"); e = need(k, 'stream', true); if (!Array.isArray(e.v)) e.v = []; var sid = (1767225600000 + now * 1000) + '-' + seq++; e.v.push([sid, x.slice(2)]); return sid; }
        case 'XLEN': e = need(k, 'stream'); return INT(e ? e.v.length : 0);
        case 'XRANGE': { e = need(k, 'stream'); var ev = (e ? e.v : []).filter(function (y) { return (x[1] === '-' || y[0] >= x[1]) && (x[2] === '+' || y[0] <= x[2]); }); return x[3] ? ev.slice(0, num(x[4])) : ev; }
        case 'PING': return x.length ? k : { ok: 'PONG' };
        case 'ECHO': return k;
        case 'FLUSHALL': store = {}; return OK;
        case 'DBSIZE': return INT(Object.keys(store).filter(live).length);
        case 'SET': {
          var o = {}; for (var i = 2; i < x.length; i++) { var w = x[i].toUpperCase(); if (w === 'EX' || w === 'PX') { o[w] = num(x[++i] || ''); if (o[w] <= 0) throw ERR("ERR invalid expire time in 'set' command"); } else if (w === 'NX' || w === 'XX' || w === 'KEEPTTL') o[w] = 1; else throw ERR('ERR syntax error'); }
          if (o.NX && live(k) || o.XX && !live(k)) return null;
          store[k] = { t: 'string', v: x[1] }; if (o.EX) store[k].at = now + o.EX; if (o.PX) store[k].at = now + o.PX / 1000; return OK;
        }
        case 'SETNX': if (live(k)) return INT(0); store[k] = { t: 'string', v: x[1] }; return INT(1);
        case 'SETEX': store[k] = { t: 'string', v: x[2], at: now + num(x[1]) }; return OK;
        case 'GET': e = need(k, 'string'); return e ? e.v : null;
        case 'GETDEL': e = need(k, 'string'); delete store[k]; return e ? e.v : null;
        case 'MSET': if (x.length % 2) throw ERR("ERR wrong number of arguments for 'mset' command"); for (n = 0; n < x.length; n += 2) store[x[n]] = { t: 'string', v: x[n + 1] }; return OK;
        case 'MGET': return x.map(function (y) { e = live(y); return e && e.t === 'string' ? e.v : null; });
        case 'DEL': x.forEach(function (y) { if (live(y)) { n++; delete store[y]; } }); return INT(n);
        case 'EXISTS': x.forEach(function (y) { if (live(y)) n++; }); return INT(n);
        case 'EXPIRE': e = live(k); if (!e) return INT(0); e.at = now + num(x[1]); return INT(1);
        case 'PERSIST': e = live(k); if (!e || e.at === undefined) return INT(0); delete e.at; return INT(1);
        case 'TTL': e = live(k); return INT(!e ? -2 : e.at === undefined ? -1 : Math.ceil(e.at - now));
        case 'TYPE': e = live(k); return { ok: e ? e.t : 'none' };
        case 'KEYS': { var re = new RegExp('^' + k.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$'); return Object.keys(store).filter(function (y) { return live(y) && re.test(y); }).sort(); }
        case 'INCR': return add(k, 1); case 'DECR': return add(k, -1);
        case 'INCRBY': return add(k, num(x[1])); case 'DECRBY': return add(k, -num(x[1]));
        case 'APPEND': e = need(k, 'string') || (store[k] = { t: 'string', v: '' }); e.v += x[1]; return INT(e.v.length);
        case 'STRLEN': e = need(k, 'string'); return INT(e ? e.v.length : 0);
        case 'LPUSH': e = need(k, 'list', true); x.slice(1).forEach(function (y) { e.v.unshift(y); }); return INT(e.v.length);
        case 'RPUSH': e = need(k, 'list', true); x.slice(1).forEach(function (y) { e.v.push(y); }); return INT(e.v.length);
        case 'LPOP': case 'RPOP': e = need(k, 'list'); if (!e) return null; { var p = c === 'LPOP' ? e.v.shift() : e.v.pop(); tidy(k); return p; }
        case 'LLEN': e = need(k, 'list'); return INT(e ? e.v.length : 0);
        case 'LRANGE': e = need(k, 'list'); return e ? range(e.v, x[1], x[2]) : [];
        case 'LTRIM': e = need(k, 'list'); if (e) { e.v = range(e.v, x[1], x[2]); tidy(k); } return OK;
        case 'SADD': e = need(k, 'set', true); x.slice(1).forEach(function (y) { if (!Object.prototype.hasOwnProperty.call(e.v, y)) { e.v[y] = 1; n++; } }); return INT(n);
        case 'SREM': e = need(k, 'set'); if (e) { x.slice(1).forEach(function (y) { if (e.v[y]) { delete e.v[y]; n++; } }); tidy(k); } return INT(n);
        case 'SMEMBERS': e = need(k, 'set'); return e ? Object.keys(e.v).sort() : [];
        case 'SISMEMBER': e = need(k, 'set'); return INT(e && e.v[x[1]] ? 1 : 0);
        case 'SCARD': e = need(k, 'set'); return INT(e ? Object.keys(e.v).length : 0);
        case 'SINTER': case 'SUNION': { var sets = x.map(function (y) { var z = need(y, 'set'); return z ? Object.keys(z.v) : []; }); return (c === 'SINTER' ? sets.reduce(function (p, q) { return p.filter(function (y) { return q.indexOf(y) >= 0; }); }) : sets.reduce(function (p, q) { return p.concat(q.filter(function (y) { return p.indexOf(y) < 0; })); })).sort(); }
        case 'HSET': if (x.length % 2 === 0) throw ERR("ERR wrong number of arguments for 'hset' command"); e = need(k, 'hash', true); for (var j = 1; j < x.length; j += 2) { if (!(x[j] in e.v)) n++; e.v[x[j]] = x[j + 1]; } return INT(n);
        case 'HGET': e = need(k, 'hash'); return e && x[1] in e.v ? e.v[x[1]] : null;
        case 'HGETALL': e = need(k, 'hash'); return e ? [].concat.apply([], Object.keys(e.v).map(function (f) { return [f, e.v[f]]; })) : [];
        case 'HKEYS': e = need(k, 'hash'); return e ? Object.keys(e.v) : [];
        case 'HLEN': e = need(k, 'hash'); return INT(e ? Object.keys(e.v).length : 0);
        case 'HEXISTS': e = need(k, 'hash'); return INT(e && x[1] in e.v ? 1 : 0);
        case 'HDEL': e = need(k, 'hash'); if (e) { x.slice(1).forEach(function (f) { if (f in e.v) { delete e.v[f]; n++; } }); tidy(k); } return INT(n);
        case 'HINCRBY': e = need(k, 'hash', true); e.v[x[1]] = String(num(e.v[x[1]] || '0', 'ERR hash value is not an integer') + num(x[2])); return INT(+e.v[x[1]]);
        case 'ZADD': if (x.length % 2 === 0) throw ERR('ERR syntax error'); e = need(k, 'zset', true); for (var z = 1; z < x.length; z += 2) { if (isNaN(+x[z])) throw ERR('ERR value is not a valid float'); if (!(x[z + 1] in e.v)) n++; e.v[x[z + 1]] = +x[z]; } return INT(n);
        case 'ZINCRBY': e = need(k, 'zset', true); e.v[x[2]] = (e.v[x[2]] || 0) + +x[1]; return String(e.v[x[2]]);
        case 'ZSCORE': e = need(k, 'zset'); return e && x[1] in e.v ? String(e.v[x[1]]) : null;
        case 'ZCARD': return INT(ranked(k).length);
        case 'ZREM': e = need(k, 'zset'); if (e) { x.slice(1).forEach(function (m) { if (m in e.v) { delete e.v[m]; n++; } }); tidy(k); } return INT(n);
        case 'ZRANK': case 'ZREVRANK': { var ix = ranked(k, c === 'ZREVRANK').map(function (y) { return y[0]; }).indexOf(x[1]); return ix < 0 ? null : INT(ix); }
        case 'ZRANGE': case 'ZREVRANGE': { var opt = x.slice(3).map(function (y) { return y.toUpperCase(); }); if (opt.some(function (y) { return y !== 'WITHSCORES' && y !== 'REV'; })) throw ERR('ERR syntax error'); var r = range(ranked(k, c === 'ZREVRANGE' || opt.indexOf('REV') >= 0), x[1], x[2]); return opt.indexOf('WITHSCORES') >= 0 ? [].concat.apply([], r.map(function (y) { return [y[0], String(y[1])]; })) : r.map(function (y) { return y[0]; }); }
        case 'PUBLISH': return INT(0);
      }
    }
    function text(r) {
      if (r === null) return '(nil)';
      if (r.ok) return r.ok;
      if (r.int !== undefined) return '(integer) ' + r.int;
      if (Array.isArray(r)) { var w = String(r.length).length; return r.length ? r.map(function (y, i) { return (new Array(w - String(i + 1).length + 1).join(' ')) + (i + 1) + ') ' + text(y).split('\n').join('\n' + new Array(w + 3).join(' ')); }).join('\n') : '(empty array)'; }
      return '"' + r.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
    }
    code.split('\n').forEach(function (l) {
      var line = l.trim(); if (!line) return;
      if (line[0] === '#') { var w = /^#\s*wait\s+(\d+)/i.exec(line); if (w) { now += +w[1]; send('out', '(' + w[1] + ' seconds later)\n'); } return; }
      var a = [], re = /"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+)/g, m;
      while ((m = re.exec(line))) a.push(m[1] !== undefined ? m[1].replace(/\\(.)/g, '$1') : m[2] !== undefined ? m[2] : m[3]);
      send('out', '> ' + line + '\n');
      try { send('out', text(run(a)) + '\n'); } catch (e) { if (!e.redis) throw e; send('err', '(error) ' + e.message + '\n'); }
    });
  }

  self.onmessage = function (e) {
    var d = e.data, done = function () { send('done', ''); };
    Promise.resolve().then(function () { return { node: node, mongo: mongo, redis: redis }[d.mode](d.code, d.base); })
      .then(done, function (err) { send('err', (err && err.name && err.message !== undefined ? err.name + ': ' + err.message : String(err)) + '\n'); done(); });
  };
})();
