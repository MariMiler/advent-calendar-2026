/* Builds and updates the village. Reads the calendar through AdventTime, saves through Progress, moves the car through Car. */
(function (g) {
  'use strict';
  var C = AdventConfig, prog, vp, world, carEl, mounted = false, driving = false, lastToday = -1, cfg = {}, gen = 0;
  var houses = {}, decors = [], navTimer;

  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function U(n) { return 'calc(var(--u)*' + n + ')'; }
  function img(name, cls, parent) { var i = el('img', cls, parent); i.src = C.asset(name); i.alt = ''; i.draggable = false; return i; }

  var layout = {}, worldW;
  (function () {
    var r = rng(7);
    for (var d = 1; d <= 24; d++) {
      var gaps = C.GAP_AFTER.filter(function (x) { return x < d; }).length;
      layout[d] = { t: C.TYPES[C.ORDER[d - 1]], cx: C.FIRST_X + (d - 1) * C.SPACING + gaps * C.GAP + (r() - .5) * 36, sc: .95 + r() * .09 };
    }
    worldW = layout[24].cx + C.END_PAD;
  })();
  function carX(d) { return d === 0 ? C.CAR.start : layout[d].cx + C.CAR.front - C.CAR.w; }
  function uPx() { return world.clientHeight / C.WORLD_H; }

  function buildBackdrop() {
    var r = rng(21);
    [{ c: '#b6c7dc', h: [300, 440], f: .35 }, { c: '#8aa6c4', h: [210, 340], f: .2 }, { c: '#5f86a6', h: [130, 240], f: .1 }].forEach(function (L) {
      var W = worldW, H = 470, x = -80, pts = [], up = true;
      while (x < W + 200) { pts.push([x, H - (up ? L.h[0] + r() * (L.h[1] - L.h[0]) : 20 + r() * 60)]); x += 150 + r() * 220; up = !up; }
      var d = 'M-100,' + H + ' ' + pts.map(function (p) { return 'L' + p[0].toFixed(0) + ',' + p[1].toFixed(0); }).join(' ') + ' L' + (W + 200) + ',' + H + ' Z';
      var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', '0 0 ' + W + ' ' + H); s.setAttribute('class', 'mtn'); s.dataset.f = L.f; s.setAttribute('aria-hidden', 'true');
      s.style.width = U(W); s.style.height = U(H);
      s.innerHTML = '<path d="' + d + '" fill="' + L.c + '" stroke="' + L.c + '" stroke-width="26" stroke-linejoin="round"/>';
      world.appendChild(s);
    });
    for (var x = -100; x < worldW; x += 650 + r() * 300) {
      var h = el('div', 'hill', world); h.style.left = U(x); h.style.width = U(700 + r() * 500); h.style.height = U(120 + r() * 100);
      if (r() > .6) h.style.background = '#e4e0e8';
    }
    el('div', 'ground', world);
    ['0', '1'].forEach(function (i) {
      var t = el('div', 'track', world); t.style.bottom = U(C.WORLD_H - C.TRACK_Y[i] - C.TRACK_H); t.style.height = U(C.TRACK_H);
    });
  }

  function buildHouses() {
    for (var d = 1; d <= 24; d++) {
      var L = layout[d], w = L.t.w * L.sc, h = L.t.h * L.sc;
      var b = el('button', 'house', world); b.type = 'button'; b.dataset.day = d;
      b.style.left = U((L.cx - w / 2).toFixed(1)); b.style.width = U(w.toFixed(1)); b.style.height = U(h.toFixed(1));
      b.style.bottom = U(C.WORLD_H - C.GROUND_Y - C.PAD * L.sc);
      var nn = (d < 10 ? '0' : '') + d, art = el('span', 'art', b);
      img('house-' + nn + '-off.webp', 'off', art); img('house-' + nn + '-on.webp', 'on', art);
      var dr = C.DOORS[L.t.id], door = el('span', 'door', art);
      door.style.cssText = 'left:' + dr[0] * 100 + '%;top:' + dr[1] * 100 + '%;width:' + dr[2] * 100 + '%;height:' + dr[3] * 100 + '%';
      el('i', 'beam', door); el('i', 'in', door);
      var leaf = el('i', 'leaf', door);   // the real door artwork, cut out of the lit house picture, swings open on its left edge
      leaf.style.cssText = 'background-image:url(' + C.asset('house-' + nn + '-on.webp') + ');background-size:' + (100 / dr[2]) + '% ' + (100 / dr[3]) + '%;background-position:' + dr[0] / (1 - dr[2]) * 100 + '% ' + dr[1] / (1 - dr[3]) * 100 + '%';
      var s = el('span', 'sign', b); s.innerHTML = '<b>' + d + '</b><i></i>';
      houses[d] = b;
      b.addEventListener('click', onHouse);
    }
    buildDecor();
  }
  function gapAfter(d) { return C.GAP_AFTER.indexOf(d) > -1; }
  // trees and street lamps; each lights up together with the house(s) next to it
  function buildDecor() {
    addDecor('lamp', 105, 289, [1], layout[1].cx - 225);
    for (var d = 1; d <= 24; d++) {
      if (d % 2 === 1 && d > 1 && !gapAfter(d - 1)) addDecor('tree', 212, 292, [d], layout[d].cx - 175);
      if (d < 24) {
        var a = layout[d].cx, b = layout[d + 1].cx;
        if (gapAfter(d)) { addDecor('lamp', 105, 289, [d], a + 215); addDecor('lamp', 105, 289, [d + 1], b - 215); }
        else if (d % 2 === 1) addDecor('lamp', 105, 289, [d, d + 1], (a + b) / 2);
      }
    }
    addDecor('lamp', 105, 289, [24], layout[24].cx + 230);
  }
  function addDecor(kind, w, h, days, cx) {
    var e = el('div', 'decor ' + kind, world); e.dataset.days = days.join(',');
    e.style.left = U(cx - w / 2); e.style.width = U(w); e.style.height = U(h); e.style.bottom = U(C.WORLD_H - C.GROUND_Y + 7 - C.PAD);
    if (kind === 'lamp') { el('i', 'pool', e); el('i', 'glow', e); }
    img(kind + '-off.webp', 'off', e); img(kind + '-on.webp', 'on', e); decors.push(e);
  }

  function dateLabel(d) {
    return new Intl.DateTimeFormat(I18n.lang, { timeZone: 'Europe/Warsaw', day: 'numeric', month: 'long' }).format(new Date(Date.UTC(2026, 11, d, 12)));
  }
  function stateOf(d, today) {
    if (d > today) return 'locked';
    return prog.isCompleted(d) ? 'completed' : prog.isOpened(d) ? 'opened' : 'available';
  }
  function refresh() {
    var today = AdventTime.currentDay();
    for (var d = 1; d <= 24; d++) {
      var b = houses[d], st = stateOf(d, today), lit = st !== 'locked' && (prog.isOpened(d) || d <= prog.data.carDay); // lights on once the car has stopped there or the house was opened
      b.className = 'house is-' + st + (lit ? ' is-lit' : '') + (b.classList.contains('door-active') ? ' door-active' : '') + (b.classList.contains('door-open') ? ' door-open' : '');
      b.disabled = st === 'locked' && !cfg.creator; b.setAttribute('aria-disabled', st === 'locked');
      b.setAttribute('aria-label', I18n.t('village.dayLabel', { n: d }) + ', ' + (st === 'locked' ? I18n.t('village.locked', { date: dateLabel(d) }) : I18n.t('village.' + st)));
    }
    decors.forEach(function (e) { e.classList.toggle('is-lit', e.dataset.days.split(',').some(function (d) { return houses[d].classList.contains('is-lit'); })); });
    return today;
  }

  function setCarX(x) { world.style.setProperty('--car-x', x); }
  function currentCarX() { return parseFloat(world.style.getPropertyValue('--car-x')) || C.CAR.start; }
  function scrollToX(x, smooth) { vp.scrollTo({ left: Math.max(0, x * uPx() - vp.clientWidth * .45), behavior: smooth ? 'smooth' : 'auto' }); }

  // The car visits every house in order: accelerate, drive, brake, stop (STOP_MS), then on to the next one.
  var pending = 0;
  function driveTo(target) {
    if (!mounted) return;
    if (driving) { pending = Math.max(pending, target); return; }
    if (target <= prog.data.carDay) return;
    driving = true; var my = gen;
    var scale = window.__TIME_SCALE || 1, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    (function leg() {
      if (my !== gen) return;
      var next = prog.data.carDay + 1;
      if (next > target) { driving = false; if (!prog.isOpened(target) && target === AdventTime.currentDay()) setTimeout(function () { openTask(target); }, still ? 0 : 500); if (pending > target) { var p = pending; pending = 0; driveTo(p); } return; }
      Car.drive(currentCarX(), carX(next), {
        onFrame: function (x) { if (my !== gen) return; setCarX(x); vp.scrollLeft = (x + C.CAR.w / 2) * uPx() - vp.clientWidth * .45; },
        onDone: function () {
          if (my !== gen) return;
          prog.setCarDay(next); refresh();
          document.dispatchEvent(new CustomEvent('car:arrived', { detail: { day: next } }));
          setTimeout(leg, still ? 0 : C.STOP_MS * scale);
        }
      });
    })();
  }

  // Opening a house: lights on -> door swings open -> card flies out. Closing plays it backwards.
  var busyTask = false;
  function openTask(d) {
    if (!mounted || busyTask || (d > AdventTime.currentDay() && !cfg.creator)) return;
    busyTask = true; var my = gen; prog.open(d); refresh();
    var b = houses[d], quick = matchMedia('(prefers-reduced-motion: reduce)').matches;
    b.classList.add('door-active'); scrollToX(layout[d].cx, true);
    setTimeout(function () {
      if (my !== gen) return;
      b.classList.add('door-open');
      setTimeout(function () {
        if (my !== gen) return;
        Card.open(d, prog, b.querySelector('.door'), {
          onChange: refresh,
          onClosed: function () {
            b.classList.remove('door-open'); refresh();
            setTimeout(function () { b.classList.remove('door-active'); busyTask = false; }, quick ? 0 : 1000);
          }
        });
      }, quick ? 0 : 800);
    }, quick ? 0 : 500);
  }
  function onHouse(e) { openTask(+e.currentTarget.dataset.day); }

  function mount(opts) {
    if (mounted) return; mounted = true; cfg = opts || {};
    var root = document.getElementById('village'); root.innerHTML = '';
    document.body.classList.add('in-village'); root.hidden = false;
    prog = Progress.create(cfg.ns || 'visitor');
    vp = el('div', 'vp', root); vp.tabIndex = 0; vp.setAttribute('role', 'region');
    world = el('div', 'world', vp); world.style.setProperty('--world-w', worldW.toFixed(0));
    buildBackdrop(); buildHouses();
    Scenes.mount(world, vp, C.GAP_AFTER.map(function (d) { return { cx: (layout[d].cx + layout[d + 1].cx) / 2 }; }));
    carEl = el('div', 'car', world); img('car.webp', '', carEl); carEl.setAttribute('aria-hidden', 'true');
    setCarX(carX(prog.data.carDay));

    var nav = el('div', 'nav', root);
    [['prev', '‹'], ['today', '●'], ['next', '›']].forEach(function (p) {
      var b = el('button', 'nav-' + p[0], nav); b.type = 'button'; b.textContent = p[1]; b.dataset.k = p[0];
      b.addEventListener('click', function () {
        if (p[0] === 'today') scrollToX(currentCarX() + C.CAR.w / 2, true);
        else vp.scrollBy({ left: (p[0] === 'next' ? 1 : -1) * vp.clientWidth * .7, behavior: 'smooth' });
      });
    });
    vp.addEventListener('wheel', function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { vp.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    var tick = false;
    vp.addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () { tick = false; var s = vp.scrollLeft; world.querySelectorAll('.mtn').forEach(function (m) { m.style.transform = 'translate3d(' + (s * m.dataset.f).toFixed(1) + 'px,0,0)'; }); });
    });
    function relabel() {
      vp.setAttribute('aria-label', I18n.t('village.aria'));
      nav.querySelector('.nav-prev').setAttribute('aria-label', I18n.t('village.prev'));
      nav.querySelector('.nav-next').setAttribute('aria-label', I18n.t('village.next'));
      nav.querySelector('.nav-today').setAttribute('aria-label', I18n.t('village.today'));
      refresh();
    }
    I18n.onChange(relabel); relabel();

    lastToday = refresh(); scrollToX(currentCarX() + C.CAR.w / 2, false);
    if (lastToday > prog.data.carDay) setTimeout(function () { driveTo(lastToday); }, 900);
    navTimer = setInterval(function () { var t = refresh(); if (t !== lastToday) { lastToday = t; driveTo(t); } }, 20000);
  }
  function unmount() {
    if (!mounted) return;
    gen++; mounted = false; driving = false; busyTask = false; pending = 0; clearInterval(navTimer);
    houses = {}; decors = []; Card.reset();
    var root = document.getElementById('village'); root.innerHTML = ''; root.hidden = true; document.body.classList.remove('in-village');
  }
  g.Village = {
    mount: mount, unmount: unmount, isMounted: function () { return mounted; },
    controls: { prog: function () { return prog; }, refresh: function () { return refresh(); }, driveTo: driveTo, openTask: openTask }
  };
})(window);
