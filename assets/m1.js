/* Mockup 1 - Blaze */
(function () {
  'use strict';
  var d = document, root = d.documentElement, body = d.body, W = window;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  /* write a style only when it really changes */
  function put(el, k, v) { var c = el.__s || (el.__s = {}); if (c[k] !== v) { c[k] = v; el.style[k] = v; } }
  performance.mark('js'); W.__on = true; root.classList.remove('wait'); root.classList.add('js', 'on');
  var lead = $('[data-first]'); function drop() { root.classList.remove('early'); if (film && !film.poster) film.poster = film.getAttribute('data-poster'); if (lead) { lead.remove(); lead = null; } }
  var calm = W.matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('calm');
  var phone = W.matchMedia('(max-width: 699.98px)');
  var fine = W.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var still = /[?&]still\b/.test(location.search);           // checks: skip the opening
  if (calm) root.classList.add('calm');

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: 'visibilitychange,resize' });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var jump = location.hash.length > 1 ? d.getElementById(location.hash.slice(1)) : null;
  if (!jump) W.scrollTo(0, 0);

  /* ---------------------------------------------------------------- smooth wheel */
  var lenis = null;
  if (!calm && fine && W.Lenis) {
    lenis = new Lenis({ lerp: .1, wheelMultiplier: 1, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(200, 33);
  }

  /* ---------------------------------------------------------------- the light */
  var LIGHT = { x: .5, y: .5, heat: 0, rev: 1, streak: 0, sx: .5, cx: .5, cy: .5, cam: 1, reach: .82, embers: 0 };
  var glow = (function () {
    var cv = $('[data-blaze]'), gl = null, prog, dots, tex = {}, buf, seeds, U = {}, V = {}, w = 0, h = 0, N = 0, kind = '', ok = false, was = false;
    try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false }); } catch (e) { gl = null; }
    var QUAD = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    var RAYS = [
      'precision highp float;varying vec2 v;uniform sampler2D m;uniform vec2 L;uniform vec3 cam;uniform float heat,asp,t,reach,rev,streak,sx;',
      'float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',
      'vec2 w(vec2 p){return (p-cam.xy)/cam.z+cam.xy;}',
      'void main(){',
      ' float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(fract(t)*8.)*5.588,vec2(.06711056,.00583715))));vec2 d=(L-v)*reach/42.;vec2 p=v+d*j;float s=0.,k=1.,n=0.;',
      ' for(int i=0;i<42;i++){s+=mix(1.,texture2D(m,w(p)).r,rev)*k;n+=k;k*=.962;p+=d;}',
      ' s/=n;float b=mix(1.,texture2D(m,w(v)).g,rev);',
      ' vec3 hot=vec3(1.,.945,.84),cop=vec3(1.,.56,.24);',
      ' float a=s*heat;vec3 c=mix(cop,hot,smoothstep(.02,.95,a))*a*(.55+.75*s);',
      ' c+=mix(cop,hot,.35)*b*b*heat*.42;vec2 e=(v-L)*vec2(1.,1./asp);c=mix(c*.2+hot*heat*2.6*exp(-dot(e,e)*7.),c,rev);',
      ' float y=abs(v.y-L.y)/asp,x=abs(v.x-sx);',
      ' c+=streak*(vec3(1.,.93,.82)*exp(-y*300.)*exp(-x*2.6)*1.5+vec3(1.,.66,.36)*exp(-y*46.)*exp(-x*3.6)*.55+vec3(1.,.9,.76)*exp(-(x*x+y*y)*90.)*.9);',
      ' gl_FragColor=vec4(c+(j-.5)/200.,0.);}'].join('\n');
    var EVS = [
      'attribute vec4 a;uniform vec2 L;uniform float t,asp,amt,px,burst;varying float o;varying float q;',
      'void main(){float l=fract(t*(.035+.075*a.y)+a.x);float an=a.z*6.2831+sin(t*.4+a.w*9.)*.35;',
      ' float r=mix(.10+.95*l,.05+1.25*l,burst);vec2 c=L+vec2(cos(an)*r*.72,(sin(an)*r*.6-l*.22*(1.-burst))*asp);',
      ' o=sin(3.1416*l)*amt*(.35+.65*a.w);q=a.w;gl_Position=vec4(c.x*2.-1.,1.-c.y*2.,0.,1.);gl_PointSize=px*mix(2.2,11.,a.w*a.w*a.w)*(1.+burst*.6);}'].join('\n');
    var EFS = 'precision mediump float;varying float o;varying float q;void main(){float r=length(gl_PointCoord-.5)*2.;float s=smoothstep(1.,q>.8?.55:.0,r);vec3 c=mix(vec3(1.,.55,.22),vec3(1.,.9,.72),s);gl_FragColor=vec4(c*s*o*(q>.8?.34:1.),0.);}';
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
    function link(a, b) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, a)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, b)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; }
    function uni(p, names) { var o = {}; names.split(' ').forEach(function (n) { o[n] = gl.getUniformLocation(p, n); }); return o; }
    function setup() {
      prog = link(QUAD, RAYS); dots = link(EVS, EFS);
      U = uni(prog, 'L cam heat asp t reach rev streak sx'); V = uni(dots, 'L t asp amt px burst');
      buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      N = phone.matches ? 34 : 70; var s = new Float32Array(N * 4), r = 7; function rnd() { r = (r * 16807) % 2147483647; return r / 2147483647; }
      for (var i = 0; i < s.length; i++) s[i] = rnd();
      seeds = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, seeds); gl.bufferData(gl.ARRAY_BUFFER, s, gl.STATIC_DRAW);
      ['title', 'lamps'].forEach(function (n) { tex[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex[n]);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); });
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); ok = true; kind = '';
    }
    if (gl) { try { setup(); } catch (e) { gl = null; ok = false; if (W.console) console.warn('light off:', e.message); } }
    if (!gl) root.classList.add('no-gl');
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); ok = false; });
    cv.addEventListener('webglcontextrestored', function () { try { setup(); size(); } catch (e) { ok = false; } });

    function size() {
      var k = phone.matches ? .6 : .5; w = Math.round(cv.clientWidth * k); h = Math.round(cv.clientHeight * k);
      if (!w || !h) return; cv.width = w; cv.height = h; if (ok) { gl.viewport(0, 0, w, h); make('title'); make('lamps'); } kind = '';
    }
    /* the light source is drawn as a picture: the letters of the title, or the two lamps of the shop */
    function source(name) { if (kind !== name && w && ok) { kind = name; gl.bindTexture(gl.TEXTURE_2D, tex[name]); } }
    function make(name) {
      var c = d.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = w; c.height = h; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff';
      var vw = cv.clientWidth, vh = cv.clientHeight;
      if (name === 'title') {
        var t = title(), b = box(); g.save(); g.scale(w / vw, h / vh); g.translate(b.x, b.y); g.scale(b.w / t[0], b.h / t[1]); g.fill(new Path2D(t[2])); g.restore();
      } else {
        lamps().forEach(function (p) { g.beginPath(); g.ellipse(p.x / vw * w, p.y / vh * h, p.r / vw * w, p.r * .42 / vh * h, 0, 0, 7); g.fill(); });
      }
      /* red = sharp, green = the same, blurred by shrinking it */
      var s = d.createElement('canvas'), q = s.getContext('2d'), f = name === 'title' ? 26 : 12; s.width = Math.max(2, Math.round(w / f)); s.height = Math.max(2, Math.round(h / f)); q.drawImage(c, 0, 0, s.width, s.height);
      var m = d.createElement('canvas'), o = m.getContext('2d'); m.width = Math.round(w / 6); m.height = Math.round(h / 6); o.imageSmoothingQuality = 'high'; o.drawImage(s, 0, 0, m.width, m.height);
      g.globalCompositeOperation = 'multiply'; g.fillStyle = '#f00'; g.fillRect(0, 0, w, h);
      o.globalCompositeOperation = 'multiply'; o.fillStyle = '#0f0'; o.fillRect(0, 0, m.width, m.height);
      g.globalCompositeOperation = 'lighter'; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, w, h);
      gl.bindTexture(gl.TEXTURE_2D, tex[name]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c);
    }
    function draw(t) {
      if (!ok || !w) return;
      var on = LIGHT.heat > .004 || LIGHT.streak > .004 || LIGHT.embers > .004;
      if (!on) { if (was) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); was = false; } return; }
      was = true; var asp = w / h;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); var pl = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(pl); gl.vertexAttribPointer(pl, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(U.L, LIGHT.x, LIGHT.y); gl.uniform3f(U.cam, LIGHT.cx, LIGHT.cy, LIGHT.cam); gl.uniform1f(U.heat, LIGHT.heat); gl.uniform1f(U.asp, asp); gl.uniform1f(U.t, t % 10);
      gl.uniform1f(U.reach, LIGHT.reach); gl.uniform1f(U.rev, LIGHT.rev); gl.uniform1f(U.streak, LIGHT.streak); gl.uniform1f(U.sx, LIGHT.sx);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (LIGHT.embers > .004) {
        gl.useProgram(dots); gl.bindBuffer(gl.ARRAY_BUFFER, seeds); var al = gl.getAttribLocation(dots, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 4, gl.FLOAT, false, 0, 0);
        gl.uniform2f(V.L, LIGHT.x, LIGHT.y); gl.uniform1f(V.t, t * (1 + LIGHT.burst * 5)); gl.uniform1f(V.asp, asp); gl.uniform1f(V.amt, LIGHT.embers); gl.uniform1f(V.px, h / 420); gl.uniform1f(V.burst, LIGHT.burst);
        gl.drawArrays(gl.POINTS, 0, N);
      }
    }
    return { size: size, source: source, draw: draw, ok: function () { return ok; } };
  })();
  LIGHT.burst = 0; performance.mark('light ready');

  /* ---------------------------------------------------------------- opening scene */
  var open = $('[data-scene=open]'), hero = $('[data-hero]'), cam = $('[data-cam]'), all = $('[data-all]'), cut = $('[data-cut]'), flash = $('[data-flash]'),
      foot = $('[data-foot]'), shop = $('[data-shop]'), shopCam = $('[data-shopcam]'), dim = $('[data-dim]'), cloth = $('[data-cloth]'), screen = $('[data-screen]'), film = $('[data-film]'), ui = $('[data-filmui]'),
      bar = $('[data-bar]'), logos = $$('.shop__logos li'), wallH = $('.shop__h'), wall = $('[data-wall]');
  var IN = { cam: 1, heat: 0, rev: 1, streak: 0, sx: .5, embers: 0, burst: 0 };       // moved by time (the refresh)
  var SC = { p: 0 };                                                                          // moved by the scroll
  var M = { x: .5, y: .5, tx: .5, ty: .5 };
  var G = {}, heroOn = true;

  function title() { var t = W.TITLE; return phone.matches ? (W.matchMedia('(min-height: 730px)').matches ? t.q : t.p) : W.matchMedia('(max-height: 699.98px)').matches ? t.s : t.d; }
  function box() { return { x: cut.offsetLeft, y: cut.offsetTop, w: cut.offsetWidth * 2 / 3, h: cut.offsetHeight * 2 / 3 }; }
  function lamps() {
    var w = shopCam.offsetWidth, h = shopCam.offsetHeight, x = shopCam.offsetLeft, y = shopCam.offsetTop;
    return [[.4005, .183], [.5955, .183]].map(function (p) { return { x: x + p[0] * w, y: y + p[1] * h, r: w * .017 }; });
  }
  function measure() {
    var vw = root.clientWidth, vh = hero.clientHeight, b = box();
    G = { vw: vw, vh: vh, b: b };
    /* the camera dives into the solid part of a letter */
    var f = phone.matches ? [.3, .5] : [.638, .47];
    G.fx = b.x + b.w * f[0]; G.fy = b.y + b.h * f[1]; G.mx = b.x + b.w * .5; G.my = b.y + b.h * .5;
    var cx = shopCam.offsetLeft + screen.offsetLeft, cy = shopCam.offsetTop + screen.offsetTop, sw = screen.offsetWidth, sh = screen.offsetHeight;
    G.sx = screen.offsetLeft; G.sy = screen.offsetTop + sh * .485; // left:50% + translate(-50%): offsetLeft is the middle
    G.scx = cx; G.scy = cy + sh * .485;
    G.z = phone.matches ? vw / sw : Math.max(vw / sw, vh / (sh * .955));
    shopCam.style.transformOrigin = G.sx + 'px ' + G.sy + 'px';
    glow.size(); paint(true);
  }
  function origin(x, y) { put(cam, 'transformOrigin', x.toFixed(1) + 'px ' + y.toFixed(1) + 'px'); LIGHT.cx = x / G.vw; LIGHT.cy = y / G.vh; }

  /* one place where time, scroll and pointer meet */
  function paint(force) {
    if (!G.vw) return;
    if (landing) { var at = intro.time(); fire.time(at); IN.cam = pull(at); }
    var p = SC.p, dive = clamp(p / .2, 0, 1), dz = dive * dive, inHero = p < .2;
    if (inHero !== heroOn || force) { heroOn = inHero; hero.classList.toggle('is-off', !inHero); }
    if (inHero) {
      if (dive > 0 || IN.cam === 1) origin(G.fx, G.fy); else origin(G.mx, G.my);
      var z = IN.cam * (1 + dz * 4.2); put(cam, 'transform', 'scale(' + (1 + dz * 4.2).toFixed(4) + ')');
      put(foot, 'opacity', (1 - ease(p / .055)).toFixed(3)); put(foot, 'transform', 'translate3d(0,' + (ease(p / .07) * 34).toFixed(1) + 'px,0)'); put(foot, 'visibility', p > .055 ? 'hidden' : 'inherit');
      LIGHT.cam = z; LIGHT.rev = IN.rev; LIGHT.reach = .82;
      LIGHT.x = clamp(mix(G.mx / G.vw + (M.x - .5) * .5, G.fx / G.vw, ease(dive * 1.6)), 0, 1); LIGHT.y = clamp(mix(G.my / G.vh + (M.y - .5) * .4, G.fy / G.vh, ease(dive * 1.6)), 0, 1);
      LIGHT.heat = IN.heat + dz * 2.1; LIGHT.streak = IN.streak; LIGHT.sx = IN.sx; LIGHT.embers = Math.max(IN.embers, dive * .8 * (1 - dz)); LIGHT.burst = Math.max(IN.burst, dive * .5);
      if (glow.ok()) glow.source('title');
    } else {
      /* the shop: eyes get used to the light, lamps glow, then the screen comes down and fills the view */
      var s = clamp((p - .2) / .16, 0, 1), dk = ease((p - .5) / .1), zoom = ease((p - .62) / .2), k = (1.16 - .16 * (1 - Math.pow(1 - s, 3))) * mix(1, G.z, zoom);
      put(shopCam, 'transform', 'translate3d(' + ((G.vw / 2 - G.scx) * zoom).toFixed(2) + 'px,' + ((G.vh / 2 - G.scy) * zoom).toFixed(2) + 'px,0) scale(' + k.toFixed(4) + ')');
      put(dim, 'opacity', (dk * .86).toFixed(3)); put(cloth, 'transform', 'translate3d(0,' + (-101 * (1 - ease((p - .51) / .1))).toFixed(2) + '%,0)');
      LIGHT.cam = k; LIGHT.cx = G.scx / G.vw; LIGHT.cy = G.scy / G.vh; LIGHT.rev = 1; LIGHT.reach = .62; LIGHT.x = .5; LIGHT.y = -.12; LIGHT.streak = 0; LIGHT.embers = 0; LIGHT.burst = 0;
      LIGHT.heat = (1.1 + 1.5 * (1 - s)) * (1 - dk);
      if (glow.ok()) glow.source('lamps');
      var u = ease((p - .8) / .04); put(ui, 'opacity', u.toFixed(3)); put(ui, 'visibility', u > .02 ? 'visible' : 'hidden');
      put(wallH, 'opacity', ease((p - .215) / .05).toFixed(3)); put(wall, 'opacity', (1 - ease((p - .5) / .07)).toFixed(3));
      for (var i = 0; i < logos.length; i++) { var q = ease((p - .235 - i * .007) / .045); put(logos[i], 'opacity', q.toFixed(3)); put(logos[i], 'transform', 'translate3d(0,' + ((1 - q) * 18).toFixed(1) + 'px,0)'); }
    }
    var fl = p < .2 ? ease((dive - .62) / .38) : 1 - ease((p - .2) / .1);
    put(flash, 'opacity', (p > 0 ? fl : 0).toFixed(3));
  }

  /* film: plays only when it is on screen */
  var paused = false;
  function filmState() { var on = SC.p > .52 && SC.p <= 1 && inView; if (on && !paused) { if (film.paused) { var q = film.play(); if (q) q.catch(function () {}); } } else if (!film.paused) film.pause(); }
  var inView = true;
  $('[data-play]').addEventListener('click', function () { paused = !paused; ui.classList.toggle('is-paused', paused); this.setAttribute('aria-label', paused ? 'Play video' : 'Pause video'); filmState(); });
  $('[data-vol]').addEventListener('click', function () { film.muted = !film.muted; ui.classList.toggle('is-loud', !film.muted); this.setAttribute('aria-label', film.muted ? 'Turn sound on' : 'Turn sound off'); });

  measure();

  if (!calm) {
    ScrollTrigger.create({
      trigger: open, start: 'top top', end: 'bottom bottom',
      onUpdate: function (s) { SC.p = s.progress; paint(); filmState(); },
      onRefresh: function (s) { SC.p = s.progress; paint(true); }
    });
    ScrollTrigger.create({ trigger: open, start: 'top bottom', end: 'bottom top', onToggle: function (s) { inView = s.isActive; if (!inView) { LIGHT.heat = LIGHT.streak = LIGHT.embers = 0; } filmState(); } });
    gsap.fromTo('[data-dusk]', { opacity: 0 }, { opacity: .9, ease: 'none', scrollTrigger: { trigger: open, start: 'bottom bottom', end: 'bottom top', scrub: true } });
  } else { shop.style.visibility = 'visible'; IN.heat = .2; }

  if (fine && !calm) W.addEventListener('pointermove', function (e) { M.tx = e.clientX / G.vw; M.ty = e.clientY / G.vh; }, { passive: true });

  var clock0 = performance.now();
  function tick() {
    if (inView && !d.hidden) {
      if (heroOn && !calm) {
        var a = Math.abs(M.tx - M.x) + Math.abs(M.ty - M.y); M.x += (M.tx - M.x) * .05; M.y += (M.ty - M.y) * .05;
        if (a > .0005 || landing || SC.p === 0) paint();
      }
      glow.draw((performance.now() - clock0) / 1000);
    }
  }

  /* ---------------------------------------------------------------- the refresh: out of the light, into place */
  /* everything that moves on the page runs on the browser's own animation engine; we only draw the light, following the same clock */
  var A = [], clock = null, landing = false, fire = gsap.timeline({ paused: true }), LAND = 2.75, OUT2 = 'cubic-bezier(.3333,1,.6667,1)', IN2 = 'cubic-bezier(.3333,0,.6667,0)', OUT3 = 'cubic-bezier(.165,.84,.44,1)';
  var intro = {
    isActive: function () { return !!clock && clock.playState === 'running'; },
    time: function (t) { if (t === undefined) return clock ? Math.max(0, clock.currentTime / 1000) : 0; A.forEach(function (a) { a.currentTime = t * 1000; }); },
    play: function () { var n = d.timeline.currentTime; A.forEach(function (a) { a.startTime = n; }); },
    pause: function () { A.forEach(function (a) { a.pause(); }); },
    fast: function () { A.forEach(function (a) { a.updatePlaybackRate(2.6); }); }
  };
  function an(el, frames, at, dur, e, fill) { var a = el.animate(frames, { delay: at * 1000, duration: dur * 1000, easing: e || 'linear', fill: fill || 'backwards' }); a.pause(); A.push(a); }
  function beat(t, f) { var a = new Animation(new KeyframeEffect(null, null, { duration: t * 1000 }), d.timeline); a.onfinish = f; A.push(a); return a; }
  function pull(t) { t = clamp(t / LAND, 0, 1); return 1 + 2.6 * (1 - (t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2)); }
  var landed = { cam: 1, heat: .34, rev: 1, streak: 0, embers: .5, burst: 0 };
  var heroIn = [$('.hero__lede'), $('.hero__act')];
  function idle(f) { if (W.requestIdleCallback) W.requestIdleCallback(f, { timeout: 400 }); else setTimeout(f, 60); }
  /* the light the page waited behind comes all the way, then the opening takes over */
  function burst(f) {
    var done = false; function end() { if (done) return; done = true; f(); drop(); }
    if (!lead) { end(); return; }
    try { lead.firstElementChild.animate([{ transform: 'scale(9)', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.55,0,.9,.6)', fill: 'forwards' }).onfinish = end; setTimeout(end, 480); } catch (e) { end(); }
  }
  function settle() {
    drop(); landing = false; Object.assign(IN, landed); A.splice(0).forEach(function (a) { a.onfinish = null; a.cancel(); }); all.style.display = 'none'; cut.classList.remove('hold');
    if (lenis) lenis.start(); gsap.ticker.lagSmoothing(0); root.classList.add('is-in'); paint();
    idle(function () { all.textContent = ''; cut.style.willChange = 'auto'; requestAnimationFrame(function () { cut.style.willChange = ''; }); if (stale) { stale = false; ScrollTrigger.refresh(); } });
  }
  var stale = false;
  if (calm || jump || still || !cam.animate || !(W.CSS && CSS.supports('scale', '2')) || !W.KeyframeEffect) settle();
  else {
    landing = true; Object.assign(IN, { cam: 3.6, heat: .9, rev: 0, streak: 0, sx: -.15, embers: 0, burst: 1 });
    if (lenis) lenis.stop();
    all.innerHTML = cut.innerHTML; $$('.lane', all).slice(0, 3).forEach(function (l, i) { var c = l.cloneNode(true); c.className += ' lane--more'; c.style.setProperty('--i', 7 + i); if ((7 + i) % 2) c.firstElementChild.classList.add('run--b'); else c.firstElementChild.classList.remove('run--b'); all.appendChild(c); });
    /* the rows come in as two groups, one from each side: two moving layers instead of ten */
    var two = [0, 1].map(function () { var g = d.createElement('div'); g.className = 'half'; return g; });
    $$('.lane', all).forEach(function (l) { two[l.style.getPropertyValue('--i') % 2].appendChild(l); }); two.forEach(function (g) { all.appendChild(g); }); cut.classList.add('hold');
    var far = all.offsetHeight * .6, Z = [], i;
    for (i = 0; i <= 60; i++) Z.push({ scale: pull(i / 60 * LAND).toFixed(4), offset: i / 60 * LAND / 3.8 }); Z.push({ scale: 1, offset: 1 });
    an(cam, Z, 0, 3.8);
    two.forEach(function (g, i) { an(g, [{ transform: 'translate3d(' + (i ? -far : far) + 'px,0,0)' }, { transform: 'translate3d(0,0,0)' }], 0, 1.5, OUT2); });
    /* two flashes: out of the light, then the moment the pictures become the letters */
    var T = 1.77; an(flash, [{ opacity: 1, offset: 0 }, { opacity: 1, offset: .04 / T, easing: OUT2 }, { opacity: 0, offset: .59 / T }, { opacity: 0, offset: 1.1 / T, easing: IN2 }, { opacity: .92, offset: 1.32 / T }, { opacity: .92, offset: 1.35 / T, easing: OUT2 }, { opacity: 0, offset: 1 }], 0, T);
    an(all, [{ opacity: 1, easing: 'step-end' }, { opacity: 0 }], 0, 1.34, null, 'both'); an(cut, [{ opacity: 0 }, { opacity: 0 }], 0, 1.34);
    an(bar, [{ transform: 'translate3d(0,-100%,0)', opacity: 0 }, { transform: 'translate3d(0,0,0)', opacity: 1 }], 2.38, .8, OUT3);
    heroIn.forEach(function (e, i) { an(e, [{ transform: 'translate3d(0,40px,0)', opacity: 0 }, { transform: 'translate3d(0,0,0)', opacity: 1 }], 2.44 + i * .12, .9, OUT3); });
    beat(1.34, function () { cut.classList.remove('hold'); }); beat(2.6, function () { if (lenis) lenis.start(); }); clock = beat(3.8, settle);
    fire
      .to(IN, { heat: .42, duration: .5, ease: 'power2.out' }, .04)
      .to(IN, { heat: 2.4, duration: .72, ease: 'power2.in' }, .6)
      .set(IN, { rev: 1 }, 1.34).set(IN, { heat: 2.2 }, 1.34)
      .to(IN, { embers: 1, duration: .3 }, 1.3)
      .to(IN, { heat: 1.05, duration: 1, ease: 'power2.out' }, 1.38)
      .to(IN, { sx: 1.15, duration: 1.25, ease: 'power1.inOut' }, 1.5)
      .to(IN, { streak: 1, duration: .4, ease: 'power2.out' }, 1.5).to(IN, { streak: 0, duration: .6, ease: 'power1.in' }, 2.15)
      .to(IN, { heat: 1.7, duration: .12, ease: 'power2.out' }, 2.46)
      .to(IN, { heat: landed.heat, duration: 1.3, ease: 'power3.out' }, 2.58)
      .to(IN, { embers: landed.embers, duration: 1.6, ease: 'power1.out' }, 2.3).to(IN, { burst: 0, duration: 1.5, ease: 'power2.out' }, 1.9);
    paint(); performance.mark('waiting');
    /* start when the first frame can really be drawn */
    var wait = $$('.tt--cut img').slice(0, 30).map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; });
    var started = false, start = function () { if (started) return; started = true; requestAnimationFrame(function () { requestAnimationFrame(function () { burst(function () { performance.mark('go'); intro.play(); }); }); }); };
    if (d.readyState !== 'complete') wait.push(new Promise(function (r) { W.addEventListener('load', function () { setTimeout(r, 0); }); }));
    Promise.all(wait.concat(d.fonts ? d.fonts.ready : 0)).then(start); setTimeout(start, 1500);
    ['wheel', 'touchmove', 'keydown'].forEach(function (n) { W.addEventListener(n, function () { if (intro.isActive() && intro.time() < 2.6) intro.fast(); }, { passive: true }); });
  }
  gsap.ticker.add(tick);
  W.__intro = intro; W.__lenis = lenis;

  /* ---------------------------------------------------------------- header */
  var day = $('[data-scene=dawn]'), menu = $('[data-menu]'), sheet = $('[data-sheet]');
  function solid() { bar.classList.toggle('is-solid', W.scrollY > 24); }
  W.addEventListener('scroll', solid, { passive: true }); solid();
  menu.addEventListener('click', function () { var o = sheet.hidden; sheet.hidden = !o; menu.setAttribute('aria-expanded', o); bar.classList.toggle('is-open', o); if (o) gsap.fromTo(sheet.querySelectorAll('a'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .04, ease: 'power3.out' }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) { menu.click(); menu.focus(); } });

  /* ---------------------------------------------------------------- headings: the light switches the words on */
  if (!calm) $$('[data-words]').forEach(function (h) {
    gsap.fromTo($$('.w', h), { opacity: .13 }, { opacity: 1, ease: 'none', duration: 1, stagger: .5, scrollTrigger: { trigger: h, start: 'top 90%', end: 'top 56%', scrub: true } });
  });

  /* ---------------------------------------------------------------- nine screens and one beam */
  (function () {
    var box = $('[data-nine]'), beam = $('[data-beam]'), cells = $$('[data-cell]'), rows = [], st = [];
    function lay() {
      rows = []; cells.forEach(function (c) { var y = c.offsetTop, r = rows[rows.length - 1]; if (!r || Math.abs(r.y - y) > 8) rows.push(r = { y: y, h: c.offsetHeight, c: [] }); r.c.push(c); });
    }
    function draw(s) {
      var vh = W.innerHeight, top = vh - (s.scroll() - s.start), w = box.offsetWidth, bx = 0, by = 0, on = 0;
      rows.forEach(function (r, i) {
        var a = top + r.y, p = clamp((vh * .94 - a) / (vh * .42), 0, 1), back = i % 2, n = r.c.length;
        r.c.forEach(function (c, k) {
          var o = back ? n - 1 - k : k, q = ease((p - o / (n + .6)) / (1 / (n + .6) * 1.5));
          put(c.firstElementChild.children[0], 'opacity', (.1 + .9 * q).toFixed(3)); put(c.firstElementChild.children[1], 'opacity', (.38 + .62 * q).toFixed(3));
        });
        if (p > 0) { bx = n > 1 ? (back ? 1 - p : p) * w : w / 2; by = r.y + r.h * .4; if (p < 1 && rows[i - 1]) by = mix(rows[i - 1].y + rows[i - 1].h * .4, by, ease(p * 3)); on = i; }
        if (i === rows.length - 1 && p >= 1) { bx = n > 1 ? (back ? 0 : 1) * w : w / 2; }
      });
      put(beam, 'transform', 'translate3d(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px,0)');
    }
    if (calm) { cells.forEach(function (c) { $$('.cell__scr,.cell__tx', c).forEach(function (x) { x.style.opacity = 1; }); }); beam.style.display = 'none'; return; }
    ScrollTrigger.create({ trigger: box, start: 'top bottom', end: 'bottom top', onRefresh: function (s) { lay(); draw(s); }, onUpdate: draw });
  })();

  /* ---------------------------------------------------------------- order #1042 as a trail of light */
  (function () {
    var sc = $('[data-scene=ride]'), c = $('[data-ridecam]'), top = $('[data-ridetop]'), wipe = $('[data-wipe]'), inn = $('[data-wipein]'), head = $('[data-head]'), stops = $$('[data-stop]'), words = $$('.w', sc), T = W.TRAIL, AT = [.09, .245, .4, .57, .74, .905], AP = [.075, .175, .28, .385, .49, .595], at = AT, w = 0, h = 0, vw = 0, pan = 0, gut = 0;
    function y(x) { x = clamp(x, 0, 1) * (T.length - 1); var i = Math.min(T.length - 2, Math.floor(x)); return mix(T[i], T[i + 1], x - i); }
    function lay() {
      vw = root.clientWidth; at = phone.matches ? AP : AT; w = c.offsetWidth; h = c.offsetHeight; pan = w - vw; gut = parseFloat(getComputedStyle($('.wrap', sc)).marginLeft) || (vw - $('.wrap', sc).offsetWidth) / 2;
      stops.forEach(function (s, k) { s.style.setProperty('--x', (at[k] * w).toFixed(1) + 'px'); s.style.setProperty('--y', (y(at[k]) * h).toFixed(1) + 'px'); });
    }
    function draw(p) {
      var q = clamp((p - .02) / .88, 0, 1), rx = mix(.015, phone.matches ? .8 : 1.02, q), x = -pan * ease(p * .98 + .01) * 1, i;
      if (phone.matches) x = -clamp(rx * w - vw * .52, 0, .61 * w - vw * .52);
      var tx = 'translate3d(' + x.toFixed(1) + 'px,0,0)', ph = phone.matches; put(c, 'transform', tx); if (!ph) put(top, 'transform', tx); var wx = (rx - 1) * w + 62; put(wipe, 'transform', 'translate3d(' + wx.toFixed(1) + 'px,0,0)'); put(inn, 'transform', 'translate3d(' + (-wx).toFixed(1) + 'px,0,0)');
      put(head, 'transform', 'translate3d(' + (rx * w + (ph ? x : 0)).toFixed(1) + 'px,' + (y(rx) * h).toFixed(1) + 'px,0) scale(' + (.86 + .1 * Math.sin(p * 90)).toFixed(3) + ')');
      for (i = 0; i < stops.length; i++) {
        var o = ease((rx - at[i] + .012) / .04);
        if (phone.matches) { if (i < stops.length - 1) o *= 1 - ease((rx - at[i + 1] + .028) / .03); }
        else o *= clamp((at[i] * w + x - gut + 30) / 60, 0, 1);
        put(stops[i], 'opacity', o.toFixed(3)); put(stops[i], 'visibility', o < .01 ? 'hidden' : 'visible'); if (o > 0) put(ph ? stops[i].firstElementChild : stops[i], 'transform', 'translate3d(' + (ph ? '-50%' : '0') + ',' + ((1 - ease((rx - at[i] + .012) / .05)) * 16).toFixed(1) + 'px,0)');
      }
    }
    lay();
    if (calm) { draw(1); return; }
    ScrollTrigger.create({ trigger: sc, start: 'top top', end: 'bottom bottom', onRefresh: function (s) { lay(); draw(s.progress); }, onUpdate: function (s) { draw(s.progress); } });
    gsap.fromTo(words, { opacity: .13 }, { opacity: 1, ease: 'none', duration: 1, stagger: .5, scrollTrigger: { trigger: sc, start: 'top 70%', end: 'top 12%', scrub: true } });
    gsap.fromTo('[data-nightfall]', { opacity: .92 }, { opacity: 0, ease: 'none', scrollTrigger: { trigger: sc, start: 'top 92%', end: 'top 8%', scrub: true } });
  })();

  /* ---------------------------------------------------------------- four reasons: one burns, its photo comes up */
  (function () {
    var sc = $('[data-scene=why]'), li = $$('[data-why]'), ph = $$('[data-whyph]'), n = li.length;
    function draw(p) {
      var f = clamp(p * n, 0, n - .001);
      for (var i = 0; i < n; i++) {
        var a = i === 0 ? 1 : ease((f - i + .16) / .32), b = i === n - 1 ? 0 : ease((f - i - 1 + .16) / .32);
        var g = a * (1 - b); put(li[i].firstElementChild, 'opacity', (.4 + .6 * g).toFixed(3)); put(li[i].lastElementChild, 'opacity', ease((g - .55) / .4).toFixed(3));
        var up = i ? mix(92.6, -6.5, a) : 0; put(ph[i], 'transform', 'translate3d(0,' + up.toFixed(2) + '%,0)'); put(ph[i].firstElementChild, 'transform', 'translate3d(0,' + (-up * 1.08).toFixed(2) + '%,0) scale(' + (1.09 - .09 * clamp((f - i + .16) / 1.2, 0, 1)).toFixed(4) + ')');
        put(ph[i], 'visibility', a < .002 || (i < n - 1 && b > .998) ? 'hidden' : 'visible');
      }
    }
    if (calm) return;
    ScrollTrigger.create({ trigger: sc, start: 'top top', end: 'bottom bottom', onRefresh: function (s) { draw(s.progress); }, onUpdate: function (s) { draw(s.progress); } });
    draw(0);
    li.forEach(function (x, i) { x.addEventListener('click', function () { var t = sc.offsetTop + (sc.offsetHeight - W.innerHeight) * ((i + .5) / n); if (lenis) lenis.scrollTo(t, { duration: 1 }); else W.scrollTo({ top: t, behavior: 'smooth' }); }); });
  })();

  /* ---------------------------------------------------------------- your store, your light */
  (function () {
    var room = $('[data-room]'), sw = $$('[data-tone]', room).filter(function (b) { return b.tagName === 'BUTTON'; });
    sw.forEach(function (b) { b.addEventListener('click', function () {
      var v = b.getAttribute('data-tone'); room.setAttribute('data-tone', v); sw.forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); $$('[data-glow]', room).forEach(function (g) { g.classList.toggle('on', g.getAttribute('data-glow') === v); });
    }); });
    $$('[data-seg]').forEach(function (s) { var bs = $$('button', s), key = s.getAttribute('data-seg'); bs.forEach(function (b, i) { b.addEventListener('click', function () { s.setAttribute('data-at', i); room.setAttribute('data-' + key, b.getAttribute('data-v')); bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); }); }); });
    if (!calm) gsap.fromTo('[data-roomlight]', { xPercent: -22, opacity: .15 }, { xPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: room, start: 'top 80%', end: 'top 5%', scrub: true } });
  })();

  /* ---------------------------------------------------------------- packages: the light follows you */
  (function () {
    var sh = $('[data-shelf]'), li = $('[data-shelflight]'), cards = $$('[data-pk]'), top = Math.max(0, cards.findIndex(function (c) { return c.classList.contains('pk--top'); })), cur = -1, mid = [], x = gsap.quickTo(li, 'x', { duration: .8, ease: 'power3.out' }), y = gsap.quickTo(li, 'y', { duration: .8, ease: 'power3.out' });
    function go(i, now) {
      if (i === cur && !now) return; cur = i; var c = cards[i]; cards.forEach(function (o, k) { o.classList.toggle('is-lit', k === i); });
      var tx = c.offsetLeft + c.offsetWidth / 2, ty = phone.matches ? c.offsetTop + c.offsetHeight / 2 - 310 : root.clientWidth < 1100 ? c.offsetTop : 0;
      if (now) { gsap.set(li, { x: tx, y: ty }); } x(tx); y(ty);
    }
    cards.forEach(function (c, i) { c.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') go(i); }); c.addEventListener('focusin', function () { go(i); }); });
    sh.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') go(top); });
    ScrollTrigger.create({ trigger: sh, start: 'top bottom', end: 'bottom top', onRefresh: function () { mid = cards.map(function (c) { return c.offsetTop + c.offsetHeight / 2; }); go(cur < 0 ? top : cur, true); }, onUpdate: function (s) {
      if (!phone.matches) return; var m = W.innerHeight * .5 - (W.innerHeight - (s.scroll() - s.start)), b = 0, bd = 1e9; mid.forEach(function (y, i) { var q = Math.abs(y - m); if (q < bd) { bd = q; b = i; } }); go(b);
    } });
    if (!calm) gsap.fromTo(li, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: sh, start: 'top 92%', end: 'top 55%', scrub: true } });
    var seg = $('[data-period]'), bs = $$('button', seg);
    bs.forEach(function (b, i) { b.addEventListener('click', function () {
      var v = b.getAttribute('data-v'); seg.setAttribute('data-at', i); bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      $$('.pk__p').forEach(function (p) { var on = p.getAttribute('data-p') === v; p.classList.toggle('on', on); if (on) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true'); });
      $$('[data-href]').forEach(function (a) { a.href = a.getAttribute('data-href') + '&period=' + v; });
    }); });
  })();

  /* ---------------------------------------------------------------- developer tabs */
  (function () {
    var t = $$('[data-tabs] [role=tab]');
    function pick(b, f) { t.forEach(function (o) { var on = o === b, p = d.getElementById(o.getAttribute('aria-controls')); o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; p.hidden = !on; if (on && !calm) gsap.fromTo(p, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4, ease: 'power2.out', clearProps: 'transform' }); }); if (f) b.focus(); }
    t.forEach(function (b, i) { b.addEventListener('click', function () { pick(b); }); b.addEventListener('keydown', function (e) { var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); pick(t[(i + k + t.length) % t.length], true); } }); });
  })();

  /* ---------------------------------------------------------------- sunrise */
  (function () {
    var sun = $('[data-sun]'), roofs = $('[data-roofs]'), dayR = $('.roofs__d'), b = $('.sky__b'), c = $('.sky__c'), tx = $('[data-dawntx]'), morn = false, vh = 0, rh = 0;
    function draw(p) {
      var u = ease(p / .86), sy = mix(vh - rh * .1, vh * .47, u);
      put(sun, 'transform', 'translate3d(0,' + sy.toFixed(1) + 'px,0) scale(' + mix(.72, 1, u).toFixed(3) + ')');
      put(roofs, 'transform', 'translate3d(0,' + mix(vh * .07, 0, ease(p / .7)).toFixed(1) + 'px,0)');
      put(b, 'opacity', ease(p / .4).toFixed(3)); put(c, 'opacity', ease((p - .3) / .4).toFixed(3)); put(dayR, 'opacity', ease((p - .22) / .45).toFixed(3));
      var m = p > .47; if (m !== morn) { morn = m; day.classList.toggle('is-morning', m); bar.classList.toggle('is-day', m); }
    }
    function lay() { vh = $('.pin', day).offsetHeight; rh = roofs.offsetHeight; }
    lay();
    if (calm) { draw(1); bar.classList.remove('is-day'); ScrollTrigger.create({ trigger: day, start: 'top 40px', endTrigger: 'footer', end: 'bottom -100%', onToggle: function (s) { bar.classList.toggle('is-day', s.isActive); } }); return; }
    ScrollTrigger.create({ trigger: day, start: 'top 60%', end: 'bottom bottom', onRefresh: function (s) { lay(); draw(clamp((s.progress - .12) / .8, 0, 1)); }, onUpdate: function (s) { draw(clamp((s.progress - .12) / .8, 0, 1)); } });
  })();

  /* ---------------------------------------------------------------- every photo is ready before you get to it */
  function warm() { if (film.paused && SC.p < .4) { film.muted = true; var f = film.play(); if (f) f.then(function () { filmState(); }).catch(function () {}); }
    var q = $$('img[loading=lazy]'); (function next() { var i = q.shift(); if (!i) return; i.loading = 'eager'; (i.decode ? i.decode().catch(function () {}) : Promise.resolve()).then(function () { (W.requestIdleCallback || setTimeout)(next, { timeout: 200 }); }); })(); }
  W.addEventListener('load', function () { setTimeout(warm, still || calm || jump ? 0 : 4300); });

  /* ---------------------------------------------------------------- keep it measured */
  var lw = root.clientWidth, lh = W.innerHeight;
  W.addEventListener('resize', function () { var nw = root.clientWidth, nh = W.innerHeight; if (nw === lw && (Math.abs(nh - lh) < 140 && !fine)) return; lw = nw; lh = nh; measure(); });
  if (d.fonts) d.fonts.ready.then(function () { measure(); ScrollTrigger.refresh(); });
  W.addEventListener('load', function () { if (landing) stale = true; else ScrollTrigger.refresh(); if (jump) { var y = jump.getBoundingClientRect().top + W.scrollY; if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); } else W.scrollTo(0, y); } });
})();
