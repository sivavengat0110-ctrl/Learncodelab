const R = String.raw;
module.exports = {
  id: 'stats',
  course: { name: 'Statistics for Data Analysis', badge: 'Stat', color: '#FCE7F3', ink: '#831843', mode: 'python', lang: 'python', tagline: 'Spread, correlation, probability and outliers', desc: 'The statistics every data analyst and machine learning engineer uses: variance, standard deviation, correlation, probability and outliers, built in plain Python.' },
  order: ['variance-std','correlation','probability','outliers-iqr'],
  lessons: [
    { slug: 'variance-std', title: 'Variance and standard deviation', desc: 'Measure how spread out data is with variance and standard deviation, and understand why the mean alone can mislead.',
      body: R`
Two classes can both have a mean mark of 50. In one every student scored about 50. In the other, half scored 0 and half 100. The **mean** hides that. We need a number for **spread**.

1. Find the mean.
2. For each value, take the difference from the mean and **square** it.
3. The **variance** is the mean of those squares.
4. The **standard deviation** is the square root of the variance, in the same units as your data.

~~~
import math
data = [2, 4, 4, 4, 5, 5, 7, 9]
mean = sum(data) / len(data)
variance = sum((x - mean) ** 2 for x in data) / len(data)
std = math.sqrt(variance)
~~~

A small standard deviation means values sit close to the mean.`,
      starter: R`import math

data = [2, 4, 4, 4, 5, 5, 7, 9]
mean = sum(data) / len(data)
variance = sum((x - mean) ** 2 for x in data) / len(data)
print(f"mean: {mean}")`,
      task: 'Also compute <code>std = math.sqrt(variance)</code> and print <strong>std: 2.0</strong>.',
      solution: R`import math

data = [2, 4, 4, 4, 5, 5, 7, 9]
mean = sum(data) / len(data)
variance = sum((x - mean) ** 2 for x in data) / len(data)
std = math.sqrt(variance)
print(f"mean: {mean}")
print(f"std: {std}")`,
      expect: { in: 'out', re: /std:\s*2(\.0)?\b/ } },
    { slug: 'correlation', title: 'Correlation', desc: 'Measure how strongly two things move together with the Pearson correlation coefficient, from minus one to one.',
      body: R`
**Correlation** tells you whether two measures move together.

- **+1**: when one goes up, the other goes up in perfect step
- **0**: no straight-line relationship
- **-1**: when one goes up, the other goes down

Example: hours studied and marks usually have positive correlation.

~~~
def pearson(x, y):
    n = len(x)
    mx, my = sum(x) / n, sum(y) / n
    cov = sum((a - mx) * (b - my) for a, b in zip(x, y))
    sx = sum((a - mx) ** 2 for a in x) ** 0.5
    sy = sum((b - my) ** 2 for b in y) ** 0.5
    return cov / (sx * sy)
~~~

**Warning:** correlation is not causation. Ice cream sales and sunburn rise together because of hot weather, not because one causes the other.`,
      starter: R`def pearson(x, y):
    n = len(x)
    mx, my = sum(x) / n, sum(y) / n
    cov = sum((a - mx) * (b - my) for a, b in zip(x, y))
    sx = sum((a - mx) ** 2 for a in x) ** 0.5
    sy = sum((b - my) ** 2 for b in y) ** 0.5
    return cov / (sx * sy)

x = [1, 2, 3, 4, 5]
y = [5, 4, 3, 2, 1]
print(round(pearson(x, y), 2))`,
      task: 'Change <code>y</code> to <code>[2, 4, 6, 8, 10]</code> so the two move together perfectly. It should print <strong>1.0</strong>.',
      solution: R`def pearson(x, y):
    n = len(x)
    mx, my = sum(x) / n, sum(y) / n
    cov = sum((a - mx) * (b - my) for a, b in zip(x, y))
    sx = sum((a - mx) ** 2 for a in x) ** 0.5
    sy = sum((b - my) ** 2 for b in y) ** 0.5
    return cov / (sx * sy)

x = [1, 2, 3, 4, 5]
y = [2, 4, 6, 8, 10]
print(round(pearson(x, y), 2))`,
      expect: { in: 'out', re: /^\s*1(\.0)?\s*$/ } },
    { slug: 'probability', title: 'Probability by counting', desc: 'Work out probability by listing every possible outcome, using two dice as the example.',
      body: R`
**Probability** = (ways it can happen) / (all possible outcomes), when every outcome is equally likely.

Two dice have 6 x 6 = 36 outcomes. Let us count the ways to get a sum of 6:

~~~
count = 0
for a in range(1, 7):
    for b in range(1, 7):
        if a + b == 6:
            count += 1
print(f"{count}/36")
~~~

Counting everything is called **enumeration**. It is slow for huge problems, but perfect for understanding.`,
      starter: R`count = 0
for a in range(1, 7):
    for b in range(1, 7):
        if a + b == 6:
            count += 1
print(f"{count}/36")`,
      task: 'Change the target sum to <strong>7</strong>, the most likely total. It should print <strong>6/36</strong>.',
      solution: R`count = 0
for a in range(1, 7):
    for b in range(1, 7):
        if a + b == 7:
            count += 1
print(f"{count}/36")`,
      expect: { in: 'out', re: /6\/36/ } },
    { slug: 'outliers-iqr', title: 'Finding outliers with the IQR', desc: 'Detect unusual values in data with quartiles and the interquartile range rule, a core data cleaning skill.',
      body: R`
An **outlier** is a value far from the rest. It might be a typing mistake or something truly interesting, so you must look at it before deciding.

A common rule:

1. Find the quartiles **Q1** and **Q3** (25% and 75% points).
2. **IQR** = Q3 - Q1.
3. Anything below Q1 - 1.5 x IQR or above Q3 + 1.5 x IQR is an outlier.

~~~
import statistics
data = [10, 12, 12, 13, 12, 11, 14, 13, 15, 102]
q1, q2, q3 = statistics.quantiles(data, n=4)
iqr = q3 - q1
~~~`,
      starter: R`import statistics

data = [10, 12, 12, 13, 12, 11, 14, 13, 15, 102]
q1, q2, q3 = statistics.quantiles(data, n=4)
iqr = q3 - q1
low = q1 - 1.5 * iqr
high = q3 + 1.5 * iqr
print(low, high)`,
      task: 'Print the list of outliers instead: <code>[x for x in data if x &lt; low or x &gt; high]</code>. It should be <strong>[102]</strong>.',
      solution: R`import statistics

data = [10, 12, 12, 13, 12, 11, 14, 13, 15, 102]
q1, q2, q3 = statistics.quantiles(data, n=4)
iqr = q3 - q1
low = q1 - 1.5 * iqr
high = q3 + 1.5 * iqr
print([x for x in data if x < low or x > high])`,
      expect: { in: 'out', re: /^\s*\[102\]\s*$/ } }
  ]
};
