module.exports = {
 "id": "powerbi",
 "course": {
  "name": "Power BI and DAX",
  "badge": "BI",
  "color": "#FEF9C3",
  "ink": "#713F12",
  "mode": "remote",
  "runtime": "none",
  "file": "measure.dax",
  "lang": "plaintext",
  "tagline": "Turn data into dashboards",
  "desc": "Learn the thinking behind Power BI reports and the DAX formulas that power them: measures, SUM and CALCULATE. Type the formula and it is checked."
 },
 "order": [
  "measures",
  "calculate",
  "star-schema"
 ],
 "lessons": [
  {
   "slug": "measures",
   "title": "Measures",
   "desc": "Create your first DAX measure.",
   "body": "In Power BI you load data, build a **model**, then create **visuals**. Calculations are written in **DAX**. A **measure** is a calculation that changes with the filters on the page.\n\n~~~\nTotal Sales = SUM(Sales[Amount])\n~~~\n\nThe name comes first, then [[=]], then the formula. [[Sales[Amount]]] means the Amount column of the Sales table.",
   "starter": "Total Sales = \n",
   "task": "Write the measure: <code>Total Sales = SUM(Sales[Amount])</code>.",
   "solution": "Total Sales = SUM(Sales[Amount])\n",
   "expect": { in: "code", re: /Total Sales\s*=\s*SUM\(\s*Sales\[Amount\]\s*\)/ }
  },
  {
   "slug": "calculate",
   "title": "CALCULATE",
   "desc": "Change the filter of a measure with CALCULATE.",
   "body": "[[CALCULATE]] is the most important DAX function. It calculates something with a **different filter**.\n\n~~~\nIndia Sales =\nCALCULATE(\n    SUM(Sales[Amount]),\n    Sales[Country] = \"India\"\n)\n~~~",
   "starter": "India Sales =\nCALCULATE(\n    SUM(Sales[Amount])\n)\n",
   "task": "Add the filter <code>Sales[Country] = \"India\"</code> as the second argument.",
   "solution": "India Sales =\nCALCULATE(\n    SUM(Sales[Amount]),\n    Sales[Country] = \"India\"\n)\n",
   "expect": { in: "code", re: /Sales\[Country\]\s*=\s*\"India\"/ }
  },
  {
   "slug": "star-schema",
   "title": "Star schema",
   "desc": "Model data as one fact table and several dimension tables.",
   "body": "Good Power BI reports use a **star schema**: one big **fact** table of events (sales) in the middle, and small **dimension** tables around it (customers, products, dates). Tables link by keys, and filters flow from dimensions to the fact table.\n\nA measure that counts customers:\n\n~~~\nCustomers = DISTINCTCOUNT(Sales[CustomerID])\n~~~",
   "starter": "Customers = COUNT(Sales[CustomerID])\n",
   "task": "Count each customer once: use <code>DISTINCTCOUNT</code> instead of <code>COUNT</code>.",
   "solution": "Customers = DISTINCTCOUNT(Sales[CustomerID])\n",
   "expect": { in: "code", re: /DISTINCTCOUNT\(\s*Sales\[CustomerID\]\s*\)/ }
  }
 ]
};
