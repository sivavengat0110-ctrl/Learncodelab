const R = String.raw;
const HEAD = '<div id="root"></div>\n<script src="https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.development.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.development.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/@babel/standalone@7.25.6/babel.min.js"></script>\n<script type="text/babel">\n';
const T = (code) => HEAD + code + '\n</script>';
module.exports = {
  id: 'react',
  course: { name: 'React', badge: 'Re', color: '#CFFAFE', ink: '#155E75', mode: 'web', lang: 'html', tagline: 'Build user interfaces from components', desc: 'Learn React, the most popular library for building web apps: components, JSX, props and state. Every lesson runs live.' },
  order: ['components-jsx','props','state','lists'],
  lessons: [
    { slug: 'components-jsx', title: 'Components and JSX', desc: 'Build your first React component and learn how JSX mixes HTML-like markup into JavaScript.',
      body: R`
React builds a page from small reusable pieces called **components**. A component is a function that returns what to show, written in **JSX**, which looks like HTML.

~~~
function Hello() {
  return <h1>Hello, React</h1>;
}
~~~

Component names start with a capital letter, and you use them like tags: [[<Hello />]]. The starter already loads React for you.`,
      starter: T('function Hello() {\n  return <h1>Hello, React</h1>;\n}\n\nReactDOM.createRoot(document.getElementById("root")).render(<Hello />);'),
      task: 'Change the heading text to <strong>Hello, LearnCodeLab</strong>.',
      solution: T('function Hello() {\n  return <h1>Hello, LearnCodeLab</h1>;\n}\n\nReactDOM.createRoot(document.getElementById("root")).render(<Hello />);'),
      expect: { in: 'code', re: /<h1>Hello, LearnCodeLab<\/h1>/ } },
    { slug: 'props', title: 'Props', desc: 'Pass data into React components with props to make them reusable.',
      body: R`
**Props** are the inputs of a component, like function arguments.

~~~
function Card(props) {
  return <p>Hi {props.name}</p>;
}
<Card name="Asha" />
~~~

Curly brackets [[{ }]] put any JavaScript value into JSX.`,
      starter: T('function Card(props) {\n  return <p>Hi {props.name}</p>;\n}\n\nReactDOM.createRoot(document.getElementById("root")).render(\n  <div>\n    <Card name="Asha" />\n  </div>\n);'),
      task: 'Show a second card: add <code>&lt;Card name="Ravi" /&gt;</code> below the first.',
      solution: T('function Card(props) {\n  return <p>Hi {props.name}</p>;\n}\n\nReactDOM.createRoot(document.getElementById("root")).render(\n  <div>\n    <Card name="Asha" />\n    <Card name="Ravi" />\n  </div>\n);'),
      expect: { in: 'code', re: /<Card\s+name="Ravi"\s*\/>/ } },
    { slug: 'state', title: 'State', desc: 'Make a component remember and change values with the useState hook.',
      body: R`
**State** is data a component remembers. When state changes, React redraws the component.

~~~
const [count, setCount] = React.useState(0);
~~~

[[count]] is the value, [[setCount]] changes it. Never change [[count]] directly.`,
      starter: T('function Counter() {\n  const [count, setCount] = React.useState(0);\n  return (\n    <div>\n      <p>Clicks: {count}</p>\n      <button>Click me</button>\n    </div>\n  );\n}\n\nReactDOM.createRoot(document.getElementById("root")).render(<Counter />);'),
      task: 'Make the button work: add <code>onClick={() =&gt; setCount(count + 1)}</code>.',
      solution: T('function Counter() {\n  const [count, setCount] = React.useState(0);\n  return (\n    <div>\n      <p>Clicks: {count}</p>\n      <button onClick={() => setCount(count + 1)}>Click me</button>\n    </div>\n  );\n}\n\nReactDOM.createRoot(document.getElementById("root")).render(<Counter />);'),
      expect: { in: 'code', re: /onClick=\{\s*\(\s*\)\s*=>\s*setCount\(\s*count\s*\+\s*1\s*\)\s*\}/ } },
    { slug: 'lists', title: 'Lists and keys', desc: 'Render a list in React with map and give each item a unique key.',
      body: R`
Turn an array into elements with [[map]]. Each item needs a unique [[key]] so React can track it.

~~~
const items = ["apple", "mango"];
<ul>
  {items.map((x) => <li key={x}>{x}</li>)}
</ul>
~~~`,
      starter: T('function Fruits() {\n  const items = ["apple", "mango", "banana"];\n  return <ul></ul>;\n}\n\nReactDOM.createRoot(document.getElementById("root")).render(<Fruits />);'),
      task: 'Inside the <code>&lt;ul&gt;</code> use <code>items.map</code> to show an <code>&lt;li key=...&gt;</code> for each fruit.',
      solution: T('function Fruits() {\n  const items = ["apple", "mango", "banana"];\n  return <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>;\n}\n\nReactDOM.createRoot(document.getElementById("root")).render(<Fruits />);'),
      expect: { in: 'code', re: /items\.map\([\s\S]*<li\s+key=/ } }
  ]
};
