/* The small window after signing in at Microsoft: hands the one-time code to the page that asked, and closes. */
(function () {
  var p = new URLSearchParams(location.search), c = new BroadcastChannel('cn-connect'); c.postMessage({ state: p.get('state'), code: p.get('code'), error: (p.get('error') || '') + ' ' + (p.get('error_description') || '') });
  try { history.replaceState(null, '', location.pathname); } catch (e) { /* ignore */ } document.getElementById('cn-say').textContent = p.get('code') ? 'Thank you. You can close this window.' : 'Nothing was changed. You can close this window.'; setTimeout(function () { window.close(); }, 400);
})();
