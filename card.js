/* The task card (design from Figma "Card_for_tasks"). It flies out of the open door and flies back in when closed. */
(function (g) {
  'use strict';
  var cur = null, bound = false;
  var X = '<svg viewBox="0 0 34 34" width="34" height="34" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="17" cy="17" r="15"/><path d="M11 11l12 12M23 11L11 23"/></svg>';
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function still() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }

  function open(day, prog, doorEl, hooks) {
    if (cur) return;
    var root = document.getElementById('village'), lastFocus = document.activeElement;
    var back = document.createElement('div'); back.className = 'card-backdrop';
    back.innerHTML = '<div class="task-card" role="dialog" aria-modal="true" aria-labelledby="tc-title"><button type="button" class="tc-close">' + X + '</button>' +
      '<img class="tc-decor" alt="" draggable="false"><h2 id="tc-title"></h2><p class="tc-text"></p><button type="button" class="tc-done"></button></div>';
    root.appendChild(back);
    var card = back.firstChild, h = card.querySelector('h2'), p = card.querySelector('.tc-text'), done = card.querySelector('.tc-done'), cl = card.querySelector('.tc-close');
    card.querySelector('.tc-decor').src = AdventConfig.asset('card-decor.webp');
    function paint() {
      var t = I18n.t('tasks.day-' + pad(day)) || {};
      h.textContent = t.title || ''; p.textContent = t.text || '';
      var ok = prog.isCompleted(day);
      done.textContent = I18n.t(ok ? 'card.completed' : 'card.complete'); done.classList.toggle('is-done', ok); done.setAttribute('aria-pressed', ok);
      cl.setAttribute('aria-label', I18n.t('card.close'));
      card.setAttribute('aria-label', I18n.t('village.dayLabel', { n: day }));
    }
    paint();
    // fly out of the door: start small at the door, end centred in the foreground
    var anim = null;
    if (!still() && doorEl && card.animate) {
      var d = doorEl.getBoundingClientRect(), c = card.getBoundingClientRect();
      var dx = d.left + d.width / 2 - (c.left + c.width / 2), dy = d.top + d.height / 2 - (c.top + c.height / 2), sc = Math.max(.05, d.width / c.width);
      anim = card.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ') rotate(-10deg)', opacity: 0 },
        { opacity: 1, offset: .2 },
        { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 }
      ], { duration: 950, easing: 'cubic-bezier(.2,.85,.25,1.08)', fill: 'both' });
    }
    function paintAndNotify() { paint(); if (hooks.onChange) hooks.onChange(); }
    done.onclick = function () { prog.setCompleted(day, !prog.isCompleted(day)); paintAndNotify(); };
    var closing = false;
    function close() {
      if (closing) return; closing = true; back.classList.add('is-closing');
      function fin() { document.removeEventListener('keydown', onKey); back.remove(); cur = null; if (lastFocus && lastFocus.focus) lastFocus.focus(); if (hooks.onClosed) hooks.onClosed(); }
      if (anim) { anim.onfinish = fin; anim.playbackRate = 1.4; anim.reverse(); } else fin();
    }
    cl.onclick = close;
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    function onKey(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab' && back.contains(document.activeElement)) { var f = [cl, done], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); }
    }
    document.addEventListener('keydown', onKey);
    cur = { paint: paint, kill: function () { document.removeEventListener('keydown', onKey); back.remove(); cur = null; } }; cl.focus({ preventScroll: true });
    if (!bound) { bound = true; I18n.onChange(function () { if (cur) cur.paint(); }); }
  }
  g.Card = { open: open, reset: function () { if (cur) cur.kill(); } };
})(window);
