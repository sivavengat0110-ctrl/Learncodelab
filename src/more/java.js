const R = String.raw;
module.exports = {
  id: 'java',
  course: { name: 'Java', badge: 'Java', color: '#FFEDD5', ink: '#7C2D12', mode: 'remote', runtime: 'java', file: 'Main.java', lang: 'java', tagline: 'The language of big company systems', desc: 'Learn Java from your first program: variables, loops, methods and classes. Java powers banks, Android apps and large company systems.' },
  order: ['hello-java','variables-types','loops','methods','classes'],
  lessons: [
    { slug: 'hello-java', title: 'Hello, Java', desc: 'Write and understand your first Java program, the class, the main method and System.out.println.',
      body: R`
Java programs live inside a **class**. Execution starts at the **main method**. Printing is done with [[System.out.println]].

~~~
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello");
    }
}
~~~

- [[public class Main]]: the container for your code
- [[public static void main(String[] args)]]: the starting point. You can memorise it for now.
- Every statement ends with a semicolon [[;]]
- Java is **compiled**: the code is checked and turned into a program before it runs, so a typo is reported as a compile error.

Running Java needs a server, because browsers cannot run it directly. If no runner is connected, your code is still checked when you press Run.`,
      starter: R`public class Main {
    public static void main(String[] args) {
        System.out.println("Hello");
    }
}`,
      task: 'Change the message so the program prints <strong>Hello, LearnCodeLab!</strong>',
      solution: R`public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, LearnCodeLab!");
    }
}`,
      expect: { in: 'code', re: /System\.out\.println\(\s*"Hello, LearnCodeLab!"\s*\)/ }, out: /Hello, LearnCodeLab!/ },
    { slug: 'variables-types', title: 'Variables and types', desc: 'Declare typed variables in Java: int, double, boolean and String, and do arithmetic with them.',
      body: R`
Java is **statically typed**: you say the type when you create a variable, and it cannot change.

~~~
int age = 25;
double price = 99.5;
boolean open = true;
String name = "Asha";
~~~

[[int]] is a whole number, [[double]] a decimal, [[boolean]] true or false, and [[String]] (capital S) is text. Arithmetic works as you expect: [[+ - * / %]].`,
      starter: R`public class Main {
    public static void main(String[] args) {
        int a = 7;
        int b = 3;
        System.out.println(a + b);
    }
}`,
      task: 'Print the <strong>product</strong> of a and b (<code>a * b</code>) instead. It should print <strong>21</strong>.',
      solution: R`public class Main {
    public static void main(String[] args) {
        int a = 7;
        int b = 3;
        System.out.println(a * b);
    }
}`,
      expect: { in: 'code', re: /println\(\s*a\s*\*\s*b\s*\)/ }, out: /^21$/m },
    { slug: 'loops', title: 'Loops and conditions', desc: 'Repeat work with for loops and make choices with if in Java.',
      body: R`
~~~
for (int i = 1; i <= 3; i++) {
    System.out.println(i);
}

if (score >= 50) {
    System.out.println("pass");
} else {
    System.out.println("fail");
}
~~~

A for loop has three parts: start, condition and step, just like in JavaScript. Curly brackets group the statements.`,
      starter: R`public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 3; i++) {
            System.out.println(i);
        }
    }
}`,
      task: 'Change the loop so it prints <strong>1 to 5</strong>.',
      solution: R`public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 5; i++) {
            System.out.println(i);
        }
    }
}`,
      expect: { in: 'code', re: /i\s*<=\s*5/ }, out: /1\s+2\s+3\s+4\s+5/ },
    { slug: 'methods', title: 'Methods', desc: 'Write reusable methods in Java with parameters and return types.',
      body: R`
A **method** is a named block of code. It declares the type it returns.

~~~
static int add(int a, int b) {
    return a + b;
}
~~~

[[static]] means it belongs to the class itself (fine for now). [[int]] before the name is the return type. Use [[void]] when nothing is returned.`,
      starter: R`public class Main {
    static int square(int n) {
        return n;
    }

    public static void main(String[] args) {
        System.out.println(square(6));
    }
}`,
      task: 'The method is wrong. Make <code>square</code> return <code>n * n</code> so it prints <strong>36</strong>.',
      solution: R`public class Main {
    static int square(int n) {
        return n * n;
    }

    public static void main(String[] args) {
        System.out.println(square(6));
    }
}`,
      expect: { in: 'code', re: /return\s+n\s*\*\s*n/ }, out: /^36$/m },
    { slug: 'classes', title: 'Classes and objects', desc: 'Create your own types with Java classes, fields and methods.',
      body: R`
Java is object oriented. A **class** is a blueprint with **fields** (data) and **methods** (actions).

~~~
class Dog {
    String name;
    Dog(String name) { this.name = name; }
    void speak() {
        System.out.println(name + " says woof");
    }
}

Dog d = new Dog("Tommy");
d.speak();
~~~

[[new]] creates an object. The special method with the class name is the **constructor**.`,
      starter: R`class Dog {
    String name;

    Dog(String name) {
        this.name = name;
    }
}

public class Main {
    public static void main(String[] args) {
        Dog d = new Dog("Tommy");
        System.out.println(d.name);
    }
}`,
      task: 'Add a method <code>void speak()</code> that prints <strong>Tommy says woof</strong> (use the name) and call <code>d.speak()</code>.',
      solution: R`class Dog {
    String name;

    Dog(String name) {
        this.name = name;
    }

    void speak() {
        System.out.println(name + " says woof");
    }
}

public class Main {
    public static void main(String[] args) {
        Dog d = new Dog("Tommy");
        d.speak();
    }
}`,
      expect: { in: 'code', re: /void\s+speak\s*\(\s*\)[\s\S]*d\.speak\s*\(\s*\)/ }, out: /Tommy says woof/ }
  ]
};
