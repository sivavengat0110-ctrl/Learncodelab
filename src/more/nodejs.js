const R = String.raw;
module.exports = {
  id: 'nodejs',
  course: { name: 'Node.js', badge: 'Node', color: '#DCFCE7', ink: '#14532D', mode: 'remote', runtime: 'javascript', file: 'main.js', lang: 'javascript', tagline: 'JavaScript on the server', desc: 'Learn Node.js, JavaScript outside the browser: modules, the file system, a tiny web server and async code.' },
  order: ['hello-node','modules','async-await','http-server'],
  lessons: [
    { slug: 'hello-node', title: 'Hello, Node.js', desc: 'Run JavaScript outside the browser with Node.js and use process and console.',
      body: R`
Node.js runs JavaScript on a computer or server, not in a web page. There is no [[document]] or [[window]], but you get tools for files, networks and the operating system.

~~~
console.log("Hello from Node");
console.log(process.version);
~~~`,
      starter: R`console.log("Hello from Node");`,
      task: 'Print <strong>Hello, LearnCodeLab!</strong> with <code>console.log</code>.',
      solution: R`console.log("Hello, LearnCodeLab!");`,
      expect: { in: 'code', re: /console\.log\(\s*["']Hello, LearnCodeLab!["']\s*\)/ } },
    { slug: 'modules', title: 'Modules', desc: 'Split code into modules and use built-in Node modules like path and os.',
      body: R`
A **module** is a file or package you can reuse. Built-in modules come with Node.

~~~
const path = require("path");
console.log(path.join("a", "b", "c.txt"));   // a/b/c.txt
~~~

Your own file can share code with [[module.exports]] and another file loads it with [[require("./file")]].`,
      starter: R`const path = require("path");
console.log("start");`,
      task: 'Print <code>path.basename("/home/asha/notes.txt")</code>. It should print <strong>notes.txt</strong>.',
      solution: R`const path = require("path");
console.log(path.basename("/home/asha/notes.txt"));`,
      expect: { in: 'code', re: /path\.basename\(\s*["']\/home\/asha\/notes\.txt["']\s*\)/ } },
    { slug: 'async-await', title: 'Async code', desc: 'Wait for slow work with promises and async/await in Node.',
      body: R`
Slow work (files, networks) is **asynchronous**. Use a promise and [[await]] it inside an [[async]] function.

~~~
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  await wait(500);
  console.log("done");
}
main();
~~~`,
      starter: R`const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  console.log("start");
}
main();`,
      task: 'Inside <code>main</code> wait with <code>await wait(200);</code> then print <strong>done</strong>.',
      solution: R`const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  console.log("start");
  await wait(200);
  console.log("done");
}
main();`,
      expect: { in: 'code', re: /await\s+wait\(\s*\d+\s*\)[\s\S]*console\.log\(\s*["']done["']\s*\)/ } },
    { slug: 'http-server', title: 'A tiny web server', desc: 'See how a Node.js web server answers requests with the http module.',
      body: R`
Node can be a web server in a few lines:

~~~
const http = require("http");

const server = http.createServer((req, res) => {
  res.end("Hello from my server");
});
server.listen(3000);
~~~

Every request runs your function. [[res.end]] sends the reply. (On this site the server cannot stay open, so you practise the code and it is checked.)`,
      starter: R`const http = require("http");

const server = http.createServer((req, res) => {
});
console.log("server ready");`,
      task: 'Inside the function reply with <code>res.end("Hello")</code>.',
      solution: R`const http = require("http");

const server = http.createServer((req, res) => {
  res.end("Hello");
});
console.log("server ready");`,
      expect: { in: 'code', re: /res\.end\(\s*["']Hello["']\s*\)/ } }
  ]
};
