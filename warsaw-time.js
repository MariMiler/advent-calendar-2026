/* Trusted time + Europe/Warsaw date logic. No UI code here. */
(function (global) {
  'use strict';
  var TZ = 'Europe/Warsaw';
  // 1 Dec 2026 00:00 in Warsaw (CET, UTC+1 in winter) = 30 Nov 2026 23:00 UTC
  var ADVENT_START_UTC = Date.parse('2026-11-30T23:00:00Z');
  var KEY = 'kacperkowo.maxSeenTime';
  var offset = 0; // serverTime - deviceTime
  var override = null; // Creator Mode only: a function returning a simulated time

  function safeGet(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
  function safeSet(k,v){ try { localStorage.setItem(k,v); } catch(e){} }

  // Ask our own host for its clock (Date header) so changing the device clock has no effect.
  function sync() {
    return fetch(location.href.split('#')[0], { method: 'HEAD', cache: 'no-store' })
      .then(function (r) {
        var d = Date.parse(r.headers.get('Date'));
        if (!isNaN(d)) offset = d - Date.now();
      })
      .catch(function () { /* offline or file:// -> fall back to guarded device clock */ });
  }

  // Never goes backwards: if the device clock is wound back, keep the latest time already seen.
  function now() {
    if (override) return override();   // simulated clock never touches the saved visitor clock guard
    var t = Date.now() + offset;
    var max = parseInt(safeGet(KEY), 10);
    if (!isNaN(max) && max > t) t = max; else safeSet(KEY, String(t));
    return t;
  }

  // Calendar parts as seen in Warsaw, regardless of the visitor's timezone.
  function warsawParts(ms) {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date(ms)).forEach(function (x) { if (x.type !== 'literal') p[x.type] = +x.value; });
    return p;
  }

  // Which advent day (1..24) is available in Warsaw now; 0 = not started yet; capped at 24.
  function currentDay(ms) {
    var p = warsawParts(ms === undefined ? now() : ms);
    if (p.year < 2026 || (p.year === 2026 && p.month < 12)) return 0;
    if (p.year === 2026 && p.month === 12) return Math.min(p.day, 24);
    return 24;
  }

  global.AdventTime = { ADVENT_START_UTC: ADVENT_START_UTC, sync: sync, setOverride: function (fn) { override = fn || null; }, now: now, warsawParts: warsawParts, currentDay: currentDay };
})(window);
