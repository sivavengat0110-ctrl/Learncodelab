/* Draws the pictures of aptitude and reasoning questions. Used in the browser and, for the free lessons, when the site is built. */
(function (out) {
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  // pictures of a question: a short list of shapes. Only known shapes and numbers get through, so nothing else can come in
  function figure(f, name) {
    if (f.tab) return '<div class="fg-tab"><table><thead><tr>' + f.tab[0].map(function (x) { return '<th scope="col">' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + f.tab.slice(1).map(function (r) { return '<tr>' + r.map(function (x, i) { return i ? '<td>' + esc(x) + '</td>' : '<th scope="row">' + esc(x) + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    function n(x) { return +x || 0; } function nums(x) { return String(x).replace(/[^\d.,\s-]/g, ''); } function cl(p, x) { return ' class="' + p + String(x).replace(/\W/g, '') + '"'; }
    function one(s) { var t = s[0]; return t === 'l' || t === 'd' ? '<line x1="' + n(s[1]) + '" y1="' + n(s[2]) + '" x2="' + n(s[3]) + '" y2="' + n(s[4]) + '"' + cl('f-', t === 'd' ? 'd' : s[5]) + '/>' : t === 'r' ? '<rect x="' + n(s[1]) + '" y="' + n(s[2]) + '" width="' + n(s[3]) + '" height="' + n(s[4]) + '"' + cl('f-', s[5]) + '/>' : t === 'c' ? '<circle cx="' + n(s[1]) + '" cy="' + n(s[2]) + '" r="' + n(s[3]) + '"' + cl('f-', s[4]) + '/>' : t === 'p' ? '<polygon points="' + nums(s[1]) + '"' + cl('f-', s[2]) + '/>' : t === 't' ? '<text x="' + n(s[1]) + '" y="' + n(s[2]) + '" font-size="' + n(s[4]) + '"' + cl('t-', s[5]) + '>' + esc(s[3]) + '</text>' : t === 'g' ? '<g transform="' + String(s[1]).replace(/[^a-z\d.()\s-]/g, '') + '">' + s[2].map(one).join('') + '</g>' : ''; }
    return '<svg class="fg" viewBox="0 0 ' + n(f.w) + ' ' + n(f.h) + '" style="--w:' + n(f.w) + '"' + (name ? ' role="img" aria-label="' + esc(name) + '"' : ' aria-hidden="true"') + '>' + f.s.map(one).join('') + '</svg>';
  }
  if (typeof module !== 'undefined') module.exports = figure; else out.CNFigure = figure;
})(this);
