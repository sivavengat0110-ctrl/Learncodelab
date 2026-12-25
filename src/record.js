// Developer tool. Runs the finished code of "checked" lessons with the real compiler or library on this machine
// and saves what it prints, so learners can see the true output.  Usage: PY=/path/to/python node src/record.js
const { spawnSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const { COURSES } = require('./data');
const PY = process.env.PY || 'python3';
const out = {}, failed = [];
const sh = (cmd, args, cwd) => spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout: 180000, env: Object.assign({}, process.env, { TF_CPP_MIN_LOG_LEVEL: '3', CUDA_VISIBLE_DEVICES: '-1', KERAS_BACKEND: 'tensorflow', PORT: undefined }) });
const RUN = {
  java: (f, d) => { const r = sh('javac', [f], d); return r.status ? r : sh('java', ['Main'], d); },
  'c++': (f, d) => { const r = sh('g++', ['-std=c++17', '-Wall', f, '-o', 'a.out'], d); return r.status ? r : sh('./a.out', [], d); },
  c: (f, d) => { const r = sh('gcc', ['-std=c11', '-Wall', f, '-o', 'a.out'], d); return r.status ? r : sh('./a.out', [], d); },
  go: (f, d) => sh('go', ['run', f], d),
  rust: (f, d) => { const r = sh('rustc', ['-A', 'dead_code', f, '-o', 'a.out'], d); return r.status ? r : sh('./a.out', [], d); },
  javascript: (f, d) => sh('node', [f], d),
  bash: (f, d) => sh('bash', [f], d),
  python: (f, d) => sh(PY, [f], d)
};
const PYTHON_OK = new Set(['data/polars', 'rag/langchain', 'vector-db/qdrant', 'tensorflow/first-model', 'tensorflow/compile-and-fit', 'tensorflow/overfitting', 'tensorflow/save-and-serve']);
const ONLY = process.env.ONLY && process.env.ONLY.split(',');
if (ONLY) Object.assign(out, require('./outputs.json'));
for (const c of COURSES.filter((c) => !c.soft)) for (const l of c.lessons) {
  if (ONLY && !ONLY.includes(c.id)) continue;
  const tag = c.id + '/' + l.slug, mode = l.mode || c.mode;
  let kind = null, file = c.file || 'main.txt';
  if (c.id === 'c') { kind = 'c'; file = 'main.c'; }
  else if (mode !== 'remote') continue;
  else if (RUN[c.runtime] && c.runtime !== 'none') kind = c.runtime;
  else if (c.id === 'bash') { kind = 'bash'; file = 'main.sh'; }
  else if (PYTHON_OK.has(tag)) { kind = 'python'; file = 'main.py'; }
  if (!kind) continue;
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'rec-'));
  for (const which of ['starter', 'solution']) {
    if (c.id === 'c' && which === 'starter') continue;
    fs.writeFileSync(path.join(d, file), l[which]);
    const r = RUN[kind](file, d), text = ((r.stdout || '') + (r.status ? r.stderr || '' : '')).trimEnd();
    if (which === 'solution') { if (r.status) failed.push(tag + ' ' + text.slice(-400) + (r.error || '')); else if (mode === 'remote') out[tag] = text; if (l.out && !l.out.test(text)) failed.push(tag + ' output does not match: ' + text); }
    else if (r.status && !/variables-and-types|channels/.test(tag)) console.log('note: starter of', tag, 'stops with an error:', text.slice(-160).replace(/\n/g, ' '));
  }
  fs.rmSync(d, { recursive: true, force: true });
}
fs.writeFileSync(path.join(__dirname, 'outputs.json'), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out).length + ' outputs recorded'); failed.forEach((x) => console.log('FAILED', x));
process.exit(failed.length ? 1 : 0);
