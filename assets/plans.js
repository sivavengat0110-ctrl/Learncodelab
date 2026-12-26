/* The film for colleges: four steps. It moves on by itself while it is on the screen. A tap on a step stops there. */
(function () {
  var b = document.querySelector('.sf'); if (!b) return; var steps = [].slice.call(b.querySelectorAll('.sf-l button')), n = 0, t = 0, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, held = calm;
  function show(i) { n = i; b.setAttribute('data-step', i); steps.forEach(function (s, k) { s.setAttribute('aria-pressed', k === i ? 'true' : 'false'); }); }
  function go() { clearInterval(t); if (!held) t = setInterval(function () { if (!document.hidden) show((n + 1) % steps.length); }, 4200); }
  steps.forEach(function (s, i) { s.addEventListener('click', function () { held = true; clearInterval(t); show(i); }); });
  if ('IntersectionObserver' in window) { b.setAttribute('data-step', calm ? 0 : -1); new IntersectionObserver(function (e) { if (e[0].isIntersecting) { show(n); go(); } else clearInterval(t); }, { threshold: .25 }).observe(b); }
})();
/* The form "Ask for a plan". The message goes to the owner page. Without accounts it opens the mail program. */
(function () {
  var f = document.getElementById('plan-form'), P = window.CNProgress; if (!f) return;
  var out = f.querySelector('.msg'), b = f.querySelector('[type=submit]'), MAIL = 'hellolearncodelab@gmail.com';
  function say(t, k) { out.className = 'msg ' + (k || ''); out.textContent = t; }
  function solo() { return f.elements.who.value === 'student'; }
  function fit() { var s = solo(); Array.prototype.forEach.call(f.querySelectorAll('[data-only]'), function (x) { x.hidden = s; }); f.querySelector('.pl-two').classList.toggle('one', s); }
  function mine() { var s = P && P.enabled && P.session(); if (s) { if (!f.elements.email.value) f.elements.email.value = s.email || ''; if (!f.elements.name.value && s.name) f.elements.name.value = s.name; } }   // the plan opens for this email, so it should be the one of the account
  f.addEventListener('change', function () { fit(); say(''); }); fit(); mine(); document.addEventListener('cn:progress', mine);
  Array.prototype.forEach.call(document.querySelectorAll('[data-plan]'), function (x) { x.addEventListener('click', function () { var p = x.getAttribute('data-plan'); if (p === 'student') f.elements.who.value = 'student'; else f.elements.plan.value = p; fit(); say(''); f.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); (f.elements.plan.value ? f.elements.name : f.elements.plan[0]).focus({ preventScroll: true }); }); });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); var v = {}; ['plan', 'name', 'college', 'email', 'phone', 'students', 'message'].forEach(function (k) { v[k] = f.elements[k].value.trim(); }); if (solo()) { v.solo = true; v.college = 'One student'; v.students = '1'; }
    if (f.elements.site.value) return say('Thank you. We will answer by email.', 'ok');   // a robot filled in the hidden field
    var miss = !v.plan ? 'plan' : !v.name ? 'name' : !v.college ? 'college' : !/^\S+@\S+\.\S+$/.test(v.email) ? 'email' : ''; if (miss) { say({ plan: 'Please choose a plan: Basic, Essential or Enterprise.', name: 'Please write your name.', college: 'Please write the name of the college. You study alone? Choose \u201cOnly me\u201d above.', email: 'Please write an email address, so we can answer.' }[miss], 'err'); (miss === 'plan' ? f.elements.plan[0] : f.elements[miss]).focus(); return; }
    function mail() { location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Plan for ' + v.college) + '&body=' + encodeURIComponent('Plan: ' + v.plan + (v.solo ? ' (one student)' : '') + '\nName: ' + v.name + '\nCollege: ' + v.college + '\nEmail: ' + v.email + '\nPhone: ' + v.phone + '\nStudents: ' + v.students + '\n\n' + v.message); say('Your mail program opens now. Please press send there.', 'ok'); }
    if (!P || !P.enabled) return mail();
    b.disabled = true; b.textContent = 'Sending\u2026'; say('');
    P.ask('send_request', { p: v }, true).then(function () { f.classList.add('sent'); try { localStorage.setItem('cn:asked', String(Date.now())); } catch (e2) { /* ignore */ } say('Thank you, ' + v.name.split(' ')[0] + '. Your message is here. ' + (v.solo ? 'When we open your plan, you see it on this site. Sign in with ' + v.email + '.' : 'We will answer by email.'), 'ok'); b.textContent = 'Sent'; }, function (er) {
      b.disabled = false; b.textContent = 'Send'; var m = String(er && er.message || ''); say(/too many/.test(m) ? 'You already wrote to us today. We will answer soon.' : /fetch|network/i.test(m) ? 'No connection. Please try again.' : 'This did not work. Please write to ' + MAIL + '.', 'err');
    });
  });
})();
