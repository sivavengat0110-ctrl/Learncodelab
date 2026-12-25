/* Software engineer: build your own path. The same rules are used by the site builder (first picture) and in the browser. */
(function () {
  var CHOICES = {
    lang: { title: 'Backend language', ask: 'Which language do you want for the server?', items: [
      ['python', 'Python', 'Py', 'Easiest to begin with. Also the language of AI and data.'],
      ['node', 'JavaScript', 'JS', 'One language for the page and the server.'],
      ['java', 'Java', 'Jv', 'Banks and big companies. Many jobs everywhere.'],
      ['csharp', 'C#', 'C#', 'Company software and games with Unity.'],
      ['go', 'Go', 'Go', 'Small and fast. Made for cloud services.'],
      ['php', 'PHP', 'PHP', 'Runs a large part of all websites, WordPress too.'],
      ['cpp', 'C++', 'C++', 'Games, devices and programs that must be very fast.']] },
    fw: { title: 'Framework', ask: 'Which framework?', items: [
      ['fastapi', 'FastAPI', 'API', 'Modern APIs, liked by AI teams.', 'python'], ['django', 'Django', 'Dj', 'Everything included: pages, admin, accounts.', 'python'], ['flask', 'Flask', 'FL', 'Small and simple.', 'python']] },
    front: { title: 'Frontend tool', ask: 'What do you want to build pages with?', items: [
      ['react', 'React', 'Re', 'The most jobs.'], ['angular', 'Angular', 'Ng', 'Strict and complete. Big companies.'], ['vue', 'Vue', 'Vue', 'Easy to learn and friendly.']] },
    db: { title: 'Database', ask: 'Where do you keep the data?', items: [
      ['postgres', 'PostgreSQL', 'PG', 'The best all-round choice today.'], ['mysql', 'MySQL', 'My', 'Very common in websites and PHP.'], ['mongodb', 'MongoDB', 'MDB', 'Stores documents instead of tables.']] }
  };
  var QUICK = [['Web apps, quickly', 'python.fastapi.react.postgres'], ['Big company systems', 'java.fastapi.angular.postgres'], ['One language for everything', 'node.fastapi.react.mongodb'], ['Games and devices', 'cpp.fastapi.react.mysql'], ['AI products', 'python.fastapi.react.mongodb']];
  var LANG = { python: ['python'], node: ['typescript', 'nodejs'], java: ['java'], csharp: ['csharp'], go: ['go'], php: ['php'], cpp: ['c', 'cpp'] }, SERVER = { node: ['express'], java: ['springboot'], csharp: ['dotnet'], go: [], php: [], cpp: ['networking'] };
  var JOB = { python: ['python-developer', 'Python Developer'], node: ['javascript-developer', 'JavaScript Developer'], java: ['java-developer', 'Java Developer'], csharp: ['csharp-developer', 'C# Developer'], go: ['go-developer', 'Go Developer'], php: ['php-developer', 'PHP Developer'], cpp: ['cpp-developer', 'C++ Developer'] };
  function item(k, id) { return CHOICES[k].items.filter(function (x) { return x[0] === id; })[0]; }
  function name(k, id) { return item(k, id)[1]; }
  function read(s) { var p = String(s || '').split('.'), o = {}; ['lang', 'fw', 'front', 'db'].forEach(function (k, i) { o[k] = item(k, p[i]) ? p[i] : CHOICES[k].items[0][0]; }); return o; }
  function write(c) { return [c.lang, c.fw, c.front, c.db].join('.'); }
  // [title, why, [course ids], fixed or chosen]
  function stages(c) {
    var ln = name('lang', c.lang), server = c.lang === 'python' ? [c.fw] : SERVER[c.lang];
    return [
      ['Foundations', 'The same for everyone. Every web page is made of these, and every team uses Git.', ['html', 'css', 'javascript', 'git'], ''],
      [ln + ', and how to solve problems', 'Your main language. Then clean code, and the exercises that interviews ask for.', LANG[c.lang].concat(c.lang === 'cpp' ? ['dsa'] : ['oop', 'dsa']), 'lang'],
      ['Data with ' + name('db', c.db), (c.db === 'mongodb' ? 'SQL first, because every company uses it. Then your document database.' : 'SQL first. It works in every database. Then the special strengths of ' + name('db', c.db) + '.'), ['sql', c.db], 'db'],
      [c.lang === 'cpp' ? 'Systems and servers' : 'The server' + (server.length ? ' with ' + (c.lang === 'python' ? name('fw', c.fw) : { express: 'Express', springboot: 'Spring Boot', dotnet: 'ASP.NET Core' }[server[0]] || ln) : ' with ' + ln), 'Connect pages and data: addresses, rules, sign-in.', server.concat(['rest-api', 'auth']), 'lang'],
      ['The page with ' + name('front', c.front), 'Apps with many parts that change without loading again.', (c.lang === 'node' ? [] : ['typescript']).concat([c.front]), 'front'],
      ['Bring it to people', 'Tests, containers and automatic publishing. This is what makes you different from others who only did courses.', ['testing', 'docker', 'cicd', 'system-design'], '']
    ];
  }
  function courses(c) { var seen = {}; return stages(c).reduce(function (a, s) { return a.concat(s[2]); }, []).filter(function (x) { return seen[x] ? false : (seen[x] = true); }); }
  var API = { CHOICES: CHOICES, QUICK: QUICK, JOB: JOB, read: read, write: write, stages: stages, courses: courses, name: name };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }

  /* ---------- in the browser ---------- */
  var box = document.getElementById('se'), P = window.CNProgress; if (!box) return;
  var INFO = JSON.parse(document.getElementById('se-data').textContent);   // id: [name, tagline, lessons, badge]
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function marks() { return P ? P.get() : {}; }
  function saved() { var k = Object.keys(marks()).filter(function (x) { return x.indexOf('@sepath/') === 0; })[0]; if (k) return k.slice(8); try { return localStorage.getItem('cn:sepath'); } catch (e) { return ''; } }
  var now = read(new URLSearchParams(location.search).get('path') || saved()), road = $('#se-road'), calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lessons(id) { var d = marks(), n = 0; Object.keys(d).forEach(function (k) { if (k.indexOf(id + '/') === 0) n++; }); return n; }
  function knows(id) { return !!marks()['@know/' + id]; }

  function draw(first) {
    $$('input[type=radio]', box).forEach(function (i) { i.checked = now[i.name.slice(3)] === i.value; });
    $('[data-k="fw"]', box).hidden = now.lang !== 'python';
    var old = {}; $$('[data-id]', road).forEach(function (e) { old[e.getAttribute('data-id')] = e.getBoundingClientRect().top; });
    var had = $$('[data-id]', road).length > 0, total = 0, done = 0, left = 0, next = null, seen = {};
    road.innerHTML = stages(now).map(function (s, i) {
      var all = true, rows = s[2].filter(function (id) { return seen[id] ? false : (seen[id] = true); }).map(function (id) {
        var c = INFO[id], n = Math.min(c[2], lessons(id)), k = knows(id), full = n >= c[2]; total += c[2]; done += k ? c[2] : n; if (!k) left += c[2] - n; if (!k && !full) { all = false; if (!next) next = [id, c, n]; }
        return '<li data-id="' + id + '" class="' + (full ? 'full' : k ? 'known' : '') + '"><a href="../' + id + '/index.html"><span class="badge" aria-hidden="true">' + esc(c[3]) + '</span><span><b>' + esc(c[0]) + '</b><small>' + (full ? 'Finished' : k ? 'You know this already' : n ? n + ' of ' + c[2] + ' lessons done' : c[2] + ' lessons') + '</small></span></a>' + (full ? '' : '<label class="know"><input type="checkbox" data-know="' + id + '"' + (k ? ' checked' : '') + '><span>I know this</span></label>') + '</li>';
      }).join('');
      return '<li class="' + (all ? 'complete' : '') + '"><div class="stage-info"><h3>' + (i + 1) + '. ' + esc(s[0]) + '</h3><p>' + esc(s[1]) + '</p><span class="se-tag ' + (s[3] ? 'own' : '') + '">' + (s[3] ? 'Your choice' : 'Same for everyone') + '</span></div><ul class="se-list">' + rows + '</ul></li>';
    }).join('');
    if (!first && had && !calm) $$('[data-id]', road).forEach(function (e) { var a = old[e.getAttribute('data-id')], b = e.getBoundingClientRect().top; if (a === undefined) e.classList.add('fresh'); else if (Math.abs(a - b) > 2 && e.animate) e.animate([{ transform: 'translateY(' + (a - b) + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,.8,.24,1)' }); });
    var hours = Math.max(1, Math.round(left / 6)), pct = total ? Math.round(done / total * 100) : 0;
    $('#se-now').textContent = [name('lang', now.lang)].concat(now.lang === 'python' ? [name('fw', now.fw)] : [], [name('front', now.front), name('db', now.db)]).join(' \u00b7 ');
    $('#se-sum').innerHTML = '<div><b>' + courses(now).length + '</b> courses</div><div><b>' + left + '</b> lessons to go</div><div><b>' + (left ? 'about ' + hours : 0) + '</b> hours</div>';
    $('#se-bar i').style.width = pct + '%'; $('#se-bar + span').textContent = pct + '% ready';
    var go = $('#se-go'); go.href = next ? '../' + next[0] + '/index.html' : '../dashboard.html'; go.firstChild.textContent = next ? (next[2] ? 'Continue with ' : 'Start with ') + next[1][0] + ' ' : 'See my badges ';
    var j = JOB[now.lang]; $('#se-jobs').innerHTML = [['full-stack-developer', 'Full Stack Developer'], j, ['backend-developer', 'Backend Developer'], ['frontend-developer', 'Frontend Developer']].map(function (x) { return '<a class="btn small" href="' + x[0] + '.html">' + x[1] + '</a>'; }).join('');
    $$('[data-quick]', box).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-quick') === write(now) ? 'true' : 'false'); });
    var g = $('#se-goal'), on = !!marks()['@goal/software-engineer']; g.setAttribute('aria-pressed', on ? 'true' : 'false'); g.textContent = on ? 'This is my goal \u2713' : 'Make this my goal';
  }
  function keep() {
    var v = write(now); try { localStorage.setItem('cn:sepath', v); localStorage.setItem('cn:secourses', JSON.stringify(courses(now))); } catch (e) { /* storage blocked */ }
    if (P) { Object.keys(marks()).forEach(function (k) { if (k.indexOf('@sepath/') === 0 && k !== '@sepath/' + v) P.unmark(k); }); P.mark('@sepath/' + v, true); }
  }
  box.addEventListener('change', function (e) {
    var t = e.target; if (t.type === 'radio') { now[t.name.slice(3)] = t.value; keep(); draw(); return; }
    var id = t.getAttribute('data-know'); if (id && P) { P.mark('@know/' + id, t.checked); draw(); var again = $('[data-know="' + id + '"]', road); if (again) again.focus(); }
  });
  $$('[data-quick]', box).forEach(function (b) { b.addEventListener('click', function () { now = read(b.getAttribute('data-quick')); keep(); draw(); }); });
  $('#se-goal').addEventListener('click', function () { if (!P) return; var on = !!marks()['@goal/software-engineer']; Object.keys(marks()).forEach(function (k) { if (k.indexOf('@goal/') === 0) P.unmark(k); }); keep(); if (!on) P.mark('@goal/software-engineer', true); draw(); });
  $('#se-share').addEventListener('click', function () { var u = location.origin + location.pathname + '?path=' + write(now); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { document.dispatchEvent(new CustomEvent('cn:toast', { detail: 'Link to this path copied.' })); }, function () { window.prompt('Copy this link:', u); }); });
  draw(true); var t0 = JSON.stringify(marks()); document.addEventListener('cn:progress', function () { var t = JSON.stringify(marks()); if (t === t0) return; t0 = t; var s = saved(); if (s && !new URLSearchParams(location.search).get('path')) now = read(s); draw(); });
})();
