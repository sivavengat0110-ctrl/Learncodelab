const R = String.raw;
module.exports = {
  id: 'sql',
  order: ['select-basics','distinct-and-limit','where-and-order','like-in-between','count-and-average','group-by','insert-update-delete','joins'],
  solutions: {
    'select-basics': 'SELECT name, city FROM students;',
    'where-and-order': "SELECT name, marks\nFROM students\nWHERE city = 'Chennai'\nORDER BY marks DESC;",
    'count-and-average': 'SELECT AVG(marks) FROM students;'
  },
  lessons: [
    { slug: 'distinct-and-limit', title: 'DISTINCT and LIMIT', desc: 'Remove duplicate rows with DISTINCT and show only the first few rows with LIMIT in SQL.',
      body: R`
The students table has the same city many times. **DISTINCT** shows each value only once.

~~~
SELECT DISTINCT city FROM students;
~~~

**LIMIT** shows only the first few rows. Combine it with ORDER BY to get a "top 3".

~~~
SELECT name, marks FROM students ORDER BY marks DESC LIMIT 3;
~~~`,
      starter: 'SELECT city FROM students;',
      task: 'Show each city <strong>only once</strong> using <code>DISTINCT</code>.',
      solution: 'SELECT DISTINCT city FROM students;',
      expect: { in: 'code', re: /select\s+distinct\s+city\s+from\s+students/i } },
    { slug: 'like-in-between', title: 'LIKE, IN and BETWEEN', desc: 'Search text patterns with LIKE and filter by lists and ranges with IN and BETWEEN.',
      body: R`
Three handy filters for WHERE:

~~~
-- names starting with M  (% means "anything")
SELECT * FROM students WHERE name LIKE 'M%';

-- one of several values
SELECT * FROM students WHERE city IN ('Chennai', 'Trichy');

-- inside a range (both ends included)
SELECT * FROM students WHERE marks BETWEEN 60 AND 80;
~~~

[[%]] means any number of characters, and [[_]] means exactly one.`,
      starter: 'SELECT * FROM students;',
      task: "Show only students whose name <strong>starts with M</strong> using <code>LIKE 'M%'</code>.",
      solution: "SELECT * FROM students WHERE name LIKE 'M%';",
      expect: { in: 'code', re: /like\s+'m%'/i } },
    { slug: 'group-by', title: 'GROUP BY', desc: 'Summarise data per group, such as students per city or average marks per city, with GROUP BY.',
      body: R`
[[COUNT]] and [[AVG]] on their own give one number for the whole table. **GROUP BY** gives one number **per group**.

~~~
SELECT city, COUNT(*) AS total
FROM students
GROUP BY city;
~~~

Read it as: "for each city, count the rows". Any column in SELECT that is not inside an aggregate function must appear in GROUP BY.

~~~
SELECT city, AVG(marks) FROM students GROUP BY city;
~~~`,
      starter: 'SELECT city FROM students;',
      task: 'Show each <strong>city</strong> with the <strong>COUNT(*)</strong> of students, using <code>GROUP BY city</code>.',
      solution: 'SELECT city, COUNT(*) FROM students GROUP BY city;',
      expect: { in: 'code', re: /(?=[\s\S]*count\s*\()(?=[\s\S]*group\s+by\s+city)/i } },
    { slug: 'insert-update-delete', title: 'INSERT, UPDATE and DELETE', desc: 'Add, change and remove rows in a table with INSERT, UPDATE and DELETE statements.',
      body: R`
So far you only **read** data. SQL can also change it.

~~~
INSERT INTO students (id, name, city, marks)
VALUES (7, 'Priya', 'Salem', 88);

UPDATE students SET marks = 60 WHERE name = 'Suresh';

DELETE FROM students WHERE id = 4;
~~~

**Always** add WHERE to UPDATE and DELETE. Without it, every row changes. Here your changes reset each time you press Run, so you cannot break anything.`,
      starter: 'SELECT * FROM students;',
      task: "Add a new student with <code>INSERT INTO students</code> (any values), then keep a <code>SELECT * FROM students;</code> after it to see the table.",
      solution: "INSERT INTO students (id, name, city, marks) VALUES (7, 'Priya', 'Salem', 88);\nSELECT * FROM students;",
      expect: { in: 'code', re: /insert\s+into\s+students[\s\S]*select/i } },
    { slug: 'joins', title: 'JOIN: combine two tables', desc: 'Combine rows from two tables that share a key using INNER JOIN, the most important idea in relational databases.',
      body: R`
Real databases split data into several tables, and **JOIN** puts it back together using a shared key.

Below we make two small tables in the same query, so you can see the idea:

~~~
CREATE TABLE courses (id INTEGER, title TEXT);
INSERT INTO courses VALUES (1, 'Python'), (2, 'SQL');
CREATE TABLE enrol (student TEXT, course_id INTEGER);
INSERT INTO enrol VALUES ('Asha', 1), ('Ravi', 2), ('Meena', 1);

SELECT enrol.student, courses.title
FROM enrol
JOIN courses ON enrol.course_id = courses.id;
~~~

[[ON]] says which columns match. The result shows each student next to their course title.`,
      starter: "CREATE TABLE courses (id INTEGER, title TEXT);\nINSERT INTO courses VALUES (1, 'Python'), (2, 'SQL');\nCREATE TABLE enrol (student TEXT, course_id INTEGER);\nINSERT INTO enrol VALUES ('Asha', 1), ('Ravi', 2), ('Meena', 1);\n\nSELECT * FROM enrol;",
      task: 'Change the last query into a <code>JOIN</code> of <code>enrol</code> and <code>courses</code> using <code>ON enrol.course_id = courses.id</code>.',
      solution: "CREATE TABLE courses (id INTEGER, title TEXT);\nINSERT INTO courses VALUES (1, 'Python'), (2, 'SQL');\nCREATE TABLE enrol (student TEXT, course_id INTEGER);\nINSERT INTO enrol VALUES ('Asha', 1), ('Ravi', 2), ('Meena', 1);\n\nSELECT enrol.student, courses.title FROM enrol JOIN courses ON enrol.course_id = courses.id;",
      expect: { in: 'code', re: /join\s+courses\s+on\s+enrol\.course_id\s*=\s*courses\.id/i } }
  ]
};
