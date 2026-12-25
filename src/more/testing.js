const R = String.raw;
module.exports = {
  id: 'testing',
  course: { name: 'Testing & Clean Code', badge: 'Test', color: '#CFFAFE', ink: '#155E75', mode: 'python', lang: 'python', tagline: 'Write code you can trust', desc: 'Professional habits for software engineers: assert statements, test cases, edge cases and readable code with good names and docstrings.' },
  order: ['asserts','test-cases','edge-cases','clean-code'],
  lessons: [
    { slug: 'asserts', title: 'assert: checking your own code', desc: 'Use assert statements to check that a function gives the answer you expect and catch bugs early.',
      body: R`
How do you know your function works? **Test it.** The simplest test is [[assert]]: it does nothing when the statement is true and stops with an error when it is false.

~~~
def add(a, b):
    return a + b

assert add(2, 3) == 5
assert add(0, 0) == 0
print("all tests passed")
~~~

If [[add]] had a bug, you would see an [[AssertionError]] pointing at the exact line. Professional teams run thousands of such checks automatically.`,
      starter: R`def add(a, b):
    return a - b

assert add(2, 3) == 5
assert add(0, 0) == 0
print("all tests passed")`,
      task: 'The tests fail because <code>add</code> has a bug. Fix the function so you see <strong>all tests passed</strong>.',
      solution: R`def add(a, b):
    return a + b

assert add(2, 3) == 5
assert add(0, 0) == 0
print("all tests passed")`,
      expect: { in: 'out', re: /all tests passed/ } },
    { slug: 'test-cases', title: 'A table of test cases', desc: 'Test many inputs at once with a list of input and expected output pairs, and find a boundary bug.',
      body: R`
Instead of many assert lines, keep a **table** of cases: input and expected output. Then loop over it.

~~~
cases = [(49, "fail"), (50, "pass"), (80, "pass")]
failed = 0
for marks, expected in cases:
    if grade(marks) != expected:
        failed += 1
print("failed:", failed)
~~~

Bugs love **boundaries**: the exact values where the answer should change, such as 49 and 50. Always test just below, on, and just above a boundary.`,
      starter: R`def grade(marks):
    if marks > 50:
        return "pass"
    return "fail"

cases = [(49, "fail"), (50, "pass"), (80, "pass")]
failed = 0
for marks, expected in cases:
    if grade(marks) != expected:
        failed += 1
print("failed:", failed)`,
      task: 'One test fails at the boundary. Fix <code>grade</code> so the program prints <strong>failed: 0</strong>.',
      solution: R`def grade(marks):
    if marks >= 50:
        return "pass"
    return "fail"

cases = [(49, "fail"), (50, "pass"), (80, "pass")]
failed = 0
for marks, expected in cases:
    if grade(marks) != expected:
        failed += 1
print("failed:", failed)`,
      expect: { in: 'out', re: /failed:\s*0/ } },
    { slug: 'edge-cases', title: 'Edge cases', desc: 'Handle empty input, zero and other unusual values so your function never crashes in real life.',
      body: R`
Code usually works on normal input and breaks on **edge cases**: an empty list, zero, a negative number, a very long text.

A classic crash:

~~~
def average(numbers):
    return sum(numbers) / len(numbers)

average([])      # ZeroDivisionError!
~~~

Decide what the function **should** do for odd input, then handle it first:

~~~
if not numbers:
    return 0
~~~

Ask yourself for every function: "What if it is empty? What if it is zero? What if it is huge?"`,
      starter: R`def average(numbers):
    return sum(numbers) / len(numbers)

print(average([]))`,
      task: 'Make <code>average([])</code> return <strong>0</strong> instead of crashing.',
      solution: R`def average(numbers):
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)

print(average([]))`,
      expect: { in: 'out', re: /^\s*0(\.0)?\s*$/ } },
    { slug: 'clean-code', title: 'Clean code: names and docstrings', desc: 'Write code other people can read, with clear names and a docstring that explains what a function does.',
      body: R`
You write code once and read it many times. Make it easy to read.

- **Names say what things are.** [[total_price]] beats [[x]].
- **Functions do one thing** and have a verb name: [[calculate_total]].
- A **docstring**, a triple-quoted text right under the [[def]] line, explains the function.

~~~
def calculate_total(price, quantity):
    """Return the total cost for a given price and quantity."""
    return price * quantity
~~~

Tools like editors and [[help()]] show the docstring to anyone who uses your function.`,
      starter: R`def f(a, b):
    return a * b

print(f(5, 5))`,
      task: 'Add a <strong>docstring</strong> (text inside <code>"""..."""</code>) as the first line inside the function. The program must still print 25.',
      solution: R`def f(a, b):
    """Return a multiplied by b."""
    return a * b

print(f(5, 5))`,
      expect: { in: 'code', re: /def\s+\w+\([^)]*\):\s*\n\s+"""[\s\S]*?"""/ } }
  ]
};
