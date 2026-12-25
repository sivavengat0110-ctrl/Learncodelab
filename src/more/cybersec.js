const R = String.raw;
module.exports = {
  id: 'cybersec',
  course: { name: 'Cyber Security Basics', badge: 'Sec', color: '#E2E8F0', ink: '#0F172A', mode: 'python', lang: 'python', tagline: 'Stay safe and build safer software', desc: 'Learn the core ideas of cyber security with safe Python experiments: hashing passwords, password strength, encoding versus encryption and injection.' },
  order: ['hashing','password-strength','encoding-vs-encryption','sql-injection'],
  lessons: [
    { slug: 'hashing', title: 'Hashing', desc: 'Understand hashing, the one-way fingerprint used to store passwords safely.',
      body: R`
A **hash** turns any text into a fixed fingerprint. The same input always gives the same fingerprint, and you cannot go backwards. Websites store the hash of your password, not the password.

~~~
import hashlib
print(hashlib.sha256(b"hello").hexdigest()[:10])
~~~

Change even one letter and the hash changes completely.`,
      starter: R`import hashlib

password = "learn123"
digest = ""
print(digest[:10])`,
      task: 'Set <code>digest = hashlib.sha256(password.encode()).hexdigest()</code>. It should print <strong>478cff6573</strong>.',
      solution: R`import hashlib

password = "learn123"
digest = hashlib.sha256(password.encode()).hexdigest()
print(digest[:10])`,
      expect: { in: 'out', re: /^478cff6573$/m } },
    { slug: 'password-strength', title: 'Password strength', desc: 'Write a small checker that scores passwords by length and variety.',
      body: R`
Long passwords with many kinds of characters are much harder to guess. A simple score: one point for length 8 or more, and one for each of a digit, an uppercase letter and a symbol.

~~~
"abc".isdigit()
any(c.isdigit() for c in "ab1")   # True
~~~`,
      starter: R`def score(p):
    s = 0
    if len(p) >= 8:
        s += 1
    return s

print(score("Learn#2026"))`,
      task: 'Also add 1 point if the password has a digit: <code>if any(c.isdigit() for c in p): s += 1</code>. "Learn#2026" should then score <strong>2</strong>.',
      solution: R`def score(p):
    s = 0
    if len(p) >= 8:
        s += 1
    if any(c.isdigit() for c in p):
        s += 1
    return s

print(score("Learn#2026"))`,
      expect: { in: 'out', re: /^2$/m } },
    { slug: 'encoding-vs-encryption', title: 'Encoding is not encryption', desc: 'See why base64 is not secret and how a simple cipher shifts letters.',
      body: R`
**Encoding** (like base64) only changes the format and anyone can reverse it. **Encryption** needs a secret key.

~~~
import base64
print(base64.b64encode(b"hi").decode())   # aGk=
~~~

Never treat base64 as security.`,
      starter: R`import base64

data = "aGVsbG8="
text = ""
print(text)`,
      task: 'Decode it: <code>text = base64.b64decode(data).decode()</code>. Anyone can do this, so it is <strong>not</strong> secret. It should print <strong>hello</strong>.',
      solution: R`import base64

data = "aGVsbG8="
text = base64.b64decode(data).decode()
print(text)`,
      expect: { in: 'out', re: /^hello$/m } },
    { slug: 'sql-injection', title: 'SQL injection (and the fix)', desc: 'See how SQL injection works on a harmless in-memory database, and fix it with a parameterised query.',
      body: R`
If you build a query by joining text, a user can sneak in SQL. The cure is a **parameterised query**: the database treats the input only as data.

~~~
cur.execute("SELECT * FROM users WHERE name = ?", (name,))
~~~

Everything here runs on a tiny throw-away database in memory.`,
      starter: R`import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users (name TEXT)")
db.execute("INSERT INTO users VALUES ('asha'), ('ravi')")

name = "x' OR '1'='1"
rows = db.execute("SELECT * FROM users WHERE name = '" + name + "'").fetchall()
print(len(rows))`,
      task: 'Use a parameterised query so the attack finds nothing: <code>db.execute("SELECT * FROM users WHERE name = ?", (name,))</code>. It should print <strong>0</strong>.',
      solution: R`import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users (name TEXT)")
db.execute("INSERT INTO users VALUES ('asha'), ('ravi')")

name = "x' OR '1'='1"
rows = db.execute("SELECT * FROM users WHERE name = ?", (name,)).fetchall()
print(len(rows))`,
      expect: { in: 'out', re: /^0$/m } }
  ]
};
