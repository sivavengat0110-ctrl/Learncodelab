module.exports = {
 "id": "lua",
 "course": {
  "name": "Lua",
  "badge": "Lua",
  "color": "#E0E7FF",
  "ink": "#1E1B4B",
  "mode": "lua",
  "runtime": "lua",
  "file": "main.lua",
  "lang": "lua",
  "tagline": "Small, fast and easy",
  "desc": "Learn Lua, a tiny and fast language used in games and apps: print, variables, tables and functions."
 },
 "order": [
  "hello-lua",
  "tables",
  "functions"
 ],
 "lessons": [
  {
   "slug": "hello-lua",
   "title": "Hello, Lua",
   "desc": "Print your first line with print.",
   "body": "Lua is tiny and simple. No semicolons needed.\n\n~~~\nprint(\"Hello\")\n~~~",
   "starter": "print(\"Hello\")\n",
   "task": "Print <strong>Hello, LearnCodeLab!</strong>.",
   "solution": "print(\"Hello, LearnCodeLab!\")\n",
   "expect": { in: "code", re: /print\(\s*\"Hello, LearnCodeLab!\"\s*\)/ }
  },
  {
   "slug": "tables",
   "title": "Tables",
   "desc": "Use Lua tables as lists and dictionaries.",
   "body": "A **table** is Lua's only data structure. It can be a list or a dictionary.\n\n~~~\nlocal fruits = {\"apple\", \"mango\"}\nprint(fruits[1])   -- Lua counts from 1\nlocal user = {name = \"Asha\"}\nprint(user.name)\n~~~\n\nNotice lists start at **1**, not 0.",
   "starter": "local fruits = {\"apple\", \"mango\"}\nprint(fruits[0])\n",
   "task": "Lua lists start at 1. Print <code>fruits[1]</code> instead.",
   "solution": "local fruits = {\"apple\", \"mango\"}\nprint(fruits[1])\n",
   "expect": { in: "code", re: /print\(\s*fruits\[1\]\s*\)/ }
  },
  {
   "slug": "functions",
   "title": "Functions",
   "desc": "Write functions and loops in Lua.",
   "body": "~~~\nfunction square(n)\n  return n * n\nend\n\nfor i = 1, 3 do\n  print(square(i))\nend\n~~~\n\nBlocks end with [[end]].",
   "starter": "function square(n)\n  return n\nend\nprint(square(6))\n",
   "task": "Fix <code>square</code> to return <code>n * n</code>. It should print <strong>36</strong>.",
   "solution": "function square(n)\n  return n * n\nend\nprint(square(6))\n",
   "expect": { in: "code", re: /return\s+n\s*\*\s*n/ }
  }
 ]
};
