const R = String.raw;
module.exports = {
  id: 'typescript',
  course: { name: 'TypeScript', badge: 'TS', color: '#DBEAFE', ink: '#1E3A8A', mode: 'ts', lang: 'typescript', tagline: 'JavaScript with safety nets', desc: 'TypeScript adds types to JavaScript so many bugs are caught before your code runs. Learn types, interfaces, unions and generics with a live editor.' },
  order: ['types-basics','function-types','interfaces','unions','arrays-generics','classes'],
  lessons: [
    { slug: 'types-basics', title: 'Types: string, number, boolean', desc: 'Start with TypeScript by adding type annotations to variables and see how the compiler protects you from mistakes.',
      body: R`
TypeScript is JavaScript plus **types**. A type says what kind of value a variable can hold.

~~~
let city: string = "Madurai";
let people: number = 1.5;
let open: boolean = true;
console.log(city, people, open);
~~~

If you try [[city = 5]], the editor underlines it in red **before** you run anything. In plain JavaScript that mistake would only show up later, maybe in front of a user.

Browsers cannot run TypeScript directly. A tool turns it into JavaScript first. This page does that for you when you press Run.`,
      starter: 'let city: string = "Madurai";\nlet people: number = 1.5;\nconsole.log(city, people);',
      task: 'Add <code>let open: boolean = true;</code> and print all three values in one <code>console.log</code>.',
      solution: 'let city: string = "Madurai";\nlet people: number = 1.5;\nlet open: boolean = true;\nconsole.log(city, people, open);',
      expect: { in: 'out', re: /Madurai 1\.5 true/ } },
    { slug: 'function-types', title: 'Typing functions', desc: 'Give function parameters and return values types so wrong calls are caught immediately.',
      body: R`
Add types after each parameter and after the brackets for the return value.

~~~
function add(a: number, b: number): number {
  return a + b;
}
console.log(add(2, 3));
~~~

Now [[add("2", 3)]] is an error in the editor. The function promises numbers in and a number out, and TypeScript enforces the promise.

Use [[void]] for functions that return nothing, and [[?]] for optional parameters: [[(name?: string)]].`,
      starter: 'function add(a: number, b: number): number {\n  return a + b;\n}\nconsole.log(add(2, 3));',
      task: 'Write a typed function <code>mul(a: number, b: number): number</code> and print <code>mul(4, 5)</code>.',
      solution: 'function add(a: number, b: number): number {\n  return a + b;\n}\nfunction mul(a: number, b: number): number {\n  return a * b;\n}\nconsole.log(mul(4, 5));',
      expect: { in: 'out', re: /\b20\b/ } },
    { slug: 'interfaces', title: 'Interfaces and object types', desc: 'Describe the shape of an object with an interface, including optional properties.',
      body: R`
An **interface** describes what an object must look like.

~~~
interface User {
  name: string;
  age: number;
  city?: string;   // optional
}

const u: User = { name: "Asha", age: 20 };
console.log(u.name);
~~~

If you forget [[age]], or spell [[nmae]], the editor tells you at once. Interfaces cost nothing at run time: they disappear after compiling and exist only to help you.`,
      starter: 'interface User {\n  name: string;\n  age: number;\n  city?: string;\n}\n\nconst u: User = { name: "Asha", age: 20 };\nconsole.log(u.name);',
      task: 'Give the user a <code>city</code> of <strong>"Chennai"</strong> and print <code>u.city</code>.',
      solution: 'interface User {\n  name: string;\n  age: number;\n  city?: string;\n}\n\nconst u: User = { name: "Asha", age: 20, city: "Chennai" };\nconsole.log(u.city);',
      expect: { in: 'out', re: /^\s*Chennai\s*$/ } },
    { slug: 'unions', title: 'Union types and narrowing', desc: 'Allow more than one type with a union and use typeof checks to handle each case safely.',
      body: R`
Sometimes a value can be one of several types. A **union** uses [[|]].

~~~
function show(id: string | number) {
  if (typeof id === "string") {
    console.log("text " + id);
  } else {
    console.log("number " + id);
  }
}
~~~

Inside the [[if]], TypeScript knows [[id]] is a string. Outside, it knows it must be a number. This is called **narrowing**.

You can also limit to exact values: [[type Size = "S" | "M" | "L"]].`,
      starter: 'function show(id: string | number) {\n  if (typeof id === "string") {\n    console.log("text " + id);\n  } else {\n    console.log("number " + id);\n  }\n}\nshow("A1");',
      task: 'Call <code>show(42)</code> as well, so both lines print.',
      solution: 'function show(id: string | number) {\n  if (typeof id === "string") {\n    console.log("text " + id);\n  } else {\n    console.log("number " + id);\n  }\n}\nshow("A1");\nshow(42);',
      expect: { in: 'out', re: /text A1\s+number 42/ } },
    { slug: 'arrays-generics', title: 'Typed arrays and generics', desc: 'Type arrays like number[] and write generic functions that work with any type.',
      body: R`
Arrays get a type too: [[number[]]] or [[string[]]].

~~~
const nums: number[] = [1, 2, 3];
~~~

A **generic** function works for any type and still keeps safety. [[T]] is a placeholder for "some type".

~~~
function first<T>(items: T[]): T {
  return items[0];
}
console.log(first([1, 2, 3]));      // number
console.log(first(["x", "y"]));     // string
~~~`,
      starter: 'function first<T>(items: T[]): T {\n  return items[0];\n}\nconsole.log(first([1, 2, 3]));',
      task: 'Print <code>first(["x", "y"])</code> on a second line.',
      solution: 'function first<T>(items: T[]): T {\n  return items[0];\n}\nconsole.log(first([1, 2, 3]));\nconsole.log(first(["x", "y"]));',
      expect: { in: 'out', re: /1\s+x/ } },
    { slug: 'classes', title: 'Classes in TypeScript', desc: 'Create classes with typed properties and constructor shortcuts.',
      body: R`
TypeScript classes add types and a handy shortcut: put [[public]] before a constructor parameter and it becomes a property.

~~~
class Dog {
  constructor(public name: string) {}
  speak(): string {
    return this.name + " says woof";
  }
}
const d = new Dog("Tommy");
console.log(d.speak());
~~~

Other modifiers: [[private]] (only inside the class) and [[readonly]] (cannot change after creation).`,
      starter: 'class Dog {\n  constructor(public name: string) {}\n  speak(): string {\n    return this.name + " says woof";\n  }\n}',
      task: 'Create a dog named <strong>Tommy</strong> with <code>new Dog("Tommy")</code> and print <code>speak()</code>.',
      solution: 'class Dog {\n  constructor(public name: string) {}\n  speak(): string {\n    return this.name + " says woof";\n  }\n}\nconst d = new Dog("Tommy");\nconsole.log(d.speak());',
      expect: { in: 'out', re: /Tommy says woof/ } }
  ]
};
