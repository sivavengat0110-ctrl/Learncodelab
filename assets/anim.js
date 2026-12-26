/* Step-by-step lesson animations. A lesson places <div class="anim" data-anim="name">.
   Each animation is a list of frames with a caption, shown with Play / Step / Reset controls. */
(function () {
  var A = {};
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  var NS = 'http://www.w3.org/2000/svg';
  function sv(t, a) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); return e; }

  /* ---------- frame builders ---------- */
  A['bubble-sort'] = { draw: bars, frames: (function () {
    var a = [5, 2, 8, 1, 4], f = [{ arr: a.slice(), cap: 'Start: we want the numbers in order, smallest first.' }], n = a.length, done = [];
    for (var i = 0; i < n - 1; i++) {
      for (var j = 0; j < n - 1 - i; j++) {
        f.push({ arr: a.slice(), hi: [j, j + 1], sorted: done.slice(), cap: 'Compare ' + a[j] + ' and ' + a[j + 1] + '.' });
        if (a[j] > a[j + 1]) { var t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; f.push({ arr: a.slice(), hi: [j, j + 1], swap: true, sorted: done.slice(), cap: 'Wrong order, so swap them.' }); }
      }
      done.push(n - 1 - i);
      f.push({ arr: a.slice(), sorted: done.slice(), cap: 'The biggest number has bubbled to the end. It is now in place.' });
    }
    f.push({ arr: a.slice(), sorted: [0, 1, 2, 3, 4], cap: 'Sorted! Bubble sort repeats compare and swap until nothing is out of order.' });
    return f;
  })() };

  A['binary-search'] = { draw: cells, frames: (function () {
    var a = [3, 8, 12, 17, 21, 26, 34, 40], t = 26, lo = 0, hi = a.length - 1, f = [{ arr: a, cap: 'Find ' + t + ' in a sorted list. We will not check one by one. We will keep cutting the list in half.' }];
    while (lo <= hi) {
      var m = (lo + hi) >> 1;
      f.push({ arr: a, lo: lo, hi: hi, mid: m, cap: 'Look at the middle number: ' + a[m] + '.' });
      if (a[m] === t) { f.push({ arr: a, lo: lo, hi: hi, mid: m, found: m, cap: a[m] + ' is the number we want. Found it in only a few steps!' }); break; }
      if (a[m] < t) { f.push({ arr: a, lo: lo, hi: hi, mid: m, cap: a[m] + ' is too small, so everything on its left is too small too. Throw the left half away.' }); lo = m + 1; }
      else { f.push({ arr: a, lo: lo, hi: hi, mid: m, cap: a[m] + ' is too big, so throw the right half away.' }); hi = m - 1; }
    }
    return f;
  })() };

  A['stack'] = { draw: stack, frames: [
    { items: [], cap: 'A stack is like a pile of plates. You can only touch the top one.' },
    { items: ['A'], cap: 'push("A"): put a plate on top.' },
    { items: ['A', 'B'], cap: 'push("B"): B goes on top of A.' },
    { items: ['A', 'B', 'C'], cap: 'push("C"): now C is on top.' },
    { items: ['A', 'B'], out: 'C', cap: 'pop(): take the top plate. C was added last, so it comes out first. Last in, first out.' },
    { items: ['A'], out: 'B', cap: 'pop() again: now B comes out.' }
  ] };

  A['queue'] = { draw: queue, frames: [
    { items: [], cap: 'A queue is a line at a ticket counter. New people join at the back.' },
    { items: ['Asha'], cap: 'enqueue("Asha"): Asha joins the line.' },
    { items: ['Asha', 'Ravi'], cap: 'enqueue("Ravi"): Ravi stands behind Asha.' },
    { items: ['Asha', 'Ravi', 'Meena'], cap: 'enqueue("Meena"): Meena joins the back.' },
    { items: ['Ravi', 'Meena'], out: 'Asha', cap: 'dequeue(): the person at the front is served first. First in, first out.' },
    { items: ['Meena'], out: 'Ravi', cap: 'dequeue() again: Ravi is served next.' }
  ] };

  A['linked-list'] = { draw: list, frames: [
    { nodes: [10, 20, 30], cap: 'A linked list is a chain. Each box holds a value and an arrow to the next box.' },
    { nodes: [10, 20, 30], hl: 0, cap: 'We always start at the head, the first box.' },
    { nodes: [10, 20, 30], hl: 1, cap: 'Follow the arrow to the next box. To find something we must walk the chain.' },
    { nodes: [10, 20, 30], hl: 2, cap: 'The last box points to nothing (None). That is the end.' },
    { nodes: [10, 20, 25, 30], hl: 2, added: 2, cap: 'Inserting 25 in the middle only needs two arrows changed. No other box moves.' }
  ] };

  A['big-o'] = { draw: bigo, frames: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) {
    return { n: n, cap: 'With ' + n + ' items: constant = 1 step, linear = ' + n + ' steps, quadratic = ' + n * n + ' steps.' + (n === 10 ? ' Watch the quadratic bar: slow algorithms hurt more as data grows.' : '') };
  }) };

  A['recursion'] = { draw: callstack, frames: [
    { stack: [], cap: 'Recursion means a function calls itself on a smaller problem. We will compute factorial(3) = 3 x 2 x 1.' },
    { stack: ['factorial(3)'], cap: 'factorial(3) starts. It needs factorial(2) first, so it waits.' },
    { stack: ['factorial(3)', 'factorial(2)'], cap: 'factorial(2) starts and needs factorial(1).' },
    { stack: ['factorial(3)', 'factorial(2)', 'factorial(1)'], cap: 'factorial(1) is the base case: the answer is simply 1. This stops the chain.' },
    { stack: ['factorial(3)', 'factorial(2)'], ret: 'factorial(1) returns 1', cap: 'factorial(1) is done and returns 1.' },
    { stack: ['factorial(3)'], ret: 'factorial(2) returns 2 x 1 = 2', cap: 'factorial(2) now has what it needs: 2 x 1 = 2.' },
    { stack: [], ret: 'factorial(3) returns 3 x 2 = 6', cap: 'factorial(3) finishes: 3 x 2 = 6. Every call waited its turn, like a stack.' }
  ] };

  var TREE = { 8: [50, 20], 4: [25, 60], 12: [75, 60], 2: [13, 100], 6: [37, 100], 10: [63, 100], 14: [87, 100] };
  var TEDGES = [[8, 4], [8, 12], [4, 2], [4, 6], [12, 10], [12, 14]];
  A['tree'] = { draw: tree, frames: (function () {
    var order = [2, 4, 6, 8, 10, 12, 14], f = [{ seen: [], cap: 'A binary search tree: smaller numbers go left, bigger go right. In-order walking means: left, then me, then right.' }];
    order.forEach(function (v, i) { f.push({ seen: order.slice(0, i + 1), cur: v, cap: i === 0 ? 'Go left as far as possible. The first value we visit is ' + v + '.' : 'Visit ' + v + '.' + (i === 6 ? ' We visited the numbers in sorted order. That is the magic of a search tree.' : '') }); });
    return f;
  })() };

  var GN = { A: [50, 12], B: [20, 50], C: [80, 50], D: [10, 88], E: [40, 88], F: [80, 88] };
  var GE = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F']];
  A['graph'] = { draw: graph, frames: [
    { seen: [], queue: [], cap: 'A graph is dots (nodes) joined by lines (edges), like cities and roads. Breadth-first search visits nearest nodes first.' },
    { seen: ['A'], queue: ['A'], cur: null, cap: 'Start at A. Put A in the queue.' },
    { seen: ['A', 'B', 'C'], queue: ['B', 'C'], cur: 'A', cap: 'Take A out. Its neighbours B and C join the queue.' },
    { seen: ['A', 'B', 'C', 'D', 'E'], queue: ['C', 'D', 'E'], cur: 'B', cap: 'Take B out. Its neighbours D and E join the queue.' },
    { seen: ['A', 'B', 'C', 'D', 'E', 'F'], queue: ['D', 'E', 'F'], cur: 'C', cap: 'Take C out. Its neighbour F joins.' },
    { seen: ['A', 'B', 'C', 'D', 'E', 'F'], queue: [], cur: null, cap: 'D, E and F have no new neighbours. Every node is visited, in order of distance from A.' }
  ] };

  A['neural-net'] = { draw: nnet, frames: [
    { s: 0, cap: 'A neural network is layers of small calculators called neurons. Data flows from left to right.' },
    { s: 1, cap: 'Input layer: your numbers go in (for example size, rooms and age of a house).' },
    { s: 2, cap: 'Hidden layer: each neuron multiplies every input by a weight, adds them up and applies a small rule (ReLU).' },
    { s: 3, cap: 'Output layer: the final neuron combines the hidden values into the answer (the predicted price).' },
    { s: 4, cap: 'Training compares the answer with the truth and nudges every weight a little. Repeat thousands of times and the network learns.' }
  ] };

  A['http'] = { draw: flow, frames: [
    { on: -1, cap: 'When you open a page or an app loads data, your browser talks to a server. This is the request and response cycle.' },
    { on: 0, wire: 0, msg: 'GET /users/7', dir: 1, cap: 'Step 1: the browser (client) sends a request: "GET /users/7" means "please give me user 7".' },
    { on: 1, cap: 'Step 2: the server (API) receives it and works out what to do.' },
    { on: 1, wire: 1, msg: 'SELECT * FROM users WHERE id = 7', dir: 1, cap: 'Step 3: the server asks the database for the data.' },
    { on: 2, wire: 1, msg: '{ "name": "Asha" }', dir: -1, cap: 'Step 4: the database answers, and the server packs the data as JSON.' },
    { on: 1, wire: 0, msg: '200 OK + JSON', dir: -1, cap: 'Step 5: the server replies with a status code (200 means success) and the JSON. The browser shows it.' }
  ] };

  A['git'] = { draw: gitlog, frames: [
    { c: [['m', 0]], cap: 'Each commit is a saved snapshot. The main branch is the safe, working version of the project.' },
    { c: [['m', 0], ['m', 1]], cap: 'You keep adding commits to main: C1, C2.' },
    { c: [['m', 0], ['m', 1], ['f', 2]], cap: 'git switch -c feature: a new branch starts from the latest commit. Your experiment lives here.' },
    { c: [['m', 0], ['m', 1], ['f', 2], ['f', 3]], cap: 'Commit on feature. Main is untouched, so nothing can break there.' },
    { c: [['m', 0], ['m', 1], ['f', 2], ['f', 3], ['x', 4]], cap: 'git merge feature: the work is brought back into main in a merge commit. Done!' }
  ] };

  // Steps along a line of boxes: names, then [active box, live wire, direction, message, caption]
  function line(names, steps) { return { draw: flow, frames: steps.map(function (s) { return { names: names, on: s[0], wire: s[1], dir: s[2], msg: s[3], cap: s[4] }; }) }; }

  A['pipe'] = line(['cat app.log', 'grep ERROR', 'wc -l'], [
    [-1, null, 1, '', 'Three small tools. Each one does a single job.'],
    [0, null, 1, '4 lines: INFO, ERROR, INFO, ERROR', 'cat shows the whole file.'],
    [1, 0, 1, '4 lines', 'The first pipe hands all lines to grep.'],
    [1, null, 1, '2 lines: ERROR, ERROR', 'grep keeps only the lines with ERROR.'],
    [2, 1, 1, '2 lines', 'The second pipe hands those lines to wc.'],
    [2, null, 1, '2', 'wc -l counts them. The answer is 2.']
  ]);
  A['github'] = line(['Your laptop', 'GitHub', 'A teammate'], [
    [-1, null, 1, '', 'Git runs on your computer. GitHub keeps a copy online that everyone in the team can reach.'],
    [0, null, 1, 'git commit', 'You save your work as a commit. So far it exists only on your laptop.'],
    [1, 0, 1, 'git push', 'Push sends your new commits to GitHub.'],
    [2, 1, 1, 'git pull', 'Your teammate pulls and now has your work too.'],
    [1, 1, -1, 'git push', 'They add a commit and push it back.'],
    [0, 0, -1, 'git pull', 'You pull before you go on. Now everyone has the same history.']
  ]);
  A['llm-call'] = line(['Your Python code', 'The API', 'The model'], [
    [0, null, 1, 'input = "Capital of France?"', 'Your program prepares a question and a model name.'],
    [1, 0, 1, 'request + your key', 'The library sends it over the internet. The key shows who you are and who pays.'],
    [2, 1, 1, 'text becomes tokens', 'The text is cut into tokens, and the model starts to write.'],
    [2, null, 1, 'Par ... is ... .', 'It writes one token at a time. Each new token depends on everything before it.'],
    [0, 0, -1, 'output_text = "Paris."', 'The finished text comes back to your code as a normal Python string.']
  ]);
  A['agent'] = line(['Model thinks', 'Your code acts', 'Tool'], [
    [0, null, 1, 'Goal: what is the weather in Chennai?', 'The agent gets a goal. The model does not know the weather.'],
    [1, 0, 1, 'please call get_weather("Chennai")', 'Think: the model decides it needs a tool, and asks your code for it.'],
    [2, 1, 1, 'get_weather("Chennai")', 'Act: your code checks the request and runs the tool.'],
    [1, 1, -1, '31 degrees', 'Observe: the tool gives a result.'],
    [0, 0, -1, 'result: 31 degrees', 'Your code sends the result back to the model.'],
    [0, null, 1, '"It is 31 degrees in Chennai."', 'Now the model can finish. If it still needed something, the loop would go round again.']
  ]);
  A['rag'] = line(['Question', 'Search', 'Prompt', 'Model'], [
    [-1, null, 1, '', 'Before anything else, your documents are cut into chunks and stored as vectors. That is done once.'],
    [0, null, 1, 'How many days of leave do I get?', 'A user asks a question.'],
    [1, 0, 1, 'find the closest chunks', 'The question becomes a vector too, and the search finds the chunks with the closest meaning.'],
    [2, 1, 1, 'Context: Staff get 18 days of paid leave.', 'The best chunks are placed in the prompt, together with the question.'],
    [3, 2, 1, 'Answer only from the context', 'The model reads the prompt, like an open-book exam.'],
    [3, null, 1, '"You get 18 days."', 'The answer comes from your document, so you can show where it came from.']
  ]);
  A['docker'] = line(['Dockerfile', 'Image', 'Containers'], [
    [0, null, 1, 'the recipe', 'It starts with a Dockerfile: a list of steps to set up your app.'],
    [1, 0, 1, 'docker build -t my-app .', 'Build turns the recipe into an image: your code, Python and all libraries in one box.'],
    [1, null, 1, 'my-app', 'The image never changes. You can send it to a server or a teammate.'],
    [2, 1, 1, 'docker run my-app', 'Run starts a container, a living copy of the image.'],
    [2, null, 1, 'my-app  my-app  my-app', 'Need more power? Start more containers from the same image. They are all the same.']
  ]);

  A['training'] = { draw: training, frames: [
    { x: 3.0, cap: 'The curve is the error. The dot is the weight now. We want the lowest point.' },
    { x: 3.0, s: 1, cap: 'backward() gives the slope here: 6. Uphill is to the right, so we must go left.' },
    { x: 1.8, s: 1, cap: 'step() moves the weight a little against the slope. The error is already smaller.' },
    { x: 1.08, s: 1, cap: 'New slope, new step. The slope is flatter now, so the step is shorter.' },
    { x: 0.65, s: 1, cap: 'And again. Nobody told the dot where the bottom is. It only follows the slope.' },
    { x: 0.05, cap: 'After enough steps the error is close to zero. This is how every neural network learns, only with millions of weights at once.' }
  ] };

  var EMB = [['paid leave', 24, 26], ['holiday rules', 33, 17], ['sick days', 17, 40], ['book a flight', 76, 24], ['hotel costs', 84, 38], ['office hours', 58, 74], ['door code', 72, 80]];
  A['embedding'] = { draw: embedding, frames: [
    { cap: 'Every text becomes a point. Here the vectors have only two numbers, so we can draw them.' },
    { group: true, cap: 'Texts with a similar meaning land close together, even when they share no words.' },
    { group: true, q: true, cap: 'A question becomes a point too: "How much holiday do I get?"' },
    { group: true, q: true, near: 3, cap: 'The search returns the closest points: holiday rules, paid leave and sick days. That is search by meaning.' }
  ] };

  var ATT = ['The', 'cat', 'sat', 'on', 'the', 'mat', 'because', 'it', 'was', 'tired'];
  A['attention'] = { draw: attention, frames: [
    { cap: 'The model reads this sentence. What does the word "it" mean?' },
    { cur: 7, w: {}, cap: 'The word "it" looks at every other word.' },
    { cur: 7, w: { 0: .02, 1: .62, 2: .06, 3: .01, 4: .02, 5: .1, 6: .03, 8: .05, 9: .09 }, cap: 'Each word gets a share. All shares together make 1. "cat" gets the biggest share.' },
    { cur: 9, w: { 0: .02, 1: .5, 2: .05, 3: .01, 4: .01, 5: .04, 6: .04, 7: .2, 8: .13 }, cap: 'The word "tired" does the same. It also looks mostly at "cat". This happens for all words at the same time.' }
  ] };

  /* ---------- renderers ---------- */
  function training(box, f) {
    box.innerHTML = '';
    var X = function (x) { return 50 + x * 13; }, Y = function (x) { return 72 - x * x * 6; }, d = '';
    for (var x = -3.4; x <= 3.41; x += .1) d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(x).toFixed(1);
    var s = sv('svg', { viewBox: '0 0 100 84', class: 'a-svg', role: 'img', 'aria-label': 'Error curve with a dot at ' + f.x });
    s.appendChild(sv('path', { d: d, fill: 'none', class: 'a-curve' }));
    if (f.s) { var m = 2 * f.x, dx = Math.min(1.1, 1.4 / (1 + m * .3)); s.appendChild(sv('line', { x1: X(f.x - dx), y1: Y(f.x) + dx * m * 6, x2: X(f.x + dx), y2: Y(f.x) - dx * m * 6, class: 'a-slope' })); }
    s.appendChild(sv('circle', { cx: X(f.x), cy: Y(f.x), r: 3, class: 'a-dot' }));
    var t = sv('text', { x: 50, y: 82, 'text-anchor': 'middle', class: 'a-lbl' }); t.textContent = 'weight = ' + f.x.toFixed(2) + '    error = ' + (f.x * f.x).toFixed(2); s.appendChild(t);
    box.appendChild(s);
  }
  function embedding(box, f) {
    box.innerHTML = '';
    var s = sv('svg', { viewBox: '0 0 104 92', class: 'a-svg wide', role: 'img', 'aria-label': 'Texts as points on a map' }), q = [31, 31];
    var order = EMB.map(function (e, i) { return [Math.hypot(e[1] - q[0], e[2] - q[1]), i]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, f.near || 0).map(function (e) { return e[1]; });
    order.forEach(function (i) { s.appendChild(sv('line', { x1: q[0], y1: q[1], x2: EMB[i][1], y2: EMB[i][2], class: 'a-edge flow' })); });
    if (f.group) [[25, 28, 21, 18], [80, 31, 16, 14], [65, 77, 18, 11]].forEach(function (g) { s.appendChild(sv('ellipse', { cx: g[0], cy: g[1], rx: g[2], ry: g[3], class: 'a-group' })); });
    EMB.forEach(function (e, i) {
      s.appendChild(sv('circle', { cx: e[1], cy: e[2], r: 2, class: 'a-pt' + (order.indexOf(i) > -1 ? ' near' : '') }));
      var t = sv('text', { x: e[1], y: e[2] - 3.6, 'text-anchor': 'middle', class: 'a-lbl' }); t.textContent = e[0]; s.appendChild(t);
    });
    if (f.q) { s.appendChild(sv('circle', { cx: q[0], cy: q[1], r: 2.6, class: 'a-q' })); var t = sv('text', { x: q[0] + 4.4, y: q[1] + 1.4, class: 'a-lbl a-ql' }); t.textContent = 'your question'; s.appendChild(t); }
    box.appendChild(s);
  }
  function attention(box, f) {
    box.innerHTML = '';
    var w = el('div', 'a-att');
    ATT.forEach(function (t, i) {
      var p = f.w && f.w[i] || 0, e = el('span', 'a-tok' + (f.cur === i ? ' cur' : ''), '<b>' + t + '</b><small>' + (p ? Math.round(p * 100) + '%' : '&nbsp;') + '</small>');
      if (p) e.style.background = 'rgba(47,79,224,' + Math.min(.75, p * 1.2).toFixed(2) + ')';
      if (p > .4) e.style.color = '#fff';
      w.appendChild(e);
    });
    box.appendChild(w);
  }
  function flow(box, f) {
    box.innerHTML = '';
    var w = el('div', 'a-flow');
    var names = f.names || ['Browser', 'Server (API)', 'Database'];
    names.forEach(function (n, i) {
      w.appendChild(el('div', 'a-actor' + (f.on === i ? ' on' : ''), '<b>' + txt(n) + '</b>'));
      if (i < names.length - 1) w.appendChild(el('span', 'a-wire' + (f.wire === i || (f.w && i >= f.w[0] && i < f.w[1]) ? ' live' + (f.dir === -1 ? ' back' : '') : ''), ''));
    });
    box.appendChild(w);
    var m = el('p', 'a-msg', f.msg ? '<code>' + txt(f.msg) + '</code>' : '&nbsp;'), k = w.children; box.appendChild(m);
    // the message stands below the line it travels on
    var a = f.w ? f.w[0] : f.wire != null ? f.wire : f.on, b = f.w ? f.w[1] : f.wire != null ? f.wire + 1 : f.on, c = m.firstChild;
    if (!f.msg || !k[a * 2] || !k[b * 2] || getComputedStyle(w).flexDirection === 'column') return;
    var r = m.getBoundingClientRect(), mid = (k[a * 2].getBoundingClientRect().left + k[b * 2].getBoundingClientRect().right) / 2 - r.left, half = c.getBoundingClientRect().width / 2 + 2;
    c.style.transform = 'translateX(' + Math.round(Math.max(half, Math.min(r.width - half, mid)) - r.width / 2) + 'px)';
  }
  function txt(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  // longer steps and lines of code: a ladder, one row for each step
  function ladder(box, f) {
    if (!box.firstChild) { var w = el('ol', 'a-ladder'); f.names.forEach(function (n) { w.appendChild(el('li', /[(){}<>=;$@#_&|\[\]]|^[a-z.\-][\w.:\-]*$|^(npm|git|docker|kubectl|terraform|az|aws|gcloud|pip|cd|ls|mv|go|cargo|node|ollama|SELECT|INSERT|UPDATE|DELETE|WHERE|GROUP|ORDER|LIKE|CREATE|JOIN|HAVING|INCR|SET|GET|SADD|ZADD|FROM|COPY|RUN|WORKDIR|CMD) /.test(n) ? 'code' : '', '<i></i><span>' + txt(n) + '</span>')); }); box.appendChild(w); }
    Array.prototype.forEach.call(box.firstChild.children, function (li, i) { li.classList.toggle('done', i < f.on); li.classList.toggle('on', i === f.on); });
  }
  function gitlog(box, f) {
    box.innerHTML = '';
    var s = sv('svg', { viewBox: '0 0 100 44', class: 'a-svg wide', role: 'img', 'aria-label': 'Git branches' });
    var pos = function (c) { return [10 + c[1] * 19, c[0] === 'f' ? 32 : 12]; };
    f.c.forEach(function (c, i) {
      var p = pos(c), q = i ? pos(f.c[i - 1]) : null;
      if (q) s.appendChild(sv('line', { x1: q[0], y1: q[1], x2: p[0], y2: p[1], class: 'a-edge', 'stroke-width': 1.4 }));
      if (c[0] === 'x') s.appendChild(sv('line', { x1: pos(f.c[i - 2])[0], y1: pos(f.c[i - 2])[1], x2: p[0], y2: p[1], class: 'a-edge', 'stroke-width': 1.4 }));
    });
    f.c.forEach(function (c, i) {
      var p = pos(c), g = sv('g', { class: 'a-n seen' + (i === f.c.length - 1 ? ' cur' : '') });
      g.appendChild(sv('circle', { cx: p[0], cy: p[1], r: 5 }));
      var t = sv('text', { x: p[0], y: p[1] + 1.8, 'text-anchor': 'middle' }); t.textContent = 'C' + i; g.appendChild(t); s.appendChild(g);
    });
    var l1 = sv('text', { x: 2, y: 5, class: 'a-lbl' }); l1.textContent = 'main'; s.appendChild(l1);
    if (f.c.some(function (c) { return c[0] === 'f'; })) { var l2 = sv('text', { x: 2, y: 42, class: 'a-lbl' }); l2.textContent = 'feature'; s.appendChild(l2); }
    box.appendChild(s);
  }
  function bars(box, f) {
    box.innerHTML = '';
    var w = el('div', 'a-bars'), mx = 8;
    f.arr.forEach(function (v, i) {
      var cls = 'a-bar' + (f.hi && f.hi.indexOf(i) > -1 ? (f.swap ? ' swap' : ' cmp') : '') + (f.sorted && f.sorted.indexOf(i) > -1 ? ' ok' : '');
      var b = el('div', cls, '<span>' + v + '</span>'); b.style.height = (v / mx * 100) + '%'; w.appendChild(b);
    });
    box.appendChild(w);
  }
  function cells(box, f) {
    box.innerHTML = '';
    var w = el('div', 'a-cells');
    f.arr.forEach(function (v, i) {
      var out = f.lo != null && (i < f.lo || i > f.hi);
      var c = el('div', 'a-cell' + (out ? ' out' : '') + (f.mid === i ? ' mid' : '') + (f.found === i ? ' found' : ''), '<b>' + v + '</b><small>' + (f.mid === i ? 'middle' : (f.lo === i ? 'low' : (f.hi === i ? 'high' : '&nbsp;'))) + '</small>');
      w.appendChild(c);
    });
    box.appendChild(w);
  }
  function stack(box, f) {
    box.innerHTML = '';
    var w = el('div', 'a-stack');
    var col = el('div', 'a-col');
    f.items.slice().reverse().forEach(function (v, i) { col.appendChild(el('div', 'a-box' + (i === 0 ? ' top' : ''), v + (i === 0 ? '<small>top</small>' : ''))); });
    if (!f.items.length) col.appendChild(el('div', 'a-empty', 'empty'));
    w.appendChild(col);
    if (f.out) w.appendChild(el('div', 'a-out', 'popped: <b>' + f.out + '</b>'));
    box.appendChild(w);
  }
  function queue(box, f) {
    box.innerHTML = '';
    var w = el('div', 'a-queue');
    w.appendChild(el('span', 'a-lab', 'front'));
    f.items.forEach(function (v, i) { w.appendChild(el('div', 'a-box q' + (i === 0 ? ' top' : ''), v)); });
    if (!f.items.length) w.appendChild(el('div', 'a-empty', 'empty'));
    w.appendChild(el('span', 'a-lab', 'back'));
    if (f.out) w.appendChild(el('div', 'a-out', 'served: <b>' + f.out + '</b>'));
    box.appendChild(w);
  }
  function list(box, f) {
    box.innerHTML = '';
    var w = el('div', 'a-list');
    f.nodes.forEach(function (v, i) {
      w.appendChild(el('div', 'a-node' + (f.hl === i ? ' hl' : '') + (f.added === i ? ' add' : ''), '<b>' + v + '</b><small>' + (i === 0 ? 'head' : '&nbsp;') + '</small>'));
      w.appendChild(el('span', 'a-arrow', i === f.nodes.length - 1 ? '\u2192 None' : '\u2192'));
    });
    box.appendChild(w);
  }
  function bigo(box, f) {
    box.innerHTML = '';
    var rows = [['constant  O(1)', 1], ['linear  O(n)', f.n], ['quadratic  O(n\u00b2)', f.n * f.n]], w = el('div', 'a-bigo');
    rows.forEach(function (r, i) {
      var row = el('div', 'a-row'); row.appendChild(el('span', 'a-rl', r[0]));
      var tr = el('div', 'a-track'), fill = el('i', 'f' + i); fill.style.width = Math.min(100, r[1]) + '%'; tr.appendChild(fill); row.appendChild(tr); row.appendChild(el('b', '', r[1] + ' steps')); w.appendChild(row);
    });
    box.appendChild(w);
  }
  function callstack(box, f) {
    box.innerHTML = '';
    var w = el('div', 'a-stack'), col = el('div', 'a-col');
    f.stack.slice().reverse().forEach(function (v, i) { col.appendChild(el('div', 'a-box wide' + (i === 0 ? ' top' : ''), v)); });
    if (!f.stack.length) col.appendChild(el('div', 'a-empty', 'no calls waiting'));
    w.appendChild(col);
    if (f.ret) w.appendChild(el('div', 'a-out', f.ret));
    box.appendChild(w);
  }
  function tree(box, f) {
    box.innerHTML = '';
    var s = sv('svg', { viewBox: '0 0 100 112', class: 'a-svg', role: 'img', 'aria-label': 'Binary search tree' });
    TEDGES.forEach(function (e) { s.appendChild(sv('line', { x1: TREE[e[0]][0], y1: TREE[e[0]][1] * .8 + 12, x2: TREE[e[1]][0], y2: TREE[e[1]][1] * .8 + 12, class: 'a-edge' })); });
    Object.keys(TREE).forEach(function (k) {
      var v = +k, p = TREE[k], g = sv('g', { class: 'a-n' + (f.seen.indexOf(v) > -1 ? ' seen' : '') + (f.cur === v ? ' cur' : '') });
      g.appendChild(sv('circle', { cx: p[0], cy: p[1] * .8 + 12, r: 7.5 }));
      var t = sv('text', { x: p[0], y: p[1] * .8 + 14.6, 'text-anchor': 'middle' }); t.textContent = v; g.appendChild(t); s.appendChild(g);
    });
    box.appendChild(s);
    box.appendChild(el('p', 'a-trail', 'Visited so far: <b>' + (f.seen.join(', ') || 'nothing yet') + '</b>'));
  }
  function graph(box, f) {
    box.innerHTML = '';
    var s = sv('svg', { viewBox: '0 0 100 100', class: 'a-svg', role: 'img', 'aria-label': 'Graph' });
    GE.forEach(function (e) { s.appendChild(sv('line', { x1: GN[e[0]][0], y1: GN[e[0]][1], x2: GN[e[1]][0], y2: GN[e[1]][1], class: 'a-edge' })); });
    Object.keys(GN).forEach(function (k) {
      var g = sv('g', { class: 'a-n' + (f.seen.indexOf(k) > -1 ? ' seen' : '') + (f.cur === k ? ' cur' : '') });
      g.appendChild(sv('circle', { cx: GN[k][0], cy: GN[k][1], r: 8 }));
      var t = sv('text', { x: GN[k][0], y: GN[k][1] + 3, 'text-anchor': 'middle' }); t.textContent = k; g.appendChild(t); s.appendChild(g);
    });
    box.appendChild(s);
    box.appendChild(el('p', 'a-trail', 'Queue: <b>' + (f.queue.join(', ') || 'empty') + '</b>'));
  }
  function nnet(box, f) {
    box.innerHTML = '';
    var L = [[3, 14], [4, 50], [1, 86]], P = [], s = sv('svg', { viewBox: '0 0 100 80', class: 'a-svg wide', role: 'img', 'aria-label': 'Neural network' });
    L.forEach(function (l) { var col = []; for (var i = 0; i < l[0]; i++) col.push([l[1], 40 + (i - (l[0] - 1) / 2) * 17]); P.push(col); });
    for (var a = 0; a < 2; a++) P[a].forEach(function (p) { P[a + 1].forEach(function (q) { s.appendChild(sv('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: 'a-edge' + (f.s === a + 2 || f.s === 4 ? ' flow' : '') })); }); });
    P.forEach(function (col, li) { col.forEach(function (p) { s.appendChild(sv('circle', { cx: p[0], cy: p[1], r: 5, class: 'a-neuron' + (f.s === li + 1 ? ' on' : '') + (f.s === 4 ? ' learn' : '') })); }); });
    [['Inputs', 14], ['Hidden layer', 50], ['Output', 86]].forEach(function (t) { var x = sv('text', { x: t[1], y: 76, 'text-anchor': 'middle', class: 'a-lbl' }); x.textContent = t[0]; s.appendChild(x); });
    box.appendChild(s);
  }

  // "a=1, m={x=1, y=2}" -> two values: only a comma outside of brackets and quotes begins a new one
  function parts(v) {
    var out = [], from = 0, depth = 0, q = '';
    for (var i = 0; i < v.length; i++) {
      var c = v[i];
      if (q) { if (c === q && v[i - 1] !== '\\') q = ''; } else if (c === '"' || (c === "'" && /[=\[({ :]/.test(v[i - 1] || ''))) q = c;
      else if ('([{'.indexOf(c) > -1) depth++; else if (')]}'.indexOf(c) > -1) depth--;
      else if (c === ',' && depth <= 0 && /^, [A-Za-z_$@][\w$.\[\]]*\s?=/.test(v.slice(i, i + 60))) { out.push(v.slice(from, i)); from = i + 2; }
    }
    out.push(v.slice(from)); return out;
  }
  function trace(box, f) {
    var e = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    box.innerHTML = '<div class="a-trace' + (f.code.some(function (l) { return l.length > 32; }) ? ' long' : '') + '"><pre>' + f.code.map(function (l, i) { return '<span class="' + (i + 1 === f.ln ? 'now' : '') + '"><i>' + (i + 1) + '</i>' + (e(l) || ' ') + '</span>'; }).join('') + '</pre><div class="a-mem"><p>Values</p>' +
      (f.v ? parts(f.v).map(function (x) { var k = x.indexOf('='), was = f.old && (', ' + f.old + ',').indexOf(', ' + x + ',') > -1; return '<div class="a-var' + (was ? '' : ' new') + '"><b>' + e(x.slice(0, k)) + '</b><span>' + e(x.slice(k + 1)) + '</span></div>'; }).join('') : '<small>nothing yet</small>') +
      (f.has ? '<p>Output</p><code class="a-print">' + (f.out ? e(f.out).replace(/ \/ /g, '\n') : ' ') + '</code>' : '') + '</div></div>';
  }
  // code and what the browser makes of it. The sample lives in its own shadow root, so its styles never touch the page.
  function look(box, f) {
    var e = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    if (!box.firstChild) { box.innerHTML = '<div class="a-look"><pre><code></code></pre><div class="a-see" inert aria-hidden="true"></div></div>'; box.see = box.querySelector('.a-see').attachShadow({ mode: 'closed' }); if (f.html) box.see.innerHTML = '<style>' + BASE + '</style><div id="stage">' + f.html + '</div><style id="s"></style>'; }
    var c = box.querySelector('code'), was = c.textContent; c.innerHTML = f.code.split('\n').map(function (l) { return '<span' + (was && was.indexOf(l) < 0 ? ' class="new"' : '') + '>' + e(l) + '</span>'; }).join('\n');
    if (f.html) box.see.getElementById('s').textContent = f.code; else box.see.innerHTML = '<style>' + BASE + '</style><div id="stage">' + f.code + '</div>';
  }
  var BASE = ':host{display:block}*{box-sizing:border-box;transition:all .6s cubic-bezier(.22,.8,.24,1)}#stage{font:16px/1.5 system-ui,sans-serif;color:#0f172e;min-height:150px;overflow:hidden}h1,h2,h3,p,ul,ol,table,form,figure{margin:0 0 10px}h1{font-size:26px;line-height:1.2}h2{font-size:21px}h3{font-size:18px}.b,.box{min-width:44px;min-height:44px;padding:8px 12px;border-radius:9px;background:#2f5bd8;color:#fff;font-weight:600;margin:4px}.b:nth-child(2){background:#14794f}.b:nth-child(3){background:#0f172e}button,input,select,textarea{font:inherit;padding:6px 12px;border:1px solid #c3cbdc;border-radius:8px;background:#fff}td,th{border:1px solid #c3cbdc;padding:5px 11px;text-align:left}a{color:#2f5bd8}dialog{border:1px solid #c3cbdc;border-radius:12px;padding:16px 20px}@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}';
  // animations written inside the lesson text
  function inline(host) {
    var d; try { d = JSON.parse(host.getAttribute('data-frames')); } catch (e) { return null; }
    var o = '', has = d.frames.some(function (f) { return f.out; });
    d.frames.forEach(function (f, i) { if (f.names === undefined) f.names = d.names; if (d.kind !== 'look') f.code = d.code; f.html = d.html; if (f.out) o = f.out; f.out = o; f.has = has; f.old = i ? d.frames[i - 1].v : ''; });
    return { draw: d.kind === 'trace' ? trace : d.kind === 'look' ? look : d.kind === 'steps' && (d.names.length > 5 || d.names.some(function (n) { return n.length > 14; })) ? ladder : flow, frames: d.frames };
  }

  /* ---------- player ---------- */
  function mount(host) {
    var def = host.hasAttribute('data-frames') ? inline(host) : A[host.getAttribute('data-anim')]; if (!def) return;
    var i = 0, timer = null, fr = def.frames;
    host.innerHTML = '';
    var stage = el('div', 'anim-stage'), cap = el('p', 'anim-cap'); cap.setAttribute('aria-live', 'polite');
    var bar = el('div', 'anim-bar');
    var bReset = el('button', '', 'Restart'), bPrev = el('button', '', 'Back'), bPlay = el('button', 'go', 'Play'), bNext = el('button', '', 'Next');
    [bReset, bPrev, bPlay, bNext].forEach(function (b) { b.type = 'button'; bar.appendChild(b); });
    var count = el('span', 'anim-count', '');
    bar.appendChild(count);
    host.appendChild(stage); host.appendChild(cap); host.appendChild(bar);
    function show() {
      def.draw(stage, fr[i]); cap.textContent = fr[i].cap || ''; count.textContent = 'Step ' + (i + 1) + ' of ' + fr.length;
      bPrev.disabled = i === 0; bNext.disabled = i === fr.length - 1;
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } bPlay.textContent = i === fr.length - 1 ? 'Play again' : 'Play'; }
    function play() {
      if (timer) { stop(); return; }
      if (i === fr.length - 1) i = 0;
      bPlay.textContent = 'Pause'; show();
      timer = setInterval(function () { if (i < fr.length - 1) { i++; show(); } if (i >= fr.length - 1) stop(); }, 2600);
    }
    bPlay.onclick = play;
    bNext.onclick = function () { stop(); if (i < fr.length - 1) { i++; show(); } };
    bPrev.onclick = function () { stop(); if (i > 0) { i--; show(); } };
    bReset.onclick = function () { stop(); i = 0; show(); };
    show();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.anim[data-anim]'), mount);
})();
