const R = String.raw;
module.exports = {
  id: 'php',
  course: { name: 'PHP', badge: 'PHP', color: '#E0E7FF', ink: '#312E81', mode: 'php', runtime: 'php', file: 'main.php', lang: 'php', tagline: 'Power the server side of the web', desc: 'Learn PHP, the language behind WordPress and a large part of the web: echo, variables, arrays, loops and functions.' },
  order: ['hello-php','variables','arrays','functions'],
  lessons: [
    { slug: 'hello-php', title: 'Hello, PHP', desc: 'Write your first PHP script with the php tag and echo.',
      body: R`
PHP code lives between [[<?php]] and [[?>]] and runs on the **server**. Output is printed with [[echo]].

~~~
<?php
echo "Hello";
~~~

Every statement ends with a semicolon.`,
      starter: R`<?php
echo "Hello";`,
      task: 'Print <strong>Hello, LearnCodeLab!</strong> instead.',
      solution: R`<?php
echo "Hello, LearnCodeLab!";`,
      expect: { in: 'code', re: /echo\s+"Hello, LearnCodeLab!"/ } },
    { slug: 'variables', title: 'Variables', desc: 'Create PHP variables that start with a dollar sign and join text with a dot.',
      body: R`
Variables start with [[$]]. Join text with a dot [[.]] (not a plus).

~~~
<?php
$name = "Asha";
echo "Hi " . $name;
~~~`,
      starter: R`<?php
$name = "Asha";
echo "Hi";`,
      task: 'Print <strong>Hi Asha</strong> by joining <code>"Hi "</code> and <code>$name</code> with a dot.',
      solution: R`<?php
$name = "Asha";
echo "Hi " . $name;`,
      expect: { in: 'code', re: /echo\s+"Hi\s*"\s*\.\s*\$name/ } },
    { slug: 'arrays', title: 'Arrays and loops', desc: 'Store lists in PHP arrays and loop over them with foreach.',
      body: R`
~~~
<?php
$fruits = ["apple", "mango"];
foreach ($fruits as $f) {
    echo $f . "\n";
}
~~~

[[foreach]] visits every item in turn.`,
      starter: R`<?php
$fruits = ["apple", "mango", "banana"];
`,
      task: 'Loop with <code>foreach ($fruits as $f)</code> and echo each fruit.',
      solution: R`<?php
$fruits = ["apple", "mango", "banana"];
foreach ($fruits as $f) {
    echo $f . "\n";
}`,
      expect: { in: 'code', re: /foreach\s*\(\s*\$fruits\s+as\s+\$f\s*\)[\s\S]*echo/ } },
    { slug: 'functions', title: 'Functions', desc: 'Write reusable PHP functions with parameters and return values.',
      body: R`
~~~
<?php
function add($a, $b) {
    return $a + $b;
}
echo add(2, 3);
~~~`,
      starter: R`<?php
function square($n) {
    return $n;
}
echo square(6);`,
      task: 'Fix <code>square</code> to return <code>$n * $n</code>. It should print <strong>36</strong>.',
      solution: R`<?php
function square($n) {
    return $n * $n;
}
echo square(6);`,
      expect: { in: 'code', re: /return\s+\$n\s*\*\s*\$n/ } }
  ]
};
