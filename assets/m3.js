/* Mockup 3 - Match Cut: one circle, always on screen. It turns into the next thing and the next world floods out from behind it. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, W = window, PI = Math.PI;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function seg(v, a, b) { return clamp((v - a) / (b - a), 0, 1); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function out(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function io(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function T3(x, y) { return 'translate3d(' + x.toFixed(2) + 'px,' + (y || 0).toFixed(2) + 'px,0)'; }
  /* write a style or a class only when it really changes */
  function put(el, k, v) { var c = el.__s || (el.__s = {}); if (c[k] !== v) { c[k] = v; el.style[k] = v; } }
  function cls(el, c, on) { var s = el.__c || (el.__c = {}); if (s[c] !== on) { s[c] = on; el.classList.toggle(c, on); } }
  /* n stops with a rest on each one and a soft move between them */
  function steps(h, n, w) { var u = clamp(h, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)); return i < n - 1 ? i + ease((u - i - 1 + w) / w) : n - 1; }

  W.__on = true; root.classList.remove('wait');
  var lead = $('[data-first]'); function drop() { root.classList.remove('early'); if (lead) { lead.remove(); lead = null; } }
  var calm = !root.classList.contains('live'), still = /[?&]still\b/.test(location.search);
  var fine = W.matchMedia('(hover: hover) and (pointer: fine)').matches, upright = W.matchMedia('(max-aspect-ratio: 1/1)');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var jump = location.hash.length > 1 ? d.getElementById(location.hash.slice(1)) : null;
  if (!jump) W.scrollTo(0, 0);

  var lenis = null;
  if (!calm && fine && W.Lenis) {
    lenis = new Lenis({ lerp: .095, wheelMultiplier: 1, anchors: true });
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
  }
  gsap.ticker.lagSmoothing(200, 33);
  function goTo(y) { if (lenis) lenis.scrollTo(y, { duration: 1 }); else W.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); }

  /* ---------------------------------------------------------------- the circle: photos and drawings, each a perfect disc */
  var PIC = { thread: '#8f2c1d', spices: '#7c4a1d', tape: '#b98c52', wheel: '#2a2a2c', plate: '#c89a44', pottery: '#2d5ea6', clock: '#efe5d3' };
  var HOLE = { tape: 1, wheel: 1, zero: 1 }, FLAT = { sun: 1, dot: 1, zero: 1 };
  function disc(c, r, f) { c.beginPath(); c.arc(0, 0, r, 0, 2 * PI); c.fillStyle = f; c.fill(); }
  var glow = '#de7340';
  function heat(f) { var s = 'rgb(' + [[222, 245], [115, 176], [64, 76]].map(function (c) { return Math.round(mix(c[0], c[1], f)); }).join(','); s += ')'; if (s !== glow) { glow = s; delete faces.sun; last = ''; } return s; }
  var ART = {
    tick: function (c) { disc(c, 1, '#35ad74'); c.beginPath(); c.moveTo(-.4, .05); c.lineTo(-.13, .31); c.lineTo(.42, -.28); c.lineWidth = .165; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#f7fff8'; c.stroke(); },
    zero: function (c) { c.beginPath(); c.arc(0, 0, 1, 0, 2 * PI); c.ellipse(0, 0, .47, .82, 0, 0, 2 * PI); c.fillStyle = '#a23a22'; c.fill('evenodd'); },
    ai: function (c) { disc(c, 1, '#3d1430'); },
    marketing: function (c) {
      disc(c, 1, '#f2eadd'); var at = -PI / 2; c.lineWidth = .17;
      [[.46, '#a23a22'], [.31, '#0f4c3a'], [.23, '#d49a3a']].forEach(function (p) { c.beginPath(); c.arc(0, 0, .81, at + .035, at + p[0] * 2 * PI - .035); c.strokeStyle = p[1]; c.stroke(); at += p[0] * 2 * PI; });
    },
    team: function (c) { disc(c, 1, '#0f4c3a'); },
    domain: function (c) {
      disc(c, 1, '#1c4a97'); c.save(); c.beginPath(); c.arc(0, 0, 1, 0, 2 * PI); c.clip(); c.lineWidth = .014; c.strokeStyle = 'rgba(242,234,221,.42)';
      [.34, .7].forEach(function (x) { c.beginPath(); c.ellipse(0, 0, x, 1, 0, 0, 2 * PI); c.stroke(); });
      c.beginPath(); c.moveTo(0, -1); c.lineTo(0, 1); [-.68, -.36, 0, .36, .68].forEach(function (y) { c.moveTo(-1, y); c.lineTo(1, y); }); c.stroke(); c.restore();
    },
    quarters: function (c) {
      disc(c, 1, '#f2eadd'); ['#112140', '#63432a', '#166a3d', '#171717'].forEach(function (f, i) { var m = i * PI / 2; c.save(); c.rotate(m); c.translate(.035, 0); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, .91, -PI / 4, PI / 4); c.closePath(); c.fillStyle = f; c.fill(); c.restore(); });
      disc(c, .2, '#f2eadd');
    },
    sun: function (c) { disc(c, 1, glow); },
    dot: function (c) { disc(c, 1, '#d9673f'); }
  };
  var orb = $('[data-orb]'), shade = $('[data-shade]'), cv = $('[data-canvas]'), g = cv.getContext('2d'), over = {}, BIG = {}, N = 0, R = 0, faces = {}, pics = {}, last = '', HT = 10.15;
  $$('[data-f]', orb).forEach(function (e) { over[e.getAttribute('data-f')] = e; });
  $$('[data-big]', orb).forEach(function (e) { BIG[e.getAttribute('data-big')] = { el: e, r: 0 }; });
  /* the big pictures and the shadow are single canvases: they stay sharp while they grow and show no seams while they turn */
  function solid(k) {
    var b = BIG[k], e = b.el, c; if (b.done || !e.naturalWidth) return; c = d.createElement('canvas'); c.width = c.height = e.naturalWidth; c.getContext('2d').drawImage(e, 0, 0);
    c.className = 'orb__big'; c.style.cssText = e.style.cssText; c.__s = e.__s; e.parentNode.replaceChild(c, e); b.el = c; b.done = true;
  }
  function shadow() {
    var n = shade.width = shade.height = Math.round(2.4 * R), c = shade.getContext('2d'), q = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    [[0, 0], [.7, 0], [.71, .8], [.74, .8], [.85, .34], [.94, .09], [1, 0]].forEach(function (s) { q.addColorStop(s[0], 'rgba(30,6,20,' + s[1] + ')'); }); c.fillStyle = q; c.fillRect(0, 0, n, n);
  }
  function make(name, n) {
    var o = d.createElement('canvas'), c = o.getContext('2d'); o.width = o.height = n;
    if (pics[name]) { c.imageSmoothingQuality = 'high'; c.drawImage(pics[name], 0, 0, n, n); } else { c.translate(n / 2, n / 2); c.scale(n / 2, n / 2); if (ART[name]) ART[name](c); else disc(c, .98, PIC[name]); }
    return o;
  }
  function face(name) { return faces[name] || (faces[name] = make(name, N)); }
  function hands(c, m) {
    c.save(); c.translate(m, m); [[HT / 12, .5, .064], [HT % 1, .72, .044]].forEach(function (h) { c.save(); c.rotate(h[0] * 2 * PI); c.lineCap = 'round'; c.lineWidth = h[2] * m; c.strokeStyle = '#2b0f20'; c.beginPath(); c.moveTo(0, -h[2] * m / 2); c.lineTo(0, -h[1] * m + h[2] * m / 2); c.stroke(); c.restore(); });
    c.beginPath(); c.arc(0, 0, .07 * m, 0, 2 * PI); c.fillStyle = '#a23a22'; c.fill(); c.restore();
  }
  function one(name, a) { var m = N / 2; g.save(); g.translate(m, m); if (a) g.rotate(a); g.drawImage(face(name), -m, -m); g.restore(); if (name === 'clock') hands(g, m); }
  /* the change: five rings turn against each other and swap one after another, from the outside in */
  function paint(a, b, t, ra, rb) {
    var key = [a, t >= 1 || t <= 0 ? '' : b, t.toFixed(3), ra.toFixed(3), rb.toFixed(3), a === 'clock' || b === 'clock' ? HT.toFixed(2) : ''].join('|'); if (key === last) return; last = key;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N);
    if (t <= 0) { one(a, ra); return; } if (t >= 1) { one(b, rb); return; }
    for (var i = 0, n = 5, m = N / 2; i < n; i++) {
      var e = ease(t * 1.8 - i * .2), dir = i % 2 ? -1 : 1, ro = m * (1 - i / n), f = -PI / 2 + dir * 2.6 * e;
      g.save(); g.beginPath(); g.arc(m, m, ro, 0, 2 * PI); g.clip(); if (i) g.clearRect(0, 0, N, N);
      if (e < 1) one(a, ra + dir * 2.6 * e);
      if (e > 0) { if (e < 1) { g.beginPath(); g.moveTo(m, m); g.arc(m, m, ro + 2, f, f + dir * 2 * PI * e, dir < 0); g.closePath(); g.clip(); } g.clearRect(0, 0, N, N); one(b, rb + dir * 2.6 * (e - 1)); }
      g.restore();
    }
  }
  function orbOff() { put(orb, 'visibility', 'hidden'); }
  function orbAt(x, y, r, a, b, t, ra, rb) {
    if (a === b) t = 0;
    var s = t <= 0 ? a : t >= 1 ? b : '', im = BIG[s] && r > R * 1.03 ? BIG[s] : null, k;
    put(orb, 'visibility', 'visible'); put(orb, 'transform', T3(x, y));
    for (k in BIG) put(BIG[k].el, 'visibility', BIG[k] === im ? 'inherit' : 'hidden');
    put(cv, 'visibility', im ? 'hidden' : 'inherit');
    if (im) put(im.el, 'transform', 'rotate(' + (t <= 0 ? ra : rb).toFixed(4) + 'rad) scale(' + (r / im.r).toFixed(4) + ')');
    else if (s && s !== 'clock') { put(cv, 'transform', 'rotate(' + (t <= 0 ? ra : rb).toFixed(4) + 'rad) scale(' + (r / R).toFixed(4) + ')'); paint(s, '', 0, 0, 0); }
    else { put(cv, 'transform', 'scale(' + (r / R).toFixed(4) + ')'); paint(a, b, t, ra, rb); }
    put(shade, 'transform', 'scale(' + (r / R).toFixed(3) + ')'); put(shade, 'opacity', (mix(FLAT[a] ? 0 : 1, FLAT[b] ? 0 : 1, clamp(t, 0, 1)) * .55).toFixed(2));
  }
  function text(name, r) { for (var k in over) { cls(over[k], 'on', k === name); if (k === name) put(over[k], 'transform', 'scale(' + (r / R).toFixed(4) + ')'); } }

  /* ---------------------------------------------------------------- the worlds */
  var CUT = .64, mc = $('[data-mc]'), pin = $('[data-pin]'), G = { vw: 0, H: 0, E: 0 }, S = 0, live = false, by = {};
  var MOVES = {
    hero: [['.ln--t,.ln--1,.ln--2', 0, -.04], ['.ln--b,.ln--3,.ln--4', 0, .04], ['.ho__l>div', 0, -.03], ['.ho__r>div', 0, .03]],
    more: [['.more__l a', .05, -.03]], store: [['.st__t', .06, -.03], ['.st__c', .06, -.03], ['.shop', .1, .03]], dial: [['.dl__t', -.05, 0], ['.sum', -.05, 0], ['.picks', -.06, 0]],
    world: [['.ln--t', .07, -.035], ['.ln--b,.roll', -.07, .035], ['.bl', .05, -.03], ['.br', -.05, .03]]
  };
  var SC = $$('[data-sc]', pin).map(function (el, i) {
    var id = el.getAttribute('data-sc'), s = by[id] = { el: el, id: id, n: i, face: el.getAttribute('data-face'), tone: el.getAttribute('data-tone'), hold: +el.getAttribute('data-hold'), m: $('.sc__m', el), i: $('.sc__i', el), l: $('.sc__l', el), obs: $$('.ob', el), docks: [], g: el.style.getPropertyValue('--g'), q: -1, u: 9, r: 0, k: 1, ang: function () { return 0; } };
    s.mv = []; if (!calm) (MOVES[id] || MOVES.world).forEach(function (m) { $$(m[0], el).forEach(function (e, j) { s.mv.push({ el: e, a: m[1] * (1 + j * .35), z: m[2] }); }); });
    s.first = s.last = s.face; return s;
  });
  by.more.first = 'ai'; by.more.last = 'domain';

  /* the next world opens as a circle from behind the object: the mask grows, what is inside keeps its size */
  function flood(s, q) {
    if (s.q === q) return; s.q = q;
    var p = clamp(q * 1.2, 0, 1), r = mix(s.r0, s.D, mix(q, ease(q), .6)), l = mix(s.r0, s.D * 1.02, mix(p, ease(p), .6)), k = q > 0 ? +(r / s.D).toFixed(5) : .0004;
    s.r = r; s.k = k; put(s.m, 'transform', 'scale(' + k + ')'); put(s.i, 'transform', 'scale(' + (1 / k).toPrecision(8) + ')');
    put(s.l, 'transform', 'scale(' + (l / s.D).toFixed(5) + ')'); put(s.l, 'visibility', q > 0 && q < 1 ? 'inherit' : 'hidden'); put(s.m, 'opacity', q <= 0 ? '.01' : q < 1 ? '.999' : '1');
  }
  /* -1 = before it comes in, 0 = in its place, 1 = pushed aside */
  function move(s, u) {
    if (s.u === u || !G.far) return; s.u = u; var i, m;
    for (i = 0; i < s.mv.length; i++) { m = s.mv[i]; put(m.el, 'transform', T3((u < 0 ? m.a * (1 - out(1 + u)) : m.z * ease(u)) * G.vw * G.far)); }
  }
  function pickRow(l, k) { l.forEach(function (e, j) { cls(e, 'on', j === k); cls(e, 'up', j < k); }); }

  /* what happens while a world stands still */
  (function () {
    var a = $$('.sc--products .rows li'), b = $$('.sc--products .roll>span'), mini = $('[data-mini]'), col = ['#2f2a28', '#7b5433', '#5c7136', '#c07a08'], flip = $$('[data-flip] i'), stat = $('[data-live] em'), chat = $('[data-chat]'), way = $$('.sc--couriers .roll>span');
    by.hero.ang = function (h) { return spin + h * .5; };
    by.products.ang = function (h) { return h * 1.1; };
    by.products.run = function (h) { var k = Math.round(steps(h, 4, .3)); pickRow(a, k); pickRow(b, k); };
    by.themes.ang = function (h) { return (steps(h, 4, .5) - 1) * PI / 3; };
    by.themes.run = function (h) { put(mini, 'backgroundColor', ''); var c = col[Math.round(steps(h, 4, .5))]; if (c !== mini.__c2) { mini.__c2 = c; mini.style.setProperty('--sp', c); } };
    by.whatsapp.run = function (h) { cls(chat, 'on', h > .16); };
    by.orders.ang = function (h) { return steps(h, 4, .5) * PI / 2; };
    by.orders.run = function (h) { var k = Math.round(steps(h, 4, .5)); if (k === this.kk) return; this.kk = k; pickRow(flip, k); if (stat) stat.textContent = flip[k].textContent; };
    by.couriers.ang = function (h) { return h * this.hold * G.H / R; };
    by.couriers.run = function (h) { pickRow(way, Math.round(steps(h, 4, .3))); };
    by.cod.ang = function (h) { return h * .3; };
  })();
  /* the list: the circle rolls from line to line */
  (function () {
    var s = by.more, li = $$('[data-list] li'), F = ['ai', 'marketing', 'team', 'domain'];
    s.orb = function (h) {
      var v = steps(h, 4, .42), i = Math.min(2, Math.floor(v)), f = v - i, A = s.docks[i], B = s.docks[i + 1], k = Math.round(v);
      orbAt(mix(A.x, B.x, f), mix(A.y, B.y, f), mix(A.r, B.r, f), F[i], F[i + 1], f, 0, 0); text(Math.abs(v - k) < .1 ? F[k] : '', A.r);
    };
    s.run = function (h) { pickRow(li, Math.round(steps(h, 4, .42))); };
  })();

  /* ---------------------------------------------------------------- your store: pick a colour and it floods the world */
  var tone = { i: 0, a: 0 };
  (function () {
    var s = by.store, shop = $('[data-shop]'), sw = $$('button[data-tone]', s.el), spill = $('[data-spill]'), tw = null, C = sw.map(function (b) { return b.getAttribute('data-c'); });
    s.ang = function () { return tone.a; };
    function ground(k) { s.g = C[k]; s.el.style.setProperty('--g', C[k]); put(spill, 'visibility', 'hidden'); }
    function pick(k) {
      if (k === tone.i) return; if (tw) { tw.kill(); ground(tone.i); }
      var to = tone.a - Math.atan2(Math.sin(tone.a + k * PI / 2), Math.cos(tone.a + k * PI / 2)); tone.i = k; shop.setAttribute('data-tone', sw[k].getAttribute('data-tone')); sw.forEach(function (b, j) { b.setAttribute('aria-pressed', j === k); });
      if (calm) { ground(k); return; }
      var o = s.docks[0], D = far(o.x, o.y), p = { r: o.r * .9 / D };
      ['left', 'top'].forEach(function (e, j) { spill.style[e] = (j ? o.y : o.x) - D + 'px'; }); spill.style.width = spill.style.height = 2 * D + 'px'; spill.style.setProperty('--l', C[k]); put(spill, 'transform', 'scale(' + p.r + ')'); put(spill, 'visibility', 'inherit');
      tw = gsap.timeline({ onComplete: function () { tw = null; ground(k); } }).to(p, { r: 1, duration: 1, ease: 'power2.inOut', onUpdate: function () { put(spill, 'transform', 'scale(' + p.r.toFixed(4) + ')'); } }, 0).to(tone, { a: to, duration: .9, ease: 'power3.inOut', onUpdate: function () { if (now === s.n && S <= s.c) render(S, true); } }, 0);
    }
    sw.forEach(function (b, k) { b.addEventListener('click', function () { pick(k); }); }); $('[data-turn]').addEventListener('click', function () { pick((tone.i + 1) % 4); });
    $$('[data-seg]', s.el).forEach(function (e) { var bs = $$('button', e); bs.forEach(function (b, k) { b.addEventListener('click', function () { e.setAttribute('data-at', k); shop.setAttribute('data-' + e.getAttribute('data-seg'), b.getAttribute('data-v')); bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); }); }); });
  })();

  /* ---------------------------------------------------------------- packages: the plate is a dial */
  var dial = by.dial, period = 'm';
  (function () {
    var names = $$('[data-pick]'), sums = $$('[data-sum]'), im = $('[data-plate]'), notch = $('[data-notch]'), hub = $('[data-hub]'), pr = $('[data-dp]'), sub = $('[data-ds]'), AN = [-50, -25, 0, 25, 50].map(function (a) { return a * PI / 180; }), at = -1;
    dial.box = $('.ob', dial.el);
    dial.show = function (k, force) { if (k === at && !force) return; at = k; pickRow(names, k); pickRow(sums, k); var t = names[k].getAttribute('data-' + period).split('|'); pr.textContent = t[0]; sub.textContent = t[1]; names.forEach(function (b, j) { b.setAttribute('aria-pressed', j === k); }); };
    dial.turn = function (h) { var v = steps(h, 5, .36), i = Math.min(3, Math.floor(v)), a = mix(AN[i], AN[i + 1], v - i); if (upright.matches) a = -a; dial.an = a; put(im, 'transform', 'rotate(' + a.toFixed(4) + 'rad)'); put(notch, 'transform', 'rotate(' + (upright.matches ? a + PI / 2 : a).toFixed(4) + 'rad)'); dial.show(Math.round(v)); };
    dial.run = function (h) { dial.turn(h); };
    dial.ang = function (h) { return h > 0 ? dial.an : upright.matches ? -AN[0] : AN[0]; };
    dial.hub = function (o) { put(hub, 'transform', 'scale(' + ease(o).toFixed(3) + ')'); put(notch, 'opacity', ease(o * 2 - 1).toFixed(2)); };
    dial.orb = function (h) { dial.turn(h); dial.hub(1); hold('dial'); };
    names.forEach(function (b, k) { b.addEventListener('click', function () { if (calm) dial.show(k); else goTo(dial.b + (k + .3) / 5 * (dial.c - dial.b)); }); });
    var sg = $('[data-period]'), bs = $$('button', sg);
    bs.forEach(function (b, i) { b.addEventListener('click', function () {
      period = b.getAttribute('data-v'); sg.setAttribute('data-at', i); bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      dial.show(Math.max(0, at), true); if (!calm) gsap.fromTo([pr, sub], { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .45, ease: 'power3.out', overwrite: true, clearProps: 'all' });
      $$('.pn__p').forEach(function (p) { var on = p.getAttribute('data-p') === period; p.classList.toggle('on', on); if (on) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true'); });
      $$('[data-href]').forEach(function (a) { a.href = a.getAttribute('data-href') + '&period=' + period; });
    }); });
    if (calm) { dial.show(2); put(notch, 'transform', 'rotate(' + (upright.matches ? PI / 2 : 0) + 'rad)'); }
  })();

  /* ---------------------------------------------------------------- places where the circle rests in the reading part: real parts of the page, so they never shake */
  var dock = { dial: dial.box, plate: $('[data-dock=plate]'), dot: $('[data-dock=dot]'), clock: $('[data-dock=clock]'), sun: $('[data-sunspot]') };
  function hold(name) { for (var k in dock) put(dock[k], 'visibility', k === name ? 'inherit' : 'hidden'); if (name) { orbOff(); text('', 1); } }
  var row = $('[data-row]'), asks = $('.asks'), side = $('.asks__s'), end = $('[data-end]'), dusk = $('[data-dusk]'), hh = $('[data-hh]'), hmn = $('[data-hm]'), P = {}, FL = [], room = [$('[data-picks]'), $$('.sum dl', dial.el)[4]];
  var SEC = $$('main>section[data-ground],footer').map(function (e) { return { el: e, tone: e.getAttribute('data-tone'), g: e.getAttribute('data-ground'), arc: $('.arc', e), y: 0 }; });
  var RISE = $$('[data-rise]').filter(function (h) { return !pin.contains(h); }).map(function (h) { return { h: h, l: $$('.hl__i', h), y: 0 }; });
  function hand(t) { HT = t; put(hh, 'transform', 'rotate(' + (t * 30 % 360).toFixed(2) + 'deg)'); put(hmn, 'transform', 'rotate(' + (t % 1 * 360).toFixed(2) + 'deg)'); }

  function flow(S) {
    var H = G.H, i, f, o, e, A, B, F, far = S < G.E - H * .2; if (far && flow.off) return; flow.off = far;
    /* the clock runs, the sun goes down */
    if (S > FL[2].a - 10 && S < FL[3].b + 10) hand(10.15 + seg(S, FL[2].a, FL[3].b) * 7);
    if (S > FL[3].a - 10) { f = sky(S); put(dock.sun, 'transform', 'translate3d(0,' + (P.sun.r + f / .92 * P.sun.r * 2.05).toFixed(1) + 'px,0)'); put(dusk, 'opacity', f.toFixed(3)); put(dock.sun, 'backgroundColor', heat(ease(seg(S, FL[3].b - H * .03, FL[3].b + H * .1)))); }
    SEC.forEach(function (s) { if (s.arc) put(s.arc, 'transform', 'scaleY(' + (1 - ease(seg(S, s.y - H * .92, s.y - H * .22))).toFixed(4) + ')'); });
    RISE.forEach(function (r) { f = seg(S, r.y - H * .97, r.y - H * .62) * (1 + .3 * (r.n - 1)); r.l.forEach(function (l, j) { var u = out(f - .3 * (j % r.n)); put(l, 'transform', u >= 1 ? 'none' : 'translate3d(0,' + ((1 - u) * 104).toFixed(1) + '%,0)'); }); });
    cls(mc, 'past', S >= FL[0].a);
    /* phones: the names and numbers make room just before the plate reaches them */
    f = upright.matches ? seg(S, FL[0].a, FL[0].b) : 0; put(room[0], 'opacity', (1 - seg(f, .01, .1)).toFixed(2)); put(room[1], 'opacity', (1 - seg(f, .09, .18)).toFixed(2));
    if (S <= G.E) return;
    if (S < FL[0].a) { dial.turn(1); dial.hub(1 - seg(S, G.E, FL[0].a)); hold('dial'); return; }
    for (i = 0; i < 4 && S >= FL[i].b; i++); if (i < 2) put(dock.plate, 'transform', 'rotate(' + plateA(S).toFixed(4) + 'rad)');
    if (i === 4) { hold('sun'); return; }
    F = FL[i]; if (S < F.a) { hold(['dial', 'plate', 'dot', 'clock'][i]); return; }
    hold(''); text('', 1); e = ease(seg(S, F.a, F.b)); A = i === 3 ? clockAt(S) : F.A; B = i === 2 ? clockAt(S) : F.B; o = A.r * Math.pow(B.r / A.r, e) * (1 - (F.dip || 0) * Math.sin(PI * e));
    f = seg(S, F.a, F.b); orbAt(mix(A.x, B.x, F.x ? ease(seg(f, F.x[0], F.x[1])) : e) + Math.sin(PI * e) * F.bow * G.vw, mix(A.y, B.y, F.y ? ease(seg(f, F.y[0], F.y[1])) : e) - S, o, F.from, F.to, seg(e, F.t[0], F.t[1]), i < 2 ? plateA(S) : 0, i < 1 ? plateA(S) : 0);
  }
  function plateA(S) { return dial.an + (S - G.E) / G.H * .9; }
  function clockAt(S) { var c = P.clock; return { x: c.x, y: c.st === null ? (S > FL[3].a - 1 ? S - c.r * 1.4 : c.y) : clamp(S + c.st, c.n0, c.n1) + c.off, r: c.r }; }

  /* ---------------------------------------------------------------- header: its colour changes exactly where the next world begins */
  var hd = $('[data-hd]'), h2 = $('[data-hd2]'), hm = $('[data-hdm]'), hc = $('[data-hdc]'), meta = $('meta[name=theme-color]'), HD = 72, hk = '';
  function look(el, t) { cls(el, 'on-dark', t === 'dark'); cls(el, 'on-light', t !== 'dark'); }
  function base(t, ground, page) { look(hd, t); cls(hd, 'is-ground', !!ground); if (hd.__g !== ground) { hd.__g = ground; hd.style.setProperty('--hg', ground || 'transparent'); } if (page && meta.__v !== page) { meta.__v = page; meta.content = page; } }
  function copyOff() { put(h2, 'visibility', 'hidden'); }
  function box(l, t, w, h, rad, il, it, org, ground) { hm.style.cssText = 'left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:' + rad; hc.style.cssText = 'left:' + il + 'px;top:' + it + 'px;width:' + G.vw + 'px;transform-origin:' + org + ';background:' + ground; hm.__s = hc.__s = null; }
  function headStage(i, q) {
    var s = SC[i], p = SC[i - 1]; if (q >= 1 || p.tone === s.tone) { base(q >= 1 ? s.tone : p.tone, '', q >= 1 ? s.g : p.g); copyOff(); return; }
    base(p.tone, '', p.g); if (s.r < s.C.y - HD) { copyOff(); return; }
    if (hk !== s.id) { hk = s.id; box(s.C.x - s.D, s.C.y - s.D, 2 * s.D, 2 * s.D, '50%', s.D - s.C.x, s.D - s.C.y, s.C.x + 'px ' + s.C.y + 'px', 'transparent'); }
    look(h2, s.tone); put(hm, 'transform', 'scale(' + s.k + ')'); put(hc, 'transform', 'scale(' + (1 / s.k).toPrecision(8) + ')'); put(h2, 'visibility', 'visible');
  }
  function sky(S) {
    var f = seg(S, SEC[3].y + G.H * .03, G.max) * .92, o; if (sky.f === f) return f; sky.f = f;
    o = [[176, 107], [74, 31], [42, 52]].map(function (c) { return Math.round(mix(c[0], c[1], Math.round(f * 26) / 26)); }); SEC[3].g = 'rgb(' + o.join(',') + ')'; return f;
  }
  function headFlow(S, L, first) {
    var i = -1, n; while (i < L.length - 1 && L[i + 1].y <= S) i++;
    n = L[i + 1]; i = i < 0 ? first : L[i]; base(i.tone, i.g, i.g);
    if (!n || n.y >= S + HD || n.g === i.g) { copyOff(); return; }
    if (hk !== 'f' + n.g) { hk = 'f' + n.g; box(0, 0, G.vw, HD, '0', 0, 0, '0 0', n.g); }
    look(h2, n.tone); put(hm, 'transform', T3(0, n.y - S)); put(hc, 'transform', T3(0, S - n.y)); put(h2, 'visibility', 'visible');
  }

  /* ---------------------------------------------------------------- one drawing step: everything follows from where the page stands */
  var now = 0, spin = 0;
  function render(y, force) {
    S = y; var i = 0, s, p, q, h, k, c = Math.min(S, G.E);
    if (force) { SC.forEach(function (o) { o.q = -1; o.u = 9; }); last = ''; flow.off = false; ready(c); }
    while (i < SC.length - 1 && c >= SC[i + 1].a) i++;
    s = SC[i]; p = SC[i - 1]; q = i ? seg(c, s.a, s.b) : 1; h = seg(c, s.b, s.c); now = i;
    for (k = 0; k < SC.length; k++) cls(SC[k].el, 'on', k === i || (k === i - 1 && q < 1) || (live && k === i + 1 && S < G.E && (!i || S > s.b + G.H * .12)));
    if (i) flood(s, q); move(s, q - 1); if (p && q < 1) move(p, q); if (live && SC[i + 1]) { flood(SC[i + 1], 0); move(SC[i + 1], -1); }
    if (s.run) s.run(h); if (SC[i + 1] && SC[i + 1].run) SC[i + 1].run(0); if (p && q < 1 && p.run) p.run(1);
    if (S <= G.E) {
      headStage(i, q);
      if (q < 1) {
        var A = p.docks[p.docks.length - 1], B = s.docks[0], m = ease(seg(q, .05, .84));
        if (s === dial && q > .86) { dial.turn(0); dial.hub(seg(q, .86, 1)); hold('dial'); }
        else { hold(''); text('', 1); orbAt(mix(A.x, B.x, m), mix(A.y, B.y, m), mix(A.r, B.r, m), p.last, s.first, seg(q, 0, .8), p.ang(1), s.ang(0)); }
        if (s === by.more && q > .86) text('ai', B.r);
      } else if (s.orb) { if (s !== dial) hold(''); s.orb(h); } else { hold(''); text('', 1); orbAt(s.docks[0].x, s.docks[0].y, s.docks[0].r, s.first, '', 0, s.ang(h), 0); }
    } else { sky(S); headFlow(S, SEC, { tone: 'light', g: dial.g }); }
    flow(S); if (live && !turning && S < by.products.a) turning = requestAnimationFrame(idle);
  }
  /* every world is put in its waiting state and laid out before anybody scrolls to it */
  function ready(c) { SC.forEach(function (o) { if (o.run && c < o.a) o.run(0); else if (o.run && c > o.c) o.run(1); }); SC.forEach(function (o) { if (c < o.a || c > o.c) o.obs[0].getBoundingClientRect(); }); }
  /* the spool keeps turning slowly while you look at the first screen */
  var turning = 0, lt = 0;
  function idle(t) { turning = 0; if (S >= by.products.a) { lt = 0; return; } spin += Math.min(lt ? t - lt : 16, 50) * .00011; lt = t; render(S); }

  /* ---------------------------------------------------------------- measuring: once, never while the page moves */
  function far(x, y) { return Math.ceil(Math.max(Math.hypot(x, y), Math.hypot(G.vw - x, y), Math.hypot(x, G.H - y), Math.hypot(G.vw - x, G.H - y))) + 3; }
  function rect(e, y) { var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + y + r.height / 2, r: r.width / 2, t: r.top + y, b: r.bottom + y, h: r.height }; }
  var probe = d.createElement('i'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100vh;height:100svh;visibility:hidden'; d.body.appendChild(probe);
  function sizes() { var h = probe.offsetHeight; root.classList.toggle('short', h < 720); root.classList.toggle('tiny', h < 600); }
  function measure() {
    fresh = false; sizes(); var y = W.scrollY, vw = G.vw = root.clientWidth, H = G.H = pin.offsetHeight, t = 0, dpr = Math.min(2, W.devicePixelRatio || 1); HD = hd.offsetHeight; hk = ''; G.far = upright.matches ? 0 : 1;
    SC.forEach(function (s, i) { s.a = t; if (i) t += CUT * H; s.b = t; t += s.hold * H; s.c = t; if (s.m) { s.m.style.cssText = 'left:0;top:0;width:' + vw + 'px;height:' + H + 'px;border-radius:0'; s.i.style.cssText = 'left:0;top:0;width:100%;height:100%'; s.m.__s = s.i.__s = null; } s.mv.forEach(function (m) { m.el.style.transform = 'none'; m.el.style.willChange = G.far ? 'transform' : 'auto'; m.el.__s = null; }); });
    G.E = Math.round(t); mc.style.height = G.E + H + 'px'; $$('[data-an]').forEach(function (a) { a.style.top = Math.round(by[a.getAttribute('data-an')].b) + 2 + 'px'; });
    RISE.forEach(function (r) { r.l.forEach(function (l) { l.style.transform = 'none'; l.__s = null; }); }); dock.plate.style.transform = dock.sun.style.transform = 'none'; dock.plate.__s = dock.sun.__s = null;
    /* read */
    var pr = pin.getBoundingClientRect(), old = R; SC.forEach(function (s) { s.docks = s.obs.map(function (o) { var r = o.getBoundingClientRect(); return { x: r.left - pr.left + r.width / 2, y: r.top - pr.top + r.height / 2, r: r.width / 2 }; }); });
    R = SC[0].docks[0].r; P = { plate: rect(dock.plate, y), dot: rect(dock.dot, y), clock: rect(dock.clock, y), sun: rect(dock.sun, y) };
    var sr = rect(side, y), lr = rect(side.parentNode, y), st = getComputedStyle(side); P.clock.st = st.position === 'sticky' ? parseFloat(st.top) : null; P.clock.off = P.clock.y - sr.t; P.clock.n0 = lr.t; P.clock.n1 = Math.max(lr.t, lr.b - sr.h); P.clock.y = lr.t + P.clock.off;
    SEC.forEach(function (s) { s.y = rect(s.el, y).t; }); RISE.forEach(function (r) { r.y = rect(r.h, y).t; r.n = r.l.length > 2 ? 2 : r.l.length; if ($('.wide', r.h)) r.n = upright.matches ? 2 : 1; });
    G.max = root.scrollHeight - H;
    /* write */
    SC.forEach(function (s, i) {
      if (!s.m) return; var p = SC[i - 1], C = s.C = p.docks[p.docks.length - 1], D = s.D = far(C.x, C.y); s.r0 = HOLE[p.last] ? 1 : C.r * .9;
      s.m.style.cssText = s.l.style.cssText = 'left:' + (C.x - D) + 'px;top:' + (C.y - D) + 'px;width:' + 2 * D + 'px;height:' + 2 * D + 'px'; s.m.__s = s.l.__s = null;
      s.i.style.cssText = 'left:' + (D - C.x) + 'px;top:' + (D - C.y) + 'px;width:' + vw + 'px;height:' + H + 'px;transform-origin:' + C.x + 'px ' + C.y + 'px'; s.i.__s = null;
    });
    var n = Math.round(2 * R * dpr); if (n !== N) { N = cv.width = cv.height = n; faces = {}; shadow(); } last = '';
    BIG.thread.r = H * .47; BIG.pottery.r = P.plate.r; Object.keys(BIG).forEach(function (k) { var b = BIG[k], z = b.r + 'px'; b.el.style.left = b.el.style.top = '-' + z; b.el.style.width = b.el.style.height = 2 * b.r + 'px'; });
    var e = SEC[3].y; FL = [
      { a: G.E + H * .13, b: P.plate.y - H * .54, A: { x: dial.docks[0].x, y: G.E + dial.docks[0].y, r: dial.docks[0].r }, B: P.plate, from: 'pottery', to: 'pottery', t: [0, 1], bow: 0 },
      { a: P.plate.y - H * .26, b: P.dot.y - H * .46, A: P.plate, B: P.dot, from: 'pottery', to: 'dot', t: [.3, .74], bow: upright.matches ? 0 : .1 },
      { a: P.dot.y - H * .24, b: P.clock.y - H * .6, A: P.dot, B: null, from: 'dot', to: 'clock', t: [.2, .7], bow: 0, x: [.38, 1], y: [0, .8] },
      { a: e - H * .78, b: e - H * .05, A: null, B: P.sun, from: 'clock', to: 'sun', t: upright.matches ? [0, .24] : [.12, .78], bow: 0, x: [0, .74], y: [.24, 1], dip: upright.matches ? 0 : .42 }];
    FL.forEach(function (f, i) { if (i && f.a < FL[i - 1].b + 20) f.a = FL[i - 1].b + 20; if (f.b < f.a + 60) f.b = f.a + 60; });
    W.__marks = {}; SC.forEach(function (s) { W.__marks[s.id] = [s.a, s.b, s.c]; }); W.__marks.fly = FL.map(function (f) { return [f.a, f.b]; });
  }

  /* ---------------------------------------------------------------- the refresh: the spool rolls in, lays the title down behind it and rolls back to its place */
  var A = [], clock = null, OUT3 = 'cubic-bezier(.165,.84,.44,1)', started = false;
  var intro = {
    isActive: function () { return !!clock && clock.playState === 'running'; },
    time: function (t) { if (t === undefined) return clock ? clock.currentTime / 1000 : 0; A.forEach(function (a) { a.currentTime = t * 1000; }); },
    play: function () { var n = d.timeline.currentTime; A.forEach(function (a) { a.startTime = n; }); },
    pause: function () { A.forEach(function (a) { a.pause(); }); },
    fast: function () { A.forEach(function (a) { a.updatePlaybackRate(2.4); }); }
  };
  function an(el, frames, at, dur, e) { var a = el.animate(frames, { delay: at * 1000, duration: dur * 1000, easing: e || 'linear', fill: 'both' }); a.pause(); A.push(a); }
  function beat(t, f) { var a = new Animation(new KeyframeEffect(null, null, { duration: t * 1000 }), d.timeline); a.onfinish = f; A.push(a); return a; }
  function build() {
    var D0 = SC[0].docks[0], rb = BIG.thread.r, vw = G.vw, x0 = -rb * 1.06, x1 = vw - vw * .025, T1 = 1.25, T2 = 2.2, n = 80, a = 0, px = x0, K = [[], [], [], []], i, t, u, x, r;
    for (i = 0; i <= n; i++) {
      t = i / n * T2; if (t <= T1) { x = mix(x0, x1, 1 - Math.pow(1 - t / T1, 1.75)); r = rb; } else { u = (t - T1) / (T2 - T1); x = mix(x1, D0.x, io(u)); r = mix(rb, D0.r, ease(u)); }
      a += (x - px) / r; px = x; K[0].push({ transform: T3(x, D0.y) }); K[1].push({ transform: 'rotate(' + a.toFixed(4) + 'rad) scale(' + (r / rb).toFixed(4) + ')' }); K[2].push({ transform: 'scale(' + (r / R).toFixed(3) + ')' }); K[3].push({ transform: T3(t < T1 ? clamp(x + (vw + 6 - x1) * ease((t - T1 * .6) / (T1 * .4)), 0, vw + 6) : vw + 6) });
    }
    TH = K[3].map(function (k, j) { var q = j / n * T2; return { translate: (q <= T1 ? mix(x0, x1, 1 - Math.pow(1 - q / T1, 1.75)) + rb * .97 : vw + 8) + 'px 0' }; });
    spin = a % (2 * PI); put(orb, 'visibility', 'visible'); put(cv, 'visibility', 'hidden'); put(BIG.thread.el, 'visibility', 'inherit'); put(shade, 'opacity', '.55');
    an(orb, K[0], .05, T2); an(BIG.thread.el, K[1], .05, T2); an(shade, K[2], .05, T2); an($('[data-veil]'), K[3], .05, T2);
    var l = $('[data-hl]>div'), rr = $('[data-hr]>div'), up = upright.matches, w = l.parentNode.offsetWidth;
    an(l, [{ transform: up ? T3(0, 40) : T3(w), opacity: up ? 0 : 1 }, { transform: T3(0), opacity: 1 }], 1.95, .95, OUT3); an(rr, [{ transform: up ? T3(0, 40) : T3(-w), opacity: up ? 0 : 1 }, { transform: T3(0), opacity: 1 }], up ? 2.05 : 1.95, .95, OUT3);
    an(hd, [{ opacity: 0, transform: T3(0, -14) }, { opacity: 1, transform: T3(0) }], 2.35, .6, OUT3);
    beat(2.35, function () { if (lenis) lenis.start(); }); clock = beat(3, settle); root.classList.add('is-in');
  }
  /* the thread the page waited with: its end stays at the edge of the spool */
  var TH = null;
  function wind() {
    if (!lead) return; lead.classList.add('is-open');
    try { lead.firstElementChild.animate(TH, { delay: 50, duration: 2200, fill: 'both' }).onfinish = drop; } catch (e) { drop(); }
  }
  function settle() { drop(); root.classList.add('is-in', 'is-done'); A.splice(0).forEach(function (a) { a.onfinish = null; a.cancel(); }); if (lenis) lenis.start(); live = true; gsap.ticker.lagSmoothing(0); render(W.scrollY, !fresh); load(); if (load.done) warm(); }
  /* the finished first screen is laid out once before the opening starts, so nothing is left to do at the landing */
  var fresh = false;
  function rehearse() { turning = -1; live = true; render(W.scrollY, true); live = false; turning = 0; fresh = true; }

  /* the other pictures are drawn one by one while the opening plays: the browser moves the opening by itself, so this never shows */
  function load() {
    if (load.on) return; load.on = true; var q = Object.keys(PIC), art = Object.keys(ART), big = calm ? [] : Object.keys(BIG);
    (function next() {
      var k = q.shift(), n, e, t = live || calm ? 16 : 50;
      if (!k && art.length) { face(art.shift()); setTimeout(next, 12); return; }
      if (!k && big.length) { n = big.shift(); e = BIG[n].el; if (e.complete && e.naturalWidth) solid(n); else e.addEventListener('load', function () { solid(n); if (live) render(S); }); setTimeout(next, t); return; }
      if (!k) { W.__ready = load.done = true; if (live || calm) warm(); return; }
      var i = new Image(); i.onload = function () { pics[k] = i; delete faces[k]; face(k); last = ''; if (live) render(S); stills(k); setTimeout(next, t); }; i.onerror = next; i.src = 'assets/img/m3-' + k + '-' + (N > 600 ? (k === 'thread' || k === 'pottery' ? 1144 : 900) : 520) + '.webp';
    })();
  }
  var moved = 0; W.addEventListener('scroll', function () { moved = performance.now(); }, { passive: true });
  function warm() { var q = $$('img[loading=lazy]'); (function next() { if (performance.now() - moved < 220) { setTimeout(next, 240); return; } var i = q.shift(); if (!i) return; i.loading = 'eager'; (i.decode ? i.decode().catch(function () {}) : Promise.resolve()).then(function () { setTimeout(next, 12); }); })(); }

  /* calm version: every world is one still page with its own picture */
  function stills(k) { if (!calm) return; $$('[data-ob=' + k + ']').forEach(function (o) { if (o === dial.box) return; var n = Math.round(o.offsetWidth * Math.min(2, W.devicePixelRatio || 1)), c = make(k, n); o.textContent = ''; o.appendChild(c); if (over[k]) { var t = over[k].cloneNode(true); t.classList.add('on'); o.appendChild(t); o.style.setProperty('--R', o.offsetWidth / 2 + 'px'); } }); }

  /* ---------------------------------------------------------------- start */
  W.__intro = intro; W.__lenis = lenis; W.__go = function (id, f) { var F = /^fly(\d)$/.exec(id); if (F) { F = FL[+F[1]]; if (lenis) lenis.scrollTo(mix(F.a, F.b, f), { immediate: true, force: true }); else W.scrollTo(0, mix(F.a, F.b, f)); return; } var s = by[id], y = f < 0 ? mix(s.a, s.b, -f) : mix(s.b, s.c, f); if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else W.scrollTo(0, y); };
  if (calm) {
    root.classList.add('is-in', 'is-done'); var CL = null;
    var place = function () { sizes(); G.vw = root.clientWidth; G.H = W.innerHeight; HD = hd.offsetHeight; hk = ''; CL = SC.map(function (s) { return { tone: s.tone, get g() { return s.g; }, y: rect(s.el, W.scrollY).t }; }).concat(SEC.map(function (s) { s.y = rect(s.el, W.scrollY).t; return s; })); headFlow(W.scrollY, CL, CL[0]); };
    $$('.chat,.sc').forEach(function (e) { e.classList.add('on'); }); by.orders.run(.6); Object.keys(ART).forEach(stills); hand(10.15); place(); load();
    W.addEventListener('scroll', function () { headFlow(W.scrollY, CL, CL[0]); }, { passive: true }); W.addEventListener('resize', place); W.addEventListener('load', place); if (jump) W.addEventListener('load', function () { jump.scrollIntoView(); });
  } else {
    if (lenis) lenis.on('scroll', function (e) { if (live) render(e.scroll); }); else W.addEventListener('scroll', function () { if (live) render(W.scrollY); }, { passive: true });
    measure();
    if (still || jump) settle();
    else {
      if (lenis) lenis.stop();
      var start = function () { if (started) return; started = true; solid('thread'); measure(); rehearse(); build(); requestAnimationFrame(function () { requestAnimationFrame(function () { performance.mark('go'); intro.play(); wind(); setTimeout(load, 250); }); }); };
      Promise.all([BIG.thread.el.decode ? BIG.thread.el.decode() : 0].concat(['580 40px Fraunces', '560 20px Fraunces', '420 18px Inter'].map(function (f) { return d.fonts.load(f); })).map(function (p) { return Promise.resolve(p).catch(function () {}); })).then(start); setTimeout(start, 1700);
      ['wheel', 'touchmove', 'keydown'].forEach(function (n) { W.addEventListener(n, function () { if (intro.isActive() && intro.time() < 2.4) intro.fast(); }, { passive: true }); });
    }
    pin.addEventListener('focusin', function (e) { var c = e.target.closest('[data-sc]'), s = c && by[c.getAttribute('data-sc')]; if (live && s && (S < s.b - 2 || S > s.c + 2)) goTo(s.b + 2); });
    var lw = root.clientWidth, lh = W.innerHeight, tm = 0, again = function () { measure(); if (live) render(W.scrollY, true); };
    W.addEventListener('resize', function () { var w = root.clientWidth, h = W.innerHeight; if (w === lw && !fine && Math.abs(h - lh) < 160) return; lw = w; lh = h; clearTimeout(tm); tm = setTimeout(again, 60); });
    W.addEventListener('load', function () { if (live) again(); if (jump) { var a = jump.classList.contains('an') ? parseFloat(jump.style.top) : rect(jump, W.scrollY).t; if (lenis) { lenis.resize(); lenis.scrollTo(a, { immediate: true, force: true }); } else W.scrollTo(0, a); } });
    d.fonts.ready.then(function () { if (live) again(); });
    if (W.ResizeObserver) { var first = true; new ResizeObserver(function () { if (first) { first = false; return; } if (live) { clearTimeout(tm); tm = setTimeout(again, 30); } }).observe(asks); }
  }

  /* ---------------------------------------------------------------- menu, code tabs */
  var menu = $('[data-menu]'), sheet = $('[data-sheet]'), shut = 0;
  menu.addEventListener('click', function () {
    var o = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', o); menu.setAttribute('aria-label', o ? 'Close' : 'Menu'); hd.classList.toggle('is-open', o); clearTimeout(shut); if (lenis) lenis[o ? 'stop' : 'start'](); root.style.overflow = o ? 'hidden' : '';
    if (o) { sheet.hidden = false; void sheet.offsetWidth; sheet.classList.add('on'); if (!calm) gsap.fromTo($$('a', sheet), { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .05, delay: .16, ease: 'power3.out' }); } else { sheet.classList.remove('on'); shut = setTimeout(function () { sheet.hidden = true; }, calm ? 0 : 620); }
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) { menu.click(); menu.focus(); } });
  (function () {
    var t = $$('[data-tabs] [role=tab]');
    function pick(b, f) { t.forEach(function (o) { var on = o === b, p = d.getElementById(o.getAttribute('aria-controls')); o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; p.hidden = !on; if (on && !calm) gsap.fromTo(p, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: .45, ease: 'power2.out', clearProps: 'transform' }); }); if (f) b.focus(); }
    t.forEach(function (b, i) { b.addEventListener('click', function () { pick(b); }); b.addEventListener('keydown', function (e) { var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); pick(t[(i + k + t.length) % t.length], true); } }); });
  })();
})();
