/* Public and harmless: it only shows a password box when the secret address is opened. The password is checked on the
   server (netlify/functions/creator-login.js) and the Creator Mode code itself is only sent by the server after a valid login. */
(function (g) {
  'use strict';
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var path = location.pathname.replace(/\/+$/, '');
  // the real site lives at "/" – any other path that still reaches this page is the secret redirect
  var wanted = (path !== '' && !/\/index\.html$/.test(path)) || (local && /[?&]creator\b/.test(location.search));
  if (!wanted) return;
  g.__creatorRequested = true;   // main.js will not start the visitor flow, so visitor progress is never touched
  var TK = 'kacperkowo.creator.token';

  function run(code) { var s = document.createElement('script'); s.textContent = code; document.head.appendChild(s); }
  function fetchBundle(token) {
    return fetch('/.netlify/functions/creator-bundle', { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); });
  }
  function ask(msg) {
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:999;display:grid;place-items:center;background:rgba(5,36,18,.78);font:16px system-ui,sans-serif';
    box.innerHTML = '<form style="background:#faeeeb;color:#492f02;border:2px solid #492f02;border-radius:20px;padding:22px;width:min(92vw,340px);display:grid;gap:12px"><b>Creator</b>' +
      '<input type="password" autocomplete="current-password" aria-label="Password" style="min-height:44px;font:inherit;padding:0 12px;border:2px solid #492f02;border-radius:12px">' +
      '<button style="min-height:46px;font:700 16px system-ui;border-radius:12px;border:0;background:#186a3c;color:#fff;cursor:pointer">OK</button><small class="m" style="min-height:1.2em"></small></form>';
    document.body.appendChild(box);
    var f = box.firstChild, m = f.querySelector('.m'), i = f.querySelector('input'); m.textContent = msg || ''; i.focus();
    f.onsubmit = function (e) {
      e.preventDefault(); m.textContent = '…';
      fetch('/.netlify/functions/creator-login', { method: 'POST', body: JSON.stringify({ password: i.value }) })
        .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
        .then(function (r) {
          if (r.s === 200) { sessionStorage.setItem(TK, r.j.token); return fetchBundle(r.j.token).then(function (c) { box.remove(); run(c); }); }
          m.textContent = r.s === 503 ? 'Not configured on the server.' : 'Wrong password.'; i.select();
        })
        .catch(function () { m.textContent = 'Server functions are not available here.'; });
    };
  }
  document.addEventListener('DOMContentLoaded', function () {
    var t = sessionStorage.getItem(TK);
    if (t) fetchBundle(t).then(run).catch(function () { sessionStorage.removeItem(TK); ask(); }); else ask();
  });
})(window);
