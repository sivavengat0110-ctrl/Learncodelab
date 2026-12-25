// Interview practice, the owner page, the college page and the plans section.
// The questions are NOT in this project: they live in the database, and only people with a plan can open them. One sample is public.
const COUNT = { total: 147, levels: [50, 49, 32, 16], code: 117, sql: 30 };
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
].map((x) => ({ id: x[0], name: x[1], kind: x[2], levels: x[3], topics: x[4], test: x[5], about: x[6] }));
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

// The three plans. The rules (students, levels, classes) are also in src/schema.template.sql, function plan_rule. No prices here
const PLANS = [
  { id: 'basic', name: 'Basic', who: 'For one class or a small group.', seats: '100', list: [`${COUNT.levels[0] + COUNT.levels[1]} questions: easy and intermediate`, 'Clues, answers and animated explanations', '1 class with its own trainer', 'Dashboard for the trainer: who practised, and how much', 'Student list as an Excel file'] },
  { id: 'essential', name: 'Essential', who: 'For a department with several classes.', seats: '500', plus: 'Everything in Basic, and', list: [`${COUNT.levels[0] + COUNT.levels[1] + COUNT.levels[2]} questions: also advanced`, 'Mock tests with a clock, in the style of companies', 'Up to 10 classes. Each trainer sees only their own class', 'Dashboard for the head: all classes side by side'] },
  { id: 'enterprise', name: 'Enterprise', who: 'For the whole college.', seats: '10,000', plus: 'Everything in Essential, and', list: [`All ${COUNT.total} questions: also expert`, 'Up to 300 classes', 'One dashboard for the whole college, all departments', 'Several people can see the big dashboard, for example every head of department'] }
];

module.exports = function ({ layout, write, esc, ICON, NUDGE, SITE, crumbsLD, provider, jsonScript }) {
  const DATA = `<script id="iv-data" type="application/json">${jsonScript({ levels: LEVELS, sets: SETS, count: COUNT })}</script>`;
  // the form for colleges and students: used on the home page and on the interview page. No price anywhere
  const TICK = ICON.check.replace(' aria-label="Completed"', ' aria-hidden="true"');
  const plans = () => `<div class="tiers">${PLANS.map((p, i) => `<article class="tier${i === 1 ? ' mid' : ''}"><h3>${p.name}</h3><p>${p.who}</p><p class="tier-n"><span>up to</span><b>${p.seats}</b><span>students</span></p><ul>${p.plus ? `<li class="plus">${p.plus}</li>` : ''}${p.list.map((x) => `<li>${TICK}<span>${esc(x)}</span></li>`).join('')}</ul><button class="btn" type="button" data-plan="${p.id}">Ask for ${p.name}</button></article>`).join('')}
    <p class="tier-one">You study alone? One student can get a plan too, with all questions. <button type="button" data-plan="student">Ask for a student plan</button></p></div>
  <div class="pl-dash"><div><h3>Everybody sees the right dashboard</h3><dl><div><dt>Student</dt><dd>Their own solved questions, levels and badges.</dd></div><div><dt>Trainer</dt><dd>Their own classes: who practised, who needs help.</dd></div><div><dt>Head of the college</dt><dd>All classes and all students in one place.</dd></div></dl></div>
    <div class="pd" aria-hidden="true"><p><b>Solved per student</b><span>Example</span></p>${[['CSE A', .92, 46], ['CSE B', .7, 35], ['IT A', .56, 28], ['ECE A', .38, 19]].map(([n, p, v], i) => `<div><span>${n}</span><i><u style="--p:${p};--i:${i}"></u></i><em>${v}</em></div>`).join('')}</div></div>
  <div class="plans">
    <div class="pl-steps"><h3>How it works for a college</h3><ol>
      <li><b>You write to us</b><span>Your college, and about how many students.</span></li>
      <li><b>You get your codes</b><span>One for the head of the college, one for the students. The head makes classes, and each class gets its own codes.</span></li>
      <li><b>Students sign in and type the code</b><span>The questions of your plan open at once, on every device.</span></li>
      <li><b>Trainers follow their class</b><span>Solved questions by level, finished lessons, and the last active day of every student.</span></li>
    </ol><p class="pl-code" aria-hidden="true"><span>K7PM</span><span>42XD</span></p></div>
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
  // the moving picture: tests that turn green one after another
  const show = () => `<div class="iv-show" aria-hidden="true"><div class="ivs-code"><i></i><i></i><i></i><pre><b>def</b> solve(prices, target):
    seen = {}
    <b>for</b> i, p <b>in</b> enumerate(prices):
        <b>if</b> target - p <b>in</b> seen:
            <b>return</b> [seen[target - p], i]
        seen[p] = i</pre></div><div class="ivs-tests">${[1, 2, 3, 4, 5, 6].map((n) => `<span style="--i:${n}">Test ${n}${ICON.check.replace(' aria-label="Completed"', ' aria-hidden="true"')}</span>`).join('')}</div><p class="ivs-done"><b>All tests passed</b><span>Easy</span><span>Intermediate</span><span>Advanced</span><span>Expert</span></p></div>`;

  function run() {
    const faq = [
      ['Are these the real questions of TCS, Wipro or Zoho?', 'No. We wrote every question ourselves. The company sets have the same kind of topics and difficulty, so you practise the right things. Real tests change, so please also read the page of the company. We are not connected with any of these companies.'],
      ['Which languages can I use?', 'Python, JavaScript and SQL. They run in your browser, so nothing has to be installed. C++ and Java are not possible here yet.'],
      ['How do I get in?', 'With a plan of your college, or a plan for yourself. Write to us with the form on this page. If your college has a plan, ask your teacher for the code.'],
      ['Are the courses still free?', 'Yes. All courses, levels and badges stay free. Only the interview questions need a plan.']
    ];
    write('practice/index.html', layout({
      file: 'practice/index.html', depth: 1, title: `Coding Interview Practice: Easy to Expert | ${SITE.name}`, styles: ['practice.css'], scripts: ['practice.js', 'plans.js', 'app.js'],
      desc: `${COUNT.total} coding interview questions from easy to expert, in Python, JavaScript and SQL, with tests, clues and animated explanations. For colleges and students.`,
      ld: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) }, crumbsLD([['Home', ''], ['Interview practice', 'practice/index.html']])],
      body: `<section class="hero iv-hero"><div class="wrap"><div class="iv-top"><div><h1>Crack your coding interview</h1>
  <p class="lede">${COUNT.total} questions from easy to expert. Write your answer, watch the tests turn green, and see every idea as a small film.</p>
  <div class="cta"><a class="btn primary" href="solve.html?question=sample">Try one question ${NUDGE()}</a><a class="btn" href="#plan">Get a plan</a></div></div>${show()}</div></div></section>
<section class="section iv-in" id="iv-in" hidden><div class="wrap" id="iv-room"></div></section>
<section class="section" id="iv-code-box"><div class="wrap"><div class="iv-gate">
  <div><h2>Does your college have a plan?</h2><p>Type the code that your teacher gave you.</p></div>
  <form id="code-form" class="iv-code" novalidate><label for="c-code">College code</label><div><input id="c-code" name="code" maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="K7PM 42XD"><button class="btn primary" type="submit">Open the questions</button></div><p class="msg" role="status" aria-live="polite"></p></form></div></div></section>
<section class="section tint iv-about"><div class="wrap"><div class="sec-head"><h2>Four levels, one after another</h2><p>You can start where you like. Every question has clues, an answer and a film that shows the idea.</p></div>
  <ol class="iv-steps">${[['Easy', 'Numbers, text, lists. A good start for campus tests.'], ['Intermediate', 'Windows, trees, grids, stacks. The step that most students need.'], ['Advanced', 'Dynamic programming, heaps, shortest ways. For product companies.'], ['Expert', 'The questions people talk about for years.']].map(([n, t], i) => `<li style="--i:${i}"><b>${n}</b><strong>${COUNT.levels[i]}</strong><small>questions</small><p>${t}</p></li>`).join('')}</ol></div></section>
<section class="section"><div class="wrap"><div class="sec-head"><h2>Practise in the style of a company</h2><p>Each set mixes the topics and the difficulty that fit such a test. Start a mock test with a clock when you feel ready.</p></div>
  <div class="iv-sets">${SETS.map((s) => `<div class="iv-set" data-set="${s.id}"><b>${esc(s.name)}</b><span>${s.levels.map((l) => LEVELS[l - 1]).filter((x, i, a) => i === 0 || i === a.length - 1).join(' to ')}</span><small>Mock test: ${s.test[0].length} questions, ${s.test[1]} minutes</small></div>`).join('')}</div>
  <p class="iv-note">The names only say which style a set has. All questions are written by ${esc(SITE.name)}. We are not connected with these companies, and real tests can be different.</p></div></section>
<section class="section tint" id="plan"><div class="wrap"><div class="sec-head"><h2>For colleges and students</h2><p>Help your students get ready for campus interviews.</p></div>${plans()}</div></section>
<section class="section"><div class="wrap faq-sec"><div class="sec-head"><h2>Questions</h2></div><div class="faq">${faq.map((f) => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</div></div></section>${DATA}`
    }));
    write('practice/solve.html', layout({
      file: 'practice/solve.html', depth: 1, title: `Solve a question | ${SITE.name}`, desc: 'Write your answer, run the tests and watch the idea.', noindex: true, styles: ['practice.css'], ld: [],
      scripts: ['editor.js', 'runner.js', 'judge.js', 'ideas.js', 'doubts.js', 'practice.js', 'app.js'],
      body: `<div class="wrap sv"><div class="sv-top"><a class="btn small" href="index.html">${ICON.back}<span>All questions</span></a><div class="sv-mock" id="sv-mock" hidden></div><div class="sv-nav"><button class="btn small" id="sv-prev" type="button" aria-label="The question before" hidden>${ICON.back}</button><button class="btn small" id="sv-next" type="button" hidden><span>Next question</span>${ICON.arrow}</button></div></div>
  <div class="sv-wait" id="sv-wait" role="status">Loading the question\u2026</div>
  <div class="sv-grid" id="sv" hidden><section class="sv-left"><h1 id="sv-t"></h1><p class="sv-chips" id="sv-chips"></p>
    <div class="sv-tabs" role="tablist" aria-label="About this question">${[['ask', 'Question'], ['idea', 'Watch the idea'], ['clue', 'Clues'], ['sol', 'Answer'], ['talk', 'Doubts']].map(([k, n], i) => `<button type="button" role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${n}</button>`).join('')}</div>
    ${['ask', 'idea', 'clue', 'sol', 'talk'].map((k, i) => `<div class="sv-panel" role="tabpanel" id="p-${k}" aria-labelledby="t-${k}"${i ? ' hidden' : ''}></div>`).join('')}</section>
  <section class="sv-right" aria-label="Your answer"><div class="sv-bar"><div class="sv-langs" role="group" aria-label="Language" id="sv-langs"></div><span id="sv-clock" class="sv-clock" aria-label="Time on this question">0:00</span><button class="btn small ghost" id="sv-reset" type="button">Reset</button></div>
    <div id="sv-ed" class="editor" role="group" aria-label="Code editor"></div>
    <div class="sv-run"><span id="sv-status" role="status" aria-live="polite">Loading editor\u2026</span><button class="btn small" id="sv-try" type="button">Run the examples</button><button class="btn small primary" id="sv-send" type="button">Check all tests</button></div>
    <div class="sv-out" id="sv-out" aria-live="polite"></div></section></div></div>
<script id="iv-sample" type="application/json">${jsonScript(SAMPLE)}</script>${DATA}`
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
  return { run, plans, show, COUNT, SETS, PLANS };
};
