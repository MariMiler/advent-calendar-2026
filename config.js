/* Layout constants for the village. All numbers are "design units" (1 unit = 1px of the 1024px-tall Figma frame). */
(function (g) {
  'use strict';
  var T = { blue: [333, 885], pink: [280, 735], green: [378, 817], purple: [374, 872] }; // image box incl. 16px glow padding
  g.AdventConfig = {
    WORLD_H: 1024, GROUND_Y: 884, PAD: 16,
    TYPES: Object.keys(T).map(function (k) { return { id: k, w: T[k][0], h: T[k][1] }; }),
    // house type per day, no two neighbours alike
    ORDER: [0,1,2,3, 1,0,3,2, 0,2,1,3, 2,0,3,1, 3,2,0,1, 2,3,1,0],
    FIRST_X: 640, SPACING: 330, GAP: 640, GAP_AFTER: [5, 10, 15, 20], // one animated scene in each gap (see scenes.js)
    STOP_MS: 1500, // how long the car waits at every house
    END_PAD: 560,
    CAR: { w: 369.5, h: 289.5, front: 20, bottom: 1012, start: 20, trackReach: 110 },
    TRACK_Y: [948, 995], TRACK_H: 8,
    DOORS: { blue: [.296, .756, .236, .185], pink: [.177, .746, .229, .178], green: [.299, .774, .333, .179], purple: [.323, .767, .268, .203] }, // x, y, w, h inside the house image
    asset: function (name) { return (g.__ASSETS && g.__ASSETS[name]) || 'assets/' + name; }
  };
})(window);
