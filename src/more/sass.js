module.exports = {
 "id": "sass",
 "course": {
  "name": "Sass",
  "badge": "Sass",
  "color": "#FCE7F3",
  "ink": "#831843",
  "mode": "scss",
  "runtime": "none",
  "file": "styles.scss",
  "lang": "scss",
  "tagline": "CSS with superpowers",
  "desc": "Learn Sass (SCSS), which adds variables, nesting and mixins to CSS and compiles to normal CSS. Practice-and-check lessons."
 },
 "order": [
  "variables",
  "nesting",
  "mixins"
 ],
 "lessons": [
  {
   "slug": "variables",
   "title": "Variables",
   "desc": "Store colours and sizes once with Sass variables.",
   "body": "Sass variables start with [[$]]. Change the value in one place and the whole site updates.\n\n~~~\n$brand: #0e7a6e;\n\nbutton {\n  background: $brand;\n}\n~~~",
   "starter": "$brand: #0e7a6e;\n\nbutton {\n  background: #0e7a6e;\n}\n",
   "task": "Use the variable: set <code>background: $brand;</code>.",
   "solution": "$brand: #0e7a6e;\n\nbutton {\n  background: $brand;\n}\n",
   "expect": { in: "code", re: /background:\s*\$brand\s*;/ }
  },
  {
   "slug": "nesting",
   "title": "Nesting",
   "desc": "Write child rules inside their parent.",
   "body": "Instead of repeating the parent selector, **nest**. [[&]] means the parent itself.\n\n~~~\nnav {\n  a {\n    color: teal;\n    &:hover { color: navy; }\n  }\n}\n~~~",
   "starter": "nav {\n  display: flex;\n}\n\nnav a {\n  color: teal;\n}\n",
   "task": "Nest the link rule inside <code>nav { ... }</code> as <code>a { color: teal; }</code>.",
   "solution": "nav {\n  display: flex;\n\n  a {\n    color: teal;\n  }\n}\n",
   "expect": { in: "code", re: /nav\s*\{[^{}]*\n\s+a\s*\{\s*color:\s*teal/ }
  },
  {
   "slug": "mixins",
   "title": "Mixins",
   "desc": "Reuse a block of styles with @mixin and @include.",
   "body": "A **mixin** is a reusable group of styles. Define it with [[@mixin]] and use it with [[@include]].\n\n~~~\n@mixin center {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n}\n\n.box { @include center; }\n~~~",
   "starter": "@mixin center {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n}\n\n.box {\n}\n",
   "task": "Use the mixin inside <code>.box</code> with <code>@include center;</code>.",
   "solution": "@mixin center {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n}\n\n.box {\n  @include center;\n}\n",
   "expect": { in: "code", re: /@include\s+center\s*;/ }
  }
 ]
};
