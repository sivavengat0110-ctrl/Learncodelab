const R = String.raw;
module.exports = {
  id: 'html',
  order: ['first-page','page-structure','text-formatting','links-and-images','lists','tables','forms','div-span-classes','semantic-layout','media'],
  solutions: {
    'first-page': '<h1>My food blog</h1>\n<p>I am learning HTML.</p>\n<p>This is my second paragraph.</p>',
    'links-and-images': '<h2>My favourite places</h2>\n<p>Visit <a href="https://example.com">this site</a> to learn more.</p>\n<p>Or try <a href="https://wikipedia.org">Wikipedia</a>.</p>\n<img src="https://placehold.co/300x120?text=My+picture" alt="A grey placeholder picture">',
    'lists': '<h2>Things I like</h2>\n<ul>\n  <li>Coffee</li>\n  <li>Music</li>\n</ul>\n<ol>\n  <li>Boil water</li>\n  <li>Add tea</li>\n  <li>Pour milk</li>\n</ol>'
  },
  lessons: [
    { slug: 'page-structure', title: 'The structure of an HTML page', desc: 'Learn the skeleton every HTML page needs: doctype, html, head, title and body, and what each part is for.',
      body: R`
Every real web page has the same skeleton. You have been skipping it so far because the editor adds it for you, but you need to know it.

~~~
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>My page</title>
</head>
<body>
  <h1>Hello</h1>
</body>
</html>
~~~

- [[<!DOCTYPE html>]] tells the browser this is modern HTML.
- [[<html>]] wraps everything. [[lang="en"]] helps search engines and screen readers.
- [[<head>]] holds information **about** the page. Visitors do not see it.
- [[<title>]] is the text on the browser tab and the blue link in Google. It matters a lot for SEO.
- [[<body>]] holds everything the visitor **sees**.`,
      starter: '<h1>Hello</h1>\n<p>No head, no title yet.</p>',
      task: 'Wrap the content in a full page: add <code>&lt;html&gt;</code>, a <code>&lt;head&gt;</code> with a <code>&lt;title&gt;</code>, and a <code>&lt;body&gt;</code>.',
      solution: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <title>My page</title>\n</head>\n<body>\n  <h1>Hello</h1>\n  <p>Now I have a head and a title.</p>\n</body>\n</html>',
      expect: { in: 'code', re: /<head>[\s\S]*<title>[\s\S]*<\/title>[\s\S]*<\/head>[\s\S]*<body>/i } },
    { slug: 'text-formatting', title: 'Text formatting', desc: 'Make text bold, italic or highlighted with strong, em and mark, and learn when to use each one.',
      body: R`
HTML has tags that give text a **meaning**, not just a look.

~~~
<p>This is <strong>very important</strong>.</p>
<p>I <em>really</em> mean it.</p>
<p>Remember the <mark>exam date</mark>.</p>
<p>Water is H<sub>2</sub>O and 10<sup>2</sup> is 100.</p>
<p>Press <kbd>Ctrl</kbd> + <kbd>S</kbd> to save.</p>
~~~

- [[strong]] = important (usually bold)
- [[em]] = emphasis (usually italic)
- [[mark]] = highlighted
- [[sub]] and [[sup]] = small text below or above the line
- [[br]] = line break, [[hr]] = a line across the page`,
      starter: '<p>Water is H2O. This sentence is important.</p>',
      task: 'Use <code>&lt;sub&gt;</code> to write H<sub>2</sub>O correctly and wrap <em>important</em> in <code>&lt;strong&gt;</code>.',
      solution: '<p>Water is H<sub>2</sub>O. This sentence is <strong>important</strong>.</p>',
      expect: { in: 'code', re: /(?=[\s\S]*<sub>2<\/sub>)(?=[\s\S]*<strong>[\s\S]*<\/strong>)/i } },
    { slug: 'tables', title: 'Tables', desc: 'Show data in rows and columns with table, tr, th and td, and learn when a table is the right choice.',
      body: R`
Use a table for data that really has rows and columns, such as a timetable or a price list. Do not use tables for page layout.

~~~
<table>
  <tr>
    <th>Name</th>
    <th>Marks</th>
  </tr>
  <tr>
    <td>Asha</td>
    <td>82</td>
  </tr>
</table>
~~~

- [[table]] is the whole table
- [[tr]] is one row
- [[th]] is a heading cell (bold, centered)
- [[td]] is a normal cell

Every row should have the same number of cells.`,
      starter: '<table border="1">\n  <tr><th>Name</th><th>Marks</th></tr>\n  <tr><td>Asha</td><td>82</td></tr>\n</table>',
      task: 'Add <strong>two more rows</strong> of students so the table has three data rows.',
      solution: '<table border="1">\n  <tr><th>Name</th><th>Marks</th></tr>\n  <tr><td>Asha</td><td>82</td></tr>\n  <tr><td>Ravi</td><td>67</td></tr>\n  <tr><td>Meena</td><td>91</td></tr>\n</table>',
      expect: { in: 'code', re: /(<tr>[\s\S]*){4}/i } },
    { slug: 'forms', title: 'Forms and inputs', desc: 'Collect information from visitors with form, label, input, select and button elements.',
      body: R`
Forms let visitors send you information: a name, an email, a choice.

~~~
<form>
  <label for="n">Your name</label>
  <input id="n" type="text" placeholder="Type here">

  <label for="c">Course</label>
  <select id="c">
    <option>HTML</option>
    <option>Python</option>
  </select>

  <button type="submit">Join</button>
</form>
~~~

- Always connect a [[label]] to its input with [[for]] and [[id]]. It helps everyone, especially people using screen readers, and makes the tap area bigger on phones.
- [[type]] can be [[text]], [[email]], [[password]], [[number]], [[checkbox]] and more.
- Use [[required]] to say the field cannot be empty.`,
      starter: '<form>\n  <label for="n">Your name</label>\n  <input id="n" type="text">\n  <button>Send</button>\n</form>',
      task: 'Add an <strong>email</strong> field: a <code>&lt;label&gt;</code> and an <code>&lt;input type="email"&gt;</code>.',
      solution: '<form>\n  <label for="n">Your name</label>\n  <input id="n" type="text">\n  <label for="e">Your email</label>\n  <input id="e" type="email">\n  <button>Send</button>\n</form>',
      expect: { in: 'code', re: /type=["']email["']/i } },
    { slug: 'div-span-classes', title: 'div, span, class and id', desc: 'Group content with div and span and give elements a class or id so CSS and JavaScript can find them.',
      body: R`
Sometimes you need a plain box with no meaning, just to group things. That is [[div]] (a block, takes the full width) and [[span]] (inline, sits inside a line of text).

~~~
<div class="card">
  <h3>Python</h3>
  <p>Learn <span class="hot">fast</span>.</p>
</div>
~~~

To style or find an element later you give it a name:

- [[class="card"]] can be used on **many** elements.
- [[id="main"]] must be used **once** per page.

Styles are written in CSS using [[.card]] (for a class) and [[#main]] (for an id). You will learn that in the CSS course.`,
      starter: '<style>\n  .card { border: 2px solid teal; padding: 12px; margin: 8px; }\n</style>\n<div class="card">Card one</div>',
      task: 'Add a second <code>&lt;div&gt;</code> that uses the same <strong>class="card"</strong> so both boxes look the same.',
      solution: '<style>\n  .card { border: 2px solid teal; padding: 12px; margin: 8px; }\n</style>\n<div class="card">Card one</div>\n<div class="card">Card two</div>',
      expect: { in: 'code', re: /class=["']card["'][\s\S]*class=["']card["']/i } },
    { slug: 'semantic-layout', title: 'Semantic page layout', desc: 'Use header, nav, main, section, article and footer so search engines and screen readers understand your page.',
      body: R`
Instead of using [[div]] for everything, HTML has tags that say what each part **is**. This is called **semantic HTML**. Google and screen readers use it to understand your page, so it helps SEO and accessibility.

~~~
<header>
  <h1>LearnCodeLab</h1>
  <nav><a href="#">Home</a> <a href="#">Courses</a></nav>
</header>
<main>
  <article>
    <h2>Lesson title</h2>
    <p>Lesson text.</p>
  </article>
</main>
<footer>Made with care</footer>
~~~

Use one [[main]] per page. Use one [[h1]] per page, then [[h2]] and [[h3]] in order.`,
      starter: '<div>My Blog</div>\n<div>\n  <p>First post</p>\n</div>\n<div>Copyright</div>',
      task: 'Replace the three <code>div</code> elements with <strong>header</strong>, <strong>main</strong> and <strong>footer</strong>.',
      solution: '<header>My Blog</header>\n<main>\n  <p>First post</p>\n</main>\n<footer>Copyright</footer>',
      expect: { in: 'code', re: /(?=[\s\S]*<header>)(?=[\s\S]*<main>)(?=[\s\S]*<footer>)/i } },
    { slug: 'media', title: 'Audio, video and iframes', desc: 'Add sound, video and embedded content to a page with the audio, video and iframe elements.',
      body: R`
Modern HTML plays media without plugins.

~~~
<video controls width="320">
  <source src="movie.mp4" type="video/mp4">
  Your browser does not support video.
</video>

<audio controls src="song.mp3"></audio>
~~~

[[controls]] shows play and pause buttons. Text inside the tag is a fallback for old browsers.

## Embedding another page
An [[iframe]] shows another web page inside yours, such as a map or a video player.

~~~
<iframe src="https://example.com" width="300" height="150" title="Example"></iframe>
~~~

Always give an iframe a [[title]]. It helps screen readers describe it.`,
      starter: '<h3>My player</h3>\n<audio controls></audio>',
      task: 'Add a <code>&lt;video&gt;</code> element with the <strong>controls</strong> attribute below the heading.',
      solution: '<h3>My player</h3>\n<audio controls></audio>\n<video controls width="320"></video>',
      expect: { in: 'code', re: /<video[^>]*controls/i } }
  ]
};
