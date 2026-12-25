module.exports = {
 "id": "springboot",
 "course": {
  "name": "Spring Boot",
  "badge": "Spr",
  "color": "#DCFCE7",
  "ink": "#14532D",
  "mode": "remote",
  "runtime": "none",
  "file": "Main.java",
  "lang": "java",
  "tagline": "Java back ends made simple",
  "desc": "Learn Spring Boot, the most used Java framework for back ends: controllers, REST endpoints and services. Practice-and-check lessons."
 },
 "order": [
  "rest-controller",
  "path-variables",
  "service-layer"
 ],
 "lessons": [
  {
   "slug": "rest-controller",
   "title": "A REST controller",
   "desc": "Create a Spring Boot controller that answers a web request.",
   "body": "Spring Boot lets you build a web API with very little setup. A **controller** class handles requests.\n\n~~~\n@RestController\npublic class HelloController {\n\n    @GetMapping(\"/hello\")\n    public String hello() {\n        return \"Hello\";\n    }\n}\n~~~\n\n[[@RestController]] marks the class, [[@GetMapping]] connects a URL to the method.",
   "starter": "@RestController\npublic class HelloController {\n\n    @GetMapping(\"/hello\")\n    public String hello() {\n        return \"Hello\";\n    }\n}\n",
   "task": "Return <strong>Hello, LearnCodeLab!</strong> from the method.",
   "solution": "@RestController\npublic class HelloController {\n\n    @GetMapping(\"/hello\")\n    public String hello() {\n        return \"Hello, LearnCodeLab!\";\n    }\n}\n",
   "expect": { in: "code", re: /return\s+\"Hello, LearnCodeLab!\"/ }
  },
  {
   "slug": "path-variables",
   "title": "Path variables",
   "desc": "Read a value from the URL with @PathVariable.",
   "body": "A URL can carry a value, like [[/users/7]]. Capture it with a **path variable**.\n\n~~~\n@GetMapping(\"/users/{id}\")\npublic String user(@PathVariable int id) {\n    return \"User \" + id;\n}\n~~~",
   "starter": "@RestController\npublic class UserController {\n\n    @GetMapping(\"/users/{id}\")\n    public String user() {\n        return \"User\";\n    }\n}\n",
   "task": "Add the parameter <code>@PathVariable int id</code> and return <code>\"User \" + id</code>.",
   "solution": "@RestController\npublic class UserController {\n\n    @GetMapping(\"/users/{id}\")\n    public String user(@PathVariable int id) {\n        return \"User \" + id;\n    }\n}\n",
   "expect": { in: "code", re: /@PathVariable\s+int\s+id[\s\S]*return\s+\"User\s*\"\s*\+\s*id/ }
  },
  {
   "slug": "service-layer",
   "title": "Services",
   "desc": "Keep logic in a @Service class and inject it into a controller.",
   "body": "Controllers should be thin. Put the real work in a **service**, and let Spring give it to the controller (**dependency injection**).\n\n~~~\n@Service\npublic class GreetingService {\n    public String greet(String name) { return \"Hi \" + name; }\n}\n~~~\n\n[[@Service]] tells Spring to create and manage the object.",
   "starter": "public class GreetingService {\n    public String greet(String name) {\n        return \"Hi \" + name;\n    }\n}\n",
   "task": "Mark the class with the <code>@Service</code> annotation on the line above it.",
   "solution": "@Service\npublic class GreetingService {\n    public String greet(String name) {\n        return \"Hi \" + name;\n    }\n}\n",
   "expect": { in: "code", re: /@Service\s+public\s+class\s+GreetingService/ }
  }
 ]
};
