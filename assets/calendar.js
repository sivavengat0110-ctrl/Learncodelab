/* Puts a study plan into the calendar of the learner. Three ways:
   1) Google Calendar: the learner signs in at Google, and the plan is written into a new calendar "LearnCodeLab study plan".
   2) Microsoft Outlook (Teams shows the same calendar): the learner signs in at Microsoft, and the plan is written there.
   3) Every other calendar: a file.
   Both IDs are public. NEVER put a client secret here: this site does not need one. We never see a password, and the key from Google or Microsoft lives only in this page. */
(function () {
  var MS_ID = '';   // Microsoft: Application (client) ID of the app registration, type "Single-page application", redirect https://learncodelab.in/connect.html
  var G_CAL = false;   // set to true when the Google project has the Calendar API and the scope calendar.app.created
  var G_ID = String(window.CN_GOOGLE_CLIENT_ID || '').trim(), NAME = 'LearnCodeLab study plan', GS = 'https://www.googleapis.com/auth/calendar.app.created', MSS = 'https://graph.microsoft.com/Calendars.ReadWrite';
  if (window.CN_CAL_TEST) { MS_ID = window.CN_CAL_TEST.ms; G_CAL = true; G_ID = window.CN_CAL_TEST.g; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function get() { try { return JSON.parse(localStorage.getItem('cn:cal') || 'null'); } catch (e) { return null; } }
  function set(v) { try { if (v) localStorage.setItem('cn:cal', JSON.stringify(v)); else localStorage.removeItem('cn:cal'); } catch (e) { /* storage blocked */ } }
  var tz = 'Asia/Kolkata'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch (e) { /* old browser */ }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  /* ---------- one request, tried again when the other side is busy ---------- */
  function send(url, key, method, body, tries) {
    return fetch(url, { method: method, headers: Object.assign({ Authorization: 'Bearer ' + key }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined }).then(function (r) {
      if ((r.status === 429 || r.status >= 500 || (r.status === 403 && /google/.test(url))) && (tries || 0) < 4) return r.clone().text().then(function (t) { if (r.status === 403 && !/rate|quota/i.test(t)) throw new Error('no'); return wait(700 * Math.pow(2, tries || 0)).then(function () { return send(url, key, method, body, (tries || 0) + 1); }); });
      if (r.status === 404 && method === 'DELETE') return null; if (!r.ok) throw new Error('no'); return r.status === 204 ? null : r.text().then(function (t) { return t ? JSON.parse(t) : null; });
    });
  }

  /* ---------- Google ---------- */
  function googleKey() {
    return new Promise(function (ok, no) {
      function ask() { google.accounts.oauth2.initTokenClient({ client_id: G_ID, scope: GS, callback: function (r) { if (r.error || !google.accounts.oauth2.hasGrantedAllScopes(r, GS)) no(new Error('Google did not get your permission. Please try again and tick the calendar box.')); else ok(r.access_token); }, error_callback: function () { no(new Error('The Google window was closed.')); } }).requestAccessToken(); }
      if (window.google && google.accounts && google.accounts.oauth2) return ask();
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ask; s.onerror = function () { no(new Error('Google could not be opened. Is an ad blocker on?')); }; document.head.appendChild(s);
    });
  }
  var G = 'https://www.googleapis.com/calendar/v3/calendars';
  function toGoogle(ev, step) {
    var old = get(), key;
    return googleKey().then(function (k) { key = k; return old && old.by === 'google' ? send(G + '/' + encodeURIComponent(old.id), key, 'DELETE').catch(function () { /* deleted by hand */ }) : 0; })
      .then(function () { return send(G, key, 'POST', { summary: NAME, timeZone: tz }); }).then(function (c) {
        set({ by: 'google', id: c.id }); var i = 0, done = 0;
        function one() { if (i >= ev.length) return Promise.resolve(); var e = ev[i++]; return send(G + '/' + encodeURIComponent(c.id) + '/events', key, 'POST', { summary: e.title, description: e.text, start: { dateTime: e.from, timeZone: tz }, end: { dateTime: e.to, timeZone: tz }, transparency: 'transparent', reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 10 }] } }).then(function () { step(++done, ev.length); return one(); }); }
        return Promise.all([one(), one(), one()]);
      });
  }
  function offGoogle() { var o = get(); return googleKey().then(function (k) { return send(G + '/' + encodeURIComponent(o.id), k, 'DELETE'); }).then(function () { set(null); }); }

  /* ---------- Microsoft: sign-in window, a one-time code, and a proof that only this page knows (PKCE) ---------- */
  function b64(b) { return btoa(String.fromCharCode.apply(null, new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function msKey() {
    var w = window.open('about:blank', 'cn-connect', 'width=520,height=680'); if (!w) return Promise.reject(new Error('Your browser blocked the window. Please allow it and try again.'));
    var A = 'https://login.microsoftonline.com/common/oauth2/v2.0/', back = location.origin + '/connect.html', rnd = function () { return b64(crypto.getRandomValues(new Uint8Array(32))); }, proof = rnd(), state = rnd();
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(proof)).then(function (h) {
      return new Promise(function (ok, no) {
        var ch = new BroadcastChannel('cn-connect'), t = setTimeout(function () { end(new Error('Nothing came back from Microsoft. Please try again.')); }, 3e5);   // Microsoft hides its window from this page, so nobody can ask if it was closed
        function end(e, v) { clearTimeout(t); ch.close(); if (e) no(e); else ok(v); }
        ch.onmessage = function (m) { var d = m.data || {}; if (d.state !== state) return; if (d.code) end(null, d.code); else end(new Error(/admin|AADSTS650|AADSTS90094|consent_required/i.test(d.error || '') ? 'Your college or company must allow this first. Please use the file for now.' : 'Microsoft did not get your permission.')); };
        w.location = A + 'authorize?' + new URLSearchParams({ client_id: MS_ID, response_type: 'code', response_mode: 'query', redirect_uri: back, scope: MSS, state: state, code_challenge: b64(h), code_challenge_method: 'S256', prompt: 'select_account' });
      });
    }).then(function (code) { return fetch(A + 'token', { method: 'POST', body: new URLSearchParams({ client_id: MS_ID, grant_type: 'authorization_code', code: code, redirect_uri: back, code_verifier: proof, scope: MSS }) }); }).then(function (r) { return r.json(); }).then(function (j) { if (!j.access_token) throw new Error('Microsoft did not open the calendar. Please try again.'); return j.access_token; });
  }
  var M = 'https://graph.microsoft.com/v1.0/';
  function batch(key, list, step) {   // 20 requests in one. What was refused because of too many requests is sent again
    var out = [], n = 0, rounds = 0;
    function go(rest) {
      if (!rest.length) return Promise.resolve(out); if (rounds++ > 60) return Promise.reject(new Error('no')); var part = rest.slice(0, 20);
      return send(M + '$batch', key, 'POST', { requests: part.map(function (x, i) { return Object.assign({ id: String(i) }, x); }) }).then(function (r) { var again = [], hard = false; r.responses.forEach(function (x) { var q = part[+x.id]; if (x.status < 300) { n++; if (x.body && x.body.id) out.push(x.body.id); } else if (x.status === 429 || x.status >= 500) again.push(q); else if (q.method !== 'DELETE') hard = true; }); if (hard) throw new Error('no'); if (step) step(n, list.length); return (again.length ? wait(2500) : Promise.resolve()).then(function () { return go(again.concat(rest.slice(20))); }); });
    }
    return go(list.slice());
  }
  function drop(ids) { return ids.map(function (id) { return { method: 'DELETE', url: '/me/events/' + id }; }); }
  function toMs(ev, step) {
    var old = get(), key;
    return msKey().then(function (k) { key = k; return old && old.by === 'ms' ? batch(key, drop(old.ids)) : 0; }).then(function () {
      set(null); return batch(key, ev.map(function (e) { return { method: 'POST', url: '/me/events', headers: { 'Content-Type': 'application/json' }, body: { subject: e.title, body: { contentType: 'text', content: e.text }, start: { dateTime: e.from, timeZone: tz }, end: { dateTime: e.to, timeZone: tz }, showAs: 'free', categories: ['LearnCodeLab'], isReminderOn: true, reminderMinutesBeforeStart: 10 } }; }), step);
    }).then(function (ids) { set({ by: 'ms', ids: ids }); });
  }
  function offMs() { var o = get(); return msKey().then(function (k) { return batch(k, drop(o.ids)); }).then(function () { set(null); }); }

  /* ---------- the window ---------- */
  var ICON = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="8" width="30" height="27" rx="6" fill="#fff" stroke="COL" stroke-width="2.500"/><path d="M5 16h30" stroke="COL" stroke-width="2.500"/><path d="M13 4.500v6M27 4.500v6" stroke="COL" stroke-width="2.500" stroke-linecap="round"/><text x="20" y="30" text-anchor="middle" font-size="12" font-weight="700" fill="COL">TXT</text></svg>';
  function open(plan) {   // plan: { name, days: '5', events: [{title, text, from, to}], file: function }
    var d = el('dialog', 'cw'), old = get(), ev = plan.events, say = el('p', 'msg'), bar = el('i', 'cw-bar'), list = el('div', 'cw-list'), x = el('button', 'cw-x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', function () { d.close(); }); d.addEventListener('close', function () { d.remove(); }); d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); say.setAttribute('role', 'status'); bar.appendChild(el('u')); bar.hidden = true;
    d.setAttribute('aria-labelledby', 'cal-h'); var h = el('h2', '', 'Where is your calendar?'); h.id = 'cal-h'; d.appendChild(x); d.appendChild(h); d.appendChild(el('p', 'cw-p', ev.length + ' study days, each with its lessons and a reminder.')); d.appendChild(list); d.appendChild(bar); d.appendChild(say);
    function row(col, txt, name, sub, fn) { var b = el('button', 'cw-o'); b.type = 'button'; b.innerHTML = ICON.replace(/COL/g, col).replace('TXT', txt); var s = el('span'); s.appendChild(el('b', '', name)); s.appendChild(el('small', '', sub)); b.appendChild(s); b.addEventListener('click', fn); list.appendChild(b); return b; }
    function tell(t, k) { say.className = 'msg ' + (k || ''); say.textContent = t; }
    function step(n, all) { bar.firstChild.style.transform = 'scaleX(' + n / all + ')'; tell('Writing day ' + n + ' of ' + all + '\u2026'); }
    var turn = 0; function free() { Array.prototype.forEach.call(list.children, function (b) { b.disabled = false; }); }
    function run(fn, good, link) {
      var me = ++turn, started = false; window.addEventListener('focus', function back() { window.removeEventListener('focus', back); setTimeout(function () { if (me === turn && !started && d.isConnected) { free(); tell('Did you close the window? Then press the button again.'); } }, 2500); });
      Array.prototype.forEach.call(list.children, function (b) { b.disabled = true; }); tell('A window opens. Sign in there and say yes.'); bar.hidden = false; bar.firstChild.style.transform = 'scaleX(0)';
      fn(ev, function (n, all) { started = true; if (me === turn) step(n, all); }).then(function () { if (me !== turn) return; started = true; bar.hidden = true; tell(good, 'ok'); if (link) { var a = el('a', 'btn primary', 'Open my calendar'); a.href = link; a.target = '_blank'; a.rel = 'noopener'; list.innerHTML = ''; list.appendChild(a); } }, function (e) { if (me !== turn) return; started = true; bar.hidden = true; tell(e && e.message && e.message !== 'no' ? e.message : 'That did not work. Please try again, or use the file.', 'err'); }).then(function () { if (me === turn) free(); });
    }
    if (G_ID && G_CAL) row('#2f5bd8', '31', 'Google Calendar', 'Sign in with Google. The whole plan is written for you.', function () { run(toGoogle, 'Done! Your plan is in Google Calendar.', 'https://calendar.google.com/calendar/r'); });
    else row('#2f5bd8', '31', 'Google Calendar', 'Google opens with your study time, repeated every week. Press Save there.', function () { window.open(plan.google, '_blank', 'noopener'); tell('Press Save in the Google window. Your lessons for each day are always on this page.', 'ok'); });
    if (MS_ID) row('#5b4bc4', '31', 'Microsoft Outlook and Teams', 'Sign in with Microsoft. The whole plan is written for you.', function () { run(toMs, 'Done! Your plan is in Outlook. Teams shows the same calendar.', 'https://outlook.office.com/calendar'); });
    else row('#5b4bc4', '31', 'Microsoft Outlook and Teams', 'Two steps: your file is saved, then Outlook opens. Choose the file there.', function () { plan.file(); window.open('https://outlook.live.com/calendar/0/addcalendar', '_blank', 'noopener'); tell('In Outlook choose \u201cUpload from file\u201d and take the file from your downloads. Teams shows the same calendar.', 'ok'); });
    row('#14794f', '31', 'Another calendar', 'Apple, Samsung and others: open the file, and the days are added.', function () { plan.file(); tell('The file is in your downloads. Open it.', 'ok'); });
    if (old) { var r = el('button', 'cw-off', 'Take my old plan out of ' + (old.by === 'ms' ? 'Outlook' : 'Google Calendar')); r.type = 'button'; r.addEventListener('click', function () { run(old.by === 'ms' ? offMs : offGoogle, 'Your old plan is out of the calendar.'); r.remove(); }); d.appendChild(r); }
    document.body.appendChild(d); d.showModal(); list.firstChild.focus();
  }
  window.CNCalendar = { open: open };
})();
