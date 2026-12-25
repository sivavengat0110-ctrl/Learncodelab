module.exports = {
 "id": "django",
 "course": {
  "name": "Django",
  "badge": "Dj",
  "color": "#D1FAE5",
  "ink": "#064E3B",
  "mode": "remote",
  "runtime": "none",
  "file": "main.py",
  "lang": "python",
  "tagline": "Web apps in Python, batteries included",
  "desc": "Learn Django, the popular Python web framework: URLs, views, models and templates. Lessons are practice-and-check, because Django needs a server."
 },
 "order": [
  "urls-views",
  "models",
  "templates"
 ],
 "lessons": [
  {
   "slug": "urls-views",
   "title": "URLs and views",
   "desc": "Connect a URL to a Django view that returns a response.",
   "body": "In Django, a **view** is a Python function that receives a request and returns a response. A **URL pattern** connects a web address to a view.\n\n~~~\n# views.py\nfrom django.http import HttpResponse\n\ndef hello(request):\n    return HttpResponse(\"Hello\")\n\n# urls.py\nfrom django.urls import path\nurlpatterns = [path(\"hello/\", hello)]\n~~~\n\nVisiting [[/hello/]] runs the [[hello]] function. Django needs a server to run, so on this site you practise the code and it is checked.",
   "starter": "from django.http import HttpResponse\n\ndef hello(request):\n    return HttpResponse(\"Hello\")\n",
   "task": "Change the view so it returns <code>HttpResponse(\"Hello, LearnCodeLab!\")</code>.",
   "solution": "from django.http import HttpResponse\n\ndef hello(request):\n    return HttpResponse(\"Hello, LearnCodeLab!\")\n",
   "expect": { in: "code", re: /HttpResponse\(\s*\"Hello, LearnCodeLab!\"\s*\)/ }
  },
  {
   "slug": "models",
   "title": "Models",
   "desc": "Describe database tables as Python classes with Django models.",
   "body": "A **model** is a Python class that describes a database table. Each attribute is a column.\n\n~~~\nfrom django.db import models\n\nclass Course(models.Model):\n    title = models.CharField(max_length=100)\n    lessons = models.IntegerField()\n~~~\n\nDjango turns this into SQL for you with [[python manage.py makemigrations]] and [[migrate]].",
   "starter": "from django.db import models\n\nclass Course(models.Model):\n    title = models.CharField(max_length=100)\n",
   "task": "Add a column <code>lessons = models.IntegerField()</code> to the model.",
   "solution": "from django.db import models\n\nclass Course(models.Model):\n    title = models.CharField(max_length=100)\n    lessons = models.IntegerField()\n",
   "expect": { in: "code", re: /lessons\s*=\s*models\.IntegerField\(\s*\)/ }
  },
  {
   "slug": "templates",
   "title": "Templates",
   "desc": "Show data in HTML with Django template variables and loops.",
   "body": "A **template** is an HTML file with placeholders. Double curly brackets show a value. [[{% for %}]] loops.\n\n~~~\n<h1>{{ title }}</h1>\n<ul>\n{% for c in courses %}\n  <li>{{ c.title }}</li>\n{% endfor %}\n</ul>\n~~~",
   "starter": "<ul>\n</ul>\n",
   "task": "Inside the list, loop with <code>{% for c in courses %}</code>, print <code>&lt;li&gt;{{ c.title }}&lt;/li&gt;</code> and close with <code>{% endfor %}</code>.",
   "solution": "<ul>\n{% for c in courses %}\n  <li>{{ c.title }}</li>\n{% endfor %}\n</ul>\n",
   "expect": { in: "code", re: /\{%\s*for\s+c\s+in\s+courses\s*%\}[\s\S]*\{\{\s*c\.title\s*\}\}[\s\S]*\{%\s*endfor\s*%\}/ }
  }
 ]
};
