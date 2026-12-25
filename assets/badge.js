/* The course badge: drawn on a canvas, so the picture on the page, the download and the preview for LinkedIn are the same. */
(function () {
  var F = '"Plus Jakarta Sans", system-ui, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Tamil", "Noto Sans Devanagari", sans-serif', TAU = Math.PI * 2;
  function font(w, px) { return w + ' ' + px + 'px ' + F; }
  function fit(c, text, w, max, min, weight) { var p = max; do { c.font = font(weight, p); if (c.measureText(text).width <= w) return p; p -= 2; } while (p > min); return p; }
  function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function cut(c, t, w) { if (c.measureText(t).width <= w) return t; while (t.length > 1 && c.measureText(t + '\u2026').width > w) t = t.slice(0, -1); return t + '\u2026'; }

  // b: { course, mark, levels, lessons, topics, name, date, no }  Without a name it is the general picture of the course.
  function draw(cv, b, scale) {
    var W = 1200, H = 630, s = scale || 1, c = cv.getContext('2d'); cv.width = W * s; cv.height = H * s; c.setTransform(s, 0, 0, s, 0, 0); c.textBaseline = 'alphabetic';
    var g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0d1530'); g.addColorStop(.55, '#132044'); g.addColorStop(1, '#0d1530'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // fine engraved lines behind the seal, as on a banknote
    var X = 292, Y = 306; c.save(); c.lineWidth = 1;
    for (var k = 0; k < 15; k++) { c.beginPath(); for (var a = 0; a <= 360; a++) { var t = a * TAU / 360, r = 214 + k * 15 + (9 + k) * Math.sin(12 * t + k * .42); c[a ? 'lineTo' : 'moveTo'](X + r * Math.cos(t), Y + r * Math.sin(t)); } c.closePath(); c.strokeStyle = 'rgba(140,170,245,' + (.17 - k * .0095).toFixed(3) + ')'; c.stroke(); }
    c.restore();
    rr(c, 24, 24, W - 48, H - 48, 20); c.strokeStyle = 'rgba(160,184,245,.32)'; c.lineWidth = 1.5; c.stroke();

    // one mark for every level around the seal
    var n = Math.max(1, b.levels), gap = n > 1 ? .07 : 0; c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = '#6f98fb';
    for (var i = 0; i < n; i++) { c.beginPath(); c.arc(X, Y, 194, -TAU / 4 + i * TAU / n + gap, -TAU / 4 + (i + 1) * TAU / n - gap); c.stroke(); }
    // the seal
    c.save(); c.shadowColor = 'rgba(3,8,24,.55)'; c.shadowBlur = 34; c.shadowOffsetY = 14 * s; c.beginPath();
    for (var q = 0; q <= 720; q++) { var u = q * TAU / 720, z = 168 + 5 * Math.cos(36 * u); c[q ? 'lineTo' : 'moveTo'](X + z * Math.cos(u), Y + z * Math.sin(u)); }
    c.closePath(); g = c.createLinearGradient(X - 150, Y - 160, X + 140, Y + 170); g.addColorStop(0, '#7ea4ff'); g.addColorStop(.45, '#3f6cea'); g.addColorStop(1, '#2344a8'); c.fillStyle = g; c.fill(); c.restore();
    c.beginPath(); c.arc(X, Y, 150, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = 1.5; c.stroke();
    c.beginPath(); c.arc(X, Y, 112, 0, TAU); g = c.createLinearGradient(X, Y - 112, X, Y + 112); g.addColorStop(0, '#16244e'); g.addColorStop(1, '#0c142d'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.stroke();
    ring(c, 'LEARNCODELAB', X, Y, 131, -TAU / 4, 1); ring(c, 'COURSE COMPLETE', X, Y, 131, TAU / 4, -1);
    [0, Math.PI].forEach(function (p) { c.save(); c.translate(X + 131 * Math.cos(p), Y + 131 * Math.sin(p)); c.beginPath(); for (var j = 0; j < 10; j++) { var ra = j % 2 ? 3 : 7.5, an = -TAU / 4 + j * TAU / 10; c[j ? 'lineTo' : 'moveTo'](ra * Math.cos(an), ra * Math.sin(an)); } c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); });
    c.textAlign = 'center'; c.fillStyle = '#fff'; var mp = fit(c, b.mark, 158, 84, 30, 800); c.font = font(800, mp); c.fillText(b.mark, X, Y + mp * .36);
    // logo
    c.save(); c.translate(X - 104, 534); rr(c, 0, 0, 34, 34, 9); c.fillStyle = '#3f6cea'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3.200; c.lineJoin = 'round'; c.beginPath(); c.moveTo(13.300, 11.200); c.lineTo(7.500, 17); c.lineTo(13.300, 22.800); c.moveTo(20.700, 11.200); c.lineTo(26.500, 17); c.lineTo(20.700, 22.800); c.stroke(); c.restore();
    c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = font(700, 25); c.fillText('LearnCodeLab', X - 58, 560);

    var L = 590, R = 1130, w = R - L, own = !!b.name;
    c.fillStyle = '#9db8f5'; c.font = font(600, 29); c.fillText(own ? 'Congratulations' : 'Course badge', L, 122);
    c.fillStyle = '#fff'; var big = own ? b.name : b.course, bp = fit(c, big, w, 66, 34, 750); c.font = font(750, bp); c.fillText(cut(c, big, w), L, 192);
    c.fillStyle = '#c6d3f3'; c.font = font(450, 25);
    if (own) { c.fillText('finished every level of the course', L, 240); c.fillStyle = '#fff'; var cp = fit(c, b.course, w, 42, 26, 700); c.font = font(700, cp); c.fillText(cut(c, b.course, w), L, 294); }
    else { c.fillText('Earned by finishing every level, from the', L, 246); c.fillText('basics to advanced, with tested code.', L, 282); }
    c.fillStyle = '#9db8f5'; c.font = font(550, 22); c.fillText(b.lessons + ' lessons \u00b7 ' + b.levels + ' levels \u00b7 basics to advanced', L, 334);
    // what was covered
    c.font = font(500, 19); var x = L, y = 362, rows = 1;
    (b.topics || []).forEach(function (tx) { if (rows > 3) return; var tw = c.measureText(tx).width + 28; if (x + tw > R) { x = L; y += 48; rows++; if (rows > 3) return; } rr(c, x, y, tw, 38, 10); c.fillStyle = 'rgba(126,164,255,.14)'; c.fill(); c.strokeStyle = 'rgba(126,164,255,.34)'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#e5ecfd'; c.fillText(tx, x + 14, y + 25.500); x += tw + 10; });
    c.strokeStyle = 'rgba(160,184,245,.28)'; c.lineWidth = 1; c.beginPath(); c.moveTo(L, 524); c.lineTo(R, 524); c.stroke();
    c.font = font(600, 21); c.fillStyle = '#fff'; c.fillText(own ? b.date : 'learncodelab.in', L, 560); c.textAlign = 'right'; c.fillStyle = '#9db8f5'; c.font = font(500, 19); c.fillText(own ? (b.no ? 'Badge no. ' + b.no : 'learncodelab.in') : 'Free to learn', R, 560); c.textAlign = 'left';
  }
  function ring(c, text, X, Y, r, mid, dir) {
    c.save(); c.font = font(700, 19); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; var sp = 3.500, ws = text.split('').map(function (h) { return c.measureText(h).width + sp; }), all = ws.reduce(function (p, q) { return p + q; }, 0), a = mid - dir * all / r / 2;
    text.split('').forEach(function (h, i) { var t = a + dir * ws[i] / r / 2; c.save(); c.translate(X + r * Math.cos(t), Y + r * Math.sin(t)); c.rotate(t + dir * TAU / 4); c.fillText(h, 0, 1); c.restore(); a += dir * ws[i] / r; }); c.restore();
  }
  window.CNBadge = { draw: draw };

  /* ---- the badge page ---- */
  var box = document.getElementById('badge'), data = document.getElementById('badge-data'); if (!box || !data) return;
  var D = JSON.parse(data.textContent), P = window.CNProgress, cv = box.querySelector('canvas'), $ = function (s) { return document.querySelector(s); };
  var id = (new URLSearchParams(location.search).get('id') || '').toLowerCase(); if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) id = '';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function toast(t) { document.dispatchEvent(new CustomEvent('cn:toast', { detail: t })); }
  function day(t) { return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function show(o) { var b = Object.assign({}, D, o); draw(cv, b, 2); cv.setAttribute('aria-label', o && o.name ? 'Badge: Congratulations ' + o.name + ', finished every level of ' + D.course + ' on ' + o.date : 'The ' + D.course + ' badge'); return b; }
  function paint(o) { show(o); if (document.fonts && document.fonts.ready) document.fonts.load('700 40px "Plus Jakarta Sans"').then(function () { return document.fonts.ready; }).then(function () { show(o); }); }
  var pageUrl = function (x) { return D.url + (x ? '?id=' + x : ''); }, lk = { x: 'https://twitter.com/intent/tweet?text=', wa: 'https://wa.me/?text=', fb: 'https://www.facebook.com/sharer/sharer.php?u=' };

  function mine() {   // when did this learner finish the last lesson?
    if (!P) return null; var d = P.get(), t = 0; for (var i = 0; i < D.ids.length; i++) { var v = d[D.course_id + '/' + D.ids[i]]; if (!v) return null; t = Math.max(t, v); } return t > 1 ? t : Date.now();
  }
  function done() { var d = P ? P.get() : {}; return D.ids.filter(function (x) { return d[D.course_id + '/' + x]; }).length; }
  var side = $('#badge-side'), state = '', row = null;
  function name() { var s = P && P.session && P.session(); try { return localStorage.getItem('cn:badge-name') || (s && s.name) || ''; } catch (e) { return (s && s.name) || ''; } }

  function draws() {
    if (id) return shared();
    var t = mine(); if (!t) return preview(); if (state === 'own') return; state = 'own'; own(t);
  }
  function preview() {
    var n = done(), i = D.ids.findIndex(function (x) { return !(P && P.get()[D.course_id + '/' + x]); }); state = 'preview'; paint({ name: 'Your name', date: 'The day you finish' });
    side.innerHTML = '<h1>' + esc(D.course) + ' badge</h1><p class="lede">Finish all ' + D.levels + ' levels of the course and this badge is yours, with your name and the date. Share it on LinkedIn or anywhere you like.</p><div class="progress"><i style="width:' + Math.round(n / D.ids.length * 100) + '%"></i></div><p class="bd-n">' + n + ' of ' + D.ids.length + ' lessons done</p><p class="row"><a class="btn primary" href="../' + D.course_id + '/' + (i > 0 ? D.ids[i] : 'index') + '.html">' + (n ? 'Continue the course' : 'Start the course') + '</a><a class="btn" href="../dashboard.html">My progress</a></p>';
  }
  function shared() {
    state = 'shared'; paint({ name: '\u2026', date: '' }); side.innerHTML = '<h1>' + esc(D.course) + ' badge</h1><p class="lede" role="status">Checking this badge\u2026</p>';
    var no = function () { paint({}); side.innerHTML = '<h1>Badge not found</h1><p class="lede">We could not find a badge with this number. The link may be incomplete, or the owner removed it.</p><p class="row"><a class="btn primary" href="../' + D.course_id + '/index.html">See the course</a></p>'; };
    if (!P || !P.badge) return no();
    P.badge(id).then(function (b) {
      if (!b || b.course !== D.course_id) return no(); var when = day(b.done_on); paint({ name: b.name, date: when, no: id.slice(0, 8).toUpperCase() }); document.title = b.name + ' finished ' + D.course + ' | LearnCodeLab';
      side.innerHTML = '<p class="bd-ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>This badge is in our records</p><h1>' + esc(b.name) + ' finished ' + esc(D.course) + '</h1><p class="lede">All ' + D.levels + ' levels and ' + D.lessons + ' lessons, completed on ' + when + '. Every lesson ends with a coding task that has to work.</p><p class="row"><a class="btn primary" href="../' + D.course_id + '/index.html">Learn ' + esc(D.course) + ' for free</a></p>';
    }).catch(no);
  }
  function own(t) {
    var when = day(t), nm = name();
    side.innerHTML = '<h1>Congratulations' + (nm ? ', ' + esc(nm.split(' ')[0]) : '') + '!</h1><p class="lede">You finished every level of ' + esc(D.course) + '. This badge is yours.</p><form class="bd-name"><label for="bd-in">Name on the badge</label><div><input id="bd-in" maxlength="40" autocomplete="name" value="' + esc(nm) + '" placeholder="Your name"><button class="btn small" type="submit">Save</button></div></form><p class="msg" role="status" aria-live="polite"></p><div class="bd-share" hidden></div>';
    paint({ name: nm || 'Your name', date: when }); var msg = side.querySelector('.msg'), sh = side.querySelector('.bd-share'), inp = $('#bd-in');
    inp.addEventListener('input', function () { show({ name: inp.value.trim() || 'Your name', date: when, no: row ? row.slice(0, 8).toUpperCase() : '' }); });
    function claim(v) {
      var can = P && P.enabled && P.session(); msg.className = 'msg'; msg.textContent = can ? 'Saving your badge\u2026' : '';
      (can ? P.claimBadge(D.course_id, v) : Promise.resolve('')).then(function (x) { row = x || ''; msg.textContent = ''; share(v, row, when, t); }, function (e) { row = ''; share(v, '', when, t); msg.className = 'msg err'; msg.textContent = /function|schema cache|404/i.test(e.message || '') ? 'The badge link is not ready yet. You can download the picture and share that.' : 'Your badge could not be saved online. Check your internet and press Save again.'; });
    }
    side.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); var v = inp.value.replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim(); if (!v) { msg.className = 'msg err'; msg.textContent = 'Type your name first.'; inp.focus(); return; } try { localStorage.setItem('cn:badge-name', v); } catch (er) { /* ignore */ } claim(v); });
    if (nm) claim(nm); else inp.focus();
    function share(v, x, wh, tt) {
      show({ name: v, date: wh, no: x ? x.slice(0, 8).toUpperCase() : '' }); var u = pageUrl(x), dt = new Date(tt), say = 'I finished the ' + D.course + ' course on LearnCodeLab: ' + D.levels + ' levels and ' + D.lessons + ' lessons, from the basics to advanced.', q = encodeURIComponent;
      var li = 'https://www.linkedin.com/sharing/share-offsite/?url=' + q(u), add = 'https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=' + q(D.course + ' course badge') + '&organizationName=LearnCodeLab&issueYear=' + dt.getFullYear() + '&issueMonth=' + (dt.getMonth() + 1) + '&certUrl=' + q(u) + (x ? '&certId=' + q(x.slice(0, 8).toUpperCase()) : '');
      var A = function (h, c, t) { return '<a class="btn ' + c + '" target="_blank" rel="noopener noreferrer" href="' + esc(h) + '">' + t + '</a>'; };
      sh.hidden = false; sh.innerHTML = '<div class="bd-main">' + A(li, 'primary', D.li + 'Share on LinkedIn') + A(add, '', 'Add to my LinkedIn profile') + '</div><div class="bd-more">' + A(lk.wa + q(say + ' ' + u), 'small', 'WhatsApp') + A(lk.x + q(say) + '&url=' + q(u), 'small', 'X') + A(lk.fb + q(u), 'small', 'Facebook') + '<button class="btn small" type="button" data-copy>Copy link</button><button class="btn small" type="button" data-png>Download picture</button>' + (navigator.share ? '<button class="btn small" type="button" data-sys>More\u2026</button>' : '') + '</div>';
      sh.querySelector('[data-copy]').addEventListener('click', function () { (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast('Link copied.'); }, function () { window.prompt('Copy this link:', u); }); });
      sh.querySelector('[data-png]').addEventListener('click', function () { cv.toBlob(function (bl) { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'learncodelab-' + D.course_id + '-badge.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }, 'image/png'); });
      var sys = sh.querySelector('[data-sys]'); if (sys) sys.addEventListener('click', function () { cv.toBlob(function (bl) { var f = new File([bl], 'badge.png', { type: 'image/png' }), o = { title: D.course + ' badge', text: say, url: u }; if (navigator.canShare && navigator.canShare({ files: [f] })) o.files = [f]; navigator.share(o).catch(function () { /* closed */ }); }, 'image/png'); });
    }
  }
  draws(); document.addEventListener('cn:progress', function () { if (!id) draws(); });
  // the badge tilts a little under the pointer
  if (window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) { box.addEventListener('pointermove', function (e) { var r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; box.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg'); box.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg'); }); box.addEventListener('pointerleave', function () { box.style.setProperty('--rx', '0deg'); box.style.setProperty('--ry', '0deg'); }); }
})();
