const R = String.raw;
const S = (code) => '<script>\n' + code + '\n</script>';
module.exports = {
  id: 'javascript',
  order: ['variables-and-console','data-types-and-strings','conditions','loops','functions','arrow-functions','arrays','array-methods','objects','dom-changing','click-game','input-events','timers','quiz-game'],
  solutions: {
    'variables-and-console': S('  let apples = 10;\n  let boxes = 10;\n  console.log("Total:", apples * boxes);'),
    'functions': S('  function square(n) {\n    return n * n;\n  }\n  console.log(square(9));'),
    'click-game': '<button id="btn">Click me!</button>\n<p>Score: <span id="score">0</span></p>\n\n<script>\n  let score = 0;\n  const btn = document.getElementById("btn");\n  const scoreText = document.getElementById("score");\n\n  btn.addEventListener("click", function () {\n    score += 5;\n    scoreText.textContent = score;\n  });\n</script>'
  },
  lessons: [
    { slug: 'data-types-and-strings', title: 'Data types and strings', desc: 'Learn the basic JavaScript data types, numbers, strings and booleans, and useful string methods and properties.',
      body: R`
JavaScript has a few basic kinds of values:

- **Number**: [[42]], [[3.14]]
- **String** (text): [["hello"]], [['hi']]
- **Boolean**: [[true]] or [[false]]
- **undefined** and **null**: "no value yet" and "empty on purpose"

~~~
let s = "learncodelab";
console.log(s.length);          // 12
console.log(s.toUpperCase());   // LEARNCODELAB
console.log(s.slice(0, 5));     // learn
console.log(s.includes("code"));// true
console.log("Hi " + "there");
~~~

Check a type with [[typeof]]: [[typeof 5]] is [["number"]].`,
      starter: S('  let s = "learncodelab";\n  console.log(s);'),
      task: 'Print the string in <strong>capital letters</strong> and its <strong>length</strong> in the same <code>console.log</code>, like <code>console.log(a, b)</code>.',
      solution: S('  let s = "learncodelab";\n  console.log(s.toUpperCase(), s.length);'),
      expect: { in: 'out', re: /LEARNCODELAB\s+12/ } },
    { slug: 'conditions', title: 'Conditions: if, else if, else', desc: 'Make your JavaScript code choose between paths using if, else if and else with comparison operators.',
      body: R`
Programs make decisions with [[if]].

~~~
let temp = 28;
if (temp >= 35) {
  console.log("hot");
} else if (temp >= 25) {
  console.log("warm");
} else {
  console.log("cool");
}
~~~

Comparisons: [[===]] equal, [[!==]] not equal, [[>]] [[<]] [[>=]] [[<=]]. Combine them with [[&&]] (and), [[||]] (or) and [[!]] (not).

Always use [[===]], not [[==]]. The triple version does not secretly convert types.`,
      starter: S('  let temp = 28;\n  if (temp >= 35) {\n    console.log("hot");\n  } else {\n    console.log("cool");\n  }'),
      task: 'Add an <code>else if</code> so temperatures of 25 or more (but under 35) print <strong>warm</strong>.',
      solution: S('  let temp = 28;\n  if (temp >= 35) {\n    console.log("hot");\n  } else if (temp >= 25) {\n    console.log("warm");\n  } else {\n    console.log("cool");\n  }'),
      expect: { in: 'out', re: /^\s*warm\s*$/ } },
    { slug: 'loops', title: 'Loops', desc: 'Repeat code with for and while loops in JavaScript, and loop through the items of an array.',
      body: R`
A loop repeats code.

~~~
for (let i = 1; i <= 3; i++) {
  console.log(i);
}
~~~

The three parts: start ([[let i = 1]]), keep going while ([[i <= 3]]), and the step after each round ([[i++]] adds 1).

## Looping through an array
~~~
const fruits = ["mango", "banana"];
for (const f of fruits) {
  console.log(f);
}
~~~

A [[while]] loop is also available: [[while (condition) { ... }]].`,
      starter: S('  for (let i = 1; i <= 3; i++) {\n    console.log(i);\n  }'),
      task: 'Change the loop so it prints the numbers <strong>1 to 5</strong>.',
      solution: S('  for (let i = 1; i <= 5; i++) {\n    console.log(i);\n  }'),
      expect: { in: 'out', re: /1\s+2\s+3\s+4\s+5/ } },
    { slug: 'arrow-functions', title: 'Arrow functions', desc: 'Write short functions with the modern arrow syntax and learn how it is used with arrays.',
      body: R`
Modern JavaScript has a shorter way to write functions, the **arrow function**.

~~~
// the old way
function double(n) {
  return n * 2;
}

// the arrow way
const double2 = (n) => n * 2;

console.log(double2(4));   // 8
~~~

When the body is one expression, the [[return]] is automatic. For more lines use curly brackets and [[return]].

Arrow functions are everywhere in modern code, especially with array methods like [[map]] and [[filter]], coming next.`,
      starter: S('  function double(n) {\n    return n * 2;\n  }\n  console.log(double(4));'),
      task: 'Write an arrow function <code>triple</code> that multiplies by 3, then print <code>triple(5)</code>.',
      solution: S('  const triple = (n) => n * 3;\n  console.log(triple(5));'),
      expect: { in: 'out', re: /\b15\b/ } },
    { slug: 'arrays', title: 'Arrays', desc: 'Store lists of values in JavaScript arrays and use length, index, push and pop.',
      body: R`
An **array** is an ordered list.

~~~
const fruits = ["mango", "banana"];
console.log(fruits[0]);       // mango
fruits.push("guava");         // add to the end
console.log(fruits.length);   // 3
fruits.pop();                 // remove the last one
~~~

Positions start from 0. [[const]] means you cannot replace the variable, but you **can** still change what is inside the array.`,
      starter: S('  const fruits = ["mango", "banana"];\n  console.log(fruits[0]);'),
      task: 'Add <strong>"guava"</strong> with <code>push</code>, then print the <code>length</code> of the array (3).',
      solution: S('  const fruits = ["mango", "banana"];\n  fruits.push("guava");\n  console.log(fruits.length);'),
      expect: { in: 'out', re: /^\s*3\s*$/ } },
    { slug: 'array-methods', title: 'map, filter and reduce', desc: 'Transform and filter lists with the JavaScript array methods map, filter and reduce.',
      body: R`
Three methods you will use every day:

~~~
const nums = [1, 2, 3, 4, 5];

const doubled = nums.map(n => n * 2);          // [2, 4, 6, 8, 10]
const evens   = nums.filter(n => n % 2 === 0); // [2, 4]
const total   = nums.reduce((sum, n) => sum + n, 0); // 15

console.log(evens.join(","));
~~~

- [[map]] changes every item and returns a new array
- [[filter]] keeps only items where the test is true
- [[reduce]] boils the array down to one value
- [[join(",")]] makes a readable string`,
      starter: S('  const nums = [1, 2, 3, 4, 5];\n  console.log(nums.join(","));'),
      task: 'Use <code>filter</code> to keep only the <strong>even</strong> numbers, then print them joined with commas: <code>2,4</code>.',
      solution: S('  const nums = [1, 2, 3, 4, 5];\n  const evens = nums.filter(n => n % 2 === 0);\n  console.log(evens.join(","));'),
      expect: { in: 'out', re: /^\s*2,4\s*$/ } },
    { slug: 'objects', title: 'Objects', desc: 'Group related data in JavaScript objects with properties and methods.',
      body: R`
An **object** groups related values under names (properties).

~~~
const user = {
  name: "Asha",
  age: 20,
  greet() {
    return "Hi, I am " + this.name;
  }
};

console.log(user.name);
console.log(user["age"]);
user.city = "Chennai";
console.log(user.greet());
~~~

Objects and arrays together describe almost any real data, for example a list of users. This is also exactly what JSON looks like, the format APIs use.`,
      starter: S('  const user = { name: "Asha", age: 20 };\n  console.log(user.name);'),
      task: 'Add a property <code>city: "Chennai"</code> to the object and print <code>user.city</code>.',
      solution: S('  const user = { name: "Asha", age: 20, city: "Chennai" };\n  console.log(user.city);'),
      expect: { in: 'out', re: /^\s*Chennai\s*$/ } },
    { slug: 'dom-changing', title: 'Changing the page with the DOM', desc: 'Find elements and change their text and style with JavaScript, the first step to interactive pages.',
      body: R`
The browser turns your HTML into a tree of objects called the **DOM**. JavaScript can find any element and change it.

~~~
<h1 id="title">Hello</h1>
<script>
  const title = document.getElementById("title");
  title.textContent = "Hello, JavaScript!";
  title.style.color = "teal";
</script>
~~~

- [[getElementById("x")]] finds the element with that id
- [[querySelector(".card")]] finds the first match for any CSS selector
- [[textContent]] changes the words
- [[style.color]] changes a style

The script must come **after** the element in the page, or the element does not exist yet.`,
      starter: '<h1 id="title">Hello</h1>\n\n<script>\n  const title = document.getElementById("title");\n</script>',
      task: 'Use <code>title.textContent = "..."</code> to change the heading to <strong>Hello JS</strong>.',
      solution: '<h1 id="title">Hello</h1>\n\n<script>\n  const title = document.getElementById("title");\n  title.textContent = "Hello JS";\n</script>',
      expect: { in: 'code', re: /title\.textContent\s*=\s*["']Hello JS["']/ } },
    { slug: 'input-events', title: 'Reading input and events', desc: 'React to what the user types with the input event, and read values from text boxes.',
      body: R`
Events let your page react: a click, a key press, typing.

~~~
<input id="box" placeholder="Type here">
<p id="echo"></p>
<script>
  const box = document.getElementById("box");
  const echo = document.getElementById("echo");
  box.addEventListener("input", function () {
    echo.textContent = "You typed: " + box.value;
  });
</script>
~~~

[[box.value]] is what is currently inside the text box. The [[input]] event fires on every change, so the page updates live, like a search suggestion box.`,
      starter: '<input id="box" placeholder="Type here">\n<p id="echo"></p>\n\n<script>\n  const box = document.getElementById("box");\n  const echo = document.getElementById("echo");\n  // add your event listener here\n</script>',
      task: 'Add an <code>addEventListener("input", ...)</code> on the box that copies <code>box.value</code> into the paragraph.',
      solution: '<input id="box" placeholder="Type here">\n<p id="echo"></p>\n\n<script>\n  const box = document.getElementById("box");\n  const echo = document.getElementById("echo");\n  box.addEventListener("input", function () {\n    echo.textContent = box.value;\n  });\n</script>',
      expect: { in: 'code', re: /addEventListener\(\s*["']input["'][\s\S]*\.value/ } },
    { slug: 'timers', title: 'Timers: setTimeout and setInterval', desc: 'Run code later or repeatedly with setTimeout and setInterval, and understand why JavaScript does not wait.',
      body: R`
JavaScript does not stop and wait. You tell it **"do this later"** and it carries on.

~~~
console.log("start");
setTimeout(function () {
  console.log("later");
}, 300);
console.log("end");
~~~

The order printed is **start, end, later**. The timer waits 300 milliseconds in the background.

- [[setTimeout(fn, ms)]] runs once after a delay
- [[setInterval(fn, ms)]] runs again and again. Stop it with [[clearInterval]]

This idea, work that finishes later, is the base of [[fetch]] and APIs, which you will meet in the REST API course.`,
      starter: S('  console.log("start");'),
      task: 'After printing <strong>start</strong>, use <code>setTimeout</code> with <strong>300</strong> milliseconds to print <strong>later</strong>.',
      solution: S('  console.log("start");\n  setTimeout(function () {\n    console.log("later");\n  }, 300);'),
      expect: { in: 'out', re: /start\s+later/ } },
    { slug: 'quiz-game', title: 'Project: a mini quiz', desc: 'Combine arrays, objects, loops and functions to build the logic of a small quiz game.',
      body: R`
Let us join what you learned: an **array of objects**, a **loop** and a **function**.

~~~
const questions = [
  { q: "Capital of India?", a: "Delhi" }
];

function ask(item) {
  console.log("Q: " + item.q);
  console.log("A: " + item.a);
}

for (const item of questions) {
  ask(item);
}
~~~

To make it a real game you would show [[item.q]] on the page, read the player's answer from an input box and compare it with [[item.a]]. Try it as an extra challenge after this lesson.`,
      starter: S('  const questions = [\n    { q: "Capital of India?", a: "Delhi" }\n  ];\n  for (const item of questions) {\n    console.log("Q: " + item.q);\n  }'),
      task: 'Add a second question to the array: <code>{ q: "2 + 2?", a: "4" }</code>. Both questions should print.',
      solution: S('  const questions = [\n    { q: "Capital of India?", a: "Delhi" },\n    { q: "2 + 2?", a: "4" }\n  ];\n  for (const item of questions) {\n    console.log("Q: " + item.q);\n  }'),
      expect: { in: 'out', re: /Capital of India\?\s+Q: 2 \+ 2\?/ } }
  ]
};
