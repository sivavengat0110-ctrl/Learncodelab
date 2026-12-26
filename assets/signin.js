/* Sign in: Continue with Google, or email and password.
   People look around first. Opening a course asks them to sign in, and then opens that course.
   A lesson that someone reaches directly from a search engine stays readable. */
(function () {
  var P = window.CNProgress, slot = document.getElementById('acct-slot'), root = (slot && slot.getAttribute('data-root')) || '';
  window.CNGo = function (href) { location.href = href; };
  if (!P || !P.enabled) return;   // no accounts on this site yet: everything is open
  var GID = String(window.CN_GOOGLE_CLIENT_ID || '').trim(), COURSES = window.CN_COURSES || {}, DAY = 864e5;
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  function toast(t) { document.dispatchEvent(new CustomEvent('cn:toast', { detail: t })); }

  /* ---- which addresses are courses or lessons ---- */
  var base = new URL(root || './', location.href).pathname.replace(/[^/]*$/, '');
  function course(href) {
    var u; try { u = new URL(href, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin || u.pathname.indexOf(base) !== 0 || u.pathname.replace(/\.html$/, '') === location.pathname.replace(/\.html$/, '')) return null;
    var p = u.pathname.slice(base.length).split('/'); return p.length === 2 && Object.prototype.hasOwnProperty.call(COURSES, p[0]) ? COURSES[p[0]] : null;
  }

  /* ---- Google's own button ---- */
  var nonce = '', ready = null, onDone = null;
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function google() {
    if (ready) return ready;
    ready = !GID ? Promise.resolve(false) : P.settings().then(function (s) {
      if (!s.google) return false;
      var hashed = Promise.resolve('');
      if (window.crypto && crypto.subtle) { nonce = hex(crypto.getRandomValues(new Uint8Array(32))); hashed = crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce)).then(hex); }
      return Promise.all([hashed, new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = no; document.head.appendChild(s); })]).then(function (r) {
        var o = { client_id: GID, context: 'signin', use_fedcm_for_button: true, callback: function (res) { if (onDone) onDone(P.signInGoogle(res.credential, nonce)); } }; if (r[0]) o.nonce = r[0];
        window.google.accounts.id.initialize(o); return true;
      });
    }).catch(function () { return false; });
    return ready;
  }
  function googleButton(box, done) {   // shows nothing when Google sign-in is not set up or is blocked
    google().then(function (ok) {
      if (!ok || !box.isConnected) return; box.hidden = false; var or = box.parentNode.querySelector('.si-or'); if (or) or.hidden = false;
      window.google.accounts.id.renderButton(box.querySelector('.si-g'), { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', logo_alignment: 'center', width: Math.min(400, Math.floor(box.clientWidth)) || 300 });
      box.addEventListener('pointerenter', function () { onDone = done; }); box.addEventListener('focusin', function () { onDone = done; }); onDone = done;
    });
  }
  function plain(e) {
    var m = (e && e.message) || '';
    if (/invalid login/i.test(m)) return 'The email or the password is not right. New here? Choose "Create an account".';
    if (/not confirmed/i.test(m)) return 'Please open the link in our email first, then sign in.';
    if (/already registered|already exists/i.test(m)) return 'You already have an account with this email. Please sign in. If you do not know the password, use "Forgot password?".';
    if (/not authorized|sending .*email|rate limit|too many/i.test(m)) return 'We cannot send an email right now. Please use Continue with Google, or try again later.';
    if (/failed to fetch|networkerror|load failed/i.test(m)) return 'No connection. Check your internet and try again.';
    return m || 'Something went wrong. Please try again.';
  }

  function weak(pw, mail, name) {   // the passwords that are tried first, and the learner's own name or email
    var p = pw.toLowerCase(), own = [mail.split('@')[0]].concat(name.split(/\s+/)).map(function (x) { return x.toLowerCase(); }).filter(function (x) { return x.length > 3; });
    return /^(.)\1+$/.test(p) || /^(0?123456789?0?|87654321|password.{0,3}|qwerty.{0,5}|abcd?1234?5?6?|iloveyou.?|welcome.{0,3}|admin.{0,4}|11112222|india.{0,4})$/.test(p) || own.some(function (x) { return p.replace(/[\d\W_]+$/, '') === x; });
  }

  /* ---- the form: used in the window and on the My progress page ---- */
  function form(host, done, mode, watch) {
    watch = watch || function () {};
    var T = { 'in': ['Sign in', 'New here?', 'Create an account', 'up'], up: ['Create my account', 'Already have an account?', 'Sign in', 'in'], forgot: ['Send me a link', 'Remembered it?', 'Sign in', 'in'], fresh: ['Save my new password'] };
    function draw(m, msg, kind) {
      var t = T[m], mail = (host.querySelector('[name=email]') || {}).value || '';
      host.innerHTML = (m === 'in' || m === 'up' ? '<div class="si-gbox" hidden><div class="si-g"></div></div><p class="si-or" hidden><span>or use your email</span></p>' : '') +
        '<form novalidate>' + (m === 'up' ? '<label>Your name<input name="name" type="text" autocomplete="name" maxlength="40"></label>' : '') +
        (m === 'fresh' ? '' : '<label>Email<input name="email" type="email" autocomplete="email" inputmode="email" value="' + esc(mail) + '"></label>') +
        (m === 'forgot' ? '' : '<label>' + (m === 'fresh' ? 'New password' : 'Password') + '<input name="pass" type="password" autocomplete="' + (m === 'in' ? 'current-password' : 'new-password') + '" minlength="' + (m === 'in' ? 6 : 8) + '">' + (m === 'in' ? '' : '<small>At least 8 characters. Three words together are strong and easy to remember.</small>') + '</label>') +
        '<button class="btn primary" type="submit">' + t[0] + '</button><p class="msg' + (kind ? ' ' + kind : '') + '" role="status" aria-live="polite">' + esc(msg || '') + '</p></form>' +
        '<p class="si-alt">' + (t[1] ? t[1] + ' <button type="button" data-m="' + t[3] + '">' + t[2] + '</button>' : '') + (m === 'in' ? '<button type="button" data-m="forgot">Forgot password?</button>' : '') + '</p>';
      var f = host.querySelector('form'), out = host.querySelector('.msg'), btn = f.querySelector('[type=submit]');
      var say = function (x, k) { out.className = 'msg' + (k ? ' ' + k : ''); out.textContent = x; };
      host.querySelectorAll('[data-m]').forEach(function (b) { b.addEventListener('click', function () { draw(b.getAttribute('data-m')); var i = host.querySelector('input'); if (i) i.focus(); }); });
      var tell = function (state) { var v = function (n) { return f.elements[n] ? f.elements[n].value : ''; }; watch({ mode: m, name: v('name').trim(), email: v('email').trim(), pass: v('pass').length, state: state || '' }); };
      f.addEventListener('input', function () { tell(); }); tell();
      f.addEventListener('focusin', function (e) { watch({ focus: e.target.name || '' }); }); f.addEventListener('focusout', function () { watch({ focus: '' }); });
      var wait = function (p, after) { btn.disabled = true; btn.textContent = 'Please wait\u2026'; say(''); tell('run'); p.then(after).catch(function (e) { btn.disabled = false; btn.textContent = t[0]; say(plain(e), 'err'); tell('error'); }); };
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var v = function (n) { return f.elements[n] ? f.elements[n].value : ''; }, em = v('email').trim(), pw = v('pass');
        if (m !== 'fresh' && !/^\S+@\S+\.\S+$/.test(em)) { say('Enter your email address.', 'err'); f.elements.email.focus(); return; }
        var least = m === 'in' ? 6 : 8; if (m !== 'forgot' && pw.length < least) { say('The password needs at least ' + least + ' characters.', 'err'); f.elements.pass.focus(); return; }
        if (m !== 'in' && m !== 'forgot' && weak(pw, em, v('name'))) { say('This password is too easy to guess. Please choose another one.', 'err'); f.elements.pass.focus(); return; }
        if (m === 'in') wait(P.signIn(em, pw), done);
        else if (m === 'fresh') wait(P.setPassword(pw), done);
        else if (m === 'forgot') wait(P.recover(em), function () { draw('in', 'Check your email. The link lets you choose a new password.', 'ok'); });
        else wait(P.signUp(em, pw, v('name').trim()), function (r) { if (r && r.needsEmail) draw('in', 'Almost done. Open the link in the email we sent you, then sign in.', 'ok'); else done(); });
      });
      var g = host.querySelector('.si-gbox'); if (g) googleButton(g, function (p) { btn.disabled = true; say(''); tell('run'); p.then(done).catch(function (e) { btn.disabled = false; say(plain(e), 'err'); tell('error'); }); });
    }
    draw(mode || 'in');
  }

  /* ---- the picture beside the form: a learner card that builds itself while you type ---- */
  function picture(box, course) {
    var last = {}, q = function (c) { return box.querySelector(c); };
    box.innerHTML = '<div class="sa-win"><div class="sa-bar"><i></i><i></i><i></i><span>learner.js</span></div><pre class="sa-code"><span class="sa-l"><b>const</b> learner = {</span><span class="sa-l" data-f="name">  name: <em class="sa-name"></em>,</span><span class="sa-l" data-f="email">  email: <em class="sa-email"></em>,</span><span class="sa-l" data-f="pass">  password: <em class="sa-pass"></em></span><span class="sa-l">}</span><span class="sa-l sa-run"><b>open</b>(<em>"' + esc(course || 'my progress') + '"</em>, learner)</span></pre></div>' +
      '<div class="sa-card"><div class="sa-face"><svg viewBox="0 0 64 64"><circle class="r0" cx="32" cy="32" r="28"/><circle class="r1" cx="32" cy="32" r="28" pathLength="100"/></svg><b></b><svg class="sa-ok" viewBox="0 0 24 24"><path d="M6.500 12.500l3.700 3.700L17.500 9" pathLength="1"/></svg></div><div class="sa-who"><strong></strong><small></small></div><svg class="sa-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path class="sh" d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="5.500" y="11" width="13" height="9" rx="2.500" fill="currentColor" stroke="none"/></svg></div>';
    function text(e, v, quiet) { if (e.textContent !== v) e.textContent = v; e.classList.toggle('empty', !!quiet); }
    return function (v) {
      if ('focus' in v) { box.querySelectorAll('[data-f]').forEach(function (l) { l.classList.toggle('on', l.getAttribute('data-f') === v.focus); }); return; }
      for (var k in v) last[k] = v[k];
      var s = P.session() || {}, mail = last.email || '', okMail = /^\S+@\S+\.\S+$/.test(mail), nm = (last.state === 'done' && s.name) || last.name || (mail ? mail.split('@')[0].replace(/[._\d]+/g, ' ').trim().replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); }) : ''), done = last.state === 'done';
      text(q('.sa-name'), nm ? '"' + nm.slice(0, 18) + '"' : '""', !nm); text(q('.sa-email'), mail ? '"' + (mail.length > 20 ? mail.slice(0, 19) + '\u2026' : mail) + '"' : '""', !mail); text(q('.sa-pass'), '"' + new Array(Math.min(last.pass || 0, 12) + 1).join('\u2022') + '"', !last.pass);
      text(q('.sa-face b'), nm ? nm.charAt(0).toUpperCase() : ''); text(q('.sa-who strong'), nm.slice(0, 22), !nm); text(q('.sa-who small'), done ? (course ? 'Opening ' + course + '\u2026' : 'Signed in') : mail.slice(0, 28), !mail && !done);
      box.style.setProperty('--p', done ? 100 : (nm ? 25 : 0) + (okMail ? 35 : mail ? 12 : 0) + (last.mode === 'forgot' ? 40 : Math.min(last.pass || 0, last.mode === 'in' ? 6 : 8) / (last.mode === 'in' ? 6 : 8) * 40));
      box.classList.toggle('locked', (last.pass || 0) >= (last.mode === 'in' ? 6 : 8) || done); box.classList.toggle('running', last.state === 'run'); box.classList.toggle('done', done);
      if (last.state === 'error') { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
    };
  }

  /* ---- the window ---- */
  var dlg = null;
  function hello() { var s = P.session(); toast('Welcome' + (s && s.name ? ', ' + s.name.split(' ')[0] : '') + '!'); }
  function open(o) {
    o = o || {}; if (dlg || window.top !== window.self) return; hideCard();   // never ask for a password inside a foreign page
    dlg = el('<dialog class="si" aria-labelledby="si-h"><div class="si-art" aria-hidden="true"></div><div class="si-main"><button class="si-x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><h2 id="si-h" tabindex="-1">' + esc(o.title || 'Sign in') + '</h2><p class="si-p">' + esc(o.text || 'It is free. Your finished lessons are saved and follow you to every device.') + '</p><div class="si-body"></div><p class="si-legal">We use your name and email only for your account. <a href="' + root + 'privacy.html">Privacy policy</a></p></div></dialog>');
    document.body.appendChild(dlg); var d = dlg, gone = false;
    function close() { if (gone) return; gone = true; dlg = null; if (!o.next) set('cn:si-next', null); if (d.open) d.close(); d.remove(); }
    set('cn:si-next', o.next ? JSON.stringify([o.next, Date.now()]) : null);
    d.addEventListener('close', close); d.querySelector('.si-x').addEventListener('click', function () { d.close(); }); d.addEventListener('mousedown', function (e) { if (e.target === d) d.close(); });
    if (d.showModal) d.showModal(); else d.setAttribute('open', ''); d.querySelector('h2').focus();
    var paint = picture(d.querySelector('.si-art'), o.course), calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    form(d.querySelector('.si-body'), function () { paint({ state: 'done' }); setTimeout(function () { if (o.next) { set('cn:si-next', null); location.href = o.next; return; } if (d.open) d.close(); hello(); }, calm ? 0 : 950); }, o.mode, function (v) { paint(v); if (v.mode && !o.title) d.querySelector('h2').textContent = { up: 'Create your account', forgot: 'Get a new password' }[v.mode] || 'Sign in'; });
  }
  function askFor(href, c) { open({ next: new URL(href, location.href).href, course: c.n, title: 'Sign in to open ' + c.n, text: 'It is free and takes a few seconds. Then ' + c.n + ' opens, and your progress is saved.' }); }

  /* ---- opening a course needs an account ---- */
  window.CNGo = function (href) { var c = !P.session() && course(href); if (c) askFor(href, c); else location.href = href; };
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || P.session() || !e.target.closest) return;
    var a = e.target.closest('a[href]'); if (!a) return;
    if (a.classList.contains('acct-in')) { e.preventDefault(); open(); return; }
    var c = course(a.href); if (c) { e.preventDefault(); askFor(a.href, c); }
  });

  /* ---- a small card after someone has read half of the page, once a day ---- */
  var card = null, wants = location.hash !== '#demo' && !/(dashboard|privacy|about|404)(\.html)?$/.test(location.pathname);
  function hideCard(later) { if (later) set('cn:si-later', String(Date.now())); if (card) { var c = card; card = null; c.classList.remove('show'); setTimeout(function () { c.remove(); }, 300); } }
  function showCard() {
    if (card || dlg || P.session() || document.querySelector('.search,.congrats') || Date.now() - (+get('cn:si-later') || 0) < DAY) return;
    card = el('<aside class="si-card" aria-label="Sign in"><button class="si-x" type="button" aria-label="Not now"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><h2>Keep what you learn</h2><p>Sign in for free. Your finished lessons are saved on every device.</p><div class="si-gbox" hidden><div class="si-g"></div></div><button class="btn si-mail" type="button">Sign in with email</button></aside>');
    document.body.appendChild(card); var c = card; void c.offsetWidth; c.classList.add('show');
    c.querySelector('.si-x').addEventListener('click', function () { hideCard(true); });
    c.querySelector('.si-mail').addEventListener('click', function () { set('cn:si-later', String(Date.now())); open(); });
    googleButton(c.querySelector('.si-gbox'), function (p) { p.then(function () { hideCard(true); hello(); }).catch(function (e) { hideCard(); open(); toast(plain(e)); }); });
  }
  if (wants) window.addEventListener('scroll', function onScroll() {
    if (P.session()) { window.removeEventListener('scroll', onScroll); return; }
    if (window.scrollY > Math.max(500, (document.documentElement.scrollHeight - innerHeight) * 0.4)) { window.removeEventListener('scroll', onScroll); showCard(); }
  }, { passive: true });
  document.addEventListener('cn:progress', function () { if (P.session()) hideCard(); });

  /* ---- My progress page ---- */
  var box = document.getElementById('account-body');
  function account() {
    if (!box) return; var s = P.session();
    if (!s) { form(box, function () { account(); hello(); }); return; }
    box.innerHTML = '<p>Signed in as <strong>' + esc(s.email) + '</strong>. Your progress is saved online and follows you to any device.</p><p class="row"><button class="btn" id="acc-out" type="button">Sign out</button><button class="btn" id="acc-all" type="button">Sign out on all devices</button></p>' +
      '<details class="acc-del"><summary>Delete my account</summary><p>This deletes your name, email, finished lessons and badges for good. Shared badge links stop working. Nobody can bring it back.</p><label>Type <b>delete</b> to go on<input id="acc-w" autocomplete="off" spellcheck="false"></label><button class="btn danger" id="acc-del" type="button" disabled>Delete my account for ever</button><p class="msg" role="status" aria-live="polite"></p></details>';
    var w = document.getElementById('acc-w'), del = document.getElementById('acc-del'), m = box.querySelector('.msg');
    document.getElementById('acc-out').addEventListener('click', function () { P.signOut(); }); document.getElementById('acc-all').addEventListener('click', function () { P.signOut(true).then(function () { toast('Signed out on all devices.'); }); });
    w.addEventListener('input', function () { del.disabled = w.value.trim().toLowerCase() !== 'delete'; });
    del.addEventListener('click', function () { del.disabled = true; m.className = 'msg'; m.textContent = 'Please wait\u2026'; P.deleteAccount().then(function () { toast('Your account is deleted.'); }, function (e) { del.disabled = false; m.className = 'msg err'; m.textContent = plain(e); }); });
  }
  account(); var was = !!P.session();
  document.addEventListener('cn:progress', function () { var now = !!P.session(); if (now !== was) { was = now; account(); if (!now && window.google && window.google.accounts) window.google.accounts.id.disableAutoSelect(); } });

  /* ---- coming back from a link in an email ---- */
  P.fromLink().then(function (kind) {
    if (!kind) return; was = true; account();
    if (kind === 'recovery') { open({ mode: 'fresh', title: 'Choose a new password', text: 'You are signed in. Type a new password for the next time.' }); return; }
    if (kind === 'error') { toast('That link is old or was already used. Please sign in again.'); was = false; account(); return; }
    var n = null; try { n = JSON.parse(get('cn:si-next')); } catch (e) { /* ignore */ } set('cn:si-next', null);
    if (n && Date.now() - n[1] < 36e5 && course(n[0])) location.href = n[0]; else hello();
  });
  window.CNSign = { open: open };
  // sent here from a page that is not open for this person
  try { var gate = JSON.parse(sessionStorage.getItem('cn:gate') || 'null'); sessionStorage.removeItem('cn:gate'); if (gate && gate.next && !P.session()) open({ next: gate.next, title: 'Sign in', text: gate.text }); else if (gate && gate.say) setTimeout(function () { toast(gate.say); }, 400); } catch (e) { /* storage blocked */ }
})();
