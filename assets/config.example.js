// 1) USER ACCOUNTS (sign up, sign in, progress saved online)
//    In Supabase, press "Connect" at the top of your project, or open Settings > API Keys.
//    Copy the Project URL and the PUBLISHABLE key (it starts with sb_publishable_). It is made to be seen by visitors.
//    NEVER put a secret key (sb_secret_... or service_role) or your database password in this file.
//    Leave both empty and the site still works: progress is then saved in each visitor's own browser.
// 2) RUNNER_URL (optional)
//    Java, C++, C#, Go, Rust, Swift and Node.js cannot run inside a browser. If you ever set up a code-runner server
//    (Piston compatible), paste its address here, for example 'https://runner.yourdomain.in'.
//    Leave it empty and those lessons check the learner's code and show the output it gives on a real computer.
window.CN_CONFIG = {
  SUPABASE_URL: '',
  SUPABASE_KEY: '',
  RUNNER_URL: ''
};
