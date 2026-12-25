// One quick question per lesson: "Check your understanding".  key = "course/lesson"
// a = index of the right answer in o.  why = shown after the answer.
module.exports = {
  'html/first-page': { q: 'What does a browser do with HTML?', o: ['Turns it into the page you see', 'Runs it like a program', 'Only stores it'], a: 0, why: 'HTML describes the structure of a page. The browser reads it and draws the page.' },
  'html/page-structure': { q: 'Where does the visible content of a page go?', o: ['Inside <head>', 'Inside <body>', 'Inside <title>'], a: 1, why: '<head> holds information about the page. Everything you see lives in <body>.' },
  'html/lists': { q: 'Which tag makes a numbered list?', o: ['<ul>', '<ol>', '<li>'], a: 1, why: '<ol> is an ordered (numbered) list. <ul> gives bullets. <li> is one item in either.' },
  'html/forms': { q: 'Which tag is used for a text box where the user types?', o: ['<input>', '<label>', '<p>'], a: 0, why: '<input> creates form fields. <label> only names the field.' },
  'css/box-model': { q: 'From inside to outside, what is the order of the box model?', o: ['Content, padding, border, margin', 'Content, margin, border, padding', 'Border, content, padding, margin'], a: 0, why: 'Content sits in the middle, then padding, then the border, then the margin outside.' },
  'css/flexbox': { q: 'Which property turns an element into a flex container?', o: ['position: flex', 'display: flex', 'flex: container'], a: 1, why: 'display: flex makes the children line up in a row (or column) that you can align.' },
  'css/selectors-and-classes': { q: 'Which selector picks every element with class="card"?', o: ['#card', '.card', 'card'], a: 1, why: 'A dot selects a class. A hash # selects an id. A bare name selects a tag.' },
  'javascript/variables-and-console': { q: 'Which keyword creates a variable that can change later?', o: ['const', 'let', 'print'], a: 1, why: 'let can be reassigned. const cannot.' },
  'javascript/conditions': { q: 'What does 5 === "5" give?', o: ['true', 'false', 'an error'], a: 1, why: '=== compares value and type. A number is not the same as text, so the answer is false.' },
  'javascript/loops': { q: 'How many times does for (let i = 0; i < 3; i++) run?', o: ['2', '3', '4'], a: 1, why: 'i takes the values 0, 1 and 2, so it runs 3 times.' },
  'javascript/functions': { q: 'What does a function do when it reaches return?', o: ['Keeps going', 'Stops and gives back a value', 'Prints the value'], a: 1, why: 'return ends the function and hands a value back to the caller.' },
  'javascript/array-methods': { q: 'Which method builds a new array by changing every item?', o: ['filter', 'map', 'push'], a: 1, why: 'map runs a function on every item and collects the results. filter keeps only some items.' },
  'python/print-and-variables': { q: 'What does print(2 + 3) show?', o: ['2 + 3', '5', '23'], a: 1, why: 'Python works out 2 + 3 first, then prints the result: 5.' },
  'python/strings': { q: 'What is "learn"[0]?', o: ['"l"', '"e"', '"n"'], a: 0, why: 'Counting starts at 0, so index 0 is the first letter.' },
  'python/if-else': { q: 'What marks the code that belongs to an if in Python?', o: ['Curly brackets', 'Indentation', 'Semicolons'], a: 1, why: 'Python uses the spaces at the start of the line (indentation) to group code.' },
  'python/loops': { q: 'What does range(3) produce?', o: ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3'], a: 1, why: 'range(3) starts at 0 and stops before 3.' },
  'python/lists': { q: 'Which call adds an item to the end of a list?', o: ['items.add(4)', 'items.append(4)', 'items.push(4)'], a: 1, why: 'In Python the method is append.' },
  'python/dictionaries': { q: 'How do you read the value stored under "name" in a dict d?', o: ['d["name"]', 'd.name', 'd(name)'], a: 0, why: 'Square brackets with the key look up the value.' },
  'python/functions-and-lists': { q: 'What does a function return if it has no return statement?', o: ['0', 'None', 'An error'], a: 1, why: 'Python gives back None when nothing is returned.' },
  'python/recursion': { q: 'What stops a recursive function from running forever?', o: ['A base case', 'A bigger number', 'A print statement'], a: 0, why: 'The base case is the simple answer that ends the chain of calls.' },
  'sql/select-basics': { q: 'Which query returns every column of the table students?', o: ['SELECT * FROM students', 'GET ALL students', 'SELECT students'], a: 0, why: 'The star * means all columns.' },
  'sql/where-and-order': { q: 'Which clause filters rows?', o: ['ORDER BY', 'WHERE', 'LIMIT'], a: 1, why: 'WHERE keeps only rows that match a condition.' },
  'sql/group-by': { q: 'What does GROUP BY do together with COUNT(*)?', o: ['Counts rows in each group', 'Sorts the table', 'Deletes duplicates'], a: 0, why: 'GROUP BY splits rows into groups, and COUNT works inside each group.' },
  'sql/joins': { q: 'What does an INNER JOIN return?', o: ['Rows that match in both tables', 'All rows of the first table', 'All rows of both tables'], a: 0, why: 'INNER JOIN keeps only the rows that have a match on both sides.' },
  'dsa/big-o-thinking': { q: 'Which grows slowest as the data gets bigger?', o: ['O(n²)', 'O(n)', 'O(1)'], a: 2, why: 'O(1) takes the same time whatever the size. O(n²) grows fastest of these.' },
  'dsa/stacks': { q: 'You push A, B, C onto a stack and pop once. What comes out?', o: ['A', 'C', 'B'], a: 1, why: 'A stack is last in, first out. C went in last, so it comes out first.' },
  'dsa/queues': { q: 'You enqueue A, B, C and dequeue once. What comes out?', o: ['A', 'B', 'C'], a: 0, why: 'A queue is first in, first out. A joined first, so it leaves first.' },
  'dsa/binary-search': { q: 'What must be true about the list before using binary search?', o: ['It is sorted', 'It has no numbers', 'It is short'], a: 0, why: 'Cutting the list in half only works when the values are in order.' },
  'dsa/bubble-sort': { q: 'What does bubble sort do on each step?', o: ['Compares neighbours and swaps if needed', 'Splits the list in half', 'Picks a random item'], a: 0, why: 'It compares two neighbours and swaps them when they are in the wrong order.' },
  'dsa/hash-maps': { q: 'Why is a dictionary good for the two-sum trick?', o: ['Looking up a key is very fast', 'It keeps items sorted', 'It uses less memory'], a: 0, why: 'A lookup takes about the same time however big the dictionary is.' },
  'dsa/linked-list': { q: 'What does the last node of a linked list point to?', o: ['The first node', 'None', 'Itself'], a: 1, why: 'None marks the end of the chain.' },
  'dsa/recursion': { q: 'What is the base case of factorial(n)?', o: ['n == 1', 'n == 100', 'n < 0'], a: 0, why: 'factorial(1) is simply 1, so the calls stop there.' },
  'dsa/binary-tree': { q: 'In a binary search tree, where do smaller values go?', o: ['Left', 'Right', 'At the top'], a: 0, why: 'Smaller goes left and bigger goes right, so an in-order walk gives sorted values.' },
  'dsa/graph-bfs': { q: 'Which data structure does breadth-first search use?', o: ['A queue', 'A stack', 'A tree'], a: 0, why: 'A queue makes it visit the nearest nodes first.' },
  'ai-basics/what-is-machine-learning': { q: 'How does machine learning differ from normal programming?', o: ['It learns the rules from examples', 'It needs no data', 'It cannot make mistakes'], a: 0, why: 'Instead of writing rules by hand, you show examples and the model finds the pattern.' },
  'ai-basics/gradient-descent': { q: 'What does gradient descent do?', o: ['Nudges values downhill to reduce the error', 'Adds more data', 'Prints the loss'], a: 0, why: 'It moves the model a little in the direction that lowers the error, again and again.' },
  'ai-basics/train-test-split-accuracy': { q: 'Why keep a separate test set?', o: ['To check the model on data it has not seen', 'To make training faster', 'To store backups'], a: 0, why: 'A model can memorise training data. The test set shows how it does on new data.' },
  'genai/embeddings-similarity': { q: 'What do embeddings let us measure?', o: ['How similar two pieces of text are in meaning', 'How long a text is', 'How fast a model runs'], a: 0, why: 'Similar meanings get vectors that point in similar directions.' },
  'genai/prompt-injection': { q: 'What is prompt injection?', o: ['Hidden text that tries to change what the AI does', 'A faster way to prompt', 'A type of database'], a: 0, why: 'Untrusted text can contain instructions. Treat it as data, not as commands.' },
  'git/branches': { q: 'Why make a branch?', o: ['To try changes without touching main', 'To delete old code', 'To speed up the computer'], a: 0, why: 'Your experiment stays on its own line until you are happy to merge it.' },
  'rest-api/status-and-errors': { q: 'What does status code 404 mean?', o: ['Not found', 'Success', 'Server crashed'], a: 0, why: '404 means the thing you asked for does not exist at that address.' }
};

// The other lessons: one line each in quizzes-more.txt.  lesson ¦ question ¦ right answer ¦ wrong ¦ wrong ¦ why
require('fs').readFileSync(require('path').join(__dirname, 'quizzes-more.txt'), 'utf8').split('\n').forEach((line) => {
  const p = line.split('¦').map((x) => x.trim());
  if (p.length < 2) return;
  if (p.length !== 6) throw new Error('Quiz line needs 6 parts: ' + line.slice(0, 60));
  module.exports[p[0]] = { q: p[1], o: [p[2], p[3], p[4]], a: 0, why: p[5] };
});
