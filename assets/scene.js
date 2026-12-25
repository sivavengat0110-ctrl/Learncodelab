/* Soft skills: the learner plays a situation. Six kinds of rounds: talk, sort, order, fix, build, write.
   The people and the rooms are drawn here (SVG), nothing is loaded from outside. */
(function () {
  var box = document.getElementById('scene'), cfg = null, resultEl = document.getElementById('result');
  try { cfg = JSON.parse(document.getElementById('wb-data').textContent); } catch (e) { return; }
  if (!box || !cfg || !cfg.rounds) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stage = box.querySelector('.sc-stage'), body = box.querySelector('.sc-body'), dots = box.querySelector('.sc-dots'), live = box.querySelector('.sc-live');
  var R = cfg.rounds, at = 0, got = [], best = 0, run = 0;
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function btn(c, txt, fn) { var b = el('button', c, txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function say(t) { live.textContent = t; }
  function later(ms, fn) { var me = run; setTimeout(function () { if (me === run) fn(); }, reduce ? 0 : ms); }

  /* ---- people ---- */
  var SKIN = ['#e0b08c', '#c68b62', '#a86f48', '#8a5636'], SHADE = ['#cf9a74', '#b1764e', '#935c38', '#74452a'], HAIR = '#1d1a22', TOPS = ['#2f5bd8', '#1f3a7a', '#5b7fe0', '#38517f', '#6f86b8', '#14795f'];
  // name: [hair style, skin, top, extra]
  var WHO = { 'Meena': [1, 1, 0], 'Mr. Rao': [0, 2, 1, 'glasses'], 'Mrs. Devi': [5, 2, 5, 'old'], 'Farhan': [6, 1, 3], 'Priya': [2, 1, 0, 'glasses'], 'Arjun': [0, 2, 1], 'Kabir': [6, 0, 2], 'Lakshmi': [5, 2, 0], 'Mr. Khan': [6, 1, 1], 'Dr. Nair': [2, 1, 1, 'glasses'], 'Mr. Menon': [4, 2, 3, 'old'], 'Kavya': [5, 1, 2], 'Tara': [3, 0, 5], 'Leela': [1, 2, 4], 'Mrs. Pillai': [5, 1, 1, 'old'], 'Neha': [2, 0, 2], 'Shalini': [1, 1, 1], 'Divya': [2, 1, 5], 'Geeta': [5, 2, 0], 'Ritu': [3, 1, 2], 'Reena': [1, 0, 3], 'Swati': [3, 2, 5], 'Zoya': [2, 0, 1], 'Lina': [1, 0, 2, 'glasses'], 'Tanvi': [3, 1, 0], 'Mary': [2, 2, 1], 'Sonia': [1, 1, 5], 'Usha': [5, 2, 4], 'Ms. Paul': [2, 1, 3], 'Ms. Roy': [1, 1, 1], 'Mrs. Bose': [5, 1, 1, 'glasses'], 'Anu': [3, 1, 4], 'Meera': [2, 2, 2], 'Your sister': [5, 1, 2], 'Sara': [1, 0, 1], 'Dean': [1, 2, 1, 'glasses'], 'Uncle': [4, 2, 3, 'old'], 'Mr. Singh': [7, 1, 1], 'Mr. Gill': [7, 2, 3], 'Mr. Shah': [4, 1, 1], 'Expert': [4, 2, 1, 'glasses'], 'Your head': [0, 1, 2], 'Your friend': [0, 0, 5] };
  var GROUPS = /^(Audience|You all|Everybody)$/;
  function look(name) { if (WHO[name]) return WHO[name]; var h = 7; for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0; return [h % 2 ? 0 : 6, (h >> 3) % 4, (h >> 5) % 6]; }
  function hairBack(s, c) {
    return ({ 1: '<circle cx="100" cy="30" r="15" fill="' + c + '"/>', 2: '<path d="M52 78c-4-46 20-62 48-62s52 16 48 62c-2 30 4 46 8 58h-30l-4-30H78l-4 30H44c4-12 10-28 8-58z" fill="' + c + '"/>', 3: '<g fill="' + c + '"><circle cx="62" cy="52" r="22"/><circle cx="138" cy="52" r="22"/><circle cx="55" cy="84" r="20"/><circle cx="145" cy="84" r="20"/><circle cx="82" cy="32" r="22"/><circle cx="118" cy="32" r="22"/><circle cx="56" cy="112" r="15"/><circle cx="144" cy="112" r="15"/></g>', 5: '<path d="M136 92c14 14 16 40 10 66-2 10-12 10-13 0-1-20-4-34-10-46z" fill="' + c + '"/><path d="M134 128l13 2" stroke="#6f9bff" stroke-width="5" stroke-linecap="round"/>' })[s] || '';
  }
  function hairFront(s, c) {
    if (s === 4) return '<path d="M61 76c-3-10-2-20 2-26 0 8 1 14 3 20zM139 76c3-10 2-20-2-26 0 8-1 14-3 20z" fill="' + c + '"/>';
    if (s === 7) return '<path d="M56 62c0-32 20-46 44-46s44 14 44 46c-12-14-26-20-44-20s-32 6-44 20z" fill="#2347b0"/><path d="M64 50c12-14 24-20 36-20M136 50c-12-14-24-20-36-20" stroke="#5b7fe0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M64 92c2 34 18 46 36 46s34-12 36-46c-6 12-16 16-22 14-8-3-20-3-28 0-6 2-16-2-22-14z" fill="' + HAIR + '"/>';
    if (s === 0) return '<path d="M60 68c-6-34 14-50 42-50 26 0 44 16 38 50-4-14-10-20-18-22-16 6-34 4-46-2-8 4-13 12-16 24z" fill="' + c + '"/>';
    if (s === 6) return '<path d="M60 66c-4-30 14-46 40-48 28 0 44 18 40 48-3-10-6-16-12-20-20 0-34-4-46-10-8 8-18 18-22 30z" fill="' + c + '"/><path d="M66 94c4 30 18 40 34 40s30-10 34-40c-6 10-14 12-20 12h-28c-6 0-14-2-20-12z" fill="' + c + '" opacity=".28"/>';
    return '<path d="M60 74c-6-36 12-54 40-54s46 18 40 54c-4-18-16-28-32-32-14 14-36 18-48 32z" fill="' + c + '"/>';
  }
  function person(name) {
    var w = look(name), s = w[0], k = SKIN[w[1]], d = SHADE[w[1]], t = TOPS[w[2]], x = w[3] || '', c = x === 'old' ? '#8b90a0' : HAIR, fem = s === 1 || s === 2 || s === 3 || s === 5;
    return '<svg class="man" viewBox="0 0 200 250" aria-hidden="true"><g class="bod">' +
      '<path d="M18 250c0-56 28-82 82-82s82 26 82 82z" fill="' + t + '"/><path d="M78 168l22 26 22-26-6-10H84z" fill="' + k + '"/><path d="M74 170l26 30-16 14-20-38zM126 170l-26 30 16 14 20-38z" fill="#fff" opacity=".9"/>' +
      '<g class="hed">' + hairBack(s, c) + '<path d="M84 124h32v34c0 10-32 10-32 0z" fill="' + d + '"/><circle cx="59" cy="84" r="9" fill="' + d + '"/><circle cx="141" cy="84" r="9" fill="' + d + '"/><path d="M60 70c0-28 16-44 40-44s40 16 40 44v18c0 28-18 48-40 48S60 116 60 88z" fill="' + k + '"/>' + hairFront(s, c) +
      '<g class="brows" fill="none" stroke="' + (x === 'old' ? '#6d7282' : HAIR) + '" stroke-width="4.500" stroke-linecap="round"><path class="bl" d="M73 72q9-5 18-1"/><path class="br" d="M109 71q9-4 18 1"/></g>' +
      '<g class="eyes" fill="#1b1720"><g class="lid"><circle cx="83" cy="86" r="4.600"/><circle cx="117" cy="86" r="4.600"/></g></g>' + (x === 'glasses' ? '<g fill="none" stroke="#33405f" stroke-width="3"><rect x="69" y="75" width="27" height="22" rx="9"/><rect x="104" y="75" width="27" height="22" rx="9"/><path d="M96 84q4-3 8 0"/></g>' : '') +
      (fem ? '<g stroke="#1b1720" stroke-width="2.600" stroke-linecap="round"><path d="M78 83l-5-3M122 83l5-3"/></g><circle cx="59" cy="99" r="4" fill="#dfe8ff"/><circle cx="141" cy="99" r="4" fill="#dfe8ff"/>' : '') + '<path d="M100 90q-5 12 1 13" fill="none" stroke="' + d + '" stroke-width="3" stroke-linecap="round"/>' +
      '<g class="mouth" fill="none" stroke="#6b2b2b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path class="m-calm" d="M88 116q12 5 24 0"/><path class="m-happy" d="M83 111q17 22 34 0z" fill="#fff"/><path class="m-worried" d="M88 120q6-7 12-3t12-2"/><path class="m-upset" d="M86 122q14-13 28 0"/><path class="m-think" d="M92 118q10-3 17 1"/><ellipse class="m-talk" cx="100" cy="116" rx="9" ry="6" fill="#6b2b2b"/></g>' +
      '<path class="drop" d="M146 52q8 11 0 15q-8-4 0-15z" fill="#8fb1ff"/></g>' +
      '<g class="arm"><path d="M168 262c14-18 20-40 18-62" stroke="' + d + '" stroke-width="20" stroke-linecap="round" fill="none"/><path d="M168 262c14-18 20-36 19-46" stroke="' + t + '" stroke-width="28" stroke-linecap="round" fill="none"/><circle cx="186" cy="188" r="13" fill="' + k + '"/><path d="M177 182l-5-13M184 178l-2-16M191 178l3-15M197 184l8-11" stroke="' + k + '" stroke-width="6.500" stroke-linecap="round"/></g></g></svg>';
  }
  /* ---- rooms ---- */
  var W = '#e4ebfb', W2 = '#cfdbf7', W3 = '#b4c6ef', D = '#8ba4dc', K = '#2a3a68', F = '#d8e2f8';
  function win(x, y, w, h, sky) { return '<g><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="' + (sky || '#f6f9ff') + '" stroke="' + W3 + '" stroke-width="6"/><svg x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (w - 6) + '" height="' + (h - 6) + '"><g class="cloud"><path d="M10 40a10 10 0 0 1 6-18 14 14 0 0 1 26-2 11 11 0 0 1 4 20z" fill="' + W2 + '"/></g><g class="cloud c2"><path d="M6 76a8 8 0 0 1 5-14 11 11 0 0 1 20-2 9 9 0 0 1 3 16z" fill="' + W2 + '"/></g></svg><path d="M' + (x + w / 2) + ' ' + y + 'v' + h + '" stroke="' + W3 + '" stroke-width="4"/></g>'; }
  function plant(x, y) { return '<g class="plant"><path d="M' + x + ' ' + y + 'c-20-10-26-34-20-50 14 8 20 26 20 50zM' + x + ' ' + y + 'c18-10 26-30 22-46-14 6-22 24-22 46zM' + x + ' ' + y + 'c-4-24 0-44 4-60 8 18 6 40-4 60z" fill="#5e8f86"/></g><path d="M' + (x - 14) + ' ' + y + 'h28l-4 28h-20z" fill="' + K + '"/>'; }
  function cup(x, y) { return '<g><path d="M' + x + ' ' + y + 'h26v14a10 10 0 0 1-10 10h-6a10 10 0 0 1-10-10z" fill="#fff"/><path d="M' + (x + 26) + ' ' + (y + 4) + 'q10 1 8 8t-9 5" fill="none" stroke="#fff" stroke-width="4"/><path class="steam" d="M' + (x + 9) + ' ' + (y - 6) + 'q-5-7 0-13t0-13M' + (x + 18) + ' ' + (y - 6) + 'q-5-7 0-13t0-13" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>'; }
  function clock(x, y) { return '<g><circle cx="' + x + '" cy="' + y + '" r="22" fill="#fff" stroke="' + W3 + '" stroke-width="5"/><path class="hand" style="transform-origin:' + x + 'px ' + y + 'px" d="M' + x + ' ' + y + 'v-13" stroke="' + K + '" stroke-width="3.500" stroke-linecap="round"/><path d="M' + x + ' ' + y + 'h9" stroke="' + K + '" stroke-width="3.500" stroke-linecap="round"/></g>'; }
  function table(y, c) { return '<rect x="0" y="' + y + '" width="640" height="' + (360 - y) + '" fill="' + (c || W3) + '"/><rect x="0" y="' + y + '" width="640" height="7" fill="' + D + '"/>'; }
  var ROOMS = [
    [/video|call$|chat/i, function (p) { return '<rect width="640" height="360" fill="' + K + '"/><rect x="18" y="18" width="604" height="324" rx="18" fill="' + W + '"/><path d="M18 36a18 18 0 0 1 18-18h568a18 18 0 0 1 18 18v14H18z" fill="' + W3 + '"/><circle cx="40" cy="34" r="5" fill="#fff"/><circle cx="58" cy="34" r="5" fill="#fff"/><circle cx="76" cy="34" r="5" fill="#fff"/>' + win(470, 82, 110, 120) + plant(52, 286) + (/video/i.test(p) ? '<g transform="translate(548 236)"><rect width="60" height="78" rx="12" fill="' + W2 + '"/><circle cx="30" cy="30" r="13" fill="' + D + '"/><path d="M8 72q0-24 22-24t22 24z" fill="' + D + '"/></g>' : '<g class="waves" fill="none" stroke="' + D + '" stroke-width="5" stroke-linecap="round"><path d="M250 150q12 14 0 28"/><path d="M266 138q22 26 0 52"/><path d="M282 126q32 38 0 76"/></g>'); }],
    [/meeting|conference|interview/i, function () { return '<rect width="640" height="360" fill="' + W + '"/><rect x="330" y="40" width="250" height="140" rx="8" fill="#fff" stroke="' + W3 + '" stroke-width="6"/><path class="graph" d="M356 150l44-34 38 20 46-58 42 26 34-36" fill="none" stroke="#2f5bd8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M356 70h70M356 88h46" stroke="' + W2 + '" stroke-width="7" stroke-linecap="round"/>' + clock(52, 60) + table(300) + '<rect x="410" y="286" width="90" height="12" rx="3" fill="#fff"/><path d="M420 280h70" stroke="' + D + '" stroke-width="4"/>' + cup(560, 274); }],
    [/hall|stage/i, function () { return '<rect width="640" height="360" fill="#22315c"/><path d="M0 0h70q-10 180-70 260zM640 0h-70q10 180 70 260z" fill="#2347b0"/><path class="beam" d="M320 0l-150 320h300z" fill="#fff" opacity=".07"/><rect x="330" y="46" width="220" height="130" rx="6" fill="#f6f9ff"/><path d="M354 80h110M354 104h150M354 128h84" stroke="' + W3 + '" stroke-width="10" stroke-linecap="round"/><rect y="300" width="640" height="60" fill="#182347"/><g fill="#101935"><circle cx="330" cy="352" r="24"/><circle cx="390" cy="358" r="24"/><circle cx="450" cy="350" r="24"/><circle cx="510" cy="358" r="24"/><circle cx="570" cy="352" r="24"/><circle cx="626" cy="358" r="24"/></g>'; }],
    [/canteen|tea|terrace/i, function () { return '<rect width="640" height="360" fill="' + W + '"/><path d="M300 0h340v46q-22 24-42 0-22 24-43 0-22 24-42 0-22 24-43 0-22 24-42 0-22 24-43 0-22 24-42 0-22 24-43 0z" fill="#2f5bd8"/><path d="M343 0v46M428 0v46M513 0v46M598 0v46" stroke="#5b7fe0" stroke-width="42"/><rect x="360" y="120" width="240" height="10" fill="' + D + '"/><g fill="' + W3 + '"><rect x="376" y="84" width="26" height="36" rx="5"/><rect x="412" y="92" width="26" height="28" rx="5"/><rect x="450" y="78" width="26" height="42" rx="5"/><rect x="556" y="86" width="26" height="34" rx="5"/></g>' + plant(526, 104).replace('h28l-4 28h-20z', 'h24l-3 16h-18z') + table(292) + cup(420, 266) + cup(490, 270) + '<ellipse cx="572" cy="292" rx="36" ry="7" fill="#fff"/>'; }],
    [/library/i, function () { var s = '<rect width="640" height="360" fill="' + W + '"/>'; [40, 134, 228].forEach(function (y, r) { s += '<rect x="300" y="' + (y + 74) + '" width="340" height="9" fill="' + D + '"/>'; for (var i = 0; i < 17; i++) { var h = 44 + (i * 37 + r * 13) % 28; s += '<rect x="' + (306 + i * 19) + '" y="' + (y + 74 - h) + '" width="15" height="' + h + '" rx="2" fill="' + ['#2f5bd8', W3, K, '#8ba4dc', '#5e8f86', '#fff'][(i * 5 + r) % 6] + '"/>'; } }); return s + table(314); }],
    [/bus/i, function () { return '<rect width="640" height="360" fill="#38517f"/><svg x="26" y="30" width="588" height="190"><rect width="588" height="190" rx="18" fill="#dcebff"/><g class="ride"><path d="M0 190V130h60v-40h50v60h70v-90h60v70h60v-30h50v50h80v-80h56v60h60v60h42V130h60v-40h50v60h70v-90h60v70h60v-30h50v50h80v-80h56v60h60v60z" fill="' + W3 + '"/></g></svg><path d="M222 30v190M418 30v190" stroke="#38517f" stroke-width="12"/><rect y="262" width="640" height="98" fill="' + K + '"/><rect x="330" y="236" width="120" height="124" rx="18" fill="#2f5bd8"/><rect x="480" y="236" width="120" height="124" rx="18" fill="#2f5bd8"/>'; }],
    [/warehouse/i, function () { return '<rect width="640" height="360" fill="' + W + '"/><path d="M320 40v280M620 40v280" stroke="' + D + '" stroke-width="8"/><path d="M316 130h308M316 226h308" stroke="' + D + '" stroke-width="8"/>' + [[336, 74, 70], [416, 90, 54], [480, 66, 60], [550, 82, 56], [340, 168, 60], [412, 154, 74], [500, 172, 100]].map(function (b) { var y2 = b[1] < 130 ? 126 : 222; return '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + (y2 - b[1]) + '" rx="4" fill="' + W3 + '"/><rect x="' + (b[0] + b[2] / 2 - 6) + '" y="' + b[1] + '" width="12" height="18" fill="#fff"/>'; }).join('') + '<rect y="318" width="640" height="42" fill="' + W3 + '"/><g class="belt"><rect x="360" y="280" width="54" height="38" rx="4" fill="#2f5bd8"/><rect x="380" y="280" width="12" height="14" fill="#fff"/></g>'; }],
    [/hallway|lift|gate|door/i, function () { return '<rect width="640" height="360" fill="' + W + '"/><rect x="380" y="60" width="190" height="260" rx="6" fill="' + W2 + '" stroke="' + D + '" stroke-width="8"/><g class="lift"><rect class="dl" x="386" y="66" width="90" height="250" fill="' + W3 + '"/><rect class="dr" x="474" y="66" width="90" height="250" fill="' + W3 + '"/></g><rect x="450" y="20" width="50" height="26" rx="6" fill="' + K + '"/><path d="M475 26l8 12h-16z" fill="#8fb1ff"/><circle cx="600" cy="200" r="8" fill="#2f5bd8"/><rect y="320" width="640" height="40" fill="' + W3 + '"/>'; }],
    [/hostel|home|your desk/i, function () { return '<rect width="640" height="360" fill="' + W + '"/>' + win(340, 50, 130, 130, '#dfe8ff') + '<rect x="510" y="70" width="90" height="70" rx="5" fill="#fff"/><path d="M524 122l18-24 14 14 12-18 18 28z" fill="' + W3 + '"/>' + table(300) + '<path d="M560 300v-60l-34-34" stroke="' + K + '" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M508 214l26-26 16 16z" fill="#2f5bd8"/><g fill="#fff"><rect x="400" y="286" width="84" height="13" rx="3"/><rect x="408" y="272" width="70" height="13" rx="3" fill="#2f5bd8"/></g>'; }],
    [/./, function () { return '<rect width="640" height="360" fill="' + W + '"/>' + win(330, 44, 130, 120) + clock(520, 78) + plant(596, 272) + table(300) + '<rect x="400" y="206" width="132" height="84" rx="8" fill="' + K + '"/><rect x="408" y="214" width="116" height="66" rx="3" fill="#dfe8ff"/><path class="type" d="M420 230h60M420 244h84M420 258h48" stroke="#2f5bd8" stroke-width="6" stroke-linecap="round"/><path d="M450 290h32v10h-32z" fill="' + K + '"/>'; }]
  ];
  function room(place) { return '<svg class="room" viewBox="0 0 640 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + ROOMS.filter(function (r) { return r[0].test(place || ''); })[0][1](place || '') + '</svg>'; }
  function setStage(place) { stage.innerHTML = room(place) + '<div class="cast"></div><p class="where"></p><div class="trust" role="img"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/></svg><i><u></u></i></div><div class="bub them" hidden><b></b><p></p></div><div class="bub you" hidden><b>You</b><p></p></div>'; stage.querySelector('.where').textContent = place || ''; if (!place) stage.querySelector('.where').remove(); }
  var cast = { name: '', node: null };
  function enter(name, mood) {
    var c = stage.querySelector('.cast');
    if (cast.name !== name || !c.firstChild) { c.innerHTML = GROUPS.test(name) ? '<div class="crowd">' + person('Priya') + person('Ravi') + person('Mary') + '</div>' : person(name); cast.name = name; if (!reduce) { c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); } }
    c.setAttribute('data-mood', mood);
  }
  function trust(p) { var t = stage.querySelector('.trust'); t.querySelector('u').style.transform = 'scaleX(' + Math.max(.04, Math.min(1, p)) + ')'; t.setAttribute('aria-label', 'Trust: ' + Math.round(p * 100) + ' percent'); t.classList.toggle('low', p < .4); }
  // words appear one after another while the mouth moves
  function speak(b, who, text, then) {
    var p = b.querySelector('p'), c = stage.querySelector('.cast'), words = text.split(' '), i = 0, me = run, quick = false;
    if (who) b.querySelector('b').textContent = who; b.hidden = false; b.classList.remove('in'); void b.offsetWidth; b.classList.add('in');
    p.textContent = ''; var full = el('span', '', ''); p.appendChild(full); var rest = el('span', 'rest', text); p.appendChild(rest); say((who || 'You') + ': ' + text);
    if (reduce) { full.textContent = text; rest.textContent = ''; then(); return; }
    if (who) c.classList.add('talking');
    function step() { if (me !== run) return; i = quick ? words.length : i + 1; full.textContent = words.slice(0, i).join(' ') + (i < words.length ? ' ' : ''); rest.textContent = words.slice(i).join(' '); if (i < words.length) setTimeout(step, 62); else { c.classList.remove('talking'); stage.onclick = null; then(); } }
    stage.onclick = function () { quick = true; }; step();
  }

  /* ---- shared pieces ---- */
  function head(t, sub) { body.innerHTML = ''; var h = el('h2', 'sc-h', t); h.tabIndex = -1; body.appendChild(h); if (sub) body.appendChild(el('p', 'sc-sub', sub)); return h; }
  function note(kind, text, lead) { var n = el('div', 'sc-note ' + kind), b = el('b', '', lead || { good: 'Good. ', ok: 'Nearly. ', bad: 'Not this time. ' }[kind]); n.appendChild(b); n.appendChild(document.createTextNode(text)); return n; }
  function onward(label, fn) { var b = btn('btn primary sc-next', label, fn); body.appendChild(b); if (!('ontouchstart' in window)) b.focus({ preventScroll: true }); if (b.scrollIntoView) b.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); return b; }
  function finishRound(score, extra) {   // score 0..1
    got[at] = Math.max(got[at] || 0, score); drawDots(); try { document.dispatchEvent(new CustomEvent('cn:run')); } catch (e) { /* old browser */ }
    var n = Math.round(score * 100), row = el('p', 'sc-row');
    if (extra) body.appendChild(extra);
    var bar = el('div', 'sc-score'); bar.innerHTML = '<i><u></u></i><b>' + n + '%</b>'; body.appendChild(bar); setTimeout(function () { bar.querySelector('u').style.transform = 'scaleX(' + score + ')'; }, 30);
    if (score < 1) row.appendChild(btn('btn', 'Play this round again', function () { play(at); }));
    row.appendChild(btn('btn primary', at < R.length - 1 ? 'Next round' : 'See my result', function () { if (at < R.length - 1) go(at + 1); else end(); })); body.appendChild(row);
    if (!('ontouchstart' in window)) row.lastChild.focus({ preventScroll: true });
    say('Round finished with ' + n + ' percent.');
  }
  function drawDots() { Array.prototype.forEach.call(dots.children, function (li, i) { li.className = i === at ? 'on' : got[i] != null ? 'ok' : ''; var b = li.firstChild; b.disabled = !(got[i] != null || i === at || (i > 0 && got[i - 1] != null)); if (i === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); }

  /* ---- the rounds ---- */
  var PLAY = {
    talk: function (r) {
      setStage(r.place); cast.name = ''; var qs = r.s.filter(function (x) { return x.o; }).length, pts = 0, seen = 0, i = 0;
      box.classList.add('has-stage'); trust(.5);
      function next() {
        if (i >= r.s.length) return over(); var s = r.s[i++];
        if (s.w) { head(r.t); enter(s.w, s.m); stage.querySelector('.you').hidden = true; body.appendChild(el('p', 'sc-wait', '\u2026')); var told = /^\([^)]*\)$/.test(s.x); speak(stage.querySelector('.them'), told ? 'What happens' : s.w, told ? s.x.slice(1, -1) : s.x, function () { later(220, next); }); return; }
        head(s.q, /\?$/.test(s.q) ? '' : 'What do you do?');
        var list = el('div', 'sc-opts'); mix(s.o).forEach(function (o, n) { var b = btn('sc-opt', o[1], function () { pick(o, b, list); }); b.style.setProperty('--n', n); list.appendChild(b); }); body.appendChild(list);
      }
      function pick(o, b, list) {
        seen++; pts += o[0]; var kind = ['bad', 'ok', 'good'][o[0]], c = stage.querySelector('.cast');
        Array.prototype.forEach.call(list.children, function (x) { x.disabled = true; if (x !== b) x.classList.add('gone'); }); b.classList.add('mine', kind);
        stage.querySelector('.them').hidden = true;
        speak(stage.querySelector('.you'), '', o[1], function () {
          c.setAttribute('data-mood', ['upset', 'think', 'happy'][o[0]]); c.classList.remove('jolt', 'nod'); void c.offsetWidth; if (o[0] !== 1) c.classList.add(o[0] ? 'nod' : 'jolt');
          trust(.5 + (pts - seen) / (2 * qs)); body.appendChild(note(kind, o[2])); say(o[2]); onward('Go on', next);
        });
      }
      function over() {
        var p = pts / (2 * qs), k = p >= .75 ? '+' : p >= .4 ? '~' : '-', t = r.end[k] || r.end['-'], act = /^\(/.test(t);
        stage.querySelector('.you').hidden = true; enter(cast.name, { '+': 'happy', '~': 'calm', '-': 'upset' }[k]); head({ '+': 'It went well', '~': 'It went okay', '-': 'It did not go well' }[k]);
        speak(stage.querySelector('.them'), act ? 'What happens' : cast.name, act ? t.replace(/^\((.*)\)$/, '$1') : t, function () { finishRound(p); });
      }
      next();
    },
    sort: function (r) {
      box.classList.remove('has-stage'); head(r.t, 'Where does each card belong? Drag it, or press a box.');
      var cards = mix(r.c), i = 0, ok = 0, pile = el('div', 'sc-pile'), fb = el('div', 'sc-fb'), bins = el('div', 'sc-bins n' + r.b.length), busy = false;
      var B = r.b.map(function (name, n) { var b = btn('sc-bin', '', function () { drop(n); }); b.appendChild(el('b', '', name)); b.appendChild(el('span', 'sc-count', '')); bins.appendChild(b); return b; });
      body.appendChild(pile); body.appendChild(bins); body.appendChild(fb);
      function draw() {
        pile.innerHTML = ''; busy = false; if (i >= cards.length) { pile.remove(); bins.classList.add('off'); B.forEach(function (b) { b.disabled = true; }); return finishRound(ok / cards.length); }
        for (var k = Math.min(cards.length - 1, i + 2); k > i; k--) { var g = el('div', 'sc-card back'); g.style.setProperty('--k', k - i); g.setAttribute('aria-hidden', 'true'); pile.appendChild(g); }
        var c = el('div', 'sc-card front', cards[i][1]); pile.appendChild(c); pile.appendChild(el('span', 'sc-left', (i + 1) + ' of ' + cards.length)); say(cards[i][1]); drag(c);
      }
      function drop(n) {
        if (busy) return; busy = true; var card = cards[i], c = pile.querySelector('.front'), good = card[0] === n, to = B[card[0]].getBoundingClientRect(), a = c.getBoundingClientRect();
        if (good) ok++; B[n].classList.add(good ? 'yes' : 'no'); fb.innerHTML = ''; fb.appendChild(note(good ? 'good' : 'bad', card[2], good ? 'Right. ' : 'It belongs to \u201c' + r.b[card[0]] + '\u201d. ')); say(fb.textContent);
        c.style.transition = ''; c.classList.add('fly'); c.style.transform = 'translate(' + (to.left + to.width / 2 - a.left - a.width / 2) + 'px,' + (to.top + to.height / 2 - a.top - a.height / 2) + 'px) scale(.2) rotate(' + (good ? 8 : -14) + 'deg)'; c.style.opacity = 0;
        later(430, function () { var m = el('i'); m.className = good ? 'g' : 'b'; B[card[0]].querySelector('.sc-count').appendChild(m); B[n].classList.remove('yes', 'no'); i++; draw(); });
        if (reduce) return;
      }
      function drag(c) {
        var x = 0, y = 0, on = false, over = -1;
        c.addEventListener('pointerdown', function (e) { if (busy) return; on = true; x = e.clientX; y = e.clientY; try { c.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } c.classList.add('held'); });
        c.addEventListener('pointermove', function (e) { if (!on) return; var dx = e.clientX - x, dy = e.clientY - y; c.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + dx / 24 + 'deg)'; over = -1; B.forEach(function (b, n) { var q = b.getBoundingClientRect(), hit = e.clientX > q.left && e.clientX < q.right && e.clientY > q.top - 24 && e.clientY < q.bottom + 24; b.classList.toggle('over', hit); if (hit) over = n; }); });
        function up() { if (!on) return; on = false; c.classList.remove('held'); B.forEach(function (b) { b.classList.remove('over'); }); if (over >= 0) drop(over); else c.style.transform = ''; }
        c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
      }
      draw();
    },
    order: function (r) {
      box.classList.remove('has-stage'); head(r.t, 'What comes first? Tap the steps in the right order.');
      var done = 0, slips = 0, slip = false, road = el('ol', 'sc-road'), pool = el('div', 'sc-pool'), fb = el('div', 'sc-fb');
      r.c.forEach(function (t, n) { var li = el('li'); li.appendChild(el('b', '', String(n + 1))); li.appendChild(el('span', '')); road.appendChild(li); });
      mix(r.c.map(function (t, n) { return [t, n]; })).forEach(function (o) { var b = btn('sc-step', o[0], function () { tap(o, b); }); pool.appendChild(b); });
      body.appendChild(road); body.appendChild(pool); body.appendChild(fb); road.children[0].classList.add('now');
      function tap(o, b) {
        if (o[1] !== done) { if (!slip) slips++; slip = true; b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); fb.innerHTML = ''; fb.appendChild(note('bad', 'Something else comes before that. Look again.', 'Not yet. ')); say('Not yet.'); return; }
        slip = false; var li = road.children[done], a = b.getBoundingClientRect(), z = li.getBoundingClientRect(); li.querySelector('span').textContent = o[0]; li.className = 'set'; if (!reduce) { li.style.setProperty('--dx', (a.left - z.left) + 'px'); li.style.setProperty('--dy', (a.top - z.top) + 'px'); } b.remove(); fb.innerHTML = ''; done++; say('Step ' + done + ': ' + o[0]);
        if (done < r.c.length) { road.children[done].classList.add('now'); var f = pool.firstChild; if (f && document.activeElement === document.body) f.focus({ preventScroll: true }); } else { pool.remove(); finishRound(Math.max(0, 1 - slips / r.c.length), note('good', r.n, 'Why this order? ')); }
      }
    },
    fix: function (r) {
      box.classList.remove('has-stage'); var weak = r.l.filter(function (x) { return x.length > 1; }).length, ok = 0, done = 0; head(r.t, 'Press a marked line and choose a better one.');
      var paper = el('div', 'sc-paper'), fb = el('div', 'sc-fb'); body.appendChild(paper); body.appendChild(fb);
      r.l.forEach(function (x) {
        if (x.length === 1) { paper.appendChild(el('p', '', x[0])); return; }
        var b = btn('sc-weak', x[0], function () { open(x, b); }); paper.appendChild(b);
      });
      function open(x, b) {
        Array.prototype.forEach.call(paper.querySelectorAll('.sc-weak'), function (q) { q.classList.toggle('on', q === b); }); fb.innerHTML = ''; var list = el('div', 'sc-opts'), first = true; fb.appendChild(el('p', 'sc-sub', 'Which one is better?'));
        mix([[x[1], 1], [x[2], 0]]).forEach(function (o, n) {
          var c = btn('sc-opt', o[0], function () {
            if (!o[1]) { first = false; c.disabled = true; c.classList.add('bad'); var old = fb.querySelector('.sc-note'); if (old) old.remove(); fb.appendChild(note('bad', 'This is not much better. Try the other one.')); return; }
            if (first) ok++; done++; var p = el('p', 'sc-new', x[1]); b.replaceWith(p); fb.innerHTML = ''; fb.appendChild(note('good', x[3], first ? 'Good. ' : 'Yes. ')); say(x[3]);
            var nx = paper.querySelector('.sc-weak'); if (done === weak) { paper.classList.add('sent'); finishRound(ok / weak); } else fb.appendChild(btn('btn primary sc-next', 'Next line', function () { open2(nx); }));
          }); c.style.setProperty('--n', n); list.appendChild(c);
        }); fb.appendChild(list);
      }
      function open2(b) { b.click(); }
    },
    build: function (r) {
      box.classList.remove('has-stage'); head(r.t, 'Build it part by part.'); var ok = 0, i = 0, paper = el('div', 'sc-paper parts'), fb = el('div', 'sc-fb');
      r.p.forEach(function (p) { var d = el('div', 'sc-part'); d.appendChild(el('small', '', p[0])); d.appendChild(el('p', '')); paper.appendChild(d); }); body.appendChild(paper); body.appendChild(fb);
      function ask() {
        var p = r.p[i], d = paper.children[i], first = true; d.classList.add('now'); fb.innerHTML = ''; fb.appendChild(el('p', 'sc-sub', p[0] + ': which one do you take?')); var list = el('div', 'sc-opts');
        mix([[p[1], 1], [p[2], 0]]).forEach(function (o, n) {
          var c = btn('sc-opt', o[0], function () {
            if (!o[1]) { first = false; c.disabled = true; c.classList.add('bad'); var old = fb.querySelector('.sc-note'); if (old) old.remove(); fb.appendChild(note('bad', 'Try the other one.')); return; }
            if (first) ok++; d.classList.remove('now'); d.classList.add('set'); d.querySelector('p').textContent = p[1]; fb.innerHTML = ''; fb.appendChild(note('good', p[3], first ? 'Good. ' : 'Yes. ')); say(p[3]); i++;
            if (i < r.p.length) fb.appendChild(btn('btn primary sc-next', 'Next part', ask)); else { paper.classList.add('sent'); finishRound(ok / r.p.length); }
          }); c.style.setProperty('--n', n); list.appendChild(c);
        }); fb.appendChild(list);
      }
      ask();
    },
    write: function (r) {
      box.classList.remove('has-stage'); head(r.t, r.q); var saw = false, ta = el('textarea', 'sc-text'), ul = el('ul', 'sc-rules'), row = el('p', 'sc-row'), key = 'cn:code:' + cfg.id + ':' + at;
      ta.rows = 6; ta.setAttribute('aria-label', 'Your text'); ta.placeholder = 'Write here\u2026'; try { ta.value = localStorage.getItem(key) || ''; } catch (e) { /* ignore */ }
      r.r.forEach(function (x) { var li = el('li', '', x[0]); ul.appendChild(li); }); body.appendChild(ta); body.appendChild(ul);
      function test(re, s) { var m = /^(min|max) (\d+)$/.exec(re), n = s.split(/\s+/).filter(Boolean).length; return m ? (m[1] === 'min' ? n >= +m[2] : n > 0 && n <= +m[2]) : (/^\^\(\?!/.test(re) ? n >= 4 : true) && new RegExp(re, 'i').test(s); }
      var go = btn('btn primary', 'I am done', function () { finishRound(saw === 'used' ? .5 : 1, note('good', 'Every point is there. Read it aloud once: that is the best check.')); row.remove(); ta.readOnly = true; }), ex = btn('btn', 'Show an example', function () {
        saw = true; ex.remove(); var d = el('div', 'sc-sample'); d.appendChild(el('small', '', 'One possible answer')); d.appendChild(el('p', '', r.x)); body.insertBefore(d, row); row.insertBefore(btn('btn', 'Go on without writing', function () { row.remove(); ta.readOnly = true; finishRound(.5, note('ok', 'You read a good answer. Your own words will help you more. Try it when you have five minutes.', '')); }), row.firstChild);
      });
      row.appendChild(ex); row.appendChild(go); body.appendChild(row);
      function draw() { var all = true; r.r.forEach(function (x, i) { var ok = test(x[1], ta.value); ul.children[i].classList.toggle('ok', ok); all = all && ok; }); go.disabled = !all; var copy = ta.value.replace(/\s+/g, ' ').trim() === r.x.replace(/\s+/g, ' ').trim(); saw = copy ? 'used' : saw ? true : false; try { localStorage.setItem(key, ta.value); } catch (e) { /* ignore */ } }
      ta.addEventListener('input', draw); draw();
    }
  };
  function play(n) { run++; at = n; drawDots(); if (resultEl) resultEl.hidden = true; body.classList.remove('in'); void body.offsetWidth; body.classList.add('in'); PLAY[R[n].k](R[n]); }
  function go(n) {
    // a visitor may play the first round. After that the course wants an account, like every other course
    if (n > 0 && window.CNLevels && !window.CNLevels.allow()) return;
    play(n); var r = box.getBoundingClientRect(); if (r.top < 60 || r.top > window.innerHeight * .6) box.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    var h = body.querySelector('.sc-h'); if (h) h.focus({ preventScroll: true });
  }
  function end() {
    if (window.CNLevels && !window.CNLevels.allow()) return;
    run++; var sum = 0; R.forEach(function (x, i) { sum += got[i] || 0; }); var p = Math.round(sum / R.length * 100), pass = p >= 70, stars = p >= 90 ? 3 : p >= 70 ? 2 : p >= 50 ? 1 : 0; best = Math.max(best, p);
    box.classList.remove('has-stage'); head(pass ? (stars === 3 ? 'Excellent!' : 'Well done!') : 'Almost there', pass ? 'You reached ' + p + ' percent. The next level is open.' : 'You reached ' + p + ' percent. You need 70. Play the round with the lowest score again.');
    var s = el('div', 'sc-stars'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', stars + ' of 3 stars'); for (var i = 0; i < 3; i++) s.innerHTML += '<svg viewBox="0 0 24 24" class="' + (i < stars ? 'on' : '') + '" style="--n:' + i + '" aria-hidden="true"><path d="M12 2.800l2.900 5.900 6.500.900-4.700 4.600 1.100 6.500L12 17.600l-5.800 3.100 1.100-6.500L2.600 9.600l6.500-.9z"/></svg>'; body.insertBefore(s, body.firstChild);
    var ul = el('ul', 'sc-sum'); R.forEach(function (x, n) { var li = el('li'), b = btn('', '', function () { go(n); }); b.appendChild(el('span', '', x.t)); b.appendChild(el('b', '', Math.round((got[n] || 0) * 100) + '%')); b.setAttribute('aria-label', x.t + ', ' + Math.round((got[n] || 0) * 100) + ' percent. Play again'); li.appendChild(b); ul.appendChild(li); }); body.appendChild(ul);
    if (!pass) { var low = got.indexOf(Math.min.apply(null, got)); onward('Play \u201c' + R[low].t + '\u201d again', function () { go(low); }); return; }
    if (resultEl) { resultEl.className = 'result ok'; resultEl.hidden = false; resultEl.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="draw" d="M5 12.500l4.500 4.500L19 7.500"/></svg><span></span>'; resultEl.querySelector('span').textContent = 'Lesson finished with ' + p + ' percent.'; }
    if (cfg.nextHref) { var a = el('a', 'btn primary sc-next', 'Go to the next level'); a.href = cfg.nextHref; body.appendChild(a); }
    window.CNProgress.markDone(cfg.id);
  }
  R.forEach(function (r, i) { var li = el('li'), b = btn('', '', function () { if (i !== at) go(i); }); b.appendChild(el('i', '', String(i + 1))); b.appendChild(el('span', '', { talk: 'Talk', sort: 'Sort', order: 'Order', fix: 'Repair', build: 'Build', write: 'Write' }[r.k])); b.setAttribute('aria-label', 'Round ' + (i + 1) + ': ' + r.t); li.appendChild(b); dots.appendChild(li); });
  // the first picture: who is waiting for you
  (function start() {
    var first = R[at], t = R.filter(function (r) { return r.k === 'talk'; })[0]; drawDots();
    if (t) { box.classList.add('has-stage'); setStage(t.place); enter(t.s[0].w, t.s[0].m); stage.querySelector('.trust').hidden = true; }
    head('Ready?', R.length + ' short rounds. Your answers change what happens.'); body.appendChild(btn('btn primary sc-next', 'Start round 1: ' + first.t, function () { play(0); var h = body.querySelector('.sc-h'); if (h) h.focus({ preventScroll: true }); }));
  })();
  window.CNScene = { rounds: R, score: function () { return got.slice(); } };
})();
