// Courses written as plain text files in src/lessons/. One file can hold many courses.
//   @@@ id | name | badge | mode | editor language | file | tagline | description
//   === slug | title | description | mode=... (optional)
//   More lessons for a course that exists:  @@@ id | - | mid=slug | adv=slug   (the old lessons from "slug" on are intermediate / advanced)
//   and the 4th field of a lesson line is its level: b (basics), m (intermediate) or a (advanced).
//   --- add   = the solution is the starter plus this text.   --- swap = the solution is the starter with changes: old ==> new, many changes with ====
//   lesson text ... then these parts, each on its own line:  --- quiz  --- start  --- task  --- solve  --- expect out|code  --- shows
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '../lessons');
const out = [];
// short names for the script lines that every React, Vue ... lesson starts with
const CDN = 'https://cdn.jsdelivr.net/npm/', tag = (x) => '<script src="' + CDN + x + '"></script>';
const SHORT = { react: '<div id="root"></div>\n' + [tag('react@18.3.1/umd/react.development.js'), tag('react-dom@18.3.1/umd/react-dom.development.js'), tag('@babel/standalone@7.25.6/babel.min.js')].join('\n'), router: ['@remix-run/router@1.21.0/dist/router.umd.min.js', 'react-router@6.28.0/dist/umd/react-router.production.min.js', 'react-router-dom@6.28.0/dist/umd/react-router-dom.production.min.js'].map(tag).join('\n'), tsx: '<script>Babel.registerPreset("tsx", { presets: [[Babel.availablePresets.typescript, { allExtensions: true, isTSX: true }], Babel.availablePresets.react] });</script>', reacttest: ['<script>window.ReactDOMClient = ReactDOM;</script>', tag('react-dom@18.3.1/umd/react-dom-test-utils.development.js'), tag('@testing-library/react@14.3.1/dist/@testing-library/react.pure.umd.min.js')].join('\n'), vue: tag('vue@3.5.13/dist/vue.global.prod.js'), tailwind: tag('@tailwindcss/browser@4.1.13/dist/index.global.js'), bootstrap: '<link rel="stylesheet" href="' + CDN + 'bootstrap@5.3.3/dist/css/bootstrap.min.css">', bootstrapjs: tag('bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js'), jquery: tag('jquery@3.7.1/dist/jquery.min.js') };
const full = (t) => t.replace(/^%%(\w+)$/gm, (m, k) => { if (!SHORT[k]) throw new Error('unknown short name ' + m); return SHORT[k]; });
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.txt')).sort()) {
  for (const block of fs.readFileSync(path.join(dir, f), 'utf8').split(/^@@@ /m).slice(1)) {
    const parts = block.split(/^=== /m);
    const [id, name, badge, mode, lang, file, tagline, desc] = parts[0].split('\n')[0].split('|').map((x) => x.trim()), up = name === '-' && !/^-$/.test(file || '');
    const marks = up ? Object.fromEntries([badge, mode].filter(Boolean).map((x) => x.split('='))) : null;
    if (!desc && !up) throw new Error(f + ': course line of ' + id + ' needs 8 parts');
    const lessons = parts.slice(1).map((p) => {
      const nl = p.indexOf('\n'), head = p.slice(0, nl).split('|').map((x) => x.trim()), sec = p.slice(nl + 1).split(/^--- (quiz|start|task|solve|add|swap|expect|shows)([^\n]*)\n/m);
      const l = { slug: head[0], title: head[1], desc: head[2], body: sec[0].trim() }, where = id + '/' + head[0];
      if (!l.desc) throw new Error(where + ': the lesson line needs a slug, a title and a description');
      head.slice(3).forEach((kv) => { if (/^[bma]$/.test(kv)) { l.level = 'bma'.indexOf(kv) + 1; return; } const [k, v] = kv.split('='); l[k] = v; });
      for (let i = 1; i < sec.length; i += 3) {
        const k = sec[i], arg = sec[i + 1].trim(), text = sec[i + 2].replace(/\s+$/, '');
        if (k === 'start') l.starter = full(text);
        else if (k === 'solve') l.solution = full(text);
        else if (k === 'add') l.solution = l.starter + '\n' + text;
        else if (k === 'swap') {
          l.solution = l.starter;
          text.split(/\n====\n/).forEach((ch) => { const [a, b] = ch.split(/\n==>\n?/); if (l.solution.split(a).length !== 2) throw new Error(where + ': swap text must be there exactly once: ' + a); l.solution = l.solution.split(a).join(b || ''); });
        } else if (k === 'task') l.task = text.trim();
        else if (k === 'shows') l.shows = text;
        else if (k === 'expect') { const m = /^\/([\s\S]+)\/([a-z]*)$/.exec(text.trim()); if (!m) throw new Error(where + ': expect needs /a rule/'); l.expect = { in: arg, re: new RegExp(m[1], m[2]) }; }
        else { const q = text.trim().split('¦').map((x) => x.trim().replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); if (q.length !== 5) throw new Error(where + ': the quiz needs 5 parts'); l.quiz = { q: q[0], o: [q[1], q[2], q[3]], a: 0, why: q[4] }; }
      }
      for (const need of ['quiz', 'starter', 'task', 'solution', 'expect']) if (!l[need]) throw new Error(where + ': "' + need + '" is missing');
      return l;
    });
    if (up) { lessons.forEach((l) => { if (!l.level) throw new Error(id + '/' + l.slug + ': say b, m or a'); }); out.push({ id, lessons, marks }); continue; }
    const course = { name, badge, mode, lang, file, tagline, desc };
    if (mode === 'remote') course.runtime = 'none';
    out.push({ id, course: file === '-' && name === '-' ? undefined : course, order: name === '-' ? undefined : lessons.map((l) => l.slug), lessons });
  }
}
module.exports = out;
