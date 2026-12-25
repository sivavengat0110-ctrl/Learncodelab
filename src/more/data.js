const R = String.raw;
module.exports = {
  id: 'data',
  course: { name: 'Data with NumPy & Pandas', badge: 'DF', color: '#DCFCE7', ink: '#166534', mode: 'python', lang: 'python', tagline: 'Analyse data like a data scientist', desc: 'Learn NumPy arrays and Pandas tables, the two libraries behind almost every data science and machine learning project. Run them in your browser.' },
  order: ['numpy-arrays','numpy-stats','pandas-dataframe','pandas-filtering','pandas-groupby','pandas-missing-data'],
  lessons: [
    { slug: 'numpy-arrays', title: 'NumPy arrays', desc: 'Use NumPy arrays to do maths on whole lists of numbers at once, the foundation of data science.',
      body: R`
**NumPy** is the library that makes number crunching fast. Its main object is the **array**.

~~~
import numpy as np

a = np.array([1, 2, 3, 4])
print(a * 2)        # [2 4 6 8]
print(a + 10)       # [11 12 13 14]
print(a.shape)      # (4,)
~~~

With a normal list, [[a * 2]] repeats the list. With a NumPy array, it multiplies **every** number. No loop needed. This is called **vectorisation** and it is why AI code is fast.

The first run downloads NumPy into your browser, which takes a few seconds.`,
      starter: 'import numpy as np\n\na = np.array([1, 2, 3, 4])\nprint(a)',
      task: 'Print <code>a * 10</code> to multiply every number by 10.',
      solution: 'import numpy as np\n\na = np.array([1, 2, 3, 4])\nprint(a * 10)',
      expect: { in: 'out', re: /\[10 20 30 40\]/ } },
    { slug: 'numpy-stats', title: 'Statistics with NumPy', desc: 'Calculate mean, median, standard deviation and more with one NumPy function each.',
      body: R`
NumPy has a function for every common statistic.

~~~
import numpy as np
data = np.array([4, 8, 15, 16, 23, 42])
print(np.mean(data))     # 18.0
print(np.median(data))   # 15.5
print(np.std(data))      # spread of the numbers
print(data.max(), data.min())
~~~

Compare with the pure Python version you wrote in the AI course. One line instead of ten.`,
      starter: 'import numpy as np\n\ndata = np.array([4, 8, 15, 16, 23, 42])\nprint(np.mean(data))',
      task: 'Print the mean and the median together: <code>print(np.mean(data), np.median(data))</code>.',
      solution: 'import numpy as np\n\ndata = np.array([4, 8, 15, 16, 23, 42])\nprint(np.mean(data), np.median(data))',
      expect: { in: 'out', re: /18(\.0)?\s+15\.5/ } },
    { slug: 'pandas-dataframe', title: 'Pandas DataFrames', desc: 'Create and read tables of data with Pandas DataFrames, like Excel inside Python.',
      body: R`
**Pandas** gives Python a table type called a **DataFrame**, like an Excel sheet you control with code.

~~~
import pandas as pd

df = pd.DataFrame({
    "name": ["Asha", "Ravi", "Meena"],
    "marks": [82, 67, 91]
})
print(df)
print(df["marks"].mean())
~~~

- [[df["marks"]]] picks one column
- [[.mean()]], [[.max()]], [[.sum()]] work on a column
- [[df.head()]] shows the first rows of a big table`,
      starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "name": ["Asha", "Ravi", "Meena"],\n    "marks": [82, 67, 91]\n})\nprint(df)',
      task: 'After the table, print the <strong>mean</strong> of the <code>marks</code> column (it is 80).',
      solution: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "name": ["Asha", "Ravi", "Meena"],\n    "marks": [82, 67, 91]\n})\nprint(df)\nprint(df["marks"].mean())',
      expect: { in: 'out', re: /(^|\n)80(\.0)?\s*$/ } },
    { slug: 'pandas-filtering', title: 'Filtering rows', desc: 'Keep only the rows that match a condition using boolean filters in Pandas.',
      body: R`
Put a condition inside the square brackets to keep only matching rows.

~~~
top = df[df["marks"] >= 80]
print(top)
~~~

How it works: [[df["marks"] >= 80]] gives True or False for every row, and [[df[...]]] keeps the True ones.

Combine conditions with [[&]] (and) and [[|]] (or), and put each condition in brackets:

~~~
df[(df["marks"] >= 60) & (df["city"] == "Chennai")]
~~~`,
      starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "name": ["Asha", "Ravi", "Meena"],\n    "marks": [82, 67, 91]\n})\nprint(df)',
      task: 'Print only the students with <strong>marks of 80 or more</strong>. Ravi should disappear.',
      solution: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "name": ["Asha", "Ravi", "Meena"],\n    "marks": [82, 67, 91]\n})\nprint(df[df["marks"] >= 80])',
      expect: { in: 'out', re: /^(?![\s\S]*Ravi)[\s\S]*Asha[\s\S]*Meena/ } },
    { slug: 'pandas-groupby', title: 'groupby: summaries per group', desc: 'Calculate averages and counts per category with Pandas groupby, the same idea as SQL GROUP BY.',
      body: R`
[[groupby]] does what SQL's [[GROUP BY]] does.

~~~
print(df.groupby("city")["marks"].mean())
~~~

Read it as: "group the rows by city, take the marks column, and find the mean of each group". Swap [[mean]] for [[count]], [[sum]], [[max]] and so on.`,
      starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "name": ["Asha", "Ravi", "Meena", "Suresh"],\n    "city": ["Chennai", "Madurai", "Chennai", "Madurai"],\n    "marks": [82, 67, 91, 48]\n})\nprint(df)',
      task: 'Print the <strong>average marks per city</strong> with <code>groupby</code>. Chennai should show 86.5.',
      solution: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "name": ["Asha", "Ravi", "Meena", "Suresh"],\n    "city": ["Chennai", "Madurai", "Chennai", "Madurai"],\n    "marks": [82, 67, 91, 48]\n})\nprint(df.groupby("city")["marks"].mean())',
      expect: { in: 'out', re: /Chennai\s+86\.5[\s\S]*Madurai\s+57\.5/ } },
    { slug: 'pandas-missing-data', title: 'Cleaning missing data', desc: 'Find and fill empty values in a DataFrame with isna and fillna, a daily job for data scientists.',
      body: R`
Real data is messy. Empty cells appear as [[NaN]] ("not a number").

~~~
print(df["marks"].isna().sum())      # how many are missing
df["marks"] = df["marks"].fillna(df["marks"].mean())
~~~

Common choices: fill with the mean or median, fill with a fixed value like 0, or drop the rows with [[df.dropna()]]. The right choice depends on what the data means, and cleaning is often 80% of a data project.`,
      starter: 'import pandas as pd\n\ndf = pd.DataFrame({"marks": [80, None, 60]})\nprint(df["marks"].tolist())',
      task: 'Fill the missing mark with the <strong>mean</strong> of the column (<code>fillna</code>) before printing. You should see <code>[80.0, 70.0, 60.0]</code>.',
      solution: 'import pandas as pd\n\ndf = pd.DataFrame({"marks": [80, None, 60]})\ndf["marks"] = df["marks"].fillna(df["marks"].mean())\nprint(df["marks"].tolist())',
      expect: { in: 'out', re: /\[80\.0, 70\.0, 60\.0\]/ } }
  ]
};
