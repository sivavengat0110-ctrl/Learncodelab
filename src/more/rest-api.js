const R = String.raw;
module.exports = {
  id: 'rest-api',
  course: { name: 'REST APIs', badge: 'API', color: '#E0F2FE', ink: '#075985', mode: 'js', lang: 'javascript', tagline: 'Talk to servers with fetch', desc: 'Learn what an API is and how to call one from JavaScript: GET, POST, query strings, JSON, status codes and error handling. Practice on a free test API.' },
  order: ['fetch-basics','async-await','query-params','post-data','status-and-errors'],
  lessons: [
    { slug: 'fetch-basics', title: 'What is an API? Your first fetch', desc: 'Understand clients, servers and REST, then call a real API from JavaScript with fetch and read the JSON.',
      body: R`
An **API** is a menu a server offers to programs. You send a **request** (a URL and a method) and get back a **response**, usually in **JSON**.

@@anim http

**REST** is a common style: URLs name things (like [[/todos/1]]) and the method says what to do:

- [[GET]] read
- [[POST]] create
- [[PUT]] / [[PATCH]] update
- [[DELETE]] remove

Try it. This calls a free practice API called JSONPlaceholder.

~~~
fetch("https://jsonplaceholder.typicode.com/todos/1")
  .then(r => r.json())
  .then(data => console.log(data));
~~~

[[fetch]] returns a **promise**: a value that arrives later. [[.then]] runs when it arrives. You need an internet connection for this lesson. The answer takes a moment, so wait a second after pressing Run.`,
      starter: 'fetch("https://jsonplaceholder.typicode.com/todos/1")\n  .then(r => r.json())\n  .then(data => console.log(data));',
      task: 'Print only the <strong>title</strong> of the todo: use <code>data.title</code> inside <code>console.log</code>.',
      solution: 'fetch("https://jsonplaceholder.typicode.com/todos/1")\n  .then(r => r.json())\n  .then(data => console.log(data.title));',
      expect: { in: 'code', re: /console\.log\(\s*data\.title\s*\)/ } },
    { slug: 'async-await', title: 'async and await', desc: 'Write cleaner API code with async functions and await instead of long then chains.',
      body: R`
[[async]] and [[await]] let you write asynchronous code that reads top to bottom.

~~~
async function getTodo() {
  const response = await fetch("https://jsonplaceholder.typicode.com/todos/1");
  const data = await response.json();
  console.log(data.title);
}
getTodo();
~~~

- [[await]] pauses *this function* until the promise is ready. The rest of the page keeps working.
- [[await]] only works inside an [[async]] function.
- There are two awaits: one to get the response, one to read its JSON body.`,
      starter: 'fetch("https://jsonplaceholder.typicode.com/todos/1")\n  .then(r => r.json())\n  .then(data => console.log(data.title));',
      task: 'Rewrite it as an <code>async function</code> that uses <code>await</code> twice, then call the function.',
      solution: 'async function getTodo() {\n  const response = await fetch("https://jsonplaceholder.typicode.com/todos/1");\n  const data = await response.json();\n  console.log(data.title);\n}\ngetTodo();',
      expect: { in: 'code', re: /async[\s\S]*await[\s\S]*await[\s\S]*\(\s*\)\s*;?\s*$/ } },
    { slug: 'query-params', title: 'Query parameters', desc: 'Filter API results by adding query parameters to the URL, like userId equals 1.',
      body: R`
A **query string** adds options to a URL after a [[?]]. Several options are joined with [[&]].

~~~
https://jsonplaceholder.typicode.com/posts?userId=1
~~~

This asks for only the posts written by user 1. The server returns a **list** (an array), so you can use [[.length]].

~~~
async function run() {
  const res = await fetch("https://jsonplaceholder.typicode.com/posts?userId=1");
  const posts = await res.json();
  console.log(posts.length);
}
run();
~~~`,
      starter: 'async function run() {\n  const res = await fetch("https://jsonplaceholder.typicode.com/posts");\n  const posts = await res.json();\n  console.log(posts.length);\n}\nrun();',
      task: 'Change the URL to ask only for posts with <code>?userId=1</code>. It should print <strong>10</strong>.',
      solution: 'async function run() {\n  const res = await fetch("https://jsonplaceholder.typicode.com/posts?userId=1");\n  const posts = await res.json();\n  console.log(posts.length);\n}\nrun();',
      expect: { in: 'code', re: /posts\?userId=1/ } },
    { slug: 'post-data', title: 'Sending data with POST', desc: 'Create new data on a server using fetch with the POST method, headers and a JSON body.',
      body: R`
To create something, send a **POST** request with a body.

~~~
async function create() {
  const res = await fetch("https://jsonplaceholder.typicode.com/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Hello", userId: 1 })
  });
  const data = await res.json();
  console.log(data);
}
create();
~~~

- [[method]] chooses the action
- [[headers]] describe the body. Here: "this is JSON"
- [[JSON.stringify]] turns an object into text for sending

JSONPlaceholder pretends to save the data and replies with an [[id]].`,
      starter: 'async function create() {\n  const res = await fetch("https://jsonplaceholder.typicode.com/posts", {\n    headers: { "Content-Type": "application/json" }\n  });\n  console.log(await res.json());\n}\ncreate();',
      task: 'This sends a GET and no data. Add <code>method: "POST"</code> and a <code>body</code> made with <code>JSON.stringify(...)</code>.',
      solution: 'async function create() {\n  const res = await fetch("https://jsonplaceholder.typicode.com/posts", {\n    method: "POST",\n    headers: { "Content-Type": "application/json" },\n    body: JSON.stringify({ title: "Hello", userId: 1 })\n  });\n  console.log(await res.json());\n}\ncreate();',
      expect: { in: 'code', re: /(?=[\s\S]*method\s*:\s*["']POST["'])(?=[\s\S]*JSON\.stringify)/ } },
    { slug: 'status-and-errors', title: 'Status codes and error handling', desc: 'Read HTTP status codes like 200, 404 and 500 and handle failed requests safely.',
      body: R`
Every response has a **status code**:

- **2xx** success (200 OK, 201 Created)
- **3xx** redirect
- **4xx** your mistake (404 Not Found, 401 Unauthorized)
- **5xx** the server's mistake (500)

Important: [[fetch]] does **not** throw for 404 or 500. Always check [[response.ok]].

~~~
async function load() {
  try {
    const res = await fetch("https://jsonplaceholder.typicode.com/todos/99999");
    if (!res.ok) {
      console.log("Failed with status", res.status);
      return;
    }
    console.log(await res.json());
  } catch (err) {
    console.log("Network problem");
  }
}
load();
~~~`,
      starter: 'async function load() {\n  const res = await fetch("https://jsonplaceholder.typicode.com/todos/99999");\n  console.log(await res.json());\n}\nload();',
      task: 'Add an <code>if (!res.ok)</code> check that prints <code>res.status</code> and returns.',
      solution: 'async function load() {\n  const res = await fetch("https://jsonplaceholder.typicode.com/todos/99999");\n  if (!res.ok) {\n    console.log("Failed with status", res.status);\n    return;\n  }\n  console.log(await res.json());\n}\nload();',
      expect: { in: 'code', re: /!\s*res\.ok[\s\S]*res\.status/ } }
  ]
};
