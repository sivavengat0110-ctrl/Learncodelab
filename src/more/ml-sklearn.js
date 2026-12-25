const R = String.raw;
module.exports = {
  id: 'ml-sklearn',
  course: { name: 'Machine Learning with scikit-learn', badge: 'ML', color: '#E0E7FF', ink: '#312E81', mode: 'python', lang: 'python', tagline: 'Train, test and measure real models', desc: 'Use scikit-learn the way machine learning engineers do: split data, train a classifier, build a decision tree and measure accuracy. Runs in your browser.' },
  order: ['train-test-split','logistic-regression','decision-tree','accuracy-score'],
  lessons: [
    { slug: 'train-test-split', title: 'Splitting data with scikit-learn', desc: 'Keep part of your data hidden for testing with train_test_split, the first step of every machine learning project.',
      body: R`
You met the idea already: train on some data, test on data the model has never seen. scikit-learn does the split for you.

~~~
from sklearn.model_selection import train_test_split

X = [[i] for i in range(10)]
y = [0] * 5 + [1] * 5

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=0
)
print(len(X_train), len(X_test))
~~~

- [[test_size=0.2]] keeps 20% for testing
- [[random_state=0]] makes the shuffle repeatable

The first run downloads scikit-learn into your browser, which takes a little while.`,
      starter: R`from sklearn.model_selection import train_test_split

X = [[i] for i in range(10)]
y = [0] * 5 + [1] * 5

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.5, random_state=0)
print(len(X_test))`,
      task: 'Keep only 20% of the data for testing: set <code>test_size=0.2</code>. It should print <strong>2</strong>.',
      solution: R`from sklearn.model_selection import train_test_split

X = [[i] for i in range(10)]
y = [0] * 5 + [1] * 5

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=0)
print(len(X_test))`,
      expect: { in: 'out', re: /^\s*2\s*$/ } },
    { slug: 'logistic-regression', title: 'A classifier: logistic regression', desc: 'Train your first classifier in scikit-learn that puts examples into two groups.',
      body: R`
Despite the name, **logistic regression** is a **classifier**: it predicts a category, here 0 or 1.

~~~
from sklearn.linear_model import LogisticRegression

X = [[1], [2], [3], [7], [8], [9]]
y = [0, 0, 0, 1, 1, 1]

model = LogisticRegression()
model.fit(X, y)
print(model.predict([[2.5]]))
~~~

Small numbers belong to group 0 and big numbers to group 1. The model learns where the boundary sits, roughly between 3 and 7. It can also tell you how sure it is with [[predict_proba]].`,
      starter: R`from sklearn.linear_model import LogisticRegression

X = [[1], [2], [3], [7], [8], [9]]
y = [0, 0, 0, 1, 1, 1]

model = LogisticRegression()
model.fit(X, y)
print(model.predict([[2.5]]))`,
      task: 'Predict two values at once: <code>model.predict([[2.5], [7.5]])</code>. It should print <strong>[0 1]</strong>.',
      solution: R`from sklearn.linear_model import LogisticRegression

X = [[1], [2], [3], [7], [8], [9]]
y = [0, 0, 0, 1, 1, 1]

model = LogisticRegression()
model.fit(X, y)
print(model.predict([[2.5], [7.5]]))`,
      expect: { in: 'out', re: /\[0 1\]/ } },
    { slug: 'decision-tree', title: 'Decision trees', desc: 'Train a decision tree, a model that learns a series of yes or no questions, and measure how well it fits.',
      body: R`
A **decision tree** learns a flowchart of yes/no questions, like "did the student study 3.5 hours or more?". Trees are easy to explain to non-technical people, which is why businesses like them.

~~~
from sklearn.tree import DecisionTreeClassifier

X = [[1], [2], [3], [4], [5], [6]]     # hours studied
y = [0, 0, 0, 1, 1, 1]                 # 1 = passed

tree = DecisionTreeClassifier(max_depth=1)
tree.fit(X, y)
print(tree.score(X, y))
~~~

[[score]] returns accuracy. [[max_depth]] limits how many questions the tree may ask. A tree that is too deep memorises the training data and does badly on new data. That problem is called **overfitting**.`,
      starter: R`from sklearn.tree import DecisionTreeClassifier

X = [[1], [2], [3], [4], [5], [6]]
y = [0, 0, 0, 1, 1, 1]

tree = DecisionTreeClassifier(max_depth=1)
tree.fit(X, y)
print(tree.predict([[5]]))`,
      task: 'Print the accuracy instead: <code>print(tree.score(X, y))</code>. It should print <strong>1.0</strong>.',
      solution: R`from sklearn.tree import DecisionTreeClassifier

X = [[1], [2], [3], [4], [5], [6]]
y = [0, 0, 0, 1, 1, 1]

tree = DecisionTreeClassifier(max_depth=1)
tree.fit(X, y)
print(tree.score(X, y))`,
      expect: { in: 'out', re: /^\s*1\.0\s*$/ } },
    { slug: 'accuracy-score', title: 'Measuring a model: accuracy', desc: 'Compare real answers with predictions using accuracy_score and learn why accuracy alone can fool you.',
      body: R`
Compare the **true** labels with the model's **predictions**.

~~~
from sklearn.metrics import accuracy_score

y_true = [1, 0, 1, 1, 0, 1]
y_pred = [1, 0, 0, 1, 0, 1]
print(round(accuracy_score(y_true, y_pred), 2))
~~~

5 of 6 are right, so accuracy is 0.83.

**Careful:** if only 1% of emails are fraud, a model that always says "not fraud" is 99% accurate and completely useless. For such problems also look at **precision** and **recall**. Always ask: accurate at *what*?`,
      starter: R`from sklearn.metrics import accuracy_score

y_true = [1, 0, 1, 1, 0, 1]
y_pred = [1, 0, 0, 1, 0, 1]
print(y_true)`,
      task: 'Print <code>round(accuracy_score(y_true, y_pred), 2)</code>. It should print <strong>0.83</strong>.',
      solution: R`from sklearn.metrics import accuracy_score

y_true = [1, 0, 1, 1, 0, 1]
y_pred = [1, 0, 0, 1, 0, 1]
print(round(accuracy_score(y_true, y_pred), 2))`,
      expect: { in: 'out', re: /0\.83/ } }
  ]
};
