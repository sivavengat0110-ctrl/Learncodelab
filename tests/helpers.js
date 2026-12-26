// The tests never touch your real Supabase project or a real Google account: both are played by small stand-ins here.
const base = require('@playwright/test'), crypto = require('crypto');
const expect = base.expect;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };

// Every test starts with accounts switched off, whatever is in your config.js, and fails when a page has a script error.
const test = base.test.extend({
  page: async ({ page }, use) => {
    if (process.env.TEST_ROUTES) await require(process.env.TEST_ROUTES)(page.context());   // local copies of outside files, for a computer without internet
    await page.context().route('**/assets/config.js', (r) => r.fulfill({ contentType: 'text/javascript', body: "window.CN_CONFIG={SUPABASE_URL:'',SUPABASE_KEY:'',RUNNER_URL:''}" }));
    await page.context().route('**/assets/google-id.js', (r) => r.fulfill({ contentType: 'text/javascript', body: "window.CN_GOOGLE_CLIENT_ID=''" }));
    const errors = [];   // "Illegal value for lineNumber" comes from inside the code editor (Monaco) when a test changes the text very fast. It does no harm
    page.on('pageerror', (e) => { if (/react\/(load-data|error-boundaries)|javascript\/modules/.test(page.url())) return;   // these lessons show an error on purpose
      if (!/sandboxed|so it was stopped|Illegal value for lineNumber/.test(e.message) && !/about:srcdoc/.test(e.stack || '')) errors.push(page.url() + '  ' + e.message); });
    await use(page); expect(errors, 'script errors on the page').toEqual([]);
  }
});

// Switch accounts on, with a pretend Supabase and a pretend Google. Returns what the pretend Supabase has saved.
async function accounts(page, o = {}) {
  const db = { users: { 'asha@example.com': { id: 'u1', email: 'asha@example.com', password: 'secret12', user_metadata: { name: 'Asha' } } }, rows: [], calls: [], badges: {}, plan: o.plan || {}, requests: o.requests, mail: [], doubts: [] }, c = page.context();
  const google = o.google !== false, session = (u) => ({ access_token: 'token-' + u.id, refresh_token: 'refresh-' + u.id, expires_in: 3600, user: { id: u.id, email: u.email, user_metadata: u.user_metadata } });
  await c.route('**/assets/config.js', (r) => r.fulfill({ contentType: 'text/javascript', body: "window.CN_CONFIG={SUPABASE_URL:'https://test.supabase.co',SUPABASE_KEY:'sb_publishable_test',RUNNER_URL:''}" }));
  await c.route('**/assets/google-id.js', (r) => r.fulfill({ contentType: 'text/javascript', body: `window.CN_GOOGLE_CLIENT_ID='${google ? 'test.apps.googleusercontent.com' : ''}'` }));
  await c.route('https://accounts.google.com/gsi/client', (r) => r.fulfill({ contentType: 'text/javascript', body: `
    window.google={accounts:{id:{ initialize(o){this.o=o;}, disableAutoSelect(){}, renderButton(el){const b=document.createElement('button');b.type='button';b.textContent='Continue with Google';b.style.cssText='width:100%;height:40px;border:1px solid #ccc;border-radius:4px;background:#fff';b.onclick=()=>this.o.callback({credential:'google-token|'+(this.o.nonce||'')+'|'+this.o.client_id});el.replaceChildren(b);} }}};` }));
  await c.route('https://test.supabase.co/**', (r) => {
    const q = r.request(), u = new URL(q.url()), m = q.method(), send = (json, status = 200) => r.fulfill({ status, headers: CORS, json });
    if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
    const b = q.postData() ? q.postDataJSON() : {}; db.calls.push(m + ' ' + u.pathname + u.search);
    if (q.headers().apikey !== 'sb_publishable_test') return send({ message: 'No API key' }, 401);
    if (u.pathname.endsWith('/settings')) return send({ external: { google, email: true } });
    if (u.pathname.endsWith('/signup')) { if (db.users[b.email]) return o.confirm ? send({ id: 'hidden', email: b.email, identities: [] }) : send({ msg: 'User already registered' }, 422); const n = { id: 'u' + (Object.keys(db.users).length + 1), email: b.email, password: b.password, user_metadata: b.data }; db.users[b.email] = n; return send(o.confirm ? { id: n.id, email: n.email } : session(n)); }
    if (u.pathname.endsWith('/token')) {
      const kind = u.searchParams.get('grant_type');
      if (kind === 'password') { const x = db.users[b.email]; return x && x.password === b.password ? send(session(x)) : send({ msg: 'Invalid login credentials' }, 400); }
      if (kind === 'id_token') { const [t, hashed] = String(b.id_token).split('|'); if (t !== 'google-token' || crypto.createHash('sha256').update(b.nonce || '').digest('hex') !== hashed) return send({ msg: 'Nonces mismatch' }, 400); const g = db.users['ravi@gmail.com'] = { id: 'g1', email: 'ravi@gmail.com', user_metadata: { full_name: 'Ravi Kumar' } }; return send(session(g)); }
      return send(session(Object.values(db.users)[0]));
    }
    if (u.pathname.endsWith('/user')) { const x = Object.values(db.users).find((y) => q.headers().authorization === 'Bearer token-' + y.id); if (!x) return send({ msg: 'bad token' }, 401); if (m === 'PUT') x.password = b.password; return send(session(x).user); }
    if (u.pathname.endsWith('/recover')) return send({});
    if (u.pathname.endsWith('/progress')) { if (m === 'POST') { db.rows.push(...b); return r.fulfill({ status: 201, headers: CORS, body: '' }); } if (m === 'DELETE') return send([]); return send(db.rows.map((x) => ({ lesson_id: x.lesson_id, done_at: x.done_at }))); }
    const me = Object.values(db.users).find((y) => q.headers().authorization === 'Bearer token-' + y.id);
    if (u.pathname.endsWith('/logout')) return r.fulfill({ status: 204, headers: CORS });
    if (u.pathname.endsWith('/rpc/claim_badge')) { if (!me) return send({ message: 'permission denied' }, 401); const n = db.rows.filter((x) => x.lesson_id.startsWith(b.p_course + '/')).length; if (n < 8) return send({ message: 'course is not finished' }, 400); const id = '8f3a21c4-1111-4222-8333-444455556666'; db.badges[id] = { name: b.p_name, course: b.p_course, done_on: '2026-12-24' }; return send(id); }
    // the interview practice: one college with the code KCTTEST2, one question
    const Q = { slug: 'double', title: 'Twice as much', level: 1, topic: 'Numbers', kind: 'code', sets: [] }, fn = u.pathname.split('/rpc/')[1], text = (s) => send({ message: s }, 400);
    if (fn && !me && fn !== 'get_badge' && fn !== 'send_request') return send({ message: 'permission denied' }, 401);
    if (fn === 'my_access') return send(Object.assign({ owner: false, access: false, teacher: false, college: null, college_on: false, trainer: {} }, db.plan));
    if (fn === 'join_college') { if (b.p_code !== 'KCTTEST2') return send({ error: 'This code is not right. Please check it with your teacher.' }); db.plan = { access: true, college: 'KCT', college_on: true, ends_on: '2030-01-01' }; return send(Object.assign({ owner: false, teacher: false }, db.plan)); }
    if (fn === 'iv_list') return db.plan.access ? send([Q]) : text('no access');
    if (fn === 'iv_question') return !db.plan.access ? text('no access') : b.p_slug !== 'double' ? send(null) : send(Object.assign({}, Q, { ask: 'Return `n` times **two**.', args: [['n', 'int']], ret: 'int', limits: ['n is small'], hints: ['Use *'], how: 'Multiply.', big: 'O(1)', sol: 'def solve(n):\n    return n * 2', tests: [[[2], 4], [[0], 0], [[-3], -6]], show: 1, cmp: 'exact', why: [] }));
    if (fn === 'send_request') { db.mail.push(b.p); return r.fulfill({ status: 204, headers: CORS }); }
    if (fn === 'doubts_for') return send(db.doubts); if (fn === 'add_doubt') { if (/\d{10}/.test(b.p_body)) return send({ error: 'Please leave out links, email addresses and phone numbers. This keeps everybody safe.' }); db.doubts.push({ id: db.doubts.length + 1, parent: b.p_parent, name: 'Asha', body: b.p_body, created_at: new Date().toISOString(), mine: true, votes: 0, mark: '' }); return send(db.doubts); }
    if (fn === 'college_dashboard') return db.plan.teacher ? send({ id: 'c1', role: db.plan.head ? 'head' : 'trainer', college: 'KCT', plan: 'essential', ends_on: '2030-01-01', seats: 100, code: db.plan.head ? 'KCTTEST2' : null, max_classes: 10, students: 2, active: 1, solved: 6, lessons: 4, levels: [4, 2, 0, 0], questions: [50, 49, 32, 0], none: 0, today: '2026-12-26', every: !!db.plan.head, courses: [['python', 2, 4]], topics: [['Arrays', 4, 20], ['Ratio', 2, 20]], steps: [0, 2, 0, 0, 0], best: [{ id: 's1', name: 'Asha', week: 1 }], quiet: [], quiet_all: 0, mocks: { tests: 1, people: 1, mark: 75 }, minutes: 30, minutes_before: 10, active_before: 1, waiting: 0, days: Array.from({ length: 84 }, (_, i) => [new Date(Date.UTC(2026, 11, 26) - (83 - i) * 864e5).toISOString().slice(0, 10), i % 4, i % 3, i % 2, 5]), classes: [{ id: 'k1', name: 'CSE A', code: 'CSEASTUD', trainer_code: db.plan.head ? 'CSEATRAINR' : null, students: 2, active: 1, solved: 6, lessons: 4, trainers: [] }], heads: null }) : text('only for teachers');
    if (fn === 'college_people') return send({ total: 1, rows: [{ id: 's1', name: 'Asha', email: 'asha@example.com', class_id: 'k1', class: 'CSE A', joined: '2026-12-01', solved: 6, l1: 4, l2: 2, l3: 0, l4: 0, lessons: 4, last_day: '2026-12-20', week: 1, mocks: 1, mark: 75, minutes: 30, courses: ['python'], seen: new Date().toISOString() }] });
    if (fn === 'college_live') return send({ now: new Date().toISOString(), online: 1, people: [{ id: 's1', name: 'Asha', place: 'python/loops', minutes: 9 }], feed: [{ id: 's1', name: 'Asha', what: 'python/loops', at: new Date().toISOString() }] });
    if (fn === 'college_student') return send({ name: 'Asha', email: 'asha@example.com', class: 'CSE A', now: new Date().toISOString(), seen: new Date().toISOString(), place: 'python/loops', today: '2026-12-26', last: '2026-12-26', minutes: 30, lessons: 4, solved: 6, levels: [4, 2, 0, 0], days: Array.from({ length: 84 }, (_, i) => [new Date(Date.UTC(2026, 11, 26) - (83 - i) * 864e5).toISOString().slice(0, 10), i % 4, i % 3]), courses: [['python', 4, 64, '2026-12-26']], topics: [['Arrays', 4, 20]], mocks: [['tcs', '3-4', 20, '2026-12-20']], visits: [['2026-12-26', '2026-12-26T09:00:00Z', '2026-12-26T09:30:00Z', 30]], feed: [{ what: '@iv/x', title: 'Two numbers', at: '2026-12-26T09:20:00Z' }] });
    if (fn === 'owner_email_list') return send({ rows: [], others: [] }); if (fn === 'owner_emails') { db.people = (db.people || []).concat(b.p_people); return send(b.p_people.length); } if (fn === 'here') { db.here = b.p_place; return r.fulfill({ status: 204, headers: CORS }); }
    if (fn === 'class_do' || fn === 'member_do') { db.mail.push(b); return r.fulfill({ status: 204, headers: CORS }); }
    if (fn === 'pass_seen') { db.plan.pass_new = false; return r.fulfill({ status: 204, headers: CORS }); } if (fn === 'owner_pass') { db.pass = b; return send('open'); } if (fn === 'owner_request_done') return r.fulfill({ status: 204, headers: CORS });
    if (fn === 'owner_save_college') { db.saved = b.p; return send('c1'); }
    if (fn === 'owner_overview') return db.plan.owner ? send({ people: 5, new_people: 2, questions: 1091, settings: { doubts_on: true }, colleges: [{ id: 'c1', name: 'KCT', plan: 'essential', classes: 1, code: 'KCTTEST2', teacher_code: 'KCTTEACHER', seats: 100, used: 4, teachers: 1, ends_on: '2030-01-01', active: true }], requests: db.requests || [], passes: [], trainers: [], doubts: [] }) : text('only for the owner');
    if (u.pathname.endsWith('/rpc/get_badge')) return send(db.badges[b.p_id] ? [db.badges[b.p_id]] : []);
    if (u.pathname.endsWith('/rpc/delete_me')) { if (!me) return send({ message: 'permission denied' }, 401); delete db.users[me.email]; db.rows.length = 0; db.badges = {}; return r.fulfill({ status: 204, headers: CORS }); }
    return send({}, 404);
  });
  return db;
}
const signedIn = (page) => page.addInitScript(() => { if (window.top === window) try { if (!localStorage.getItem('cn:session') && !sessionStorage.getItem('was')) { sessionStorage.setItem('was', '1'); localStorage.setItem('cn:session', JSON.stringify({ access_token: 'token-u1', refresh_token: 'refresh-u1', expires_at: Date.now() / 1000 + 3600, email: 'asha@example.com', user_id: 'u1', name: 'Asha' })); } } catch (e) { /* a preview frame */ } });
const noSideScroll = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), 'the page must not move sideways').toBeLessThanOrEqual(0);
// Finish lessons without playing them: done(page, 'docker') finishes the whole course, done(page, 'docker', 3) the first three lessons
const SITE = require('path').join(__dirname, '..', 'site'), fs = require('fs');
const order = (course) => JSON.parse(fs.readFileSync(`${SITE}/${course}/index.html`, 'utf8').match(/id="order" type="application\/json">(.*?)<\/script>/)[1]).lessons.map((l) => ({ id: course + '/' + l[0], href: `/${course}/${l[0]}.html`, title: l[1], level: l[2] }));
const done = (page, course, n) => page.addInitScript((ids) => { try { if (window.top !== window || sessionStorage.getItem('done:' + ids[0])) return; sessionStorage.setItem('done:' + ids[0], '1'); const d = JSON.parse(localStorage.getItem('cn:done') || '{}'); ids.forEach((x) => { d[x] = Date.UTC(2026, 11, 24, 12); }); localStorage.setItem('cn:done', JSON.stringify(d)); } catch (e) { /* a preview frame */ } }, order(course).slice(0, n).map((l) => l.id));
// Solve the challenge of the open lesson: write the solution into the editor and press Run
const solve = async (page) => { await expect(page.locator('#status')).toHaveText(/Ready|Done/, { timeout: 45000 }); await page.waitForFunction(() => window.monaco && monaco.editor.getEditors().length); await page.evaluate(() => monaco.editor.getEditors()[0].setValue(document.querySelector('.hint pre code').textContent)); await page.locator('#run').click(); await expect(page.locator('#result')).toHaveClass(/ ok/, { timeout: +process.env.SOLVE || 90000 }); };
module.exports = { test, expect, accounts, signedIn, noSideScroll, order, done, solve };
