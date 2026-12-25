const R = String.raw;
module.exports = {
  id: 'python',
  order: ['print-and-variables','numbers-and-maths','strings','f-strings','if-else','elif-and-logic','loops','while-loops','lists','list-methods-and-slicing','tuples-and-sets','dictionaries','functions-and-lists','function-parameters','list-comprehensions','errors-and-try-except','modules-random-math','sorting-and-lambda','string-project','json-data','classes-and-objects','inheritance','recursion','guessing-logic'],
  solutions: {
    'print-and-variables': 'name = "Siva"\nprint("Hello,", name)\nprint(2 + 3)\nprint(10 * 4)',
    'if-else': 'age = 20\nif age >= 18:\n    print("Adult")\nelse:\n    print("Minor")',
    'loops': 'for i in range(1, 6):\n    print(i)',
    'functions-and-lists': 'def total(numbers):\n    result = 0\n    for n in numbers:\n        result += n\n    return result\n\nmarks = [3, 4, 5]\nprint(total(marks))'
  },
  lessons: [
    { slug: 'numbers-and-maths', title: 'Numbers and maths', desc: 'Use Python as a calculator: add, subtract, multiply, divide, floor division, remainder and powers, with the order Python follows.',
      body: R`
Python is a very good calculator. The signs are the ones you know, plus a few extra.

~~~
print(7 + 3)    # 10
print(7 - 3)    # 4
print(7 * 3)    # 21
print(7 / 2)    # 3.5  (normal division, always a decimal)
print(7 // 2)   # 3    (floor division, throws away the decimal part)
print(7 % 2)    # 1    (remainder)
print(2 ** 5)   # 32   (power)
~~~

## Order of work
Python does [[**]] first, then [[*]] [[/]] [[//]] [[%]], then [[+]] and [[-]]. Use brackets to make your plan clear: [[(2 + 3) * 4]] is 20.

## Whole numbers and decimals
Whole numbers are [[int]]. Numbers with a point are [[float]]. Use [[round(x, 2)]] to keep two decimals.`,
      starter: 'price = 250\nquantity = 4\ntotal = price + quantity\nprint(total)',
      task: 'The shop total is wrong. Fix the calculation so it prints <strong>1000</strong> (price times quantity).',
      solution: 'price = 250\nquantity = 4\ntotal = price * quantity\nprint(total)',
      expect: { in: 'out', re: /^\s*1000(\.0)?\s*$/ } },
    { slug: 'strings', title: 'Working with text (strings)', desc: 'Join, repeat, measure and change text in Python using strings, len, upper, lower and replace.',
      body: R`
Text in Python is called a **string**. Put it inside quotes. Single or double quotes both work.

~~~
word = "python"
print(word.upper())      # PYTHON
print(word.title())      # Python
print(len(word))         # 6
print(word + " rocks")   # python rocks
print("ha" * 3)          # hahaha
print(word.replace("p", "P"))
~~~

## Picking letters
Each letter has a position, starting from 0. So [[word[0]]] is [[p]] and [[word[-1]]] is the last letter.

## Handy checks
[[ "th" in word ]] gives [[True]] or [[False]]. [[word.startswith("py")]] checks the start.`,
      starter: 'name = "learncodelab"\nprint(name)',
      task: 'Print the name in <strong>capital letters</strong>, then on the next line print how many letters it has.',
      solution: 'name = "learncodelab"\nprint(name.upper())\nprint(len(name))',
      expect: { in: 'out', re: /LEARNCODELAB\s+12/ } },
    { slug: 'f-strings', title: 'f-strings and input', desc: 'Put variables inside sentences with f-strings and learn how input() reads what a user types.',
      body: R`
An **f-string** lets you drop variables straight into a sentence. Put an [[f]] before the quote and wrap the variable in curly brackets.

~~~
name = "Asha"
marks = 87.456
print(f"{name} scored {marks:.1f}")
~~~

[[:.1f]] means "show one decimal". You can even do maths inside the brackets: [[f"{3 * 4}"]] gives 12.

## input()
[[input("Your name? ")]] stops the program and waits for the user to type. In this editor a small box will pop up. Whatever the user types comes back as text, so use [[int()]] to turn it into a number.

~~~
age = int(input("Your age? "))
print(f"Next year you will be {age + 1}")
~~~`,
      starter: 'city = "Madurai"\npopulation = 1.5\nprint("City:", city)',
      task: 'Use one f-string to print exactly: <strong>Madurai has 1.5 million people</strong>',
      solution: 'city = "Madurai"\npopulation = 1.5\nprint(f"{city} has {population} million people")',
      expect: { in: 'out', re: /Madurai has 1\.5 million people/ } },
    { slug: 'elif-and-logic', title: 'elif, and, or, not', desc: 'Choose between many options with elif and combine conditions using and, or and not.',
      body: R`
When there are more than two choices, add [[elif]] (short for "else if") between [[if]] and [[else]]. Python checks from the top and stops at the first one that is true.

~~~
marks = 72
if marks >= 90:
    grade = "A"
elif marks >= 70:
    grade = "B"
elif marks >= 50:
    grade = "C"
else:
    grade = "D"
print(grade)
~~~

## Combining conditions
- [[and]] needs both sides true
- [[or]] needs at least one side true
- [[not]] flips true to false

~~~
age = 25
has_ticket = True
if age >= 18 and has_ticket:
    print("Enter")
~~~`,
      starter: 'marks = 55\nif marks >= 70:\n    print("B")\nelse:\n    print("D")',
      task: 'Add an <strong>elif</strong> so marks of 50 or more (but under 70) print <strong>C</strong>. With marks = 55 the program should print C.',
      solution: 'marks = 55\nif marks >= 70:\n    print("B")\nelif marks >= 50:\n    print("C")\nelse:\n    print("D")',
      expect: { in: 'out', re: /^\s*C\s*$/ } },
    { slug: 'while-loops', title: 'while loops', desc: 'Repeat code while a condition stays true, and learn how to stop with break and avoid endless loops.',
      body: R`
A [[for]] loop repeats a fixed number of times. A [[while]] loop repeats **as long as a condition is true**.

~~~
count = 3
while count > 0:
    print(count)
    count = count - 1
print("Go!")
~~~

The key is that something inside the loop must change, otherwise the condition never becomes false and the loop runs forever. If that happens here, the editor stops your code after 8 seconds.

## break
[[break]] leaves the loop at once.

~~~
n = 1
while True:
    if n * n > 50:
        break
    n += 1
print(n)
~~~`,
      starter: 'total = 0\nn = 1\nwhile n <= 5:\n    total = total + n\nprint(total)',
      task: 'This loop never ends because <code>n</code> never changes. Add one line inside the loop so it finishes and prints <strong>15</strong>.',
      solution: 'total = 0\nn = 1\nwhile n <= 5:\n    total = total + n\n    n = n + 1\nprint(total)',
      expect: { in: 'out', re: /^\s*15\s*$/ } },
    { slug: 'lists', title: 'Lists', desc: 'Store many values in one variable with a Python list, read items by position and loop through them.',
      body: R`
A **list** keeps many values in order inside square brackets.

~~~
fruits = ["mango", "banana", "guava"]
print(fruits[0])       # mango
print(fruits[-1])      # guava
print(len(fruits))     # 3
fruits[1] = "apple"    # change an item
for f in fruits:
    print(f)
~~~

Positions start at 0. A list can hold numbers, text, or even other lists.`,
      starter: 'marks = [40, 75, 90]\nprint(marks[0])',
      task: 'Change the program so it prints the <strong>last</strong> mark (90) and then the <strong>length</strong> of the list (3), each on its own line.',
      solution: 'marks = [40, 75, 90]\nprint(marks[-1])\nprint(len(marks))',
      expect: { in: 'out', re: /^\s*90\s+3\s*$/ } },
    { slug: 'list-methods-and-slicing', title: 'List methods and slicing', desc: 'Add, remove and sort list items with append, remove, pop and sort, and cut out parts of a list with slicing.',
      body: R`
Lists come with built-in tools called methods.

~~~
nums = [5, 2, 9]
nums.append(1)      # add at the end -> [5, 2, 9, 1]
nums.remove(2)      # remove the value 2
last = nums.pop()   # remove and return the last item
nums.sort()         # sort in place
print(nums, last)
~~~

## Slicing
[[list[start:stop]]] gives a piece of the list. It includes [[start]] but stops before [[stop]].

~~~
letters = ["a", "b", "c", "d", "e"]
print(letters[1:4])   # ['b', 'c', 'd']
print(letters[:2])    # ['a', 'b']
print(letters[-2:])   # ['d', 'e']
print(letters[::-1])  # reversed
~~~`,
      starter: 'cart = ["rice", "oil", "salt"]\nprint(cart)',
      task: 'Add <strong>"tea"</strong> to the end of the list with a list method, then print the list.',
      solution: 'cart = ["rice", "oil", "salt"]\ncart.append("tea")\nprint(cart)',
      expect: { in: 'out', re: /\[.*'rice'.*'oil'.*'salt'.*'tea'\]/ } },
    { slug: 'tuples-and-sets', title: 'Tuples and sets', desc: 'Meet two more collections: tuples that cannot change and sets that keep only unique values.',
      body: R`
A **tuple** is like a list that cannot be changed. Use it for things that should stay fixed, like a point on a map.

~~~
point = (10, 20)
x, y = point        # unpacking
print(x, y)
~~~

A **set** keeps only unique values and ignores order. It is perfect for removing duplicates.

~~~
visits = ["Asha", "Ravi", "Asha", "Meena", "Ravi"]
unique = set(visits)
print(len(unique))   # 3
print("Asha" in unique)
~~~`,
      starter: 'visits = ["Asha", "Ravi", "Asha", "Meena", "Ravi"]\nprint(len(visits))',
      task: 'Print how many <strong>different</strong> people visited (the answer is 3).',
      solution: 'visits = ["Asha", "Ravi", "Asha", "Meena", "Ravi"]\nprint(len(set(visits)))',
      expect: { in: 'out', re: /^\s*3\s*$/ } },
    { slug: 'dictionaries', title: 'Dictionaries', desc: 'Store data as key and value pairs with Python dictionaries, then read, change and loop through them.',
      body: R`
A **dictionary** stores pairs: a key and its value. Think of a phone book, where the name is the key.

~~~
student = {"name": "Asha", "city": "Chennai", "marks": 82}
print(student["name"])
student["marks"] = 90        # change
student["age"] = 19          # add
print(student.get("phone", "not saved"))
for key, value in student.items():
    print(key, "->", value)
~~~

Use [[.get(key, default)]] when the key might be missing. It will not crash.`,
      starter: 'prices = {"tea": 10, "coffee": 20}\nprint(prices["tea"])',
      task: 'Add <strong>"juice": 35</strong> to the dictionary, then print the price of juice.',
      solution: 'prices = {"tea": 10, "coffee": 20}\nprices["juice"] = 35\nprint(prices["juice"])',
      expect: { in: 'out', re: /^\s*35\s*$/ } },
    { slug: 'function-parameters', title: 'Parameters and default values', desc: 'Give functions several inputs, set default values and use keyword arguments to make calls clear.',
      body: R`
A function can take many inputs, called **parameters**. A parameter can have a **default value**, which is used when the caller does not give one.

~~~
def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(greet("Asha"))
print(greet("Ravi", "Vanakkam"))
print(greet(greeting="Hi", name="Meena"))   # keyword arguments
~~~

Always use [[return]] to hand a value back. A function without [[return]] gives back [[None]].`,
      starter: 'def area(length, width):\n    return length * width\n\nprint(area(4, 5))',
      task: 'Give <code>width</code> a default value of <strong>10</strong>, then call <code>area(3)</code> and print the result (30).',
      solution: 'def area(length, width=10):\n    return length * width\n\nprint(area(3))',
      expect: { in: 'out', re: /^\s*30\s*$/ } },
    { slug: 'list-comprehensions', title: 'List comprehensions', desc: 'Build a new list in a single line with a list comprehension, with and without a filter.',
      body: R`
A list comprehension builds a new list from an old one in one line.

~~~
nums = [1, 2, 3, 4, 5]
squares = [n * n for n in nums]
print(squares)           # [1, 4, 9, 16, 25]
evens = [n for n in nums if n % 2 == 0]
print(evens)             # [2, 4]
~~~

Read it like English: "give me [[n * n]] for each [[n]] in [[nums]]". The part after [[if]] is a filter.`,
      starter: 'nums = [1, 2, 3, 4, 5, 6]\ndoubled = []\nfor n in nums:\n    doubled.append(n * 2)\nprint(doubled)',
      task: 'Replace the loop with <strong>one list comprehension</strong> that keeps only the <em>odd</em> numbers. It should print <code>[1, 3, 5]</code>.',
      solution: 'nums = [1, 2, 3, 4, 5, 6]\nodds = [n for n in nums if n % 2 == 1]\nprint(odds)',
      expect: { in: 'out', re: /\[1, 3, 5\]/ } },
    { slug: 'errors-and-try-except', title: 'Errors and try / except', desc: 'Read Python error messages and handle problems gracefully with try and except instead of crashing.',
      body: R`
Errors are normal. Python tells you the type of error and the line. Common ones: [[NameError]] (unknown name), [[TypeError]] (wrong type) and [[ZeroDivisionError]].

You can **catch** an error so the program keeps running.

~~~
try:
    number = int("abc")
except ValueError:
    print("That is not a number")
~~~

Code in [[try]] runs first. If it fails with that error type, the [[except]] block runs instead. Catch the specific error you expect, not everything.

~~~
def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return "cannot divide by zero"
~~~`,
      starter: 'print(10 / 0)',
      task: 'This crashes. Wrap it in <strong>try / except ZeroDivisionError</strong> and print <strong>oops</strong> when it fails.',
      solution: 'try:\n    print(10 / 0)\nexcept ZeroDivisionError:\n    print("oops")',
      expect: { in: 'out', re: /^\s*oops\s*$/ } },
    { slug: 'modules-random-math', title: 'Modules: math and random', desc: 'Use Python\'s built-in modules such as math and random with import, including a fixed seed for repeatable results.',
      body: R`
A **module** is a ready-made toolbox. Bring it in with [[import]].

~~~
import math
print(math.sqrt(49))     # 7.0
print(math.pi)
print(math.ceil(2.1))    # 3
~~~

## Random numbers
~~~
import random
random.seed(1)                  # same results every run
print(random.randint(1, 6))     # a dice roll
print(random.choice(["a", "b", "c"]))
~~~

[[random.seed(n)]] makes the "random" numbers repeatable, which is useful for testing.`,
      starter: 'import math\nprint(math.pi)',
      task: 'Print the square root of 144 using the <strong>math</strong> module.',
      solution: 'import math\nprint(math.sqrt(144))',
      expect: { in: 'out', re: /^\s*12(\.0)?\s*$/ } },
    { slug: 'sorting-and-lambda', title: 'Sorting and lambda', desc: 'Sort lists with sorted() and sort(), reverse the order and sort by your own rule using key and lambda.',
      body: R`
[[sorted(list)]] gives a new sorted list. [[list.sort()]] sorts in place.

~~~
nums = [5, 2, 9, 1]
print(sorted(nums))                 # [1, 2, 5, 9]
print(sorted(nums, reverse=True))   # [9, 5, 2, 1]
~~~

## Sort by your own rule
Pass a **key** function. A **lambda** is a tiny function written in one line.

~~~
words = ["banana", "kiwi", "apple"]
print(sorted(words, key=lambda w: len(w)))   # shortest first
people = [("Asha", 30), ("Ravi", 25)]
print(sorted(people, key=lambda p: p[1]))    # by age
~~~`,
      starter: 'words = ["banana", "kiwi", "apple", "fig"]\nprint(sorted(words))',
      task: 'Sort the words by <strong>length</strong>, shortest first, using <code>key=</code>. Print the list.',
      solution: 'words = ["banana", "kiwi", "apple", "fig"]\nprint(sorted(words, key=lambda w: len(w)))',
      expect: { in: 'out', re: /\['fig', 'kiwi', 'apple', 'banana'\]/ } },
    { slug: 'string-project', title: 'Mini project: word counter', desc: 'Combine strings, loops and dictionaries to count how often each word appears in a sentence.',
      body: R`
Let us join several ideas in one small program: split text into words, then count them with a dictionary.

~~~
text = "the cat and the dog and the bird"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)
~~~

Step by step:
1. [[text.split()]] turns the sentence into a list of words.
2. For each word, [[counts.get(word, 0)]] reads the old count (or 0 if new).
3. We add 1 and store it back.

This same idea powers search engines and the "bag of words" method you will meet again in the AI course.`,
      starter: 'text = "to be or not to be"\ncounts = {}\nfor word in text.split():\n    counts[word] = 1\nprint(counts)',
      task: 'The counts are wrong because every word is set to 1. Fix the loop so that <strong>to</strong> and <strong>be</strong> show 2.',
      solution: 'text = "to be or not to be"\ncounts = {}\nfor word in text.split():\n    counts[word] = counts.get(word, 0) + 1\nprint(counts)',
      expect: { in: 'out', re: /'to': 2.*'be': 2/ } },
    { slug: 'json-data', title: 'JSON data', desc: 'Convert Python dictionaries to JSON text and back with the json module, the format used by almost every web API.',
      body: R`
**JSON** is the text format that websites and APIs use to send data. It looks almost like a Python dictionary.

~~~
import json

student = {"name": "Asha", "marks": [80, 90]}
text = json.dumps(student)          # dictionary -> text
print(text)

back = json.loads(text)             # text -> dictionary
print(back["marks"][1])
~~~

- [[dumps]] means "dump to string"
- [[loads]] means "load from string"
- Add [[indent=2]] to [[dumps]] to make it easy to read`,
      starter: 'import json\ntext = \'{"city": "Madurai", "people": 1500000}\'\nprint(text)',
      task: 'Turn the text into a dictionary with <code>json.loads</code> and print only the value of <strong>city</strong>.',
      solution: 'import json\ntext = \'{"city": "Madurai", "people": 1500000}\'\ndata = json.loads(text)\nprint(data["city"])',
      expect: { in: 'out', re: /^\s*Madurai\s*$/ } },
    { slug: 'classes-and-objects', title: 'Classes and objects', desc: 'Create your own data types with classes: attributes, methods, self and the __init__ method.',
      body: R`
A **class** is a blueprint. An **object** is one thing built from it.

~~~
class Dog:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return f"{self.name} says woof"

d = Dog("Tommy")
print(d.speak())
~~~

- [[__init__]] runs when you create the object
- [[self]] means "this object"
- Functions inside a class are called **methods**

Each object keeps its own data. Make two dogs and they have different names.`,
      starter: 'class Dog:\n    def __init__(self, name):\n        self.name = name\n\nd = Dog("Tommy")\nprint(d.name)',
      task: 'Add a method <code>speak(self)</code> that returns <strong>Tommy says woof</strong> (use the name), then print <code>d.speak()</code>.',
      solution: 'class Dog:\n    def __init__(self, name):\n        self.name = name\n\n    def speak(self):\n        return f"{self.name} says woof"\n\nd = Dog("Tommy")\nprint(d.speak())',
      expect: { in: 'out', re: /Tommy says woof/ } },
    { slug: 'inheritance', title: 'Inheritance', desc: 'Let one class reuse and extend another with inheritance, and override methods when you need different behaviour.',
      body: R`
**Inheritance** lets a new class start with everything an old class has.

~~~
class Animal:
    def __init__(self, name):
        self.name = name
    def sound(self):
        return "..."

class Cat(Animal):
    def sound(self):
        return "meow"

c = Cat("Kitty")
print(c.name, c.sound())
~~~

[[Cat]] has no [[__init__]], so it uses the one from [[Animal]]. It **overrides** [[sound]] with its own version.`,
      starter: 'class Animal:\n    def sound(self):\n        return "..."\n\nclass Cow(Animal):\n    pass\n\nprint(Cow().sound())',
      task: 'Make <code>Cow</code> override <code>sound</code> so the program prints <strong>moo</strong>.',
      solution: 'class Animal:\n    def sound(self):\n        return "..."\n\nclass Cow(Animal):\n    def sound(self):\n        return "moo"\n\nprint(Cow().sound())',
      expect: { in: 'out', re: /^\s*moo\s*$/ } },
    { slug: 'recursion', title: 'Recursion', desc: 'Write functions that call themselves, with a base case, using factorial and countdown examples.',
      body: R`
A **recursive** function calls itself. It always needs a **base case**, the point where it stops.

~~~
def factorial(n):
    if n <= 1:          # base case
        return 1
    return n * factorial(n - 1)

print(factorial(5))     # 120
~~~

Follow it: [[factorial(3)]] is [[3 * factorial(2)]], which is [[3 * 2 * factorial(1)]], which is [[3 * 2 * 1]] = 6.

Without a base case, the function would call itself forever and Python stops it with an error.`,
      starter: 'def total(n):\n    # sum of 1 to n\n    return 0\n\nprint(total(4))',
      task: 'Write <code>total(n)</code> recursively: it returns 0 when n is 0, otherwise <code>n + total(n - 1)</code>. <code>total(4)</code> should print <strong>10</strong>.',
      solution: 'def total(n):\n    if n == 0:\n        return 0\n    return n + total(n - 1)\n\nprint(total(4))',
      expect: { in: 'out', re: /^\s*10\s*$/ } },
    { slug: 'guessing-logic', title: 'Project: number guessing logic', desc: 'Build the brain of a number guessing game using loops, conditions and a list of guesses.',
      body: R`
Time to combine loops, conditions and functions. A guessing game compares each guess with a secret number and gives a hint.

~~~
def hint(secret, guess):
    if guess < secret:
        return "too low"
    if guess > secret:
        return "too high"
    return "correct"

for g in [10, 80, 42]:
    print(g, hint(42, g))
~~~

In a real game, [[secret]] would come from [[random.randint(1, 100)]] and [[g]] from [[input()]]. Here we use a fixed list so the result is the same every time and easy to check.`,
      starter: 'def hint(secret, guess):\n    return "?"\n\nfor g in [10, 80, 42]:\n    print(g, hint(42, g))',
      task: 'Finish <code>hint</code> so the output ends with <strong>42 correct</strong> and the first two lines say <strong>too low</strong> and <strong>too high</strong>.',
      solution: 'def hint(secret, guess):\n    if guess < secret:\n        return "too low"\n    if guess > secret:\n        return "too high"\n    return "correct"\n\nfor g in [10, 80, 42]:\n    print(g, hint(42, g))',
      expect: { in: 'out', re: /10 too low\s+80 too high\s+42 correct/ } }
  ]
};
