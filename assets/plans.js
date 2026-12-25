/* The form "Ask for a plan". The message goes to the owner page. Without accounts it opens the mail program. */
(function () {
  var f = document.getElementById('plan-form'), P = window.CNProgress; if (!f) return;
  var out = f.querySelector('.msg'), b = f.querySelector('[type=submit]'), MAIL = 'hellolearncodelab@gmail.com';
  function say(t, k) { out.className = 'msg ' + (k || ''); out.textContent = t; }
  f.addEventListener('submit', function (e) {
    e.preventDefault(); var v = {}; ['name', 'college', 'email', 'phone', 'students', 'message'].forEach(function (k) { v[k] = f.elements[k].value.trim(); });
    if (f.elements.site.value) return say('Thank you. We will answer by email.', 'ok');   // a robot filled in the hidden field
    var miss = !v.name ? 'name' : !v.college ? 'college' : !/^\S+@\S+\.\S+$/.test(v.email) ? 'email' : ''; if (miss) { say({ name: 'Please write your name.', college: 'Please write the name of the college. Single students can write "for myself".', email: 'Please write an email address, so we can answer.' }[miss], 'err'); f.elements[miss].focus(); return; }
    function mail() { location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Plan for ' + v.college) + '&body=' + encodeURIComponent('Name: ' + v.name + '\nCollege: ' + v.college + '\nEmail: ' + v.email + '\nPhone: ' + v.phone + '\nStudents: ' + v.students + '\n\n' + v.message); say('Your mail program opens now. Please press send there.', 'ok'); }
    if (!P || !P.enabled) return mail();
    b.disabled = true; b.textContent = 'Sending\u2026'; say('');
    P.ask('send_request', { p: v }, true).then(function () { f.classList.add('sent'); say('Thank you, ' + v.name.split(' ')[0] + '. Your message is here. We will answer by email.', 'ok'); b.textContent = 'Sent'; }, function (er) {
      b.disabled = false; b.textContent = 'Send'; var m = String(er && er.message || ''); say(/too many/.test(m) ? 'You already wrote to us today. We will answer soon.' : /fetch|network/i.test(m) ? 'No connection. Please try again.' : 'This did not work. Please write to ' + MAIL + '.', 'err');
    });
  });
})();
