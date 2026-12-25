const R = String.raw;
module.exports = {
  id: 'rust',
  course: { name: 'Rust', badge: 'Rs', color: '#FFE4E6', ink: '#881337', mode: 'remote', runtime: 'rust', file: 'main.rs', lang: 'rust', tagline: 'Fast and safe', desc: 'Learn Rust, a modern language that is fast like C and safe from whole classes of bugs: variables, ownership, enums and match.' },
  order: ['hello-rust','mutability','borrowing','enums-match'],
  lessons: [
    { slug: 'hello-rust', title: 'Hello, Rust', desc: 'Write your first Rust program with fn main and println!.',
      body: R`
~~~
fn main() {
    println!("Hello");
}
~~~

[[fn]] declares a function. [[println!]] ends with an exclamation mark because it is a **macro**, not a normal function. Rust is compiled, and its compiler gives famously helpful error messages.`,
      starter: R`fn main() {
    println!("Hello");
}`,
      task: 'Print <strong>Hello, LearnCodeLab!</strong> instead.',
      solution: R`fn main() {
    println!("Hello, LearnCodeLab!");
}`,
      expect: { in: 'code', re: /println!\(\s*"Hello, LearnCodeLab!"\s*\)/ }, out: /Hello, LearnCodeLab!/ },
    { slug: 'mutability', title: 'Variables are immutable by default', desc: 'Learn why Rust variables cannot change unless you say mut, and how that prevents bugs.',
      body: R`
In Rust a variable **cannot change** after it is set, unless you add [[mut]].

~~~
let x = 1;        // fixed
let mut y = 1;    // can change
y += 1;
println!("{}", y);
~~~

[[{}]] inside the text is a placeholder for a value. Making change an explicit choice helps readers (and the compiler) trust your code.`,
      starter: R`fn main() {
    let count = 1;
    println!("{}", count);
}`,
      task: 'Make <code>count</code> mutable (<code>let mut count</code>), add <code>count += 1;</code> and print. It should print <strong>2</strong>.',
      solution: R`fn main() {
    let mut count = 1;
    count += 1;
    println!("{}", count);
}`,
      expect: { in: 'code', re: /let\s+mut\s+count[\s\S]*count\s*\+=\s*1/ }, out: /^2$/m },
    { slug: 'borrowing', title: 'Ownership and borrowing', desc: 'Understand the idea that makes Rust special: each value has one owner, and you can borrow it with a reference.',
      body: R`
Rust has no garbage collector. Instead, every value has **one owner**, and when the owner goes out of scope the value is freed.

Passing a value to a function **moves** ownership. To let a function look without taking, **borrow** with [[&]]:

~~~
fn length(s: &String) -> usize {
    s.len()
}

let s = String::from("hello");
let n = length(&s);
println!("{} {}", s, n);   // s is still usable
~~~

The compiler checks all of this before the program runs, so these bugs cannot happen.`,
      starter: R`fn length(s: &String) -> usize {
    0
}

fn main() {
    let s = String::from("hello");
    let n = length(&s);
    println!("{} {}", s, n);
}`,
      task: 'Make <code>length</code> return <code>s.len()</code>. It should print <strong>hello 5</strong>.',
      solution: R`fn length(s: &String) -> usize {
    s.len()
}

fn main() {
    let s = String::from("hello");
    let n = length(&s);
    println!("{} {}", s, n);
}`,
      expect: { in: 'code', re: /s\.len\(\)/ }, out: /hello 5/ },
    { slug: 'enums-match', title: 'Enums and match', desc: 'Model choices with enums and handle every case with match.',
      body: R`
An **enum** lists the possible values of a type. [[match]] handles each one, and the compiler forces you to cover **all** of them.

~~~
enum Light { Red, Green }

fn action(l: Light) -> &'static str {
    match l {
        Light::Red => "stop",
        Light::Green => "go",
    }
}
~~~`,
      starter: R`enum Light {
    Red,
    Green,
}

fn action(l: Light) -> &'static str {
    match l {
        Light::Red => "stop",
        Light::Green => "wait",
    }
}

fn main() {
    println!("{}", action(Light::Green));
}`,
      task: 'A green light means go. Change the <code>Green</code> arm to return <strong>"go"</strong>.',
      solution: R`enum Light {
    Red,
    Green,
}

fn action(l: Light) -> &'static str {
    match l {
        Light::Red => "stop",
        Light::Green => "go",
    }
}

fn main() {
    println!("{}", action(Light::Green));
}`,
      expect: { in: 'code', re: /Green\s*=>\s*"go"/ }, out: /^go$/m }
  ]
};
