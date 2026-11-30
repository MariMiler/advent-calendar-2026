/* Wires the modules together and exposes a tiny App object (used by Creator Mode). */
(function (g) {
  'use strict';
  var cfg = { ns: 'visitor', creator: false };
  function el() { return document.getElementById('intro'); }
  function enter(animated) {
    var intro = el(); Countdown.stop();
    function go() { intro.hidden = true; Village.mount(cfg); }
    if (animated && !intro.hidden) { intro.classList.add('is-leaving'); setTimeout(go, 900); } else go();
  }
  function showIntro() {
    Village.unmount(); var intro = el(); intro.hidden = false; intro.classList.remove('is-leaving');
    Countdown.start(function () { enter(true); });
  }
  function apply(animated) { if (AdventTime.now() >= AdventTime.ADVENT_START_UTC) enter(animated); else showIntro(); }
  var ready = Promise.all([I18n.init(), AdventTime.sync()]);
  g.App = { config: cfg, ready: ready, apply: apply, remount: function () { Village.unmount(); apply(false); } };
  // Normal visitors start here. Creator Mode (creator-loader.js) takes over instead and never touches visitor data.
  ready.then(function () { if (!g.__creatorRequested) apply(false); });
})(window);
