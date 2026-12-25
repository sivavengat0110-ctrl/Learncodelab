/* Code editor loader.
   Uses Monaco (the editor inside VS Code) from a CDN. If it cannot load,
   falls back to a plain textarea so the page still works. */
(function () {
  var MONACO = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.0/min/vs';

  window.createEditor = function (el, lang, value, onRun) {
    return new Promise(function (resolve) {
      var done = false;

      function fallback() {
        if (done) return;
        done = true;
        var ta = document.createElement('textarea');
        ta.className = 'fallback-editor';
        ta.value = value;
        ta.spellcheck = false;
        ta.setAttribute('aria-label', 'Code editor');
        ta.addEventListener('keydown', function (e) {
          if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun(); }
          if (e.key === 'Tab' && !e.shiftKey) {
            e.preventDefault();
            var s = ta.selectionStart, end = ta.selectionEnd;
            ta.value = ta.value.slice(0, s) + '  ' + ta.value.slice(end);
            ta.selectionStart = ta.selectionEnd = s + 2;
          }
        });
        el.innerHTML = '';
        el.appendChild(ta);
        resolve({
          get: function () { return ta.value; },
          set: function (v) { ta.value = v; },
          go: function (n) { var l = ta.value.split('\n'), a = l.slice(0, n - 1).join('\n').length + (n > 1 ? 1 : 0); ta.focus(); ta.setSelectionRange(a, a + (l[n - 1] || '').length); },
          mark: function () {}
        });
      }

      var timer = setTimeout(fallback, 6000);
      window.MonacoEnvironment = {
        getWorkerUrl: function () {
          return 'data:text/javascript;charset=utf-8,' + encodeURIComponent(
            "self.MonacoEnvironment={baseUrl:'" + MONACO.replace(/vs$/, '') + "'};importScripts('" + MONACO + "/base/worker/workerMain.js');"
          );
        }
      };

      var s = document.createElement('script');
      s.src = MONACO + '/loader.js';
      s.onerror = function () { clearTimeout(timer); fallback(); };
      s.onload = function () {
        try {
          window.require.config({ paths: { vs: MONACO } });
          window.require(['vs/editor/editor.main'], function () {
            if (done) return;
            done = true;
            clearTimeout(timer);
            window.monaco.editor.defineTheme('lcl', { base: 'vs-dark', inherit: true, rules: [
              { token: 'comment', foreground: '7d7d8b' }, { token: 'keyword', foreground: '8fb0ff' }, { token: 'string', foreground: '9fdcb8' }, { token: 'number', foreground: 'f3c98b' }, { token: 'tag', foreground: '8fb0ff' }, { token: 'attribute.name', foreground: 'c5cffc' }, { token: 'attribute.value', foreground: '9fdcb8' }
            ], colors: { 'editor.background': '#111a33', 'editorLineNumber.foreground': '#5a64a0', 'editorLineNumber.activeForeground': '#cdd6ff', 'editor.lineHighlightBackground': '#18233f', 'editor.lineHighlightBorder': '#00000000' } });
            var ed = window.monaco.editor.create(el, {
              value: value, language: lang, theme: 'lcl', minimap: { enabled: false },
              fontSize: 14, lineNumbersMinChars: 3, automaticLayout: true, scrollBeyondLastLine: false,
              tabSize: /^(python|java|c|cpp|csharp|rust|php|swift|go)$/.test(lang) ? 4 : 2, padding: { top: 14 }, fontFamily: '"Geist Mono", "JetBrains Mono", Menlo, Consolas, monospace', renderLineHighlight: 'line', overviewRulerLanes: 0, scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 }, wordWrap: 'on'
            });
            ed.addCommand(window.monaco.KeyMod.CtrlCmd | window.monaco.KeyCode.Enter, onRun);
            var marks = ed.createDecorationsCollection ? ed.createDecorationsCollection([]) : null;
            resolve({
              get: function () { return ed.getValue(); },
              set: function (v) { ed.setValue(v); },
              go: function (n) { ed.revealLineInCenterIfOutsideViewport(n); ed.setPosition({ lineNumber: n, column: ed.getModel().getLineMaxColumn(n) }); ed.focus(); },
              mark: function (n) {   // colours the line that the coach talks about; 0 takes the colour away
                if (!marks) return; if (!n) return marks.clear(); marks.set([{ range: new window.monaco.Range(n, 1, n, 1), options: { isWholeLine: true, className: 'coach-mark', linesDecorationsClassName: 'coach-mark-side' } }]); ed.revealLineInCenterIfOutsideViewport(n);
              }
            });
          }, function () { clearTimeout(timer); fallback(); });
        } catch (e) { clearTimeout(timer); fallback(); }
      };
      document.head.appendChild(s);
    });
  };
})();
