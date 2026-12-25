module.exports = {
 "id": "angular",
 "course": {
  "name": "Angular",
  "badge": "Ng",
  "color": "#FEE2E2",
  "ink": "#7F1D1D",
  "mode": "remote",
  "runtime": "none",
  "file": "app.component.ts",
  "lang": "typescript",
  "tagline": "Large web apps with TypeScript",
  "desc": "Learn Angular, Google's framework for big web apps: components, data binding and lists. Practice-and-check lessons."
 },
 "order": [
  "component",
  "data-binding",
  "lists"
 ],
 "lessons": [
  {
   "slug": "component",
   "title": "Components",
   "desc": "Build an Angular component with a template.",
   "body": "An Angular app is built from **components**. Each has a TypeScript class and an HTML template.\n\n~~~\nimport { Component } from '@angular/core';\n\n@Component({\n  selector: 'app-hello',\n  standalone: true,\n  template: '<h1>Hello</h1>'\n})\nexport class HelloComponent {}\n~~~\n\nUse it in HTML as [[<app-hello></app-hello>]].",
   "starter": "import { Component } from '@angular/core';\n\n@Component({\n  selector: 'app-hello',\n  standalone: true,\n  template: '<h1>Hello</h1>'\n})\nexport class HelloComponent {}\n",
   "task": "Change the template to <code>&lt;h1&gt;Hello, LearnCodeLab!&lt;/h1&gt;</code>.",
   "solution": "import { Component } from '@angular/core';\n\n@Component({\n  selector: 'app-hello',\n  standalone: true,\n  template: '<h1>Hello, LearnCodeLab!</h1>'\n})\nexport class HelloComponent {}\n",
   "expect": { in: "code", re: /<h1>Hello, LearnCodeLab!<\/h1>/ }
  },
  {
   "slug": "data-binding",
   "title": "Data binding",
   "desc": "Show class values in the template with interpolation.",
   "body": "Put a value from the class into the page with double curly brackets. This is **interpolation**.\n\n~~~\nexport class HelloComponent {\n  name = 'Asha';\n}\n// template: <p>Hi {{ name }}</p>\n~~~\n\nWhen the value changes, the page updates by itself.",
   "starter": "import { Component } from '@angular/core';\n\n@Component({\n  selector: 'app-hello',\n  standalone: true,\n  template: '<p>Hi</p>'\n})\nexport class HelloComponent {\n  name = 'Asha';\n}\n",
   "task": "Show the name in the template: <code>&lt;p&gt;Hi {{ name }}&lt;/p&gt;</code>.",
   "solution": "import { Component } from '@angular/core';\n\n@Component({\n  selector: 'app-hello',\n  standalone: true,\n  template: '<p>Hi {{ name }}</p>'\n})\nexport class HelloComponent {\n  name = 'Asha';\n}\n",
   "expect": { in: "code", re: /\{\{\s*name\s*\}\}/ }
  },
  {
   "slug": "lists",
   "title": "Lists with @for",
   "desc": "Repeat elements with the @for block.",
   "body": "Modern Angular loops with the **@for** block. [[track]] helps Angular update the list quickly.\n\n~~~\n@for (f of fruits; track f) {\n  <li>{{ f }}</li>\n}\n~~~",
   "starter": "import { Component } from '@angular/core';\n\n@Component({\n  selector: 'app-fruits',\n  standalone: true,\n  template: '<ul></ul>'\n})\nexport class FruitsComponent {\n  fruits = ['apple', 'mango'];\n}\n",
   "task": "Inside the <code>&lt;ul&gt;</code> loop: <code>@for (f of fruits; track f) { &lt;li&gt;{{ f }}&lt;/li&gt; }</code>.",
   "solution": "import { Component } from '@angular/core';\n\n@Component({\n  selector: 'app-fruits',\n  standalone: true,\n  template: `<ul>@for (f of fruits; track f) { <li>{{ f }}</li> }</ul>`\n})\nexport class FruitsComponent {\n  fruits = ['apple', 'mango'];\n}\n",
   "expect": { in: "code", re: /@for\s*\(\s*f\s+of\s+fruits\s*;\s*track\s+f\s*\)/ }
  }
 ]
};
