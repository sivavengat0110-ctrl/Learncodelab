// Developer tool: runs one program in assets/lab.js outside the browser.  node src/labrun.js <node|mongo|redis> <file>
const fs = require('fs'), path = require('path'), A = path.join(__dirname, '../assets/');
const [mode, file] = process.argv.slice(2);
const real = process.stdout.write.bind(process.stdout);
global.self = global; global.console = Object.assign({}, console);
let bad = false;
self.postMessage = (m) => { if (m.type === 'done') process.exit(bad ? 1 : 0); if (m.type === 'err' && mode !== 'redis') bad = true; real(m.text); };
self.importScripts = (f) => (0, eval)(fs.readFileSync(f, 'utf8'));
process.on('unhandledRejection', (r) => { if (self.onunhandledrejection) self.onunhandledrejection({ reason: r, preventDefault() {} }); });
(0, eval)(fs.readFileSync(A + 'lab.js', 'utf8'));
self.onmessage({ data: { mode, code: fs.readFileSync(file, 'utf8'), base: A } });
