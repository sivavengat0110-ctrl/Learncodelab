const R = String.raw;
module.exports = {
  id: 'css',
  order: ['colors-and-text','selectors-and-classes','box-model','flexbox','grid','hover-and-transitions','animations','media-queries','css-variables','backgrounds-and-gradients'],
  solutions: {
    'colors-and-text': '<style>\n  h1 { color: tomato; }\n  p  { font-size: 24px; }\n</style>\n\n<h1>Colourful heading</h1>\n<p>CSS changes how things look.</p>',
    'box-model': '<style>\n  .card {\n    background: #fff3cd;\n    border: 2px solid #333;\n    padding: 24px;\n    margin: 20px;\n  }\n</style>\n\n<div class="card">I am a card.</div>',
    'animations': '<style>\n  .ball {\n    width: 60px;\n    height: 60px;\n    border-radius: 50%;\n    background: coral;\n    animation: slide 2s infinite alternate;\n  }\n  @keyframes slide {\n    from { transform: translateX(0); }\n    to   { transform: translateX(300px); }\n  }\n</style>\n\n<div class="ball"></div>'
  },
  lessons: [
    { slug: 'selectors-and-classes', title: 'Selectors, classes and ids', desc: 'Choose exactly which elements to style using element, class and id selectors in CSS.',
      body: R`
A CSS rule has two parts: **who** to style (the selector) and **what** to change (the declarations).

~~~
p { color: gray; }          /* every paragraph */
.warning { color: red; }    /* anything with class="warning" */
#title { font-size: 40px; } /* the element with id="title" */
~~~

You can combine them. [[p.warning]] means "paragraphs with the class warning". [[div p]] means "paragraphs inside a div".

When two rules clash, the more specific one wins: id beats class, and class beats a plain element.`,
      starter: '<style>\n  p { color: gray; }\n</style>\n<p>Normal note</p>\n<p class="alert">Important note</p>',
      task: 'Add a rule for the class <code>.alert</code> that makes its text <code>crimson</code> and bold (<code>font-weight: bold</code>).',
      solution: '<style>\n  p { color: gray; }\n  .alert { color: crimson; font-weight: bold; }\n</style>\n<p>Normal note</p>\n<p class="alert">Important note</p>',
      expect: { in: 'code', re: /\.alert\s*\{[^}]*(crimson[^}]*bold|bold[^}]*crimson)/i } },
    { slug: 'flexbox', title: 'Flexbox layout', desc: 'Line items up in a row or column, centre them and space them out with CSS Flexbox.',
      body: R`
Flexbox is the easiest way to line things up. Make the **parent** a flex container and its children become flex items.

~~~
.row {
  display: flex;
  gap: 12px;
  justify-content: center;   /* along the row */
  align-items: center;       /* up and down */
}
~~~

- [[justify-content]]: [[flex-start]], [[center]], [[space-between]], [[space-around]]
- [[align-items]]: [[stretch]], [[center]], [[flex-start]]
- [[flex-direction: column]] stacks items vertically
- [[flex-wrap: wrap]] lets items drop to the next line, great for mobile`,
      starter: '<style>\n  .row { gap: 12px; }\n  .box { background: teal; color: white; padding: 20px; }\n</style>\n<div class="row">\n  <div class="box">1</div>\n  <div class="box">2</div>\n  <div class="box">3</div>\n</div>',
      task: 'Add <code>display: flex;</code> to <code>.row</code> so the boxes sit side by side, and use <code>justify-content: space-between;</code>.',
      solution: '<style>\n  .row { display: flex; justify-content: space-between; gap: 12px; }\n  .box { background: teal; color: white; padding: 20px; }\n</style>\n<div class="row">\n  <div class="box">1</div>\n  <div class="box">2</div>\n  <div class="box">3</div>\n</div>',
      expect: { in: 'code', re: /(?=[\s\S]*display\s*:\s*flex)(?=[\s\S]*justify-content\s*:\s*space-between)/i } },
    { slug: 'grid', title: 'CSS Grid', desc: 'Build rows and columns of cards with CSS Grid, using grid-template-columns and fr units.',
      body: R`
Grid is made for layouts with rows **and** columns.

~~~
.cards {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
}
~~~

[[1fr]] means "one share of the free space". Three of them make three equal columns.

A responsive trick that needs no media queries:

~~~
grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
~~~

This puts as many 180px-or-wider columns as will fit, so phones get one column and desktops get four.`,
      starter: '<style>\n  .cards { gap: 10px; }\n  .cards div { background: #0e7a6e; color: white; padding: 24px; text-align: center; }\n</style>\n<div class="cards">\n  <div>A</div><div>B</div><div>C</div>\n  <div>D</div><div>E</div><div>F</div>\n</div>',
      task: 'Turn <code>.cards</code> into a grid with <strong>3 equal columns</strong> using <code>display: grid</code> and <code>grid-template-columns</code>.',
      solution: '<style>\n  .cards { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }\n  .cards div { background: #0e7a6e; color: white; padding: 24px; text-align: center; }\n</style>\n<div class="cards">\n  <div>A</div><div>B</div><div>C</div>\n  <div>D</div><div>E</div><div>F</div>\n</div>',
      expect: { in: 'code', re: /(?=[\s\S]*display\s*:\s*grid)(?=[\s\S]*grid-template-columns\s*:[^;]*(1fr[^;]*){3}|[\s\S]*repeat\(\s*3)/i } },
    { slug: 'hover-and-transitions', title: 'Hover effects and transitions', desc: 'Make buttons react to the mouse with :hover and animate the change smoothly with transition.',
      body: R`
The [[:hover]] pseudo-class applies styles while the mouse is over an element. Without a transition, the change is instant. Add [[transition]] to make it smooth.

~~~
.btn {
  background: teal;
  color: white;
  padding: 12px 20px;
  border: 0;
  border-radius: 8px;
  transition: background 0.3s, transform 0.3s;
}
.btn:hover {
  background: navy;
  transform: translateY(-3px);
}
~~~

Tip: phones have no hover, so never hide important information behind it.`,
      starter: '<style>\n  .btn { background: teal; color: white; padding: 12px 20px; border: 0; border-radius: 8px; }\n</style>\n<button class="btn">Hover me</button>',
      task: 'Add a <code>.btn:hover</code> rule that changes the background, and a <code>transition</code> on <code>.btn</code>.',
      solution: '<style>\n  .btn { background: teal; color: white; padding: 12px 20px; border: 0; border-radius: 8px; transition: background 0.3s; }\n  .btn:hover { background: navy; }\n</style>\n<button class="btn">Hover me</button>',
      expect: { in: 'code', re: /(?=[\s\S]*:hover\s*\{)(?=[\s\S]*transition\s*:)/i } },
    { slug: 'media-queries', title: 'Responsive design with media queries', desc: 'Change your layout on small screens with @media queries so the page works on phones.',
      body: R`
More than half of web visitors use a phone. A **media query** applies styles only when a condition is true, such as a narrow screen.

~~~
.cards { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }

@media (max-width: 600px) {
  .cards { grid-template-columns: 1fr; }
}
~~~

On a screen 600px wide or less, the three columns become one.

Always put this tag in the [[head]] of real pages, or phones will pretend to be a desktop:

~~~
<meta name="viewport" content="width=device-width, initial-scale=1">
~~~`,
      starter: '<style>\n  .cards { display: flex; gap: 10px; }\n  .cards div { flex: 1; background: steelblue; color: white; padding: 20px; }\n</style>\n<div class="cards"><div>1</div><div>2</div><div>3</div></div>',
      task: 'Add a media query for <code>max-width: 500px</code> that sets <code>flex-direction: column</code> on <code>.cards</code>.',
      solution: '<style>\n  .cards { display: flex; gap: 10px; }\n  .cards div { flex: 1; background: steelblue; color: white; padding: 20px; }\n  @media (max-width: 500px) {\n    .cards { flex-direction: column; }\n  }\n</style>\n<div class="cards"><div>1</div><div>2</div><div>3</div></div>',
      expect: { in: 'code', re: /@media[^{]*max-width\s*:\s*500px[^{]*\{[\s\S]*flex-direction\s*:\s*column/i } },
    { slug: 'css-variables', title: 'CSS variables', desc: 'Store colours and sizes once as custom properties and reuse them everywhere, so one change updates the whole page.',
      body: R`
A **CSS variable** (custom property) stores a value you can reuse. Define it on [[:root]] with two dashes, read it with [[var()]].

~~~
:root {
  --brand: #0e7a6e;
  --radius: 12px;
}
.btn {
  background: var(--brand);
  border-radius: var(--radius);
}
~~~

Change [[--brand]] once and every button changes. This is how big websites keep a consistent theme, including dark mode.`,
      starter: '<style>\n  :root { --brand: tomato; }\n  .a { background: tomato; color: white; padding: 12px; }\n  .b { background: tomato; color: white; padding: 12px; margin-top: 8px; }\n</style>\n<div class="a">One</div>\n<div class="b">Two</div>',
      task: 'Replace both <code>background: tomato</code> values with <code>var(--brand)</code>, then change <code>--brand</code> to <code>teal</code>.',
      solution: '<style>\n  :root { --brand: teal; }\n  .a { background: var(--brand); color: white; padding: 12px; }\n  .b { background: var(--brand); color: white; padding: 12px; margin-top: 8px; }\n</style>\n<div class="a">One</div>\n<div class="b">Two</div>',
      expect: { in: 'code', re: /(?=[\s\S]*background\s*:\s*var\(--brand\)[\s\S]*background\s*:\s*var\(--brand\))(?=[\s\S]*--brand\s*:\s*teal)/i } },
    { slug: 'backgrounds-and-gradients', title: 'Backgrounds, gradients and shadows', desc: 'Style backgrounds with colours and linear gradients, round corners and add soft shadows.',
      body: R`
Backgrounds can be a colour, an image or a **gradient**, a smooth blend between colours.

~~~
.hero {
  background: linear-gradient(135deg, #0b7a6d, #38bdf8);
  color: white;
  padding: 40px;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}
~~~

- [[135deg]] is the direction
- [[border-radius]] rounds corners
- [[box-shadow: x y blur colour]] adds depth. Keep shadows soft.`,
      starter: '<style>\n  .hero { background: teal; color: white; padding: 40px; }\n</style>\n<div class="hero"><h2>Welcome</h2></div>',
      task: 'Replace the solid colour with a <code>linear-gradient(...)</code> and add a <code>border-radius</code>.',
      solution: '<style>\n  .hero { background: linear-gradient(135deg, teal, skyblue); color: white; padding: 40px; border-radius: 16px; }\n</style>\n<div class="hero"><h2>Welcome</h2></div>',
      expect: { in: 'code', re: /(?=[\s\S]*linear-gradient\()(?=[\s\S]*border-radius)/i } }
  ]
};
