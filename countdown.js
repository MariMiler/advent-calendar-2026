/* Countdown view only. Calls the callback once when Advent starts. Can be stopped and restarted. */
(function (global) {
  'use strict';
  var timer = null, onZero = null, bound = false, els = {}, labels = {};
  function pad(n) { return String(n).padStart(2, '0'); }
  function render() {
    var left = AdventTime.ADVENT_START_UTC - AdventTime.now();
    if (left <= 0) { var cb = onZero; stop(); if (cb) cb(); return; }
    var s = Math.floor(left / 1000);
    var v = { days: Math.floor(s / 86400), hours: Math.floor(s % 86400 / 3600), minutes: Math.floor(s % 3600 / 60), seconds: s % 60 };
    Object.keys(v).forEach(function (u) {
      var txt = u === 'days' ? String(v[u]) : pad(v[u]);
      if (els[u].textContent !== txt) els[u].textContent = txt;
      var lab = I18n.plural(u, v[u]);
      if (labels[u].textContent !== lab) labels[u].textContent = lab;
    });
  }
  function stop() { clearInterval(timer); timer = null; }
  function start(cb) {
    stop(); onZero = cb;
    ['days', 'hours', 'minutes', 'seconds'].forEach(function (u) {
      els[u] = document.querySelector('[data-unit="' + u + '"]'); labels[u] = document.querySelector('[data-unit-label="' + u + '"]');
    });
    if (!bound) { bound = true; I18n.onChange(function () { if (timer) render(); }); }
    render(); if (onZero) timer = setInterval(render, 250);
  }
  global.Countdown = { start: start, stop: stop };
})(window);
