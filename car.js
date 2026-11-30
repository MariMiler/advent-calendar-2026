/* Car movement only: moves strictly to the right, eased, never backwards. */
(function (g) {
  'use strict';
  function drive(x0, x1, opts) {
    var dist = Math.max(0, x1 - x0), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || dist === 0) { opts.onFrame(x1); opts.onDone(); return; }
    var ms = Math.min(5200, Math.max(1400, dist * 4.5)) * (window.__TIME_SCALE || 1), t0 = performance.now(), last = x0;
    (function step(t) {
      var p = Math.min(1, (t - t0) / ms), e = 0.5 - Math.cos(Math.PI * p) / 2; // monotonic ease-in-out
      last = Math.max(last, x0 + dist * e);                                   // never decreases
      opts.onFrame(last);
      if (p < 1) requestAnimationFrame(step); else { opts.onFrame(x1); opts.onDone(); }
    })(t0);
  }
  g.Car = { drive: drive };
})(window);
