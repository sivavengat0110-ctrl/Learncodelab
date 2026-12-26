/* LearnCodeLab progress: saved in the browser, and online too when a Supabase project is set in config.js. */
(function () {
  var KEY = 'cn:done', SKEY = 'cn:session', OWNER = 'cn:owner';
  var cfg = window.CN_CONFIG || {};
  var KEYVAL = cfg.SUPABASE_KEY || cfg.SUPABASE_ANON_KEY || '';
  // A secret key must never be used in a web page. If one is pasted by mistake, accounts stay off and a red note says why.
  function secret(k) { if (/^sb_secret_/i.test(k)) return true; try { return /^eyJ/.test(k) && JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'; } catch (e) { return false; } }
  var isSecret = secret(KEYVAL), enabled = !!(cfg.SUPABASE_URL && KEYVAL) && !isSecret && /^https:\/\//.test(String(cfg.SUPABASE_URL).trim());
  if (isSecret) document.addEventListener('DOMContentLoaded', function () { var b = document.createElement('p'); b.setAttribute('role', 'alert'); b.style.cssText = 'margin:0;padding:14px 20px;background:#b42318;color:#fff;font-weight:600'; b.textContent = 'Stop: assets/config.js contains a SECRET key. Remove it now, make a new secret key in Supabase, and paste the publishable key (sb_publishable_...) instead.'; document.body.insertBefore(b, document.body.firstChild); });
  var base = (cfg.SUPABASE_URL || '').trim().replace(/\/(rest|auth)\/v1\/?$/, '').replace(/\/+$/, '');

  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  function getDone() { try { return JSON.parse(lsGet(KEY) || '{}'); } catch (e) { return {}; } }
  function setDone(d) { lsSet(KEY, JSON.stringify(d)); }
  function getSession() { try { return JSON.parse(lsGet(SKEY) || 'null'); } catch (e) { return null; } }
  function saved(s, from, all) {   // the database gives at most 1000 rows at once
    return call('/rest/v1/progress?select=lesson_id,done_at&order=lesson_id&limit=1000&offset=' + from, {}, s.access_token).then(function (r) { all = all.concat(r || []); return r && r.length === 1000 && from < 9000 ? saved(s, from + 1000, all) : all; });
  }
  function changed() { try { document.dispatchEvent(new CustomEvent('cn:progress')); } catch (e) { /* ignore */ } }

  function call(path, opts, token) {
    opts = opts || {};
    var headers = { apikey: KEYVAL, 'Content-Type': 'application/json' };
    // publishable keys go only in the apikey header; a signed-in visitor also sends their own token
    if (token || /^eyJ/.test(KEYVAL)) headers.Authorization = 'Bearer ' + (token || KEYVAL);
    if (opts.prefer) headers.Prefer = opts.prefer;
    return fetch(base + path, { method: opts.method || 'GET', headers: headers, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (r) { return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { /* ignore */ } if (!r.ok) { var m = (j && (j.msg || j.message || j.error_description || j.error)) || ('Request failed (' + r.status + ')'); throw new Error(m); } return j; }); });
  }

  function saveSession(j) {
    var s = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (j.expires_in || 3600), email: (j.user && j.user.email) || '', user_id: j.user && j.user.id, name: (j.user && j.user.user_metadata && (j.user.user_metadata.name || j.user.user_metadata.full_name)) || '' };
    lsSet(SKEY, JSON.stringify(s));
    // progress in this browser that belongs to somebody else is never mixed into this account
    var o = lsGet(OWNER); if (o && s.user_id && o !== s.user_id) wipe(); if (s.user_id) lsSet(OWNER, s.user_id);
    return s;
  }
  // everything personal in this browser: finished lessons, code, name on the badge
  function wipe() { try { for (var i = localStorage.length - 1; i >= 0; i--) { var k = localStorage.key(i); if (/^cn:(done|last|owner|badge-name|plan|mock|code:)/.test(k)) localStorage.removeItem(k); } } catch (e) { /* storage blocked */ } }

  function token() {
    var s = getSession();
    if (!s) return Promise.resolve(null);
    if (s.expires_at - 60 > Date.now() / 1000) return Promise.resolve(s);
    return call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh_token } })
      .then(saveSession).catch(function () { lsDel(SKEY); changed(); return null; });
  }

  function pushIds(ids) {
    if (!enabled || !ids.length) return Promise.resolve();
    return token().then(function (s) {
      if (!s) return;
      var local = getDone();
      var rows = ids.map(function (id) { var t = local[id] > 1 ? local[id] : Date.now(); return { user_id: s.user_id, lesson_id: id, done_at: new Date(t).toISOString() }; });
      return call('/rest/v1/progress?on_conflict=user_id,lesson_id', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: rows }, s.access_token);
    }).catch(function () { /* will retry on the next sync */ });
  }

  function sync() { return load().catch(function () { /* offline: keep local */ }); }
  function load() {
    if (!enabled) return Promise.resolve();
    return token().then(function (s) {
      if (!s) return;
      return saved(s, 0, []).then(function (rows) {
        var local = getDone(), remote = {}, merged = {}, onlyLocal = [];
        rows.forEach(function (r) { remote[r.lesson_id] = 1; merged[r.lesson_id] = Date.parse(r.done_at) || 1; });
        Object.keys(local).forEach(function (k) { if (!remote[k]) { merged[k] = local[k]; onlyLocal.push(k); } });
        setDone(merged); changed();
        return pushIds(onlyLocal);
      });
    });
  }
  // What this account may open: { owner, access, teacher, college, ... }. Asked again after ten minutes. The database decides, this copy only draws the page.
  var planAsk = null, planFail = false;
  function plan() { var s = getSession(), p = null; if (!enabled || !s) return null; try { p = JSON.parse(lsGet('cn:plan') || 'null'); } catch (e) { /* ignore */ } return p && p.user === s.user_id ? p : null; }
  function setPlan(j, s) { j = j || {}; j.user = s.user_id; j.at = Date.now(); lsSet('cn:plan', JSON.stringify(j)); try { document.dispatchEvent(new CustomEvent('cn:plan', { detail: j })); } catch (e) { /* ignore */ } return j; }
  function askPlan(now) {
    var old = plan(); if (!enabled || !getSession()) return Promise.resolve(null); if (!now && old && Date.now() - old.at < 6e5) return Promise.resolve(old); if (planAsk) return planAsk; if (planFail && !now) return Promise.resolve(old);
    planAsk = token().then(function (s) { return s ? rpc('my_access', {}, s.access_token).then(function (j) { return setPlan(j, s); }) : null; }).catch(function () { planFail = true; return old; }).then(function (r) { planAsk = null; return r; });
    return planAsk;
  }
  function rpc(name, body, t) { return call('/rest/v1/rpc/' + name, { method: 'POST', body: body || {} }, t); }

  function back() { var e = document.getElementById('acct-slot'); return new URL((e && e.getAttribute('data-root')) || './', location.href).href.split('#')[0]; }
  // Links in emails come back with the session after the # sign. It is read once and removed from the address.
  var hash = /(^|[#&])(access_token|error_code|error_description)=/.test(location.hash) ? new URLSearchParams(location.hash.slice(1)) : null, link = null;
  if (hash) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ } }
  function fromLink() {
    if (link) return link;
    if (!enabled || !hash) return (link = Promise.resolve(''));
    if (!hash.get('access_token')) return (link = Promise.resolve('error'));
    var t = hash.get('access_token');
    link = call('/auth/v1/user', {}, t).then(function (u) { saveSession({ access_token: t, refresh_token: hash.get('refresh_token'), expires_in: +hash.get('expires_in') || 3600, user: u }); changed(); return sync(); }).then(function () { return hash.get('type') === 'recovery' ? 'recovery' : 'signup'; }).catch(function () { return 'error'; });
    return link;
  }

  // With accounts, a visitor who is not signed in sees no progress at all: no numbers, no bars, no "My progress".
  function shown() { return enabled && !getSession() ? {} : getDone(); }
  function out() { document.documentElement.classList.toggle('signed-out', enabled && !getSession()); }
  out(); document.addEventListener('cn:progress', out);

  window.CNProgress = {
    enabled: enabled,
    get: shown,
    isDone: function (id) { return !!shown()[id]; },
    markDone: function (id) {
      var d = getDone(); if (!id || d[id]) return;
      var course = id.split('/')[0], info = (window.CN_COURSES || {})[course];
      d[id] = Date.now(); setDone(d); changed();
      var n = 0; Object.keys(d).forEach(function (k) { if (k.indexOf(course + '/') === 0) n++; });
      var total = info ? info.t : 0;
      try { document.dispatchEvent(new CustomEvent('cn:lesson', { detail: { id: id, done: n, total: total, course: course } })); } catch (e) { /* ignore */ }
      if (total && n >= total) { try { document.dispatchEvent(new CustomEvent('cn:coursecomplete', { detail: { course: course, name: info.n } })); } catch (e) { /* ignore */ } }
      pushIds([id]);
    },
    unmark: function (id) {
      if (enabled && !getSession()) return;
      var d = getDone(); delete d[id]; setDone(d); changed();
      if (enabled) token().then(function (s) { if (s) call('/rest/v1/progress?lesson_id=eq.' + encodeURIComponent(id), { method: 'DELETE' }, s.access_token); }).catch(function () {});
    },
    // ticks that are not lessons (skills, projects, plans): saved and synced the same way, without a message
    mark: function (id, on) {
      if (enabled && !getSession()) {   // a tick needs an account. The choice of a path is only remembered in this browser
        if (!/^@sepath/.test(id)) { if (window.CNSign) window.CNSign.open({ title: 'Sign in to save this', text: 'It is free and takes a few seconds. Then your ticks are saved on every device.' }); changed(); } return;
      }
      if (!on) return window.CNProgress.unmark(id);
      var d = getDone(); if (d[id]) return; d[id] = Date.now(); setDone(d); changed(); pushIds([id]);
    },
    session: getSession,
    signUp: function (email, password, name) {
      return call('/auth/v1/signup?redirect_to=' + encodeURIComponent(back()), { method: 'POST', body: { email: email, password: password, data: { name: name || '' } } }).then(function (j) {
        if (j && j.access_token) { saveSession(j); return sync().then(function () { return { signedIn: true }; }); }
        var u = (j && j.user) || j; if (u && Array.isArray(u.identities) && !u.identities.length) throw new Error('User already registered');   // Supabase says nothing and sends no email when the address is known
        return { signedIn: false, needsEmail: true };
      });
    },
    signIn: function (email, password) {
      return call('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: email, password: password } }).then(function (j) { saveSession(j); changed(); return sync(); });
    },
    // Google gives an ID token; Supabase checks it and the nonce, then opens a session
    signInGoogle: function (idToken, nonce) {
      var b = { provider: 'google', id_token: idToken }; if (nonce) b.nonce = nonce;
      return call('/auth/v1/token?grant_type=id_token', { method: 'POST', body: b }).then(function (j) { saveSession(j); changed(); return sync(); });
    },
    settings: function () { return call('/auth/v1/settings').then(function (j) { return { google: !!(j && j.external && j.external.google) }; }); },
    recover: function (email) { return call('/auth/v1/recover?redirect_to=' + encodeURIComponent(back()), { method: 'POST', body: { email: email } }); },
    setPassword: function (password) { return token().then(function (s) { return call('/auth/v1/user', { method: 'PUT', body: { password: password } }, s && s.access_token); }); },
    fromLink: fromLink,
    // Signing out: save what is not online yet, end the session on the server, and leave nothing personal in this browser.
    signOut: function (everywhere) {
      var s = getSession(); if (!s) return Promise.resolve();
      var saved = Promise.race([load().then(function () { return true; }), new Promise(function (ok) { setTimeout(function () { ok(false); }, 2500); })]).catch(function () { return false; });
      return saved.then(function (ok) {
        s = getSession() || s; lsDel(SKEY); if (ok) wipe(); changed();   // offline: the lessons stay here, marked with their owner
        return call('/auth/v1/logout?scope=' + (everywhere ? 'global' : 'local'), { method: 'POST' }, s.access_token).catch(function () { /* the session ends by itself */ });
      });
    },
    // badges: the database checks that every lesson of the course is finished before it gives a number
    claimBadge: function (course, name) { return load().then(token).then(function (s) { return rpc('claim_badge', { p_course: course, p_name: name }, s && s.access_token); }).then(function (j) { return typeof j === 'string' ? j : (j && j.id) || ''; }); },
    badge: enabled ? function (id) { return rpc('get_badge', { p_id: id }).then(function (r) { return Array.isArray(r) ? r[0] || null : r; }); } : null,
    deleteAccount: function () { return token().then(function (s) { if (!s) throw new Error('Please sign in again first.'); return rpc('delete_me', {}, s.access_token); }).then(function () { lsDel(SKEY); wipe(); changed(); }); },
    // questions to the database. guest: true for the few that work without an account
    ask: function (name, body, guest) { if (!enabled) return Promise.reject(new Error('Accounts are not switched on yet.')); return token().then(function (s) { if (!s && !guest) throw new Error('Please sign in first.'); return rpc(name, body, s && s.access_token); }); },
    plan: plan, askPlan: askPlan,
    joinCollege: function (code) { return token().then(function (s) { if (!s) throw new Error('Please sign in first.'); return rpc('join_college', { p_code: code }, s.access_token).then(function (j) { if (j && j.error) throw new Error(j.error); return setPlan(j, s); }); }); },
    sync: sync
  };
  // Members of a college plan: once a minute, while the page is open and used, the time is counted for the college dashboard. Nobody else is counted
  var moved = Date.now(); ['pointerdown', 'pointermove', 'keydown', 'scroll'].forEach(function (x) { window.addEventListener(x, function () { moved = Date.now(); }, { passive: true, capture: true }); });
  function here() { var p = plan(), r = (document.getElementById('acct-slot') || document.body).getAttribute('data-root') || './'; if (!p || !p.college || !p.college_on || p.teacher || document.hidden || Date.now() - moved > 24e4) return; token().then(function (s) { if (s) return rpc('here', { p_place: location.href.split(/[?#]/)[0].slice(new URL(r, location.href).href.length).replace(/\.html$|\/$/, '').toLowerCase() }, s.access_token); }).catch(function () { /* the next minute */ }); }
  if (enabled) { setTimeout(here, 4000); setInterval(here, 6e4); }
  window.CNProgress.ready = sync(); askPlan();
  document.addEventListener('cn:progress', function () { if (getSession() && !plan()) askPlan(); });
})();
