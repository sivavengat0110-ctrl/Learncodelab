const R = String.raw;
module.exports = {
  id: 'mathai',
  course: { name: 'Maths for AI', badge: '∑', color: '#CCFBF1', ink: '#134E4A', mode: 'python', lang: 'python', tagline: 'The maths behind AI, made friendly', desc: 'Learn the maths you really need for AI: vectors, dot products, matrices, derivatives and probability. Every idea is run in Python so you can see it work.' },
  order: ['vectors','dot-product','matrices','derivatives','probability'],
  lessons: [
    { slug: 'vectors', title: 'Vectors: lists of numbers', desc: 'Understand vectors, the way AI stores a thing as a list of numbers, and measure their length.',
      body: R`
A **vector** is a list of numbers. AI turns everything (a house, a word, a photo) into vectors. A house could be [[[area, rooms, age]]].

Its **length** is found with Pythagoras: square each number, add, square root.

~~~
import math
v = [3, 4]
print(math.sqrt(3**2 + 4**2))   # 5.0
~~~`,
      starter: R`import math

v = [6, 8]
length = 0
print(length)`,
      task: 'Calculate the length of <code>v</code> and print it. It should print <strong>10.0</strong>.',
      solution: R`import math

v = [6, 8]
length = math.sqrt(v[0]**2 + v[1]**2)
print(length)`,
      expect: { in: 'out', re: /^10\.0$/m } },
    { slug: 'dot-product', title: 'The dot product', desc: 'Learn the dot product, the core operation behind similarity search and every neural network neuron.',
      body: R`
The **dot product** multiplies matching positions and adds them up.

~~~
a = [1, 2, 3]
b = [4, 5, 6]
print(1*4 + 2*5 + 3*6)   # 32
~~~

It measures how much two vectors point the same way. A neuron in a neural network is just a dot product plus a bias.`,
      starter: R`a = [2, 0, 1]
b = [3, 5, 4]
dot = 0
print(dot)`,
      task: 'Compute the dot product of <code>a</code> and <code>b</code> (use <code>sum(x * y for x, y in zip(a, b))</code>). It should print <strong>10</strong>.',
      solution: R`a = [2, 0, 1]
b = [3, 5, 4]
dot = sum(x * y for x, y in zip(a, b))
print(dot)`,
      expect: { in: 'out', re: /^10$/m } },
    { slug: 'matrices', title: 'Matrices', desc: 'See a matrix as a machine that transforms vectors, using NumPy.',
      body: R`
A **matrix** is a grid of numbers. Multiplying a matrix by a vector transforms it. A neural network layer is exactly this.

~~~
import numpy as np
M = np.array([[2, 0], [0, 3]])
v = np.array([1, 1])
print(M @ v)    # [2 3]
~~~

[[@]] is matrix multiplication.`,
      starter: R`import numpy as np

M = np.array([[1, 2], [3, 4]])
v = np.array([1, 1])
result = v
print(result)`,
      task: 'Replace <code>result</code> with <code>M @ v</code>. It should print <strong>[3 7]</strong>.',
      solution: R`import numpy as np

M = np.array([[1, 2], [3, 4]])
v = np.array([1, 1])
result = M @ v
print(result)`,
      expect: { in: 'out', re: /\[3 7\]/ } },
    { slug: 'derivatives', title: 'Derivatives: how AI learns', desc: 'Understand the slope of a function and how gradient descent uses it to learn.',
      body: R`
A **derivative** is the slope of a curve. AI learns by walking downhill on an error curve, in the direction the slope tells it. This is **gradient descent**.

For f(x) = x², the slope is 2x. Step opposite to the slope and x moves towards 0, the lowest point.

~~~
x = 5.0
x = x - 0.1 * (2 * x)
print(x)   # 4.0
~~~`,
      starter: R`x = 5.0
for _ in range(3):
    pass
print(round(x, 2))`,
      task: 'In the loop do <code>x = x - 0.1 * (2 * x)</code>. After 3 steps it should print <strong>2.56</strong>.',
      solution: R`x = 5.0
for _ in range(3):
    x = x - 0.1 * (2 * x)
print(round(x, 2))`,
      expect: { in: 'out', re: /^2\.56$/m } },
    { slug: 'probability', title: 'Probability', desc: 'Learn probability basics and how a model turns scores into probabilities with softmax.',
      body: R`
Probability is a number from 0 to 1 for how likely something is. A classifier ends with **softmax**, which turns raw scores into probabilities that add up to 1.

~~~
import math
scores = [2.0, 1.0]
exps = [math.exp(s) for s in scores]
total = sum(exps)
print([round(e / total, 2) for e in exps])   # [0.73, 0.27]
~~~`,
      starter: R`import math

scores = [1.0, 1.0, 1.0]
exps = [math.exp(s) for s in scores]
total = 0
print([round(e / total, 2) for e in exps])`,
      task: 'Set <code>total = sum(exps)</code>. Equal scores give equal chances: <strong>[0.33, 0.33, 0.33]</strong>.',
      solution: R`import math

scores = [1.0, 1.0, 1.0]
exps = [math.exp(s) for s in scores]
total = sum(exps)
print([round(e / total, 2) for e in exps])`,
      expect: { in: 'out', re: /\[0\.33, 0\.33, 0\.33\]/ } }
  ]
};
