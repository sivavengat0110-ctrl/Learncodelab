const R = String.raw;
module.exports = {
  id: 'csharp',
  course: { name: 'C#', badge: 'C#', color: '#EDE9FE', ink: '#4C1D95', mode: 'remote', runtime: 'csharp', file: 'Main.cs', lang: 'csharp', tagline: 'Apps, games and web with .NET', desc: 'Learn C#, used for Windows apps, web services and Unity games: Console.WriteLine, variables, loops, methods and classes.' },
  order: ['hello-csharp','variables','loops','methods','classes'],
  lessons: [
    { slug: 'hello-csharp', title: 'Hello, C#', desc: 'Write your first C# program with Console.WriteLine.',
      body: R`
~~~
using System;

class Program {
    static void Main() {
        Console.WriteLine("Hello");
    }
}
~~~

[[using System;]] brings in common tools. [[Main]] is where the program starts. [[Console.WriteLine]] prints a line.`,
      starter: R`using System;

class Program {
    static void Main() {
        Console.WriteLine("Hello");
    }
}`,
      task: 'Print <strong>Hello, LearnCodeLab!</strong> instead.',
      solution: R`using System;

class Program {
    static void Main() {
        Console.WriteLine("Hello, LearnCodeLab!");
    }
}`,
      expect: { in: 'code', re: /Console\.WriteLine\(\s*"Hello, LearnCodeLab!"\s*\)/ } },
    { slug: 'variables', title: 'Variables and types', desc: 'Declare typed variables in C# and use string interpolation.',
      body: R`
~~~
int age = 25;
double price = 9.5;
string name = "Asha";
Console.WriteLine($"{name} is {age}");
~~~

A string starting with [[$]] can hold values inside curly brackets. [[var]] lets C# work out the type for you.`,
      starter: R`using System;

class Program {
    static void Main() {
        string name = "Asha";
        int age = 25;
        Console.WriteLine(name);
    }
}`,
      task: 'Print <strong>Asha is 25</strong> using <code>$"{name} is {age}"</code>.',
      solution: R`using System;

class Program {
    static void Main() {
        string name = "Asha";
        int age = 25;
        Console.WriteLine($"{name} is {age}");
    }
}`,
      expect: { in: 'code', re: /\$"\{name\} is \{age\}"/ } },
    { slug: 'loops', title: 'Loops', desc: 'Repeat work in C# with for and foreach loops.',
      body: R`
~~~
for (int i = 1; i <= 3; i++) {
    Console.WriteLine(i);
}

foreach (var x in new[] {10, 20}) {
    Console.WriteLine(x);
}
~~~`,
      starter: R`using System;

class Program {
    static void Main() {
        for (int i = 1; i <= 3; i++) {
            Console.WriteLine(i);
        }
    }
}`,
      task: 'Make the loop print <strong>1 to 5</strong>.',
      solution: R`using System;

class Program {
    static void Main() {
        for (int i = 1; i <= 5; i++) {
            Console.WriteLine(i);
        }
    }
}`,
      expect: { in: 'code', re: /i\s*<=\s*5/ } },
    { slug: 'methods', title: 'Methods', desc: 'Write reusable methods in C# with parameters and return types.',
      body: R`
~~~
static int Add(int a, int b) {
    return a + b;
}
~~~

The return type comes before the name. [[void]] means nothing is returned.`,
      starter: R`using System;

class Program {
    static int Square(int n) {
        return n;
    }

    static void Main() {
        Console.WriteLine(Square(6));
    }
}`,
      task: 'Fix <code>Square</code> to return <code>n * n</code>. It should print <strong>36</strong>.',
      solution: R`using System;

class Program {
    static int Square(int n) {
        return n * n;
    }

    static void Main() {
        Console.WriteLine(Square(6));
    }
}`,
      expect: { in: 'code', re: /return\s+n\s*\*\s*n/ } },
    { slug: 'classes', title: 'Classes and objects', desc: 'Create classes with properties and methods in C#.',
      body: R`
~~~
class Dog {
    public string Name { get; set; }
    public void Speak() {
        Console.WriteLine(Name + " says woof");
    }
}
~~~

[[{ get; set; }]] makes a **property**. Create an object with [[new Dog()]].`,
      starter: R`using System;

class Dog {
    public string Name { get; set; }
}

class Program {
    static void Main() {
        var d = new Dog { Name = "Tommy" };
        Console.WriteLine(d.Name);
    }
}`,
      task: 'Add a method <code>public void Speak()</code> that prints <strong>Tommy says woof</strong>, and call <code>d.Speak()</code>.',
      solution: R`using System;

class Dog {
    public string Name { get; set; }
    public void Speak() {
        Console.WriteLine(Name + " says woof");
    }
}

class Program {
    static void Main() {
        var d = new Dog { Name = "Tommy" };
        d.Speak();
    }
}`,
      expect: { in: 'code', re: /void\s+Speak\s*\(\s*\)[\s\S]*d\.Speak\s*\(\s*\)/ } }
  ]
};
