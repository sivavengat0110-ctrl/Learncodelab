const R = String.raw;
module.exports = {
  id: 'regex',
  course: { name: 'Regular Expressions', badge: '.*', color: '#FFE4E6', ink: '#881337', mode: 'python', lang: 'python', tagline: 'Find patterns in text', desc: 'Search, extract and replace patterns in text with regular expressions in Python: digits, emails, groups and masking.' },
  order: ['search-digits','find-emails','replace-mask','groups-dates'],
  lessons: [
    { slug: 'search-digits', title: 'Searching for a pattern', desc: 'Find the first match of a pattern in text with re.search and read the matching part.',
      body: R`
A **regular expression** (regex) is a pattern that describes text. Python has the [[re]] module.

Useful pieces:

- [[\d]] one digit, [[\w]] a letter, digit or underscore, [[\s]] a space
- [[+]] one or more, [[*]] zero or more
- [[.]] any character

~~~
import re
text = "Order 4521 shipped"
m = re.search(r"\d+", text)
print(m.group())
~~~

[[\d+]] means "one or more digits". [[re.search]] returns a match object, or [[None]] if nothing matched. Always write patterns as raw strings: [[r"..."]].`,
      starter: R`import re

text = "Order 4521 shipped"
m = re.search(r"\d+", text)
print(text)`,
      task: 'Print only the matched digits with <code>m.group()</code>. It should print <strong>4521</strong>.',
      solution: R`import re

text = "Order 4521 shipped"
m = re.search(r"\d+", text)
print(m.group())`,
      expect: { in: 'out', re: /^\s*4521\s*$/ } },
    { slug: 'find-emails', title: 'Finding all matches', desc: 'Pull every email address out of a text with re.findall.',
      body: R`
[[re.findall]] returns **all** matches as a list.

~~~
import re
text = "Write to a@x.com or b@y.org today"
emails = re.findall(r"[\w.]+@[\w.]+", text)
print(emails)
~~~

The pattern reads: some word characters or dots, then an at sign, then more word characters or dots. Real email validation is much more complicated, but this is fine for quick extraction.`,
      starter: R`import re

text = "Write to a@x.com or b@y.org today"
print(text)`,
      task: 'Use <code>re.findall(r"[\w.]+@[\w.]+", text)</code> and print the list.',
      solution: R`import re

text = "Write to a@x.com or b@y.org today"
print(re.findall(r"[\w.]+@[\w.]+", text))`,
      expect: { in: 'out', re: /\['a@x\.com', 'b@y\.org'\]/ } },
    { slug: 'replace-mask', title: 'Replacing text with re.sub', desc: 'Mask private data such as phone numbers by replacing patterns with re.sub.',
      body: R`
[[re.sub(pattern, replacement, text)]] replaces every match.

~~~
import re
print(re.sub(r"\d", "*", "Phone 98765"))   # Phone *****
~~~

Data teams use this to hide private information (phone numbers, card numbers) before sharing data, or to clean messy text before training a model.`,
      starter: R`import re

text = "Phone 98765"
print(text)`,
      task: 'Replace every digit with <code>*</code> using <code>re.sub</code>. It should print <strong>Phone *****</strong>.',
      solution: R`import re

text = "Phone 98765"
print(re.sub(r"\d", "*", text))`,
      expect: { in: 'out', re: /Phone \*{5}/ } },
    { slug: 'groups-dates', title: 'Groups: splitting a date', desc: 'Capture parts of a match with parentheses groups, using a date as the example.',
      body: R`
Put parentheses around part of a pattern to **capture** it as a group.

~~~
import re
m = re.match(r"(\d{2})-(\d{2})-(\d{4})", "24-12-2026")
print(m.group(1))   # 24  (day)
print(m.group(2))   # 12  (month)
print(m.group(3))   # 2026 (year)
~~~

[[\d{2}]] means exactly two digits. [[m.groups()]] gives all groups at once as a tuple.`,
      starter: R`import re

m = re.match(r"(\d{2})-(\d{2})-(\d{4})", "24-12-2026")
print(m.group(1))`,
      task: 'Print the <strong>year</strong> instead (the third group). It should print <strong>2026</strong>.',
      solution: R`import re

m = re.match(r"(\d{2})-(\d{2})-(\d{4})", "24-12-2026")
print(m.group(3))`,
      expect: { in: 'out', re: /^\s*2026\s*$/ } }
  ]
};
