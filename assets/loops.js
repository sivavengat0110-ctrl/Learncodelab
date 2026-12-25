/* Stops JavaScript loops that never end, so the page cannot freeze.
   Every "while (x)" and "for (a; b; c)" gets a small time check in its condition. Line numbers stay the same. */
(function () {
  var NAME = '__loop';
  var DEF = '<script>(function(){var n=0,t=0;window.' + NAME + '=function(){if((++n&511)===0){var x=performance.now();if(!t){t=x;setTimeout(function(){t=0},0)}else if(x-t>3000){t=0;throw new Error("Your loop ran for 3 seconds, so it was stopped. Is there a loop that never ends?")}}return true}})()<\/script>';
  var Async = Object.getPrototypeOf(async function () {}).constructor;
  var BEFORE_RE = /(^|[(,=:[!&|?{};+\-*%~^<>]|\b(?:return|typeof|case|in|of|delete|void|throw|new|else|do))$/;
  function guard(s) {
    var out = '', i = 0, last = '';   // last: the end of the code before this point, without spaces and comments
    function add(t) { out += t; var k = t.trim(); if (k) last = (last + (/\s$/.test(last) ? '' : '') + t).slice(-12).replace(/\s+$/, ''); }
    function str(q) { var j = i + 1; while (j < s.length && s[j] !== q && s[j] !== '\n') j += s[j] === '\\' ? 2 : 1; add(s.slice(i, j + 1)); i = j + 1; }
    function comment() { var j; if (s[i + 1] === '/') { j = s.indexOf('\n', i); if (j < 0) j = s.length; } else { j = s.indexOf('*/', i + 2); j = j < 0 ? s.length : j + 2; } out += s.slice(i, j); i = j; }
    function template() {
      add('`'); i++;
      while (i < s.length && s[i] !== '`') { if (s[i] === '\\') { out += s.slice(i, i + 2); i += 2; } else if (s[i] === '$' && s[i + 1] === '{') { out += '${'; i += 2; last = '{'; code('}'); out += '}'; i++; } else out += s[i++]; }
      add('`'); i++;
    }
    function regex() { var j = i + 1, set = false; while (j < s.length && s[j] !== '\n' && (set || s[j] !== '/')) { if (s[j] === '\\') j++; else if (s[j] === '[') set = true; else if (s[j] === ']') set = false; j++; } if (s[j] !== '/') { add('/'); i++; return; } add(s.slice(i, j + 1)); i = j + 1; }
    function code(end) {   // copies code up to the closing bracket "end"; returns the places of semicolons at this level
      var marks = [];
      while (i < s.length) {
        var c = s[i];
        if (c === end) return marks;
        if (c === '"' || c === "'") str(c); else if (c === '`') template();
        else if (c === '/' && (s[i + 1] === '/' || s[i + 1] === '*')) comment();
        else if (c === '/' && BEFORE_RE.test(last)) regex();
        else if (c === '(' || c === '[' || c === '{') { add(c); i++; code(c === '(' ? ')' : c === '[' ? ']' : '}'); if (i < s.length) { add(s[i]); i++; } }
        else if (/[A-Za-z_$]/.test(c)) {
          var w = /^[\w$]+/.exec(s.slice(i, i + 80))[0], dot = /\.$/.test(last); add(w); i += w.length;
          if (!dot && (w === 'while' || w === 'for')) loop(w);
        }
        else if (/[0-9]/.test(c)) { var d = /^[\w.]+/.exec(s.slice(i, i + 80))[0]; add(d); i += d.length; }
        else { if (c === ';') marks.push(out.length); if (/\s/.test(c)) out += c; else add(c); i++; }
      }
      return marks;
    }
    function loop(w) {
      while (i < s.length && (/\s/.test(s[i]) || (s[i] === '/' && (s[i + 1] === '/' || s[i + 1] === '*')))) { if (s[i] === '/') comment(); else out += s[i++]; }
      if (s[i] !== '(') return; add('('); i++; var from = out.length, m = code(')'); if (i >= s.length) return;   // half-typed code stays as it is
      if (w === 'while') { if (out.slice(from).trim()) out = out.slice(0, from) + NAME + '()&&(' + out.slice(from) + ')'; }
      else if (m.length === 2) { var test = out.slice(m[0] + 1, m[1]); out = out.slice(0, m[0] + 1) + (test.trim() ? NAME + '()&&(' + test + ')' : NAME + '()') + out.slice(m[1]); }
      add(')'); i++;
    }
    while (i < s.length) { code(''); if (i < s.length) { add(s[i]); i++; } }
    return out;
  }
  function safe(js) { try { var g = guard(js); new Async(g.replace(/^\s*(import|export)\b.*$/gm, '')); return g; } catch (e) { return js; } }   // if the check breaks anything, run the code untouched
  function html(doc) { return doc.replace(/(<script\b(?![^>]*\bsrc\s*=)[^>]*>)([\s\S]*?)(<\/script\s*>)/gi, function (all, a, js, b) { return /type\s*=\s*["']?(?!module|text\/javascript|application\/javascript)/i.test(a) ? all : a + safe(js) + b; }); }
  window.CNLoops = { def: DEF, js: safe, html: html };
})();
