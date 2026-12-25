// Bash, MySQL, Vue, Swift and extra GitHub lessons
const R = String.raw;
const VUE = '<script src="https://cdn.jsdelivr.net/npm/vue@3.5.13/dist/vue.global.prod.js"></script>\n';
module.exports = [
{
  id: 'bash',
  course: { name: 'Bash and Shell', badge: '$_', mode: 'remote', runtime: 'none', file: 'main.sh', lang: 'shell', tagline: 'Talk to Linux servers', desc: 'Learn the Linux command line and Bash scripts: moving around, reading files, pipes, variables, loops and safe scripts for servers and AI jobs.' },
  order: ['move-around', 'pipes-and-filters', 'variables-and-loops', 'safe-scripts'],
  lessons: [
    { slug: 'move-around', title: 'Files and folders', desc: 'Use pwd, ls, cd, mkdir, cp and mv to work with files from the Linux command line.',
      body: R`
A **shell** is a text window where you type commands and the computer answers. Most servers have no mouse and no icons, so this is how you control them. **Bash** is the most common shell.

~~~
pwd                 # where am I?
ls                  # what is in this folder?
mkdir models        # make a folder
cd models           # go into it
cd ..               # go back up one level
cp a.txt b.txt      # copy a file
mv a.txt old.txt    # rename or move a file
~~~

A line that starts with [[#]] is a comment. Commands often take **options**, such as [[ls -l]] for a detailed list.

Be careful with [[rm]]. It deletes a file at once, and there is no bin to get it back from.`,
      quiz: { q: 'Which command shows the folder you are in now?', o: ['pwd', 'ls', 'cd'], a: 0, why: 'pwd means "print working directory".' },
      starter: R`mkdir project
cd project
echo "hello" > notes.txt
ls`,
      task: 'After <code>ls</code>, add a line that copies <code>notes.txt</code> to <code>backup.txt</code>, then list the folder again with <code>ls</code>.',
      solution: R`mkdir project
cd project
echo "hello" > notes.txt
ls
cp notes.txt backup.txt
ls`,
      expect: { in: 'code', re: /cp\s+notes\.txt\s+backup\.txt\s*\n\s*ls\b/ } },
    { slug: 'pipes-and-filters', title: 'Pipes: joining commands', desc: 'Connect small commands with a pipe to search, sort and count lines in log files.',
      body: R`
Each Linux command does one small job. A **pipe** [[|]] sends the output of one command into the next, so small tools become powerful together.

@@anim pipe

~~~
cat app.log | grep ERROR | wc -l
~~~

Read it from left to right: show the file, keep only lines with ERROR, count them.

- [[grep word]] keeps lines that contain a word
- [[sort]] puts lines in order, [[uniq -c]] counts repeated lines
- [[head -n 5]] and [[tail -n 5]] show the first or last five lines
- [[wc -l]] counts lines`,
      quiz: { q: 'What does the pipe | do?', o: ['Sends the output of one command into the next', 'Saves the output in a file', 'Runs two commands at random'], a: 0, why: 'The pipe connects commands. To save into a file you would use > instead.' },
      starter: R`printf "INFO start\nERROR disk full\nINFO ok\nERROR no network\n" > app.log
cat app.log`,
      task: 'Change the last line so it counts only the ERROR lines: <code>cat app.log | grep ERROR | wc -l</code>. It prints <strong>2</strong>.',
      solution: R`printf "INFO start\nERROR disk full\nINFO ok\nERROR no network\n" > app.log
cat app.log | grep ERROR | wc -l`,
      expect: { in: 'code', re: /grep\s+["']?ERROR["']?(\s+app\.log)?\s*\|\s*wc\s+-l/ } },
    { slug: 'variables-and-loops', title: 'Variables and loops', desc: 'Write a Bash script with variables, a for loop and an if test.',
      body: R`
A **script** is a file of commands. The first line tells Linux to use Bash.

~~~
#!/bin/bash
name="Asha"
echo "Hi $name"

for f in train test valid; do
  echo "Loading $f.csv"
done
~~~

- No spaces around [[=]] when you set a variable
- Use [[$name]] to read it, and put it in **double quotes** so names with spaces stay together
- A loop goes between [[do]] and [[done]]

Run a script with [[bash myscript.sh]].`,
      quiz: { q: 'Which line sets a variable correctly in Bash?', o: ['name="Asha"', 'name = "Asha"', '$name = Asha'], a: 0, why: 'Bash does not allow spaces around the equals sign.' },
      starter: R`#!/bin/bash
for n in 1 2 3; do
  echo "$n"
done`,
      task: 'Change the echo line so each round prints <strong>Training epoch 1</strong>, then 2, then 3. Use <code>"Training epoch $n"</code>.',
      solution: R`#!/bin/bash
for n in 1 2 3; do
  echo "Training epoch $n"
done`,
      expect: { in: 'code', re: /echo\s+"Training epoch \$\{?n\}?"/ } },
    { slug: 'safe-scripts', title: 'Safe scripts and secret keys', desc: 'Stop a script when something fails and read API keys from environment variables.',
      body: R`
By default Bash keeps going after an error, which can do damage. Start real scripts like this:

~~~
#!/bin/bash
set -euo pipefail
~~~

- [[-e]] stops at the first error
- [[-u]] stops if you use a variable that was never set
- [[pipefail]] notices an error in the middle of a pipe

**Environment variables** are settings that programs can read. API keys belong there, never inside your code:

~~~
export API_KEY="your-key-here"
python app.py
~~~

To use a default when a variable is empty, write [[\${PORT:-8000}]].`.replace('\\$', '$'),
      quiz: { q: 'Where should an API key live?', o: ['In an environment variable', 'In the code, so it is easy to find', 'In a public GitHub file'], a: 0, why: 'Code gets shared and copied. Environment variables stay on the machine.' },
      starter: R`#!/bin/bash
echo "Starting on port $PORT"`,
      task: 'Add <code>set -euo pipefail</code> as the second line, and use a default port: <code>${PORT:-8000}</code>. With no PORT set it prints <strong>Starting on port 8000</strong>.',
      solution: R`#!/bin/bash
set -euo pipefail
echo "Starting on port ` + '${PORT:-8000}"',
      expect: { in: 'code', re: /set\s+-euo\s+pipefail[\s\S]*\$\{PORT:-8000\}/ } }
  ]
},
{
  id: 'mysql',
  course: { name: 'MySQL', badge: 'My', mode: 'mysql', lang: 'mysql', tagline: 'The database behind many websites', desc: 'Learn MySQL step by step: create tables, add rows, search with conditions, join tables and write fast queries. The editor has a small practice database.' },
  order: ['create-table', 'insert-and-select', 'functions-and-dates', 'join-tables', 'indexes'],
  lessons: [
    { slug: 'create-table', title: 'Create a table', desc: 'Create your first MySQL table with column types, a primary key and AUTO_INCREMENT.',
      body: R`
**MySQL** is a program that stores data in tables and answers questions written in **SQL**. WordPress and many shops use it.

A table has columns, and every column has a **type**:

~~~
CREATE TABLE books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  price DECIMAL(8,2)
);
~~~

- [[INT]] is a whole number, [[VARCHAR(100)]] is text of up to 100 letters, [[DECIMAL(8,2)]] is good for money
- [[PRIMARY KEY]] means each row has its own unique id
- [[AUTO_INCREMENT]] lets MySQL number the rows for you
- [[SHOW TABLES;]] lists the tables

The editor on this page is a small practice database that understands the MySQL used in these lessons. It already has a table called [[students]].`,
      quiz: { q: 'What does AUTO_INCREMENT do?', o: ['Gives each new row the next number', 'Makes the table faster', 'Adds up a column'], a: 0, why: 'You leave the id out when you add a row, and MySQL fills in the next number.' },
      starter: R`SHOW TABLES;`,
      task: 'Create a table called <code>books</code> with <code>id INT AUTO_INCREMENT PRIMARY KEY</code> and <code>title VARCHAR(100) NOT NULL</code>, then run <code>SHOW TABLES;</code>. You should see <strong>books</strong> in the list.',
      solution: R`CREATE TABLE books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL
);

SHOW TABLES;`,
      expect: { in: 'out', re: /^books\b/m } },
    { slug: 'insert-and-select', title: 'Add rows and read them', desc: 'Insert rows into a MySQL table and read them back with SELECT, WHERE, ORDER BY and LIMIT.',
      body: R`
Add rows with [[INSERT INTO]] and read them with [[SELECT]]:

~~~
INSERT INTO students (id, name, city, marks) VALUES (7, 'Nila', 'Salem', 88);

SELECT name, marks
FROM students
WHERE marks >= 70
ORDER BY marks DESC
LIMIT 3;
~~~

- [[WHERE]] keeps only the rows you want
- [[ORDER BY ... DESC]] puts the biggest first
- [[LIMIT 3]] stops after three rows

Text goes in single quotes. Numbers do not need quotes.`,
      quiz: { q: 'Which part of a query keeps only some rows?', o: ['WHERE', 'ORDER BY', 'FROM'], a: 0, why: 'WHERE is the filter. ORDER BY only changes the order.' },
      starter: R`SELECT name, marks
FROM students;`,
      task: 'Show only the students with <strong>marks of 80 or more</strong>, best first (<code>ORDER BY marks DESC</code>). Meena should be on top and Ravi should not appear.',
      solution: R`SELECT name, marks
FROM students
WHERE marks >= 80
ORDER BY marks DESC;`,
      expect: { in: 'out', re: /-\s*\n\s*Meena\s*\|\s*91\s*\n\s*Asha\s*\|\s*82\s*$/m } },
    { slug: 'functions-and-dates', title: 'Handy functions', desc: 'Join text with CONCAT, replace missing values with IFNULL and group rows in MySQL.',
      body: R`
MySQL has many built-in functions:

~~~
SELECT CONCAT(name, ' from ', city) AS label FROM students;
SELECT UPPER(name), LENGTH(name) FROM students;
SELECT IFNULL(city, 'unknown') FROM students;
~~~

- [[CONCAT]] joins text. MySQL does not use [[+]] for text.
- [[IFNULL(a, b)]] gives b when a is missing
- [[AS label]] names the new column
- [[NOW()]] gives the time now and [[CURDATE()]] gives today

Add them to a group to get a summary:

~~~
SELECT city, COUNT(*) AS students, ROUND(AVG(marks), 1) AS average
FROM students
GROUP BY city;
~~~`,
      quiz: { q: 'How do you join two pieces of text in MySQL?', o: ["CONCAT(a, b)", 'a + b', 'JOIN(a, b)'], a: 0, why: 'In MySQL, + is only for numbers. JOIN is for tables.' },
      starter: R`SELECT name, city
FROM students;`,
      task: 'Show one column called <code>label</code> made with <code>CONCAT(name, \' from \', city)</code>. The first row should be <strong>Asha from Chennai</strong>.',
      solution: R`SELECT CONCAT(name, ' from ', city) AS label
FROM students;`,
      expect: { in: 'out', re: /label[\s\S]*Asha from Chennai/ } },
    { slug: 'join-tables', title: 'Join two tables', desc: 'Connect two MySQL tables with INNER JOIN and LEFT JOIN using a shared id.',
      body: R`
Good databases keep each fact in one place. Students live in one table, their payments in another. A **join** puts them side by side using a shared id.

~~~
SELECT s.name, p.amount
FROM students AS s
JOIN payments AS p ON p.student_id = s.id;
~~~

- [[JOIN]] (also called INNER JOIN) shows only rows that match on both sides
- [[LEFT JOIN]] shows every row on the left, with NULL where there is no match

The short names [[s]] and [[p]] are **aliases**. They save typing.`,
      quiz: { q: 'You want every student, even those with no payment. Which join?', o: ['LEFT JOIN', 'JOIN', 'CROSS JOIN'], a: 0, why: 'LEFT JOIN keeps all rows of the left table and fills the gaps with NULL.' },
      starter: R`CREATE TABLE payments (student_id INT, amount INT);
INSERT INTO payments VALUES (1, 500), (3, 750);

SELECT * FROM payments;`,
      task: 'Replace the last line. Join <code>students AS s</code> with <code>payments AS p</code> on <code>p.student_id = s.id</code> and show <code>s.name, p.amount</code>. You should see <strong>Asha 500</strong> and <strong>Meena 750</strong>.',
      solution: R`CREATE TABLE payments (student_id INT, amount INT);
INSERT INTO payments VALUES (1, 500), (3, 750);

SELECT s.name, p.amount
FROM students AS s
JOIN payments AS p ON p.student_id = s.id;`,
      expect: { in: 'out', re: /Asha\s*\|\s*500[\s\S]*Meena\s*\|\s*750/ } },
    { slug: 'indexes', title: 'Indexes: fast searches', desc: 'Speed up MySQL searches with an index and learn when not to add one.',
      body: R`
Without help, MySQL reads **every row** to find a match. An **index** works like the index at the back of a book: it jumps straight to the right place.

~~~
CREATE INDEX idx_city ON students (city);
SELECT name FROM students WHERE city = 'Madurai';
~~~

Add an index to columns you often use in [[WHERE]], [[JOIN]] or [[ORDER BY]].

Do not index everything. Each index takes space and makes INSERT and UPDATE a little slower, because MySQL must keep it up to date. In real MySQL, put [[EXPLAIN]] in front of a query to see whether it uses an index.`,
      quiz: { q: 'What is the cost of adding many indexes?', o: ['Adding and changing rows gets slower', 'Searches get slower', 'The table loses rows'], a: 0, why: 'Every index must be updated when the data changes.' },
      starter: R`SELECT name FROM students WHERE city = 'Madurai';`,
      task: 'Before the query, create an index called <code>idx_city</code> on the <code>city</code> column of <code>students</code>. The query still shows <strong>Ravi</strong> and <strong>Suresh</strong>.',
      solution: R`CREATE INDEX idx_city ON students (city);

SELECT name FROM students WHERE city = 'Madurai';`,
      expect: { in: 'code', re: /CREATE\s+INDEX\s+idx_city\s+ON\s+students\s*\(\s*city\s*\)\s*;[\s\S]*SELECT/i } }
  ]
},
{
  id: 'vue',
  course: { name: 'Vue', badge: 'Vue', mode: 'web', lang: 'html', tagline: 'A gentle way to build web apps', desc: 'Learn Vue 3, a friendly framework for web apps: show data, react to clicks, loop over lists and connect form fields. Every lesson runs live.' },
  order: ['first-app', 'events', 'v-if-and-v-for', 'v-model'],
  lessons: [
    { slug: 'first-app', title: 'Your first Vue app', desc: 'Create a Vue 3 app and show data on the page with double curly brackets.',
      body: R`
**Vue** keeps your page and your data in step. You change the data, and Vue updates the page for you.

~~~
<div id="app">{{ message }}</div>

<script>
  const { createApp, ref } = Vue;
  createApp({
    setup() {
      const message = ref("Hello");
      return { message };
    }
  }).mount("#app");
</script>
~~~

- [[ref("Hello")]] makes a value that Vue watches
- [[return { message }]] lets the page use it
- [[{{ message }}]] shows it

The starter already loads Vue.`,
      quiz: { q: 'What does ref() give you?', o: ['A value that updates the page when it changes', 'A link to another page', 'A new HTML tag'], a: 0, why: 'Vue watches refs and redraws only what changed.' },
      starter: VUE + '<div id="app">\n  <h1>{{ message }}</h1>\n</div>\n\n<script>\n  const { createApp, ref } = Vue;\n  createApp({\n    setup() {\n      const message = ref("Hello");\n      return { message };\n    }\n  }).mount("#app");\n</script>',
      task: 'Change the message to <strong>Hello, Vue learner!</strong>',
      solution: VUE + '<div id="app">\n  <h1>{{ message }}</h1>\n</div>\n\n<script>\n  const { createApp, ref } = Vue;\n  createApp({\n    setup() {\n      const message = ref("Hello, Vue learner!");\n      return { message };\n    }\n  }).mount("#app");\n</script>',
      expect: { in: 'code', re: /ref\(\s*["']Hello, Vue learner!["']\s*\)/ } },
    { slug: 'events', title: 'Clicks and changing data', desc: 'Handle clicks with @click and change reactive values in Vue 3.',
      body: R`
Listen for a click with [[@click]]:

~~~
<button @click="count++">Clicked {{ count }} times</button>
~~~

In the script you read and change a ref through [[.value]]. In the HTML you do not need it.

~~~
const count = ref(0);
function reset() { count.value = 0; }
return { count, reset };
~~~`,
      quiz: { q: 'Inside the script, how do you change const count = ref(0)?', o: ['count.value = 5', 'count = 5', 'count.set(5)'], a: 0, why: 'The number lives in .value. The HTML template opens it for you.' },
      starter: VUE + '<div id="app">\n  <p>Likes: {{ likes }}</p>\n  <button>Like</button>\n</div>\n\n<script>\n  const { createApp, ref } = Vue;\n  createApp({\n    setup() {\n      const likes = ref(0);\n      return { likes };\n    }\n  }).mount("#app");\n</script>',
      task: 'Make the button work: add <code>@click="likes++"</code> to it. Then click it a few times.',
      solution: VUE + '<div id="app">\n  <p>Likes: {{ likes }}</p>\n  <button @click="likes++">Like</button>\n</div>\n\n<script>\n  const { createApp, ref } = Vue;\n  createApp({\n    setup() {\n      const likes = ref(0);\n      return { likes };\n    }\n  }).mount("#app");\n</script>',
      expect: { in: 'code', re: /<button[^>]*(@click|v-on:click)\s*=\s*"\s*likes\s*(\+\+|\+=\s*1)/ } },
    { slug: 'v-if-and-v-for', title: 'Lists and conditions', desc: 'Loop over a list with v-for and show or hide parts of the page with v-if.',
      body: R`
Vue adds small commands to HTML that start with [[v-]].

~~~
<li v-for="task in tasks" :key="task">{{ task }}</li>
<p v-if="tasks.length === 0">Nothing to do.</p>
~~~

- [[v-for]] repeats the tag for each item. [[:key]] gives Vue a way to tell the items apart.
- [[v-if]] shows the tag only when the condition is true
- A colon in front, as in [[:key]], means the value is code, not plain text`,
      quiz: { q: 'What does v-if do?', o: ['Shows a tag only when a condition is true', 'Repeats a tag', 'Changes a colour'], a: 0, why: 'v-for repeats. v-if decides whether the tag is there at all.' },
      starter: VUE + '<div id="app">\n  <ul>\n    <li>one item</li>\n  </ul>\n</div>\n\n<script>\n  const { createApp, ref } = Vue;\n  createApp({\n    setup() {\n      const tasks = ref(["Read", "Run", "Repeat"]);\n      return { tasks };\n    }\n  }).mount("#app");\n</script>',
      task: 'Show every task: use <code>v-for="task in tasks" :key="task"</code> on the <code>&lt;li&gt;</code> and put <code>{{ task }}</code> inside.',
      solution: VUE + '<div id="app">\n  <ul>\n    <li v-for="task in tasks" :key="task">{{ task }}</li>\n  </ul>\n</div>\n\n<script>\n  const { createApp, ref } = Vue;\n  createApp({\n    setup() {\n      const tasks = ref(["Read", "Run", "Repeat"]);\n      return { tasks };\n    }\n  }).mount("#app");\n</script>',
      expect: { in: 'code', re: /<li\s+v-for="\s*task in tasks\s*"[^>]*>\s*\{\{\s*task\s*\}\}/ } },
    { slug: 'v-model', title: 'Forms with v-model', desc: 'Connect a text box to your data in both directions with v-model.',
      body: R`
[[v-model]] ties a form field to a value. When the user types, the value changes. When the value changes, the field changes too.

~~~
<input v-model="name">
<p>Hi {{ name }}</p>
~~~

It works with text boxes, checkboxes and select menus. This is how you build search boxes and sign-up forms.`,
      quiz: { q: 'What does v-model connect?', o: ['A form field and a value, both ways', 'Two web pages', 'A button and a link'], a: 0, why: 'Typing changes the data, and changing the data updates the field.' },
      starter: VUE + '<div id="app">\n  <input placeholder="Your name">\n  <p>Hi {{ name }}</p>\n</div>\n\n<script>\n  const { createApp, ref } = Vue;\n  createApp({\n    setup() {\n      const name = ref("friend");\n      return { name };\n    }\n  }).mount("#app");\n</script>',
      task: 'Add <code>v-model="name"</code> to the input, then type your name and watch the page change.',
      solution: VUE + '<div id="app">\n  <input v-model="name" placeholder="Your name">\n  <p>Hi {{ name }}</p>\n</div>\n\n<script>\n  const { createApp, ref } = Vue;\n  createApp({\n    setup() {\n      const name = ref("friend");\n      return { name };\n    }\n  }).mount("#app");\n</script>',
      expect: { in: 'code', re: /<input[^>]*v-model\s*=\s*"name"/ } }
  ]
},
{
  id: 'swift',
  course: { name: 'Swift', badge: 'Sw', mode: 'remote', runtime: 'swift', file: 'main.swift', lang: 'swift', tagline: 'Build apps for iPhone and Mac', desc: 'Learn Swift, the language for iPhone, iPad and Mac apps: constants, optionals, arrays, functions and structs.' },
  order: ['hello-swift', 'optionals', 'arrays-loops', 'structs'],
  lessons: [
    { slug: 'hello-swift', title: 'Hello, Swift', desc: 'Print text and create constants and variables in Swift.',
      body: R`
**Swift** is the language Apple made for its apps. It is short to write and catches many mistakes early.

~~~
let name = "Asha"     // let = cannot change
var score = 10        // var = can change
score += 5
print("\(name) has \(score) points")
~~~

Put a value inside text with a backslash and round brackets. Use [[let]] unless the value really has to change.`,
      quiz: { q: 'Which keyword makes a value that cannot change?', o: ['let', 'var', 'const'], a: 0, why: 'In Swift, let is a constant and var is a variable.' },
      starter: R`let name = "Asha"
print("Hello")`,
      task: 'Print <strong>Hello, Asha</strong> by putting the constant inside the text: <code>"Hello, \\(name)"</code>.'.replace('\\\\', '\\'),
      solution: R`let name = "Asha"
print("Hello, \(name)")`, shows: 'Hello, Asha',
      expect: { in: 'code', re: /print\(\s*"Hello, \\\(name\)"\s*\)/ } },
    { slug: 'optionals', title: 'Optionals: a value or nothing', desc: 'Handle missing values safely in Swift with optionals, if let and the ?? operator.',
      body: R`
A value that might be missing is called an **optional**. You write it with a question mark: [[Int?]] means "a whole number, or nothing".

~~~
let age: Int? = Int("21")     // text might not be a number

if let a = age {
    print("Age is \(a)")
} else {
    print("Not a number")
}

let safe = age ?? 0           // use 0 when it is missing
~~~

Swift makes you deal with the missing case, so your app does not crash by surprise. The missing value is written [[nil]].`,
      quiz: { q: 'What does age ?? 0 mean?', o: ['Use age, or 0 if age is nil', 'Compare age with 0', 'Set age to 0'], a: 0, why: '?? gives a fallback for a missing value.' },
      starter: R`let typed = Int("abc")
print(typed)`,
      task: 'Print a safe value: <code>print(typed ?? 0)</code>. Because "abc" is not a number, it prints <strong>0</strong>.',
      solution: R`let typed = Int("abc")
print(typed ?? 0)`, shows: '0',
      expect: { in: 'code', re: /print\(\s*typed\s*\?\?\s*0\s*\)/ } },
    { slug: 'arrays-loops', title: 'Arrays and loops', desc: 'Store lists in Swift arrays, loop over them and transform them with map and filter.',
      body: R`
~~~
var fruits = ["apple", "mango"]
fruits.append("banana")

for f in fruits {
    print(f)
}

for i in 1...3 { print(i) }     // 1, 2, 3
~~~

[[1...3]] includes the 3. [[1..<3]] stops before it.

Change or pick items without writing a loop:

~~~
let big = [3, 8, 12].filter { $0 > 5 }    // [8, 12]
let twice = [1, 2, 3].map { $0 * 2 }      // [2, 4, 6]
~~~

[[$0]] means "the item I am looking at".`,
      quiz: { q: 'What does 1..<4 count?', o: ['1, 2, 3', '1, 2, 3, 4', '2, 3'], a: 0, why: 'The < means stop before the last number.' },
      starter: R`let marks = [40, 75, 90]
print(marks)`,
      task: 'Print only the marks above 50 with <code>marks.filter { $0 > 50 }</code>. It prints <strong>[75, 90]</strong>.',
      solution: R`let marks = [40, 75, 90]
print(marks.filter { $0 > 50 })`, shows: '[75, 90]',
      expect: { in: 'code', re: /marks\.filter\s*\{\s*\$0\s*>\s*50\s*\}/ } },
    { slug: 'structs', title: 'Structs', desc: 'Group data and functions together in a Swift struct.',
      body: R`
A **struct** groups values that belong together, and can have its own functions.

~~~
struct Dog {
    let name: String
    func speak() -> String {
        return "\(name) says woof"
    }
}

let d = Dog(name: "Tommy")
print(d.speak())
~~~

[[-> String]] means the function gives back text. Swift writes the [[Dog(name:)]] part for you. In SwiftUI, Apple's toolkit for app screens, every screen is a struct like this.`,
      quiz: { q: 'What does -> String mean after a function?', o: ['It gives back text', 'It takes text', 'It prints text'], a: 0, why: 'The arrow shows the type of the value the function returns.' },
      starter: R`struct Dog {
    let name: String
}

let d = Dog(name: "Tommy")
print(d.name)`,
      task: 'Add <code>func speak() -> String</code> that returns <code>"\\(name) says woof"</code>, and print <code>d.speak()</code>.'.replace('\\\\', '\\'),
      solution: R`struct Dog {
    let name: String
    func speak() -> String {
        return "\(name) says woof"
    }
}

let d = Dog(name: "Tommy")
print(d.speak())`, shows: 'Tommy says woof',
      expect: { in: 'code', re: /func\s+speak\(\s*\)\s*->\s*String[\s\S]*print\(\s*d\.speak\(\s*\)\s*\)/ } }
  ]
},
{
  id: 'git',
  course: { name: 'Git and GitHub', tagline: 'Save, branch, share and review your work' },
  order: ['commits', 'branches', 'merging', 'staging-area', 'github-push', 'pull-requests', 'command-cheatsheet'],
  lessons: [
    { slug: 'github-push', title: 'GitHub: put your code online', desc: 'Learn the difference between Git and GitHub, and how clone, push and pull keep copies in step.',
      body: R`
**Git** saves versions on your computer. **GitHub** is a website that keeps a copy online, so you have a backup and others can work with you.

@@anim github

~~~
git clone https://github.com/you/project.git   # copy it to your computer
git add .
git commit -m "Add login page"
git push        # send your commits to GitHub
git pull        # bring other people's commits to you
~~~

Pull before you start work and push when you finish something. Never commit passwords or API keys. Put files that hold secrets, such as [[.env]], in a file called [[.gitignore]].

The model below uses two Python lists: one for your computer, one for GitHub.`,
      quiz: { q: 'What does git push do?', o: ['Sends your commits to GitHub', 'Downloads commits from GitHub', 'Deletes a branch'], a: 0, why: 'Push sends, pull brings back.' },
      starter: R`local = ["first commit", "add login"]
github = ["first commit"]

def push():
    pass

push()
print("on GitHub:", len(github))`,
      task: 'Make <code>push()</code> add every commit that GitHub does not have yet: <code>for c in local:</code>, <code>if c not in github: github.append(c)</code>. It should print <strong>on GitHub: 2</strong>.',
      solution: R`local = ["first commit", "add login"]
github = ["first commit"]

def push():
    for c in local:
        if c not in github:
            github.append(c)

push()
print("on GitHub:", len(github))`,
      expect: { in: 'out', re: /on GitHub: 2/ } },
    { slug: 'pull-requests', title: 'Pull requests and reviews', desc: 'Learn how teams use pull requests on GitHub to review and check code before it joins main.',
      body: R`
In a team nobody changes [[main]] directly. You work on a branch and then open a **pull request** (PR): a page on GitHub that says "please look at my changes".

1. Make a branch and commit your work
2. Push the branch: [[git push -u origin feature]]
3. Open a pull request on GitHub and explain what you changed
4. A teammate reads it and leaves comments. Automatic tests run too.
5. When it is approved and the tests pass, it is **merged** into main

Small pull requests get better reviews. A good description says what changed, why, and how to test it.`,
      quiz: { q: 'When should a pull request be merged?', o: ['After it is approved and the tests pass', 'As soon as it is opened', 'Only once a year'], a: 0, why: 'The review and the tests protect main from mistakes.' },
      starter: R`def can_merge(approvals, tests_pass):
    return True

print(can_merge(1, True))
print(can_merge(0, True))
print(can_merge(2, False))`,
      task: 'Return true only when there is <strong>at least 1 approval and the tests pass</strong>. It should print <strong>True, False, False</strong> on three lines.',
      solution: R`def can_merge(approvals, tests_pass):
    return approvals >= 1 and tests_pass

print(can_merge(1, True))
print(can_merge(0, True))
print(can_merge(2, False))`,
      expect: { in: 'out', re: /^True\s+False\s+False\s*$/ } }
  ]
}
];
