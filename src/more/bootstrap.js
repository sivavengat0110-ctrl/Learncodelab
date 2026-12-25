const R = String.raw;
const B = '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">\n';
module.exports = {
  id: 'bootstrap',
  course: { name: 'Bootstrap 5', badge: 'B5', color: '#EDE9FE', ink: '#4C1D95', mode: 'web', lang: 'html', tagline: 'Beautiful pages, ready-made', desc: 'Learn Bootstrap 5, the most popular CSS framework: buttons, the grid, cards and navigation, with a live editor.' },
  order: ['buttons-text','grid','cards'],
  lessons: [
    { slug: 'buttons-text', title: 'Buttons and colours', desc: 'Style buttons and text with Bootstrap classes instead of writing CSS.',
      body: R`
Bootstrap gives you **classes** that already contain good-looking CSS. Add them to your HTML.

~~~
<button class="btn btn-primary">Save</button>
<p class="text-success">All good</p>
~~~

[[btn]] makes a button, [[btn-primary]], [[btn-danger]], [[btn-outline-secondary]] set the colour.`,
      starter: B + '<div class="p-4">\n  <button>Save</button>\n</div>',
      task: 'Add the classes <code>btn btn-primary</code> to the button.',
      solution: B + '<div class="p-4">\n  <button class="btn btn-primary">Save</button>\n</div>',
      expect: { in: 'code', re: /class="[^"]*\bbtn\b[^"]*\bbtn-primary\b[^"]*"|class="[^"]*\bbtn-primary\b[^"]*\bbtn\b[^"]*"/ } },
    { slug: 'grid', title: 'The grid', desc: 'Lay out columns with the Bootstrap 12 column grid.',
      body: R`
A row has **12 columns**. Use [[col-6]] for half, [[col-4]] for a third. On small screens use [[col-md-4]] so columns stack on phones.

~~~
<div class="row">
  <div class="col-md-6">Left</div>
  <div class="col-md-6">Right</div>
</div>
~~~`,
      starter: B + '<div class="container">\n  <div class="row">\n    <div>One</div>\n    <div>Two</div>\n    <div>Three</div>\n  </div>\n</div>',
      task: 'Give each of the three boxes the class <code>col-md-4</code> so they sit side by side.',
      solution: B + '<div class="container">\n  <div class="row">\n    <div class="col-md-4">One</div>\n    <div class="col-md-4">Two</div>\n    <div class="col-md-4">Three</div>\n  </div>\n</div>',
      expect: { in: 'code', re: /(col-md-4[\s\S]*){3}/ } },
    { slug: 'cards', title: 'Cards', desc: 'Build a card component with Bootstrap card classes.',
      body: R`
~~~
<div class="card">
  <div class="card-body">
    <h5 class="card-title">Title</h5>
    <p class="card-text">Some text.</p>
  </div>
</div>
~~~`,
      starter: B + '<div class="p-4" style="max-width:320px">\n  <div class="card">\n    <h5>Python</h5>\n    <p>Learn Python step by step.</p>\n  </div>\n</div>',
      task: 'Wrap the content in <code>card-body</code> and give the heading <code>card-title</code> and the paragraph <code>card-text</code>.',
      solution: B + '<div class="p-4" style="max-width:320px">\n  <div class="card">\n    <div class="card-body">\n      <h5 class="card-title">Python</h5>\n      <p class="card-text">Learn Python step by step.</p>\n    </div>\n  </div>\n</div>',
      expect: { in: 'code', re: /card-body[\s\S]*card-title[\s\S]*card-text/ } }
  ]
};
