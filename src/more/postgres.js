const R = String.raw;
module.exports = {
  id: 'postgres',
  course: { name: 'PostgreSQL', badge: 'PG', color: '#CCFBF1', ink: '#115E59', mode: 'pg', lang: 'sql', tagline: 'The database real companies use', desc: 'Learn PostgreSQL, the powerful open source database used by startups and big companies. Your queries run on a real Postgres engine inside the browser.' },
  order: ['ilike-and-text','create-table','foreign-keys','having-and-cte','window-functions'],
  lessons: [
    { slug: 'ilike-and-text', title: 'Querying text in PostgreSQL', desc: 'Search text without worrying about capital letters using ILIKE, a PostgreSQL feature.',
      body: R`
PostgreSQL is a free, open source database trusted by companies of every size. Your SQL basics work here, and Postgres adds many extras.

One favourite is **ILIKE**, a case-insensitive [[LIKE]].

~~~
SELECT * FROM students WHERE name ILIKE '%a%';
~~~

This finds names containing "a" or "A" anywhere. Other text helpers: [[UPPER(name)]], [[LENGTH(name)]] and the join operator [[||]].

~~~
SELECT name || ' from ' || city AS info FROM students;
~~~

The first run starts Postgres in your browser and takes a few seconds. The table [[students]] is ready for you.`,
      starter: 'SELECT * FROM students;',
      task: "Show students whose name contains the letter <strong>a</strong> (any case) using <code>ILIKE '%a%'</code>.",
      solution: "SELECT * FROM students WHERE name ILIKE '%a%';",
      expect: { in: 'code', re: /ilike\s+'%a%'/i } },
    { slug: 'create-table', title: 'CREATE TABLE and data types', desc: 'Design your own table in PostgreSQL with data types, SERIAL ids, NOT NULL and DEFAULT values.',
      body: R`
Design a table by choosing a **name**, **columns** and a **type** for each.

~~~
CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  price NUMERIC(8,2) DEFAULT 0
);
~~~

- [[SERIAL]] creates an id that counts up by itself
- [[PRIMARY KEY]] makes each row unique and findable
- [[NOT NULL]] means the value is required
- [[DEFAULT]] fills in a value when you give none
- Common types: [[INTEGER]], [[TEXT]], [[NUMERIC(8,2)]] (money), [[BOOLEAN]], [[DATE]], [[TIMESTAMP]]`,
      starter: "CREATE TABLE courses (\n  id SERIAL PRIMARY KEY,\n  title TEXT NOT NULL\n);\nINSERT INTO courses (title) VALUES ('Python'), ('SQL');\nSELECT * FROM courses;",
      task: 'Add a column <code>price NUMERIC(8,2) DEFAULT 0</code> to the table definition.',
      solution: "CREATE TABLE courses (\n  id SERIAL PRIMARY KEY,\n  title TEXT NOT NULL,\n  price NUMERIC(8,2) DEFAULT 0\n);\nINSERT INTO courses (title) VALUES ('Python'), ('SQL');\nSELECT * FROM courses;",
      expect: { in: 'code', re: /price\s+numeric\s*\(\s*8\s*,\s*2\s*\)\s+default\s+0/i } },
    { slug: 'foreign-keys', title: 'Primary and foreign keys', desc: 'Connect tables safely using a foreign key REFERENCES constraint so bad data cannot get in.',
      body: R`
A **foreign key** makes one table point at another and stops wrong data.

~~~
CREATE TABLE enrol (
  student TEXT,
  course_id INTEGER REFERENCES courses(id)
);
~~~

Now [[course_id]] must match a real [[courses.id]]. Inserting course 99 (which does not exist) gives an error. The database protects you from orphan rows.

This is why Postgres is trusted for important data: it checks the rules **for you**.`,
      starter: "CREATE TABLE courses (id SERIAL PRIMARY KEY, title TEXT);\nINSERT INTO courses (title) VALUES ('Python');\nCREATE TABLE enrol (student TEXT, course_id INTEGER);\nINSERT INTO enrol VALUES ('Asha', 1);\nSELECT * FROM enrol;",
      task: 'Add <code>REFERENCES courses(id)</code> to the <code>course_id</code> column.',
      solution: "CREATE TABLE courses (id SERIAL PRIMARY KEY, title TEXT);\nINSERT INTO courses (title) VALUES ('Python');\nCREATE TABLE enrol (student TEXT, course_id INTEGER REFERENCES courses(id));\nINSERT INTO enrol VALUES ('Asha', 1);\nSELECT * FROM enrol;",
      expect: { in: 'code', re: /references\s+courses\s*\(\s*id\s*\)/i } },
    { slug: 'having-and-cte', title: 'HAVING and WITH (CTE)', desc: 'Filter groups with HAVING and make long queries readable with common table expressions.',
      body: R`
[[WHERE]] filters rows **before** grouping. [[HAVING]] filters groups **after**.

~~~
SELECT city, COUNT(*) AS total
FROM students
GROUP BY city
HAVING COUNT(*) >= 2;
~~~

A **CTE** gives a name to a temporary result, so big queries read like steps:

~~~
WITH per_city AS (
  SELECT city, AVG(marks) AS avg_marks
  FROM students
  GROUP BY city
)
SELECT * FROM per_city WHERE avg_marks > 60;
~~~`,
      starter: 'SELECT city, COUNT(*) AS total\nFROM students\nGROUP BY city;',
      task: 'Show only cities with <strong>2 or more</strong> students by adding <code>HAVING COUNT(*) >= 2</code>.',
      solution: 'SELECT city, COUNT(*) AS total\nFROM students\nGROUP BY city\nHAVING COUNT(*) >= 2;',
      expect: { in: 'code', re: /having\s+count\(\*\)\s*>=\s*2/i } },
    { slug: 'window-functions', title: 'Window functions: RANK', desc: 'Rank rows and compare each row with the others without collapsing them using window functions.',
      body: R`
A **window function** calculates across rows **without** merging them into groups. Ranking is the classic use.

~~~
SELECT name, marks,
       RANK() OVER (ORDER BY marks DESC) AS position
FROM students;
~~~

[[OVER (...)]] describes the window. Every student stays in the result and gets a position. Other window functions: [[ROW_NUMBER()]], [[LAG()]], [[SUM() OVER (...)]] for running totals.

Analysts use these constantly, so knowing them sets you apart.`,
      starter: 'SELECT name, marks\nFROM students\nORDER BY marks DESC;',
      task: 'Add <code>RANK() OVER (ORDER BY marks DESC) AS position</code> as a new column.',
      solution: 'SELECT name, marks, RANK() OVER (ORDER BY marks DESC) AS position\nFROM students\nORDER BY marks DESC;',
      expect: { in: 'code', re: /rank\(\)\s+over\s*\(\s*order\s+by\s+marks\s+desc\s*\)/i } }
  ]
};
