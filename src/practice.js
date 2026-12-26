// Interview practice, the owner page, the college page and the plans section.
// The questions are NOT in this project: they live in the database, and only people with a plan can open them. One sample is public.
const LEVELS = ['Easy', 'Intermediate', 'Advanced', 'Expert'];
// Every company stands alone. Companies with a similar test share topics, and "part" gives each of them its own share of the short questions.
// [id, name, levels of the coding questions, coding topics, short questions (start of the topic), test: [levels of the coding questions, minutes], short questions in the test, about, part]
const SOFT = ['Numbers', 'Strings', 'Arrays', 'Sorting and searching'];
const MATHS = ['Aptitude: number', 'Aptitude: percent', 'Aptitude: profit', 'Aptitude: time and work', 'Aptitude: speed', 'Aptitude: averages', 'Aptitude: ratio', 'Aptitude: HCF', 'Aptitude: simple', 'Aptitude: areas'], THINK = ['Reasoning: number series', 'Reasoning: letter series', 'Reasoning: coding', 'Reasoning: blood', 'Reasoning: directions', 'Reasoning: order', 'Reasoning: odd', 'Reasoning: analogies', 'Reasoning: seating'], WORDS = ['English: '];
const SETS = [
  ['tcs', 'TCS', [1, 2, 3], SOFT.concat('Dynamic programming', 'Greedy'), MATHS.concat('Aptitude: data', 'Aptitude: probability', 'Aptitude: permutation', 'Reasoning: number series', 'Reasoning: order', 'Reasoning: seating', 'Reasoning: puzzles', 'Reasoning: data', 'English: sentence', 'English: reading', 'English: find'), [[1, 3], 100], 10, 'A lot of number work, then two coding questions.'],
  ['infosys', 'Infosys', [1, 2, 3], ['Arrays', 'Hash maps', 'Greedy', 'Graphs', 'Dynamic programming', 'Matrix', 'Strings', 'Two pointers', 'SQL joins', 'SQL groups'], ['Reasoning: ', 'Aptitude: permutation', 'Aptitude: probability', 'Aptitude: linear', 'Aptitude: quadratic', 'Aptitude: data', 'Output: Python', 'Computer: data structures', 'English: reading'], [[1, 2, 3], 190], 10, 'Logic puzzles, then an easy, a medium and a hard program.', [0, 2]],
  ['wipro', 'Wipro', [1, 2], ['Numbers', 'Strings', 'Arrays', 'Patterns', 'SQL basics'], MATHS.concat(THINK, WORDS), [[1, 1], 70], 10, 'The basics done well, and an email or essay round.', [0, 3]],
  ['hcltech', 'HCLTech', [1, 2], ['Numbers', 'Arrays', 'Sorting and searching', 'Matrix', 'Strings', 'SQL basics'], MATHS.concat(THINK, WORDS, 'Computer: '), [[1, 1], 70], 10, 'Aptitude and computer basics, then two easy programs.', [1, 3]],
  ['techm', 'Tech Mahindra', [1, 2], ['Strings', 'Arrays', 'Hash maps', 'Numbers', 'SQL basics', 'SQL joins'], MATHS.concat(THINK, WORDS, 'Output: C'), [[1, 1], 70], 10, 'Aptitude, clear English and a little C.', [2, 3]],
  ['cognizant', 'Cognizant', [1, 2], ['Strings', 'Hash maps', 'Stack and queue', 'Matrix', 'Arrays', 'Numbers', 'SQL basics', 'SQL joins', 'SQL groups', 'SQL windows'], ['Output: ', 'Computer: databases', 'Computer: web', 'Aptitude: ', 'Reasoning: coding', 'Reasoning: number series', 'English: '], [[1, 2], 70], 10, 'Reading code and SQL count here, next to coding.', [0, 3]],
  ['capgemini', 'Capgemini', [1, 2], ['Numbers', 'Strings', 'Arrays', 'Two pointers', 'Stack and queue', 'Linked lists', 'Bits', 'Patterns', 'SQL basics'], ['Output: ', 'Computer: ', 'Reasoning: ', 'English: '], [[1, 2], 70], 10, 'Pseudo code, picture puzzles and English.', [1, 3]],
  ['ltim', 'LTIMindtree', [1, 2], ['Arrays', 'Strings', 'Sorting and searching', 'Hash maps', 'Matrix', 'Recursion', 'Numbers', 'SQL basics', 'SQL joins'], ['Aptitude: ', 'Reasoning: ', 'Output: Java', 'Output: C', 'English: '], [[1, 2], 70], 10, 'A fair mix of aptitude, logic and two programs.', [2, 3]],
  ['accenture', 'Accenture', [1, 2], ['Numbers', 'Arrays', 'Strings', 'Two pointers', 'Sorting and searching', 'SQL basics', 'SQL groups'], ['Computer: ', 'English: ', 'Reasoning: ', 'Aptitude: data', 'Aptitude: percent', 'Output: '], [[1, 2], 70], 10, 'English and logic, computer basics, two programs.', [0, 3]],
  ['ibm', 'IBM', [1, 2, 3], ['Strings', 'Arrays', 'Hash maps', 'Greedy', 'Sliding window', 'Numbers', 'SQL joins', 'SQL groups'], ['Reasoning: number series', 'Reasoning: letter series', 'Aptitude: data', 'Aptitude: ', 'Computer: ', 'English: professional', 'English: calls'], [[1, 2], 60], 10, 'Number series first, then useful programs.', [1, 3]],
  ['deloitte', 'Deloitte', [1, 2], ['Numbers', 'Strings', 'Arrays', 'Matrix', 'Hash maps', 'SQL basics', 'SQL groups', 'SQL joins'], ['English: ', 'Reasoning: conclusions', 'Reasoning: arguments', 'Reasoning: data', 'Reasoning: ', 'Aptitude: data', 'Aptitude: ', 'Computer: '], [[1, 2], 90], 10, 'Charts, clear thinking and good English.', [2, 3]],
  ['zoho', 'Zoho', [1, 2, 3], ['Patterns', 'Numbers', 'Matrix', 'Recursion', 'Backtracking', 'Design', 'Linked lists', 'Bits', 'Strings', 'Arrays'], ['Output: C', 'Output: Java', 'Aptitude: number', 'Aptitude: permutation', 'Reasoning: puzzles'], [[1, 1, 2, 2, 3], 190], 10, 'Patterns, grids and programs from zero, and reading C code.'],
  ['freshworks', 'Freshworks', [1, 2], ['Hash maps', 'Two pointers', 'Sliding window', 'Stack and queue', 'Strings', 'Arrays'], ['Output: JavaScript'], [[2, 2], 60], 0, 'Medium programs with lists, texts and hash maps.'],
  ['paytm', 'Paytm', [1, 2, 3], ['Arrays', 'Linked lists', 'Stack and queue', 'Trees', 'Sorting and searching', 'Numbers', 'Greedy', 'SQL groups'], ['Output: Java', 'Output: Python'], [[1, 2, 2], 75], 0, 'Data structures and money problems.'],
  ['amazon', 'Amazon', [2, 3], ['Arrays', 'Hash maps', 'Trees', 'Graphs', 'Heap', 'Sliding window', 'Design', 'Two pointers'], [], [[2, 3], 70], 0, 'Data structures: trees, graphs, heaps and fast lists.'],
  ['flipkart', 'Flipkart', [2, 3], ['Greedy', 'Sorting and searching', 'Graphs', 'Dynamic programming', 'Matrix', 'Stack and queue', 'Heap', 'Strings'], [], [[2, 2, 3], 90], 0, 'Three programs: orders, routes and the best choice.'],
  ['google', 'Google', [3, 4], ['Dynamic programming', 'Graphs', 'Trees', 'Matrix', 'Strings', 'Heap', 'Two pointers', 'Hash maps'], [], [[3, 4], 90], 0, 'The hard ones: advanced and expert problems.'],
  ['microsoft', 'Microsoft', [2, 3, 4], ['Linked lists', 'Trees', 'Strings', 'Matrix', 'Design', 'Backtracking', 'Arrays', 'Dynamic programming'], [], [[2, 3, 3], 90], 0, 'Clean code: lists, trees and grids.'],
  ['adobe', 'Adobe', [2, 3, 4], ['Arrays', 'Bits', 'Stack and queue', 'Dynamic programming', 'Two pointers', 'Sliding window', 'Numbers', 'Sorting and searching'], [], [[2, 3], 90], 0, 'Lists, bits and careful maths.'],
  ['data-analyst', 'Data analyst', [1, 2, 3, 4], ['SQL basics', 'SQL joins', 'SQL groups', 'SQL windows', 'SQL recursion'], ['Computer: databases', 'Aptitude: data'], [[1, 2, 3], 60], 0, 'Only SQL and charts: joins, groups and window functions.']
].map((x) => ({ id: x[0], name: x[1], levels: x[2], topics: x[3], pick: x[4], quick: x[6], test: x[5], about: x[7], part: x[8] }));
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
  { id: 'basic', name: 'Basic', who: 'For one class or a small group.', seats: '100', num: '550+', what: 'questions and tasks', list: ['Coding and SQL, from easy to intermediate', 'Aptitude, reasoning and grammar: the 26 most important topics', '10 small projects, step by step: a cash machine, a snake game, a typing test and more', 'Clues, answers and animated explanations', '1 class with its own trainer', 'Dashboard for the trainer: who practised, and how much', 'Student list as an Excel file'] },
  { id: 'essential', name: 'Essential', who: 'For a department with several classes.', seats: '500', num: '1,100+', what: 'questions and tasks', plus: 'Everything in Basic, and', list: ['Advanced coding and SQL, and \u201cWhat does this code print?\u201d in Python, JavaScript, C and Java', '55 topics of aptitude, reasoning and grammar, with charts, dice and mirror images', 'Computer basics for the first test round', '10 real apps with a page, a server and a database: bill splitter, booking, GST invoices, help desk and more', 'Mock tests with a clock, in the style of companies', 'Up to 10 classes. Each trainer sees only their own class', 'Dashboard for the head: all classes side by side'] },
  { id: 'enterprise', name: 'Enterprise', who: 'For the whole college.', seats: '10,000', num: '4,500+', what: 'questions of all kinds', plus: 'Everything in Essential, and', list: ['All 81 topics: more than 1,000 questions each for aptitude, reasoning and grammar', '13 big projects from the first line to the internet: live camera AI, delivery with tracking, video platform, booking system and more', 'Expert questions for product companies', 'All of computer basics', 'Up to 300 classes', 'One dashboard for the whole college, all departments', 'Several people can see the big dashboard, for example every head of department'] }
];

const LESSONS = require('./topics'), PROJECTS = require('./projects.json');   // only names and short texts. The steps are in the database
module.exports = function ({ layout, write, esc, ICON, NUDGE, SITE, crumbsLD, provider, jsonScript }) {
  const DATA = `<script id="iv-data" type="application/json">${jsonScript({ levels: LEVELS, sets: SETS, order: LESSONS.order, learn: LESSONS.learn, projects: PROJECTS })}</script>`;
  // the form for colleges and students: used on the home page and on the interview page. No price anywhere
  const TICK = ICON.check.replace(' aria-label="Completed"', ' aria-hidden="true"');
  const plans = (short) => `<div class="tiers">${PLANS.map((p, i) => `<article class="tier${i === 1 ? ' mid' : ''}"><h3>${p.name}</h3><p>${p.who}</p><p class="tier-n"><b>${p.num}</b><span>${p.what}</span></p><p class="tier-s">Up to ${p.seats} students</p><ul>${p.plus ? `<li class="plus">${p.plus}</li>` : ''}${p.list.map((x) => `<li>${TICK}<span>${esc(x)}</span></li>`).join('')}</ul><button class="btn" type="button" data-plan="${p.id}">Ask for ${p.name}</button></article>`).join('')}
    <p class="tier-one">You study alone? One student can get a plan too, with all questions. <button type="button" data-plan="student">Ask for a student plan</button></p></div>
  <div class="pl-dash"><div><h3>Everybody sees the right dashboard</h3><dl><div><dt>Student</dt><dd>Their own solved questions, levels and badges.</dd></div><div><dt>Trainer</dt><dd>Their own classes: who practised, who needs help.</dd></div><div><dt>Head of the college</dt><dd>All classes and all students in one place.</dd></div></dl></div>
    <div class="pd" aria-hidden="true"><p><b>Solved per student</b><span>Example</span></p>${[['CSE A', .92, 46], ['CSE B', .7, 35], ['IT A', .56, 28], ['ECE A', .38, 19]].map(([n, p, v], i) => `<div><span>${n}</span><i><u style="--p:${p};--i:${i}"></u></i><em>${v}</em></div>`).join('')}</div></div>
  <div class="plans">
    <div class="pl-steps"><h3>How it works for a college</h3>${collegeFilm(short ? '' : '../')}<p class="pl-see"><a class="btn" href="${short ? '' : '../'}college.html#demo">See the trainer dashboard</a></p></div>
    <form class="pl-form" id="plan-form" novalidate><h3>Ask for a plan</h3><p>Choose the plan here. We answer by email.</p>
      <fieldset class="pf-who"><legend>Who is it for?</legend>${[['college', 'A college', 'Many students and trainers'], ['student', 'Only me', 'One student']].map(([v, n, t], i) => `<label><input type="radio" name="who" value="${v}"${i ? '' : ' checked'}><b>${n}</b><span>${t}</span></label>`).join('')}</fieldset>
      <fieldset class="pf-plan"><legend>Which plan?</legend>${PLANS.map((p) => `<label><input type="radio" name="plan" value="${p.id}"><b>${p.name}</b><span>${p.num} ${p.what}</span></label>`).join('')}</fieldset>
      <label>Your name<input name="name" autocomplete="name" maxlength="80"></label>
      <label data-only="college">College<input name="college" autocomplete="organization" maxlength="100"></label>
      <label>Email<input name="email" type="email" autocomplete="email" maxlength="120"></label>
      <div class="pl-two"><label><span>Phone <small>if you like</small></span><input name="phone" type="tel" autocomplete="tel" maxlength="20"></label><label data-only="college">Number of students<input name="students" inputmode="numeric" maxlength="6"></label></div>
      <label><span>Message <small>if you like</small></span><textarea name="message" rows="3" maxlength="900"></textarea></label>
      <label class="pl-trap" aria-hidden="true">Leave this empty<input name="site" tabindex="-1" autocomplete="off"></label>
      <button class="btn primary" type="submit">Send</button><p class="msg" role="status" aria-live="polite"></p>
    </form></div>`;
  const mind = require('./mind')({ esc });
  // the film for colleges: four steps, one after another. assets/plans.js moves it on, the steps are also buttons
  const FILM = [['Choose a plan', 'You tell us which plan, and for how many students.'], ['Give us your college email', 'One email ending for everybody, or a list with the exact emails.'], ['Your students sign in', 'The right email opens the questions at once. Every other email stays out.'], ['Teachers see everything', 'Who practised, what is solved, and who needs help.']];
  const collegeFilm = (root) => `<div class="sf" data-step="0"><div class="sf-stage" aria-hidden="true">
      <div class="sf-s"><p class="sf-h">Your plan</p><div class="sf-pl">${['Basic', 'Essential', 'Enterprise'].map((n, i) => `<div><b>${n}</b><u></u><u></u><u></u>${i === 1 ? TICK : ''}</div>`).join('')}</div><p class="sf-n"><b>500</b> students</p><svg class="sf-cur" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.500L10 19z"/></svg></div>
      <div class="sf-s"><p class="sf-h">Who may come in?</p><p class="sf-in"><span>@your-college.ac.in</span></p><ul class="sf-ml">${['asha', 'ravi', 'nila', 'omar'].map((n, i) => `<li style="--i:${i}">${TICK}${n}@your-college.ac.in</li>`).join('')}</ul></div>
      <div class="sf-s"><div class="sf-go ok"><img src="${root}assets/mind/woman-student.webp" width="320" height="320" alt="" loading="lazy"><p><b>asha@your-college.ac.in</b><span>${TICK}Welcome, the questions are open</span></p></div><div class="sf-go no"><img src="${root}assets/mind/man-shrugging.webp" width="320" height="320" alt="" loading="lazy"><p><b>someone@gmail.com</b><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>Not from your college</span></p></div></div>
      <div class="sf-s"><p class="sf-h">Class CSE A</p><div class="sf-d"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="46"/><circle class="v" cx="60" cy="60" r="46" pathLength="100"/><text x="60" y="68">82%</text></svg><div>${[['Asha', 92], ['Ravi', 74], ['Nila', 58], ['Omar', 31]].map(([n, v], i) => `<p style="--v:${v}%;--i:${i}"><span>${n}</span><i><u></u></i></p>`).join('')}</div></div></div>
    </div><ol class="sf-l">${FILM.map(([h, t], i) => `<li><button type="button" aria-pressed="${!i}"><b>${h}</b><span>${t}</span></button></li>`).join('')}</ol></div>`;
  const KINDS = [['Coding', 'Write a function and watch the tests turn green.', '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>'], ['SQL', 'Real tables, real queries, from SELECT to windows.', '<ellipse cx="12" cy="6.500" rx="6.500" ry="2.800"/><path d="M5.500 6.500v11c0 1.500 3 2.800 6.500 2.800s6.500-1.300 6.500-2.800v-11M5.500 12c0 1.500 3 2.800 6.500 2.800s6.500-1.300 6.500-2.800"/>'], ['What does it print?', 'Read short code in Python, JavaScript, C and Java.', '<rect x="4" y="5" width="16" height="14" rx="2.500"/><path d="M8 10l2.500 2L8 14M13 14.500h3.500"/>'], ['Aptitude', 'Percent, trains, work, chance. With a film for each topic.', '<circle cx="8" cy="8" r="2.500"/><circle cx="16" cy="16" r="2.500"/><path d="M18 6L6 18"/>'], ['Reasoning', 'Series, codes, families, directions, puzzles.', '<path d="M9.500 18h5M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.9.400-1.600 1-2.100A6 6 0 0 0 12 3z"/>'], ['Computer basics', 'Databases, networks, operating systems, classes, Git.', '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M9 20h6M12 16v4"/>'], ['Grammar and communication', 'Correct sentences, good words, polite emails.', '<path d="M5 19l5-13 5 13M7 14.500h6M17.500 9v10M15 12.500h5"/>'], ['Projects', 'Build a cash machine, a calculator or a snake game, step by step.', '<path d="M12 3.500l7.500 4v9l-7.500 4-7.500-4v-9zM4.500 7.500l7.500 4 7.500-4M12 11.500v9"/>']];
  // the moving picture: tests that turn green one after another
  const show = () => `<div class="iv-show" aria-hidden="true"><div class="ivs-code"><i></i><i></i><i></i><pre><b>def</b> solve(prices, target):
    seen = {}
    <b>for</b> i, p <b>in</b> enumerate(prices):
        <b>if</b> target - p <b>in</b> seen:
            <b>return</b> [seen[target - p], i]
        seen[p] = i</pre></div><div class="ivs-tests">${[1, 2, 3, 4, 5, 6].map((n) => `<span style="--i:${n}">Test ${n}${ICON.check.replace(' aria-label="Completed"', ' aria-hidden="true"')}</span>`).join('')}</div><p class="ivs-done"><b>All tests passed</b><span>Easy</span><span>Intermediate</span><span>Advanced</span><span>Expert</span></p></div>`;

  function run() {
    write('practice/index.html', layout({
      file: 'practice/index.html', depth: 1, title: `Coding Interview and Aptitude Practice | ${SITE.name}`, styles: ['practice.css', 'mind.css'], scripts: ['preview.js', 'practice.js', 'plans.js', 'mind.js', 'app.js'],
      desc: 'Practise for campus interviews: coding in Python, JavaScript and SQL, aptitude, reasoning, computer basics and English, with tests, clues and animated explanations.',
      body: `<section class="hero iv-hero"><div class="wrap"><div class="iv-top"><div><h1>Crack your coding interview</h1>
  <p class="lede">Coding, SQL, aptitude and reasoning, from easy to expert. Write your answer, watch the tests turn green, and see the idea as a small film.</p>
  <div class="cta"><a class="btn primary" href="solve.html?question=sample">Try one question ${NUDGE()}</a><a class="btn" href="#plan">Get a plan</a></div><p class="iv-also"><a href="solve.html?question=sample-aptitude">Or try an aptitude question</a></p></div>${show()}</div></div></section>
<section class="section iv-in" id="iv-in" hidden><div class="wrap" id="iv-room"></div></section>
<section class="section" id="iv-code-box"><div class="wrap"><div class="iv-gate">
  <div><h2>Is your college with us?</h2><p id="iv-why">Sign in with your college email.</p></div><p class="iv-gb"><button class="btn primary" type="button" id="iv-mail">Continue with college email</button><button class="btn" type="button" id="iv-has" aria-expanded="false" aria-controls="code-form">I have a code</button></p>
  <form id="code-form" class="iv-code" hidden novalidate><label for="c-code">College code</label><div><input id="c-code" name="code" maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Your code"><button class="btn primary" type="submit">Open the questions</button></div><p class="msg" role="status" aria-live="polite"></p></form></div></div></section>
<section class="section tint iv-about"><div class="wrap"><div class="sec-head"><h2>What you practise here</h2><p>Eight kinds of questions in one place. You choose the kind and the level.</p></div>
  <ul class="iv-kinds">${KINDS.map(([n, t, d], i) => `<li style="--i:${i}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg><b>${n}</b><p>${t}</p></li>`).join('')}</ul>
  <h3 class="iv-h3">Four levels, one after another</h3>
  <ol class="iv-steps">${[['Easy', 'Numbers, text, lists. A good start for campus tests.'], ['Intermediate', 'Windows, trees, grids, stacks. The step that most students need.'], ['Advanced', 'Dynamic programming, heaps, shortest ways. For product companies.'], ['Expert', 'The questions people talk about for years.']].map(([n, t], i) => `<li style="--i:${i}"><i aria-hidden="true">${[0, 1, 2, 3].map((k) => `<u${k <= i ? ' class="on"' : ''}></u>`).join('')}</i><b>${n}</b><p>${t}</p></li>`).join('')}</ol></div></section>
<section class="section" id="projects"><div class="wrap"><div class="sec-head"><h2>33 projects for your resume</h2><p>Ten small ones, ten real apps with a server and a database, and thirteen big ones that you put online, like the work in companies today. All tools in them have a free level.</p></div>
  <div class="iv-grid">${PROJECTS.slice().sort((a, b) => b.tier - a.tier).map((x, i) => `<div class="iv-tile bd-tile" style="--n:${Math.min(i, 12)}"><b>${esc(x.title)}</b><span>${esc(x.what)}</span><p class="bd-stack">${x.stack.map((y) => `<span>${esc(y)}</span>`).join('')}</p><small>${['', 'Basic', 'Essential', 'Enterprise'][x.tier]}, ${x.steps} steps, about ${x.hours} hours</small></div>`).join('')}</div></div></section>
<section class="section" id="learn"><div class="wrap"><div class="sec-head"><h2>Learn a topic first</h2><p>Free short lessons: the idea, the tricks, and solved examples step by step.</p></div>
  <div class="iv-grid three">${LESSONS.GROUPS.map((g, i) => `<a class="iv-tile" style="--n:${i}" href="../${g.id}/index.html"><b>${g.name}</b><span>${g.list.length} topics: ${g.list.slice(0, 5).map((t) => t.name).join(', ')} and more</span></a>`).join('')}</div></div></section>
<section class="section iv-comp"><div class="wrap"><div class="sec-head"><h2>Practise in the style of a company</h2><p>Every company has its own mix of topics. Start a mock test with a clock when you feel ready.</p></div>
  <div class="iv-sets">${SETS.map((s) => `<div class="iv-set" data-set="${s.id}"><b>${esc(s.name)}</b><span>${s.levels.map((l) => LEVELS[l - 1]).filter((x, i, a) => i === 0 || i === a.length - 1).join(' to ')}</span><small>Mock test: ${s.quick ? s.quick + ' short and ' + s.test[0].length + ' coding questions' : s.test[0].length + ' questions'}, ${s.test[1]} minutes</small><p>${esc(s.about)}</p></div>`).join('')}</div>
  <p class="iv-note">The names only say which style a set has. All questions are written by ${esc(SITE.name)}. We are not connected with these companies, and real tests can be different.</p></div></section>
<section class="section tint" id="plan"><div class="wrap"><div class="sec-head"><h2>For colleges and students</h2><p>Help your students get ready for campus interviews.</p></div>${plans()}</div></section>
<section class="section"><div class="wrap mf-sec"><div class="sec-head"><h2>Nervous? Good, let us talk</h2></div>${mind('practice', '../')}</div></section>${DATA}`
    }));
    write('practice/solve.html', layout({
      file: 'practice/solve.html', depth: 1, title: `Solve a question | ${SITE.name}`, desc: 'Write your answer, run the tests and watch the idea.', noindex: true, styles: ['practice.css'], ld: [],
      scripts: ['editor.js', 'runner.js', 'native.js', 'typed.js', 'judge.js', 'ideas.js', 'figure.js', 'doubts.js', 'preview.js', 'practice.js', 'app.js'],
      body: `<div class="wrap sv"><div class="sv-top"><a class="btn small" href="index.html">${ICON.back}<span>All questions</span></a><div class="sv-mock" id="sv-mock" hidden></div><div class="sv-nav"><button class="btn small" id="sv-prev" type="button" aria-label="The question before" hidden>${ICON.back}</button><button class="btn small" id="sv-next" type="button" hidden><span>Next question</span>${ICON.arrow}</button></div></div>
  <div class="sv-wait ldr" id="sv-wait" data-text="Loading the question"></div>
  <div class="sv-grid" id="sv" hidden><section class="sv-left"><h1 id="sv-t"></h1><p class="sv-chips" id="sv-chips"></p>
    <div class="sv-tabs" role="tablist" aria-label="About this question">${[['ask', 'Question'], ['idea', 'Watch the idea'], ['clue', 'Clues'], ['sol', 'Answer'], ['talk', 'Doubts']].map(([k, n], i) => `<button type="button" role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${n}</button>`).join('')}</div>
    ${['ask', 'idea', 'clue', 'sol', 'talk'].map((k, i) => `<div class="sv-panel" role="tabpanel" id="p-${k}" aria-labelledby="t-${k}"${i ? ' hidden' : ''}></div>`).join('')}</section>
  <section class="sv-right" aria-label="Your answer"><div class="sv-bar"><label class="sv-langs"><span>Language</span><select id="sv-langs"></select></label><span id="sv-clock" class="sv-clock" aria-label="Time on this question">0:00</span><button class="btn small ghost" id="sv-reset" type="button">Reset</button></div>
    <div id="sv-ed" class="editor" role="group" aria-label="Code editor"></div>
    <div class="sv-run"><span id="sv-status" role="status" aria-live="polite">Loading editor\u2026</span><button class="btn small" id="sv-try" type="button">Run the examples</button><button class="btn small primary" id="sv-send" type="button">Check all tests</button></div>
    <div class="sv-out" id="sv-out" aria-live="polite"></div></section></div></div>
<script id="iv-sample" type="application/json">${jsonScript({ sample: SAMPLE, 'sample-aptitude': SAMPLE2 })}</script>${DATA}`
    }));
    write('owner.html', layout({
      file: 'owner.html', depth: 0, title: `Owner page | ${SITE.name}`, desc: 'Only for the owner of this site.', noindex: true, styles: ['practice.css', 'trainer.css'], ld: [], scripts: ['trainer.js', 'owner.js', 'app.js'],
      body: `<div class="wrap ow shut"><div class="page-head"><h1>Owner page</h1><p class="lede" id="ow-say"></p></div><div class="ldr" id="ow-load" data-text="Opening your page"></div><div id="ow" hidden></div></div>`
    }));
    write('college.html', layout({
      file: 'college.html', depth: 0, title: `My college | ${SITE.name}`, desc: 'Your college plan.', noindex: true, styles: ['practice.css', 'trainer.css'], ld: [], scripts: ['trainer.js', 'owner.js', 'app.js'],
      body: `<div class="wrap ow"><div class="page-head"><h1 id="ow-h">My college</h1><p class="lede" id="ow-say"></p></div><div class="ldr" id="ow-load" data-text="One moment"></div><div id="cl" hidden></div></div>`
    }));
  }
  return { run, plans, show, mind, SETS, PLANS };
};
