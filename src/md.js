// Tiny markdown-like helper so lessons are easy to write.
//   blank line = new paragraph      ## Heading        - bullet        1. numbered item
//   Animations:  @@talk A, B, C  then lines "A > B | message | caption" (or "A | message | caption"), then @@end
//                @@trace  then code, a line ---, lines "line number | a=1, b=2 | caption | output so far", then @@end
//                @@steps  then lines "box | caption", then @@end
//                @@look   then HTML, a line ---, lines "CSS | caption" (the CSS changes the HTML while you watch), then @@end
//                @@look   without ---: lines "HTML | caption" (code on the left, what the browser shows on the right)
//   ~~~ ... ~~~  = code block       [[code]] = inline code      **bold**
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inline(s) {
  const codes = [];
  let t = String(s).replace(/\[\[([\s\S]+?)\]\](?!\])/g, (m, a) => { codes.push('<code>' + esc(a) + '</code>'); return '\u0000' + (codes.length - 1) + '\u0000'; });
  t = esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  return t.replace(/\u0000(\d+)\u0000/g, (m, n) => codes[+n]);
}

function anim(kind, names, rows) {
  const cut = (r) => r.split(' | ').map((x) => x.trim()), d = { kind };
  if (kind === 'trace') {
    const k = rows.indexOf('---'); if (k < 1) throw new Error('trace needs ---: ' + rows[0]);
    d.code = rows.slice(0, k);
    d.frames = rows.slice(k + 1).filter((r) => r.trim()).map((r) => { const [ln, v, cap, o] = cut(r); if (!cap || +ln > d.code.length) throw new Error('bad trace line: ' + r); return { ln: +ln, v: v === '-' ? '' : v, cap, out: o }; });
  } else if (kind === 'steps') {
    const r2 = rows.filter((r) => r.trim()).map((r) => { const at = r.lastIndexOf(' | '); return at < 0 ? [r] : [r.slice(0, at).trim(), r.slice(at + 3).trim()]; }); d.names = r2.map((r) => r[0]);
    d.frames = r2.map((r, n) => { if (!r[1]) throw new Error('bad step: ' + r[0]); return { on: n, cap: r[1] }; });
  } else if (kind === 'look') {
    const k = rows.indexOf('---'), last = (r) => { const at = r.lastIndexOf(' | '); if (at < 1) throw new Error('bad look line: ' + r); return [r.slice(0, at).trim().replace(/\\n/g, '\n'), r.slice(at + 3).trim()]; };
    if (k > 0) d.html = rows.slice(0, k).join('\n');
    d.frames = rows.slice(k + 1).filter((r) => r.trim()).map((r) => { const [code, cap] = last(r); return { code: d.html ? code.replace(/\} (?=(?!to\b|from\b|\d)[^{}]+\{)/g, '}\n') : code, cap }; });
  } else {
    d.names = names;
    d.frames = rows.filter((r) => r.trim()).map((r) => {
      const [who, msg, cap] = cut(r), [a, b] = who.split('>').map((x) => names.indexOf(x.trim())); if (a < 0 || b < 0 || !cap) throw new Error('bad talk line: ' + r);
      return b === undefined ? { on: a, msg: msg === '-' ? '' : msg, cap } : { on: b, w: [Math.min(a, b), Math.max(a, b)], dir: b < a ? -1 : 1, msg, cap };
    });
  }
  return '<div class="anim" data-anim="' + kind + '" data-frames="' + esc(JSON.stringify(d)).replace(/"/g, '&quot;') + '"><ol class="anim-text">' + d.frames.map((f) => '<li>' + esc(f.cap) + '</li>').join('') + '</ol></div>';
}

function md(src) {
  const lines = String(src).replace(/^\n+|\s+$/g, '').split('\n');
  const out = [];
  let i = 0;
  const special = /^(~~~|## |- |\d+\. |@@)/;
  while (i < lines.length) {
    const l = lines[i];
    if (l.startsWith('~~~')) {
      const code = []; i++;
      while (i < lines.length && !lines[i].startsWith('~~~')) { code.push(lines[i]); i++; }
      i++;
      out.push('<pre><code>' + esc(code.join('\n')) + '</code></pre>');
    } else if (/^@@(talk|trace|steps|look)\b/.test(l)) {
      const kind = l.slice(2).split(' ')[0], names = l.slice(2 + kind.length).split(',').map((x) => x.trim()).filter(Boolean), rows = []; i++;
      while (i < lines.length && lines[i] !== '@@end') rows.push(lines[i++]);
      if (i >= lines.length) throw new Error('animation without @@end: ' + rows[0]);
      i++;
      out.push(anim(kind, names, rows));
    } else if (l.startsWith('@@anim ')) {
      out.push('<div class="anim" data-anim="' + l.slice(7).trim() + '"><p class="anim-noscript">Animation needs JavaScript.</p></div>'); i++;
    } else if (l.startsWith('## ')) {
      out.push('<h2>' + inline(l.slice(3)) + '</h2>'); i++;
    } else if (/^- /.test(l)) {
      const it = [];
      while (i < lines.length && /^- /.test(lines[i])) { it.push('<li>' + inline(lines[i].slice(2)) + '</li>'); i++; }
      out.push('<ul>' + it.join('') + '</ul>');
    } else if (/^\d+\. /.test(l)) {
      const it = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) { it.push('<li>' + inline(lines[i].replace(/^\d+\. /, '')) + '</li>'); i++; }
      out.push('<ol>' + it.join('') + '</ol>');
    } else if (l.trim() === '') {
      i++;
    } else {
      const p = [];
      while (i < lines.length && lines[i].trim() !== '' && !special.test(lines[i])) { p.push(lines[i]); i++; }
      out.push('<p>' + inline(p.join(' ')) + '</p>');
    }
  }
  return out.join('\n');
}

// Animations kept in their own files (src/anims/*.txt):  "== course/lesson", then an @@ block, or just the lines of @@steps.
// They are placed behind the first code of the lesson, or behind its first paragraph.
function addAnims(courses, dir) {
  const fs = require('fs'), path = require('path'), done = new Set(); let n = 0;
  fs.readdirSync(dir).filter((f) => f.endsWith('.txt')).sort().forEach((f) => fs.readFileSync(path.join(dir, f), 'utf8').split(/^== /m).slice(1).forEach((b) => {
    const nl = b.indexOf('\n'), id = b.slice(0, nl).trim(), text = b.slice(nl + 1).trim(), [c, l] = id.split('/'), lesson = (courses.find((x) => x.id === c) || { lessons: [] }).lessons.find((x) => x.slug === l);
    if (!lesson) throw new Error(f + ': no lesson ' + id); if (done.has(id)) return; done.add(id); if (/class="anim"/.test(lesson.body)) return;
    const html = md(text.startsWith('@@') ? text : '@@steps\n' + text + '\n@@end'), at = lesson.body.indexOf('</pre>'), p = lesson.body.indexOf('</p>');
    const pos = at > 0 && at < 1800 ? at + 6 : p > 0 ? p + 4 : 0; lesson.body = lesson.body.slice(0, pos) + '\n' + html + '\n' + lesson.body.slice(pos); n++;
  }));
  return n;
}
module.exports = { md, inline, esc, addAnims };
