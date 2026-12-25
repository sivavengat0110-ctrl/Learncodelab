const R = String.raw;
module.exports = {
  id: 'cpp',
  course: { name: 'C++', badge: 'C++', color: '#DBEAFE', ink: '#1E3A8A', mode: 'remote', runtime: 'c++', file: 'main.cpp', lang: 'cpp', tagline: 'Speed with modern features', desc: 'Learn C++, used in games, browsers and high performance software: cout, vectors, references and classes.' },
  order: ['hello-cpp','vectors','references','classes'],
  lessons: [
    { slug: 'hello-cpp', title: 'Hello, C++', desc: 'Write your first C++ program with iostream and cout.',
      body: R`
C++ builds on C and adds many modern tools.

~~~
#include <iostream>
using namespace std;

int main() {
    cout << "Hello" << endl;
    return 0;
}
~~~

[[cout]] prints, and [[<<]] pushes values into it. [[endl]] ends the line.`,
      starter: R`#include <iostream>
using namespace std;

int main() {
    cout << "Hello" << endl;
    return 0;
}`,
      task: 'Print <strong>Hello, LearnCodeLab!</strong> instead.',
      solution: R`#include <iostream>
using namespace std;

int main() {
    cout << "Hello, LearnCodeLab!" << endl;
    return 0;
}`,
      expect: { in: 'code', re: /cout\s*<<\s*"Hello, LearnCodeLab!"/ }, out: /Hello, LearnCodeLab!/ },
    { slug: 'vectors', title: 'Vectors', desc: 'Use std::vector, a growable list, in C++.',
      body: R`
A **vector** is a list that can grow.

~~~
#include <vector>
vector<int> v = {1, 2, 3};
v.push_back(4);        // add to the end
cout << v.size();      // 4
~~~

Prefer vectors over plain C arrays: they know their own size and are much safer.`,
      starter: R`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> v = {1, 2, 3};
    cout << v.size() << endl;
    return 0;
}`,
      task: 'Add a value with <code>v.push_back(4);</code> before printing. It should print <strong>4</strong>.',
      solution: R`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> v = {1, 2, 3};
    v.push_back(4);
    cout << v.size() << endl;
    return 0;
}`,
      expect: { in: 'code', re: /push_back\(\s*4\s*\)/ }, out: /^4$/m },
    { slug: 'references', title: 'References', desc: 'Change a variable from inside a function using a C++ reference.',
      body: R`
Normally a function gets a **copy** of its arguments. A **reference** (the [[&]] sign) gives the function the original variable instead.

~~~
void addOne(int& n) {
    n++;
}
int x = 5;
addOne(x);   // x is now 6
~~~

References avoid copying large data and let functions change what you pass in.`,
      starter: R`#include <iostream>
using namespace std;

void addOne(int& n) {
}

int main() {
    int x = 5;
    addOne(x);
    cout << x << endl;
    return 0;
}`,
      task: 'Make <code>addOne</code> increase <code>n</code> by one. It should print <strong>6</strong>.',
      solution: R`#include <iostream>
using namespace std;

void addOne(int& n) {
    n++;
}

int main() {
    int x = 5;
    addOne(x);
    cout << x << endl;
    return 0;
}`,
      expect: { in: 'code', re: /n\+\+|n\s*\+=\s*1|n\s*=\s*n\s*\+\s*1/ }, out: /^6$/m },
    { slug: 'classes', title: 'Classes', desc: 'Create classes with members and methods in C++.',
      body: R`
~~~
class Dog {
public:
    string name;
    string speak() { return name + " says woof"; }
};

Dog d;
d.name = "Tommy";
cout << d.speak();
~~~

[[public:]] makes the members usable from outside the class. Members after [[private:]] (the default) are hidden.`,
      starter: R`#include <iostream>
#include <string>
using namespace std;

class Dog {
public:
    string name;
};

int main() {
    Dog d;
    d.name = "Tommy";
    cout << d.name << endl;
    return 0;
}`,
      task: 'Add a method <code>string speak()</code> that returns <strong>name + " says woof"</strong>, and print <code>d.speak()</code>.',
      solution: R`#include <iostream>
#include <string>
using namespace std;

class Dog {
public:
    string name;
    string speak() { return name + " says woof"; }
};

int main() {
    Dog d;
    d.name = "Tommy";
    cout << d.speak() << endl;
    return 0;
}`,
      expect: { in: 'code', re: /speak\s*\(\s*\)[\s\S]*d\.speak\s*\(\s*\)/ }, out: /Tommy says woof/ }
  ]
};
