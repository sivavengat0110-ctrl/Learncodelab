// Runs every lesson's starter and solution through a real runtime and checks the `expect` rule.
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { COURSES } = require('./data');
const PY = process.env.PY || 'python3';
let ts = null; try { ts = require(process.env.TS_PATH || 'typescript'); } catch (e) { console.log('TypeScript is not installed here, so TypeScript lessons are only checked by their rule. (npm install typescript)'); }
const seedSrc = fs.readFileSync(path.join(__dirname, '../assets/runner.js'), 'utf8').match(/var SEED = ([\s\S]*?);\n/);
const SEED = seedSrc ? eval(seedSrc[1]) : '';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'v-'));

const PRACTICE = path.join(__dirname, '../assets/practice.py');
function run(course, code) {
  const f = path.join(tmp, 'x');
  if (course.mode === 'python') {
    // libraries that need a key or a server use the same small stand-ins as the website
    const stand = /^\s*(?:import|from)\s+(?:openai|anthropic|google|ollama|sentence_transformers|faiss|chromadb|langgraph|fastapi|mcp)\b/m.test(code);
    const head = 'import os\nos.environ["MPLBACKEND"] = "Agg"\n' + (stand ? `exec(compile(open(${JSON.stringify(PRACTICE)}).read(), "practice", "exec"), {"__name__": "practice"})\n` : '');
    fs.writeFileSync(f + '.py', head + code);
    const r = spawnSync(PY, ['-I', '-W', 'ignore', f + '.py'], { encoding: 'utf8', timeout: 20000 });
    if (/ModuleNotFoundError/.test(r.stderr || '')) return { skip: true, why: 'library not installed here' };
    return { out: (r.stdout || '') + (r.stderr || ''), ok: r.status === 0 };
  }
  if (course.mode === 'web' && course.id === 'javascript' || course.mode === 'ts' || course.mode === 'js') {
    let js = code;
    if (course.mode === 'ts') { if (!ts) return { skip: true }; js = ts.transpileModule(code, { compilerOptions: { target: 'ES2020' } }).outputText; }
    else if (course.mode === 'web') {
      if (!/<script>/.test(code) || /document\./.test(code)) return { skip: true, why: 'dom' };
      js = [...code.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
    }
    if (course.id === 'rest-api') { fs.writeFileSync(f + '.js', js); const r = spawnSync('node', ['--check', f + '.js'], { encoding: 'utf8' }); return { out: '', ok: r.status === 0, syntaxOnly: true, err: r.stderr }; }
    fs.writeFileSync(f + '.js', js);
    const r = spawnSync('node', [f + '.js'], { encoding: 'utf8', timeout: 10000 });
    return { out: (r.stdout || '') + (r.stderr || ''), ok: r.status === 0 };
  }
  if (['node', 'mongo', 'redis'].includes(course.mode)) {
    fs.writeFileSync(f + '.txt', code);
    const r = spawnSync('node', [path.join(__dirname, 'labrun.js'), course.mode, f + '.txt'], { encoding: 'utf8', timeout: 10000 });
    return { out: (r.stdout || '') + (r.stderr || ''), ok: r.status === 0 };
  }
  if (course.mode === 'c' && spawnSync('gcc', ['--version']).status === 0) {
    fs.writeFileSync(f + '.c', code);
    const b = spawnSync('gcc', ['-std=c11', f + '.c', '-o', f + '.out', '-lm'], { encoding: 'utf8' });
    if (b.status) return { out: b.stderr, ok: false };
    const r = spawnSync(f + '.out', { encoding: 'utf8', timeout: 5000 });
    return { out: r.stdout || '', ok: r.status === 0 };
  }
  if (course.mode === 'web' && /<script>/.test(code) && !/document\.(?!getElementById\("(text|app)"\))/.test(code)) {
    const js = 'const document = { getElementById: () => ({ style: {} }) };\n' + [...code.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
    fs.writeFileSync(f + '.js', js);
    const r = spawnSync('node', [f + '.js'], { encoding: 'utf8', timeout: 10000 });
    return { out: (r.stdout || '') + (r.stderr || ''), ok: r.status === 0 };
  }
  if (course.mode === 'sql') {
    // run every statement and print the rows the way the website does
    const script = `import sqlite3
c = sqlite3.connect(':memory:', isolation_level=None); c.executescript(${JSON.stringify(SEED)})
src = open(${JSON.stringify(f + '.sql')}).read(); part = ''
for ch in src + ';':
    part += ch
    if ch == ';' and sqlite3.complete_statement(part):
        if part.strip(' ;\\n'):
            cur = c.execute(part)
            if cur.description:
                rows = [[d[0] for d in cur.description]] + [['NULL' if v is None else str(v) for v in r] for r in cur]
                w = [max(len(r[i]) for r in rows) for i in range(len(rows[0]))]
                for r in rows: print(' | '.join(v.ljust(n) for v, n in zip(r, w)))
        part = ''`;
    fs.writeFileSync(f + '.sql', code); fs.writeFileSync(f + '.py', script);
    const r = spawnSync('python3', ['-I', f + '.py'], { encoding: 'utf8' });
    return { out: r.stdout + r.stderr, ok: r.status === 0 };
  }
  return { skip: true, why: course.mode };
}

let bad = 0, checked = 0, total = 0;
const ONLY = process.env.ONLY && process.env.ONLY.split(',');   // ONLY=git,docker checks just these courses
for (const co of COURSES.filter((c) => !c.soft)) {
  if (ONLY && !ONLY.includes(co.id)) continue;
  for (const l of co.lessons) {
    const c = l.mode ? Object.assign({}, co, { mode: l.mode }) : co;
    total++;
    const tag = c.id + '/' + l.slug;
    if (!l.expect) { console.log('NO EXPECT', tag); bad++; continue; }
    if (!l.solution) { console.log('no solution:', tag); }
    // 1) starter must not already pass
    // 2) solution must pass
    const test = (code) => {
      if (l.expect.in === 'code') return { pass: l.expect.re.test(code) };
      const r = run(c, code);
      if (r.skip) return { skip: true };
      if (r.syntaxOnly) return { pass: r.ok, skip: code !== l.solution };
      return { pass: r.ok && l.expect.re.test(r.out.replace(/\r/g, '')), out: r.out };
    };
    const s = test(l.starter);
    if (s.pass) { console.log('STARTER ALREADY PASSES:', tag); bad++; }
    if (l.solution) {
      const r = test(l.solution);
      if (r.skip) { console.log('skip run:', tag); continue; }
      checked++;
      if (!r.pass) { console.log('SOLUTION FAILS:', tag, JSON.stringify((r.out || '').slice(0, 300))); bad++; }
      // for code-checked lessons that run (python/ts/js), make sure the solution also runs cleanly
      if (l.expect.in === 'code' && ['python', 'ts'].includes(c.mode) || (l.expect.in === 'code' && c.mode === 'sql')) {
        const rr = run(c, l.solution);
        if (!rr.skip && !rr.ok) { console.log('SOLUTION ERRORS:', tag, (rr.out || rr.err || '').slice(0, 200)); bad++; }
      }
    }
  }
}
console.log(`\n${total} lessons, ${checked} solutions verified, ${bad} problems`);
process.exit(bad ? 1 : 0);
