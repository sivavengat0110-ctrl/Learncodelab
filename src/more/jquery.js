const R = String.raw;
const J = '<script src="https://cdn.jsdelivr.net/npm/jquery@3.7.1/dist/jquery.min.js"></script>\n';
module.exports = {
  id: 'jquery',
  course: { name: 'jQuery', badge: 'jQ', color: '#DBEAFE', ink: '#1E3A8A', mode: 'web', lang: 'html', tagline: 'Do more with less JavaScript', desc: 'Learn jQuery, the classic library that makes selecting elements, handling clicks and animating pages short and easy.' },
  order: ['select-and-text','click-events','hide-show'],
  lessons: [
    { slug: 'select-and-text', title: 'Select and change', desc: 'Select elements with jQuery and change their text.',
      body: R`
jQuery uses the [[$]] function to select elements with CSS selectors.

~~~
$("#title").text("New text");
~~~

[[.text()]] changes the text, [[.html()]] changes the HTML, [[.css()]] changes styles.`,
      starter: J + '<h1 id="title">Old title</h1>\n\n<script>\n  $("#title");\n</script>',
      task: 'Change the heading text to <strong>Hello jQuery</strong> using <code>.text()</code>.',
      solution: J + '<h1 id="title">Old title</h1>\n\n<script>\n  $("#title").text("Hello jQuery");\n</script>',
      expect: { in: 'code', re: /\$\(\s*["']#title["']\s*\)\.text\(\s*["']Hello jQuery["']\s*\)/ } },
    { slug: 'click-events', title: 'Click events', desc: 'Run code when a user clicks, using jQuery click handlers.',
      body: R`
~~~
$("#btn").click(function () {
  $("#msg").text("Clicked!");
});
~~~

The function runs every time the button is clicked.`,
      starter: J + '<button id="btn">Click me</button>\n<p id="msg"></p>\n\n<script>\n\n</script>',
      task: 'When <code>#btn</code> is clicked, set the text of <code>#msg</code> to <strong>Clicked!</strong>.',
      solution: J + '<button id="btn">Click me</button>\n<p id="msg"></p>\n\n<script>\n  $("#btn").click(function () {\n    $("#msg").text("Clicked!");\n  });\n</script>',
      expect: { in: 'code', re: /\$\(\s*["']#btn["']\s*\)\.click\([\s\S]*\$\(\s*["']#msg["']\s*\)\.text\(/ } },
    { slug: 'hide-show', title: 'Hide, show and animate', desc: 'Hide, show and fade elements with jQuery effects.',
      body: R`
~~~
$("#box").hide();
$("#box").fadeIn(500);
$("#box").toggle();
~~~

Effects take an optional time in milliseconds.`,
      starter: J + '<button id="t">Toggle</button>\n<div id="box" style="padding:20px;background:#99f6e4">I can hide</div>\n\n<script>\n  $("#t").click(function () {\n  });\n</script>',
      task: 'Inside the click function call <code>$("#box").toggle();</code>.',
      solution: J + '<button id="t">Toggle</button>\n<div id="box" style="padding:20px;background:#99f6e4">I can hide</div>\n\n<script>\n  $("#t").click(function () {\n    $("#box").toggle();\n  });\n</script>',
      expect: { in: 'code', re: /\$\(\s*["']#box["']\s*\)\.toggle\(/ } }
  ]
};
