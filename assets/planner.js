/* Study planner: turns the path of a job into a day-by-day plan with dates. Runs in the browser, nothing is sent anywhere. */
(function () {
  var D = window.CN_PLAN, form = document.getElementById('planner'), out = document.getElementById('plan-out');
  if (!D || !form || !out) return;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  var z = function (n) { return ('0' + n).slice(-2); }, iso = function (d) { return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
  var MIN = 20;   // minutes for one lesson with its challenge and a little practice
  var BUILD = { Beginner: 120, Intermediate: 300, Advanced: 480, Professional: 720 };
  var long = { weekday: 'short', day: 'numeric', month: 'short' }, plan = [], role = null;

  var saved = null; try { saved = JSON.parse(get('cn:plan') || 'null'); } catch (e) { /* ignore */ }
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var goal = Object.keys(window.CNProgress ? window.CNProgress.get() : {}).filter(function (k) { return k.indexOf('@goal/') === 0; })[0];
  $('p-start').value = iso(today); $('p-start').min = iso(new Date(today.getTime() - 365 * 864e5));
  if (saved) { $('p-role').value = saved.r || $('p-role').value; $('p-min').value = saved.m || '60'; $('p-days').value = saved.d || '5'; if (saved.t) $('p-time').value = saved.t; if (saved.s && saved.s >= iso(today)) $('p-start').value = saved.s; }
  else if (goal) $('p-role').value = goal.slice(6);

  function make() {
    role = D.roles.filter(function (r) { return r.id === $('p-role').value; })[0]; if (!role) return;
    var mins = +$('p-min').value, per = +$('p-days').value, s = $('p-start').value.split('-'), day = s.length === 3 ? new Date(+s[0], s[1] - 1, +s[2]) : new Date(today);
    var done = window.CNProgress ? window.CNProgress.get() : {}, tasks = [], skipped = 0, seen = {};
    role.l.forEach(function (lv) {
      lv.c.forEach(function (id) { if (seen[id]) return; seen[id] = 1; var c = D.courses[id]; c[1].forEach(function (l) { if (done[id + '/' + l[0]]) { skipped++; return; } tasks.push({ m: MIN, t: l[1], h: '../' + id + '/' + l[0] + '.html', c: c[0], id: id + '/' + l[0], lv: lv.n }); }); });
      lv.p.forEach(function (p) { var left = BUILD[lv.n]; while (left > 0) { tasks.push({ m: Math.min(left, mins), t: p, build: 1, lv: lv.n }); left -= mins; } });
    });
    var rest = { 3: [0, 2, 4, 6], 4: [0, 3, 6], 5: [0, 6], 6: [0], 7: [] }[per]; plan = [];
    var i = 0, guard = 0;
    while (i < tasks.length && guard++ < 4000) {
      if (rest.indexOf(day.getDay()) >= 0) { day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1); continue; }
      var left = mins, list = [];
      while (i < tasks.length && (tasks[i].m <= left || !list.length)) { list.push(tasks[i]); left -= tasks[i].m; i++; if (left <= 0) break; }
      plan.push({ d: day, list: list }); day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
    }
    set('cn:plan', JSON.stringify({ r: role.id, m: mins, d: per, s: $('p-start').value, t: $('p-time').value })); draw(skipped, tasks);
  }
  function draw(skipped, tasks) {
    out.innerHTML = '';
    if (!plan.length) { out.appendChild(el('p', 'big', 'You have finished every lesson of this path. Now build, and open the job checklist.')); return; }
    var end = plan[plan.length - 1].d, weeks = Math.max(1, Math.round((end - plan[0].d) / 6048e5));
    var head = el('div', 'plan-head'), txt = el('div'); txt.appendChild(el('h2', '', 'Ready on ' + end.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })));
    txt.appendChild(el('p', 'sub', 'About ' + weeks + (weeks === 1 ? ' week, ' : ' weeks, ') + plan.length + ' study days, ' + tasks.filter(function (t) { return !t.build; }).length + ' lessons and ' + role.l.reduce(function (n, l) { return n + l.p.length; }, 0) + ' projects.' + (skipped ? ' ' + skipped + ' finished lessons are left out.' : '') + ' A lesson counts as 20 minutes, with its challenge.'));
    var acts = el('div', 'cta'), ics = el('button', 'btn primary', 'Put it in my calendar'), pr = el('button', 'btn', 'Print'); ics.type = pr.type = 'button'; ics.addEventListener('click', connect); pr.addEventListener('click', function () { Array.prototype.forEach.call(out.querySelectorAll('details'), function (d) { d.open = true; }); window.print(); });
    acts.appendChild(ics); acts.appendChild(pr); head.appendChild(txt); head.appendChild(acts); out.appendChild(head);
    var months = {}, order = [];
    plan.forEach(function (p) { var k = p.d.getFullYear() + '-' + p.d.getMonth(); if (!months[k]) { months[k] = []; order.push(k); } months[k].push(p); });
    order.forEach(function (k, n) {
      var ds = months[k], box = el('details', 'week'), sum = el('summary'), sp = el('span'); box.open = n === 0;
      var names = []; ds.forEach(function (p) { p.list.forEach(function (t) { var x = t.build ? 'project' : t.c; if (names.indexOf(x) < 0) names.push(x); }); });
      sp.appendChild(el('b', '', ds[0].d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }))); sp.appendChild(el('small', '', names.slice(0, 7).join(', ') + (names.length > 7 ? ' and more' : ''))); sum.appendChild(sp); box.appendChild(sum);
      var fill = function () {
        if (box.dataset.full) return; box.dataset.full = '1'; var ol = el('ol', 'plan-days');
        ds.forEach(function (p) {
          var li = el('li'), ul = el('ul'); li.appendChild(el('time', '', p.d.toLocaleDateString('en-GB', long)));
          p.list.forEach(function (t) { var x = el('li', t.build ? 'b' : ''); if (t.build) { x.appendChild(el('span', '', 'Build: ' + t.t)); } else { var a = el('a', '', t.t); a.href = t.h; x.appendChild(a); x.appendChild(el('small', '', t.c)); } ul.appendChild(x); });
          li.appendChild(ul); ol.appendChild(li);
        });
        box.appendChild(ol);
      };
      if (n === 0) fill(); box.addEventListener('toggle', fill); out.appendChild(box);
    });
    window.addEventListener('beforeprint', function () { Array.prototype.forEach.call(out.querySelectorAll('details'), function (d) { d.open = true; }); }, { once: true });
  }
  function events() {   // every study day with a start and an end
    var t = ($('p-time').value || '19:00').split(':'), len = +$('p-min').value;
    return plan.map(function (p) { var a = new Date(p.d.getFullYear(), p.d.getMonth(), p.d.getDate(), +t[0], +t[1]), b = new Date(a.getTime() + len * 6e4), f = function (d) { return iso(d) + 'T' + z(d.getHours()) + ':' + z(d.getMinutes()) + ':00'; }; return { title: 'Study: ' + (p.list[0].build ? 'build ' + p.list[0].t : p.list[0].c), text: p.list.map(function (t) { return t.build ? 'Build: ' + t.t : t.t + '\n' + new URL(t.h, location.href).href; }).join('\n\n'), from: f(a), to: f(b) }; });
  }
  function connect() {
    var ev = events(), g = function (x) { return x.replace(/[-:]/g, ''); }, D = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], days = plan.slice(0, 14).map(function (p) { return D[p.d.getDay()]; }).filter(function (x, i, a) { return a.indexOf(x) === i; }), tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* old browser */ }
    var end = plan[plan.length - 1].d, until = iso(new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1)).replace(/-/g, '') + 'T000000Z';
    window.CNCalendar.open({ events: ev, file: calendar, google: 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: 'Study: ' + role.n, dates: g(ev[0].from) + '/' + g(ev[0].to), recur: 'RRULE:FREQ=WEEKLY;BYDAY=' + days.join(',') + ';UNTIL=' + until, details: 'Your lessons for today: ' + location.href.split(/[?#]/)[0], ctz: tz || 'Asia/Kolkata' }) });
  }
  function calendar() {
    var e = function (s) { return String(s).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'); }, st = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LearnCodeLab//Study plan//EN', 'CALSCALE:GREGORIAN'];
    events().forEach(function (x, i) {
      var f = function (d) { return d.replace(/[-:]/g, ''); };
      L.push('BEGIN:VEVENT', 'UID:' + role.id + '-' + f(x.from) + '-' + i + '@learncodelab.in', 'DTSTAMP:' + st, 'DTSTART:' + f(x.from), 'DTEND:' + f(x.to), 'SUMMARY:' + e(x.title), 'DESCRIPTION:' + e(x.text), 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + e(x.title), 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    // long lines are folded, as the calendar format asks for
    var text = L.map(function (l) { var o = ''; while (l.length > 73) { o += l.slice(0, 73) + '\r\n '; l = l.slice(73); } return o + l; }).join('\r\n') + '\r\n';
    var a = el('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = 'study-plan-' + role.id + '.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); }); form.addEventListener('change', make); make();
})();
