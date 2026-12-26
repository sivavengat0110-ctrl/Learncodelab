/* The LearnCodeLab loader: the two brackets of the logo as real 3D bodies. They fly around a small cube, close to a diamond, turn and open again.
   Drawn on a small canvas with own light, no library. Use: CNLoad.make('Loading the questions') gives an element. <p class="ldr" data-text="..."> in a page works too. */
(function () {
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, live = [], raf = 0, LOOP = 2800;
  var BLUE = [47, 91, 216], SKY = [96, 141, 255], GOLD = [255, 176, 46];
  // one arm of a bracket, cut so that two arms make "<" and four arms make a diamond with a window
  var w = .52, ARM = [[-1, 0], [0, -1], [0, -1 + w], [-1 + w, 0]];
  var CUBE = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function back(x) { x = Math.max(0, Math.min(1, x)); return 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); }
  function turn(p, ax, ay, az) { var x = p[0], y = p[1], z = p[2], c, s, t; c = Math.cos(az); s = Math.sin(az); t = x * c - y * s; y = x * s + y * c; x = t; c = Math.cos(ay); s = Math.sin(ay); t = x * c + z * s; z = -x * s + z * c; x = t; c = Math.cos(ax); s = Math.sin(ax); t = y * c - z * s; z = y * s + z * c; return [x, t, z]; }
  // a flat outline with a thickness: gives one body with its faces, moved and turned. The side where two arms meet stays open
  function body(shape, deep, move, col, out, open) {
    var f = shape.map(function (p) { return move([p[0], p[1], deep]); }), b = shape.map(function (p) { return move([p[0], p[1], -deep]); }), n = shape.length, l = [f, b.slice().reverse()];
    for (var i = 0; i < n; i++) { var j = (i + 1) % n; if (i !== open) l.push([f[j], f[i], b[i], b[j]]); }
    out.push({ c: col, f: l, z: f.concat(b).reduce(function (s, p) { return s + p[2]; }, 0) / n / 2 });
  }
  function normal(p) { var a = p[0], b = p[1], c = p[2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]) || 1; return [n[0] / l, n[1] / l, n[2] / l]; }
  function draw(cv, t) {
    var W = cv.width, g = cv.getContext('2d'), k = W * .235, bodies = []; g.clearRect(0, 0, W, W);
    // 0-.34 close, .3-.72 turn as one diamond, .7-1 open again
    var shut = back(t / .34) * (1 - back((t - .7) / .3)), spin = ease((t - .12) / .76) * Math.PI, gap = .5 * (1 - shut), roll = Math.sin(t * Math.PI * 2) * .1, tilt = -.38 + Math.sin(t * Math.PI * 2 + 1) * .1, up = -Math.sin(ease((t - .1) / .8) * Math.PI) * .16;
    [-1, 1].forEach(function (side) { [-1, 1].forEach(function (high) {
      var flat = ARM.map(function (p) { return [p[0] * -side, p[1] * -high]; }), flip = side * high < 0; if (flip) flat.reverse();
      body(flat, .27, function (p) { p = turn(p, 0, side * (1 - shut) * .5, 0); p = [p[0] + side * gap, p[1], p[2]]; p = turn(p, tilt, spin + .42, roll); return [p[0], p[1] + up, p[2]]; }, side < 0 ? BLUE : SKY, bodies, 3);
    }); });
    var size = .19 + .06 * shut; body(CUBE.map(function (p) { return [p[0] * size, p[1] * size]; }), size, function (p) { p = turn(p, t * Math.PI * 2, t * Math.PI * 2 + .6, 0); return [p[0], p[1] + up, p[2]]; }, GOLD, bodies);
    var sh = g.createRadialGradient(W / 2, W * .88, 0, W / 2, W * .88, W * .3); sh.addColorStop(0, 'rgba(15,23,46,.2)'); sh.addColorStop(1, 'rgba(15,23,46,0)'); g.save(); g.translate(0, W * .88 * .86); g.scale(1, .14); g.fillStyle = sh; g.fillRect(0, 0, W, W * 2); g.restore();
    function flat(p) { var q = 5.2 / (5.2 - p[2]); return [W / 2 + p[0] * k * q, W * .46 + p[1] * k * q]; }
    bodies.sort(function (a, b) { return a.z - b.z; }).forEach(function (o) { o.f.forEach(function (f) {
      var s = f.map(flat), area = 0, n = normal(f); s.forEach(function (p, i) { var q = s[(i + 1) % s.length]; area += p[0] * q[1] - q[0] * p[1]; }); if (area <= 0) return;   // this side looks away
      var light = Math.max(0, n[0] * -.35 + n[1] * -.62 + n[2] * .7), l = .52 + .6 * light, hot = Math.pow(light, 14) * 60, c = 'rgb(' + o.c.map(function (x) { return Math.min(255, Math.round(x * l + hot)); }).join(',') + ')';
      g.beginPath(); s.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = g.strokeStyle = c; g.lineJoin = 'round'; g.lineWidth = W * .009; g.fill(); g.stroke();
    }); });
  }
  function frame(now) { live = live.filter(function (cv) { return cv.isConnected; }); live.forEach(function (cv) { if (cv.offsetParent !== null || cv.closest('.ldr-page')) draw(cv, (now % LOOP) / LOOP); }); raf = live.length ? requestAnimationFrame(frame) : 0; }
  function fill(box, text) {
    if (box.querySelector('canvas')) return box; box.classList.add('ldr'); box.setAttribute('role', 'status'); text = text == null ? box.getAttribute('data-text') || 'Loading' : text; box.textContent = '';
    var cv = document.createElement('canvas'), n = box.classList.contains('small') ? 44 : 112, d = Math.min(3, window.devicePixelRatio || 1), s = document.createElement('span'); cv.width = cv.height = Math.round(n * d); cv.style.width = cv.style.height = n + 'px'; cv.setAttribute('aria-hidden', 'true'); s.textContent = text; box.appendChild(cv); box.appendChild(s);
    draw(cv, .02); if (!calm) { live.push(cv); if (!raf) raf = requestAnimationFrame(frame); } return box;
  }
  function make(text, small) { var b = document.createElement('div'); if (small) b.className = 'small'; return fill(b, text || 'Loading'); }
  function all() { [].forEach.call(document.querySelectorAll('.ldr[data-text]'), function (b) { fill(b); }); }
  // a slow connection: after half a second without the next page the loader covers this one
  var wait = 0, page = null; function off() { clearTimeout(wait); if (page) { page.remove(); page = null; } }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download') || a.origin !== location.origin || !/^https?:$/.test(a.protocol) || (a.pathname === location.pathname && a.search === location.search)) return;
    off(); wait = setTimeout(function () { page = make('One moment'); page.classList.add('ldr-page'); document.body.appendChild(page); wait = setTimeout(off, 12000); }, 500);
  });
  window.addEventListener('pageshow', off); window.addEventListener('pagehide', off);
  window.CNLoad = { make: make, fill: fill, draw: draw }; all(); document.addEventListener('DOMContentLoaded', all);
})();
