/* The 3D map of the levels on a course page. Real-time WebGL with three.js (MIT licence).
   This is the source. The site loads the packed file assets/map3d.js. How to pack it again: see README, "The 3D level map".
   The buttons and texts of the map stay normal HTML above the picture: levels.js gives us their places, we put the blocks exactly below them. */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const E = 52 * Math.PI / 180, SIN = Math.sin(E), COS = Math.cos(E), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let still = calm;
const mat = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .62, metalness: 0, ...o });
const mix = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k);
function paint(g, c) { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new T.Color(c); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); return g; }
function rng(s) { return () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296; }

function start(host) {
  const canvas = document.createElement('canvas'); canvas.className = 'lm-3d'; canvas.setAttribute('aria-hidden', 'true');
  const R = new T.WebGLRenderer({ canvas, antialias: !still || calm, alpha: false, powerPreference: 'low-power' }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 6000); cam.position.set(0, SIN * 2400, COS * 2400); cam.lookAt(0, 0, 0); scene.background = new T.Color('#c6e6b4');
  scene.add(new T.HemisphereLight('#ffffff', '#a9d79a', 1.9)); const sun = new T.DirectionalLight('#fff3dc', 2.3); sun.position.set(-500, 900, 420); sun.castShadow = true; sun.shadow.mapSize.setScalar(still && !calm ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = 1.2; sun.shadow.radius = 5; scene.add(sun, sun.target);
  let world = null, data = null, W = 0, H = 0, S = 1, curve = [], stops = [], total = 0, bus = null, live = [], pos = null, goal = 0, wheels = [], seen = true, raf = 0, last = 0, sig = '', tries = 0, slow = 0, vmax = 210, grown = false;

  const free = () => { if (!world) return; world.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); }); scene.remove(world); world = null; };
  const mesh = (g, m, x = 0, y = 0, z = 0, sh = 3) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !!(sh & 1); o.receiveShadow = !!(sh & 2); return o; };
  function block(w, h, r) { const s = new T.Shape(), a = w / 2; s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a); s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 5, bevelSize: 5, bevelSegments: 5, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, 5, 0); return g; }
  function face(text, color) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + (text.length > 1 ? 150 : 176) + 'px "Plus Jakarta Sans", system-ui, sans-serif'; x.fillText(text, 128, 138); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
  function star(r) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .5 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const g = new T.ExtrudeGeometry(s, { depth: r * .3, bevelEnabled: true, bevelThickness: r * .16, bevelSize: r * .16, bevelSegments: 3 }); g.translate(0, 0, -r * .15); return g; }
  /* the road: the same soft curves as in the flat map, lying on the ground */
  function path(p, cols, far) { const out = []; stops = [0]; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], down = Math.floor((i + 1) / cols) !== Math.floor(i / cols), o = Math.floor(i / cols) % 2 ? -1 : 1, c1 = down ? [a[0] + o * far, a[1] + 6] : [(a[0] + b[0]) / 2, a[1]], c2 = down ? [b[0] + o * far, b[1] - 6] : [(a[0] + b[0]) / 2, b[1]]; const q = new T.CubicBezierCurve3(at(a), at(c1), at(c2), at(b)), pts = q.getSpacedPoints(60); pts.forEach((v, k) => { if (k || !i) out.push(v); }); stops.push(out.length - 1); } return out; }
  const h0 = () => 30 * S, at = (s, y = 0) => new T.Vector3(s[0] - W / 2, y, (s[1] - H / 2 + (h0() + 10) * COS) / SIN);
  function ribbon(pts, w, y, m) { const v = [], idx = []; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = new T.Vector3().subVectors(b, a).normalize(), n = new T.Vector3(-d.z, 0, d.x).multiplyScalar(w / 2); v.push(p.x + n.x, y, p.z + n.z, p.x - n.x, y, p.z - n.z); if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals(); return mesh(g, m, 0, 0, 0, 2); }

  function makeBus() {
    const g = new T.Group(), y = mat('#ffc02e', { roughness: .38 }), dark = mat('#27324f'), glass = mat('#9fd4f5', { roughness: .12, metalness: .1 }), white = mat('#fff7e2', { roughness: .4 }), add = (w, h, d, r, m, x, yy, z) => { const o = mesh(new RoundedBoxGeometry(w, h, d, 4, r), m, x, yy, z); g.add(o); return o; };
    add(62, 20, 30, 7, y, 0, 17, 0); add(50, 17, 28, 6, y, -5, 31, 0); add(46, 4, 25, 2, white, -5, 40, 0); add(63, 3, 30.8, 1.4, dark, 0, 17, 0);
    [-22, -9, 4].forEach((x) => { add(10, 9, 29, 2, glass, x, 31, 0); }); add(4, 10, 22, 1.8, glass, 19, 31, 0); add(5, 5, 24, 2, dark, 31, 9.500, 0); add(5, 5, 24, 2, dark, -31, 9.500, 0);
    [-9, 9].forEach((z) => add(3, 6, 6, 1.4, mat('#fffbe0', { emissive: '#ffe9a0', emissiveIntensity: .7 }), 30.500, 19, z)); wheels = [];
    [[-18, 14], [18, 14], [-18, -14], [18, -14]].forEach(([x, z]) => { const w = new T.Group(), c = mesh(new T.CylinderGeometry(8, 8, 6, 24), dark), k = mesh(new T.CylinderGeometry(3.600, 3.600, 6.600, 6), white); c.rotation.x = k.rotation.x = Math.PI / 2; w.add(c, k); w.position.set(x, 8, z); g.add(w); wheels.push(w); });
    g.scale.setScalar(S * .82); return g;
  }
  function trophy(gold) { const m = mat(gold ? '#ffc53d' : '#e3e8f3', { roughness: gold ? .22 : .5, metalness: gold ? .35 : .05 }), g = new T.Group(), p = [[0, 0], [11, 0], [11, 3], [5, 5], [3, 9], [3, 14], [8, 17], [13, 23], [15, 31], [15.500, 37], [13.500, 37], [12, 30], [0, 24]].map(([x, y]) => new T.Vector2(x, y)); g.add(mesh(new T.LatheGeometry(p, 36), m)); [-1, 1].forEach((s) => { const t = mesh(new T.TorusGeometry(6.500, 1.700, 12, 24), m, s * 16, 28, 0); g.add(t); }); return g; }
  function lock() { const g = new T.Group(), s = mesh(new T.TorusGeometry(5, 1.700, 10, 20, Math.PI), mat('#66718f', { metalness: .3, roughness: .35 }), 0, 13, 0); g.add(mesh(new RoundedBoxGeometry(17, 14, 9, 4, 3), mat('#ffc53d', { roughness: .35 }), 0, 7, 0), s, mesh(new T.CylinderGeometry(2, 2, 1, 16).rotateX(Math.PI / 2), mat('#7a5410'), 0, 7.500, 4.600, 0)); return g; }

  /* trees, bushes, stones and flowers: where nothing else is. All in one piece, so a phone draws them quickly */
  function nature(labels, tops) {
    const r = rng(7 + stops.length * 31), parts = [], used = [], pts = curve.filter((_, i) => i % 4 === 0), clear = (x, sy, pad) => labels.every((l) => x < l[0] - pad || x > l[2] + pad || sy < l[1] - pad || sy > l[3] + pad), ground = (sx, sy) => new T.Vector3(sx - W / 2, 0, (sy - H / 2) / SIN);
    const ok = (sx, sy, size) => { const g = ground(sx, sy); return clear(sx, sy, size * .9) && clear(sx, sy - size * .9, size * .55) && tops.every((t) => Math.hypot(t[0] - sx, (t[1] - sy + 10) * 1.200) > 58 * S + size * 1.300) && pts.every((p) => Math.hypot(p.x - g.x, p.z - g.z) > 20 * S + size * .95) && used.every((u) => Math.hypot(u[0] - g.x, u[1] - g.z) > (u[2] + size) * .8); };
    const push = (g, c, p) => { g.translate(p.x, p.y, p.z); parts.push(paint(g, c)); }, greens = ['#4fae5c', '#63bd63', '#3f9d57', '#7cc96a'];
    const tree = (p, k) => { const c = greens[r() * 4 | 0]; push(new T.CylinderGeometry(2.200 * k, 3 * k, 14 * k, 10), '#9a6b46', new T.Vector3(p.x, 7 * k, p.z)); if (r() < .5) [[0, 24, 0, 12.500], [-7, 18, 3, 8], [7, 19, 2, 8.500]].forEach(([x, y, z, q], i) => push(new T.SphereGeometry(q * k, 20, 14), mix(c, '#d8f59a', i ? .06 : .16), new T.Vector3(p.x + x * k, y * k, p.z + z * k))); else [[15, 13, 18], [24, 10.500, 16], [32, 7.500, 13]].forEach(([y, q, h], i) => push(new T.ConeGeometry(q * k, h * k, 20), mix(c, '#d8f59a', i * .1), new T.Vector3(p.x, y * k, p.z))); };
    let made = 0; const want = Math.min(60, W * H / 9000); for (let i = 0; i < 2600 && made < want; i++) { const k = (.75 + r() * .75) * S, sx = r() * W, sy = 26 + r() * (H - 26); if (!ok(sx, sy, 15 * k)) continue; const g = ground(sx, sy); used.push([g.x, g.z, 15 * k]); tree(g, k); made++; }
    for (let i = 0; i < 260; i++) { const sx = r() * W, sy = r() * H; if (!ok(sx, sy, 7)) continue; const g = ground(sx, sy), t = r(); used.push([g.x, g.z, 5]); if (t < .34) { const s = new T.SphereGeometry(6 + r() * 4, 14, 10); s.scale(1.300, .75, 1); push(s, greens[r() * 4 | 0], new T.Vector3(g.x, 3, g.z)); } else if (t < .5) { const s = new T.IcosahedronGeometry(5 + r() * 4, 1); s.scale(1.300, .8, 1); push(s, '#c9cfdb', new T.Vector3(g.x, 2, g.z)); } else { const c = ['#ff8fa3', '#ffd34d', '#ffffff', '#b79bff'][r() * 4 | 0]; for (let j = 0; j < 4; j++) { const x = g.x + (r() - .5) * 16, z = g.z + (r() - .5) * 14; push(new T.SphereGeometry(2, 8, 6), c, new T.Vector3(x, 4, z)); push(new T.CylinderGeometry(.5, .5, 4, 5), '#4fae5c', new T.Vector3(x, 2, z)); } } }
    // the first time the trees grow out of the grass, so the flat picture seems to come alive
    if (parts.length) { const w = mesh(mergeGeometries(parts), mat('#ffffff', { vertexColors: true, roughness: .8 })); world.add(w); if (!still && !grown) { let u = 0; w.scale.y = .01; live.push((q, dt) => { if (u < 1) { u = Math.min(1, u + dt / .9); w.scale.y = Math.max(.01, 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2)); } }); } grown = true; }
  }
  function build() {
    free(); world = new T.Group(); scene.add(world); live = []; const d = data; S = W < 560 ? .8 : 1; curve = path(d.points, d.cols, d.far); total = curve.length - 1;
    world.add(mesh(new T.PlaneGeometry(W * 2, H * 3).rotateX(-Math.PI / 2), mat('#b4dba0', { roughness: 1 }), 0, 0, 0, 2)); const r = rng(11), blob = mat('#bfe2aa', { roughness: 1 }); for (let i = 0; i < 9; i++) { const c = mesh(new T.CircleGeometry(70 + r() * 110, 40).rotateX(-Math.PI / 2), blob, (r() - .5) * W, .3, (r() - .5) * H / SIN, 2); c.scale.z = .7; world.add(c); }
    const rw = 34 * S; world.add(ribbon(curve, rw + 9, .9, mat('#fff6df', { roughness: 1 })), ribbon(curve, rw, 1.600, mat('#d9c8a3', { roughness: .95 }))); const cut = curve.slice(0, stops[Math.min(d.here, stops.length) - 1] + 1); if (cut.length > 1) world.add(ribbon(cut, rw, 2.200, mat('#8ed6a4', { roughness: .9 })));
    const dash = new T.InstancedMesh(new RoundedBoxGeometry(9 * S, 1, 3 * S, 2, .5), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: .25 }), Math.ceil(total / 5)), o = new T.Object3D(); let k = 0; for (let i = 2; i < total - 1; i += 5) { o.position.copy(curve[i]); o.position.y = 2.700; o.rotation.y = -Math.atan2(curve[i + 1].z - curve[i].z, curve[i + 1].x - curve[i].x); o.updateMatrix(); dash.setMatrixAt(k++, o.matrix); } dash.count = k; dash.receiveShadow = true; world.add(dash);
    d.points.forEach((p, i) => {
      const end = i === d.points.length - 1, st = d.states[i], g = new T.Group(), v = at(p), base = d.colors[i], c = end ? (st === 'done' ? '#ffd35c' : '#ffffff') : st === 'locked' ? mix(base, '#e6ecf8', .5) : base; g.position.copy(v); g.userData.y = 0; const m = mat(c, { roughness: .42 }), w = 66 * S; const foot = mesh(block(w + 10 * S, 3, 21 * S), mat(mix(c, '#ffffff', .55)), 0, -4, 0); g.add(foot);
      const b = new T.Group(); b.add(mesh(block(w, h0() - 2, 18 * S), m)); g.add(b); const top = h0() + 8.200;
      if (end) { const t = trophy(st === 'done'); t.scale.setScalar(S * 1.150); t.position.y = top; b.add(t); if (st === 'done') live.push((s) => { t.rotation.y = s; }); }
      else { const n = mesh(new T.PlaneGeometry(56 * S, 66 * S).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: face(String(i + 1), st === 'locked' ? '#4a5470' : '#ffffff'), transparent: true, depthWrite: false }), 0, top + .4, 0, 0); b.add(n);
        if (st === 'locked') { const l = lock(); l.scale.setScalar(S * 1.250); l.position.set(27 * S, top - 1, -22 * S); b.add(l); }
        if (st === 'done') { const s = mesh(star(10 * S), mat('#ffc53d', { roughness: .25, metalness: .3 }), 23 * S, top + 15 * S, -20 * S); b.add(s); live.push((q) => { s.rotation.y = Math.sin(q * 1.300 + i) * .7; s.position.y = top + (15 + Math.sin(q * 2 + i) * 2) * S; }); } }
      if (i + 1 === d.here && !(end && st !== 'done')) { const ring = mesh(new T.RingGeometry(47 * S, 52 * S, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false }), 0, 3.200, 0, 0); g.add(ring); if (!still) live.push((q) => { const u = q * .6 % 1; ring.scale.setScalar(1 + u * .5); ring.material.opacity = .95 * (1 - u); }); }
      live.push((q, dt) => { const want = d.hover === i ? 9 : d.chosen === i + 1 ? 5 : 0; b.position.y += (want - b.position.y) * Math.min(1, dt * 12); }); world.add(g);
    });
    nature(d.labels, d.points);
    const rows = [...new Set(d.points.map((p) => Math.round(p[1] / 40) * 40))].sort((a, b) => a - b), gaps = [30].concat(rows.slice(1).map((y) => y - 62 * S)); if (!still) for (let i = 0; i < Math.min(3, gaps.length); i++) { const c = new T.Group(), m = mat('#ffffff', { roughness: 1 }); [[0, 0, 0, 20], [-20, -4, 2, 14], [20, -3, 3, 15], [6, 6, -4, 15]].forEach(([x, y, z, q]) => c.add(mesh(new T.SphereGeometry(q, 20, 14), m, x, y, z, 1))); const k2 = (.55 + i * .12) * S, z = (gaps[i % gaps.length] - H / 2 + 150 * COS) / SIN, sp = 9 + i * 4, x0 = i * W / 2.500; c.scale.setScalar(k2); c.position.set(0, 150, z); world.add(c); live.push((q) => { c.position.x = (x0 + q * sp) % (W + 160) - W / 2 - 80; }); }
    bus = makeBus(); world.add(bus); if (pos == null) pos = still ? null : 0; setGoal(); if (pos == null || pos > total) pos = goal; place(0);
    sun.shadow.camera.left = -W * .62; sun.shadow.camera.right = W * .62; const q = Math.max(W * .4, H * .85); sun.shadow.camera.top = q; sun.shadow.camera.bottom = -q; sun.shadow.camera.near = 100; sun.shadow.camera.far = 2600; sun.shadow.camera.updateProjectionMatrix();
  }
  const len = (i) => { const a = Math.max(0, Math.min(total - 1, Math.floor(i))); return curve[a].distanceTo(curve[a + 1]) || 1; };
  function setGoal() { const lv = Math.min(data.chosen && data.chosen < data.here ? data.chosen : data.here, stops.length), i = stops[lv - 1]; let s = i, far = 0; const dir = lv === 1 ? 1 : -1; while (far < 76 * S && s > 0 - (dir > 0) && s < total) { far += len(dir < 0 ? s - 1 : s); s += dir; } goal = s; if (pos != null) vmax = Math.max(210, Math.abs(goal - pos) * 2.900 / 3.500); }
  function place(dt) {
    const i = Math.max(0, Math.min(total - 1, Math.floor(pos))), a = curve[i], b = curve[i + 1], u = pos - i, p = new T.Vector3().lerpVectors(a, b, u); let y = 2.600; stops.forEach((s) => { const d = curve[s].distanceTo(p); y = Math.max(y, 2 + (h0() + 7) * T.MathUtils.smoothstep(72 * S - d, 0, 32 * S)); }); p.y = y; const back = bus.position.y; bus.position.copy(p);
    const ahead = curve[Math.min(total, i + 3)], prev = curve[Math.max(0, i - 2)]; bus.rotation.y = -Math.atan2(ahead.z - prev.z, ahead.x - prev.x); bus.rotation.z = dt ? T.MathUtils.clamp((y - back) * .09, -.35, .35) * (goal >= pos ? 1 : -1) : 0;
  }
  function frame(now) {
    raf = 0; const real = Math.max(0, now - last || 0), dt = Math.min(.1, real / 1000), t = now / 1000; last = now; if (tries < 7 && ++tries > 2) { slow += real; if (tries === 7 && slow / 5 > 80) { still = true; kick(); return; } }   // a very weak device gets a picture that stands still
    live.forEach((f) => f(t, dt));
    if (Math.abs(goal - pos) > .02) { const left = goal - pos, step = Math.sign(left) * Math.min(Math.abs(left), Math.min(vmax, 40 + Math.abs(left) * 9) * S * dt / len(pos)); pos += step; place(dt || .016); wheels.forEach((w) => { w.rotation.z -= step * len(pos) / 7; }); } else if (bus) { bus.rotation.z = 0; bus.scale.y = S * .82 * (1 + Math.sin(t * 9) * .008); }
    R.render(scene, cam); if (!still) run();
  }
  function run() { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(frame); }
  function kick() { last = performance.now(); if (still) { live.forEach((f) => f(1, 1)); if (bus) { pos = goal; place(0); } R.render(scene, cam); } else run(); }
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) kick(); }).observe(host); document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); host.classList.remove('d3'); });
  host.prepend(canvas);
  return {
    set(d) { const s = JSON.stringify([d.w, d.h, d.points, d.states, d.here, d.labels]); d.hover = data ? data.hover : -1; data = d; if (s !== sig) { sig = s; W = d.w; H = d.h; R.setPixelRatio(still && !calm ? 1 : Math.min(2, devicePixelRatio || 1)); R.setSize(W, H, false); cam.left = -W / 2; cam.right = W / 2; cam.top = H / 2; cam.bottom = -H / 2; cam.updateProjectionMatrix(); build(); } else setGoal(); kick(); },
    hover(i) { if (data) { data.hover = i; kick(); } }
  };
}
window.CNMap3D = function (host, weak) { if (weak) still = true; try { return start(host); } catch (e) { return null; } };
