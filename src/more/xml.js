const R = String.raw;
module.exports = {
  id: 'xml',
  course: { name: 'XML', badge: 'XML', color: '#FEF3C7', ink: '#78350F', mode: 'web', lang: 'html', tagline: 'Data that describes itself', desc: 'Learn XML, the tag-based format used for configuration, feeds and data exchange: elements, attributes and reading XML with JavaScript.' },
  order: ['elements','attributes','parse-xml'],
  lessons: [
    { slug: 'elements', title: 'Elements and structure', desc: 'Write well-formed XML with nested elements and one root.',
      body: R`
XML looks like HTML but **you invent the tags**. Rules:

- exactly one **root** element
- every tag is closed
- tags are case sensitive and properly nested

~~~
<student>
  <name>Asha</name>
  <age>21</age>
</student>
~~~`,
      starter: '<pre id="out"></pre>\n<script>\n  const xml = `<student>\n  <name>Asha</name>\n</student>`;\n  const doc = new DOMParser().parseFromString(xml, "text/xml");\n  document.getElementById("out").textContent = doc.querySelector("name").textContent;\n</script>',
      task: 'Add an <code>&lt;age&gt;21&lt;/age&gt;</code> element inside <code>&lt;student&gt;</code>.',
      solution: '<pre id="out"></pre>\n<script>\n  const xml = `<student>\n  <name>Asha</name>\n  <age>21</age>\n</student>`;\n  const doc = new DOMParser().parseFromString(xml, "text/xml");\n  document.getElementById("out").textContent = doc.querySelector("name").textContent;\n</script>',
      expect: { in: 'code', re: /<age>\s*21\s*<\/age>/ } },
    { slug: 'attributes', title: 'Attributes', desc: 'Add extra information to XML elements with attributes.',
      body: R`
Attributes sit inside the opening tag and values must be in quotes.

~~~
<book id="7" lang="en">Learn XML</book>
~~~

Use attributes for small facts about the element, and child elements for the main data.`,
      starter: '<pre id="out"></pre>\n<script>\n  const xml = `<book>Learn XML</book>`;\n  const doc = new DOMParser().parseFromString(xml, "text/xml");\n  document.getElementById("out").textContent = doc.documentElement.textContent;\n</script>',
      task: 'Give <code>&lt;book&gt;</code> the attribute <code>id="7"</code>.',
      solution: '<pre id="out"></pre>\n<script>\n  const xml = `<book id="7">Learn XML</book>`;\n  const doc = new DOMParser().parseFromString(xml, "text/xml");\n  document.getElementById("out").textContent = doc.documentElement.textContent;\n</script>',
      expect: { in: 'code', re: /<book\s+id="7"\s*>/ } },
    { slug: 'parse-xml', title: 'Reading XML with JavaScript', desc: 'Parse an XML string with DOMParser and read values from it.',
      body: R`
JavaScript can read XML with [[DOMParser]].

~~~
const doc = new DOMParser().parseFromString(xml, "text/xml");
doc.querySelector("name").textContent;   // "Asha"
doc.documentElement.getAttribute("id");  // attribute value
~~~`,
      starter: '<pre id="out"></pre>\n<script>\n  const xml = `<student id="5"><name>Asha</name></student>`;\n  const doc = new DOMParser().parseFromString(xml, "text/xml");\n  let id = "";\n  document.getElementById("out").textContent = "id = " + id;\n</script>',
      task: 'Read the attribute with <code>doc.documentElement.getAttribute("id")</code> and store it in <code>id</code>.',
      solution: '<pre id="out"></pre>\n<script>\n  const xml = `<student id="5"><name>Asha</name></student>`;\n  const doc = new DOMParser().parseFromString(xml, "text/xml");\n  let id = doc.documentElement.getAttribute("id");\n  document.getElementById("out").textContent = "id = " + id;\n</script>',
      expect: { in: 'code', re: /getAttribute\(\s*["']id["']\s*\)/ } }
  ]
};
