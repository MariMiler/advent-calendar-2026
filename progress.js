/* Visitor progress in localStorage. A namespace keeps Creator Mode test data separate (stage 5). */
(function (g) {
  'use strict';
  function create(ns) {
    var key = 'kacperkowo.progress.v1.' + (ns || 'visitor');
    var d = { carDay: 0, lastHouse: 0, opened: {}, completed: {} };
    try { var raw = localStorage.getItem(key); if (raw) d = Object.assign(d, JSON.parse(raw)); } catch (e) {}
    function save() { try { localStorage.setItem(key, JSON.stringify(d)); } catch (e) {} }
    return {
      data: d,
      isOpened: function (n) { return !!d.opened[n]; },
      isCompleted: function (n) { return !!d.completed[n]; },
      open: function (n) { d.opened[n] = true; d.lastHouse = n; save(); },           // opening never completes
      setCompleted: function (n, v) { if (v) d.completed[n] = true; else delete d.completed[n]; save(); },
      clearStates: function () { d.opened = {}; d.completed = {}; save(); },
      setOpened: function (n, v) { if (v) d.opened[n] = true; else delete d.opened[n]; save(); },
      setCarDay: function (n) { d.carDay = n; save(); },
      reset: function () { try { localStorage.removeItem(key); } catch (e) {} }
    };
  }
  g.Progress = { create: create };
})(window);
