const R = String.raw;
module.exports = {
  id: 'dsa',
  course: { name: 'Data Structures & Algorithms', badge: 'DSA', color: '#FEF3C7', ink: '#78350F', mode: 'python', lang: 'python', tagline: 'Think like a software engineer', desc: 'Learn the building blocks every software engineer is tested on: Big O, stacks, queues, searching, sorting, hash maps and linked lists, each as a short runnable Python lesson.' },
  order: ['big-o-thinking','stacks','queues','binary-search','bubble-sort','hash-maps','linked-list','recursion','binary-tree','graph-bfs'],
  lessons: [
    { slug: 'big-o-thinking', title: 'Big O: counting steps', desc: 'Learn how to judge an algorithm by counting how many steps it takes as the input grows, the idea behind Big O.',
      body: R`
Two programs can give the same answer but one takes 10 steps and the other 10 million. **Big O** describes how the number of steps **grows** as the input gets bigger.

@@anim big-o

- **O(1)** constant: one step, like reading [[items[0]]].
- **O(n)** linear: one pass through the list, like a simple search.
- **O(log n)**: halve the problem each step, like binary search (very fast).
- **O(n²)**: a loop inside a loop, which gets slow quickly.

Let us count steps in a linear search:

~~~
items = [3, 8, 1, 9, 4, 7, 2, 6]
target = 4
steps = 0
for x in items:
    steps += 1
    if x == target:
        found = True
print("steps:", steps)
~~~

Notice it keeps looping even after finding the target. A smart search stops early.`,
      starter: R`items = [3, 8, 1, 9, 4, 7, 2, 6]
target = 4
steps = 0
for x in items:
    steps += 1
    if x == target:
        found = True
print("steps:", steps)`,
      task: 'Add a <code>break</code> right after <code>found = True</code> so the loop stops once the target is found. You should see <strong>steps: 5</strong>.',
      solution: R`items = [3, 8, 1, 9, 4, 7, 2, 6]
target = 4
steps = 0
for x in items:
    steps += 1
    if x == target:
        found = True
        break
print("steps:", steps)`,
      expect: { in: 'out', re: /steps:\s*5\b/ } },
    { slug: 'stacks', title: 'Stacks (last in, first out)', desc: 'Understand the stack data structure, push and pop, with a reverse-the-word example in Python.',
      body: R`
A **stack** is like a pile of plates: you add to the top and take from the top. **Last in, first out** (LIFO). Your browser's Back button and the undo function use stacks.

@@anim stack

A Python list works as a stack:

~~~
stack = []
stack.append("a")   # push
stack.append("b")
print(stack.pop())  # pop -> b
~~~

Reversing a word is a classic use: push every letter, then pop them all.`,
      starter: R`word = "code"
stack = []
for letter in word:
    stack.append(letter)

result = ""
print(result)`,
      task: 'Pop the letters off the stack with a <code>while stack:</code> loop and add each to <code>result</code>. It should print <strong>edoc</strong>.',
      solution: R`word = "code"
stack = []
for letter in word:
    stack.append(letter)

result = ""
while stack:
    result += stack.pop()
print(result)`,
      expect: { in: 'out', re: /^\s*edoc\s*$/ } },
    { slug: 'queues', title: 'Queues (first in, first out)', desc: 'Learn the queue data structure and use collections.deque for fast first in, first out processing.',
      body: R`
A **queue** is a line at a ticket counter. The first person in is the first served (FIFO). Print jobs and message systems use queues.

@@anim queue

Use [[collections.deque]] because removing from the front of a normal list is slow.

~~~
from collections import deque
q = deque(["Asha", "Ravi"])
q.append("Meena")       # join the line
print(q.popleft())      # serve the first -> Asha
~~~`,
      starter: R`from collections import deque

q = deque(["Asha", "Ravi", "Meena"])
print(len(q))`,
      task: 'Print the person served first by using <code>q.popleft()</code>. It should print <strong>Asha</strong>.',
      solution: R`from collections import deque

q = deque(["Asha", "Ravi", "Meena"])
print(q.popleft())`,
      expect: { in: 'out', re: /^\s*Asha\s*$/ } },
    { slug: 'binary-search', title: 'Binary search', desc: 'Find a value in a sorted list in very few steps by repeatedly cutting the search area in half.',
      body: R`
If a list is **sorted**, you do not need to check every item. Look at the middle: if the target is smaller, ignore the right half, otherwise ignore the left half. Repeat. A list of 1,000,000 items needs only about 20 steps, which is O(log n).

@@anim binary-search

~~~
def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
~~~

It returns the **index** of the target, or -1 if it is not there.`,
      starter: R`def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

numbers = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
print(binary_search(numbers, 30))`,
      task: 'Search for <strong>70</strong> instead of 30. It should print its index, <strong>6</strong>.',
      solution: R`def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

numbers = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
print(binary_search(numbers, 70))`,
      expect: { in: 'out', re: /^\s*6\s*$/ } },
    { slug: 'bubble-sort', title: 'Bubble sort', desc: 'Sort a list by repeatedly swapping neighbours that are in the wrong order, the simplest sorting algorithm.',
      body: R`
**Bubble sort** walks through the list again and again, swapping neighbours that are in the wrong order. Big values "bubble" to the end.

@@anim bubble-sort

The swap in Python is one neat line:

~~~
nums[j], nums[j + 1] = nums[j + 1], nums[j]
~~~

Bubble sort is easy to understand but slow, O(n²). Real programs use Python's built-in [[sorted()]], which is much faster. Learning bubble sort teaches you how sorting thinks.`,
      starter: R`nums = [5, 2, 9, 1, 8]
n = len(nums)
for i in range(n):
    for j in range(n - 1 - i):
        if nums[j] > nums[j + 1]:
            pass
print(nums)`,
      task: 'Replace <code>pass</code> with the swap line so the list becomes sorted: <code>[1, 2, 5, 8, 9]</code>.',
      solution: R`nums = [5, 2, 9, 1, 8]
n = len(nums)
for i in range(n):
    for j in range(n - 1 - i):
        if nums[j] > nums[j + 1]:
            nums[j], nums[j + 1] = nums[j + 1], nums[j]
print(nums)`,
      expect: { in: 'out', re: /\[1, 2, 5, 8, 9\]/ } },
    { slug: 'hash-maps', title: 'Hash maps: the two-sum trick', desc: 'Use a dictionary as a hash map to turn a slow double loop into a fast single pass, with the famous two-sum problem.',
      body: R`
A Python **dictionary** is a hash map: looking up a key takes about one step, however big it is. This turns many slow problems into fast ones.

**Two sum**: find two numbers in a list that add up to a target. Slow way: check every pair (O(n²)). Fast way: remember what you have seen.

~~~
def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        need = target - n
        if need in seen:
            return [seen[need], i]
        seen[n] = i
~~~

For each number we ask "have I already seen the partner I need?" That is one pass, O(n).`,
      starter: R`def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        need = target - n
        if need in seen:
            return [seen[need], i]
        seen[n] = i

print(two_sum([2, 7, 11, 15], 9))`,
      task: 'Change the target to <strong>26</strong>. The answer should be the indexes <code>[2, 3]</code> (11 + 15).',
      solution: R`def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        need = target - n
        if need in seen:
            return [seen[need], i]
        seen[n] = i

print(two_sum([2, 7, 11, 15], 26))`,
      expect: { in: 'out', re: /\[2, 3\]/ } },
    { slug: 'linked-list', title: 'Linked lists', desc: 'Build a linked list from nodes that point to each other and walk through it in Python.',
      body: R`
A **linked list** is a chain of **nodes**. Each node holds a value and a pointer to the next node. The last node points to [[None]].

@@anim linked-list

~~~
class Node:
    def __init__(self, value):
        self.value = value
        self.next = None
~~~

To read the list, start at the first node (the **head**) and follow [[next]] until you reach [[None]]. Adding at the front is quick, but reaching the 100th item means following 100 pointers, unlike a Python list.`,
      starter: R`class Node:
    def __init__(self, value):
        self.value = value
        self.next = None

a = Node(1)
b = Node(2)
c = Node(3)
a.next = b
b.next = c

parts = []
cur = a
while cur:
    parts.append(str(cur.value))
    cur = cur.next
print(" -> ".join(parts))`,
      task: 'Add a fourth node: <code>c.next = Node(4)</code>, placed before the loop. It should print <strong>1 -> 2 -> 3 -> 4</strong>.',
      solution: R`class Node:
    def __init__(self, value):
        self.value = value
        self.next = None

a = Node(1)
b = Node(2)
c = Node(3)
a.next = b
b.next = c
c.next = Node(4)

parts = []
cur = a
while cur:
    parts.append(str(cur.value))
    cur = cur.next
print(" -> ".join(parts))`,
      expect: { in: 'out', re: /1 -> 2 -> 3 -> 4/ } },
    { slug: 'recursion', title: 'Recursion', desc: 'Understand recursion, a function that calls itself on a smaller problem, with a step-by-step call stack animation.',
      body: R`
**Recursion** means a function solves a big problem by calling itself on a smaller version of the same problem. Every recursive function needs two parts:

- a **base case**: the simplest question, answered directly, which stops the chain
- a **recursive case**: the function calls itself with something smaller

@@anim recursion

~~~
def factorial(n):
    if n == 1:          # base case
        return 1
    return n * factorial(n - 1)   # smaller problem
~~~

Without the base case the function would call itself forever.`,
      starter: R`def factorial(n):
    return 1

print(factorial(5))`,
      task: 'Make it really work: if <code>n == 1</code> return 1, otherwise return <code>n * factorial(n - 1)</code>. It should print <strong>120</strong>.',
      solution: R`def factorial(n):
    if n == 1:
        return 1
    return n * factorial(n - 1)

print(factorial(5))`,
      expect: { in: 'out', re: /^120$/m } },
    { slug: 'binary-tree', title: 'Trees and in-order walking', desc: 'Learn binary search trees and walk through them in order, with an animation.',
      body: R`
A **tree** is data shaped like an upside-down tree. The top node is the **root**. In a **binary search tree** every node has at most two children: smaller values go **left**, bigger values go **right**.

@@anim tree

An **in-order walk** visits left, then the node, then right. For a search tree it gives the values **sorted**.

~~~
def inorder(node):
    if node is None:
        return
    inorder(node.left)
    print(node.value)
    inorder(node.right)
~~~

Notice that it uses recursion: each subtree is a smaller tree.`,
      starter: R`class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None

root = Node(8)
root.left = Node(4)
root.right = Node(12)

def inorder(node):
    if node is None:
        return
    print(node.value)

inorder(root)`,
      task: 'Walk left first, then print, then walk right: <code>inorder(node.left)</code>, <code>print(node.value)</code>, <code>inorder(node.right)</code>. It should print <strong>4, 8, 12</strong> on separate lines.',
      solution: R`class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None

root = Node(8)
root.left = Node(4)
root.right = Node(12)

def inorder(node):
    if node is None:
        return
    inorder(node.left)
    print(node.value)
    inorder(node.right)

inorder(root)`,
      expect: { in: 'out', re: /^4\s+8\s+12$/m } },
    { slug: 'graph-bfs', title: 'Graphs and breadth-first search', desc: 'Learn graphs, nodes joined by edges, and visit them level by level with breadth-first search and a queue.',
      body: R`
A **graph** is nodes (dots) joined by edges (lines): cities and roads, people and friendships. We store it as a dictionary: each node maps to its **neighbours**.

~~~
graph = {"A": ["B", "C"], "B": ["D"], "C": [], "D": []}
~~~

**Breadth-first search (BFS)** visits the nearest nodes first. It uses a **queue**: take one node out, add its unseen neighbours to the back.

@@anim graph`,
      starter: R`from collections import deque

graph = {"A": ["B", "C"], "B": ["D"], "C": [], "D": []}

def bfs(start):
    seen = [start]
    queue = deque([start])
    while queue:
        node = queue.popleft()
    return seen

print(bfs("A"))`,
      task: 'Inside the loop, for each neighbour in <code>graph[node]</code> that is not in <code>seen</code>, append it to <code>seen</code> and to <code>queue</code>. It should print <strong>[\'A\', \'B\', \'C\', \'D\']</strong>.',
      solution: R`from collections import deque

graph = {"A": ["B", "C"], "B": ["D"], "C": [], "D": []}

def bfs(start):
    seen = [start]
    queue = deque([start])
    while queue:
        node = queue.popleft()
        for nb in graph[node]:
            if nb not in seen:
                seen.append(nb)
                queue.append(nb)
    return seen

print(bfs("A"))`,
      expect: { in: 'out', re: /\['A', 'B', 'C', 'D'\]/ } }

  ]
};
