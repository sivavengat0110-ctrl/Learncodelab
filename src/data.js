// All course and lesson content lives here. Edit this file, then run: node src/build.js
// Every lesson page, course page, sitemap entry and SEO tag is generated from it.
// IMPORTANT: write your own lesson text. Do not copy from W3Schools, books or other sites.

const COURSES = [
  {
    id: 'html',
    name: 'HTML',
    badge: '</>',
    color: '#CDF3EA',
    ink: '#0B5E55',
    mode: 'web',
    lang: 'html',
    tagline: 'Build your first web page',
    desc: 'Learn HTML from zero. Short lessons, a live editor on every page, and a small challenge to finish each one.',
    lessons: [
      {
        slug: 'first-page',
        title: 'Your first web page',
        desc: 'Learn what HTML tags and elements are, then write headings and paragraphs and see them in your browser straight away.',
        body: `
<p>Every web page you have ever visited is written in <strong>HTML</strong>, short for HyperText Markup Language. HTML does not make things pretty. It tells the browser <em>what each piece of content is</em>: a heading, a paragraph, a picture, a link.</p>
<h2>Tags and elements</h2>
<p>You mark content with <strong>tags</strong>. Most tags come in pairs: an opening tag, the content, and a closing tag that starts with a slash. Together they make an <strong>element</strong>.</p>
<pre><code>&lt;h1&gt;Hello, world&lt;/h1&gt;
&lt;p&gt;This is a paragraph.&lt;/p&gt;</code></pre>
<p><code>&lt;h1&gt;</code> is the main heading of a page. There are six heading levels, from <code>&lt;h1&gt;</code> (largest) to <code>&lt;h6&gt;</code> (smallest). <code>&lt;p&gt;</code> holds a paragraph of text.</p>
<h2>Try it</h2>
<p>The editor already has a tiny page in it. Press <strong>Run</strong> to see it, then change the words and run again. Nothing you do here can break anything, so experiment freely.</p>`,
        starter: `<h1>My first page</h1>
<p>I am learning HTML.</p>`,
        task: 'Change the heading to a title of your own, then add a <strong>second paragraph</strong> below the first one.',
        expect: { in: 'code', re: /<p>[\s\S]*<\/p>[\s\S]*<p>[\s\S]*<\/p>/i }
      },
      {
        slug: 'links-and-images',
        title: 'Links and images',
        desc: 'Use the anchor and image tags to add clickable links and pictures to a page, and learn what href, src and alt mean.',
        body: `
<p>The web is a web because pages link to each other. A link uses the <code>&lt;a&gt;</code> tag (the "a" stands for anchor). Where the link goes is set by the <code>href</code> attribute.</p>
<pre><code>&lt;a href="https://example.com"&gt;Visit Example&lt;/a&gt;</code></pre>
<p>An <strong>attribute</strong> is extra information placed inside the opening tag, written as <code>name="value"</code>.</p>
<h2>Pictures</h2>
<p>Pictures use <code>&lt;img&gt;</code>. This tag has no closing partner because it has no content inside. Two attributes matter most:</p>
<ul>
  <li><code>src</code> is the address of the image file.</li>
  <li><code>alt</code> is a short text description. Screen readers read it aloud and browsers show it if the picture fails to load. It also helps search engines understand your page.</li>
</ul>
<p>Always write a useful <code>alt</code>. "Dog" is better than nothing, "Brown dog catching a ball" is better still.</p>`,
        starter: `<h2>My favourite places</h2>
<p>Visit <a href="https://example.com">this site</a> to learn more.</p>
<img src="https://placehold.co/300x120?text=My+picture" alt="A grey placeholder picture">`,
        task: 'Add a <strong>second link</strong> to any website you like.',
        expect: { in: 'code', re: /<a\s[^>]*href=[\s\S]*<a\s[^>]*href=/i }
      },
      {
        slug: 'lists',
        title: 'Lists',
        desc: 'Write bulleted and numbered lists in HTML with ul, ol and li, and learn when to use each one.',
        body: `
<p>Lists are everywhere: shopping lists, menus, steps in a recipe. HTML has two main kinds.</p>
<ul>
  <li><code>&lt;ul&gt;</code> is an <strong>unordered list</strong>, shown with bullets. Use it when the order does not matter.</li>
  <li><code>&lt;ol&gt;</code> is an <strong>ordered list</strong>, shown with numbers. Use it for steps.</li>
</ul>
<p>Inside either one, each item is wrapped in <code>&lt;li&gt;</code> (list item).</p>
<pre><code>&lt;ol&gt;
  &lt;li&gt;Boil water&lt;/li&gt;
  &lt;li&gt;Add tea&lt;/li&gt;
  &lt;li&gt;Wait three minutes&lt;/li&gt;
&lt;/ol&gt;</code></pre>
<p>Notice the indentation. Browsers ignore it, but it makes your code far easier for people to read.</p>`,
        starter: `<h2>Things I like</h2>
<ul>
  <li>Coffee</li>
  <li>Music</li>
</ul>`,
        task: 'Add a <strong>numbered list</strong> (<code>&lt;ol&gt;</code>) with three steps for making your favourite food.',
        expect: { in: 'code', re: /<ol[^>]*>[\s\S]*(<li[^>]*>[\s\S]*){3}<\/ol>/i }
      }
    ]
  },
  {
    id: 'css',
    name: 'CSS',
    badge: '{ }',
    color: '#D6E6FF',
    ink: '#1E40AF',
    mode: 'web',
    lang: 'html',
    tagline: 'Make pages look great',
    desc: 'Learn CSS by changing real pages: colours, spacing and animation, with instant results in the live editor.',
    lessons: [
      {
        slug: 'colors-and-text',
        title: 'Colours and text',
        desc: 'Change the colour and size of text with CSS. Learn selectors, properties and values with a live editor.',
        body: `
<p>If HTML is the skeleton of a page, <strong>CSS</strong> is its clothing. CSS stands for Cascading Style Sheets and controls how HTML looks.</p>
<p>A CSS rule has three parts: a <strong>selector</strong> (which elements to style), a <strong>property</strong> (what to change) and a <strong>value</strong> (what to change it to).</p>
<pre><code>h1 {
  color: navy;
  font-size: 40px;
}</code></pre>
<p>Here <code>h1</code> is the selector. <code>color</code> and <code>font-size</code> are properties. Each property ends with a semicolon.</p>
<h2>Colour names and codes</h2>
<p>You can use colour names such as <code>tomato</code> or <code>teal</code>, or hex codes such as <code>#4f46e5</code>. In this course the CSS sits inside a <code>&lt;style&gt;</code> tag at the top of the page.</p>`,
        starter: `<style>
  h1 { color: navy; }
  p  { font-size: 18px; }
</style>

<h1>Colourful heading</h1>
<p>CSS changes how things look.</p>`,
        task: 'Make the heading colour <code>tomato</code> and the paragraph font size <code>24px</code>.',
        expect: { in: 'code', re: /(?=[\s\S]*h1\s*\{[^}]*tomato)(?=[\s\S]*24px)/i }
      },
      {
        slug: 'box-model',
        title: 'The box model: padding, border and margin',
        desc: 'Understand the CSS box model. See how padding, border and margin change the space around an element.',
        body: `
<p>Every element on a web page is a rectangular box. CSS lets you control the space in and around that box with three properties:</p>
<ul>
  <li><strong>padding</strong> is the space between the content and the border (inside the box).</li>
  <li><strong>border</strong> is the line around the box.</li>
  <li><strong>margin</strong> is the space outside the border, pushing other elements away.</li>
</ul>
<pre><code>.card {
  padding: 24px;
  border: 2px solid #333;
  margin: 20px;
}</code></pre>
<p>A handy way to remember the order, from the inside out: content, padding, border, margin.</p>
<p>A <strong>class</strong> selector starts with a dot. <code>.card</code> styles every element that has <code>class="card"</code> in its HTML.</p>`,
        starter: `<style>
  .card {
    background: #fff3cd;
    border: 2px solid #333;
  }
</style>

<div class="card">I am a card.</div>`,
        task: 'Give the card <code>padding: 24px;</code> and <code>margin: 20px;</code>.',
        expect: { in: 'code', re: /(?=[\s\S]*padding\s*:\s*24px)(?=[\s\S]*margin\s*:\s*20px)/i }
      },
      {
        slug: 'animations',
        title: 'Make it move with CSS animations',
        desc: 'Create your first CSS animation with keyframes. Make a ball slide across the screen and change how far it travels.',
        body: `
<p>CSS can animate things without any JavaScript. You need two ingredients.</p>
<ol>
  <li>A <code>@keyframes</code> block that describes the animation: where it starts and where it ends.</li>
  <li>An <code>animation</code> property on the element that says which keyframes to use, how long it takes and whether it repeats.</li>
</ol>
<pre><code>.ball {
  animation: slide 2s infinite alternate;
}
@keyframes slide {
  from { transform: translateX(0); }
  to   { transform: translateX(200px); }
}</code></pre>
<p><code>2s</code> is the duration, <code>infinite</code> repeats forever, and <code>alternate</code> plays forwards and then backwards so the ball goes back and forth.</p>
<p>Animate <code>transform</code> and <code>opacity</code> when you can. Browsers handle those very smoothly.</p>`,
        starter: `<style>
  .ball {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: coral;
    animation: slide 2s infinite alternate;
  }
  @keyframes slide {
    from { transform: translateX(0); }
    to   { transform: translateX(200px); }
  }
</style>

<div class="ball"></div>`,
        task: 'Make the ball travel <code>300px</code> instead of 200px.',
        expect: { in: 'code', re: /translateX\(\s*300px\s*\)/i }
      }
    ]
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    badge: 'JS',
    color: '#D4EEFB',
    ink: '#075985',
    mode: 'web',
    lang: 'html',
    tagline: 'Add behaviour and games',
    desc: 'Learn JavaScript by making things happen: print results, write functions and build a tiny click game.',
    lessons: [
      {
        slug: 'variables-and-console',
        title: 'Variables and the console',
        desc: 'Store values in JavaScript variables, do maths with them and print results using console.log.',
        body: `
<p><strong>JavaScript</strong> is the programming language of the web. It makes pages react to clicks, calculate things and update without reloading.</p>
<h2>Variables</h2>
<p>A variable is a labelled box that holds a value. Create one with <code>let</code>.</p>
<pre><code>let apples = 7;
let boxes = 6;
console.log(apples * boxes);</code></pre>
<p><code>console.log()</code> prints a value to the <strong>console</strong>, the place programmers look to check what their code is doing. In the editor, the console output appears under the preview after you press Run.</p>
<h2>Maths</h2>
<p>JavaScript understands <code>+</code>, <code>-</code>, <code>*</code> (times) and <code>/</code> (divide). Use brackets to control the order, just like in school.</p>`,
        starter: `<script>
  let apples = 7;
  let boxes = 6;
  console.log("Total:", apples * boxes);
</script>`,
        task: 'Change the numbers so that the console prints <code>100</code>.',
        expect: { in: 'out', re: /\b100\b/ }
      },
      {
        slug: 'functions',
        title: 'Functions',
        desc: 'Learn how to write and call JavaScript functions, pass in values and get a result back with return.',
        body: `
<p>A <strong>function</strong> is a reusable recipe. You write the steps once, give the recipe a name, and then use it as many times as you like.</p>
<pre><code>function greet(name) {
  return "Hello, " + name + "!";
}
console.log(greet("Asha"));</code></pre>
<ul>
  <li><code>name</code> inside the brackets is a <strong>parameter</strong>: a value the function receives.</li>
  <li><code>return</code> sends a result back to whoever called the function.</li>
  <li><code>greet("Asha")</code> <strong>calls</strong> the function with the value "Asha".</li>
</ul>
<p>Functions keep programs short and tidy. If you notice yourself copying the same lines again and again, that is a sign to turn them into a function.</p>`,
        starter: `<script>
  function greet(name) {
    return "Hello, " + name + "!";
  }
  console.log(greet("Asha"));
</script>`,
        task: 'Write a function called <code>square</code> that returns a number multiplied by itself, then print <code>square(9)</code>.',
        expect: { in: 'out', re: /\b81\b/ }
      },
      {
        slug: 'click-game',
        title: 'Your first game: a click counter',
        desc: 'Build a tiny click game in JavaScript. Learn events, the DOM and how to update the page when a button is pressed.',
        body: `
<p>Now let us make a page that reacts to you. We need three ideas.</p>
<ul>
  <li>The <strong>DOM</strong> is the browser's live copy of your HTML. JavaScript can read and change it.</li>
  <li><code>document.getElementById("btn")</code> finds one element by its <code>id</code>.</li>
  <li>An <strong>event listener</strong> waits for something to happen, such as a click, and then runs a function.</li>
</ul>
<pre><code>btn.addEventListener("click", function () {
  score += 1;
  scoreText.textContent = score;
});</code></pre>
<p>Each click adds one to <code>score</code> and writes the new number onto the page. Press Run, then click the button in the preview.</p>
<p>Games are built from exactly this loop: <em>player does something, the program updates its state, the screen shows the new state.</em></p>`,
        starter: `<button id="btn">Click me!</button>
<p>Score: <span id="score">0</span></p>

<script>
  let score = 0;
  const btn = document.getElementById("btn");
  const scoreText = document.getElementById("score");

  btn.addEventListener("click", function () {
    score += 1;
    scoreText.textContent = score;
  });
</script>`,
        task: 'Make every click give <strong>5 points</strong> instead of 1. Run it and click the button to test.',
        expect: { in: 'code', re: /score\s*\+=\s*5|score\s*=\s*score\s*\+\s*5/ }
      }
    ]
  },
  {
    id: 'python',
    name: 'Python',
    badge: 'Py',
    color: '#D5F5DF',
    ink: '#166534',
    mode: 'python',
    lang: 'python',
    tagline: 'The friendliest first language',
    desc: 'Learn Python step by step. Your code runs right in the browser, so there is nothing to install.',
    lessons: [
      {
        slug: 'print-and-variables',
        title: 'Print and variables',
        desc: 'Write your first Python program. Learn print(), variables and simple maths, and run the code in your browser.',
        body: `
<p><strong>Python</strong> is popular because it reads almost like English. It is used for websites, data analysis, automation and artificial intelligence.</p>
<h2>print()</h2>
<p>The <code>print()</code> function shows something on the screen.</p>
<pre><code>print("Hello, world")</code></pre>
<h2>Variables</h2>
<p>A variable stores a value under a name. You create one with <code>=</code>.</p>
<pre><code>name = "Asha"
print("Hello,", name)
print(2 + 3)</code></pre>
<p>Text goes inside quotes and is called a <strong>string</strong>. Numbers do not need quotes. Python does the maths for you: <code>+</code>, <code>-</code>, <code>*</code>, <code>/</code>.</p>
<p>Your Python code runs inside your browser. The first run may take a few seconds while Python loads.</p>`,
        starter: `name = "Asha"
print("Hello,", name)
print(2 + 3)`,
        task: 'Change <code>name</code> to your own name, and add a line that prints <code>10 * 4</code>.',
        expect: { in: 'out', re: /Hello,\s*\S+[\s\S]*\b40\b/ }
      },
      {
        slug: 'if-else',
        title: 'Making decisions with if and else',
        desc: 'Learn how Python programs make decisions using if, elif and else, with comparison operators and indentation.',
        body: `
<p>Programs become useful when they can choose. In Python you do that with <code>if</code> and <code>else</code>.</p>
<pre><code>age = 15
if age &gt;= 18:
    print("Adult")
else:
    print("Minor")</code></pre>
<p>The line with <code>if</code> asks a yes-or-no question. If the answer is yes, the indented lines below it run. Otherwise the <code>else</code> part runs.</p>
<h2>Indentation matters</h2>
<p>Python uses the <strong>four spaces</strong> at the start of a line to know which lines belong inside the <code>if</code>. Forget them and you will get an error.</p>
<h2>Comparisons</h2>
<p><code>==</code> equal, <code>!=</code> not equal, <code>&gt;</code> greater, <code>&lt;</code> smaller, <code>&gt;=</code> and <code>&lt;=</code>. Note that one <code>=</code> stores a value, while two <code>==</code> compare.</p>`,
        starter: `age = 15
if age >= 18:
    print("Adult")
else:
    print("Minor")`,
        task: 'Change <code>age</code> so the program prints <code>Adult</code>.',
        expect: { in: 'out', re: /Adult/ }
      },
      {
        slug: 'loops',
        title: 'Repeating things with loops',
        desc: 'Use a Python for loop with range() to repeat actions. Print number sequences and learn how start and stop values work.',
        body: `
<p>Computers are great at repeating things without getting bored. A <strong>for loop</strong> runs the same indented lines several times.</p>
<pre><code>for i in range(1, 4):
    print(i)</code></pre>
<p>This prints 1, 2 and 3. <code>range(1, 4)</code> starts at 1 and stops <em>before</em> 4. That "stops before" rule trips up almost every beginner, so remember it.</p>
<p>On each round the variable <code>i</code> takes the next number. You can use it in your own calculations, for example <code>print(i * 2)</code>.</p>
<h2>Loops everywhere</h2>
<p>Loops are how programs handle lists of users, rows in a file or frames in a game. Once you are comfortable with <code>for</code>, a huge part of programming opens up.</p>`,
        starter: `for i in range(1, 4):
    print(i)`,
        task: 'Change the loop so it prints the numbers <code>1</code> to <code>5</code>, one per line.',
        expect: { in: 'out', re: /^\s*1\s+2\s+3\s+4\s+5\s*$/ }
      },
      {
        slug: 'functions-and-lists',
        title: 'Lists and functions',
        desc: 'Store many values in a Python list and write your own function that adds them up. A first step towards real programs.',
        body: `
<p>A <strong>list</strong> keeps many values together, written inside square brackets.</p>
<pre><code>marks = [3, 4, 5]
print(len(marks))     # how many items
print(marks[0])       # first item: 3</code></pre>
<p>Counting starts at <strong>0</strong>, so the first item is <code>marks[0]</code>. Everything after <code>#</code> is a comment for humans. Python ignores it.</p>
<h2>Your own function</h2>
<p>Use <code>def</code> to define a function and <code>return</code> to give a value back.</p>
<pre><code>def total(numbers):
    result = 0
    for n in numbers:
        result += n
    return result</code></pre>
<p>The function loops through the list and adds each number to <code>result</code>. Python also has a built-in <code>sum()</code> that does the same, but writing it yourself shows how loops and functions fit together.</p>`,
        starter: `def total(numbers):
    result = 0
    for n in numbers:
        result += n
    return result

marks = [3, 4]
print(total(marks))`,
        task: 'Add one more number to <code>marks</code> so the program prints <code>12</code>.',
        expect: { in: 'out', re: /\b12\b/ }
      }
    ]
  },
  {
    id: 'sql',
    name: 'SQL',
    badge: 'SQL',
    color: '#CFF3F8',
    ink: '#155E75',
    mode: 'sql',
    lang: 'sql',
    tagline: 'Ask questions of your data',
    desc: 'Learn SQL by querying a real table in your browser. Pick columns, filter rows, sort and summarise data.',
    lessons: [
      {
        slug: 'select-basics',
        title: 'SELECT: reading data from a table',
        desc: 'Write your first SQL query. Learn SELECT and FROM to read all or some columns from a table of students.',
        body: `
<p><strong>SQL</strong> (Structured Query Language) is how you ask questions of a database. Almost every app you use, from banking to shopping, keeps its data in tables and reads it with SQL.</p>
<p>A table is like a spreadsheet: columns across the top, one row per record. This lesson comes with a table called <code>students</code> with the columns <code>id</code>, <code>name</code>, <code>city</code> and <code>marks</code>.</p>
<pre><code>SELECT * FROM students;</code></pre>
<ul>
  <li><code>SELECT</code> says what you want to see.</li>
  <li><code>*</code> means "every column".</li>
  <li><code>FROM students</code> says which table to read.</li>
  <li>The semicolon <code>;</code> ends the query.</li>
</ul>
<h2>Choosing columns</h2>
<p>Instead of <code>*</code> you can list the columns you want, separated by commas, for example <code>SELECT name, marks FROM students;</code>. Asking only for what you need is a good habit.</p>`,
        starter: `SELECT * FROM students;`,
        task: 'Change the query so it shows only the <code>name</code> and <code>city</code> columns.',
        expect: { in: 'code', re: /select\s+name\s*,\s*city\s+from\s+students/i }
      },
      {
        slug: 'where-and-order',
        title: 'WHERE and ORDER BY: filter and sort',
        desc: 'Filter rows with WHERE and sort results with ORDER BY. Learn comparison operators and text values in SQL.',
        body: `
<p>Real tables have thousands of rows, so you need to pick the ones you care about. <code>WHERE</code> filters rows. <code>ORDER BY</code> sorts them.</p>
<pre><code>SELECT name, marks
FROM students
WHERE marks &gt; 60
ORDER BY marks DESC;</code></pre>
<p>This shows students with more than 60 marks, highest first. <code>DESC</code> means descending. Leave it out, or write <code>ASC</code>, for lowest first.</p>
<h2>Comparing</h2>
<p>You can use <code>=</code>, <code>!=</code>, <code>&gt;</code>, <code>&lt;</code>, <code>&gt;=</code> and <code>&lt;=</code>. Text values go inside <strong>single quotes</strong>, like <code>city = 'Madurai'</code>. SQL keywords are not case sensitive, but text values are compared exactly as written, so write them the way they are stored.</p>
<p>Combine conditions with <code>AND</code> and <code>OR</code>.</p>`,
        starter: `SELECT name, marks
FROM students
WHERE marks > 60
ORDER BY marks DESC;`,
        task: 'Change the filter so it shows only students whose city is <code>\'Chennai\'</code>.',
        expect: { in: 'code', re: /where[\s\S]*city\s*=\s*'chennai'/i }
      },
      {
        slug: 'count-and-average',
        title: 'COUNT and AVG: summarising data',
        desc: 'Use SQL aggregate functions COUNT, AVG, MIN and MAX to summarise a table in a single query.',
        body: `
<p>Sometimes you do not want the rows, you want an answer: how many students are there, or what is the average mark? SQL has <strong>aggregate functions</strong> for that.</p>
<pre><code>SELECT COUNT(*) FROM students;
SELECT AVG(marks) FROM students;
SELECT MIN(marks), MAX(marks) FROM students;</code></pre>
<ul>
  <li><code>COUNT(*)</code> counts rows.</li>
  <li><code>AVG(column)</code> is the average.</li>
  <li><code>MIN</code> and <code>MAX</code> give the smallest and largest value.</li>
</ul>
<p>You can add <code>WHERE</code> too. <code>SELECT COUNT(*) FROM students WHERE marks &gt; 60;</code> counts only the students above 60.</p>
<p>When you run several queries, the results appear one after another.</p>`,
        starter: `SELECT COUNT(*) FROM students;`,
        task: 'Change the query to show the <strong>average</strong> of <code>marks</code> using <code>AVG</code>.',
        expect: { in: 'code', re: /avg\s*\(\s*marks\s*\)/i }
      }
    ]
  },
  {
    id: 'ai-basics',
    name: 'AI Basics',
    badge: 'AI',
    color: '#E3E6FF',
    ink: '#3730A3',
    mode: 'python',
    lang: 'python',
    tagline: 'Understand AI with tiny programs',
    desc: 'Understand how AI works through small Python experiments: rules, counting words and writing clearer prompts.',
    lessons: [
      {
        slug: 'rule-based-bot',
        title: 'A chatbot built from rules',
        desc: 'Build a tiny rule-based chatbot in Python and learn how this differs from modern AI that learns from examples.',
        body: `
<p>Before modern AI, chatbots were built from <strong>rules</strong> written by hand: "if the message contains hello, say hi." That is easy to understand but breaks the moment someone says something the programmer did not expect.</p>
<p>Today's AI systems work differently. Instead of rules, they are trained on huge numbers of examples and learn patterns from them. To appreciate why that matters, let us build the old way first.</p>
<pre><code>def reply(message):
    message = message.lower()
    if "hello" in message:
        return "Hi there!"
    return "Sorry, I do not know that yet."</code></pre>
<p>Each <code>if</code> is one rule. Every new situation needs a new rule, and the list never ends. Trained models avoid that by generalising from examples.</p>`,
        starter: `def reply(message):
    message = message.lower()
    if "hello" in message:
        return "Hi there!"
    if "bye" in message:
        return "See you soon!"
    return "Sorry, I do not know that yet."

for text in ["Hello", "Bye", "Thanks a lot"]:
    print(text, "->", reply(text))`,
        task: 'Add a rule so that a message containing <code>thanks</code> gets the reply <code>You are welcome!</code>',
        expect: { in: 'out', re: /Thanks a lot\s*->\s*You are welcome/i }
      },
      {
        slug: 'counting-words',
        title: 'Counting words: how computers read text',
        desc: 'Split text into words and count them with Python. See the first step of how language models turn text into numbers.',
        body: `
<p>Computers do not read text the way people do. They break it into pieces and work with numbers. The very first step is to <strong>split</strong> a sentence into words.</p>
<pre><code>text = "the cat sat on the mat"
words = text.split()
print(words)</code></pre>
<p>Real language models split text into <strong>tokens</strong>, which can be whole words, parts of words or single characters. Each token is then mapped to a number.</p>
<h2>Counting</h2>
<p>Python's <code>Counter</code> counts how often each item appears, and <code>most_common(n)</code> returns the top <code>n</code>.</p>
<p>Counting words is the seed of many classic text tools: search ranking, spam filters and topic detection all started this way.</p>`,
        starter: `from collections import Counter

text = "the cat sat on the mat and the dog sat on the rug"
words = text.split()
print("Total words:", len(words))
print(Counter(words).most_common(3))`,
        task: 'Change the program so it shows only the <strong>top 2</strong> most common words.',
        expect: { in: 'code', re: /most_common\(\s*2\s*\)/ }
      },
      {
        slug: 'writing-better-prompts',
        title: 'Writing better prompts',
        desc: 'Learn what makes an AI prompt clear: a role, a task, context and an output format. Practise with an interactive checker.',
        body: `
<p>A <strong>prompt</strong> is the instruction you give an AI model. Vague prompts get vague answers. Clear prompts get useful ones. Four ingredients help almost every time:</p>
<ul>
  <li><strong>Role</strong>: who the AI should act as ("Act as a vet").</li>
  <li><strong>Task</strong>: what exactly to do ("Explain how to care for a puppy").</li>
  <li><strong>Context</strong>: who it is for or why ("for first-time owners").</li>
  <li><strong>Format</strong>: how the answer should look ("in 5 bullet points").</li>
</ul>
<p>The program in the editor is a simple checker that looks for those four ingredients. It is a toy: real quality needs a human reader. But it makes the idea concrete.</p>
<p>Compare "Write about dogs" with "Act as a vet. Explain dog care for new owners in 5 bullet points." The second leaves very little to guess.</p>`,
        starter: `prompt = "Write about dogs"
low = prompt.lower()

checks = {
    "role": "act as" in low,
    "task": "write" in low or "explain" in low,
    "context": "for" in low,
    "format": "bullet" in low or "words" in low,
}
score = sum(checks.values())
print(checks)
print("Score:", score, "/ 4")`,
        task: 'Rewrite <code>prompt</code> so the checker gives a score of <code>4 / 4</code>.',
        expect: { in: 'out', re: /Score:\s*4\s*\/\s*4/ }
      }
    ]
  }
];

// Standalone online tools. These pages target people searching for "online python compiler" etc.
const COMPILERS = [
  {
    slug: 'online-python-compiler',
    name: 'Python',
    h1: 'Online Python Compiler',
    title: 'Online Python Compiler: Run Python in Your Browser',
    desc: 'Free online Python compiler. Write and run Python code instantly in your browser. No install, no sign-up, with input() support.',
    mode: 'python',
    lang: 'python',
    starter: `# Write Python and press Run
name = input("What is your name? ")
print("Hello,", name)

for i in range(1, 4):
    print("Count:", i)`,
    intro: [
      'Type Python code on the left, press <strong>Run</strong>, and see the output straight away. There is nothing to install and no account to create. The code runs inside your own browser using WebAssembly, so it stays on your device.',
      'It is a good place to try a snippet, practise for class or follow along with our <a href="python/index.html">free Python course</a>.'
    ],
    steps: ['Write or paste your Python code in the editor.', 'Press Run, or use Ctrl + Enter.', 'Read the output below. Errors are shown in plain text so you can fix them.'],
    faq: [
      { q: 'Do I need to install Python?', a: 'No. The compiler runs Python in your browser, so you only need a modern browser and an internet connection for the first load.' },
      { q: 'Does it support input()?', a: 'Yes. When your program calls input(), the browser asks you to type a value.' },
      { q: 'Can I use libraries like NumPy?', a: 'The standard library works. Extra packages are not loaded in this basic version.' },
      { q: 'Is my code uploaded anywhere?', a: 'No. Your code runs locally in your browser. We keep a copy in your own browser storage so you do not lose work, and nowhere else.' }
    ],
    related: ['python', 'ai-basics']
  },
  {
    slug: 'online-html-editor',
    name: 'HTML, CSS and JavaScript',
    h1: 'Online HTML, CSS and JavaScript Editor',
    title: 'Online HTML Editor: Try HTML, CSS and JavaScript Live',
    desc: 'Free online HTML, CSS and JavaScript editor with live preview. Edit code and see the result instantly. No sign-up needed.',
    mode: 'web',
    lang: 'html',
    starter: `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: system-ui, sans-serif; text-align: center; padding: 24px; }
    h1 { color: #4f46e5; }
    button { font-size: 18px; padding: 10px 18px; }
  </style>
</head>
<body>
  <h1>Hello from the editor</h1>
  <button id="btn">Click me</button>
  <p id="msg"></p>
  <script>
    document.getElementById("btn").addEventListener("click", function () {
      document.getElementById("msg").textContent = "You clicked at " + new Date().toLocaleTimeString();
    });
  </script>
</body>
</html>`,
    intro: [
      'Write HTML, CSS and JavaScript in one editor and watch the page update in the preview when you press <strong>Run</strong>. It is the quickest way to test an idea, debug a layout or practise.',
      'New to web development? Start with the <a href="html/index.html">HTML course</a>, then try <a href="css/index.html">CSS</a> and <a href="javascript/index.html">JavaScript</a>. Each lesson has this same editor built in.'
    ],
    steps: ['Edit the HTML, add CSS inside a style tag and JavaScript inside a script tag.', 'Press Run, or use Ctrl + Enter.', 'Use the preview to see your page and the console to see messages from console.log.'],
    faq: [
      { q: 'Can I write CSS and JavaScript here too?', a: 'Yes. Put CSS inside a style tag and JavaScript inside a script tag, in the same file.' },
      { q: 'Is the preview safe?', a: 'Your code runs in a sandboxed frame, separated from this site, so it cannot touch anything else.' },
      { q: 'Can I save my work?', a: 'Your latest code is kept in your own browser automatically. To keep it for good, copy it into a file on your computer.' }
    ],
    related: ['html', 'css', 'javascript']
  },
  {
    slug: 'online-sql-compiler',
    name: 'SQL',
    h1: 'Online SQL Editor',
    title: 'Online SQL Editor: Run SQL Queries in Your Browser',
    desc: 'Free online SQL editor. Practise SELECT, WHERE, ORDER BY and more on a sample table. No install, no sign-up.',
    mode: 'sql',
    lang: 'sql',
    starter: `-- A sample table called students is ready: id, name, city, marks
SELECT city, COUNT(*) AS how_many, AVG(marks) AS average_marks
FROM students
GROUP BY city
ORDER BY average_marks DESC;`,
    intro: [
      'Practise SQL without setting up a database. A small sample table called <code>students</code> (columns <code>id</code>, <code>name</code>, <code>city</code>, <code>marks</code>) is created fresh every time you press <strong>Run</strong>, so you cannot break anything.',
      'New to SQL? Follow the <a href="sql/index.html">SQL course</a> for short lessons with challenges.'
    ],
    steps: ['Write a SELECT query in the editor.', 'Press Run, or use Ctrl + Enter.', 'Read the result table below. Errors are explained in plain text.'],
    faq: [
      { q: 'Which database does it use?', a: 'It uses SQLite, running inside your browser, so most everyday SQL works.' },
      { q: 'Can I create my own tables?', a: 'Yes. You can use CREATE TABLE and INSERT in the same run. Everything resets on the next run.' },
      { q: 'Is my data saved?', a: 'No database is kept between runs. Your query text is saved in your own browser so you do not lose it.' }
    ],
    related: ['sql']
  },
  {
    slug: 'online-javascript-compiler',
    name: 'JavaScript',
    h1: 'Online JavaScript Compiler',
    title: 'Online JavaScript Compiler: Run JS in Your Browser',
    desc: 'Free online JavaScript compiler and console. Run JavaScript code instantly and see console.log output. No install needed.',
    mode: 'js',
    lang: 'javascript',
    starter: `// Write JavaScript and press Run
function fizzbuzz(n) {
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) console.log("FizzBuzz");
    else if (i % 3 === 0) console.log("Fizz");
    else if (i % 5 === 0) console.log("Buzz");
    else console.log(i);
  }
}
fizzbuzz(15);`,
    intro: [
      'Run JavaScript and see what <code>console.log</code> prints, right under the editor. Handy for testing a function, checking a loop or learning the language.',
      'If you are just starting, our <a href="javascript/index.html">JavaScript course</a> walks through variables, functions and a small game, with this editor on every page.'
    ],
    steps: ['Write your JavaScript in the editor.', 'Press Run, or use Ctrl + Enter.', 'Check the console output below. Errors appear there too.'],
    faq: [
      { q: 'What JavaScript version does it use?', a: 'It uses your browser\'s own JavaScript engine, so modern features such as let, const, arrow functions and async/await all work.' },
      { q: 'Can I use Node.js features like require?', a: 'No. This runs browser JavaScript, not Node.js.' },
      { q: 'Does it need an account?', a: 'No sign-up, no install. Open the page and start typing.' }
    ],
    related: ['javascript', 'html']
  }
];

// ---- Merge extra lessons and new courses from src/more/*.js ----
const fs = require('fs');
const path = require('path');
const { md, inline } = require('./md');
const moreDir = path.join(__dirname, 'more');
const COURSE_ORDER = ['html', 'css', 'javascript', 'python', 'sql', 'java', 'react', 'typescript', 'git', 'dsa', 'data', 'ai-basics', 'genai', 'llm-apis', 'rag', 'ai-agents', 'mcp', 'ai-safety', 'fastapi', 'pytorch',
  'tailwind', 'nextjs', 'vue', 'angular', 'bootstrap', 'sass', 'jquery', 'xml', 'accessibility', 'ux',
  'c', 'cpp', 'csharp', 'go', 'rust', 'kotlin', 'swift', 'dart', 'ruby', 'lua', 'bash', 'regex', 'os', 'dbms', 'compiler-design', 'oop', 'design-patterns', 'system-design',
  'nodejs', 'express', 'php', 'django', 'flask', 'springboot', 'dotnet', 'rest-api', 'graphql', 'auth',
  'mysql', 'postgres', 'sqlite', 'mongodb', 'redis', 'firebase', 'vector-db',
  'excel', 'google-sheets', 'powerbi', 'numpy', 'pandas', 'stats', 'mathai', 'dataviz', 'r', 'data-engineering',
  'ml-sklearn', 'tensorflow', 'transformers', 'opencv', 'nlp', 'pydantic', 'local-llms', 'ai-apps', 'mlops', 'cloud-ai',
  'docker', 'kubernetes', 'cicd', 'terraform', 'aws', 'azure', 'gcp', 'networking', 'sre',
  'testing', 'playwright', 'performance-testing', 'cybersec', 'ethical-hacking', 'agile', 'support',
  'android', 'flutter', 'react-native', 'unity', 'unreal', 'solidity', 'embedded', 'iot', 'salesforce', 'servicenow', 'rpa'];
if (fs.existsSync(moreDir)) {
  fs.readdirSync(moreDir).filter((f) => f.endsWith('.js')).sort().forEach((f) => {
    [].concat(require(path.join(moreDir, f))).forEach((x) => {
    let course = COURSES.find((c) => c.id === x.id);
    if (!course) { course = Object.assign({ id: x.id, lessons: [] }, x.course); COURSES.push(course); }
    if (x.course) Object.assign(course, x.course, { lessons: course.lessons });
    if (x.marks) course.marks = Object.assign(course.marks || {}, x.marks);
    (x.lessons || []).forEach((l) => {
      course.lessons.push(Object.assign({}, l, { body: md(l.body), task: l.task }));
    });
    Object.keys(x.solutions || {}).forEach((slug) => { const l = course.lessons.find((y) => y.slug === slug); if (l) l.solution = x.solutions[slug]; });
    if (x.order) {
      course.lessons = x.order.map((slug) => {
        const l = course.lessons.find((y) => y.slug === slug);
        if (!l) throw new Error('Lesson in order not found: ' + x.id + '/' + slug);
        return l;
      });
    }
    });
  });
}
// Levels: 1 basics, 2 intermediate, 3 advanced. The lessons of a course are shown in that order.
COURSES.forEach((c) => {
  if (!c.marks && !c.lessons.some((l) => l.level)) return;
  let lv = 1; const m = c.marks || {}, seen = new Set();
  for (const k of ['mid', 'adv']) if (m[k] && !c.lessons.some((l) => l.slug === m[k])) throw new Error(c.id + ': no lesson ' + m[k]);
  c.lessons.forEach((l) => {
    if (seen.has(l.slug)) throw new Error('Two lessons with the same name: ' + c.id + '/' + l.slug); seen.add(l.slug);
    if (l.level) return; if (l.slug === m.mid) lv = 2; if (l.slug === m.adv) lv = 3; l.level = lv;
  });
  c.lessons.filter((l) => l.after).forEach((l) => {   // after=slug puts a lesson behind another one, after=- puts it first
    const at = l.after === '-' ? -1 : c.lessons.findIndex((x) => x.slug === l.after); if (at < 0 && l.after !== '-') throw new Error(c.id + '/' + l.slug + ': no lesson ' + l.after);
    const rest = c.lessons.filter((x) => x !== l); rest.splice(l.after === '-' ? 0 : rest.findIndex((x) => x.slug === l.after) + 1, 0, l); c.lessons = rest;
  });
  c.lessons = [1, 2, 3].flatMap((n) => c.lessons.filter((l) => l.level === n));
});
require('./md').addAnims(COURSES, require('path').join(__dirname, 'anims'));
// Each part is cut into small levels of two to four lessons: Level 1, 2, 3 ... Learners go through them one after another.
COURSES.forEach((c) => {
  let lv = 0;
  for (const part of [1, 2, 3]) {
    const some = c.lessons.filter((l) => (l.level || 1) === part), k = Math.ceil(some.length / 3.5);
    some.forEach((l, i) => { l.lv = lv + 1 + Math.floor(i * k / some.length); });
    lv += k;
  }
  // no level with a single lesson: it borrows one from its neighbour
  const at = (n) => c.lessons.filter((l) => l.lv === n);
  for (let n = 1; n <= lv; n++) if (at(n).length === 1) { const next = at(n + 1), prev = at(n - 1); if (next.length > 2) next[0].lv = n; else if (prev.length > 2) prev[prev.length - 1].lv = n; else { const gone = next.length ? n + 1 : n; c.lessons.forEach((l) => { if (l.lv >= gone) l.lv--; }); lv--; } }
  c.levels = lv;
  c.stage = (n) => { const x = at(n).map((l) => l.level || 1), k = (v) => x.filter((y) => y === v).length, u = [...new Set(x)].sort((a, b) => k(b) - k(a) || (n === 1 ? a - b : b - a)); return u[0]; };   // 1 basics, 2 intermediate, 3 advanced
});
// Soft skills: one lesson for each of the five levels
const SOFT = require('./soft')(); SOFT.forEach((c) => { c.levels = 5; c.stage = (n) => [1, 1, 2, 3, 3][n - 1]; COURSES.push(c); COURSE_ORDER.push(c.id); });
COURSES.sort((a, b) => COURSE_ORDER.indexOf(a.id) - COURSE_ORDER.indexOf(b.id));


COMPILERS.push(
  {
    slug: 'online-typescript-compiler',
    name: 'TypeScript',
    h1: 'Online TypeScript Compiler',
    title: 'Online TypeScript Compiler: Run TypeScript in Your Browser',
    desc: 'Free online TypeScript compiler. Write TypeScript, see type errors as you type and run the result instantly. No install, no sign-up.',
    mode: 'ts',
    lang: 'typescript',
    starter: `interface Student {
  name: string;
  marks: number;
}

const students: Student[] = [
  { name: "Asha", marks: 82 },
  { name: "Ravi", marks: 67 }
];

for (const s of students) {
  console.log(s.name + " scored " + s.marks);
}`,
    intro: [
      'Write TypeScript and run it right away. The editor underlines type mistakes while you type, then your code is turned into JavaScript and executed in your browser.',
      'New to types? Start with the <a href="typescript/index.html">TypeScript course</a>.'
    ],
    steps: ['Write TypeScript in the editor.', 'Press Run, or use Ctrl + Enter.', 'Read console.log output in the panel below.'],
    faq: [
      { q: 'Does it check types?', a: 'The editor shows type errors as you type. When you press Run, the code is converted to JavaScript, which runs even if there are type warnings.' },
      { q: 'Which TypeScript version is used?', a: 'Version 5.6, loaded from a public CDN the first time you press Run.' },
      { q: 'Can I use imports?', a: 'Single-file programs only. Imports from other files or packages are not available here.' }
    ],
    related: ['typescript', 'javascript']
  },
  {
    slug: 'online-postgresql-editor',
    name: 'PostgreSQL',
    h1: 'Online PostgreSQL Editor',
    title: 'Online PostgreSQL Editor: Practise Postgres in Your Browser',
    desc: 'Free online PostgreSQL editor. Run real PostgreSQL queries, create tables and try window functions with no install and no sign-up.',
    mode: 'pg',
    lang: 'sql',
    starter: `-- A table called students is ready: id, name, city, marks
SELECT name, marks,
       RANK() OVER (ORDER BY marks DESC) AS position
FROM students
ORDER BY position;`,
    intro: [
      'This editor runs a real PostgreSQL engine compiled to WebAssembly, right inside your browser. A sample table called <code>students</code> is created fresh each time you press <strong>Run</strong>.',
      'Want to learn step by step? Follow the <a href="postgres/index.html">PostgreSQL course</a>.'
    ],
    steps: ['Write PostgreSQL in the editor.', 'Press Run, or use Ctrl + Enter.', 'The first run takes a few seconds while Postgres starts.'],
    faq: [
      { q: 'Is this real PostgreSQL?', a: 'Yes. It uses PGlite, PostgreSQL compiled to WebAssembly, so features like ILIKE, SERIAL and window functions work.' },
      { q: 'Is my data saved?', a: 'No. The database is rebuilt on every run, so you can experiment freely.' },
      { q: 'Can I create my own tables?', a: 'Yes. Use CREATE TABLE and INSERT in the same run.' }
    ],
    related: ['postgres', 'sql']
  }
);

const REMOTE_TOOLS = [
  ['php', 'PHP', 'php', 'main.php', 'Online PHP Compiler', 'Online PHP Compiler: Run PHP Code in Your Browser', '<?php\nfor ($i = 1; $i <= 5; $i++) {\n    echo "Number $i\\n";\n}'],
  ['csharp', 'C#', 'csharp', 'Main.cs', 'Online C# Compiler', 'Online C# Compiler: Run C# Code in Your Browser', 'using System;\n\nclass Program {\n    static void Main() {\n        for (int i = 1; i <= 5; i++) {\n            Console.WriteLine($"Number {i}");\n        }\n    }\n}'],
  ['java', 'Java', 'java', 'Main.java', 'Online Java Compiler', 'Online Java Compiler: Run Java Code in Your Browser', 'public class Main {\n    public static void main(String[] args) {\n        for (int i = 1; i <= 5; i++) {\n            System.out.println("Number " + i);\n        }\n    }\n}'],
  ['c', 'C', 'c', 'main.c', 'Online C Compiler', 'Online C Compiler: Run C Code in Your Browser', '#include <stdio.h>\n\nint main(void) {\n    for (int i = 1; i <= 5; i++) {\n        printf("Number %d\\n", i);\n    }\n    return 0;\n}'],
  ['cpp', 'C++', 'c++', 'main.cpp', 'Online C++ Compiler', 'Online C++ Compiler: Run C++ Code in Your Browser', '#include <iostream>\nusing namespace std;\n\nint main() {\n    for (int i = 1; i <= 5; i++) {\n        cout << "Number " << i << endl;\n    }\n    return 0;\n}'],
  ['go', 'Go', 'go', 'main.go', 'Online Go Compiler', 'Online Go Compiler: Run Go Code in Your Browser', 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfor i := 1; i <= 5; i++ {\n\t\tfmt.Println("Number", i)\n\t}\n}'],
  ['rust', 'Rust', 'rust', 'main.rs', 'Online Rust Compiler', 'Online Rust Compiler: Run Rust Code in Your Browser', 'fn main() {\n    for i in 1..=5 {\n        println!("Number {}", i);\n    }\n}']
];
// These run fully in the browser
const LIVE_TOOLS = {
  java: ['remote', 'java'], cpp: ['remote', 'cpp'], c: ['c', 'c'], php: ['php', 'php'], ruby: ['ruby', 'ruby'], lua: ['lua', 'lua'], r: ['r', 'r'], mysql: ['mysql', 'mysql'], sass: ['scss', 'scss']
};
REMOTE_TOOLS.push(
  ['ruby', 'Ruby', 'ruby', 'main.rb', 'Online Ruby Compiler', 'Online Ruby Compiler: Run Ruby Code in Your Browser', '(1..5).each do |i|\n  puts "Number #{i}"\nend\n'],
  ['lua', 'Lua', 'lua', 'main.lua', 'Online Lua Compiler', 'Online Lua Compiler: Run Lua Code in Your Browser', 'for i = 1, 5 do\n  print("Number " .. i)\nend\n'],
  ['r', 'R', 'r', 'main.r', 'Online R Compiler', 'Online R Compiler: Run R Code in Your Browser', 'marks <- c(60, 70, 80)\nprint(mean(marks))\nsummary(marks)\n'],
  ['mysql', 'MySQL', 'mysql', 'main.sql', 'Online MySQL Editor', 'Online MySQL Editor: Practise MySQL Queries in Your Browser', 'SHOW TABLES;\n\nSELECT city, COUNT(*) AS students, ROUND(AVG(marks), 1) AS average\nFROM students\nGROUP BY city\nORDER BY average DESC;\n'],
  ['sass', 'Sass', 'scss', 'main.scss', 'Online Sass Compiler', 'Online Sass Compiler: Turn SCSS into CSS', '$brand: #2f4fe0;\n\n.button {\n  background: $brand;\n  &:hover { background: darken($brand, 10%); }\n}\n']
);
// C#, Go and Rust need a code-runner server. Java and C++ run in the browser with assets/native.js. Their compiler pages appear only when RUNNER_URL is set in assets/config.js.
// (On GitHub that file does not exist: Git ignores it, and the value comes from the repository's secrets.)
const HAS_RUNNER = (() => { const fs = require('fs'), f = require('path').join(__dirname, '../assets/config.js'); return /^https?:/.test(process.env.RUNNER_URL || '') || (fs.existsSync(f) && /RUNNER_URL:\s*['"]https?:/.test(fs.readFileSync(f, 'utf8'))); })();
REMOTE_TOOLS.filter(([id]) => LIVE_TOOLS[id] || HAS_RUNNER).forEach(([id, name, runtime, file, h1, title, starter]) => {
  const live = LIVE_TOOLS[id];
  const where = live
    ? (id === 'mysql' ? 'It runs in your browser on a small practice database that understands common MySQL. A table called students is ready for you.' : id === 'java' ? 'It runs in your own browser with the real Java compiler, javac. Nothing is sent to a server. The first run downloads about 5 MB. Threads and files do not work here.' : id === 'cpp' ? 'It runs in your own browser with the real Clang compiler and C++20. Nothing is sent to a server. The first run downloads about 25 MB, after that it starts quickly. Exceptions (try, throw) and threads do not work here.' : id === 'c' ? 'It runs in your browser with a small C interpreter that is made for learning, so very large or advanced programs may not work.' : 'It runs in your own browser. Nothing is sent to a server.')
    : 'Your code is compiled and run on a server, and only the output comes back to your browser.';
  COMPILERS.push({
    slug: id === 'mysql' ? 'online-mysql-editor' : `online-${id}-compiler`, name, h1, title,
    desc: `Free ${h1.toLowerCase().replace(name.toLowerCase(), name)}. Write ${name} code, press Run and see the result, with no install and no sign-up.`,
    mode: live ? live[0] : 'remote', runtime, file, lang: live ? live[1] : id, starter,
    intro: [`Write ${name} code and press Run. The result appears next to it.`, where, `New to ${name}? Follow the <a href="${id}/index.html">${name} course</a>.`],
    steps: [`Write ${name} code in the editor.`, 'Press Run, or use Ctrl + Enter.', 'Read the result or the error message below.'],
    faq: [
      { q: `Do I need to install ${name}?`, a: 'No. Open the page and start typing.' },
      { q: 'Where does my code run?', a: where },
      { q: 'Is my code stored?', a: 'Only in your own browser, so you do not lose it.' }
    ],
    related: [id]
  });
});

// Learning paths shown on the home page (course ids in order)
const PATHS = [
  { name: 'Generative AI developer', courses: ['python', 'llm-apis', 'genai', 'pydantic', 'rag', 'vector-db', 'ai-agents', 'fastapi', 'ai-apps', 'docker'] },
  { name: 'Machine learning engineer', courses: ['python', 'mathai', 'data', 'stats', 'ai-basics', 'ml-sklearn', 'pytorch', 'transformers', 'fastapi', 'docker'] },
  { name: 'Data analyst', courses: ['excel', 'sql', 'python', 'data', 'dataviz', 'stats', 'powerbi'] },
  { name: 'Frontend developer', courses: ['html', 'css', 'javascript', 'typescript', 'react', 'bootstrap', 'git', 'playwright'] },
  { name: 'Backend developer', courses: ['python', 'fastapi', 'nodejs', 'java', 'springboot', 'sql', 'postgres', 'rest-api', 'docker', 'git'] },
  { name: 'Full stack developer', courses: ['html', 'css', 'javascript', 'react', 'nodejs', 'sql', 'mysql', 'rest-api', 'git', 'docker', 'aws'] },
  { name: 'Software engineer', courses: ['python', 'java', 'dsa', 'testing', 'git', 'sql', 'bash', 'docker'] },
  { name: 'Test automation engineer', courses: ['javascript', 'testing', 'playwright', 'rest-api', 'sql', 'git'] },
  { name: 'iPhone app developer', courses: ['swift', 'git', 'rest-api', 'dsa'] },
  { name: 'Systems programmer', courses: ['c', 'cpp', 'rust', 'go', 'bash', 'dsa'] }
];

const CATEGORIES = [
  ['Web', ['html', 'css', 'javascript', 'typescript', 'react', 'nextjs', 'vue', 'angular', 'tailwind', 'bootstrap', 'sass', 'jquery', 'xml', 'accessibility', 'ux']],
  ['Languages', ['python', 'java', 'c', 'cpp', 'csharp', 'go', 'rust', 'kotlin', 'swift', 'dart', 'ruby', 'lua', 'bash', 'regex']],
  ['Backend and databases', ['nodejs', 'express', 'django', 'flask', 'fastapi', 'springboot', 'dotnet', 'php', 'rest-api', 'graphql', 'auth', 'sql', 'mysql', 'postgres', 'sqlite', 'mongodb', 'redis', 'firebase', 'vector-db']],
  ['Data', ['excel', 'google-sheets', 'numpy', 'pandas', 'data', 'dataviz', 'stats', 'mathai', 'r', 'powerbi', 'data-engineering']],
  ['AI', ['ai-basics', 'ml-sklearn', 'pytorch', 'tensorflow', 'transformers', 'nlp', 'opencv', 'genai', 'llm-apis', 'pydantic', 'rag', 'ai-agents', 'mcp', 'ai-safety', 'local-llms', 'ai-apps', 'mlops', 'cloud-ai']],
  ['Cloud and DevOps', ['git', 'docker', 'kubernetes', 'cicd', 'terraform', 'aws', 'azure', 'gcp', 'networking', 'sre']],
  ['Software engineering', ['dsa', 'os', 'dbms', 'compiler-design', 'oop', 'design-patterns', 'system-design', 'testing', 'playwright', 'performance-testing', 'cybersec', 'ethical-hacking', 'agile', 'support']],
  ['Apps, games and devices', ['android', 'flutter', 'react-native', 'unity', 'unreal', 'solidity', 'embedded', 'iot']],
  ['Business platforms', ['salesforce', 'servicenow', 'rpa']]
];
// The short list shown first on the home page
const POPULAR = ['html', 'css', 'javascript', 'python', 'java', 'sql', 'react', 'dsa', 'git', 'ai-basics', 'genai', 'data'];
// AI Engineer roadmap: five stages, in learning order. Items whose course does not exist yet are skipped.
const AI_ROAD = [
  { title: 'Programming and query languages', why: 'Python is the main language of AI. SQL gets you the data. The others help you build the app around the model and make it fast.', items: [
    ['python', 'The core language for AI, machine learning and LLM work'], ['sql', 'Ask questions of data in tables'], ['mysql', 'The database behind many websites'], ['postgres', 'A strong database that can also store AI vectors'],
    ['javascript', 'Make chat screens and web pages work'], ['typescript', 'Safer JavaScript for bigger AI apps'], ['cpp', 'Speed for model inference and vision'], ['rust', 'Fast, safe tools such as tokenizers'], ['bash', 'Run servers and automate jobs on Linux']] },
  { title: 'Data and maths', why: 'Models learn from numbers. Here you clean data, look at it, and learn the small amount of maths that explains why models work.', items: [
    ['mathai', 'Vectors, matrices, slopes and probability'], ['stats', 'Averages, spread and outliers'], ['data', 'NumPy, Pandas and Polars'], ['dataviz', 'Charts with Matplotlib and Seaborn']] },
  { title: 'Machine learning and deep learning', why: 'First the classic models, then neural networks. You will see what happens inside before you use the big libraries.', items: [
    ['ai-basics', 'Build the ideas yourself, step by step'], ['ml-sklearn', 'Classic models with scikit-learn'], ['pytorch', 'The standard library for neural networks'], ['tensorflow', 'Keras models that go to production'], ['transformers', 'Run and fine-tune open models from Hugging Face'], ['opencv', 'Work with images and video']] },
  { title: 'Generative AI, RAG and agents', why: 'This is where most AI engineers spend their day: calling models, giving them your documents, and letting them use tools.', items: [
    ['genai', 'Tokens, embeddings, prompts and safety'], ['llm-apis', 'OpenAI, Anthropic and Google SDKs'], ['pydantic', 'Clean, checked JSON from a model'], ['rag', 'LangChain, LlamaIndex and Sentence Transformers'], ['ai-agents', 'LangGraph, CrewAI and AutoGen'], ['mcp', 'Give assistants access to your tools'], ['nlp', 'Read, sort and search text'], ['ai-safety', 'Test answers and block attacks']] },
  { title: 'Backend, vector databases and deployment', why: 'A model on your laptop helps nobody. Turn it into an API, give it a screen, pack it and put it online.', items: [
    ['fastapi', 'Turn a model into a fast web API'], ['ai-apps', 'Demo screens with Streamlit and Gradio'], ['vector-db', 'Chroma, FAISS, Qdrant, Pinecone, Weaviate and pgvector'], ['local-llms', 'Ollama, llama.cpp and vLLM'], ['docker', 'Pack an app so it runs anywhere'], ['mlops', 'Track, release and watch models'], ['redis', 'Caches, queues and limits'], ['git', 'Save and share your code safely'], ['cloud-ai', 'AWS Bedrock, Google Vertex AI and Azure AI']] }
];
// Short names for menus and bars
const SHORT = { dsa: 'Data structures', data: 'NumPy and Pandas', dataviz: 'Charts in Python', stats: 'Statistics', mathai: 'Maths for AI', 'ai-basics': 'Machine learning basics', 'ml-sklearn': 'scikit-learn', tensorflow: 'TensorFlow', transformers: 'Transformers', opencv: 'OpenCV', genai: 'Generative AI', 'llm-apis': 'LLM APIs', pydantic: 'Pydantic', rag: 'RAG', 'ai-agents': 'AI agents', 'vector-db': 'Vector databases', 'ai-apps': 'Streamlit and Gradio', 'local-llms': 'Run LLMs yourself', 'cloud-ai': 'Cloud AI', testing: 'Testing', playwright: 'Playwright', cybersec: 'Cyber security', aws: 'AWS', excel: 'Excel', powerbi: 'Power BI', regex: 'Regex', bash: 'Bash', bootstrap: 'Bootstrap',
  tailwind: 'Tailwind', accessibility: 'Accessibility', ux: 'UX design', dotnet: '.NET', auth: 'Login and auth', networking: 'Networking', cicd: 'CI/CD', azure: 'Azure', gcp: 'Google Cloud', sre: 'Reliability', oop: 'OOP', 'design-patterns': 'Design patterns', 'system-design': 'System design', agile: 'Agile', 'performance-testing': 'Load testing', support: 'Tech support', 'data-engineering': 'Data engineering', mlops: 'MLOps', nlp: 'NLP', mcp: 'MCP', 'ai-safety': 'AI safety', android: 'Android', flutter: 'Flutter', unity: 'Unity', unreal: 'Unreal', solidity: 'Solidity', embedded: 'Embedded C', iot: 'IoT', 'ethical-hacking': 'Ethical hacking', salesforce: 'Salesforce', servicenow: 'ServiceNow', rpa: 'RPA' };
COURSES.forEach((c) => { c.short = SHORT[c.id] || c.name; });
if (SOFT.length) CATEGORIES.push(['Soft skills', SOFT.map((c) => c.id)]);
const CATEGORY_OF = {};
CATEGORIES.forEach(([n, ids]) => ids.forEach((id) => { CATEGORY_OF[id] = n; }));
module.exports = { COURSES, COMPILERS, PATHS, CATEGORIES, CATEGORY_OF, POPULAR, AI_ROAD };
