const R = String.raw;
module.exports = {
  id: 'ai-basics',
  course: { name: 'AI & Machine Learning', tagline: 'From chatbots to machine learning, step by step', desc: 'Learn how AI and machine learning really work. You will build a chatbot, a word model, a regression, a classifier and a tiny neuron in Python, right in your browser.' },
  order: ['rule-based-bot','counting-words','writing-better-prompts','how-llms-predict-next-word','mean-and-data','what-is-machine-learning','linear-regression','gradient-descent','knn-classifier','train-test-split-accuracy','neuron-perceptron','neural-network-layers','softmax-temperature','sklearn-first-model','agent-tool-loop','llm-api-request'],
  solutions: {
    'rule-based-bot': 'def reply(message):\n    message = message.lower()\n    if "hello" in message:\n        return "Hi there!"\n    if "bye" in message:\n        return "See you soon!"\n    if "thanks" in message:\n        return "You are welcome!"\n    return "Sorry, I do not know that yet."\n\nfor text in ["Hello", "Bye", "Thanks a lot"]:\n    print(text, "->", reply(text))',
    'counting-words': 'from collections import Counter\n\ntext = "the cat sat on the mat and the dog sat on the rug"\nwords = text.split()\nprint("Total words:", len(words))\nprint(Counter(words).most_common(2))',
    'writing-better-prompts': 'prompt = "Act as a friendly teacher. Write 5 bullet points for kids about dogs."\nlow = prompt.lower()\n\nchecks = {\n    "role": "act as" in low,\n    "task": "write" in low or "explain" in low,\n    "context": "for" in low,\n    "format": "bullet" in low or "words" in low,\n}\nscore = sum(checks.values())\nprint(checks)\nprint("Score:", score, "/ 4")'
  },
  lessons: [
    { slug: 'how-llms-predict-next-word', title: 'How language models predict the next word', desc: 'Understand the core idea behind ChatGPT-style AI by building a tiny next-word predictor that counts which word follows which.',
      body: R`
Large language models (LLMs) look huge, but the core job is simple: **given the words so far, guess the next word.** They repeat this guess again and again to write a whole reply.

A real model uses billions of numbers. We can see the same idea with a tiny version that just **counts** which word follows which in some example text.

~~~
text = "i love python i love code i love python"
words = text.split()
follow = {}
for a, b in zip(words, words[1:]):
    follow.setdefault(a, []).append(b)
print(follow["love"])    # ['python', 'code', 'python']
~~~

After "love", the word "python" appeared twice and "code" once, so "python" is the most likely next word.

## Tokens
Real models do not read whole words. They read small pieces called **tokens**, such as "learn" and "ing". Each token is turned into numbers, and the model learns patterns between those numbers.`,
      starter: 'text = "i love python i love code i love python"\nwords = text.split()\nfollow = {}\nfor a, b in zip(words, words[1:]):\n    follow.setdefault(a, []).append(b)\n\nword = "i"\noptions = follow[word]\nbest = max(set(options), key=options.count)\nprint(f"After \'{word}\' comes: {best}")',
      task: 'Change <code>word</code> so the model predicts the word after <strong>love</strong>. It should print <strong>After \'love\' comes: python</strong>.',
      solution: 'text = "i love python i love code i love python"\nwords = text.split()\nfollow = {}\nfor a, b in zip(words, words[1:]):\n    follow.setdefault(a, []).append(b)\n\nword = "love"\noptions = follow[word]\nbest = max(set(options), key=options.count)\nprint(f"After \'{word}\' comes: {best}")',
      expect: { in: 'out', re: /After 'love' comes: python/ } },
    { slug: 'mean-and-data', title: 'Data basics: mean and median', desc: 'Learn the two most common ways to summarise numbers, the mean and the median, and why data skills come before machine learning.',
      body: R`
Machine learning is learning from **data**, so we need a few data basics first.

- The **mean** is the average: add everything, divide by how many.
- The **median** is the middle value after sorting. It is not pulled around by one huge number.

~~~
data = [4, 8, 15, 16, 23, 42]
mean = sum(data) / len(data)
print(mean)                      # 18.0

s = sorted(data)
mid = len(s) // 2
if len(s) % 2 == 0:
    median = (s[mid - 1] + s[mid]) / 2
else:
    median = s[mid]
print(median)                    # 19.5
~~~

If one salary in a village is 100 crore, the mean jumps but the median stays honest. Good data scientists check both.`,
      starter: 'data = [4, 8, 15, 16, 23, 42]\nmean = sum(data) / len(data)\nprint(mean)',
      task: 'After printing the mean, also print the <strong>median</strong> on the next line. For this data it is <strong>15.5</strong> after the mean 18.0? Check your maths: the two middle values are 15 and 16.',
      solution: 'data = [4, 8, 15, 16, 23, 42]\nmean = sum(data) / len(data)\nprint(mean)\ns = sorted(data)\nmid = len(s) // 2\nprint((s[mid - 1] + s[mid]) / 2)',
      expect: { in: 'out', re: /^\s*18(\.0)?\s+15\.5\s*$/ } },
    { slug: 'what-is-machine-learning', title: 'What is machine learning?', desc: 'See the difference between writing rules yourself and letting a program learn the rule from example data.',
      body: R`
Normal programming: **you** write the rules.
Machine learning: you give **examples**, and the program finds the rules.

Imagine we want to know if a day is "hot". Instead of deciding the temperature limit ourselves, we show the computer labelled examples (0 = not hot, 1 = hot) and let it try every possible limit and keep the best one.

~~~
data = [(10, 0), (15, 0), (20, 0), (28, 1), (32, 1), (35, 1)]
best, best_score = 0, -1
for t in range(0, 50):
    score = sum(1 for temp, label in data if (temp >= t) == bool(label))
    if score > best_score:
        best, best_score = t, score
print("learned threshold:", best)
~~~

That small loop is machine learning in its simplest form: **data in, rule out**. Real models learn far more complex rules, but the idea is the same.`,
      starter: 'data = [(10, 0), (15, 0), (20, 0), (28, 1), (32, 1), (35, 1)]\nbest, best_score = 0, -1\nfor t in range(0, 50):\n    score = sum(1 for temp, label in data if (temp >= t) == bool(label))\n    if score > best_score:\n        best, best_score = t, score\nprint("learned threshold:", best)',
      task: 'Add one more example, <code>(22, 0)</code>, to the data list. The program should now learn a new threshold: <strong>learned threshold: 23</strong>.',
      solution: 'data = [(10, 0), (15, 0), (20, 0), (22, 0), (28, 1), (32, 1), (35, 1)]\nbest, best_score = 0, -1\nfor t in range(0, 50):\n    score = sum(1 for temp, label in data if (temp >= t) == bool(label))\n    if score > best_score:\n        best, best_score = t, score\nprint("learned threshold:", best)',
      expect: { in: 'out', re: /learned threshold:\s*23\b/ } },
    { slug: 'linear-regression', title: 'Linear regression', desc: 'Fit a straight line to data and predict numbers, the first real machine learning model, built from scratch in Python.',
      body: R`
**Regression** means predicting a number, such as a house price from its size. The simplest model is a straight line: [[y = slope * x + intercept]].

The best line has a known formula:

~~~
xs = [1, 2, 3, 4, 5]
ys = [3, 5, 7, 9, 11]
n = len(xs)
mx = sum(xs) / n
my = sum(ys) / n
slope = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
intercept = my - slope * mx
print(f"slope: {slope:.1f}")
print(f"intercept: {intercept:.1f}")
print("prediction for x=10:", slope * 10 + intercept)
~~~

Here the data follows y = 2x + 1, so the slope is 2 and the intercept is 1. Once we have the line, we can predict for new values of x.`,
      starter: 'xs = [1, 2, 3, 4, 5]\nys = [3, 5, 7, 9, 11]\nn = len(xs)\nmx = sum(xs) / n\nmy = sum(ys) / n\nslope = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)\nintercept = my - slope * mx\nprint(f"slope: {slope:.1f}")',
      task: 'Change <code>ys</code> to <code>[4, 7, 10, 13, 16]</code> so the line is steeper. It should print <strong>slope: 3.0</strong>.',
      solution: 'xs = [1, 2, 3, 4, 5]\nys = [4, 7, 10, 13, 16]\nn = len(xs)\nmx = sum(xs) / n\nmy = sum(ys) / n\nslope = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)\nintercept = my - slope * mx\nprint(f"slope: {slope:.1f}")',
      expect: { in: 'out', re: /slope:\s*3(\.0)?\b/ } },
    { slug: 'gradient-descent', title: 'Gradient descent: how models learn', desc: 'See how a model improves step by step by moving its weight downhill to reduce error, the engine behind neural networks.',
      body: R`
How does a model find the best number without a formula? It **starts with a guess and improves it in small steps.**

1. Make a prediction with the current weight [[w]].
2. Measure the **error** (how wrong it is).
3. Work out which direction reduces the error. That direction is the **gradient**.
4. Move [[w]] a little in that direction. The size of the step is the **learning rate**.
5. Repeat many times.

~~~
xs = [1, 2, 3, 4]
ys = [2, 4, 6, 8]
w = 0.0
lr = 0.01
for step in range(500):
    grad = sum(2 * (w * x - y) * x for x, y in zip(xs, ys)) / len(xs)
    w = w - lr * grad
print(f"w = {w:.2f}")
~~~

The data follows y = 2x, and the loop discovers w = 2. This same loop, with millions of weights, is how neural networks and LLMs are trained.`,
      starter: 'xs = [1, 2, 3, 4]\nys = [2, 4, 6, 8]\nw = 0.0\nlr = 0.01\nfor step in range(500):\n    grad = sum(2 * (w * x - y) * x for x, y in zip(xs, ys)) / len(xs)\n    w = w - lr * grad\nprint(f"w = {w:.2f}")',
      task: 'Change <code>ys</code> to <code>[3, 6, 9, 12]</code>. The model should learn <strong>w = 3.00</strong>.',
      solution: 'xs = [1, 2, 3, 4]\nys = [3, 6, 9, 12]\nw = 0.0\nlr = 0.01\nfor step in range(500):\n    grad = sum(2 * (w * x - y) * x for x, y in zip(xs, ys)) / len(xs)\n    w = w - lr * grad\nprint(f"w = {w:.2f}")',
      expect: { in: 'out', re: /w\s*=\s*3\.00/ } },
    { slug: 'knn-classifier', title: 'Classification with k-nearest neighbours', desc: 'Build a classifier that labels new points by looking at the closest known examples, written from scratch in Python.',
      body: R`
**Classification** means predicting a category, such as spam or not spam. The k-nearest neighbours (kNN) idea is very human: *to label something new, look at the closest examples you already know and take a vote.*

~~~
points = [((1, 1), "A"), ((1, 2), "A"), ((5, 5), "B"), ((6, 5), "B")]

def knn(q, k=3):
    near = sorted(points, key=lambda p: (p[0][0] - q[0]) ** 2 + (p[0][1] - q[1]) ** 2)[:k]
    labels = [label for _, label in near]
    return max(set(labels), key=labels.count)

print(knn((1, 1.5)))
~~~

Steps: measure distance to every known point, sort, keep the [[k]] closest, and pick the label that appears most.`,
      starter: 'points = [((1, 1), "A"), ((1, 2), "A"), ((5, 5), "B"), ((6, 5), "B")]\n\ndef knn(q, k=3):\n    near = sorted(points, key=lambda p: (p[0][0] - q[0]) ** 2 + (p[0][1] - q[1]) ** 2)[:k]\n    labels = [label for _, label in near]\n    return max(set(labels), key=labels.count)\n\nqueries = [(1, 1.5), (5.5, 5)]\nprint(" ".join(knn(q) for q in queries))',
      task: 'Add the point <code>(4, 4)</code> to the <code>queries</code> list. The output should become <strong>A B B</strong>.',
      solution: 'points = [((1, 1), "A"), ((1, 2), "A"), ((5, 5), "B"), ((6, 5), "B")]\n\ndef knn(q, k=3):\n    near = sorted(points, key=lambda p: (p[0][0] - q[0]) ** 2 + (p[0][1] - q[1]) ** 2)[:k]\n    labels = [label for _, label in near]\n    return max(set(labels), key=labels.count)\n\nqueries = [(1, 1.5), (5.5, 5), (4, 4)]\nprint(" ".join(knn(q) for q in queries))',
      expect: { in: 'out', re: /^\s*A B B\s*$/ } },
    { slug: 'train-test-split-accuracy', title: 'Train, test and accuracy', desc: 'Learn why we keep some data hidden for testing, and how to measure how good a model is with accuracy.',
      body: R`
A model can memorise its practice data and still fail on new data. To be honest about quality we split the data:

- **Training set**: used to learn.
- **Test set**: kept hidden, used only to check the result.

The simplest score is **accuracy**: the share of predictions that were right.

~~~
data = [(1, 0), (2, 0), (2.5, 0), (3, 1), (3.5, 1), (4, 1), (5, 1), (6, 1)]
threshold = 5

correct = 0
for hours, passed in data:
    prediction = 1 if hours >= threshold else 0
    if prediction == passed:
        correct += 1
accuracy = correct / len(data) * 100
print(f"accuracy: {accuracy:.0f}%")
~~~

This is a rule that says "students who study at least [[threshold]] hours pass". Accuracy is 62%. Can you find a better threshold?`,
      starter: 'data = [(1, 0), (2, 0), (2.5, 0), (3, 1), (3.5, 1), (4, 1), (5, 1), (6, 1)]\nthreshold = 5\n\ncorrect = 0\nfor hours, passed in data:\n    prediction = 1 if hours >= threshold else 0\n    if prediction == passed:\n        correct += 1\naccuracy = correct / len(data) * 100\nprint(f"accuracy: {accuracy:.0f}%")',
      task: 'Change <code>threshold</code> to the best value so the accuracy becomes <strong>100%</strong>.',
      solution: 'data = [(1, 0), (2, 0), (2.5, 0), (3, 1), (3.5, 1), (4, 1), (5, 1), (6, 1)]\nthreshold = 3\n\ncorrect = 0\nfor hours, passed in data:\n    prediction = 1 if hours >= threshold else 0\n    if prediction == passed:\n        correct += 1\naccuracy = correct / len(data) * 100\nprint(f"accuracy: {accuracy:.0f}%")',
      expect: { in: 'out', re: /accuracy:\s*100%/ } },
    { slug: 'neuron-perceptron', title: 'A single neuron', desc: 'Build the smallest neural network, one artificial neuron with weights and a bias, and teach it the AND rule by hand.',
      body: R`
Neural networks are made of tiny units called **neurons**. A neuron does three things:

1. Multiply each input by a **weight**.
2. Add them up, plus a **bias**.
3. If the total is above 0, output 1. Otherwise output 0.

~~~
def neuron(a, b, w1, w2, bias):
    total = a * w1 + b * w2 + bias
    return 1 if total > 0 else 0

for a in (0, 1):
    for b in (0, 1):
        print(a, b, "->", neuron(a, b, 1, 1, 0))
~~~

With these numbers the neuron acts like OR. Weights and bias are what a network *learns*. GPT-style models are the same idea with billions of weights.`,
      starter: 'def neuron(a, b, w1, w2, bias):\n    total = a * w1 + b * w2 + bias\n    return 1 if total > 0 else 0\n\nfor a in (0, 1):\n    for b in (0, 1):\n        print(a, b, "->", neuron(a, b, 1, 1, 0))',
      task: 'Change the <strong>bias</strong> so the neuron behaves like AND: only <code>1 1</code> gives 1. Hint: the bias must be negative, between -2 and -1.',
      solution: 'def neuron(a, b, w1, w2, bias):\n    total = a * w1 + b * w2 + bias\n    return 1 if total > 0 else 0\n\nfor a in (0, 1):\n    for b in (0, 1):\n        print(a, b, "->", neuron(a, b, 1, 1, -1.5))',
      expect: { in: 'out', re: /0 1 -> 0\s+1 0 -> 0\s+1 1 -> 1/ } },
    { slug: 'neural-network-layers', title: 'A neural network with layers', desc: 'Connect neurons into a layer, add ReLU, and run a forward pass through a tiny two layer neural network in plain Python.',
      body: R`
One neuron is small. A **neural network** joins many neurons in **layers**. Numbers flow from the input layer, through a **hidden layer**, to the output. This trip is called the **forward pass**.

@@anim neural-net

~~~
def relu(x):
    return max(0, x)

x = [1, 2]
W1 = [[1, -1], [1, 1]]     # input -> hidden weights
w2 = [0.5, 0.5]            # hidden -> output weights

hidden = []
for j in range(2):
    total = sum(x[i] * W1[i][j] for i in range(2))
    hidden.append(relu(total))

out = sum(h * w for h, w in zip(hidden, w2))
print(f"output: {out}")
~~~

[[relu]] is an **activation function**: it keeps positive numbers and turns negatives into 0. Without activations, many layers would collapse into one straight line. Training means adjusting [[W1]] and [[w2]] with gradient descent, just like you did earlier, but for thousands or billions of weights.`,
      starter: 'def relu(x):\n    return max(0, x)\n\nx = [1, 2]\nW1 = [[1, -1], [1, 1]]\nw2 = [0.5, 0.5]\n\nhidden = []\nfor j in range(2):\n    total = sum(x[i] * W1[i][j] for i in range(2))\n    hidden.append(relu(total))\n\nout = sum(h * w for h, w in zip(hidden, w2))\nprint(f"output: {out}")',
      task: 'Change <code>w2</code> to <code>[1.0, 0.0]</code> so only the first hidden neuron counts. The output should be <strong>3.0</strong>.',
      solution: 'def relu(x):\n    return max(0, x)\n\nx = [1, 2]\nW1 = [[1, -1], [1, 1]]\nw2 = [1.0, 0.0]\n\nhidden = []\nfor j in range(2):\n    total = sum(x[i] * W1[i][j] for i in range(2))\n    hidden.append(relu(total))\n\nout = sum(h * w for h, w in zip(hidden, w2))\nprint(f"output: {out}")',
      expect: { in: 'out', re: /output:\s*3\.0/ } },
    { slug: 'softmax-temperature', title: 'Softmax and temperature', desc: 'See how a language model turns scores into probabilities with softmax, and how temperature makes answers safer or more creative.',
      body: R`
A language model gives every possible next token a raw score (a **logit**). **Softmax** turns scores into probabilities that add up to 1.

~~~
import math

def softmax(scores, temperature=1.0):
    exps = [math.exp(s / temperature) for s in scores]
    total = sum(exps)
    return [e / total for e in exps]

p = softmax([2.0, 1.0, 0.1], temperature=1.0)
print(f"top: {max(p):.2f}")
~~~

**Temperature** divides the scores first:

- **Low temperature** (like 0.2): the best token gets a much bigger share, so answers are focused and repeatable.
- **High temperature** (like 1.5): probabilities flatten, so answers are more varied and creative, and riskier.

That is exactly what the "temperature" setting in AI tools does.`,
      starter: 'import math\n\ndef softmax(scores, temperature=1.0):\n    exps = [math.exp(s / temperature) for s in scores]\n    total = sum(exps)\n    return [e / total for e in exps]\n\ntemperature = 1.0\np = softmax([2.0, 1.0, 0.1], temperature)\nprint(f"top: {max(p):.2f}")',
      task: 'Set <code>temperature = 0.5</code>. The top probability should grow to <strong>top: 0.86</strong>.',
      solution: 'import math\n\ndef softmax(scores, temperature=1.0):\n    exps = [math.exp(s / temperature) for s in scores]\n    total = sum(exps)\n    return [e / total for e in exps]\n\ntemperature = 0.5\np = softmax([2.0, 1.0, 0.1], temperature)\nprint(f"top: {max(p):.2f}")',
      expect: { in: 'out', re: /top:\s*0\.86/ } },
    { slug: 'agent-tool-loop', title: 'AI agents: the tool loop', desc: 'Understand how AI agents use tools by building a small loop where a plan picks a tool, runs it and reads the result.',
      body: R`
A plain chatbot only talks. An **agent** can also **act**, by calling tools such as a calculator, a search or a database.

The loop is simple:

1. The model decides which tool to call and with what inputs.
2. Your code runs the tool.
3. The result goes back to the model.
4. Repeat until the task is done.

Below, a fixed plan plays the part of the model, so you can see the loop clearly.

~~~
tools = {
    "add": lambda a, b: a + b,
}
plan = [("add", 2, 3)]

for name, *args in plan:
    result = tools[name](*args)
    print(f"{name} -> {result}")
~~~

Real agents let the model write the plan. Two safety rules matter: only allow tools from your list, and ask a human before risky actions like deleting or paying.`,
      starter: 'tools = {\n    "add": lambda a, b: a + b,\n}\nplan = [("add", 2, 3)]\n\nfor name, *args in plan:\n    result = tools[name](*args)\n    print(f"{name} -> {result}")',
      task: 'Add a <code>"multiply"</code> tool, and add <code>("multiply", 4, 5)</code> to the plan. You should see <strong>multiply -> 20</strong>.',
      solution: 'tools = {\n    "add": lambda a, b: a + b,\n    "multiply": lambda a, b: a * b,\n}\nplan = [("add", 2, 3), ("multiply", 4, 5)]\n\nfor name, *args in plan:\n    result = tools[name](*args)\n    print(f"{name} -> {result}")',
      expect: { in: 'out', re: /add -> 5\s+multiply -> 20/ } },
    { slug: 'llm-api-request', title: 'Calling an LLM API', desc: 'Learn what a chat request to a language model API looks like: model, messages, temperature, and why API keys must stay on the server.',
      body: R`
Apps talk to an LLM by sending an HTTP request with a JSON body. Almost every provider uses the same shape:

~~~
import json

request = {
    "model": "model-name-here",
    "messages": [
        {"role": "system", "content": "You are a helpful tutor."},
        {"role": "user", "content": "Explain recursion in one sentence."}
    ],
    "temperature": 0.9,
    "max_tokens": 100
}
print(json.dumps(request))
~~~

- [[messages]] is the conversation. Roles are **system** (rules), **user** and **assistant**.
- [[temperature]] controls creativity (see the last lesson).
- [[max_tokens]] limits the answer length, and the cost.

**Never put your API key in browser code.** Anyone can read it. Keep the key on your server and let the browser talk to your server. This page does not call a real model because that needs a secret key.`,
      starter: 'import json\n\nrequest = {\n    "model": "model-name-here",\n    "messages": [\n        {"role": "user", "content": "Explain recursion in one sentence."}\n    ],\n    "temperature": 0.9,\n    "max_tokens": 100\n}\nprint(json.dumps(request))',
      task: 'You want the same answer every time. Set <code>temperature</code> to <strong>0</strong>.',
      solution: 'import json\n\nrequest = {\n    "model": "model-name-here",\n    "messages": [\n        {"role": "user", "content": "Explain recursion in one sentence."}\n    ],\n    "temperature": 0,\n    "max_tokens": 100\n}\nprint(json.dumps(request))',
      expect: { in: 'out', re: /"temperature":\s*0,/ } },
    { slug: 'sklearn-first-model', title: 'Your first scikit-learn model', desc: 'Use scikit-learn, the standard Python machine learning library, to train a model and make a prediction in three lines.',
      body: R`
You have built models by hand. In real projects people use **scikit-learn**, which gives you tested models with the same three steps every time:

1. Create the model.
2. [[fit]] it on data.
3. [[predict]] on new data.

~~~
from sklearn.linear_model import LinearRegression

X = [[1], [2], [3], [4]]
y = [2, 4, 6, 8]

model = LinearRegression()
model.fit(X, y)
print(round(float(model.predict([[10]])[0]), 1))
~~~

[[X]] is a list of rows, one per example, which is why each number sits in its own brackets. The first time you run this, the editor downloads scikit-learn, which can take a little while.`,
      starter: 'from sklearn.linear_model import LinearRegression\n\nX = [[1], [2], [3], [4]]\ny = [2, 4, 6, 8]\n\nmodel = LinearRegression()\nmodel.fit(X, y)\nprint(round(float(model.predict([[10]])[0]), 1))',
      task: 'Change <code>y</code> to <code>[3, 6, 9, 12]</code>. The prediction for 10 should become <strong>30.0</strong>.',
      solution: 'from sklearn.linear_model import LinearRegression\n\nX = [[1], [2], [3], [4]]\ny = [3, 6, 9, 12]\n\nmodel = LinearRegression()\nmodel.fit(X, y)\nprint(round(float(model.predict([[10]])[0]), 1))',
      expect: { in: 'out', re: /^\s*30(\.0)?\s*$/ } }
  ]
};
