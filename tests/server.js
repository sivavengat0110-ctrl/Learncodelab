// A small web server for the tests. It only shows the files of the "site" folder.
const http = require('http'), fs = require('fs'), path = require('path');
const SITE = path.join(__dirname, '..', 'site'), TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.xml': 'text/xml', '.wasm': 'application/wasm' };
http.createServer((q, r) => {
  let f = path.join(SITE, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(SITE)) { r.writeHead(403); return r.end(); }
  if (f.endsWith(path.sep)) f = path.join(f, 'index.html');
  else if (!path.extname(f) && fs.existsSync(f + '.html')) f += '.html';   // like GitHub Pages: /python/lists opens lists.html
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end('Not found'); } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(5599, () => console.log('Test server on http://localhost:5599'));
