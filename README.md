# LearnCodeLab

A coding school that runs in the browser: 125 courses from basics to advanced, 1,424 lessons in small levels, badges to share, 93 career pages, study plans, comparisons, guides and 13 online compilers.
It is a static website. The finished website is in the `site/` folder.

## 1. See it on your computer
1. Unzip into a **new** folder and open that folder in VS Code.
2. Press **Go Live** at the bottom right of VS Code (the "Live Server" extension). The website opens. You can also right-click `site/index.html` and choose "Open with Live Server".
3. Keep the internet on. The code editor and the languages load from a public CDN.
4. Live Server shows the folder `site/`. After an update from a zip file, build it new first: `node src/build.js` (needs Node.js, nodejs.org). Without this you see the old website. Your keys are only on GitHub, so accounts and plans do not work on your own computer.
5. Still seeing an old version? Press Ctrl + Shift + R.

## 2. Change things
| I want to... | Edit |
|---|---|
| Add or change lessons | `src/more/` (one file per topic) and `src/data.js` |
| Add a course the easy way | a text file in `src/lessons/` (the format is explained at the top of `src/more/zzz-lessons.js`), then add its id to `COURSE_ORDER` and `CATEGORIES` in `src/data.js` |
| Career pages | `src/career/roles-*.txt` (jobs), `tech.txt` (technologies), `certs.txt` (certificates). `node src/career/index.js` finds mistakes |
| Comparisons, maps, checklists, resources | `src/career/compare.txt` and `guides.txt` |
| 30, 90 and 180 day plans | `src/career/plans.txt` |
| Levels of a course | made by themselves: 2 to 4 lessons each. The marks `mid=` and `adv=` in the lesson files say where Intermediate and Advanced begin |
| Demos on the home page | `DEMOS` in `assets/home.js` (18 small projects, three new ones on every visit) |
| Questions on the home page | `src/home-questions.js` |
| Software engineer path | the rules at the top of `assets/path.js` |
| Words the search understands | `ALIAS` and `MORE` in `assets/search.js` |
| Quick questions | `src/quizzes.js`, `src/quizzes-more.txt`, or `quiz` inside a lesson |
| Animations | every lesson has one. Change them in `src/anims/` (one text file per topic), or write `@@steps`, `@@trace`, `@@talk` or `@@look` in a lesson (see `src/md.js`). The drawing is in `assets/anim.js` |
| AI Engineer roadmap, menu groups | `src/data.js` |
| Picture that LinkedIn and WhatsApp show for the site | `assets/og.jpg` (1200 x 630) |
| Site name, domain, contact email | top of `src/build.js` (`SITE`) |
| Colours and fonts | top of `assets/style.css` (career pages: `assets/career.css`) |

After an edit run `node src/build.js` (Node 18 or newer). It rebuilds the whole `site/` folder.

Check your lessons with `node src/verify.js`. It runs every solution and makes sure the starter code does not already pass.

## 3. What runs where
- **In the visitor's browser:** HTML, CSS, JavaScript, TypeScript, React, Vue, jQuery, Bootstrap, Sass, Python (with NumPy, Pandas, scikit-learn, Matplotlib, Seaborn, OpenCV, Pydantic), SQL, MySQL practice, PostgreSQL with pgvector, C, PHP, Ruby, Lua, R, Flask, GraphQL, Tailwind, and MongoDB and Redis practice.
- **With a small stand-in** (`assets/practice.py`): OpenAI, Anthropic, Google GenAI, Ollama, Sentence Transformers, FAISS, Chroma, LangGraph, FastAPI and MCP. Express runs on a stand-in in `assets/lab.js`. Learners need no key and pay nothing.
- **Checked, with the real output shown:** Java, C++, C#, Go, Rust, Swift, Node.js, Bash, PyTorch, TensorFlow, Docker, Kubernetes, Terraform, Next.js, .NET, Android, Flutter, Unity, Unreal, Solidity, Salesforce, ServiceNow and other tools that cannot run in a web page. If you set up a code-runner server (Piston compatible), put its address in `RUNNER_URL` in `assets/config.js` and rebuild. The compiler pages for Java, C++, C#, Go and Rust then appear too.

## 4. Accounts and saved progress (Supabase)
Without this step progress is saved in each visitor's own browser. With it, finished lessons, ticked skills, projects, plans and the chosen goal follow the person to every device.
1. Create a free project at supabase.com.
2. Open the SQL editor, choose **New query**, paste all of `supabase/schema.sql` and press **Run**. When it works you see "Everything is ready" and 103 courses. **You had an older version? Run the new file again.** It adds badges and "Delete my account", and nothing gets lost. Run it again too whenever you add lessons, because the database needs the number of lessons to check a badge.
3. Press **Connect** at the top of the project (or Settings > API Keys). Copy the **Project URL** and the **publishable key** (starts with `sb_publishable_`) into `site/assets/config.js`, press Ctrl + S and refresh the page. **Sign in** appears at the top right. The next build keeps these two values and also writes them to `assets/config.js`.
4. In Authentication > URL Configuration set the Site URL to your real domain, and add these Redirect URLs: `http://localhost:5500/**` and `https://yourdomain/**`.
5. Emails: Supabase's own email service sends only to members of your Supabase team, 2 an hour. Before you open the site to everyone, either connect an email service in Authentication > Emails > SMTP Settings, or switch off "Confirm email" in Authentication > Sign In / Providers > Email.
6. Upload the `site` folder again.

### Continue with Google
1. In the Google Cloud console open Google Auth Platform and create a client of the type **Web application**.
2. Authorized JavaScript origins: `http://localhost`, `http://localhost:5500` and `https://yourdomain`.
3. Paste the **Client ID** into `site/assets/google-id.js`. Paste the same Client ID in Supabase: Authentication > Sign In / Providers > Google > Client IDs, and switch Google on. The client secret is not needed.
4. Open the site on `http://localhost:5500`, not on `127.0.0.1`. Google does not show its button on addresses that are not in the list.

### What people see
- Everyone can look around, read the careers and guides, and use the compilers.
- Opening a course asks for a free account and then opens that course. A small card in the middle of the page also offers to sign in, once a day.
- Courses are strict: Level 1, 2, 3 and so on. A lesson opens only when the one before it is finished, and it is finished only when its challenge works.
- A lesson that someone reaches from Google search can be read, so that search engines can show your lessons. Running the code, finishing and going on needs an account, and then the learner begins with level 1.
- After the last level the learner gets a **badge** with name, date and what was covered. It has its own web address that others can check, and buttons for LinkedIn, WhatsApp, X and Facebook.

## 5. Security: what is protected and how
- **Your keys stay out of GitHub.** `.gitignore` leaves out `assets/config.js`, `assets/google-id.js` and the finished `site/` folder. GitHub gets the values from the repository's secrets (section 7).
- The **Project URL, the publishable key and the Google Client ID can be seen by every visitor** of any website that uses Supabase or Google. They are made for that. The protection is in the database: a visitor without an account can read nothing, and a learner can read only their own rows. These rules were tested on a real PostgreSQL.
- **Never** put a secret key (`sb_secret_...` or `service_role`), the Google client secret or the database password in these files, and never send them to anyone. If a secret key is pasted by mistake, the build stops, and the website switches accounts off and says why.
- Names and email addresses are stored only by Supabase. No page can list them. A badge shows only the name on it, the course and the date, and only to people who have its link.
- Learners can **delete their account** on My progress, sign out on all devices, and signing out removes their data from the browser.
- New passwords need 8 characters, and easy ones are refused. In Supabase also set Authentication > Sign In / Providers > Email > Minimum password length to 8. Turn on two-factor sign-in for your own Supabase, GitHub, Google and domain accounts: whoever has those has everything.
- The pages tell the browser to run only our own scripts and Google's button. Pages with an editor are more open, because learners may load a library. Learners' code runs in a closed frame or worker, not in the page.
- The locks of the levels work in the browser. They guide learners, but a programmer could get around them. The database gives a badge only when every lesson of the course is saved as finished.

## 6. Test it (Playwright)
First time, in the terminal of VS Code: `npm install`, then `npx playwright install chromium`.
- All tests: `npm test`. A report opens with `npx playwright show-report`.
- In VS Code: open the Testing panel (the flask icon) and press the play button beside a test.
The tests use a pretend Supabase and a pretend Google, so they never touch your real accounts.

## 7. Put it online with GitHub Pages
1. Buy your domain. Another one than learncodelab.in? Change `SITE.url` at the top of `src/build.js`.
2. On github.com create a new repository, and push this whole folder to the branch `main`. Your key files are left out by themselves.
3. Repository > Settings > Secrets and variables > Actions > New repository secret. Add three: `SUPABASE_URL`, `SUPABASE_KEY` (the publishable key) and `GOOGLE_CLIENT_ID`.
4. Repository > Settings > Pages > Source: **GitHub Actions**. Then open the tab Actions, choose "Publish website" and press "Run workflow". From now on every push publishes the site.
5. Settings > Pages > Custom domain: type your domain. At the shop where you bought it, add the DNS records that GitHub shows. Wait until "Enforce HTTPS" can be ticked, and tick it.
6. In Supabase and in Google add the new address `https://yourdomain` (section 4).
7. In Google Search Console add the domain and submit `https://yourdomain/sitemap.xml`.

GitHub Pages is for public repositories on a free account. Cloudflare Pages, Netlify and Vercel work too: build command `node src/build.js`, output folder `site`, and the same three values as environment variables.

## 8. The coach
The coach explains errors in simple words and gives clues for the challenge, in English and Tamil. It is not an AI: it follows the rules in `assets/coach.js`, runs in the learner's browser, costs nothing and sends nothing anywhere. The clues are made from the solution of each lesson, so a new lesson gets its clues by itself. To add a rule, copy one line in `assets/coach.js`: first the error message to look for, then the two English and the two Tamil sentences.

## 9. Google AdSense
- Use your own domain. Put a real email in `SITE.email`. Have the privacy page checked for your country.
- To connect the site: put your `ca-pub-...` id in `SITE.adsense` at the top of `src/build.js`, push, then press Verify and Request review in AdSense. The build makes the meta tag and `ads.txt`.
- After approval paste the same id at the top of `assets/app.js` and push. Only then ads are shown.
- Read your lessons and improve them in your own words. Google looks for useful, original pages.

Nobody can promise the first place on Google. Good lessons, links from other sites and a few months of patience help most.

## 10. Soft skills
The 13 courses are text files in `src/soft/`. Every course has 5 lessons (level 1 to 5), and every lesson has three or more rounds: talk, sort, order, fix, build, write. The build stops and says what is wrong when a file is not complete. The people and rooms are drawn by `assets/scene.js`.

## 11. Interview practice, colleges and the owner page
- `practice/` shows the questions. Only the owner, people with a plan, and members of a college with an active plan can open them. The database decides, not the page.
- **The questions are not in this project**, because this repository is public. They are in the file `interview-questions.json`. Keep it private. Load it on the owner page.
- Make yourself the owner: sign in on the website once, then run this line in Supabase > SQL Editor, with your own email: `select public.make_owner('you@example.com');`
- `owner.html`: add a college (name, students, last day), copy its codes, switch it on or off, see its students, read the messages, give one person access, load questions, approve trainers, check doubts.
- **Three plans**: Basic (100 students, 1 class, 550+ questions and tasks, 26 topics of aptitude, reasoning and grammar, 10 small projects), Essential (500 students, 10 classes, 1,100+ questions, 55 topics, mock tests, 10 more projects), Enterprise (10,000 students, 300 classes, 4,500+ questions, all 81 topics, 13 more projects). One student without a college gets a plan with a first and a last day.
- `college.html`: the dashboard. The **head** of a college (head code) sees all classes and students, makes classes and moves students. A **trainer** (trainer code of a class) sees only the own classes, or all classes when the list says All. Everything about one student is one press away: work, courses, visits, mock tests. The page exports to Excel and PDF. `college.html#demo` shows it with invented students. A **student** sees the plan and the class.
- A college gets in with a code (one code, with seats), or with its email ending. The ending and the email list open the plan alone when the address is proven: with Google, or with the link in the confirmation mail. **Keep "Confirm email" switched on in Supabase.** Accounts from the time without this mail use the code.
- After every change of `src/schema.template.sql`: build, then run `supabase/schema.sql` in the SQL Editor again. Nothing gets lost.

### Look at all questions without the database
Open `https://learncodelab.in/practice/?preview=1` and choose the private question file. The yellow bar shows how many questions each plan has. The file stays in your browser. Press "End the preview" when you are ready.

### Study plan in a calendar
`assets/calendar.js`: the learner signs in at Google or Microsoft and the plan is written into the calendar (Teams shows the Outlook calendar). It needs two public IDs, no secrets:
- Google: the same Client ID as for "Continue with Google". In the Google project switch on the Google Calendar API and add the scope `calendar.app.created`, then set `G_CAL = true`.
- Microsoft: an app registration in entra.microsoft.com, all accounts, platform "Single-page application", redirect `https://learncodelab.in/connect.html`, permission `Calendars.ReadWrite`. Put the Application (client) ID into `MS_ID`.
- Without the IDs the page uses the simple way: Google opens with a repeated study time, Outlook takes the file.

### Java, C++ and C in the browser
`assets/native.js` runs them without a server. C and C++: the real Clang compiler (npm package `browsercc`, about 25 MB, kept by the browser after the first time). Java: the real `javac` with TeaVM (npm package `@live-codes/java-wasm`, about 5 MB). `assets/typed.js` makes the first lines and the hidden test part of a question from its types. Not possible in the browser: threads, files, and in C++ also `try` and `throw`. The lessons in `NO_NATIVE` (src/build.js) are therefore checked, not run. Java needs a browser from 2025 or newer.

### The 3D level map
The map on every course page is drawn live with three.js. Source: `src/map3d.src.js`, packed file: `assets/map3d.js`. You never need to pack it for new lessons or new texts. If you change the source: `npm i three@0.170.0 esbuild@0.24.0` in an empty folder, copy the source there as `in.js`, then `npx esbuild in.js --bundle --minify --format=iife --target=es2019 --outfile=map3d.js`. Old phones without 3D graphics see the flat map.

### The owner dashboard
Only accounts in the table `owners` see it. The database checks every request, so nobody gets data by opening the address. A college gets in by email ending, by a list of emails (student ID, email, class, role) or by a code. The licences are counted in the database: the next student after the last licence sees an error. The email ending and the list open the plan without a code when the email is proven (Google, or the confirmation mail). People come from an Excel file: owner page, Colleges, Manage, Import from Excel (`assets/trainer.js`, sample file `assets/learncodelab-people.xlsx`).

### The film with two voices
The film on the home page and the Interviews page: stories in `src/mind-stories.js`, pictures in `src/mind.js`, movement in `assets/mind.css`, people and sounds in `assets/mind/` (licences in `LICENSE.txt` there). Every story has two sounds: `h1-ask.mp3` (the student) and `h1-say.mp3` (the answer). If you change a text, change the sound too: you can also record your own voice and save it under the same name.

## 12. Counting visits (Google Tag Manager and Google Analytics)
- `assets/visits.js` holds the ID (`GTM-...`). It works only on learncodelab.in, not on your own computer, and not on My progress, My college, the owner page and badge pages.
- The Tag Manager container needs a Google tag with your Analytics ID (`G-...`), and it must be published in tagmanager.google.com. Then look at Analytics > Reports > Realtime.
- To stop counting, make the ID empty.

## 13. Doubts
Signed-in learners ask and answer below every lesson. Only first names are shown. Links, email addresses, phone numbers and private chat names are refused. Three reports hide a text. There are no private messages on purpose, because school students use the site. You can switch all doubts off on the owner page.
