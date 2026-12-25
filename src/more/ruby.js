const R = String.raw;
module.exports = {
  id: 'ruby',
  course: { name: 'Ruby', badge: 'Rb', color: '#FFE4E6', ink: '#9F1239', mode: 'ruby', runtime: 'ruby', file: 'main.rb', lang: 'ruby', tagline: 'A friendly language that reads like English', desc: 'Learn Ruby, loved for its simple, readable style: puts, variables, arrays, blocks and methods.' },
  order: ['hello-ruby','variables-strings','arrays-blocks','methods'],
  lessons: [
    { slug: 'hello-ruby', title: 'Hello, Ruby', desc: 'Print your first line in Ruby with puts.',
      body: R`
Ruby is made to be pleasant to read. No semicolons, no curly brackets for simple code.

~~~
puts "Hello"
~~~

[[puts]] prints a value and moves to a new line.`,
      starter: R`puts "Hello"`,
      task: 'Print <strong>Hello, LearnCodeLab!</strong> instead.',
      solution: R`puts "Hello, LearnCodeLab!"`,
      expect: { in: 'code', re: /puts\s+"Hello, LearnCodeLab!"/ } },
    { slug: 'variables-strings', title: 'Variables and strings', desc: 'Create variables and put values inside text with string interpolation.',
      body: R`
No type needed. Put values inside text with [[#{ }]] in double quotes.

~~~
name = "Asha"
puts "Hi #{name}"
~~~`,
      starter: R`name = "Asha"
age = 21
puts "Hi"`,
      task: 'Print <strong>Asha is 21</strong> using <code>"#{name} is #{age}"</code>.',
      solution: R`name = "Asha"
age = 21
puts "#{name} is #{age}"`,
      expect: { in: 'code', re: /puts\s+"#\{name\} is #\{age\}"/ } },
    { slug: 'arrays-blocks', title: 'Arrays and blocks', desc: 'Loop over an array with each and a block.',
      body: R`
~~~
fruits = ["apple", "mango"]
fruits.each do |f|
  puts f
end
~~~

The part between [[do ... end]] is a **block**. It runs once for each item.`,
      starter: R`fruits = ["apple", "mango", "banana"]
`,
      task: 'Print every fruit using <code>fruits.each do |f| ... end</code>.',
      solution: R`fruits = ["apple", "mango", "banana"]
fruits.each do |f|
  puts f
end`,
      expect: { in: 'code', re: /fruits\.each\s+do\s*\|f\|[\s\S]*puts\s+f[\s\S]*end/ } },
    { slug: 'methods', title: 'Methods', desc: 'Define reusable methods in Ruby; the last value is returned automatically.',
      body: R`
~~~
def add(a, b)
  a + b
end
puts add(2, 3)
~~~

Ruby returns the last value without the word return.`,
      starter: R`def square(n)
  n
end
puts square(6)`,
      task: 'Fix <code>square</code> so it returns <code>n * n</code>. It should print <strong>36</strong>.',
      solution: R`def square(n)
  n * n
end
puts square(6)`,
      expect: { in: 'code', re: /n\s*\*\s*n/ } }
  ]
};
