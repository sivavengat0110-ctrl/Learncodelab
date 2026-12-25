// Interview practice, the owner page, the college page and the plans section.
// The questions are NOT in this project: they live in the database, and only people with a plan can open them. One sample is public.
const LEVELS = ['Easy', 'Intermediate', 'Advanced', 'Expert'];
// name, kind (s: service company, p: product company), levels, topics that come first, test: [levels of the questions, minutes], what is known about the real test
const T1 = ['Numbers', 'Strings', 'Arrays', 'Patterns', 'Matrix', 'Hash maps', 'Sorting and searching', 'SQL basics', 'SQL joins', 'SQL groups'];
const T2 = ['Arrays', 'Hash maps', 'Two pointers', 'Sliding window', 'Stack and queue', 'Linked lists', 'Trees', 'Graphs', 'Dynamic programming', 'Backtracking', 'Heap', 'Design', 'Greedy', 'Matrix', 'Strings', 'Sorting and searching'];
const SETS = [
  ['tcs', 'TCS', 's', [1, 2, 3], T1.concat('Dynamic programming', 'Greedy'), [[1, 3], 90], 'Public guides describe two coding questions in 90 minutes for the advanced part.'],
  ['infosys', 'Infosys', 's', [1, 2, 3], T1.concat('Dynamic programming', 'Greedy', 'Graphs'), [[1, 2, 3], 180], 'Public guides describe three questions in three hours for the specialist roles: easy, medium and hard.'],
  ['wipro', 'Wipro', 's', [1, 2], T1, [[1, 1], 60], ''],
  ['cognizant', 'Cognizant', 's', [1, 2], T1.concat('SQL windows'), [[1, 2], 60], ''],
  ['accenture', 'Accenture', 's', [1, 2], T1, [[1, 2], 45], ''],
  ['capgemini', 'Capgemini', 's', [1, 2], T1.concat('Stack and queue'), [[1, 2], 45], ''],
  ['hcltech', 'HCLTech', 's', [1, 2], T1, [[1, 1], 45], ''],
  ['tech-mahindra', 'Tech Mahindra', 's', [1, 2], T1, [[1, 2], 60], ''],
  ['ltimindtree', 'LTIMindtree', 's', [1, 2], T1.concat('Stack and queue'), [[1, 2], 60], ''],
  ['ibm', 'IBM', 's', [1, 2], T1.concat('Stack and queue', 'Two pointers'), [[1, 2], 60], ''],
  ['deloitte', 'Deloitte', 's', [1, 2], ['SQL basics', 'SQL joins', 'SQL groups', 'Strings', 'Arrays', 'Numbers'], [[1, 2], 60], ''],
  ['zoho', 'Zoho', 'p', [1, 2, 3], ['Patterns', 'Numbers', 'Strings', 'Arrays', 'Matrix', 'Stack and queue', 'Backtracking', 'Design'], [[1, 1, 2, 2, 3], 180], 'Public guides describe about five problems with patterns, arrays, strings and numbers, and later a bigger small application.'],
  ['freshworks', 'Freshworks', 'p', [2, 3], T2, [[2, 3], 90], ''],
  ['amazon', 'Amazon', 'p', [2, 3, 4], T2, [[2, 3], 70], ''],
  ['microsoft', 'Microsoft', 'p', [2, 3, 4], T2.concat('Bits'), [[2, 3], 75], ''],
  ['google', 'Google', 'p', [2, 3, 4], T2, [[3, 4], 90], ''],
  ['flipkart', 'Flipkart', 'p', [2, 3, 4], T2, [[2, 3, 3], 90], ''],
  ['paytm', 'Paytm', 'p', [2, 3], T2, [[2, 2], 60], ''],
  ['adobe', 'Adobe', 'p', [2, 3, 4], T2.concat('Bits'), [[2, 3], 75], ''],
  ['data-analyst', 'Data analyst roles', 'p', [1, 2, 3, 4], ['SQL basics', 'SQL joins', 'SQL groups', 'SQL windows', 'SQL recursion'], [[1, 2, 3], 60], 'Only SQL: joins, groups and window functions.']
].map((x) => ({ id: x[0], name: x[1], kind: x[2], levels: x[3], topics: x[4], quick: x[2] === 's' || x[0] === 'zoho' ? 10 : 0, test: x[2] === 's' || x[0] === 'zoho' ? [x[5][0], x[5][1] + 10] : x[5], about: x[6] }));   // quick: short questions (aptitude, reasoning, output, English), one minute for each
// The one public question, so that everybody can see how it feels
const SAMPLE = {
  slug: 'sample', title: 'Two items for one coupon', level: 1, topic: 'Hash maps', kind: 'code', free: true,
  ask: 'You have a coupon for exactly `target` rupees. Find **two different items** whose prices add up to it. Return their positions, the smaller one first. There is exactly one answer.',
  args: [['prices', 'int[]'], ['target', 'int']], ret: 'int[]', limits: ['2 \u2264 length \u2264 10^4'], show: 2, cmp: 'exact', why: ['20 + 70 = 90'],
  hints: ['For a price p you need `target - p`.', 'Remember prices that you have seen in a dictionary: price to position.'],
  how: 'Walk once through the list. For each price ask the dictionary if its partner was already there.', big: 'O(n)',
  sol: 'def solve(prices, target):\n    seen = {}\n    for i, p in enumerate(prices):\n        if target - p in seen:\n            return [seen[target - p], i]\n        seen[p] = i\n    return []',
  tests: [[[[20, 70, 110, 150], 90], [0, 1]], [[[3, 2, 4], 6], [1, 2]], [[[3, 3], 6], [0, 1]], [[[-1, 5, 8, 2], 1], [0, 3]], [[[5, 75, 25, 300], 100], [1, 2]], [[[1, 2, 4, 8, 16, 32], 40], [3, 5]]]
};

const SAMPLE2 = {
  slug: 'sample-aptitude', title: 'The train and the pole', level: 1, topic: 'Aptitude: speed and distance', kind: 'pick', free: true,
  ask: 'A train is 100 m long and goes 36 km/h. How many seconds does it need to pass a pole?', options: ['2.8 seconds', '20 seconds', '10 seconds', '36 seconds'], answer: 2, how: '36 km/h is 36,000 m in 3600 seconds. That is 10 m in one second. The train must go its own length: 100 m. 100 / 10 = 10 seconds.'
};

// The three plans. The rules (students, levels, classes) are also in src/schema.template.sql, function plan_rule. No prices here
const PLANS = [
  { id: 'basic', name: 'Basic', who: 'For one class or a small group.', seats: '100', num: '200+', what: 'coding questions', list: ['Coding and SQL, from easy to intermediate', 'Aptitude and reasoning for beginners', 'Clues, answers and animated explanations', '1 class with its own trainer', 'Dashboard for the trainer: who practised, and how much', 'Student list as an Excel file'] },
  { id: 'essential', name: 'Essential', who: 'For a department with several classes.', seats: '500', num: '500+', what: 'coding questions', plus: 'Everything in Basic, and', list: ['Advanced coding and SQL, and \u201cWhat does this code print?\u201d in Python, JavaScript, C and Java', 'The full aptitude and reasoning set', 'Computer basics and English for the first test round', 'Mock tests with a clock, in the style of companies', 'Up to 10 classes. Each trainer sees only their own class', 'Dashboard for the head: all classes side by side'] },
  { id: 'enterprise', name: 'Enterprise', who: 'For the whole college.', seats: '10,000', num: '1000+', what: 'questions of all kinds', plus: 'Everything in Essential, and', list: ['Expert questions for product companies', '8 projects, built step by step: a cash machine, a calculator, a snake game and more', 'All of computer basics and English', 'Up to 300 classes', 'One dashboard for the whole college, all departments', 'Several people can see the big dashboard, for example every head of department'] }
];

module.exports = function ({ layout, write, esc, ICON, NUDGE, SITE, crumbsLD, provider, jsonScript }) {
  const DATA = `<script id="iv-data" type="application/json">${jsonScript({ levels: LEVELS, sets: SETS })}</script>`;
  // the form for colleges and students: used on the home page and on the interview page. No price anywhere
  const TICK = ICON.check.replace(' aria-label="Completed"', ' aria-hidden="true"');
  const plans = (short) => `<div class="tiers">${PLANS.map((p, i) => `<article class="tier${i === 1 ? ' mid' : ''}"><h3>${p.name}</h3><p>${p.who}</p><p class="tier-n"><b>${p.num}</b><span>${p.what}</span></p><p class="tier-s">Up to ${p.seats} students</p><ul>${p.plus ? `<li class="plus">${p.plus}</li>` : ''}${p.list.map((x) => `<li>${TICK}<span>${esc(x)}</span></li>`).join('')}</ul><button class="btn" type="button" data-plan="${p.id}">Ask for ${p.name}</button></article>`).join('')}
    <p class="tier-one">You study alone? One student can get a plan too, with all questions. <button type="button" data-plan="student">Ask for a student plan</button></p></div>
  <div class="pl-dash"><div><h3>Everybody sees the right dashboard</h3><dl><div><dt>Student</dt><dd>Their own solved questions, levels and badges.</dd></div><div><dt>Trainer</dt><dd>Their own classes: who practised, who needs help.</dd></div><div><dt>Head of the college</dt><dd>All classes and all students in one place.</dd></div></dl></div>
    <div class="pd" aria-hidden="true"><p><b>Solved per student</b><span>Example</span></p>${[['CSE A', .92, 46], ['CSE B', .7, 35], ['IT A', .56, 28], ['ECE A', .38, 19]].map(([n, p, v], i) => `<div><span>${n}</span><i><u style="--p:${p};--i:${i}"></u></i><em>${v}</em></div>`).join('')}</div></div>
  <div class="plans">
    <div class="pl-steps">${short ? `<h3>One code opens everything</h3><p class="cf-say">We send your college its code. Your students type it once.</p>${codeFilm()}</div>` : `<h3>How it works for a college</h3>${codeFilm()}<ol>
      <li><b>You write to us</b><span>Your college, and about how many students.</span></li>
      <li><b>You get your codes</b><span>One for the head of the college, one for the students. The head makes classes, and each class gets its own codes.</span></li>
      <li><b>Students sign in and type the code</b><span>The questions of your plan open at once, on every device.</span></li>
      <li><b>Trainers follow their class</b><span>Solved questions by level, finished lessons, and the last active day of every student.</span></li>
    </ol></div>`}
    <form class="pl-form" id="plan-form" novalidate><h3>Ask for a plan</h3><p>Colleges and single students can write to us. We answer by email.</p>
      <label>Plan<select name="plan"><option value="">I am not sure yet</option>${PLANS.map((p) => `<option value="${p.id}">${p.name}, up to ${p.seats} students</option>`).join('')}<option value="student">One student</option></select></label>
      <label>Your name<input name="name" autocomplete="name" maxlength="80"></label>
      <label>College<input name="college" autocomplete="organization" maxlength="100"></label>
      <label>Email<input name="email" type="email" autocomplete="email" maxlength="120"></label>
      <div class="pl-two"><label><span>Phone <small>if you like</small></span><input name="phone" type="tel" autocomplete="tel" maxlength="20"></label><label>Number of students<input name="students" inputmode="numeric" maxlength="6"></label></div>
      <label><span>Message <small>if you like</small></span><textarea name="message" rows="3" maxlength="900"></textarea></label>
      <label class="pl-trap" aria-hidden="true">Leave this empty<input name="site" tabindex="-1" autocomplete="off"></label>
      <button class="btn primary" type="submit">Send</button><p class="msg" role="status" aria-live="polite"></p>
    </form></div>`;
  // small faces for the thoughts of the students
  const MOOD = { worry: ['#fde7c8', '<path d="M17 21l6-3M37 21l-6-3M21 36q6-5 12 0"/><path class="fc-drop" d="M40 22q4 6 0 8q-4-2 0-8z"/>'], zero: ['#dfe8fd', '<path d="M18 18h6M30 18h6"/><circle class="f" cx="27" cy="35" r="3.500"/>'], dizzy: ['#e9defb', '<path class="fc-turn" style="transform-origin:21px 24px" d="M17 24a4 4 0 1 1 4 4a2.500 2.500 0 0 1 0-5"/><path class="fc-turn" style="transform-origin:34px 24px" d="M30 24a4 4 0 1 1 4 4a2.500 2.500 0 0 1 0-5"/><path d="M20 36q3.500-4 7 0t7 0"/>'], stuck: ['#fbdcd6', '<path d="M18 18l6 3M36 18l-6 3M21 35h12"/>'], smile: ['#d5f0e1', '<path d="M19 33q8 8 16 0"/>'], think: ['#fdf0b8', '<path d="M30 17l6-2M23 35q5 2 9-2"/>'], teacher: ['#d6eef7', '<circle cx="20.500" cy="25" r="5"/><circle cx="33.500" cy="25" r="5"/><path d="M25.500 25h3M21 35q6 4 12 0"/>'] };
  const face = (m) => `<svg class="fc" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="25" fill="${MOOD[m][0]}"/><g fill="none" stroke="#0f172e" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${m === 'dizzy' ? '' : '<g class="fc-eye"><circle class="f" cx="20.500" cy="25" r="1.700"/><circle class="f" cx="33.500" cy="25" r="1.700"/></g>'}${MOOD[m][1]}</g></svg>`;
  const mind = require('./mind')({ esc, face });
  // the film of the code: teacher gives a code, the student types it, the lock opens, the questions come
  const codeFilm = () => `<div class="cf" role="img" aria-label="The teacher sends a code. The student types it once on the phone. The questions open."><div class="cf-card"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="22" r="11"/><path d="M12 56c2-13 10-19 20-19s18 6 20 19"/></svg><b>Your teacher</b><p class="cf-key"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="12" r="4.200"/><path d="M12.200 12H21v3.500M17 12v2.800"/></svg><i></i><i></i><i></i><i></i></p></div>
    <div class="cf-way"><u></u><span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="12" r="4.200"/><path d="M12.200 12H21v3.500M17 12v2.800"/></svg></span></div>
    <div class="cf-phone"><div class="cf-s1"><b>Type your code</b><p><i></i><i></i><i></i><i></i></p><svg viewBox="0 0 24 24" aria-hidden="true"><path class="a" d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="5.500" y="11" width="13" height="9" rx="2.500"/></svg></div><div class="cf-s2"><b>Open!</b>${['Coding', 'SQL', 'Aptitude', 'Projects'].map((x, i) => `<span style="--i:${i}">${TICK}${x}</span>`).join('')}</div></div></div>`;
  const KINDS = [['Coding', 'Write a function and watch the tests turn green.', '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>'], ['SQL', 'Real tables, real queries, from SELECT to windows.', '<ellipse cx="12" cy="6.500" rx="6.500" ry="2.800"/><path d="M5.500 6.500v11c0 1.500 3 2.800 6.500 2.800s6.500-1.300 6.500-2.800v-11M5.500 12c0 1.500 3 2.800 6.500 2.800s6.500-1.300 6.500-2.800"/>'], ['What does it print?', 'Read short code in Python, JavaScript, C and Java.', '<rect x="4" y="5" width="16" height="14" rx="2.500"/><path d="M8 10l2.500 2L8 14M13 14.500h3.500"/>'], ['Aptitude', 'Percent, trains, work, chance. With a film for each topic.', '<circle cx="8" cy="8" r="2.500"/><circle cx="16" cy="16" r="2.500"/><path d="M18 6L6 18"/>'], ['Reasoning', 'Series, codes, families, directions, puzzles.', '<path d="M9.500 18h5M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.9.400-1.600 1-2.100A6 6 0 0 0 12 3z"/>'], ['Computer basics', 'Databases, networks, operating systems, classes, Git.', '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M9 20h6M12 16v4"/>'], ['English', 'Grammar, words and polite emails.', '<path d="M5 19l5-13 5 13M7 14.500h6M17.500 9v10M15 12.500h5"/>'], ['Projects', 'Build a cash machine, a calculator or a snake game, step by step.', '<path d="M12 3.500l7.500 4v9l-7.500 4-7.500-4v-9zM4.500 7.500l7.500 4 7.500-4M12 11.500v9"/>']];
  // the moving picture: tests that turn green one after another
  const show = () => `<div class="iv-show" aria-hidden="true"><div class="ivs-code"><i></i><i></i><i></i><pre><b>def</b> solve(prices, target):
    seen = {}
    <b>for</b> i, p <b>in</b> enumerate(prices):
        <b>if</b> target - p <b>in</b> seen:
            <b>return</b> [seen[target - p], i]
        seen[p] = i</pre></div><div class="ivs-tests">${[1, 2, 3, 4, 5, 6].map((n) => `<span style="--i:${n}">Test ${n}${ICON.check.replace(' aria-label="Completed"', ' aria-hidden="true"')}</span>`).join('')}</div><p class="ivs-done"><b>All tests passed</b><span>Easy</span><span>Intermediate</span><span>Advanced</span><span>Expert</span></p></div>`;

  function run() {
    // mood of the face, what the student thinks, our answer
    const faq = [
      ['worry', 'I go blank when the interview starts', 'Many people do. Your head needs to know the feeling before the real day. Start a mock test with a clock, first a short one. After five of them, the clock is just a clock.', 'clocks', 'Five mock tests, and the clock is just a clock.'],
      ['zero', 'I have never written a line of code', 'Then begin with the free Python course. Ten small lessons are enough to try the first easy questions here. Nobody starts at \u201cexpert\u201d.', ['stairs', ['Hello', 'Easy', '', '', '', '']], 'Start at the first step. Nobody starts at the top.'],
      ['dizzy', 'Trains, pipes, percent: aptitude makes me dizzy', 'Watch the film first, then solve. A train that really moves past a pole is easier than a formula. Two short questions a day are better than fifty on Sunday.', 'train', 'See it move once, and you will not forget it.'],
      ['stuck', 'I look at a question for an hour. What now?', 'Take one clue. Still stuck? Take the next one. Then watch the idea, and at the end read the answer. You can also ask in Doubts, and other learners will help you.', 'clues', 'One clue. One more. Then the film. You are never alone.'],
      ['smile', 'Can I practise in the bus?', 'Yes. Aptitude, reasoning and \u201cWhat does it print?\u201d work very well on a phone. For long code, a laptop is nicer. Python, JavaScript and SQL run in the browser, with nothing to install.', 'phone', 'Two questions before your stop.'],
      ['think', 'My teacher gave me a code. Where does it go?', 'Into the box at the top of this page. Type it once, and your questions open on every device. No code yet? Then use the form above: for your whole college, or only for you.', 'lock', 'Type it once. Everything opens.'],
      ['teacher', 'I am a trainer. How do I know who really practises?', 'Open your dashboard. You see each student of your class: solved questions by level, finished lessons and the last active day. So you can help the quiet ones early.', 'bars', 'You see it at once, and you can help early.', 'Dr. Nair']
    ];
    write('practice/index.html', layout({
      file: 'practice/index.html', depth: 1, title: `Coding Interview and Aptitude Practice | ${SITE.name}`, styles: ['practice.css', 'mind.css'], scripts: ['preview.js', 'practice.js', 'plans.js', 'mind.js', 'app.js'],
      desc: 'Practise for campus interviews: coding in Python, JavaScript and SQL, aptitude, reasoning, computer basics and English, with tests, clues and animated explanations.',
      ld: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f[1], acceptedAnswer: { '@type': 'Answer', text: f[2] } })) }, crumbsLD([['Home', ''], ['Interview practice', 'practice/index.html']])],
      body: `<section class="hero iv-hero"><div class="wrap"><div class="iv-top"><div><h1>Crack your coding interview</h1>
  <p class="lede">Coding, SQL, aptitude and reasoning, from easy to expert. Write your answer, watch the tests turn green, and see the idea as a small film.</p>
  <div class="cta"><a class="btn primary" href="solve.html?question=sample">Try one question ${NUDGE()}</a><a class="btn" href="#plan">Get a plan</a></div><p class="iv-also"><a href="solve.html?question=sample-aptitude">Or try an aptitude question</a></p></div>${show()}</div></div></section>
<section class="section iv-in" id="iv-in" hidden><div class="wrap" id="iv-room"></div></section>
<section class="section" id="iv-code-box"><div class="wrap"><div class="iv-gate">
  <div><h2>Does your college have a plan?</h2><p>Type the code that your teacher gave you. Once is enough.</p>${codeFilm()}</div>
  <form id="code-form" class="iv-code" novalidate><label for="c-code">College code</label><div><input id="c-code" name="code" maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Your code"><button class="btn primary" type="submit">Open the questions</button></div><p class="msg" role="status" aria-live="polite"></p></form></div></div></section>
<section class="section tint iv-about"><div class="wrap"><div class="sec-head"><h2>What you practise here</h2><p>Eight kinds of questions in one place. You choose the kind and the level.</p></div>
  <ul class="iv-kinds">${KINDS.map(([n, t, d], i) => `<li style="--i:${i}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg><b>${n}</b><p>${t}</p></li>`).join('')}</ul>
  <h3 class="iv-h3">Four levels, one after another</h3>
  <ol class="iv-steps">${[['Easy', 'Numbers, text, lists. A good start for campus tests.'], ['Intermediate', 'Windows, trees, grids, stacks. The step that most students need.'], ['Advanced', 'Dynamic programming, heaps, shortest ways. For product companies.'], ['Expert', 'The questions people talk about for years.']].map(([n, t], i) => `<li style="--i:${i}"><i aria-hidden="true">${[0, 1, 2, 3].map((k) => `<u${k <= i ? ' class="on"' : ''}></u>`).join('')}</i><b>${n}</b><p>${t}</p></li>`).join('')}</ol></div></section>
<section class="section"><div class="wrap"><div class="sec-head"><h2>Practise in the style of a company</h2><p>Each set mixes the topics and the difficulty that fit such a test. Start a mock test with a clock when you feel ready.</p></div>
  <div class="iv-sets">${SETS.map((s) => `<div class="iv-set" data-set="${s.id}"><b>${esc(s.name)}</b><span>${s.levels.map((l) => LEVELS[l - 1]).filter((x, i, a) => i === 0 || i === a.length - 1).join(' to ')}</span><small>Mock test: ${s.quick ? s.quick + ' short and ' + s.test[0].length + ' coding questions' : s.test[0].length + ' questions'}, ${s.test[1]} minutes</small></div>`).join('')}</div>
  <p class="iv-note">The names only say which style a set has. All questions are written by ${esc(SITE.name)}. We are not connected with these companies, and real tests can be different.</p></div></section>
<section class="section tint" id="plan"><div class="wrap"><div class="sec-head"><h2>For colleges and students</h2><p>Help your students get ready for campus interviews.</p></div>${plans()}</div></section>
<section class="section"><div class="wrap mf-sec"><div class="sec-head"><h2>Nervous? Good, let us talk</h2><p>Everybody has such a thought. Look what happens to it.</p></div>${mind(faq, 'Arjun')}</div></section>${DATA}`
    }));
    write('practice/solve.html', layout({
      file: 'practice/solve.html', depth: 1, title: `Solve a question | ${SITE.name}`, desc: 'Write your answer, run the tests and watch the idea.', noindex: true, styles: ['practice.css'], ld: [],
      scripts: ['editor.js', 'runner.js', 'judge.js', 'ideas.js', 'doubts.js', 'preview.js', 'practice.js', 'app.js'],
      body: `<div class="wrap sv"><div class="sv-top"><a class="btn small" href="index.html">${ICON.back}<span>All questions</span></a><div class="sv-mock" id="sv-mock" hidden></div><div class="sv-nav"><button class="btn small" id="sv-prev" type="button" aria-label="The question before" hidden>${ICON.back}</button><button class="btn small" id="sv-next" type="button" hidden><span>Next question</span>${ICON.arrow}</button></div></div>
  <div class="sv-wait" id="sv-wait" role="status">Loading the question\u2026</div>
  <div class="sv-grid" id="sv" hidden><section class="sv-left"><h1 id="sv-t"></h1><p class="sv-chips" id="sv-chips"></p>
    <div class="sv-tabs" role="tablist" aria-label="About this question">${[['ask', 'Question'], ['idea', 'Watch the idea'], ['clue', 'Clues'], ['sol', 'Answer'], ['talk', 'Doubts']].map(([k, n], i) => `<button type="button" role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${n}</button>`).join('')}</div>
    ${['ask', 'idea', 'clue', 'sol', 'talk'].map((k, i) => `<div class="sv-panel" role="tabpanel" id="p-${k}" aria-labelledby="t-${k}"${i ? ' hidden' : ''}></div>`).join('')}</section>
  <section class="sv-right" aria-label="Your answer"><div class="sv-bar"><div class="sv-langs" role="group" aria-label="Language" id="sv-langs"></div><span id="sv-clock" class="sv-clock" aria-label="Time on this question">0:00</span><button class="btn small ghost" id="sv-reset" type="button">Reset</button></div>
    <div id="sv-ed" class="editor" role="group" aria-label="Code editor"></div>
    <div class="sv-run"><span id="sv-status" role="status" aria-live="polite">Loading editor\u2026</span><button class="btn small" id="sv-try" type="button">Run the examples</button><button class="btn small primary" id="sv-send" type="button">Check all tests</button></div>
    <div class="sv-out" id="sv-out" aria-live="polite"></div></section></div></div>
<script id="iv-sample" type="application/json">${jsonScript({ sample: SAMPLE, 'sample-aptitude': SAMPLE2 })}</script>${DATA}`
    }));
    write('owner.html', layout({
      file: 'owner.html', depth: 0, title: `Owner page | ${SITE.name}`, desc: 'Only for the owner of this site.', noindex: true, styles: ['practice.css'], ld: [], scripts: ['owner.js', 'app.js'],
      body: `<div class="wrap ow"><div class="page-head"><h1>Owner page</h1><p class="lede" id="ow-say">Loading\u2026</p></div><div id="ow" hidden></div></div>`
    }));
    write('college.html', layout({
      file: 'college.html', depth: 0, title: `My college | ${SITE.name}`, desc: 'Your college plan.', noindex: true, styles: ['practice.css'], ld: [], scripts: ['owner.js', 'app.js'],
      body: `<div class="wrap ow"><div class="page-head"><h1>My college</h1><p class="lede" id="ow-say">Loading\u2026</p></div><div id="cl" hidden></div></div>`
    }));
  }
  return { run, plans, show, mind, SETS, PLANS };
};
