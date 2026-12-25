const R = String.raw;
module.exports = {
  id: 'c',
  course: { name: 'C', badge: 'C', color: '#E2E8F0', ink: '#1E293B', mode: 'c', runtime: 'c', file: 'main.c', lang: 'c', tagline: 'Close to the machine', desc: 'Learn C, the language behind operating systems and embedded devices: printf, variables, loops, functions and arrays.' },
  order: ['hello-c','variables-printf','loops','functions','arrays'],
  lessons: [
    { slug: 'hello-c', title: 'Hello, C', desc: 'Write your first C program with stdio.h, main and printf.',
      body: R`
C is small and very fast. Many other languages are built with it.

~~~
#include <stdio.h>

int main(void) {
    printf("Hello\n");
    return 0;
}
~~~

- [[#include <stdio.h>]] brings in printing tools
- [[main]] is where the program starts, and [[return 0]] says "all went well"
- [[\n]] inside the text means "new line"`,
      starter: R`#include <stdio.h>

int main(void) {
    printf("Hello\n");
    return 0;
}`,
      task: 'Print <strong>Hello, LearnCodeLab!</strong> instead.',
      solution: R`#include <stdio.h>

int main(void) {
    printf("Hello, LearnCodeLab!\n");
    return 0;
}`,
      expect: { in: 'code', re: /printf\(\s*"Hello, LearnCodeLab!/ }, out: /Hello, LearnCodeLab!/ },
    { slug: 'variables-printf', title: 'Variables and printf', desc: 'Declare typed variables in C and print them with format specifiers like %d.',
      body: R`
Variables need a type: [[int]] (whole number), [[float]] or [[double]] (decimal), [[char]] (one letter).

To print a value, use a **format specifier** in the text:

~~~
int a = 7;
printf("a is %d\n", a);        // %d for int
printf("pi is %.2f\n", 3.14159); // %f for decimals
~~~`,
      starter: R`#include <stdio.h>

int main(void) {
    int a = 7;
    int b = 3;
    printf("%d\n", a + b);
    return 0;
}`,
      task: 'Print the product <code>a * b</code> instead. It should print <strong>21</strong>.',
      solution: R`#include <stdio.h>

int main(void) {
    int a = 7;
    int b = 3;
    printf("%d\n", a * b);
    return 0;
}`,
      expect: { in: 'code', re: /a\s*\*\s*b/ }, out: /^21$/m },
    { slug: 'loops', title: 'Loops', desc: 'Repeat work in C with for and while loops.',
      body: R`
~~~
for (int i = 1; i <= 3; i++) {
    printf("%d\n", i);
}
~~~

[[for]] has a start, a condition and a step. [[while (condition) { ... }]] repeats while the condition is true. C treats 0 as false and anything else as true.`,
      starter: R`#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 3; i++) {
        printf("%d\n", i);
    }
    return 0;
}`,
      task: 'Make the loop print <strong>1 to 5</strong>.',
      solution: R`#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 5; i++) {
        printf("%d\n", i);
    }
    return 0;
}`,
      expect: { in: 'code', re: /i\s*<=\s*5/ }, out: /1\s+2\s+3\s+4\s+5/ },
    { slug: 'functions', title: 'Functions', desc: 'Define and call functions in C with parameters and return values.',
      body: R`
~~~
int add(int a, int b) {
    return a + b;
}
~~~

The return type comes first. Functions must be declared before they are used, so small programs put them above [[main]].`,
      starter: R`#include <stdio.h>

int square(int n) {
    return n;
}

int main(void) {
    printf("%d\n", square(6));
    return 0;
}`,
      task: 'Fix <code>square</code> so it returns <code>n * n</code>. It should print <strong>36</strong>.',
      solution: R`#include <stdio.h>

int square(int n) {
    return n * n;
}

int main(void) {
    printf("%d\n", square(6));
    return 0;
}`,
      expect: { in: 'code', re: /return\s+n\s*\*\s*n/ }, out: /^36$/m },
    { slug: 'arrays', title: 'Arrays', desc: 'Store many values in a C array and add them up with a loop.',
      body: R`
An **array** holds several values of the same type, side by side in memory.

~~~
int nums[] = {1, 2, 3};
printf("%d\n", nums[0]);   // first item
~~~

Positions start at 0. C does **not** check that you stay inside the array, which is powerful and dangerous. Always loop only up to the real length.`,
      starter: R`#include <stdio.h>

int main(void) {
    int nums[] = {1, 2, 3};
    int sum = 0;
    for (int i = 0; i < 3; i++) {
    }
    printf("%d\n", sum);
    return 0;
}`,
      task: 'Inside the loop add <code>sum += nums[i];</code>. It should print <strong>6</strong>.',
      solution: R`#include <stdio.h>

int main(void) {
    int nums[] = {1, 2, 3};
    int sum = 0;
    for (int i = 0; i < 3; i++) {
        sum += nums[i];
    }
    printf("%d\n", sum);
    return 0;
}`,
      expect: { in: 'code', re: /sum\s*\+=\s*nums\[i\]/ }, out: /^6$/m }
  ]
};
