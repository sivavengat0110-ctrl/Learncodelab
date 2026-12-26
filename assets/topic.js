/* A free topic lesson: the film of the idea, and examples that open step by step. Without this script everything is simply visible. */
(function () {
  var box = document.getElementById('tp-film'), k = box && window.CNIdeas && window.CNIdeas.pick({ topic: box.getAttribute('data-topic'), kind: 'pick' });
  if (k) { box.hidden = false; window.CNIdeas.player(box, k); }
  [].forEach.call(document.querySelectorAll('.tp-ex'), function (ex) {
    var li = [].slice.call(ex.querySelectorAll('.tp-steps li')), a = ex.querySelector('.tp-a'), at = 0, row = document.createElement('p'), b = document.createElement('button'), all = document.createElement('button');
    row.className = 'row'; b.type = all.type = 'button'; b.className = 'btn small primary'; all.className = 'btn small'; b.textContent = 'Show me the first step'; all.textContent = 'Show everything'; row.appendChild(b); row.appendChild(all); ex.appendChild(row); li.concat(a).forEach(function (x) { x.hidden = true; }); ex.classList.add('js'); ex.querySelector('.tp-steps').setAttribute('aria-live', 'polite');
    function one() { if (at < li.length) { li[at].hidden = false; at++; } if (at >= li.length) { a.hidden = false; row.remove(); } else b.textContent = 'Next step'; }
    b.addEventListener('click', one); all.addEventListener('click', function () { while (row.parentNode) one(); });
  });
})();
