module.exports = {
 "id": "excel",
 "course": {
  "name": "Excel Formulas",
  "badge": "Xl",
  "color": "#DCFCE7",
  "ink": "#14532D",
  "mode": "remote",
  "runtime": "none",
  "file": "formula.txt",
  "lang": "plaintext",
  "tagline": "Spreadsheet skills for work",
  "desc": "Learn the Excel formulas people use every day: SUM, AVERAGE, IF and lookups. Type the formula and it is checked."
 },
 "order": [
  "sum-average",
  "if",
  "lookup"
 ],
 "lessons": [
  {
   "slug": "sum-average",
   "title": "SUM and AVERAGE",
   "desc": "Add up and average a range of cells.",
   "body": "A formula starts with [[=]]. A **range** like [[B2:B6]] means all cells from B2 to B6.\n\n~~~\n=SUM(B2:B6)\n=AVERAGE(B2:B6)\n~~~\n\n[[SUM]] adds, [[AVERAGE]] finds the mean, [[MAX]] and [[MIN]] find the biggest and smallest.",
   "starter": "=B2+B3+B4+B5+B6\n",
   "task": "Rewrite it with the <code>SUM</code> function over the range <code>B2:B6</code>.",
   "solution": "=SUM(B2:B6)\n",
   "expect": { in: "code", re: /=\s*SUM\(\s*B2:B6\s*\)/ }
  },
  {
   "slug": "if",
   "title": "IF decisions",
   "desc": "Make a formula choose between two answers.",
   "body": "[[IF(test, if_true, if_false)]] picks an answer.\n\n~~~\n=IF(B2>=50, \"Pass\", \"Fail\")\n~~~\n\nText goes in double quotes. Use [[AND]] and [[OR]] to combine tests.",
   "starter": "=IF(B2>50,\"Pass\")\n",
   "task": "Write a full IF: <code>=IF(B2&gt;=50,\"Pass\",\"Fail\")</code>.",
   "solution": "=IF(B2>=50,\"Pass\",\"Fail\")\n",
   "expect": { in: "code", re: /=\s*IF\(\s*B2>=50\s*,\s*\"Pass\"\s*,\s*\"Fail\"\s*\)/ }
  },
  {
   "slug": "lookup",
   "title": "Lookups",
   "desc": "Find a value in a table with XLOOKUP.",
   "body": "A **lookup** finds a row by a key, like finding a price by product name.\n\n~~~\n=XLOOKUP(E2, A2:A10, B2:B10)\n~~~\n\nIt means: find E2 in A2:A10, and return the matching value from B2:B10. Older files use [[VLOOKUP]].",
   "starter": "=XLOOKUP(E2, A2:A10)\n",
   "task": "Add the third part, the column to return: <code>=XLOOKUP(E2, A2:A10, B2:B10)</code>.",
   "solution": "=XLOOKUP(E2, A2:A10, B2:B10)\n",
   "expect": { in: "code", re: /=\s*XLOOKUP\(\s*E2\s*,\s*A2:A10\s*,\s*B2:B10\s*\)/ }
  }
 ]
};
