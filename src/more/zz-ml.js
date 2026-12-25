// Charts, Polars, PyTorch, TensorFlow, Transformers and OpenCV
const R = String.raw;
module.exports = [
{
  id: 'data',
  course: { tagline: 'Clean and explore data like a data scientist' },
  lessons: [
    { slug: 'polars', title: 'Polars: a faster table library', desc: 'Learn Polars, a fast alternative to Pandas, with select, filter and group_by expressions.',
      mode: 'remote', runtime: 'none',
      body: R`
**Polars** is a table library like Pandas, written in Rust. It uses all the cores of your computer, so it is much quicker on big files.

~~~
import polars as pl

df = pl.DataFrame({"city": ["Chennai", "Madurai", "Chennai"], "marks": [82, 67, 91]})

print(df.filter(pl.col("marks") > 70))
print(df.group_by("city").agg(pl.col("marks").mean()).sort("city"))
~~~

The main idea is the **expression**: [[pl.col("marks")]] means "the marks column", and you say what to do with it.

[[df[df.marks > 70]]] in Pandas becomes [[df.filter(pl.col("marks") > 70)]] in Polars.

Use Pandas for small data and because so many tools expect it. Use Polars when files get large or your code feels slow.`,
      quiz: { q: 'What does pl.col("marks") mean?', o: ['The marks column, ready to work with', 'Delete the marks column', 'Load a file called marks'], a: 0, why: 'It is an expression. You add what to do with it, such as > 70 or .mean().' },
      starter: R`import polars as pl

df = pl.DataFrame({"city": ["Chennai", "Madurai", "Chennai"], "marks": [82, 67, 91]})
print(df)`,
      task: 'Print only the rows with marks above 70: <code>df.filter(pl.col("marks") &gt; 70)</code>.',
      solution: R`import polars as pl

df = pl.DataFrame({"city": ["Chennai", "Madurai", "Chennai"], "marks": [82, 67, 91]})
print(df.filter(pl.col("marks") > 70))`,
      expect: { in: 'code', re: /df\.filter\(\s*pl\.col\(\s*["']marks["']\s*\)\s*>\s*70\s*\)/ } }
  ]
},
{
  id: 'dataviz',
  course: { name: 'Charts with Matplotlib and Seaborn', badge: 'Plt', mode: 'python', lang: 'python', tagline: 'Turn numbers into pictures', desc: 'Learn to draw line, bar, scatter and histogram charts in Python with Matplotlib and Seaborn. Your charts appear right on the page.' },
  order: ['first-chart', 'bar-and-labels', 'histogram-scatter', 'training-curves', 'seaborn'],
  lessons: [
    { slug: 'first-chart', title: 'Your first line chart', desc: 'Draw a line chart in Python with Matplotlib and see it in your browser.',
      body: R`
A chart shows in one second what a table hides. **Matplotlib** is the main chart library for Python.

~~~
import matplotlib.pyplot as plt

days = [1, 2, 3, 4, 5]
visits = [10, 14, 9, 20, 26]

plt.plot(days, visits)
plt.show()
~~~

[[plt.plot(x, y)]] draws a line. The first list goes along the bottom, the second goes up the side. The two lists must have the same length.

Press Run and your chart appears under the code. The first run takes a little longer, because the chart library has to load.`,
      quiz: { q: 'In plt.plot(a, b), which list goes along the bottom?', o: ['a', 'b', 'Both'], a: 0, why: 'The first list is x (across), the second is y (up).' },
      starter: R`import matplotlib.pyplot as plt

days = [1, 2, 3, 4, 5]
visits = [10, 14, 9, 20, 26]

plt.plot(days, visits)
plt.show()`,
      task: 'Add a dot at each point with <code>marker="o"</code> inside <code>plt.plot(...)</code>, and give the chart a title with <code>plt.title("Visits per day")</code>.',
      solution: R`import matplotlib.pyplot as plt

days = [1, 2, 3, 4, 5]
visits = [10, 14, 9, 20, 26]

plt.plot(days, visits, marker="o")
plt.title("Visits per day")
plt.show()`,
      expect: { in: 'code', re: /marker\s*=\s*["']o["'][\s\S]*plt\.title\(\s*["']Visits per day["']\s*\)/ } },
    { slug: 'bar-and-labels', title: 'Bar charts and labels', desc: 'Compare groups with a bar chart and add axis labels so people understand it.',
      body: R`
Use **bars** to compare separate things, and a **line** for something that changes over time.

~~~
plt.bar(["HTML", "CSS", "Python"], [40, 25, 60])
plt.ylabel("Learners")
plt.title("Learners per course")
plt.show()
~~~

A chart without labels makes people guess. Always say what the numbers are and in which unit.

[[plt.barh]] draws the bars sideways, which is easier to read when the names are long.`,
      quiz: { q: 'You want to compare sales of four shops. Which chart fits best?', o: ['Bar chart', 'Line chart', 'Histogram'], a: 0, why: 'The shops are separate things, so bars are clearest. Lines are for change over time.' },
      starter: R`import matplotlib.pyplot as plt

courses = ["HTML", "CSS", "Python"]
learners = [40, 25, 60]

plt.plot(courses, learners)
plt.show()`,
      task: 'A line is wrong here. Change it to <code>plt.bar(courses, learners)</code> and add <code>plt.ylabel("Learners")</code>.',
      solution: R`import matplotlib.pyplot as plt

courses = ["HTML", "CSS", "Python"]
learners = [40, 25, 60]

plt.bar(courses, learners)
plt.ylabel("Learners")
plt.show()`,
      expect: { in: 'code', re: /plt\.bar\(\s*courses\s*,\s*learners[\s\S]*plt\.ylabel\(\s*["']Learners["']\s*\)/ } },
    { slug: 'histogram-scatter', title: 'Histograms and scatter plots', desc: 'See how data is spread with a histogram and how two values relate with a scatter plot.',
      body: R`
Look at your data before you train any model on it. Two charts help the most:

- A **histogram** shows how values are spread: which are common and which are rare
- A **scatter plot** puts one dot per item and shows whether two values move together

~~~
plt.hist(marks, bins=5)
plt.scatter(hours, marks)
~~~

[[bins]] is the number of groups in a histogram. Dots that climb from left to right mean "more of this goes with more of that". That does not prove one causes the other.`,
      quiz: { q: 'Which chart shows whether two values move together?', o: ['Scatter plot', 'Histogram', 'Pie chart'], a: 0, why: 'Each dot has both values, so you can see the pattern.' },
      starter: R`import matplotlib.pyplot as plt

hours = [1, 2, 3, 4, 5, 6, 7]
marks = [35, 42, 50, 58, 66, 70, 81]

plt.hist(marks, bins=5)
plt.show()`,
      task: 'Show how hours and marks move together: use <code>plt.scatter(hours, marks)</code> instead of the histogram, with <code>plt.xlabel("Hours")</code>.',
      solution: R`import matplotlib.pyplot as plt

hours = [1, 2, 3, 4, 5, 6, 7]
marks = [35, 42, 50, 58, 66, 70, 81]

plt.scatter(hours, marks)
plt.xlabel("Hours")
plt.show()`,
      expect: { in: 'code', re: /plt\.scatter\(\s*hours\s*,\s*marks[\s\S]*plt\.xlabel\(\s*["']Hours["']\s*\)/ } },
    { slug: 'training-curves', title: 'Reading a training chart', desc: 'Plot training and validation loss together and learn to spot overfitting.',
      body: R`
When a model trains, you watch its **loss**: a number that says how wrong it is. Lower is better. You plot two lines:

- **training loss**: on data the model learns from
- **validation loss**: on data it has never seen

~~~
plt.plot(train, label="training")
plt.plot(valid, label="validation")
plt.legend()
~~~

If training loss keeps falling but validation loss starts to **rise**, the model is learning the examples by heart. That is **overfitting**. Stop at the point where the validation line is lowest.

[[plt.legend()]] shows which line is which. It uses the [[label]] of each line.`,
      quiz: { q: 'Training loss falls but validation loss rises. What is happening?', o: ['Overfitting', 'Perfect learning', 'The data is too small to plot'], a: 0, why: 'The model is memorising the training data and getting worse on new data.' },
      starter: R`import matplotlib.pyplot as plt

train = [1.0, 0.7, 0.5, 0.36, 0.27, 0.2]
valid = [1.1, 0.8, 0.62, 0.58, 0.64, 0.75]

plt.plot(train, label="training")
plt.plot(valid, label="validation")
plt.legend()
plt.show()

best = 0
print("best epoch:", best)`,
      task: 'Look at the chart, then let Python find the lowest point: <code>best = valid.index(min(valid))</code>. It should print <strong>best epoch: 3</strong>.',
      solution: R`import matplotlib.pyplot as plt

train = [1.0, 0.7, 0.5, 0.36, 0.27, 0.2]
valid = [1.1, 0.8, 0.62, 0.58, 0.64, 0.75]

plt.plot(train, label="training")
plt.plot(valid, label="validation")
plt.legend()
plt.show()

best = valid.index(min(valid))
print("best epoch:", best)`,
      expect: { in: 'out', re: /best epoch: 3/ } },
    { slug: 'seaborn', title: 'Seaborn: good looks in one line', desc: 'Draw a heatmap and grouped charts from a Pandas table with Seaborn.',
      body: R`
**Seaborn** is built on Matplotlib. It reads Pandas tables directly and looks good without extra work.

~~~
import seaborn as sns
sns.barplot(data=df, x="city", y="marks")
sns.heatmap(table, annot=True)
~~~

[[barplot]] groups the rows for you and shows the **average** of each group.

A **heatmap** colours a grid of numbers. AI engineers use one to draw a **confusion matrix**: how often a model mixed up one class with another. [[annot=True]] writes the numbers in the boxes.`,
      quiz: { q: 'What height does sns.barplot give each bar by default?', o: ['The average of the group', 'The number of rows', 'The biggest value'], a: 0, why: 'barplot averages the rows of each group. Use countplot to count rows.' },
      starter: R`import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

df = pd.DataFrame({
    "city": ["Chennai", "Madurai", "Chennai", "Madurai"],
    "marks": [82, 67, 91, 49],
})

print(df)`,
      task: 'Draw the average marks per city with <code>sns.barplot(data=df, x="city", y="marks")</code>, then <code>plt.show()</code>.',
      solution: R`import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

df = pd.DataFrame({
    "city": ["Chennai", "Madurai", "Chennai", "Madurai"],
    "marks": [82, 67, 91, 49],
})

sns.barplot(data=df, x="city", y="marks")
plt.show()`,
      expect: { in: 'code', re: /sns\.barplot\(\s*data\s*=\s*df\s*,\s*x\s*=\s*["']city["']\s*,\s*y\s*=\s*["']marks["']/ } }
  ]
},
{
  id: 'pytorch',
  course: { name: 'PyTorch', badge: 'Pt', mode: 'remote', runtime: 'none', file: 'main.py', lang: 'python', tagline: 'Build and train neural networks', desc: 'Learn PyTorch, the most used library for deep learning: tensors, automatic gradients, layers, the training loop and saving a model.' },
  order: ['tensors', 'autograd', 'layers', 'training-loop', 'save-and-gpu'],
  lessons: [
    { slug: 'tensors', title: 'Tensors', desc: 'Create PyTorch tensors, do maths on them and understand shapes.',
      body: R`
A **tensor** is a box of numbers, like a NumPy array. A single number, a list, a table and a photo can all be tensors.

~~~
import torch

a = torch.tensor([1.0, 2.0, 3.0])
b = torch.tensor([4.0, 5.0, 6.0])
print(a + b)        # tensor([5., 7., 9.])
print(a.shape)      # torch.Size([3])
~~~

The **shape** tells you how many numbers there are in each direction. A colour photo of 224 by 224 dots has shape [[(3, 224, 224)]]: red, green and blue.

Most errors in deep learning are shape errors, so print [[x.shape]] often. The [[@]] sign multiplies matrices, as you saw in Maths for AI.

Two things make tensors special: they can run on a graphics card (GPU), and PyTorch can work out slopes for them. That is the next lesson.`,
      quiz: { q: 'What should you print first when PyTorch gives an error about sizes?', o: ['x.shape', 'x.name', 'x.color'], a: 0, why: 'The shape shows how many numbers there are in each direction, which is what usually does not fit.' },
      starter: R`import torch

a = torch.tensor([1.0, 2.0, 3.0])
b = torch.tensor([4.0, 5.0, 6.0])
print(a + b)`,
      task: 'Print the <strong>dot product</strong> of a and b: <code>print(torch.dot(a, b))</code>. The answer is 1x4 + 2x5 + 3x6 = <strong>32</strong>.',
      solution: R`import torch

a = torch.tensor([1.0, 2.0, 3.0])
b = torch.tensor([4.0, 5.0, 6.0])
print(torch.dot(a, b))`, shows: 'tensor(32.)',
      expect: { in: 'code', re: /print\(\s*(torch\.dot\(\s*a\s*,\s*b\s*\)|a\s*@\s*b)\s*\)/ } },
    { slug: 'autograd', title: 'Autograd: slopes for free', desc: 'Let PyTorch calculate gradients for you with requires_grad and backward.',
      body: R`
A network learns by moving each weight a little in the direction that lowers the loss. To know the direction you need the **slope**, also called the **gradient**. PyTorch works it out for you.

@@anim training

~~~
x = torch.tensor(3.0, requires_grad=True)
y = x ** 2
y.backward()      # work out the slope
print(x.grad)     # tensor(6.)
~~~

The slope of x² is 2x. At x = 3 that is 6. PyTorch remembered each step you did with [[x]] and walked back through them. This is called **backpropagation**.

[[requires_grad=True]] means "remember what happens to this number". Weights in a network have it switched on for you.`,
      quiz: { q: 'What does backward() do?', o: ['Works out the slope for every weight', 'Undoes the last step', 'Loads an older model'], a: 0, why: 'It walks back through the calculation and stores each slope in .grad.' },
      starter: R`import torch

x = torch.tensor(3.0, requires_grad=True)
y = x ** 2
print(x.grad)`,
      task: 'The slope is still empty. Add <code>y.backward()</code> before the print. It then prints <strong>tensor(6.)</strong>.',
      solution: R`import torch

x = torch.tensor(3.0, requires_grad=True)
y = x ** 2
y.backward()
print(x.grad)`, shows: 'tensor(6.)',
      expect: { in: 'code', re: /y\.backward\(\s*\)[\s\S]*print\(\s*x\.grad\s*\)/ } },
    { slug: 'layers', title: 'Layers and models', desc: 'Build a small neural network in PyTorch with nn.Sequential, Linear and ReLU.',
      body: R`
A network is a chain of **layers**. In PyTorch you stack them:

@@anim neural-net

~~~
from torch import nn

model = nn.Sequential(
    nn.Linear(3, 8),   # 3 inputs, 8 neurons
    nn.ReLU(),         # turn negatives into 0
    nn.Linear(8, 1),   # 8 values in, 1 answer out
)
~~~

- [[nn.Linear(in, out)]] multiplies by weights and adds a bias
- [[nn.ReLU()]] lets the network learn curves, not only straight lines
- The **out** of one layer must equal the **in** of the next

Bigger models are often written as a class with a [[forward]] function, but the idea is the same.`,
      quiz: { q: 'After nn.Linear(3, 8), what must the next Linear layer start with?', o: ['8', '3', '1'], a: 0, why: 'The 8 values that come out must fit into the next layer.' },
      starter: R`from torch import nn

model = nn.Sequential(
    nn.Linear(3, 8),
    nn.ReLU(),
)
print(model)`,
      task: 'Finish the network with an output layer: <code>nn.Linear(8, 1)</code> after the ReLU.',
      solution: R`from torch import nn

model = nn.Sequential(
    nn.Linear(3, 8),
    nn.ReLU(),
    nn.Linear(8, 1),
)
print(model)`, shows: 'Sequential(\n  (0): Linear(in_features=3, out_features=8, bias=True)\n  (1): ReLU()\n  (2): Linear(in_features=8, out_features=1, bias=True)\n)',
      expect: { in: 'code', re: /nn\.ReLU\(\s*\)\s*,\s*nn\.Linear\(\s*8\s*,\s*1\s*\)/ } },
    { slug: 'training-loop', title: 'The training loop', desc: 'Write the five step PyTorch training loop: predict, measure, clear, go back, update.',
      body: R`
Every PyTorch project has the same loop in the middle. Learn it once and you can read almost any training code.

~~~
loss_fn = nn.MSELoss()
opt = torch.optim.SGD(model.parameters(), lr=0.01)

for epoch in range(100):
    pred = model(x)            # 1. predict
    loss = loss_fn(pred, y)    # 2. how wrong?
    opt.zero_grad()            # 3. clear old slopes
    loss.backward()            # 4. work out new slopes
    opt.step()                 # 5. move the weights
~~~

- An **epoch** is one pass over the data
- [[lr]] is the **learning rate**: how big each step is. Too big and it jumps around, too small and it takes forever.
- [[zero_grad]] matters because PyTorch adds new slopes to the old ones. Forgetting it is the most common beginner mistake.

To classify things into groups, use [[nn.CrossEntropyLoss()]] instead of [[MSELoss]]. Many people use the [[Adam]] optimiser, which adjusts its step size by itself.`,
      quiz: { q: 'Why call opt.zero_grad() in every round?', o: ['PyTorch adds new slopes to the old ones', 'It sets the weights to zero', 'It saves memory on disk'], a: 0, why: 'Without it the slopes of earlier rounds pile up and push the weights the wrong way.' },
      starter: R`import torch
from torch import nn

x = torch.tensor([[1.0], [2.0], [3.0]])
y = torch.tensor([[2.0], [4.0], [6.0]])

model = nn.Linear(1, 1)
loss_fn = nn.MSELoss()
opt = torch.optim.SGD(model.parameters(), lr=0.05)

for epoch in range(500):
    pred = model(x)
    loss = loss_fn(pred, y)
    # clear, go back, update

print(round(model.weight.item(), 1))`,
      task: 'Replace the comment with the three missing lines: <code>opt.zero_grad()</code>, <code>loss.backward()</code>, <code>opt.step()</code>. The model learns that y is 2 times x.',
      solution: R`import torch
from torch import nn

x = torch.tensor([[1.0], [2.0], [3.0]])
y = torch.tensor([[2.0], [4.0], [6.0]])

model = nn.Linear(1, 1)
loss_fn = nn.MSELoss()
opt = torch.optim.SGD(model.parameters(), lr=0.05)

for epoch in range(500):
    pred = model(x)
    loss = loss_fn(pred, y)
    opt.zero_grad()
    loss.backward()
    opt.step()

print(round(model.weight.item(), 1))`, shows: '2.0',
      expect: { in: 'code', re: /opt\.zero_grad\(\s*\)\s+loss\.backward\(\s*\)\s+opt\.step\(\s*\)/ } },
    { slug: 'save-and-gpu', title: 'Use a GPU, save the model', desc: 'Move a PyTorch model to the GPU, switch to evaluation mode and save its weights.',
      body: R`
A **GPU** does thousands of small sums at once, so training is much faster. Move both the model and the data to it:

~~~
device = "cuda" if torch.cuda.is_available() else "cpu"
model = model.to(device)
x = x.to(device)
~~~

If one is on the GPU and the other is not, you get an error.

Save only the weights, then load them into the same network later:

~~~
torch.save(model.state_dict(), "model.pt")

model.load_state_dict(torch.load("model.pt"))
model.eval()                 # switch off training-only parts
with torch.no_grad():        # no slopes needed, so it is faster
    print(model(x))
~~~

No GPU at home? Google Colab gives you one in the browser, with limits on the free plan. Only load model files from people you trust.`,
      quiz: { q: 'What does torch.no_grad() do?', o: ['Stops tracking slopes, so predictions are faster', 'Deletes the weights', 'Turns off the GPU'], a: 0, why: 'You only need slopes while training.' },
      starter: R`import torch
from torch import nn

model = nn.Linear(3, 1)
device = "cpu"
model = model.to(device)
print(device)`,
      task: 'Use a GPU when there is one: set <code>device = "cuda" if torch.cuda.is_available() else "cpu"</code>.',
      solution: R`import torch
from torch import nn

model = nn.Linear(3, 1)
device = "cuda" if torch.cuda.is_available() else "cpu"
model = model.to(device)
print(device)`, shows: 'cpu\n(or cuda, if your computer has an NVIDIA graphics card)',
      expect: { in: 'code', re: /device\s*=\s*["']cuda["']\s+if\s+torch\.cuda\.is_available\(\s*\)\s+else\s+["']cpu["']/ } }
  ]
},
{
  id: 'tensorflow',
  course: { name: 'TensorFlow and Keras', badge: 'Tf', mode: 'remote', runtime: 'none', file: 'main.py', lang: 'python', tagline: 'Neural networks with less code', desc: 'Learn Keras, the friendly way to build neural networks with TensorFlow: define a model, train it with fit, avoid overfitting and save it.' },
  order: ['first-model', 'compile-and-fit', 'overfitting', 'save-and-serve'],
  lessons: [
    { slug: 'first-model', title: 'Your first Keras model', desc: 'Define a neural network with Keras Sequential and Dense layers.',
      body: R`
**TensorFlow** is Google's library for deep learning. **Keras** is the simple part you write code with.

~~~
import keras
from keras import layers

model = keras.Sequential([
    keras.Input(shape=(3,)),
    layers.Dense(8, activation="relu"),
    layers.Dense(1),
])
model.summary()
~~~

A [[Dense]] layer connects every input to every neuron. You say only how many neurons you want. Keras works out the rest.

**PyTorch or TensorFlow?** The ideas are the same. PyTorch is more common in research and new open models. TensorFlow has strong tools for phones and existing company systems. Keras 3 can even run on top of PyTorch.`,
      quiz: { q: 'What does Dense(8) mean?', o: ['A layer with 8 neurons', 'Train 8 times', 'Use 8 rows of data'], a: 0, why: 'Each of the 8 neurons is connected to every input.' },
      starter: R`import keras
from keras import layers

model = keras.Sequential([
    keras.Input(shape=(3,)),
    layers.Dense(1),
])
print(model.count_params())`,
      task: 'Add a hidden layer <code>layers.Dense(8, activation="relu")</code> before the last layer. The number of weights grows from 4 to <strong>41</strong>.',
      solution: R`import keras
from keras import layers

model = keras.Sequential([
    keras.Input(shape=(3,)),
    layers.Dense(8, activation="relu"),
    layers.Dense(1),
])
print(model.count_params())`,
      expect: { in: 'code', re: /layers\.Dense\(\s*8\s*,\s*activation\s*=\s*["']relu["']\s*\)\s*,\s*layers\.Dense\(\s*1\s*\)/ } },
    { slug: 'compile-and-fit', title: 'Compile, fit, predict', desc: 'Train a Keras model with compile and fit, then use it with predict.',
      body: R`
In Keras the training loop is already written. You need three calls:

~~~
model.compile(optimizer="adam", loss="mse")   # how to learn
model.fit(x, y, epochs=50)                    # learn
model.predict(new_x)                          # use it
~~~

Choose the **loss** for your problem:

- [[mse]] for a number, such as a price
- [[binary_crossentropy]] for yes or no
- [[sparse_categorical_crossentropy]] for one of many groups

[[epochs]] is how many times the model sees all the data. [[verbose=0]] hides the progress lines.`,
      quiz: { q: 'Your model predicts a house price. Which loss fits?', o: ['mse', 'binary_crossentropy', 'accuracy'], a: 0, why: 'A price is a number, so you measure how far off it is.' },
      starter: R`import keras, numpy as np
from keras import layers

x = np.array([[1.0], [2.0], [3.0], [4.0]])
y = np.array([[2.0], [4.0], [6.0], [8.0]])

model = keras.Sequential([keras.Input(shape=(1,)), layers.Dense(1)])
model.compile(optimizer=keras.optimizers.SGD(0.05), loss="mse")

print(model.predict(np.array([[10.0]]), verbose=0).round())`,
      task: 'The model has not learned yet. Before the print, train it with <code>model.fit(x, y, epochs=300, verbose=0)</code>. Then it answers <strong>20</strong> for 10.',
      solution: R`import keras, numpy as np
from keras import layers

x = np.array([[1.0], [2.0], [3.0], [4.0]])
y = np.array([[2.0], [4.0], [6.0], [8.0]])

model = keras.Sequential([keras.Input(shape=(1,)), layers.Dense(1)])
model.compile(optimizer=keras.optimizers.SGD(0.05), loss="mse")
model.fit(x, y, epochs=300, verbose=0)

print(model.predict(np.array([[10.0]]), verbose=0).round())`,
      expect: { in: 'code', re: /model\.fit\(\s*x\s*,\s*y\s*,\s*epochs\s*=\s*\d{2,}[^)]*\)[\s\S]*predict/ } },
    { slug: 'overfitting', title: 'Stop overfitting', desc: 'Use validation data, dropout and early stopping in Keras so your model works on new data.',
      body: R`
A model can learn your examples by heart and still fail on new ones. That is **overfitting**. Three simple tools help:

~~~
layers.Dropout(0.3)      # switch off 30% of neurons at random while training

stop = keras.callbacks.EarlyStopping(patience=3, restore_best_weights=True)
model.fit(x, y, validation_split=0.2, epochs=200, callbacks=[stop])
~~~

- [[validation_split=0.2]] keeps 20% of the data aside to test on
- **Dropout** stops the network from leaning on a few neurons
- **Early stopping** ends the training when the validation loss has not improved for [[patience]] rounds, and goes back to the best weights

More good data helps more than any of these.`,
      quiz: { q: 'What does EarlyStopping(patience=3) do?', o: ['Stops after 3 rounds with no improvement', 'Trains for 3 rounds', 'Waits 3 seconds'], a: 0, why: 'It watches the validation loss and stops when it no longer gets better.' },
      starter: R`import keras
from keras import layers

model = keras.Sequential([
    keras.Input(shape=(3,)),
    layers.Dense(64, activation="relu"),
    layers.Dense(1),
])
print([l.__class__.__name__ for l in model.layers])`,
      task: 'Add <code>layers.Dropout(0.3)</code> between the two Dense layers.',
      solution: R`import keras
from keras import layers

model = keras.Sequential([
    keras.Input(shape=(3,)),
    layers.Dense(64, activation="relu"),
    layers.Dropout(0.3),
    layers.Dense(1),
])
print([l.__class__.__name__ for l in model.layers])`,
      expect: { in: 'code', re: /activation\s*=\s*["']relu["']\s*\)\s*,\s*layers\.Dropout\(\s*0?\.3\s*\)\s*,\s*layers\.Dense\(\s*1\s*\)/ } },
    { slug: 'save-and-serve', title: 'Save and reuse a model', desc: 'Save a trained Keras model to one file and load it in another program.',
      body: R`
Training can take hours, so save the result:

~~~
model.save("price.keras")

# later, in another program
model = keras.models.load_model("price.keras")
model.predict(new_x)
~~~

One [[.keras]] file holds the layers, the weights and the settings.

To let other programs use your model, load it once when your web API starts, not for every request. You will do that in the FastAPI course. For phones and small devices, TensorFlow models can be converted to **LiteRT** (the new name of TensorFlow Lite).`,
      quiz: { q: 'When should a web API load the model?', o: ['Once, when it starts', 'For every request', 'Once a day'], a: 0, why: 'Loading is slow. Keep the model in memory and reuse it.' },
      starter: R`import keras
from keras import layers

model = keras.Sequential([keras.Input(shape=(2,)), layers.Dense(1)])
model.save("price.keras")
print("saved")`,
      task: 'Load it again with <code>again = keras.models.load_model("price.keras")</code> and print <code>again.count_params()</code>. It prints <strong>3</strong> (two weights and one bias).',
      solution: R`import keras
from keras import layers

model = keras.Sequential([keras.Input(shape=(2,)), layers.Dense(1)])
model.save("price.keras")
print("saved")

again = keras.models.load_model("price.keras")
print(again.count_params())`,
      expect: { in: 'code', re: /again\s*=\s*keras\.models\.load_model\(\s*["']price\.keras["']\s*\)[\s\S]*again\.count_params\(\s*\)/ } }
  ]
},
{
  id: 'transformers',
  course: { name: 'Hugging Face Transformers', badge: 'HF', mode: 'remote', runtime: 'none', file: 'main.py', lang: 'python', tagline: 'Run and fine-tune open models', desc: 'Learn to use open AI models from Hugging Face: ready-made pipelines, tokenizers, text generation and fine-tuning with LoRA.' },
  order: ['pipelines', 'attention', 'tokenizers', 'generate-text', 'fine-tuning-lora'],
  lessons: [
    { slug: 'pipelines', title: 'Pipelines: AI in three lines', desc: 'Use a ready-made Hugging Face pipeline to classify text without training anything.',
      body: R`
**Hugging Face** is a website where people share AI models, a bit like GitHub for models. Its **Transformers** library downloads and runs them.

~~~
from transformers import pipeline

classify = pipeline("sentiment-analysis", model="distilbert/distilbert-base-uncased-finetuned-sst-2-english")
print(classify("I love this course"))
# [{'label': 'POSITIVE', 'score': 0.99...}]
~~~

The first run downloads the model, then it is kept on your disk.

Other jobs you can name: [[summarization]], [[text-generation]], [[image-classification]], [[automatic-speech-recognition]].

Always give the model name yourself. Read the **model card** on the website first: it tells you the languages, the limits and the licence. Some models may not be used in paid products.`,
      quiz: { q: 'Where do you check whether a model may be used in a paid product?', o: ['On its model card, under licence', 'In the Python docs', 'You can always use it'], a: 0, why: 'Every model has its own licence. The model card shows it.' },
      starter: R`from transformers import pipeline

classify = pipeline("sentiment-analysis", model="distilbert/distilbert-base-uncased-finetuned-sst-2-english")
print(classify("I love this course"))`,
      task: 'Classify two sentences at once by passing a <strong>list</strong>: <code>["I love this course", "The app keeps crashing"]</code>.',
      solution: R`from transformers import pipeline

classify = pipeline("sentiment-analysis", model="distilbert/distilbert-base-uncased-finetuned-sst-2-english")
print(classify(["I love this course", "The app keeps crashing"]))`, shows: 'One result for each sentence, for example:\n[{\'label\': \'POSITIVE\', \'score\': ...}, {\'label\': \'NEGATIVE\', \'score\': ...}]',
      expect: { in: 'code', re: /classify\(\s*\[\s*["']I love this course["']\s*,\s*["']The app keeps crashing["']\s*\]\s*\)/ } },
    { slug: 'attention', title: 'Attention: the idea behind LLMs', desc: 'Understand attention, the idea inside every transformer and chatbot, with a tiny Python example you can run.',
      mode: 'python',
      body: R`
Read this: "The cat sat on the mat because **it** was tired." You know that "it" is the cat. A **transformer** works this out with **attention**: every word looks at all the other words and decides which ones matter.

@@anim attention

Each word becomes a vector. The model compares vectors with a **dot product** (a high number means "these belong together") and turns the scores into shares that add up to 1 with **softmax**.

~~~
scores = [dot(it, cat), dot(it, mat)]
shares = softmax(scores)      # for example 0.88 and 0.12
~~~

The new meaning of "it" is then a mix: mostly cat, a little mat. A large model repeats this in many layers, with many comparisons side by side. That is what the letters GPT stand for: Generative Pre-trained **Transformer**.`,
      quiz: { q: 'What does attention decide?', o: ['Which other words matter for this word', 'How long the answer is', 'Which language to use'], a: 0, why: 'Each word gives every other word a share, and important words get a bigger share.' },
      starter: R`import math

words = {"cat": [2.0, 1.0], "mat": [0.5, 0.2]}
it = [1.0, 1.0]

def softmax(xs):
    e = [math.exp(x) for x in xs]
    return [x / sum(e) for x in e]

scores = [0, 0]   # compare "it" with each word
shares = softmax(scores)
for w, s in zip(words, shares):
    print(w, round(s, 2))`,
      task: 'Give each word its real score, the dot product with <code>it</code>: <code>scores = [sum(a * b for a, b in zip(it, v)) for v in words.values()]</code>. "cat" should win with <strong>0.91</strong>.',
      solution: R`import math

words = {"cat": [2.0, 1.0], "mat": [0.5, 0.2]}
it = [1.0, 1.0]

def softmax(xs):
    e = [math.exp(x) for x in xs]
    return [x / sum(e) for x in e]

scores = [sum(a * b for a, b in zip(it, v)) for v in words.values()]
shares = softmax(scores)
for w, s in zip(words, shares):
    print(w, round(s, 2))`,
      expect: { in: 'out', re: /cat 0\.91\s+mat 0\.09/ } },
    { slug: 'tokenizers', title: 'Tokenizers', desc: 'See how text becomes token numbers with AutoTokenizer and why it matters for cost and limits.',
      body: R`
A model does not read letters. A **tokenizer** cuts text into pieces called **tokens** and gives each one a number.

~~~
from transformers import AutoTokenizer

tok = AutoTokenizer.from_pretrained("openai-community/gpt2")
print(tok.tokenize("unbelievable"))
print(tok("Hello world")["input_ids"])     # [15496, 995]
print(tok.decode([15496, 995]))            # Hello world
~~~

- Common words are one token, rare words are cut into several
- Models have a limit on how many tokens they can read, called the **context window**
- Paid models charge per token
- Always use the tokenizer that belongs to your model. Another one gives numbers the model does not understand.`,
      quiz: { q: 'Can you use the tokenizer of one model with another model?', o: ['No, each model needs its own', 'Yes, they are all the same', 'Only for English'], a: 0, why: 'The numbers mean different pieces of text in different models.' },
      starter: R`from transformers import AutoTokenizer

tok = AutoTokenizer.from_pretrained("openai-community/gpt2")
ids = tok("Hello world")["input_ids"]
print(ids)`,
      task: 'Turn the numbers back into text: print <code>tok.decode(ids)</code> instead of the numbers.',
      solution: R`from transformers import AutoTokenizer

tok = AutoTokenizer.from_pretrained("openai-community/gpt2")
ids = tok("Hello world")["input_ids"]
print(tok.decode(ids))`, shows: 'Hello world',
      expect: { in: 'code', re: /print\(\s*tok\.decode\(\s*ids\s*\)\s*\)/ } },
    { slug: 'generate-text', title: 'Chat with an open model', desc: 'Load an open chat model with Transformers and generate an answer with a message list.',
      body: R`
You can run a small open chat model on your own computer or in Google Colab:

~~~
from transformers import pipeline

chat = pipeline("text-generation", model="Qwen/Qwen2.5-0.5B-Instruct")

messages = [
    {"role": "system", "content": "Answer in one short sentence."},
    {"role": "user", "content": "What is a token?"},
]
out = chat(messages, max_new_tokens=60)
print(out[0]["generated_text"][-1]["content"])
~~~

- **system** sets the rules, **user** is the question. The model adds an **assistant** message.
- [[max_new_tokens]] limits the length of the answer
- [[temperature]] controls how adventurous it is. Use a low value for facts.
- The size is in the name: 0.5B means half a billion weights. Bigger models are better but need more memory.

Pick a model with **Instruct** or **Chat** in its name. The plain "base" version only continues text.`,
      quiz: { q: 'You want a model that answers questions. Which version do you pick?', o: ['Instruct', 'Base', 'Tokenizer'], a: 0, why: 'Instruct models were trained to follow requests. Base models only continue text.' },
      starter: R`from transformers import pipeline

chat = pipeline("text-generation", model="Qwen/Qwen2.5-0.5B-Instruct")

messages = [
    {"role": "user", "content": "What is a token?"},
]
out = chat(messages)
print(out[0]["generated_text"][-1]["content"])`,
      task: 'Add a system message as the first item: <code>{"role": "system", "content": "Answer in one short sentence."}</code>, and limit the answer with <code>max_new_tokens=60</code>.',
      solution: R`from transformers import pipeline

chat = pipeline("text-generation", model="Qwen/Qwen2.5-0.5B-Instruct")

messages = [
    {"role": "system", "content": "Answer in one short sentence."},
    {"role": "user", "content": "What is a token?"},
]
out = chat(messages, max_new_tokens=60)
print(out[0]["generated_text"][-1]["content"])`, shows: 'A short sentence that explains a token. The words change from model to model.',
      expect: { in: 'code', re: /["']role["']\s*:\s*["']system["'][\s\S]*max_new_tokens\s*=\s*\d+/ } },
    { slug: 'fine-tuning-lora', title: 'Fine-tuning with LoRA', desc: 'Learn when to fine-tune an open model and how LoRA makes it cheap.',
      body: R`
**Fine-tuning** means training a ready-made model a little more on your own examples, so it learns your style or your task.

Try these first, in this order, because they are cheaper: a better prompt, a few examples inside the prompt, then giving the model your documents (RAG). Fine-tune when you need a fixed style or format and you have at least a few hundred good examples.

Changing billions of weights is expensive. **LoRA** freezes the model and trains only small extra layers beside it, often less than 1% of the weights:

~~~
from peft import LoraConfig, get_peft_model

config = LoraConfig(r=8, lora_alpha=16, lora_dropout=0.05, task_type="CAUSAL_LM")
model = get_peft_model(model, config)
model.print_trainable_parameters()
~~~

- [[r]] is the size of the extra layers. Small is cheaper, 8 or 16 is a common start.
- **QLoRA** also squeezes the frozen model into 4 bits, so it fits on a smaller GPU
- Keep some examples aside to test whether it really got better`,
      quiz: { q: 'What does LoRA train?', o: ['Small extra layers beside the frozen model', 'All the weights again', 'Only the tokenizer'], a: 0, why: 'The big model stays as it is. That is why LoRA is cheap.' },
      starter: R`from peft import LoraConfig

config = LoraConfig(
    lora_dropout=0.05,
    task_type="CAUSAL_LM",
)
print(config.r)`,
      task: 'Set the size of the extra layers to 16 with <code>r=16</code> and <code>lora_alpha=32</code>.',
      solution: R`from peft import LoraConfig

config = LoraConfig(
    r=16,
    lora_alpha=32,
    lora_dropout=0.05,
    task_type="CAUSAL_LM",
)
print(config.r)`, shows: '16',
      expect: { in: 'code', re: /LoraConfig\((?=[\s\S]*\br\s*=\s*16\b)(?=[\s\S]*lora_alpha\s*=\s*32\b)/ } }
  ]
},
{
  id: 'opencv',
  course: { name: 'OpenCV: Images and Vision', badge: 'CV', mode: 'python', lang: 'python', tagline: 'Teach a computer to see', desc: 'Learn computer vision with OpenCV in Python: images as numbers, colours, blur, edges and finding shapes. Everything runs in your browser.' },
  order: ['image-is-numbers', 'colours-and-gray', 'blur-and-edges', 'find-shapes'],
  lessons: [
    { slug: 'image-is-numbers', title: 'A picture is a grid of numbers', desc: 'Create an image with NumPy, draw on it with OpenCV and understand height, width and colour channels.',
      body: R`
A computer sees a picture as a grid of dots called **pixels**. Each dot has three numbers from 0 to 255: how much blue, green and red.

~~~
import numpy as np, cv2

img = np.zeros((200, 300, 3), dtype=np.uint8)   # black, 200 high, 300 wide
cv2.rectangle(img, (50, 50), (150, 150), (255, 0, 0), -1)
print(img.shape)     # (200, 300, 3)
~~~

Two things surprise beginners:

- The shape is **height first**, then width. But points are written [[(x, y)]], across first.
- OpenCV keeps colours as **blue, green, red**, not red, green, blue

To load a photo on your computer use [[cv2.imread("photo.jpg")]]. The [[-1]] at the end of a shape means "fill it in".`,
      quiz: { q: 'In which order does OpenCV keep colours?', o: ['Blue, green, red', 'Red, green, blue', 'Light, dark, colour'], a: 0, why: 'It is a habit from the early days of the library. Convert before you show it with Matplotlib.' },
      starter: R`import numpy as np, cv2
import matplotlib.pyplot as plt

img = np.zeros((200, 300, 3), dtype=np.uint8)
cv2.rectangle(img, (50, 50), (150, 150), (255, 0, 0), -1)

plt.imshow(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
plt.show()
print(img.shape)`,
      task: 'Add a filled red circle after the rectangle: <code>cv2.circle(img, (220, 100), 40, (0, 0, 255), -1)</code>. Red is the <strong>last</strong> number.',
      solution: R`import numpy as np, cv2
import matplotlib.pyplot as plt

img = np.zeros((200, 300, 3), dtype=np.uint8)
cv2.rectangle(img, (50, 50), (150, 150), (255, 0, 0), -1)
cv2.circle(img, (220, 100), 40, (0, 0, 255), -1)

plt.imshow(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
plt.show()
print(img.shape)`,
      expect: { in: 'code', re: /cv2\.circle\(\s*img\s*,\s*\(\s*220\s*,\s*100\s*\)\s*,\s*40\s*,\s*\(\s*0\s*,\s*0\s*,\s*255\s*\)/ } },
    { slug: 'colours-and-gray', title: 'Gray pictures and thresholds', desc: 'Turn a picture gray and then into pure black and white with a threshold.',
      body: R`
Many vision jobs do not need colour. A **gray** picture has one number per dot, so it is three times smaller and faster to work with.

~~~
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
limit, bw = cv2.threshold(gray, 100, 255, cv2.THRESH_BINARY)
~~~

A **threshold** makes a hard decision for each dot: above 100 becomes white (255), the rest becomes black (0). It is a simple way to separate an object from its background, for example text on a scanned page.`,
      quiz: { q: 'With a threshold of 100, what happens to a dot of 180?', o: ['It becomes 255 (white)', 'It becomes 0 (black)', 'It stays 180'], a: 0, why: '180 is above the limit, so it becomes white.' },
      starter: R`import numpy as np, cv2
import matplotlib.pyplot as plt

row = np.arange(0, 250, 25, dtype=np.uint8)      # dark to bright
gray = np.repeat(np.repeat(row[None, :], 60, 0), 25, 1)

bw = gray
plt.imshow(bw, cmap="gray", vmin=0, vmax=255)
plt.show()
print(len(np.unique(bw)), "different values")`,
      task: 'Make it pure black and white: <code>_, bw = cv2.threshold(gray, 100, 255, cv2.THRESH_BINARY)</code>. It should print <strong>2 different values</strong>.',
      solution: R`import numpy as np, cv2
import matplotlib.pyplot as plt

row = np.arange(0, 250, 25, dtype=np.uint8)      # dark to bright
gray = np.repeat(np.repeat(row[None, :], 60, 0), 25, 1)

_, bw = cv2.threshold(gray, 100, 255, cv2.THRESH_BINARY)
plt.imshow(bw, cmap="gray", vmin=0, vmax=255)
plt.show()
print(len(np.unique(bw)), "different values")`,
      expect: { in: 'out', re: /^2 different values/m } },
    { slug: 'blur-and-edges', title: 'Blur and edges', desc: 'Smooth out noise with a blur and find outlines with the Canny edge detector.',
      body: R`
An **edge** is a place where the brightness changes quickly, such as the outline of a face. Edges are often the first thing a vision program looks for.

~~~
soft = cv2.GaussianBlur(gray, (5, 5), 0)
edges = cv2.Canny(soft, 50, 150)
~~~

- A **blur** mixes each dot with its neighbours. It removes small specks that would look like false edges.
- [[Canny]] returns a black picture with white lines on the edges
- The two numbers are limits. Lower numbers find more edges, and more noise.

The first layers of a neural network for images learn to do something very similar by themselves.`,
      quiz: { q: 'Why blur a picture before looking for edges?', o: ['To remove small specks', 'To make it brighter', 'To make it bigger'], a: 0, why: 'Noise makes false edges. A light blur smooths it away.' },
      starter: R`import numpy as np, cv2
import matplotlib.pyplot as plt

gray = np.zeros((200, 200), dtype=np.uint8)
cv2.circle(gray, (100, 100), 60, 255, -1)

edges = gray
plt.imshow(edges, cmap="gray")
plt.show()
print("white dots:", int((edges > 0).sum()) < 2000)`,
      task: 'Keep only the outline: <code>edges = cv2.Canny(gray, 50, 150)</code>. The big white disc becomes a thin ring and it prints <strong>white dots: True</strong>.',
      solution: R`import numpy as np, cv2
import matplotlib.pyplot as plt

gray = np.zeros((200, 200), dtype=np.uint8)
cv2.circle(gray, (100, 100), 60, 255, -1)

edges = cv2.Canny(gray, 50, 150)
plt.imshow(edges, cmap="gray")
plt.show()
print("white dots:", int((edges > 0).sum()) < 2000)`,
      expect: { in: 'out', re: /white dots: True/ } },
    { slug: 'find-shapes', title: 'Find and count objects', desc: 'Find the outlines of objects with contours, count them and draw boxes around them.',
      body: R`
A **contour** is the outline of one white shape. With contours you can count coins, find the edges of a document or spot moving things in a video.

~~~
contours, _ = cv2.findContours(bw, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
print(len(contours))

for c in contours:
    x, y, w, h = cv2.boundingRect(c)
    cv2.rectangle(img, (x, y), (x + w, y + h), (0, 255, 0), 2)
~~~

[[boundingRect]] gives the smallest box around a shape. A video is only a list of pictures, so you do the same for every frame.

For "is this a cat or a dog?" simple outlines are not enough. That is a job for a neural network, such as the models in the PyTorch and Hugging Face courses.`,
      quiz: { q: 'What does cv2.boundingRect(c) give you?', o: ['A box around the shape', 'The colour of the shape', 'The name of the shape'], a: 0, why: 'It returns x, y, width and height of the box.' },
      starter: R`import numpy as np, cv2

bw = np.zeros((200, 300), dtype=np.uint8)
cv2.circle(bw, (60, 100), 30, 255, -1)
cv2.rectangle(bw, (130, 60), (180, 140), 255, -1)
cv2.circle(bw, (240, 100), 25, 255, -1)

contours = []
print("objects:", len(contours))`,
      task: 'Find the outlines: <code>contours, _ = cv2.findContours(bw, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)</code>. It should print <strong>objects: 3</strong>.',
      solution: R`import numpy as np, cv2

bw = np.zeros((200, 300), dtype=np.uint8)
cv2.circle(bw, (60, 100), 30, 255, -1)
cv2.rectangle(bw, (130, 60), (180, 140), 255, -1)
cv2.circle(bw, (240, 100), 25, 255, -1)

contours, _ = cv2.findContours(bw, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
print("objects:", len(contours))`,
      expect: { in: 'out', re: /objects: 3/ } }
  ]
}
];
