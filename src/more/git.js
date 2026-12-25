const R = String.raw;
module.exports = {
  id: 'git',
  course: { name: 'Git Basics', badge: 'Git', color: '#E0E7FF', ink: '#3730A3', mode: 'python', lang: 'python', tagline: 'Save, branch and merge your work', desc: 'Learn how Git works: commits, branches, merging and the staging area. You practise the ideas with tiny Python models, and every lesson lists the real Git commands to use on your computer.' },
  order: ['commits','branches','merging','staging-area','command-cheatsheet'],
  lessons: [
    { slug: 'commits', title: 'Commits: saving snapshots', desc: 'Understand what a Git commit is, a saved snapshot of your project with a message, and how history builds up.',
      body: R`
**Git** is a tool that remembers every version of your project. Each saved version is a **commit**: a snapshot plus a short message saying what changed.

On your computer you would type:

~~~
git init                      # start tracking this folder
git add .                     # choose the changes to save
git commit -m "first version" # save the snapshot
git log                       # see the history
~~~

To see the idea, here is a tiny model. A list of messages is the history, and each commit adds one at the end.

~~~
history = []

def commit(message):
    history.append(message)

commit("first")
for number, message in enumerate(history, 1):
    print(f"{number}. {message}")
~~~

Good commit messages are short and say **what** and **why**.`,
      starter: 'history = []\n\ndef commit(message):\n    history.append(message)\n\ncommit("first")\nfor number, message in enumerate(history, 1):\n    print(f"{number}. {message}")',
      task: 'Make a second commit with the message <strong>add homepage</strong> before the loop.',
      solution: 'history = []\n\ndef commit(message):\n    history.append(message)\n\ncommit("first")\ncommit("add homepage")\nfor number, message in enumerate(history, 1):\n    print(f"{number}. {message}")',
      expect: { in: 'out', re: /1\. first\s+2\. add homepage/ } },
    { slug: 'branches', title: 'Branches: working safely', desc: 'Learn why Git branches let you try new ideas without touching the working version of your project.',
      body: R`
A **branch** is a separate line of work. The main line is usually called [[main]]. You make a branch to try a new feature, and [[main]] stays safe.

@@anim git

~~~
git branch feature        # create a branch
git switch feature        # move to it
# ... edit and commit ...
git switch main           # go back, your feature is not here yet
~~~

Model: a branch is a list of commits. A new branch starts as a copy of main.

~~~
branches = {"main": ["init"]}
branches["feature"] = list(branches["main"])   # copy
branches["feature"].append("login page")
print("main:", len(branches["main"]))
print("feature:", len(branches["feature"]))
~~~

[[main]] still has 1 commit while [[feature]] has 2. That is the whole point.`,
      starter: 'branches = {"main": ["init"]}\nbranches["feature"] = list(branches["main"])\nprint("main:", len(branches["main"]))\nprint("feature:", len(branches["feature"]))',
      task: 'Add a commit <code>"login page"</code> to the <strong>feature</strong> branch (use <code>append</code>) before printing. Main must stay at 1.',
      solution: 'branches = {"main": ["init"]}\nbranches["feature"] = list(branches["main"])\nbranches["feature"].append("login page")\nprint("main:", len(branches["main"]))\nprint("feature:", len(branches["feature"]))',
      expect: { in: 'out', re: /main: 1\s+feature: 2/ } },
    { slug: 'merging', title: 'Merging branches', desc: 'Bring the work of a feature branch back into main with git merge, and see what a merge does.',
      body: R`
When the feature is ready, you **merge** it into [[main]].

~~~
git switch main
git merge feature
~~~

Git adds the new commits from [[feature]] into [[main]]. If both branches changed the **same lines**, Git cannot decide and shows a **merge conflict**. You open the file, choose the right text and commit.

Model:

~~~
main = ["init"]
feature = ["init", "login"]

def merge(target, source):
    for c in source:
        if c not in target:
            target.append(c)

print(main)
~~~

The model's merge adds commits the target is missing.`,
      starter: 'main = ["init"]\nfeature = ["init", "login"]\n\ndef merge(target, source):\n    for c in source:\n        if c not in target:\n            target.append(c)\n\nprint(main)',
      task: 'Call <code>merge(main, feature)</code> before printing. Main should become <code>[\'init\', \'login\']</code>.',
      solution: 'main = ["init"]\nfeature = ["init", "login"]\n\ndef merge(target, source):\n    for c in source:\n        if c not in target:\n            target.append(c)\n\nmerge(main, feature)\nprint(main)',
      expect: { in: 'out', re: /\['init', 'login'\]/ } },
    { slug: 'staging-area', title: 'The staging area', desc: 'Understand git add and the staging area, the waiting room where you choose what goes into the next commit.',
      body: R`
Git has a middle step. [[git add]] puts changes in the **staging area**, a waiting room. [[git commit]] then saves **only what is staged**.

~~~
git status            # what changed, what is staged
git add index.html    # stage one file
git commit -m "update homepage"
~~~

Why? You may have changed 5 files but want 2 separate commits, one per idea. Staging lets you pick.

Model:

~~~
staged = []
def add(name):
    staged.append(name)

def commit():
    print("committed:", ", ".join(staged))

add("a.txt")
commit()
~~~`,
      starter: 'staged = []\n\ndef add(name):\n    staged.append(name)\n\ndef commit():\n    print("committed:", ", ".join(staged))\n\nadd("a.txt")\ncommit()',
      task: 'Stage <strong>b.txt</strong> as well, before the commit. Output: <strong>committed: a.txt, b.txt</strong>.',
      solution: 'staged = []\n\ndef add(name):\n    staged.append(name)\n\ndef commit():\n    print("committed:", ", ".join(staged))\n\nadd("a.txt")\nadd("b.txt")\ncommit()',
      expect: { in: 'out', re: /committed: a\.txt, b\.txt/ } },
    { slug: 'command-cheatsheet', title: 'Everyday Git commands', desc: 'A cheat sheet of the Git commands you will use every day, plus how to share code on GitHub.',
      body: R`
These commands cover most daily work:

- [[git status]]: what changed?
- [[git add .]]: stage everything
- [[git commit -m "message"]]: save
- [[git log --oneline]]: short history
- [[git switch -c name]]: create and move to a branch
- [[git pull]]: get new work from the server
- [[git push]]: send your commits to GitHub

To put a project on **GitHub**: make an empty repository there, then run:

~~~
git remote add origin <address-of-your-repo>
git push -u origin main
~~~

Never commit passwords or API keys. If a file must stay private, list it in a file called [[.gitignore]].

Here is a cheat sheet stored as a dictionary. Add one more entry.`,
      starter: 'cheat = {\n    "save work": "git commit -m",\n    "send to GitHub": "git push",\n}\nprint(cheat["save work"])',
      task: 'Add <code>"see history": "git log"</code> to the dictionary and print that entry instead.',
      solution: 'cheat = {\n    "save work": "git commit -m",\n    "send to GitHub": "git push",\n    "see history": "git log",\n}\nprint(cheat["see history"])',
      expect: { in: 'out', re: /^\s*git log\s*$/ } }
  ]
};
