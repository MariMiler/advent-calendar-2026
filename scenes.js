/* Four animated scenes placed in the gaps between house groups. Pure SVG + CSS transforms/opacity (cheap on phones).
   Animations pause automatically when a scene is off-screen. */
(function (g) {
  'use strict';
  var SKIN = '#f0c9a8';
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  /* a little person, origin = feet. o: coat, pants, hat, x, y, s, flip, walk, armL/armR = [a0,a1,dur,delay] or null */
  function person(o) {
    var c = o.coat, arms = function (side, x) {
      var a = o['arm' + side]; var st = a ? ' style="--a0:' + a[0] + 'deg;--a1:' + a[1] + 'deg;--d:' + a[2] + 's;--s:' + (a[3] || 0) + 's"' : '';
      return '<g transform="translate(' + x + ',-52)"><rect class="' + (a ? 'armA' : '') + '"' + st + ' x="-3" y="0" width="6" height="24" rx="3" fill="' + c + '"/></g>';
    };
    var leg = function (x, cls) { return '<g transform="translate(' + x + ',-30)"><rect class="' + (o.walk ? 'leg ' + cls : '') + '" x="-3" y="0" width="7" height="30" rx="3" fill="' + o.pants + '"/></g>'; };
    return '<g transform="translate(' + o.x + ',' + o.y + ') scale(' + (o.flip ? -(o.s || 1) : (o.s || 1)) + ',' + (o.s || 1) + ')"><g class="' + (o.walk ? 'bob' : o.sway ? 'sway' : '') + '">' +
      leg(-4, 'a') + leg(4, 'b') + arms('L', -11) +
      '<rect x="-11" y="-56" width="22" height="30" rx="9" fill="' + c + '"/><rect x="-11" y="-58" width="22" height="6" rx="3" fill="#faeeeb"/>' +
      arms('R', 11) +
      '<circle cy="-66" r="9" fill="' + SKIN + '"/><circle cx="-3" cy="-66" r="1.2" fill="#492f02"/><circle cx="3" cy="-66" r="1.2" fill="#492f02"/>' +
      '<path d="M-10,-68 a10,10 0 0 1 20,0 z" fill="' + o.hat + '"/><circle cy="-78" r="3.5" fill="#faeeeb"/></g></g>';
  }

  /* ---- scene 1: sledding ---- */
  function sled(coat, hat, d, s) {
    return '<g class="slide" style="--d:' + d + 's;--s:' + s + 's"><g class="fade" style="--d:' + d + 's;--s:' + s + 's"><g transform="translate(122,160) rotate(30.4)"><g class="sway">' +
      '<path d="M-26,-3 q-9,0 -9,-9" stroke="#492f02" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="-26" y="-8" width="54" height="6" rx="3" fill="#82632c"/>' +
      '<rect x="-12" y="-32" width="16" height="25" rx="7" fill="' + coat + '"/><rect x="2" y="-19" width="23" height="7" rx="3.5" fill="#456f8c"/>' +
      '<rect x="0" y="-27" width="17" height="5" rx="2.5" fill="' + coat + '" transform="rotate(12 0 -27)"/>' +
      '<circle cx="-4" cy="-42" r="8" fill="' + SKIN + '"/><path d="M-12,-44 a8,8 0 0 1 16,0 z" fill="' + hat + '"/><circle cx="-4" cy="-53" r="3" fill="#faeeeb"/>' +
      '<rect class="scarf" x="-18" y="-35" width="14" height="4" rx="2" fill="#faeeeb"/></g></g></g></g>';
  }
  function pine(x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')"><rect x="-3" y="-6" width="6" height="10" fill="#492f02"/><path d="M0,-92 L-26,-40 H26Z" fill="#186a3c"/><path d="M0,-66 L-32,-12 H32Z" fill="#275039"/><path d="M0,-92 L-10,-72 q10,6 20,0Z M-4,-66 l-12,18 q16,6 32,0 l-12,-18" fill="#faeeeb" opacity=".9"/></g>';
  }
  function flakes(n, w, seed) {
    var r = rnd(seed), s = '';
    for (var i = 0; i < n; i++) s += '<circle class="flake" cx="' + (r() * w).toFixed(0) + '" cy="0" r="' + (1.6 + r() * 1.6).toFixed(1) + '" style="--dx:' + ((r() - .5) * 50).toFixed(0) + 'px;--d:' + (5 + r() * 4).toFixed(1) + 's;--s:-' + (r() * 8).toFixed(1) + 's"/>';
    return s;
  }
  function sledding() {
    return { w: 520, h: 420, svg:
      '<path d="M0,420 L0,200 C10,150 80,128 124,158 L520,395 L520,420Z" fill="#e4e0e8"/><path d="M0,420 L0,214 C14,172 84,150 124,176 L520,408 L520,420Z" fill="#fdf8f6"/>' +
      pine(40, 214, 1.1) + pine(86, 200, .8) + pine(8, 236, .7) +
      '<g transform="translate(150,172)">' + person({ x: 0, y: 0, s: .8, coat: '#3c61a7', pants: '#275039', hat: '#e39d24', sway: 1, armR: [-150, -110, .7] }) + '</g>' +
      sled('#781111', '#faeeeb', 5.2, 0) + sled('#e39d24', '#781111', 4.6, 1.8) + sled('#cfa9b9', '#3c61a7', 5.8, 3.4) +
      flakes(14, 520, 3) };
  }

  /* ---- scene 2: decorating the tree (uses your lit tree artwork, scaled up) ---- */
  function treeScene() {
    var r = rnd(11), cols = ['#e39d24', '#781111', '#84b1ce', '#cfa9b9', '#faeeeb'], b = '', i, y, hw, x;
    for (i = 0; i < 16; i++) { y = 110 + r() * 300; hw = 14 + (y - 90) * .36; x = 259 + (r() * 2 - 1) * hw; b += '<circle class="tw" cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="5.5" fill="' + cols[i % 5] + '" style="--d:' + (1.2 + r() * 1.4).toFixed(1) + 's;--s:-' + (r() * 2).toFixed(1) + 's"/>'; }
    var bauble = function (x, y, c, len, d, s) { return '<g transform="translate(' + x + ',' + y + ')"><g class="pend" style="--d:' + d + 's;--s:-' + s + 's"><line y2="' + len + '" stroke="#e8d7b9" stroke-width="1.5"/><circle cy="' + (len + 10) + '" r="10" fill="' + c + '"/><circle cx="-2.5" cy="' + (len + 5) + '" r="2.2" fill="#fff" opacity=".6"/></g></g>'; };
    return { w: 520, h: 470, tree: true, svg: b +
      bauble(222, 250, '#781111', 14, 2.2, 0) + bauble(300, 205, '#e39d24', 16, 2.6, .8) + bauble(246, 330, '#3c61a7', 12, 2, 1.2) + bauble(290, 380, '#cfa9b9', 14, 2.4, .4) +
      /* ladder + person decorating */
      '<g stroke="#82632c" stroke-width="5" stroke-linecap="round"><line x1="50" y1="470" x2="88" y2="250"/><line x1="102" y1="470" x2="122" y2="250"/><line x1="56" y1="420" x2="108" y2="420"/><line x1="64" y1="370" x2="112" y2="370"/><line x1="72" y1="320" x2="116" y2="320"/></g>' +
      person({ x: 116, y: 318, s: 1.3, coat: '#3c61a7', pants: '#275039', hat: '#781111', sway: 1, armR: [-132, -158, 1.3] }) +
      '<g transform="translate(176,326)"><g class="pend" style="--d:1.3s"><circle cy="6" r="7" fill="#e39d24"/></g></g>' +
      /* helper with the box of baubles */
      person({ x: 440, y: 462, s: 1.35, coat: '#781111', pants: '#456f8c', hat: '#e39d24', flip: 1, sway: 1, armL: [-120, -150, 1.8, .3] }) +
      '<rect x="458" y="440" width="34" height="22" rx="4" fill="#82632c"/><circle cx="468" cy="438" r="6" fill="#cfa9b9"/><circle cx="482" cy="437" r="6" fill="#84b1ce"/>' +
      person({ x: 395, y: 466, s: .9, coat: '#cfa9b9', pants: '#275039', hat: '#3c61a7', sway: 1, armR: [-150, -120, .9] }) };
  }

  /* ---- scene 3: Christmas market ---- */
  function stall(x, awn1, awn2, goods) {
    var stripes = '', i;
    for (i = 0; i < 6; i++) stripes += '<path d="M' + (x + i * 28) + ',130 h28 l-4,38 h-28Z" fill="' + (i % 2 ? awn2 : awn1) + '"/>';
    return '<rect x="' + (x + 8) + '" y="162" width="6" height="128" fill="#492f02"/><rect x="' + (x + 158) + '" y="162" width="6" height="128" fill="#492f02"/>' +
      '<rect x="' + (x + 6) + '" y="236" width="160" height="54" rx="4" fill="#82632c"/><rect x="' + (x + 6) + '" y="236" width="160" height="8" fill="#492f02"/>' + goods +
      '<path d="M' + (x - 4) + ',134 L' + (x + 86) + ',100 L' + (x + 176) + ',134Z" fill="#781111"/><path d="M' + (x + 38) + ',116 L' + (x + 86) + ',100 L' + (x + 134) + ',116 q-48,10 -96,0Z" fill="#faeeeb" opacity=".95"/>' + stripes;
  }
  function market() {
    var r = rnd(5), bulbs = '', i, cols = ['#e39d24', '#781111', '#faeeeb', '#84b1ce'];
    for (i = 0; i < 13; i++) { var bx = 20 + i * 40; bulbs += '<circle class="tw" cx="' + bx + '" cy="' + (88 + Math.sin(i * .9) * 10 + 18).toFixed(0) + '" r="4.5" fill="' + cols[i % 4] + '" style="--d:' + (1.1 + r()).toFixed(1) + 's;--s:-' + (r() * 2).toFixed(1) + 's"/>'; }
    var goods1 = '<circle cx="40" cy="226" r="9" fill="#781111"/><circle cx="64" cy="228" r="9" fill="#e39d24"/><circle cx="88" cy="226" r="9" fill="#cfa9b9"/><circle cx="112" cy="228" r="9" fill="#3c61a7"/><circle cx="136" cy="226" r="9" fill="#781111"/>';
    var goods2 = '<rect x="332" y="212" width="22" height="24" rx="4" fill="#e8d7b9"/><rect x="362" y="206" width="22" height="30" rx="4" fill="#cfa9b9"/><rect x="392" y="216" width="22" height="20" rx="4" fill="#84b1ce"/><path d="M430,236 v-26 q10,-10 20,0 v26Z" fill="#e39d24"/>';
    var steam = '<path class="steam" d="M444,206 q-6,-12 0,-22 q6,-10 0,-22" stroke="#faeeeb" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>';
    return { w: 520, h: 330, svg:
      '<path d="M0,86 Q130,130 260,96 T520,92" stroke="#492f02" stroke-width="2" fill="none"/>' + bulbs +
      '<g transform="translate(0,40)">' + stall(40, '#781111', '#faeeeb', goods1) + '</g><g transform="translate(-24,40)">' + stall(318, '#275039', '#faeeeb', goods2) + steam + '</g>' +
      '<g transform="translate(250,330)"><rect x="-4" y="-120" width="8" height="120" fill="#492f02"/><circle cy="-128" r="15" fill="#e39d24" class="tw" style="--d:2.2s"/></g>' +
      '<g class="pace" style="--d:150px;--t:15s;--s:0s">' + person({ x: 120, y: 330, s: 1.25, coat: '#3c61a7', pants: '#275039', hat: '#e39d24', walk: 1 }) + '</g>' +
      '<g class="pace" style="--d:120px;--t:12s;--s:-5s">' + person({ x: 270, y: 334, s: 1.1, coat: '#cfa9b9', pants: '#456f8c', hat: '#781111', walk: 1 }) + '</g>' +
      '<g class="pace" style="--d:170px;--t:18s;--s:-9s">' + person({ x: 190, y: 326, s: 1.0, coat: '#e39d24', pants: '#275039', hat: '#3c61a7', walk: 1 }) + '</g>' };
  }

  /* ---- scene 4: Santa's sleigh (overlay in the sky) ---- */
  function reindeer(x, lead, delay) {
    var leg = function (lx, cls, dl) { return '<g transform="translate(' + lx + ',12)"><g class="' + cls + '" style="--s:' + dl + 's"><rect x="-3.5" y="0" width="7" height="34" rx="3" fill="#6b4220"/><rect x="-4.5" y="30" width="9" height="6" rx="3" fill="#2b1a0b"/></g></g>'; };
    return '<g transform="translate(' + x + ',0)"><g class="gallop" style="--s:' + delay + 's">' +
      leg(-24, 'gf', -.45) + leg(-10, 'gf', 0) + '<ellipse cx="-38" cy="-8" rx="9" ry="6" fill="#8b5a2b"/>' +
      '<ellipse rx="40" ry="20" fill="#8b5a2b"/><ellipse cy="9" rx="30" ry="9" fill="#e8d7b9" opacity=".8"/>' +
      '<ellipse cx="38" cy="-22" rx="10" ry="25" fill="#8b5a2b" transform="rotate(22 38 -22)"/>' +
      '<ellipse cx="58" cy="-48" rx="15" ry="11" fill="#8b5a2b"/><ellipse cx="70" cy="-46" rx="7" ry="6" fill="#e8d7b9"/>' +
      '<circle cx="76" cy="-47" r="4.5" fill="' + (lead ? '#d9262c' : '#2b1a0b') + '"/><circle cx="60" cy="-52" r="2" fill="#2b1a0b"/>' +
      '<path d="M52,-58 q-8,-22 6,-32 M56,-58 q6,-18 20,-24 M50,-72 q-10,-4 -14,-12" stroke="#492f02" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      leg(22, 'gf', 0) + leg(36, 'gf', -.45) + '</g></g>';
  }
  function santa() {
    var spark = '';
    for (var i = 0; i < 6; i++) spark += '<circle class="tw" cx="' + (-30 - i * 34) + '" cy="' + (-20 + Math.sin(i * 1.7) * 26) + '" r="' + (3.5 - i * .35) + '" fill="#faeeeb" style="--d:' + (.8 + i * .15) + 's;--s:-' + (i * .2) + 's"/>';
    return { w: 1500, h: 300, sky: true, svg:
      '<g transform="translate(0,170)"><g class="flyfade"><g class="fly"><g class="hover">' + spark +
      '<path d="M180,-30 L250,-6 L560,-8" stroke="#e8d7b9" stroke-width="2" fill="none"/>' +
      '<g transform="translate(0,12)"><path d="M-14,22 H170 q24,0 26,-26" stroke="#e39d24" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-14,22 q-14,0 -14,-16" stroke="#e39d24" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<rect x="24" y="2" width="6" height="20" fill="#e39d24"/><rect x="124" y="2" width="6" height="20" fill="#e39d24"/>' +
      '<path d="M0,0 L170,0 Q180,-48 160,-62 L14,-62 Q-4,-34 0,0Z" fill="#781111"/><path d="M4,-26 H174" stroke="#e39d24" stroke-width="5"/>' +
      '<path d="M16,-62 Q4,-118 40,-106 Q76,-114 66,-62Z" fill="#275039"/><circle cx="40" cy="-100" r="6" fill="#e39d24"/>' +
      '<rect x="78" y="-100" width="46" height="42" rx="14" fill="#d9262c"/><circle cx="102" cy="-112" r="13" fill="' + SKIN + '"/><path d="M90,-108 Q102,-86 116,-108 Q102,-100 90,-108Z" fill="#faeeeb"/>' +
      '<path d="M89,-116 Q96,-152 128,-124 L114,-114Z" fill="#d9262c"/><rect x="88" y="-122" width="28" height="7" rx="3.5" fill="#faeeeb"/><circle cx="128" cy="-124" r="5" fill="#faeeeb"/>' +
      '<g transform="translate(120,-90)"><rect class="armA" style="--a0:-35deg;--a1:-95deg;--d:.9s" x="-4" y="0" width="8" height="26" rx="4" fill="#d9262c"/></g></g>' +
      reindeer(300, 0, 0) + reindeer(420, 0, -.2) + reindeer(540, 1, -.1) + '</g></g></g></g>' };
  }

  function mount(world, vp, gaps) {
    var builders = [sledding, treeScene, market, santa], tmp = document.createElement('div'), els = [];
    gaps.slice(0, 4).forEach(function (gp, i) {
      var S = builders[i](), e = document.createElement('div'), C = AdventConfig;
      e.className = 'scene sc-' + ['sled', 'tree', 'market', 'santa'][i];
      var k = S.sky ? 1 : 1.2; // scenes are drawn at 520 wide, shown 1.2x so they fill the gap
      e.style.width = 'calc(var(--u)*' + (S.w * k) + ')'; e.style.height = 'calc(var(--u)*' + (S.h * k) + ')';
      e.style.left = 'calc(var(--u)*' + (gp.cx - (S.sky ? 560 : S.w * k / 2)) + ')';
      if (S.sky) e.style.bottom = 'calc(var(--u)*' + (C.WORLD_H - 140 - 430) + ')';
      e.setAttribute('aria-hidden', 'true');
      e.innerHTML = (S.tree ? '<img class="big-tree" alt="" draggable="false" src="' + C.asset('tree-on.webp') + '">' : '') +
        '<svg viewBox="0 0 ' + S.w + ' ' + S.h + '" preserveAspectRatio="xMidYMax meet">' + S.svg + '</svg>';
      world.appendChild(e); els.push(e);
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) { en.forEach(function (x) { x.target.classList.toggle('is-paused', !x.isIntersecting); }); }, { root: vp, rootMargin: '0px 200px' });
      els.forEach(function (e) { e.classList.add('is-paused'); io.observe(e); });
    }
  }
  g.Scenes = { mount: mount };
})(window);
