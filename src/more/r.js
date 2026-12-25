module.exports = {
 "id": "r",
 "course": {
  "name": "R",
  "badge": "R",
  "color": "#DBEAFE",
  "ink": "#1E3A8A",
  "mode": "r",
  "runtime": "r",
  "file": "main.r",
  "lang": "r",
  "tagline": "Statistics and data analysis",
  "desc": "Learn R, a language made for statistics and charts: variables, vectors, mean and data frames."
 },
 "order": [
  "hello-r",
  "vectors",
  "data-frames"
 ],
 "lessons": [
  {
   "slug": "hello-r",
   "title": "Hello, R",
   "desc": "Print text and do maths in R.",
   "body": "R is built for data. The arrow [[<-]] stores a value.\n\n~~~\nx <- 5\nprint(x * 2)\n~~~",
   "starter": "x <- 5\nprint(x)\n",
   "task": "Print <code>x * 2</code>. It should print <strong>10</strong>.",
   "solution": "x <- 5\nprint(x * 2)\n",
   "expect": { in: "code", re: /print\(\s*x\s*\*\s*2\s*\)/ }
  },
  {
   "slug": "vectors",
   "title": "Vectors",
   "desc": "Store many numbers in a vector and take the mean.",
   "body": "A **vector** holds many values. [[c()]] combines values.\n\n~~~\nmarks <- c(60, 70, 80)\nmean(marks)   # 70\n~~~\n\nR works on the whole vector at once.",
   "starter": "marks <- c(60, 70, 80)\nprint(sum(marks))\n",
   "task": "Print the average with <code>mean(marks)</code>. It should print <strong>70</strong>.",
   "solution": "marks <- c(60, 70, 80)\nprint(mean(marks))\n",
   "expect": { in: "code", re: /mean\(\s*marks\s*\)/ }
  },
  {
   "slug": "data-frames",
   "title": "Data frames",
   "desc": "Make a table of data with a data frame.",
   "body": "A **data frame** is a table: columns of equal length.\n\n~~~\ndf <- data.frame(name = c(\"Asha\", \"Ravi\"), age = c(21, 25))\nmean(df$age)   # 23\n~~~\n\n[[$]] picks a column.",
   "starter": "df <- data.frame(name = c(\"Asha\", \"Ravi\"), age = c(21, 25))\nprint(df)\n",
   "task": "Print the average age: <code>print(mean(df$age))</code>.",
   "solution": "df <- data.frame(name = c(\"Asha\", \"Ravi\"), age = c(21, 25))\nprint(mean(df$age))\n",
   "expect": { in: "code", re: /mean\(\s*df\$age\s*\)/ }
  }
 ]
};
