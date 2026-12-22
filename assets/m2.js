/* Mockup 2 - One Take */
(function () {
  'use strict';
  var d = document, root = d.documentElement, W = window;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function out(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  /* write a style only when it really changes */
  function put(el, k, v) { var c = el.__s || (el.__s = {}); if (c[k] !== v) { c[k] = v; el.style[k] = v; } }
  function tx(el, x, y) { put(el, 'transform', 'translate3d(' + x.toFixed(1) + 'px,' + (y || 0).toFixed(1) + 'px,0)'); }
  function sp(x, s) { x /= s; return s * (x > 30 ? x : Math.log(1 + Math.exp(x))); }                 // soft start, soft stop
  function between(v, lo, hi, s) { return hi - sp(hi - lo - sp(v - lo, s), s); }
  /* a smooth line through points that never overshoots: the path of the camera */
  function path(P, X) {
    var n = P.length, s = [], m = [], i; for (i = 0; i < n - 1; i++) s[i] = (X[i + 1] - X[i]) / (P[i + 1] - P[i]);
    m[0] = 0; m[n - 1] = 0; for (i = 1; i < n - 1; i++) { if (s[i - 1] * s[i] <= 0) m[i] = 0; else { var a = P[i + 1] - P[i], b = P[i] - P[i - 1], w1 = 2 * a + b, w2 = a + 2 * b; m[i] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]); } }
    return function (p) {
      if (p <= P[0]) return X[0]; if (p >= P[n - 1]) return X[n - 1]; var k = 0; while (p > P[k + 1]) k++;
      var h = P[k + 1] - P[k], t = (p - P[k]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * X[k] + (t3 - 2 * t2 + t) * h * m[k] + (-2 * t3 + 3 * t2) * X[k + 1] + (t3 - t2) * h * m[k + 1];
    };
  }
  performance.mark('js'); W.__on = true; root.classList.remove('wait'); root.classList.add('js', 'on');
  var lead = $('[data-first]'); function drop() { root.classList.remove('early'); if (lead) { lead.remove(); lead = null; } }
  var VH = W.innerHeight; W.addEventListener('resize', function () { VH = W.innerHeight; });
  /* the later chapters are prepared after the opening, or at the first touch of the page */
  var later = [], ready = false;
  function scene(f) { if (ready) f(); else later.push(f); }
  var calm = W.matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('calm');
  var phone = W.matchMedia('(max-width: 699.98px)'), upright = W.matchMedia('(max-aspect-ratio: 1/1)');
  var fine = W.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var still = /[?&]still\b/.test(location.search);           // checks: skip the opening
  if (calm) root.classList.add('calm');

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var jump = location.hash.length > 1 ? d.getElementById(location.hash.slice(1)) : null;
  if (!jump) W.scrollTo(0, 0);

  /* ---------------------------------------------------------------- smooth wheel */
  var lenis = null;
  if (!calm && fine && W.Lenis) {
    lenis = new Lenis({ lerp: .095, wheelMultiplier: 1, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(200, 33);
  }

  /* one switch for the lines of text that roll in the lower bar */
  function reel(ul, ticks) { var at = -1, n = ul.children.length; return function (k) { if (k === at) return; at = k; ul.style.transform = 'translate3d(0,' + (-100 * k / n) + '%,0)'; for (var i = 0; i < ticks.length; i++) ticks[i].classList.toggle('on', i <= k); }; }

  /* ---------------------------------------------------------------- the take */
  var takeS = $('[data-scene=take]'), world = $('[data-world]'), lens = $('[data-lens]'), skies = $$('[data-sky]'), bike = $('[data-rider]'), wheels = $$('[data-wheel]', bike), title = $('[data-title]'),
      bandA = $('[data-banda]'), bandB = $('[data-bandb]'), band = $('[data-band]'), parcel = $('[data-parcel]'), sun = $('[data-sun]'), suns = $$('b', sun), bar = $('[data-bar]');
  var sets = {}; $$('[data-set]').forEach(function (s) { sets[s.getAttribute('data-set')] = s; });
  var state = reel($('[data-reel]'), $$('[data-ticks] i'));
  var AT = [.168, .322, .35, .42, .655, .805];                                 // where the order changes its state
  var words = [['shop', .068, .132, .1], ['pack', .222, .292, .1, .398, .446], ['road', .392, .452, 0], ['house', .585, .652, .1, .718, .772], ['night', .728, .795, .1]].map(function (w) {
    return { set: sets[w[0]], name: w[0], a: w[1], b: w[2], k: w[3], c: 0, d: w[4] || 9, e: w[5] || 10, el: $$('[data-word]', sets[w[0]]), i: [], x: 0, on: null };
  });
  var pops = [['[data-ui=chat] [data-pop]', [[.133, .158], [.166, .18]]], ['[data-ui=label] [data-pop]', [[.293, .315], [.342, .358]]], ['[data-ui=pay] [data-pop]', [[.798, .816]]]].reduce(function (a, g) {
    $$(g[0]).forEach(function (el, i) { a.push({ el: el, a: g[1][i][0], b: g[1][i][1] }); }); return a;
  }, []);
  var strike = $('[data-ui=label] .was span'), rooms = Object.keys(sets).filter(function (k) { return k !== 'wall' && k !== 'film'; }).map(function (k) { return { el: sets[k], a: 0, b: 0, on: true }; });
  var DAY = 8.4, LEN = parseFloat(takeS.style.getPropertyValue('--len')) - 1, NIGHT = .868, IN = 8.13, OPEN = 9.24, OUT = 9.76, WALL = 10.6;       // screens of scroll: the film arrives, is open, leaves, the wall stands
  var bandC = $('[data-bandc]'), bandBi = bandB.firstElementChild, bandCi = bandC.firstElementChild, stage = $('[data-stage]'), curs = $$('[data-cur]'), vid = $('[data-vid]'), vplay = $('[data-vplay]'), film = $('[data-film]');
  var G = null, SC = { p: 0, s: 0 }, M = { x: 0, tx: 0 }, inView = true, wh = '', T0 = [], PQ = -1, rough = true;

  function measure() {
    var vw = root.clientWidth, ph = upright.matches, tall = ph, L = {}, C = {}, k;
    for (k in sets) { L[k] = sets[k].offsetLeft; C[k] = sets[k].offsetLeft + sets[k].offsetWidth / 2 - vw / 2; }
    var w = $('.wrap', bar).offsetWidth, gut = (vw - w) / 2, x0 = tall ? sets.street.offsetWidth * .5049 - vw / 2 : vw * .019, dr = vw * (ph ? .1 : .045);
    if (!tall) C.house = L.house + sets.house.offsetWidth / 2 - vw * .64;
    /* to the exact edge, not the nearest whole pixel; not while the opening zooms the picture (then settle measures again) */
    rough = !!A.length; if (!rough) { var from = world.getBoundingClientRect().left; ['film', 'wall'].forEach(function (n) { L[n] = sets[n].getBoundingClientRect().left - from; }); }
    var N1 = tall ? C.night + dr : Math.min(C.night + dr, L.film - vw + 2), N0 = N1 - dr * 2.2;
    put(title, 'left', (x0 + gut).toFixed(1) + 'px');
    var track = path([0, .034, .128, .212, .288, .386, .632, .715, .782, NIGHT].map(function (v) { return v * DAY; }).concat([IN, OUT, WALL, LEN]), [x0, x0 + vw * .012, C.shop - dr, C.shop + dr, C.pack - dr, C.pack + dr, C.house - dr * .8, C.house + dr * .8, N0, N1, L.film, L.film, L.wall, L.wall]);
    var cam = function (p) { return track(p * DAY); };
    var bw = bike.offsetWidth, r0 = L.road + vw * .035, end = L.house - bw - vw * (ph ? .04 : .035);
    var ride = function (p) { return between(cam(p) + vw * (ph ? mix(.1, .18, ease((p - .42) / .2)) : mix(.25, .33, ease((p - .42) / .2))), r0, end, vw * .045); };
    var S = $('.pin', takeS).offsetHeight - lens.offsetTop - band.offsetHeight, sx = path([0, .3, .5, .66, .78, 1], [tall ? .68 : .79, .6, .42, tall ? .3 : .185, .12, .1].map(function (v) { return v * vw; })), sy = path([0, .12, .3, .5, .665, .76, 1], [.36, .24, .2, .26, .4, 1.1, 1.1].map(function (v) { return v * S; }));
    words.forEach(function (o) {
      o.el.forEach(function (e) { if (e.offsetParent !== null && getComputedStyle(e).display !== 'none') { o.now = e; } }); var hh = o.now.offsetHeight, rw = $$('.tl', o.now); o.i = []; (rw.length ? rw : [o.now]).forEach(function (r) { $$('i:not(.sp)', r).forEach(function (l) { o.i.push({ el: l, y: rw.length ? hh - r.offsetTop + 8 : hh * 1.06 }); }); }); o.m = C[o.name];
      if (o.name === 'road') { var ww = o.now.offsetWidth; o.base = L.road + sets.road.offsetWidth / 2; o.path = function (p) { return between(cam(p) + vw * (tall ? .5 : .54), L.road + ww / 2 + 26, L.house - ww / 2 - 34, vw * .03); }; }
    });
    rooms.forEach(function (r) { r.a = r.el.offsetLeft; r.b = r.a + r.el.offsetWidth; });
    G = { ph: ph, vw: vw, cam: track, ride: ride, L: L, C: C, r: bike.offsetWidth * .1544, r0: r0, bw: bw, wall: L.wall, x0: x0, sx: sx, sy: sy, film: screen(vw, S, band.offsetHeight, ph) };
    paint(true);
  }

  /* the film fills the picture between the bars; when it plays with sound the lower bar makes room for the whole of it. Upright screens: whole from the start, the question stands above and below */
  function screen(vw, S, bd, up) {
    var w = vid.offsetWidth, h = vid.offsetHeight, rest = 'translate3d(0,' + (-bd / 2).toFixed(1) + 'px,0) scale(' + (up ? 1 : Math.max(vw / w, S / h)).toFixed(4) + ')';
    return { rest: rest, a: up ? [0, -h / 2] : [-curs[0].offsetWidth - 2, 0], b: up ? [0, h / 2] : [curs[1].offsetWidth + 2, 0], o: -1 };
  }
  function paintFilm(s, force) {
    var F = G.film, o = ease((s - IN - .1) / (OPEN - IN - .12)), on = s > 7.2 && s < 10.7, i;
    if (on !== F.on || force) { F.on = on; put(vid, 'visibility', on ? 'inherit' : 'hidden'); }
    if (!on && !force) return;
    if (o !== F.o || force) {
      F.o = o; [F.a, F.b].forEach(function (v, i) { tx(curs[i], v[0] * o, v[1] * o); put(curs[i], 'visibility', o > .999 && !G.ph ? 'hidden' : 'inherit'); });
      i = clamp((o - .72) / .24, 0, 1); put(vplay, 'opacity', i.toFixed(3)); put(vplay, 'pointerEvents', i > .5 ? 'auto' : 'none');
    }
    if (force) put(vid, 'transform', takeS.classList.contains('is-film') && !G.ph ? 'none' : F.rest);
  }

  function paint(force) {
    if (!G) return;
    var s = SC.s, p = SC.p = Math.min(NIGHT, s / DAY), x = G.cam(s), i, j, q, c;
    put(world, 'transform', 'translate3d(' + (-x).toFixed(2) + 'px,0,0)');
    for (i = 0; i < rooms.length; i++) { q = rooms[i].a < x + G.vw * 1.5 && rooms[i].b > x - G.vw * .5; if (q !== rooms[i].on) { rooms[i].on = q; rooms[i].el.style.visibility = q ? '' : 'hidden'; } }
    /* the day goes by */
    var t = [ease((p - .2) / .09), ease((p - .4) / .09), ease((p - .56) / .08), ease((p - .72) / .06)];
    if (force || t[0] !== T0[0] || t[1] !== T0[1] || t[2] !== T0[2] || t[3] !== T0[3]) {
      T0 = t;
      for (i = 0; i < 4; i++) { put(skies[i], 'opacity', t[i].toFixed(3)); put(skies[i], 'visibility', t[i] > .002 && !(i < 3 && t[i + 1] > .998) ? 'visible' : 'hidden'); }
      for (i = 1; i < 4; i++) { put(suns[i], 'opacity', t[i - 1].toFixed(3)); put(suns[i], 'visibility', t[i - 1] > .002 && !(i < 3 && t[i] > .998) ? 'inherit' : 'hidden'); }
    }
    put(sun, 'visibility', p > .77 ? 'hidden' : 'visible'); if (p <= .77) tx(sun, G.sx(p) - M.x * .6, G.sy(p));
    if (sets.street.style.visibility !== 'hidden') tx(title, (x - G.x0) * .1 + M.x);
    /* a word rises from behind the roof when its room comes into view */
    words.forEach(function (o) {
      var near = p > o.a - .02 && p < o.b + .16, q = clamp((p - o.a) / (o.b - o.a), 0, 1), z = clamp((p - o.d) / (o.e - o.d), 0, 1), n = o.i.length;
      if (near !== o.on || force) { o.on = near; put(o.now, 'visibility', near ? 'visible' : 'hidden'); }
      if (!near) return;
      if (o.path) tx(o.now, o.path(p) - o.base); else if (!G.ph) tx(o.now, 34 * Math.tanh((x - o.m) * o.k / 34));
      if (!force && q === o.q && z === o.z) return; o.q = q; o.z = z;
      for (j = 0; j < n; j++) {
        var u = out(clamp((q - j / n * .5) / .5, 0, 1)); if (z > 0) { var g = clamp((z - j / n * .5) / .5, 0, 1); u = 1 - g * g; }
        put(o.i[j].el, 'transform', u >= 1 ? 'none' : 'translate3d(0,' + ((1 - u) * o.i[j].y).toFixed(1) + 'px,0)');
        if (o.name === 'night') put(o.i[j].el, 'opacity', q * n * 1.25 > j + 2 ? '1' : '.16');
      }
    });
    /* the rider: his wheels turn by the distance he really rides */
    var rx = G.ride(p), dist = rx - G.r0; tx(bike, rx, Math.sin(dist / 47) * (p > .4 && p < .64 ? 1.1 : 0));
    var a = 'rotate(' + (dist / G.r * 57.2958 % 360).toFixed(1) + 'deg)'; if (a !== wh) { wh = a; wheels[0].style.transform = wheels[1].style.transform = a; }
    /* what happens in the rooms */
    pops.forEach(function (o) { q = clamp((p - o.a) / (o.b - o.a), 0, 1); if (q === o.q && !force) return; o.q = q; put(o.el, 'opacity', ease(q * 1.6).toFixed(3)); put(o.el, 'transform', q >= 1 ? 'none' : 'translate3d(0,' + ((1 - out(q)) * 26).toFixed(1) + 'px,0)'); });
    if (strike) { q = (clamp((p - .312) / .014, 0, 1) * 100).toFixed(0) + '%'; if (q !== strike.__st) { strike.__st = q; strike.style.setProperty('--st', q); } }
    q = clamp((p - .652) / .02, 0, 1); if (q !== PQ || force) { PQ = q; put(parcel, 'opacity', ease(q * 1.7).toFixed(3)); put(parcel, 'transform', q >= 1 ? 'none' : 'translate3d(0,' + ((1 - out(q)) * -34).toFixed(1) + 'px,0)'); }
    /* the lower bar */
    q = ease((p - .004) / .03); c = ease((s - 7.46) / .44);
    put(bandA, 'transform', 'translate3d(0,' + (q * (phone.matches ? 101 : -101)).toFixed(2) + '%,0)'); put(bandBi, 'transform', 'translate3d(0,' + ((phone.matches ? 0 : (1 - q) * 101) - c * 101).toFixed(2) + '%,0)');
    put(bandB, 'visibility', c > .995 ? 'hidden' : 'inherit'); put(bandCi, 'transform', 'translate3d(0,' + ((1 - c) * 101).toFixed(2) + '%,0)'); put(bandC, 'visibility', c > .005 ? 'inherit' : 'hidden');
    paintFilm(s, force);
    put(bandA, 'visibility', q > .995 ? 'hidden' : 'inherit');
    q = clamp(G.vw - (G.wall - x), 0, G.vw); put(band, 'clipPath', q > 0 ? 'inset(0 ' + q.toFixed(1) + 'px 0 0)' : 'none'); put(band, 'visibility', q >= G.vw - 1 ? 'hidden' : 'visible');
    for (i = 0; i < AT.length && p >= AT[i]; i++); state(i);
  }

  /* ---------------------------------------------------------------- the refresh: every move runs on the graphics side, so nothing can make it stutter */
  var A = [], clock = null, OUT2 = 'cubic-bezier(.215,.61,.355,1)', OUT3 = 'cubic-bezier(.165,.84,.44,1)', IO2 = 'cubic-bezier(.645,.045,.355,1)', IO3 = 'cubic-bezier(.77,0,.175,1)';
  var intro = {
    isActive: function () { return !!clock && clock.playState === 'running'; },
    time: function (t) { if (t === undefined) return clock ? clock.currentTime / 1000 : 0; A.forEach(function (a) { a.currentTime = t * 1000; }); },
    play: function () { var n = d.timeline.currentTime; A.forEach(function (a) { a.startTime = n; }); },
    pause: function () { A.forEach(function (a) { a.pause(); }); },
    fast: function () { A.forEach(function (a) { a.updatePlaybackRate(2.6); }); }
  };
  function mv(x, y) { return { transform: 'translate3d(' + x + ',' + y + ',0)' }; }
  function an(el, from, to, at, dur, e) { var a = el.animate([from, to], { delay: at * 1000, duration: dur * 1000, easing: e || 'linear', fill: 'both' }); a.pause(); A.push(a); }
  function beat(t, f) { var a = new Animation(new KeyframeEffect(null, null, { duration: t * 1000 }), d.timeline); a.onfinish = f; A.push(a); return a; }
  /* the bars open from the line the page waited behind */
  function open() {
    if (!lead) return; lead.classList.add('is-open');
    try { lead.firstElementChild.animate([{ opacity: 1 }, { opacity: 1, offset: .4 }, { opacity: 0 }], { duration: 520, fill: 'forwards' }).onfinish = drop; } catch (e) { drop(); }
  }
  function settle() { drop(); root.classList.add('is-in'); A.splice(0).forEach(function (a) { a.onfinish = null; a.cancel(); }); if (lenis) lenis.start(); gsap.ticker.lagSmoothing(0); if (rough) measure(); else paint(true); if (!still && !calm && !jump) prepare(); }
  function build() {
    measure();
    var tt = $$('.tt', title).filter(function (t) { return getComputedStyle(t).display !== 'none'; })[0], rows = $$('.tl', tt), full = tt.offsetHeight, z = mv(0, 0), veil = $$('[data-veil] b'), dx = G.vw * (upright.matches ? .5 : .09);
    var closed = lens.offsetTop, vh = $('.pin', takeS).offsetHeight, bd = phone.matches ? bandA.offsetHeight : band.offsetHeight, y = rows.map(function (r) { return full - r.offsetTop + 14; });
    an($('[data-cinet]'), z, mv(0, closed - vh / 2 + 'px'), .1, 1.15, IO3); an($('[data-cineb]'), z, mv(0, vh / 2 - bd + 'px'), .1, 1.15, IO3);
    /* the camera glides back and sideways, the title a little slower than the houses */
    an(lens, { transform: 'scale(1.24) translate3d(' + dx + 'px,0,0)' }, { transform: 'scale(1) translate3d(0,0,0)' }, .1, 3.1, OUT2); an(tt, mv(-dx * .1 + 'px', 0), z, .1, 3.1, OUT2);
    an(suns[0], mv(0, full * 1.6 + 'px'), z, .85, 2.5, OUT2);
    /* night blue, pink, orange, day */
    an(veil[2], { opacity: 1 }, { opacity: 0 }, .7, .5); an(veil[1], { opacity: 1 }, { opacity: 0 }, 1.2, .5); an(veil[0], { opacity: 1 }, { opacity: 0 }, 1.7, 1);
    $$('[data-signs] li').forEach(function (s, i) { an(s, { opacity: 0 }, { opacity: 1 }, 1.3 + i * .17, .35); });
    $$('[data-roll]').forEach(function (r, i) { if (!r.closest('.street--n')) an(r.firstElementChild, z, mv(0, '-101%'), .85 + i * .17, .8, IO2); });
    rows.forEach(function (r, k) { $$('i:not(.sp)', r).forEach(function (l, j) { an(l, mv(0, y[k] + 'px'), z, .98 + k * (rows.length > 2 ? .26 : .4) + j * .028, 1.05, OUT3); }); });
    an($('.bar__in'), { opacity: 0 }, { opacity: 1 }, 2.3, .6);
    [$('.band__a .lede'), $('.band__a .btn')].forEach(function (e, i) { an(e, { opacity: 0, transform: 'translate3d(0,26px,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }, 2.3 + i * .1, .8, OUT3); });
    beat(2.5, function () { if (lenis) lenis.start(); }); clock = beat(3.5, settle);
  }
  var started = false;
  if (calm || jump || still) settle();
  else (function () {
    if (lenis) lenis.stop();
    var ph0 = $('.street__ph');
    function start() { if (started) return; started = true; build(); requestAnimationFrame(function () { requestAnimationFrame(function () { performance.mark('go'); intro.play(); open(); setTimeout(prepare, 300); }); }); }
    Promise.all([ph0.decode ? ph0.decode() : 0].concat(d.fonts ? ['850 40px XC', '420 18px Sofia'].map(function (f) { return d.fonts.load(f); }) : []).map(function (p) { return Promise.resolve(p).catch(function () {}); })).then(start); setTimeout(start, 1600);
    ['wheel', 'touchmove', 'keydown'].forEach(function (n) { W.addEventListener(n, function () { if (intro.isActive() && intro.time() < 2.5) intro.fast(); }, { passive: true }); });
  })();
  W.__intro = intro; W.__lenis = lenis;

  if (!calm) {
    ScrollTrigger.create({ trigger: takeS, start: 'top top', end: 'bottom bottom', onUpdate: function (s) { SC.s = s.progress * LEN; paint(); filmState(); }, onRefresh: function (s) { SC.s = s.progress * LEN; if (G) paint(true); } });
    ScrollTrigger.create({ trigger: takeS, start: 'top bottom', end: 'bottom top', onToggle: function (s) { inView = s.isActive; filmState(); } });
    if (fine) {
      W.addEventListener('pointermove', function (e) { M.tx = (e.clientX / root.clientWidth - .5) * -26; }, { passive: true });
      gsap.ticker.add(function () { if (!inView || SC.p > .13) return; var v = M.tx - M.x; if (Math.abs(v) > .05) { M.x += v * .06; if (!intro.isActive()) paint(); } });
    }
  } else {                                                                      // calm version: one still picture, its heading stands on its own
    var f = $('.feats .wrap'); f.insertBefore($('.set--wall .h2'), f.firstChild); $('.h2', f).style.marginBottom = '40px';
    var cin = d.createElement('section'), cw = d.createElement('div'), ch = $('#film-h'); cin.className = 'sec cin'; cin.setAttribute('aria-labelledby', 'film-h'); cw.className = 'wrap'; ch.className = 'h2'; [ch, $('[data-bandc] .lede'), stage].forEach(function (e) { cw.appendChild(e); }); cin.appendChild(cw); takeS.parentNode.insertBefore(cin, takeS.nextSibling);
  }

  /* ---------------------------------------------------------------- the film: a quiet loop while it is on screen; the round button starts it from the beginning with sound */
  var live = false, host = calm ? $('.cin') : takeS, vui = $('[data-vui]'), seek = $('[data-vseek]'), clockT = $('[data-vtime]'), idle = 0, fetched = false;
  function there(s) { var y = takeS.getBoundingClientRect().top + W.scrollY + s / LEN * (takeS.offsetHeight - VH); if (lenis) lenis.scrollTo(y, { duration: .9 }); else W.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); }
  function run() { var q = film.play(); if (q) q.catch(function () {}); }
  function filmState() {
    if (calm) return; var s = SC.s;
    if (!fetched && ready && s > 5) { fetched = true; film.poster = film.getAttribute('data-poster'); film.preload = 'auto'; film.load(); }
    if (live) { if (s < IN + .35 || s > OUT + .5 || !inView) leave(true); return; }
    var on = inView && s > 7.4 && s < WALL - .04; if (on === !film.paused) return; if (on) { fetched = true; film.muted = true; run(); } else film.pause();
  }
  function ui() { vui.classList.toggle('is-off', film.paused); vui.classList.toggle('is-quiet', film.muted); $('[data-vtoggle]').setAttribute('aria-label', film.paused ? 'Play video' : 'Pause video'); $('[data-vsound]').setAttribute('aria-label', film.muted ? 'Turn sound on' : 'Turn sound off'); }
  function wake() { host.classList.remove('is-idle'); clearTimeout(idle); idle = setTimeout(function () { if (live && !film.paused && !$(':focus-visible', vui)) host.classList.add('is-idle'); }, 2600); }
  function tick() { if (!live) return; var t = film.currentTime, D = film.duration || 0, k = D ? t / D : 0; if (d.activeElement !== seek || !film.paused) seek.value = Math.round(k * 1000); seek.style.setProperty('--v', (k * 100).toFixed(2) + '%'); t = Math.floor(t); clockT.textContent = Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); requestAnimationFrame(tick); }
  function enter() {
    if (live) return; live = true; host.classList.add('is-film'); if (G && !G.ph) put(vid, 'transform', 'none');
    if (!calm && Math.abs(SC.s - 9.5) > .3) there(9.5);
    film.poster = film.getAttribute('data-poster'); film.loop = false; film.muted = false; try { film.currentTime = 0; } catch (e) {} run(); ui(); wake(); tick(); $('[data-vtoggle]').focus({ preventScroll: true });
  }
  function leave(away) {
    if (!live) return; live = false; clearTimeout(idle); host.classList.remove('is-film', 'is-idle'); film.muted = true; film.loop = true; if (d.fullscreenElement === film) d.exitFullscreen(); if (vui.contains(d.activeElement)) { if (away === true) d.activeElement.blur(); else vplay.focus({ preventScroll: true }); }
    if (calm) { film.pause(); film.load(); return; } if (G) put(vid, 'transform', G.film.rest); filmState();
  }
  function toggle() { if (film.paused) run(); else film.pause(); }
  vplay.addEventListener('click', enter);
  film.addEventListener('click', function () { if (!live) enter(); else if (!fine && host.classList.contains('is-idle')) wake(); else toggle(); });
  ['play', 'pause', 'volumechange'].forEach(function (n) { film.addEventListener(n, function () { ui(); if (live) wake(); }); });
  film.addEventListener('ended', function () { leave(); });
  $('[data-vtoggle]').addEventListener('click', toggle); $('[data-vsound]').addEventListener('click', function () { film.muted = !film.muted; });
  $('[data-vfull]').addEventListener('click', function () { if (film.requestFullscreen) film.requestFullscreen(); else if (film.webkitEnterFullscreen) film.webkitEnterFullscreen(); });
  d.addEventListener('fullscreenchange', function () { film.controls = d.fullscreenElement === film; });
  seek.addEventListener('input', function () { if (film.duration) film.currentTime = seek.value / 1000 * film.duration; wake(); });
  ['pointermove', 'focusin', 'keydown'].forEach(function (n) { stage.addEventListener(n, function () { if (live) wake(); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && live && !d.fullscreenElement) leave(); });
  /* the camera goes to whatever the keyboard reaches */
  if (!calm) world.addEventListener('focusin', function (e) { if (!e.target.matches(':focus-visible')) return; var k = e.target.closest('[data-set]').getAttribute('data-set'); if (k === 'film' && Math.abs(SC.s - 9.5) > .3) there(9.5); if (k === 'wall' && SC.s < WALL) there(LEN - .1); });

  /* ---------------------------------------------------------------- after the title lands the rider goes past the shops, again and again */
  if (!calm) (function () {
    var b = $('[data-pass]'), w = $$('[data-wheel]', b), st = b.parentNode, run = null, on = true;
    function go() {
      var W0 = b.offsetWidth, len = st.offsetWidth + W0 * 2, T = len / Math.max(210, st.offsetWidth * .15) * 1000, turn = 'rotate(' + (len / (W0 * .1544) * 57.2958).toFixed(0) + 'deg)';
      b.style.visibility = 'inherit';
      run = [b.animate([mv(-W0 + 'px', 0), mv(len - W0 + 'px', 0)], T)].concat(w.map(function (e) { return e.animate([{ transform: 'rotate(0deg)' }, { transform: turn }], T); }));
      run[0].onfinish = function () { b.style.visibility = 'hidden'; run = null; setTimeout(go, 5000); };
      if (!on) run.forEach(function (a) { a.pause(); });
    }
    setTimeout(go, still || jump ? 200 : 4200);
    ScrollTrigger.create({ trigger: takeS, start: 'top top', end: function () { return '+=' + VH * 1.05; }, onToggle: function (s) { on = s.isActive; if (run) run.forEach(function (a) { if (on) a.play(); else a.pause(); }); } });
  })();

  /* ---------------------------------------------------------------- header */
  var menu = $('[data-menu]'), sheet = $('[data-sheet]');
  menu.addEventListener('click', function () { var o = sheet.hidden; sheet.hidden = !o; menu.setAttribute('aria-expanded', o); bar.classList.toggle('is-open', o); if (o) gsap.fromTo(sheet.querySelectorAll('a'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .04, ease: 'power3.out' }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) { menu.click(); menu.focus(); } });

  /* ---------------------------------------------------------------- storyboard: every frame slides open, the picture goes on moving */
  scene(function () {
    var box = $('[data-cols]'), cols = $$('[data-col]'), fr = $$('[data-fr]').map(function (f) {
      return { el: f, box: $('.fr__box', f), a: $('[data-fa]', f), b: $('[data-fb]', f), pan: $('[data-pan]', f), k: $('[data-pan]', f) ? +$('[data-pan]', f).getAttribute('data-pan') || 1 : 0, ride: $('[data-ride]', f), wh: $$('[data-wheel]', f), late: $('[data-late]', f), grow: $$('[data-grow]', f), strip: $$('[data-strip]', f), c: cols.indexOf(f.parentNode), y: 0, h: 0, w: 0 };
    }), D = 0, H = 0, T = 0;
    function lay() {
      cols.forEach(function (c) { c.style.transform = 'none'; c.__s = {}; });
      var g = getComputedStyle(box).gridTemplateColumns.split(' ').length; D = g === 3 && !calm ? Math.min(150, root.clientWidth * .085) : 0; box.style.setProperty('--dr', D + 'px');
      var t0 = box.getBoundingClientRect().top; H = box.offsetHeight; fr.forEach(function (f) { var r = f.box.getBoundingClientRect(); f.y = r.top - t0; f.h = r.height; f.w = r.width; });
    }
    function draw(s) {
      var vh = VH, top = vh - (s.scroll() - s.start), q = clamp((vh - top) / (H + vh * .1), 0, 1), off = [mix(0, D, q), D * .55, mix(D, 0, q)];
      if (D) cols.forEach(function (c, i) { tx(c, 0, off[i]); });
      fr.forEach(function (f) {
        var y = top + f.y + (D ? off[f.c] : 0); if (y > vh + 40 || y + f.h < -40) return;
        var o = ease((vh * 1.03 - y) / (vh * .2) - f.c * .05), z = clamp((vh - y) / (vh + f.h), 0, 1);
        put(f.a, 'transform', o >= 1 ? 'none' : 'translate3d(' + ((1 - o) * 100).toFixed(2) + '%,0,0)'); put(f.b, 'transform', o >= 1 ? 'none' : 'translate3d(' + ((o - 1) * 100).toFixed(2) + '%,0,0)');
        if (f.pan && !f.ride) tx(f.pan, mix(.085, -.085, z) * f.w);
        if (f.ride) { var u = clamp((z - .16) / .62, 0, 1), rx = mix(-.02, .46, u) * f.w; tx(f.ride, rx); tx(f.pan, -u * f.w * .42); var a = 'rotate(' + (u * f.w * .9 / (f.w * .0865) * 57.3 % 360).toFixed(1) + 'deg)'; f.wh.forEach(function (w) { put(w, 'transform', a); }); }
        if (f.late) { var l = clamp((z - .3) / .1, 0, 1); put(f.late, 'opacity', ease(l * 1.5).toFixed(3)); put(f.late, 'transform', 'translate3d(0,' + ((1 - out(l)) * 18).toFixed(1) + 'px,0)'); }
        f.grow.forEach(function (g, i) { put(g, 'transform', 'scaleY(' + (.12 + .88 * out((z - .1 - i * .03) / .2)).toFixed(3) + ')'); });
        f.strip.forEach(function (g, i) { var e = out((z - .04 - i * .03) / .16); put(g, 'transform', e >= 1 ? 'none' : 'translate3d(0,' + ((1 - e) * (i % 2 ? -100 : 100)).toFixed(1) + '%,0)'); });
      });
    }
    lay(); if (calm) return;
    ScrollTrigger.create({ trigger: box, start: 'top bottom', end: 'bottom top', onRefreshInit: lay, onRefresh: function (s) { lay(); draw(s); }, onUpdate: draw });
  });

  /* ---------------------------------------------------------------- billboard */
  scene(function () {
    var sc = $('[data-scene=board]'), wd = $('[data-world2]'), sky = $('[data-sky2]'), set = $('[data-boardset]'), slats = $$('[data-slat]'), n = slats.length, bw = $('[data-bandw]'), bi = bw.firstElementChild, show = reel($('[data-reelw]'), $$('[data-ticksw] i')), panel = $('[data-panel]'), cam = null, faces;
    var src = ['cod', 'keep', 'couriers', 'whatsapp'], kind = '';
    if (phone.matches) { slats.splice(10).forEach(function (s) { s.parentNode.removeChild(s); }); n = slats.length; } panel.style.setProperty('--n', n);
    slats.forEach(function (s) { s.innerHTML = '<b></b><b></b><b></b><b></b>'; }); faces = slats.map(function (s) { return $$('b', s); });
    function art() { var k = upright.matches ? 'p' : 'd'; if (k === kind) return; kind = k; for (var j = 0; j < 4; j++) for (var i = 0; i < n; i++) faces[i][j].style.backgroundImage = 'url(assets/img/m2-b-' + src[j] + '-' + k + '.webp)'; }
    function lay() { art(); set.offsetLeftCache = set.offsetLeft; cam = path([0, .03, .205, 1], [0, root.clientWidth * .02, set.offsetLeft, set.offsetLeft]); }
    var F = [.33, .47, .55, .69, .77, .91];
    function draw(p) {
      tx(wd, -cam(p)); put(sky, 'opacity', ease((p - .04) / .12).toFixed(3)); var gx = clamp(set.offsetLeftCache - cam(p), 0, root.clientWidth); put(bw, 'transform', gx > 0 ? 'translate3d(' + gx.toFixed(1) + 'px,0,0)' : 'none'); put(bi, 'opacity', clamp(1.25 - gx / root.clientWidth * 2, 0, 1).toFixed(2));
      var f = 0, j; for (j = 0; j < 3; j++) f += clamp((p - F[j * 2]) / (F[j * 2 + 1] - F[j * 2]), 0, 1);
      var a = Math.min(3, Math.floor(f)), t = f - a;
      for (var i = 0; i < n; i++) {
        /* each slat is a three-sided bar: while it turns you see the old poster leave and the next one arrive, side by side */
        var u = clamp(t * 3 - i / (n - 1) * 2, 0, 1), th = u * 2.0944, mid = .5 + .57735 * Math.sin(th - 1.0472);
        for (j = 0; j < 4; j++) {
          var b = faces[i][j], old = j === a, c = old ? Math.cos(th) : j === a + 1 ? Math.cos(2.0944 - th) : 0; if (c < .004) { put(b, 'visibility', 'hidden'); continue; }
          put(b, 'visibility', 'inherit'); put(b, 'opacity', (.34 + .66 * c).toFixed(3));
          put(b, 'transform', c > .9999 ? 'none' : 'translate3d(' + ((old ? mid : .5 - .57735 * Math.sin(th)) * 100).toFixed(2) + '%,0,0) scaleX(' + c.toFixed(4) + ')');
        }
      }
      show(Math.round(f));
    }
    lay();
    if (calm) { draw(1); var h = $('.h2', sc), w = d.createElement('div'); w.className = 'wrap'; w.style.padding = '80px 0 30px'; w.appendChild(h); sc.parentNode.insertBefore(w, sc); return; }
    ScrollTrigger.create({ trigger: sc, start: 'top top', end: 'bottom bottom', onRefresh: function (s) { lay(); draw(s.progress); }, onUpdate: function (s) { draw(s.progress); } });
    rise(sc, sc, 'top 78%', 'top 10%', .3);
    draw(0);
  });

  /* ---------------------------------------------------------------- the shop front is painted over from the left */
  (function () {
    var room = $('[data-room]'), sw = $$('button[data-tone]', room), z = 2;
    sw.forEach(function (b) { b.addEventListener('click', function () {
      var v = b.getAttribute('data-tone'); if (room.getAttribute('data-tone') === v) return; room.setAttribute('data-tone', v); sw.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      var n = $('[data-front=' + v + ']', room), old = $$('[data-front].on', room); n.classList.add('on'); n.style.zIndex = Math.min(2, z);
      old.forEach(function (o) { if (o !== n) o.style.zIndex = 1; });
      function done() { old.forEach(function (o) { if (o !== n) { o.classList.remove('on'); o.style.zIndex = ''; } }); }
      if (calm) { done(); return; }
      gsap.killTweensOf([n, n.firstElementChild]); gsap.fromTo(n, { xPercent: -100 }, { xPercent: 0, duration: 1, ease: 'power2.inOut', onComplete: done }); gsap.fromTo(n.firstElementChild, { xPercent: 100 }, { xPercent: 0, duration: 1, ease: 'power2.inOut' });
    }); });
    $$('[data-seg]').forEach(function (s) { var bs = $$('button', s), key = s.getAttribute('data-seg'); bs.forEach(function (b, i) { b.addEventListener('click', function () { s.setAttribute('data-at', i); room.setAttribute('data-' + key, b.getAttribute('data-v')); bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); }); }); });
  })();

  /* ---------------------------------------------------------------- posters are pasted from the top down; prices flip */
  scene(function () {
    var box = $('[data-posters]'), pk = $$('[data-pk]').map(function (c) { return { el: c, a: $('[data-pa]', c), b: $('[data-pb]', c), r: $('[data-pr]', c), y: 0, h: 0 }; }), one = false;
    function lay() { one = phone.matches; pk.forEach(function (c) { c.y = c.el.offsetTop - (c.el.offsetParent === box ? 0 : box.offsetTop); c.h = c.el.offsetHeight; }); }
    function draw(s) {
      var vh = VH, top = vh - (s.scroll() - s.start);
      pk.forEach(function (c, i) { var o = ease((vh * 1.02 - top - c.y) / (vh * (one ? .3 : .3)) - (one ? 0 : (i % 5) * .07)); put(c.r, 'visibility', o > .001 && o < .999 ? 'visible' : 'hidden'); tx(c.r, 0, o * c.h); put(c.a, 'transform', o >= 1 ? 'none' : 'translate3d(0,' + ((o - 1) * 100).toFixed(2) + '%,0)'); put(c.b, 'transform', o >= 1 ? 'none' : 'translate3d(0,' + ((1 - o) * 100).toFixed(2) + '%,0)'); });
    }
    lay(); if (!calm) ScrollTrigger.create({ trigger: box, start: 'top bottom', end: 'bottom top', onRefresh: function (s) { lay(); draw(s); }, onUpdate: draw });
    var seg = $('[data-period]'), bs = $$('button', seg);
    bs.forEach(function (b, i) { b.addEventListener('click', function () {
      var v = b.getAttribute('data-v'); seg.setAttribute('data-at', i); bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      $$('[data-pk]').forEach(function (c, k) { $$('.pk__p', c).forEach(function (p) {
        var on = p.getAttribute('data-p') === v; p.style.transitionDelay = k * 55 + 'ms';
        if (p.classList.contains('on') && !on) { p.classList.add('up'); setTimeout(function () { if (!p.classList.contains('on')) { p.style.transition = 'none'; p.classList.remove('up'); void p.offsetWidth; p.style.transition = ''; } }, 640 + k * 55); }
        if (on) p.classList.remove('up'); p.classList.toggle('on', on); if (on) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true');
      }); });
      $$('[data-href]').forEach(function (a) { a.href = a.getAttribute('data-href') + '&period=' + v; });
    }); });
  });

  /* ---------------------------------------------------------------- developer tabs */
  (function () {
    var t = $$('[data-tabs] [role=tab]');
    function pick(b, f) { t.forEach(function (o) { var on = o === b, p = d.getElementById(o.getAttribute('aria-controls')); o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; p.hidden = !on; if (on && !calm) gsap.fromTo(p, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: .45, ease: 'power2.out', clearProps: 'transform' }); }); if (f) b.focus(); }
    t.forEach(function (b, i) { b.addEventListener('click', function () { pick(b); }); b.addEventListener('keydown', function (e) { var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); pick(t[(i + k + t.length) % t.length], true); } }); });
  })();

  /* ---------------------------------------------------------------- dusk falls behind the last two chapters */
  scene(function () {
    var box = $('[data-dusk]'), c = $$('.dusk__s b', box), q = $('.asks', box); if (calm) { q.style.background = 'var(--ox)'; return; }
    ScrollTrigger.create({ trigger: q, start: 'top 95%', end: 'top 35%', onUpdate: function (s) { put(c[0], 'opacity', s.progress.toFixed(3)); }, onRefresh: function (s) { put(c[0], 'opacity', s.progress.toFixed(3)); } });
    ScrollTrigger.create({ trigger: box, start: 'bottom 135%', end: 'bottom 88%', onUpdate: function (s) { put(c[1], 'opacity', s.progress.toFixed(3)); }, onRefresh: function (s) { put(c[1], 'opacity', s.progress.toFixed(3)); } });
  });

  /* ---------------------------------------------------------------- the street at night: write a name and the shop opens */
  scene(function () {
    var sc = $('[data-scene=night]'), st = $('[data-nstreet]'), tt = $$('.tt', sc), box = $('[data-yours]'), nm = $('[data-yname]'), inp = $('#nm'), gl = [], full = 0, T = parseFloat(sc.style.getPropertyValue('--len')) - .15, drop = 0, night = null;
    var orb = $('[data-orb]'), glow = $('[data-glow]'), dawn = $('[data-dawn]'), morn = $('[data-morn]'), stars = $('[data-stars]'), light = [$('[data-daystreet]')].concat($$('[data-mine] i + i'));
    function lay() {
      var t = tt.filter(function (x) { return getComputedStyle(x).display !== 'none'; })[0]; full = t.offsetHeight; gl = []; var box = t.getBoundingClientRect(), rows = $$('.tl', t);
      rows.forEach(function (r, j) { $$('i:not(.sp)', r).forEach(function (l) { var b = l.getBoundingClientRect(); gl.push({ el: l, y: full - r.offsetTop + 14, t: (rows.length > 1 ? 1.257 - .035 * j : 1.283) - .065 * (b.left + b.width / 2 - box.left) / box.width }); }); }); fit();      // t = when the dawn reaches this letter: first the ones beside the sun
      drop = $('[data-nset]').offsetTop + st.offsetTop + st.offsetHeight * .14 - orb.offsetTop + 12;                    // the way from behind the roofs to its place
    }
    function fit() { nm.style.transform = 'none'; var w = nm.offsetWidth, m = box.clientWidth * .9; if (w > m) nm.style.transform = 'scale(' + (m / w).toFixed(3) + ')'; }
    function name() { var v = inp.value.trim(); nm.textContent = v || 'Name your store'; box.parentNode.parentNode.classList.toggle('is-lit', !!v); fit(); }
    function draw(p) {
      var s = p * T, n = gl.length, i, r = ease((s - 1.2) / 1.32), a = ease((s - 1) / .44), m = ease((s - 1.58) / .8), l = ease((s - 1.3) / 1).toFixed(3), dark = s < 1.23;
      tx(st, (1 - ease(s / 1.5)) * root.clientWidth * .16);
      for (i = 0; i < n; i++) { var u = out(clamp((s - .08 - i / n * .5) / .5, 0, 1)); put(gl[i].el, 'transform', u >= 1 ? 'none' : 'translate3d(0,' + ((1 - u) * gl[i].y).toFixed(1) + 'px,0)'); u = s < gl[i].t; if (u !== gl[i].n) { gl[i].n = u; gl[i].el.classList.toggle('nt', u); } }
      put(stars, 'opacity', (1 - a).toFixed(3)); put(dawn, 'opacity', a.toFixed(3)); put(morn, 'opacity', m.toFixed(3)); light.forEach(function (e) { put(e, 'opacity', l); });
      put(orb, 'transform', 'translate3d(0,' + ((1 - r) * drop).toFixed(1) + 'px,0) scale(' + mix(.8, 1, r).toFixed(3) + ')'); put(orb, 'visibility', r > 0 ? 'inherit' : 'hidden');
      tx(glow, 0, (1 - r) * drop); put(glow, 'opacity', a.toFixed(3));
      if (dark !== night) { night = dark; sc.classList.toggle('is-night', dark); }
    }
    inp.addEventListener('input', name); name(); lay();
    if (calm) { draw(1); return; }
    ScrollTrigger.create({ trigger: sc, start: 'top 85%', end: 'bottom bottom', onRefresh: function (s) { lay(); draw(s.progress); }, onUpdate: function (s) { draw(s.progress); } });
  });

  /* ---------------------------------------------------------------- the page lifts off the footer: it waits still underneath and is uncovered from the bottom up */
  var foot = $('[data-foot2]'), page = $('main');
  scene(function () {
    if (calm) return;
    function lay() { foot.style.bottom = Math.min(0, VH - bar.offsetHeight - foot.offsetHeight) + 'px'; }
    function see(s) { foot.classList.toggle('is-on', s.progress > 0 || s.isActive); }
    lay(); ScrollTrigger.create({ trigger: page, start: 'bottom 101%', end: 'max', onRefresh: function (s) { lay(); see(s); }, onUpdate: see, onToggle: see });
  });

  /* ---------------------------------------------------------------- headings rise line by line */
  function rise(h, box, start, end, gap) {
    var l = $$('.ln__i', h), T = 1 + gap * (l.length - 1); function draw(s) { l.forEach(function (e, i) { var u = clamp(s.progress * T - gap * i, 0, 1); put(e, 'transform', u >= 1 ? 'none' : 'translate3d(0,' + ((1 - u) * 102).toFixed(2) + '%,0)'); }); }
    ScrollTrigger.create({ trigger: box, start: start, end: end, onRefresh: draw, onUpdate: draw });
  }
  if (!calm) scene(function () { $$('.sec [data-rise]').forEach(function (h) { rise(h, h, 'top 96%', 'top 62%', .35); }); });

  /* ---------------------------------------------------------------- every photo is ready before you get to it */
  var moved = 0; W.addEventListener('scroll', function () { moved = performance.now(); }, { passive: true });
  function warm() {
    W.__posters = ['cod', 'keep', 'couriers', 'whatsapp'].map(function (n) { var i = new Image(); i.src = 'assets/img/m2-b-' + n + '-' + (upright.matches ? 'p' : 'd') + '.webp'; if (i.decode) i.decode().catch(function () {}); return i; });
    var q = $$('img[loading=lazy]'), n = q.indexOf($('.street--n .street__ph')), r = q.indexOf($('.set--night img')); if (r > -1 && n > r) q.splice(r + 1, 0, q.splice(n, 1)[0]);      // the last scene right after the rooms: a quick hand is there in seconds
    (function next() { if (performance.now() - moved < 220) { setTimeout(next, 240); return; } var i = q.shift(); if (!i) return; i.loading = 'eager'; (i.decode ? i.decode().catch(function () {}) : Promise.resolve()).then(function () { (W.requestIdleCallback || setTimeout)(next, { timeout: 200 }); }); })();
  }
  W.addEventListener('load', function () { setTimeout(warm, still || calm || jump ? 0 : 2600); });

  /* ---------------------------------------------------------------- chapters far away are not drawn; each one is switched on a full screen before you reach it */
  var cull = calm || !CSS.supports('content-visibility', 'auto') ? null : (function () {
    var z = $$('main > *').concat([foot]).map(function (e) { return { el: e, a: 0, b: 0, far: null }; }), end = z[z.length - 1];
    function all() { z.forEach(function (o) { if (o.far !== false) { o.far = false; o.el.style.contentVisibility = 'visible'; } }); }
    function lay() { all(); var y = W.scrollY; z.forEach(function (o) { var r = o.el.getBoundingClientRect(), c = getComputedStyle(o.el); o.a = r.top + y; o.b = r.bottom + y; o.h = r.height - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom); }); end.a = page.getBoundingClientRect().bottom + y; end.b = 1e9; z.forEach(function (o) { o.el.style.containIntrinsicHeight = o.h.toFixed(2) + 'px'; }); run(y); }
    function run(y) { z.forEach(function (o) { var far = o.a > y + VH * 2 || o.b < y - VH; if (far !== o.far) { o.far = far; o.el.style.contentVisibility = far ? 'auto' : 'visible'; } }); }
    return { all: all, lay: lay, run: run };
  })();

  /* everything after the hero is measured and tied to the scroll */
  var slow = null;
  function finish() {
    if (ready) return; ready = W.__ready = true; clearTimeout(slow); later.splice(0).forEach(function (f) { f(); });
    if (cull) { ScrollTrigger.addEventListener('refreshInit', cull.all); ScrollTrigger.addEventListener('refresh', cull.lay); ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { cull.run(s.scroll()); } }); }
    ScrollTrigger.refresh();
  }
  /* one chapter at a time while the opening plays: the browser moves the opening by itself, so this never shows and everything is ready at the landing */
  function prepare() { if (ready || slow) return; (function next() { if (ready) return; var f = later.shift(); if (f) { f(); slow = setTimeout(function () { requestAnimationFrame(next); }, 24); } else finish(); })(); }
  if (still || calm || jump) finish();
  else ['wheel', 'touchstart', 'keydown', 'pointerdown', 'scroll'].forEach(function (n) { W.addEventListener(n, finish, { passive: true, once: true, capture: true }); });

  /* ---------------------------------------------------------------- keep it measured */
  var lw = root.clientWidth, lh = W.innerHeight;
  W.addEventListener('resize', function () { var nw = root.clientWidth, nh = W.innerHeight; if (nw === lw && (Math.abs(nh - lh) < 140 && !fine)) return; lw = nw; lh = nh; measure(); });
  if (d.fonts) d.fonts.ready.then(function () { if (started || ready) measure(); if (ready) ScrollTrigger.refresh(); });
  W.addEventListener('load', function () { if (ready) ScrollTrigger.refresh(); if (jump) { var y = jump.getBoundingClientRect().top + W.scrollY; if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); } else W.scrollTo(0, y); } });
})();
