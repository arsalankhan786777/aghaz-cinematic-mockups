/* Mockup 5 - Glass: panes, ribs, one thick plate and one round lens, drawn live (WebGL2). Where they stand and what shape they have follows the scroll. */
(function go(x) {
  'use strict';
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', go); return; }
  /* the first picture is on the screen before anything heavy starts */
  if (x !== 1 && document.documentElement.classList.contains('wait')) { var up = false, start = function () { if (!up) { up = true; go(1); } }; requestAnimationFrame(function () { setTimeout(start, 0); }); setTimeout(start, 250); return; }
  var d = document, root = d.documentElement, W = window, PI = Math.PI;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function seg(v, a, b) { return clamp((v - a) / (b - a), 0, 1); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function out(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function io(t) { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function pop(t) { t = clamp(t, 0, 1); var c = 1.7, x = t - 1; return 1 + (c + 1) * x * x * x + c * x * x; }
  function T3(x, y) { return 'translate3d(' + x.toFixed(2) + 'px,' + (y || 0).toFixed(2) + 'px,0)'; }
  function put(el, k, v) { var c = el.__s || (el.__s = {}); if (c[k] !== v) { c[k] = v; el.style[k] = v; } }
  function cls(el, c, on) { var s = el.__c || (el.__c = {}); if (s[c] !== on) { s[c] = on; el.classList.toggle(c, on); } }
  function pick(l, k) { l.forEach(function (e, j) { cls(e, 'on', j === k); }); }
  /* n stops with a rest on each one and a soft move between them */
  function steps(h, n, w) { var u = clamp(h, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)); return i < n - 1 ? i + ease((u - i - 1 + w) / w) : n - 1; }

  W.__on = true; root.classList.remove('wait');
  var lead = $('[data-first]'); function drop() { if (lead) { lead.remove(); lead = null; } }
  var calm = !root.classList.contains('live'), still = /[?&]still\b/.test(location.search);
  var fine = W.matchMedia('(hover: hover) and (pointer: fine)').matches, tall = W.matchMedia('(max-width: 899px)');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var jump = location.hash.length > 1 ? d.getElementById(location.hash.slice(1)) : null;
  if (!jump) W.scrollTo(0, 0);

  /* ---------------------------------------------------------------- the glass. Lengths are parts of the screen height */
  var VS = '#version 300 es\nuniform vec4 Z;uniform vec2 R;in vec2 a;void main(){vec2 p=mix(Z.xy,Z.zw,a)*R.y/R;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}';
  var HEAD = `#version 300 es
precision highp float;
uniform vec2 R,Y;uniform float V,Mi;uniform vec4 Ra,Rb,Rm;uniform sampler2D A,B,M,N;out vec4 o;
const vec3 ICE=vec3(.957,.973,.984),INK=vec3(.043,.106,.231),EDGE=vec3(.62,.81,.82),NAVY=vec3(.04,.1,.2);
float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
/* the next photo comes rib by rib */
float wave(float x){return V<=0.?0.:smoothstep(-.17,.17,V*(R.x/R.y+.4)-.2-x);}
/* what stands behind the glass: the photo, white above a line, the letters */
vec3 S(vec2 p,float l,float m){vec3 a=vec3(0.);if(m<1.)a=textureLod(A,(p-Ra.xy)*Ra.zw,l).rgb;if(m>0.)a=mix(a,textureLod(B,(p-Rb.xy)*Rb.zw,l).rgb,m);a=mix(ICE,a,smoothstep(Y.x-Y.y,Y.x+Y.y+.0005,p.y));if(Mi>0.)a=mix(a,INK,textureLod(M,(p-Rm.xy)*Rm.zw,l).r*Mi);return a;}
`;
  /* panes: the topmost one at this place, clear, ribbed or frosted */
  var FP = HEAD + `uniform vec4 P[8],Q[8];uniform vec2 Pt;uniform float W,Lx,Ps;
void main(){
  float px=1./R.y,d=9.,sh=0.,un=0.,hit=0.;vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*px;vec4 l=vec4(0.),g=vec4(0.);
  for(int j=7;j>=0;j--){vec4 a=P[j],b=Q[j];float e=a.z<=a.x?9.:bx(p-.5*(a.xy+a.zw),.5*(a.zw-a.xy),b.w);
    if(hit<.5){if(e<px){hit=1.;l=a;g=b;d=e;}else sh=max(sh,.15*exp(-e*34.)*(1.-.5*b.z));}else if(e<0.)un=1.;}
  if(hit<.5){o=vec4(NAVY*sh,sh);return;}
  float in_=smoothstep(px,-px,d),k=g.x,fr=g.z,x=(p.x-l.x)/W,i=floor(x),u=fract(x)*2.-1.,m=l.x+(i+.5)*W,wv=wave(mix(m,p.x,fr));
  k*=1.-Ps*smoothstep(.19,.06,distance(vec2(mix(m,p.x,.35),p.y),Pt));
  float f=1.+k*(.75+1.15*u*u),s=u*W*.5*f,lod=mix(log2(1.+k*(.75+2.4*u*u))+k*.35,5.8,fr);
  vec2 q=mix(vec2(m+s,p.y+.0016*k*sin(i*7.+p.y*9.)),p,fr),h=mix(vec2(s*.05*k,0.),vec2(.045,.02),fr),h2=vec2(-.02,.045)*fr;
  vec3 c1=S(q+h,lod,wv),c2=S(q+h2,lod,wv),c3=S(q-h,lod,wv),c;
  if(fr>.5){c=mix((c1+c2+c3)/3.,ICE,g.y)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;}
  else{
    c=vec3(c1.r,c2.g,c3.b);float hi=smoothstep(-.18,-.74,u)*smoothstep(-1.,-.86,u),da=smoothstep(.1,.95,u),va=smoothstep(.86,1.,abs(u)),z=(p.x+p.y*.25-Lx)*2.6,sw=exp(-z*z),lu=dot(c,vec3(.3,.6,.1));
    c=mix(c,vec3(1.),k*(.09+.42*hi*(1.-.35*lu)+.34*sw*(.2+.8*smoothstep(.3,-.8,u))));c*=1.-k*(.10*da+.13*va);
    float rf=smoothstep(0.,.004,sin((p.x-l.x)*1.9-p.y*.9+.6)-.72);c=mix(c,vec3(1.),(1.-k)*(.05+.10*rf));c=mix(c,vec3(1.),g.y);
  }
  float e=-d;c=mix(c,EDGE,.5*exp(-abs(e)*150.)*in_);c=mix(c,vec3(1.),.85*smoothstep(.0030,.0014,abs(e-.0024))*in_);c*=1.-sh*1.2;
  float al=max(in_,un);o=vec4(c*al,al);
}`;
  /* the thick plate: flat in the middle, a polished slope around it.
     0 plate, 1 bag, 2 message, 3 truck, 4 pin, 5 tick, 6 banknote, 7 circle, 8 percent, 10 the name of Aghaz */
  var FX = HEAD + `uniform vec4 X,Xb;uniform vec2 Xk;uniform float Xv,Xw,Xs;
float cap(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,h=b-a;return length(q-h*clamp(dot(q,h)/max(dot(h,h),1e-4),0.,1.))-r;}
float tri(vec2 p,vec2 a,vec2 b,vec2 c){vec2 e0=b-a,e1=c-b,e2=a-c,v0=p-a,v1=p-b,v2=p-c,q0=v0-e0*clamp(dot(v0,e0)/dot(e0,e0),0.,1.),q1=v1-e1*clamp(dot(v1,e1)/dot(e1,e1),0.,1.),q2=v2-e2*clamp(dot(v2,e2)/dot(e2,e2),0.,1.);float s=sign(e0.x*e2.y-e0.y*e2.x);vec2 d=min(min(vec2(dot(q0,q0),s*(v0.x*e0.y-v0.y*e0.x)),vec2(dot(q1,q1),s*(v1.x*e1.y-v1.y*e1.x))),vec2(dot(q2,q2),s*(v2.x*e2.y-v2.y*e2.x)));return -sqrt(d.x)*sign(d.y);}
float ic(float k,vec2 q){
  float s=X.z/100.,d=9.;vec2 p=q/s,h;
  if(k<.5)d=bx(q,Xb.xy,Xb.z)/s;
  else if(k<1.5){h=p-vec2(0.,-23.);float g=h.y<0.?abs(length(h)-17.)-4.6:max(abs(abs(h.x)-17.)-4.6,h.y-14.);d=min(bx(p-vec2(0.,13.),vec2(34.,29.),11.),g);}
  else if(k<2.5){h=p-vec2(17.3,-16.3);float a=h.x<0.&&h.y>0.?abs(length(h)-30.3)-5.:9.;a=min(a,min(cap(p,vec2(-12.7,-17.),vec2(-10.6,-9.),7.6),cap(p,vec2(9.,12.4),vec2(17.,14.),7.6)));d=max(min(length(p-vec2(2.,-2.))-40.,tri(p,vec2(-34.,8.),vec2(-42.,42.),vec2(-6.,37.))-2.6),-a);}
  else if(k<3.5){vec2 n=vec2(.763,-.649);float c=max(bx(p-vec2(30.5,4.5),vec2(16.5,17.5),4.),dot(p-vec2(38.,-3.5),n));c=max(c,-max(bx(p-vec2(29.,-.5),vec2(8.,5.6),1.2),dot(p-vec2(33.4,-.5),n)));d=min(bx(p-vec2(-19.,-2.),vec2(28.,24.),7.),min(c,bx(p-vec2(12.,16.),vec2(7.,6.),0.)));h=vec2(abs(p.x-1.)-27.,p.y-23.);d=min(max(d,13.6-length(h)),length(h)-9.8);}
  else if(k<4.5){h=p-vec2(0.,-12.);float r=length(h);h.x=abs(h.x);float b=30./56.,a=sqrt(1.-b*b),t=dot(h,vec2(-b,a));d=max(t<0.?r-32.:t>a*56.?length(h-vec2(0.,56.))-2.:dot(h,vec2(a,b))-32.,12.6-r);}
  else if(k<5.5)d=min(cap(p,vec2(-35.,4.),vec2(-11.,27.),10.),cap(p,vec2(-11.,27.),vec2(-11.,27.)+vec2(46.,-52.)*Xw,10.));
  else if(k<6.5){d=max(bx(p,vec2(47.,27.),9.),2.8-abs(length(p)-12.7));d=max(d,4.6-length(vec2(abs(p.x)-33.,p.y)));}
  else if(k<7.5)d=length(p)-30.;
  else d=min(cap(p,vec2(-23.,33.),vec2(23.,-33.),6.6),min(abs(length(p-vec2(-24.,-20.))-13.),abs(length(p-vec2(24.,20.))-13.))-6.2);
  return d*s;}
float sd(vec2 p){vec2 q=p-X.xy;if(Xk.x>9.){vec2 u=q/X.z*vec2(1600./1720.,1600./600.)+.5;return textureLod(N,u,0.).r*X.z+length(max(abs(u-.5)-.5,0.)*vec2(1.075,.375))*X.z;}float a=ic(Xk.x,q);if(X.w>0.)a=mix(a,ic(Xk.y,q),X.w);return a;}
void main(){
  float px=1./R.y;vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*px,e=vec2(.002,0.);float d=sd(p);o=vec4(0.);if(d>.13)return;
  vec2 n=vec2(sd(p+e.xy)-d,sd(p+e.yx)-d);n/=max(length(n),1e-5);float in_=smoothstep(px*.7,-px*.7,d),c=Xk.x>9.?min(1.,X.z*.6):1.,s=Xs*smoothstep(.075,-.03,sd(p-vec2(.008,.024))/c)*smoothstep(0.,.003,d);
  if(in_<=0.){o=vec4(NAVY*.4*s,s);return;}
  float bw=Xb.w,t=clamp(1.+d/bw,0.,1.),b=t*t*(3.-2.*t)*bw*2.6,mm=wave(p.x),ld=t*1.6;vec2 g=X.xy+(p-X.xy)*.96-n*b,ca=n*b*.12;
  vec3 z=vec3(S(g-ca,ld,mm).r,S(g,ld,mm).g,S(g+ca,ld,mm).b);
  float l1=dot(n,vec2(-.55,-.835)),l2=dot(n,vec2(.6,.8)),on=smoothstep(0.,.10,t);
  z=mix(z,vec3(1.),.04+.10*on);z+=on*(.62*smoothstep(.15,1.,l1)+.26*smoothstep(.45,1.,l2));z*=1.-on*.30*smoothstep(-.1,.8,-l1)*(1.-smoothstep(.45,1.,l2)*.8);
  z=mix(z,vec3(1.),.55*smoothstep(.0022,.0008,abs(d+bw)));z=mix(z,EDGE,.45*exp(d*210.));z=mix(z,vec3(1.),.9*smoothstep(.0030,.0012,abs(d+.0024)));
  z=mix(z,vec3(1.),Xv*(1.-t));float rf=smoothstep(0.,.004,sin((p.x-X.x)*2.3-(p.y-X.y)*1.1+.9)-.80);z=mix(z,vec3(1.),(.11*rf+.02)*(1.-t));
  z=min(z,vec3(1.));o=vec4(z*in_+NAVY*.4*s*(1.-in_),in_+s*(1.-in_));
}`;
  /* the round lens that rolls over the letters */
  var FU = HEAD + `uniform vec4 U;
void main(){
  float px=1./R.y;vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*px,q=p-U.xy;float l=length(q),r=U.z,d=l-r;o=vec4(0.);if(d>.12)return;
  vec2 n=q/max(l,1e-4);float s=.34*smoothstep(.09,-.03,length(q-vec2(.008,.026))-r)*smoothstep(0.,.003,d),in_=smoothstep(px*.7,-px*.7,d);if(in_<=0.){o=vec4(NAVY*.5*s,s);return;}
  float t=l/r,g=mix(1./U.w,1.9,pow(t,7.));vec2 a=U.xy+q*g,ca=n*.0035*t*t*t;vec3 z=vec3(S(a+ca,0.,0.).r,S(a,0.,0.).g,S(a-ca,0.,0.).b);
  float on=smoothstep(.80,1.,t),l1=dot(n,vec2(-.55,-.835)),l2=dot(n,vec2(.6,.8));z=mix(z,vec3(.80,.90,.95),.30*on);z+=on*(.55*smoothstep(.2,1.,l1)+.30*smoothstep(.5,1.,l2));z*=1.-.24*on*smoothstep(0.,.8,-l1)*(1.-smoothstep(.45,1.,l2)*.8);
  vec2 h=(q/r-vec2(-.34,-.52))*mat2(.86,-.5,.5,.86);z=mix(z,vec3(1.),.75*smoothstep(1.,.75,length(h/vec2(.34,.11))));z=mix(z,EDGE,.5*exp(d*200.));z=mix(z,vec3(1.),.9*smoothstep(.0028,.0012,abs(d+.0024)));
  z=min(z,vec3(1.));o=vec4(z*in_+NAVY*.5*s*(1.-in_),in_+s*(1.-in_));
}`;

  var cv = $('[data-glass]'), gl = null, PR = {}, TX = {}, CW = 0, CH = 1, AS = 1, slow = 1, par = null;
  function boot() {
    try { gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
    if (!gl) return false; TX = {}; par = gl.getExtension('KHR_parallel_shader_compile');
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    [['p', FP], ['u', FU], ['x', FX]].forEach(function (k) { var P = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, k[1]]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(P, o); }); gl.bindAttribLocation(P, 0, 'a'); gl.linkProgram(P); PR[k[0]] = { p: P, l: {}, ok: false }; });
    return true;
  }
  /* true as soon as the browser has a program ready; never waits for it */
  function has(k) { var P = PR[k]; if (!P.ok && (!par || gl.getProgramParameter(P.p, par.COMPLETION_STATUS_KHR))) { P.ok = true; P.good = gl.getProgramParameter(P.p, gl.LINK_STATUS); if (P.good) root.classList.add('has-' + k); if (!P.good) console.error(k, gl.getProgramInfoLog(P.p)); } return P.ok && P.good; }
  function load(name, src, wrap, ar) {
    var o = TX[name] || (TX[name] = { t: gl.createTexture() }), T = gl.TEXTURE_2D; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, o.t); gl.texImage2D(T, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(T);
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, wrap || gl.MIRRORED_REPEAT); gl.texParameteri(T, gl.TEXTURE_WRAP_T, wrap || gl.MIRRORED_REPEAT);
    o.ar = ar || o.ar || src.width / src.height; return o;
  }
  function shapeOf(l) {
    var b = atob(l.d), n = l.w * l.h, f = new Float32Array(n), T = gl.TEXTURE_2D, i, v; for (i = 0; i < n; i++) { v = b.charCodeAt(i * 2) | b.charCodeAt(i * 2 + 1) << 8; f[i] = (v > 32767 ? v - 65536 : v) / 32767 * .2; }
    var o = TX.logo = { t: gl.createTexture() }; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, o.t); gl.texImage2D(T, 0, gl.R16F, l.w, l.h, 0, gl.RED, gl.FLOAT, f);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(T, p[0], p[1]); });
  }
  function bitmap(uri) { return fetch(uri).then(function (r) { return r.blob(); }).then(function (b) { return createImageBitmap(b); }).catch(function () { var i = new Image(); i.src = uri; return i.decode().then(function () { return i; }); }); }
  /* the big letters as a picture the glass can bend */
  function letters(name, box) {
    var vb = box.el.viewBox.baseVal, k = Math.min(W.devicePixelRatio || 1, 1.6), w = Math.max(2, Math.round(box.w * CH * k)), h = Math.max(2, Math.round(box.h * CH * k)), old = TX[name]; if (old && old.w === w && old.h === h) return;
    var c = d.createElement('canvas'), x = c.getContext('2d'), m = 8; c.width = w + 2 * m; c.height = h + 2 * m; x.fillRect(0, 0, c.width, c.height); x.translate(m, m); x.scale(w / vb.width, h / vb.height); x.fillStyle = '#fff'; x.fill(new Path2D($('path', box.el).getAttribute('d')));
    var o = load(name, c, gl.CLAMP_TO_EDGE); o.w = w; o.h = h; o.m = m / k / CH;
  }

  var X = { a: 'bazaar', b: '', m: 't', ra: [0, 0, 1, 1], rb: [0, 0, 1, 1], na: [0, 0, 1, 1], nb: [0, 0, 1, 1], near: false, rm: [0, 0, 1, 1], v: 0, y: [-9, 0], mi: 0, p: new Float32Array(32), q: new Float32Array(32), x: [0, 0, 0, 0], k: [0, 0], xb: [0, 0, 0, .02], xv: 0, xw: 1, xs: .46, u: [0, 0, 0, 1.35], lx: -3, w: .036 };
  var Q = { x: 0, y: 0, tx: 0, ty: 0, p: 0, tp: 0 }, J = { x: 0, y: 0, on: false };
  function pane(i, x0, y0, x1, y1, k, veil, frost, r) { var p = X.p, q = X.q; i *= 4; p[i] = x0; p[i + 1] = y0; p[i + 2] = x1; p[i + 3] = y1; q[i] = k; q[i + 1] = veil || 0; q[i + 2] = frost || 0; q[i + 3] = r || 0; }
  function photo(s, name, cx, cy, h, fx, fy, wide) {
    var t = TX[name]; if (!t) return; var w = h * t.ar, r = X['r' + s]; X[s] = name; r[0] = cx - fx * w; r[1] = cy - fy * h; r[2] = 1 / w; r[3] = 1 / h; if (s === 'a') X.near = !!wide; if (!wide) return;
    /* behind the ribs the photo always covers the whole width; the plate keeps its own closer view */
    var n = X['n' + s]; n[0] = r[0]; n[1] = r[1]; n[2] = r[2]; n[3] = r[3]; w = Math.max(w, (AS + .1) * 1.02); h = w / t.ar; r[0] = clamp(cx - fx * w, AS + .05 - w, -.05); r[1] = clamp(cy - fy * h, Math.min(-.05, G.h * .74 - h), -.05); r[2] = 1 / w; r[3] = 1 / h;
  }
  function plate(k0, k1, m, cx, cy, size, bw, veil, dark) { X.xs = dark || .46; X.k[0] = k0; X.k[1] = k1; X.x[0] = cx; X.x[1] = cy; X.x[2] = Math.max(size, 0); X.x[3] = m; X.xb[3] = bw; X.xv = veil || 0; }
  function words(name, box, y) { var t = TX[name]; if (!t) return; X.m = name; X.rm[0] = box.x - t.m; X.rm[1] = y - t.m; X.rm[2] = 1 / (box.w + 2 * t.m); X.rm[3] = 1 / (box.h + 2 * t.m); }
  function use(k, x0, y0, x1, y1) {
    var P = PR[k], g = gl; function L(n) { return P.l[n] === undefined ? (P.l[n] = g.getUniformLocation(P.p, n)) : P.l[n]; } g.useProgram(P.p); P.L = L;
    g.uniform4f(L('Z'), Math.max(x0, 0), Math.max(y0, 0), Math.min(x1, AS), Math.min(y1, 1)); g.uniform2f(L('R'), cv.width, cv.height); g.uniform2fv(L('Y'), X.y); g.uniform1f(L('V'), X.b ? X.v : 0); g.uniform1f(L('Mi'), TX[X.m] ? X.mi : 0); g.uniform4fv(L('Ra'), k === 'x' && X.near ? X.na : X.ra); g.uniform4fv(L('Rb'), k === 'x' && X.near ? X.nb : X.rb); g.uniform4fv(L('Rm'), X.rm);
    if (!P.s) { P.s = true; ['A', 'B', 'M', 'N'].forEach(function (n, i) { g.uniform1i(L(n), i); }); } return L;
  }
  function draw() {
    var g = gl, L, i, p = X.p, x0 = 9, y0 = 9, x1 = -9, y1 = -9, x = X.x, u = X.u, r; g.viewport(0, 0, cv.width, cv.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    [X.a, X.b, X.m, 'logo'].forEach(function (s, i) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, (TX[s] || TX.none).t); });
    for (i = 0; i < 32; i += 4) if (p[i + 2] > p[i]) { x0 = Math.min(x0, p[i]); y0 = Math.min(y0, p[i + 1]); x1 = Math.max(x1, p[i + 2]); y1 = Math.max(y1, p[i + 3]); }
    if (x1 > x0) { L = use('p', x0 - .12, y0 - .12, x1 + .12, y1 + .12); g.uniform1f(L('W'), X.w); g.uniform1f(L('Lx'), X.lx); g.uniform1f(L('Ps'), Q.p); g.uniform2f(L('Pt'), Q.x, Q.y); g.uniform4fv(L('P'), X.p); g.uniform4fv(L('Q'), X.q); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
    if (x[2] > 0 && has('x') && (X.k[0] < 9 || TX.logo)) { r = X.k[0] < 1 ? [Math.max(X.xb[0], x[2] * .5 * x[3]) + .13, Math.max(X.xb[1], x[2] * .5 * x[3]) + .13] : X.k[0] > 9 ? [x[2] * .5 + .10, x[2] * .15 + .10] : [x[2] * .55 + .13, x[2] * .55 + .13]; L = use('x', x[0] - r[0], x[1] - r[1], x[0] + r[0], x[1] + r[1]); g.uniform4fv(L('X'), x); g.uniform4fv(L('Xb'), X.xb); g.uniform2fv(L('Xk'), X.k); g.uniform1f(L('Xv'), X.xv); g.uniform1f(L('Xw'), X.xw); g.uniform1f(L('Xs'), X.xs); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
    if (u[2] > 0 && has('u')) { r = u[2] + .13; L = use('u', u[0] - r, u[1] - r, u[0] + r, u[1] + r); g.uniform4fv(L('U'), u); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
  }

  /* ---------------------------------------------------------------- the page: places are measured once, never while it moves */
  var hero = $('.hero'), feats = $('.feats'), ride = $('.ride'), why = $('.why'), room = $('.room'), packs = $('.packs'), start = $('.start'), wall = $('[data-wall]');
  var heroPin = $('.pin--u', hero), caps = $$('[data-cap]'), slab = $('[data-slab]'), rows = $$('[data-row]'), thumb = $('[data-thumb]'), cards = $$('[data-card]'), strip = $('[data-strip]'), stops = $$('[data-stop]'), fill = $('[data-fill]'), whys = $$('[data-why]'), whyP = whys.map(function (e) { return $('p', e); }), rail = $('[data-rail]'), pks = $$('[data-pk]'), tubeB = $('[data-tube]');
  var G = {}, S = 0, live = false, clock = 0, wind = 0;
  /* photo, height, the point of the photo that lies in the middle of the shape */
  var OP = [['rack', 1.12, .52, .44], ['pack', .96, .52, .55], ['parcels', .98, .34, .60], ['courier', 1.18, .42, .50], ['hand', 1.02, .44, .52], ['cash', 1.10, .50, .50]];
  var SP = [[0, 0], [1, .3], [.22, .86], [.86, 1], [0, .42], [.62, 0], [1, .66], [.12, 1], [.62, .36]];
  var probe = d.createElement('i'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100vh;height:100svh;visibility:hidden'; d.body.appendChild(probe);
  function rel(el, base) { var r = el.getBoundingClientRect(), b = base ? base.getBoundingClientRect().top : -W.scrollY; return { x: r.left / CH, y: (r.top - b) / CH, w: r.width / CH, h: r.height / CH, el: el }; }
  function scale() { var m = fine ? 1.25 : 1.5, k = Math.min(W.devicePixelRatio || 1, m, Math.sqrt(2.3e6 / (CW * CH))) * slow, w = Math.round(CW * k), h = Math.round(CH * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  function measure() {
    var y = W.scrollY, p, t, H; CW = cv.clientWidth; CH = cv.clientHeight; AS = CW / CH; H = G.H = probe.offsetHeight; G.h = H / CH; G.vw = root.clientWidth; t = G.t = tall.matches; X.w = t ? .0265 : .036; if (gl) scale();
    [['hero', hero], ['feats', feats], ['ride', ride], ['why', why]].forEach(function (s) { p = s[1].getBoundingClientRect(); G[s[0]] = { t: p.top + y, a: p.top + y, b: Math.max(p.top + y + 1, p.bottom + y - H), e: p.bottom + y }; });
    G.title = rel($('[data-big=t' + (t ? 'p' : 'd') + ']'), heroPin); G.band = rel($('[data-band]'), heroPin).y;
    p = $('.pin--u', feats); G.panel = rel($('[data-panel]'), p); var s = slab.style.transform; slab.style.transform = 'none'; G.slab = rel(slab, p); slab.style.transform = s; if (slab.__s) slab.__s.transform = null;
    G.dx = t ? 0 : Math.max(0, AS - (CW - G.vw) / CH - parseFloat(getComputedStyle($('.wrap')).marginLeft) / CH - G.slab.x - G.slab.w); G.dy = t ? .012 : Math.max(0, G.h - .035 - G.slab.y - G.slab.h); G.rh = rows[0].offsetHeight;
    p = $('.pin--o', ride); G.strip = rel(strip, p).y; G.fw = $('.stops__l').getBoundingClientRect(); var top = ($('.bar__in').getBoundingClientRect().bottom + 0) / CH, area = G.strip - top; if (!root.classList.contains('is-in')) top = parseFloat(getComputedStyle(root).getPropertyValue('--hd')) / CH + .02; area = G.strip - top;
    G.win = { x: AS / 2, y: top + area * .5, s: Math.min(area * (t ? .8 : .86), AS * (t ? .74 : .6)) };
    /* the shop doors */
    if (t) { G.gut = rel(whys[0]).x; G.wtop = rel($('[data-whyh]'), $('.pin--o', why)); G.wtop = G.wtop.y + G.wtop.h + .02; G.bar = $('h3', whys[0]).offsetHeight / CH; G.wps = whys.map(function (e) { return $('p', e).offsetHeight / CH + .017; }); G.wsum = Math.max(.18, G.h - G.wtop - 4 * G.bar - .040); }
    else { G.hw = $('[data-whyh]').offsetWidth / CH; G.nw = Math.max(.168, (AS - G.hw) * .146); G.ww = AS - G.hw - 3 * G.nw; G.et = G.h - parseFloat(getComputedStyle(whys[0]).height) / CH; var wh = rel($('h2', why), $('.pin--o', why)); G.hs = Math.min((G.hw - wh.x) * .74, (G.h - wh.y - wh.h) * .62); G.hx = wh.x + G.hs * .5; G.hy = (wh.y + wh.h + G.h) / 2 - .006; why.style.setProperty('--ww', (G.ww * CH).toFixed(1) + 'px'); why.style.setProperty('--nw', (G.nw * CH).toFixed(1) + 'px'); }
    G.store = rel(room); G.packs = rel(packs); G.start = rel(start); G.rail = rel(rail); G.pk = pks.map(function (e) { var r = e.getBoundingClientRect(); return { x: (r.left + r.width / 2) / CH, w: r.width / CH, ox: e.offsetLeft, ow: r.width }; }); G.last = rel($('[data-big=s' + (t ? 'p' : 'd') + ']')); G.wall = rel(wall); G.word = rel($('[data-word] svg')); G.max = Math.max(1, root.scrollHeight - H); G.tube = $('.tube').clientHeight;
    if (gl) { letters('t', G.title); later.push(function () { letters('s', G.last); }); }
  }
  var later = [];
  function rest(sync) { if (!later.length) return; later.shift()(); if (sync) rest(true); else setTimeout(rest, 45); }

  /* ---------------------------------------------------------------- where the glass is for a place on the page */
  function off(p) { return S < p.a ? (p.a - S) / CH : S > p.b ? (p.b - S) / CH : 0; }
  var T = { x: 0, v: 0, w: 0 };
  function lens(box, y, r, s) {
    if (s <= 0) return; var hi = y + r * .55, lo = Math.max(hi, y + box.h - r * .88), hx = box.x + box.w * (.5 + .45 * Math.sin(clock * .34 - 1.1)), hy = mix(hi, lo, .5 + .5 * Math.sin(clock * .53 + .6));
    if (Q.p > .3 && Q.ty > y - .05 && Q.ty < y + box.h + .05 && Q.tx < box.x + box.w + .1) { hx = Q.tx; hy = clamp(Q.ty, hi, lo); }
    if (!J.on) { J.x = hx; J.y = hy; J.on = true; } J.tx = hx; J.ty = hy; X.u[0] = J.x; X.u[1] = J.y; X.u[2] = r * s;
  }
  function state() {
    var h = G.h, t = G.t, H = G.H, i, f, p, u, k, q, e, g, z, x, y, n, a; X.v = 0; X.b = ''; X.y[0] = -9; X.y[1] = 0; X.mi = 0; X.x[2] = 0; X.u[2] = 0; X.xw = 1; for (i = 0; i < 8; i++) X.p[i * 4] = X.p[i * 4 + 2] = 0; X.lx = -.7 + ((clock * .46) % 5.2);
    /* the shop window: it rises over the title, then its doors open in the middle */
    if (S <= G.hero.b) {
      f = S / G.hero.b; if (f > .9) return false; n = t ? 4 : 6; var o = intro.on ? intro.t : 9, w = AS / n, yb = G.band, door = ease(seg(f, .53, .9)), rise = ease(seg(f, .02, .42));
      for (i = 0; i < n; i++) {
        a = Math.abs(i - (n - 1) / 2); u = o < 9 ? 1 - io(seg(o, 1.2 + .1 * a, 2.35 + .1 * a)) : ease(seg(f, .02 + .02 * a, .34 + .02 * a)); x = (i < n / 2 ? -1 : 1) * door * (AS / 2 + .08);
        pane(i, i ? i * w + x : -X.w + x, mix(yb, -.06, u), i < n - 1 ? (i + 1) * w + x : AS + .1 + x, 2, mix(i % 2 ? 0 : 1, 1, ease(u * 1.7)));
      }
      e = o < 9 ? io(seg(o, .3, 1.5)) : 1 - ease(seg(f, .13, .44)); X.y[0] = mix(-.45, yb - .03, e); X.y[1] = mix(.16, .004, e); X.mi = o < 9 ? ease(seg(o, .25, .8)) : 1 - ease(seg(f, .30, .46));
      e = o < 9 ? 1 - io(seg(o, .9, 2.4)) : rise; var far = o < 9 ? 1 - out(o / 2.4) : 0; photo('a', 'bazaar', .5 * AS + .012 * Math.sin(clock * .3) + .5 * far - f * .42, mix(yb + (h - yb) * .5, .56, e), (t ? 1.12 : AS * 1.11) * (1 + .42 * far + .24 * (o < 9 ? 0 : rise)), .50, t ? .60 : .585);
      n = X.ra; n[0] = clamp(n[0], AS + .03 - 1 / n[2], -.03); n[1] = clamp(n[1], Math.min(-.01, 1.01 - 1 / n[3]), Math.max(-.01, X.y[0] - .05));
      words('t', G.title, G.title.y); lens(G.title, G.title.y, t ? .073 : .148, o < 9 ? pop(seg(o, 2.3, 3)) : 1 - ease(seg(f, .012, .09))); return true;
    }
    /* nine features: the plate glides over the cloth; at the end it becomes a shopping bag */
    p = G.feats; if (S < p.a - H) return false;
    if (S < G.ride.a) {
      f = seg(S, p.a, p.b); z = S < p.a ? (p.a - S) / CH : 0; u = steps(seg(f, 0, .9), 9, .5); g = seg(f, .905, 1); e = io(g); k = Math.floor(u); q = u - k; a = SP[k]; var b = SP[Math.min(8, k + 1)], sx = mix(a[0], b[0], q) * G.dx, sy = mix(a[1], b[1], q) * G.dy; G.sx = sx; G.sy = sy;
      pane(0, mix(t ? -X.w : G.panel.x, -X.w * 2, e), mix(t ? G.panel.y : 0, 0, e) + z - (t && g < 1 ? 0 : .012), AS + .1, 2, 1); x = t ? AS / 2 : (G.panel.x + AS) / 2;
      photo('a', 'rolls', x, .52 + z * .6, t ? 1.05 : 1.3, .10 + .10 * u + .012 * Math.sin(clock * .4), .50);
      if (g > 0) { photo('b', OP[0][0], G.win.x, G.win.y, OP[0][1], OP[0][2] - .03, OP[0][3], 1); X.v = seg(g, .1, 1); X.near = true; for (i = 0; i < 4; i++) X.na[i] = X.ra[i]; }
      X.xb[0] = G.slab.w / 2; X.xb[1] = G.slab.h / 2; X.xb[2] = t ? .034 : .045; plate(0, 1, ease(seg(g, .12, .86)), mix(G.slab.x + G.slab.w / 2 + sx, G.win.x, e), mix(G.slab.y + G.slab.h / 2 + sy + z, G.win.y, e), G.win.s, mix(t ? .017 : .023, G.win.s * .036, e), .93 * (1 - ease(seg(g, .02, .5))), .38);
      if (S > p.b) { y = G.strip + off(G.ride); if (y < h) pane(1, -.1, y, AS + .1, 2, 0, .88, 1); } return true;
    }
    /* six stops: the plate melts from shape to shape, the photo changes rib by rib */
    p = G.ride;
    if (S <= p.b) {
      f = seg(S, p.a, p.b) * 6; k = Math.min(5, Math.floor(f)); u = f - k; q = seg(u, .5, 1); e = io(q); a = OP[k]; y = G.win.y;
      pane(0, -X.w * 2, -.1, AS + .1, 2, 1); photo('a', a[0], G.win.x, y, a[1], a[2] - .03 + .06 * u + .006 * Math.sin(clock * .5), a[3], 1);
      if (q > 0) { if (k < 5) { b = OP[k + 1]; photo('b', b[0], G.win.x, y, b[1], b[2] - .03 - .06 * (1 - q), b[3], 1); } else { shop('b', 0, 0); for (i = 0; i < 4; i++) X.nb[i] = X.rb[i]; } X.v = q; }
      X.xw = k === 4 ? ease(seg(u, 0, .3)) : k === 3 ? 0 : 1; plate(k + 1, k + 2, ease(seg(q, .1, .9)), G.win.x, y, G.win.s * (k === 5 ? 1 - ease(seg(q, .1, .6)) : 1 - .10 * Math.sin(PI * e)), G.win.s * .036, 0); if (k === 5 && q > .59) X.x[2] = 0;
      x = G.strip + (k === 5 ? ease(seg(q, .25, 1)) * (h - G.strip + .02) : 0); G.sink = x - G.strip; if (x < h + .02) pane(1, -.1, x, AS + .1, 2, 0, .88, 1); return true;
    }
    /* four reasons: the doors of the shop slide */
    p = G.why; z = off(p);
    if (S < p.e) {
      f = seg(S, p.a, p.b); u = steps(f, 4, .5); y = S > p.b ? h + z : 2; e = ease(seg(S, p.a - H * .42, p.a)); pane(0, -X.w * 2, S > p.b ? z - .012 : -.1, AS + .1, y, 1); shop('a', u, S > p.b ? z : 0, seg(S, G.ride.b, p.a));
      if (t) {
        pane(1, -.1, z - .012, AS + .1, y, 0, .86, 1); x = G.wtop + z; g = 0; for (i = 0; i < 4; i++) { a = 1 - Math.min(1, Math.abs(u - i)); n = G.wsum - G.wps[i]; q = x + G.bar + G.wps[i] * a; g += a * (q + n * a * .5); if (a * n > .05) pane(2 + i, G.gut, q, AS - G.gut - (CW - G.vw) / CH, q + a * n, 1 - ease(a * e), 0, 0, Math.min(.028, a * n * .5)); x += G.bar + a * G.wsum; }
        shop('a', u, g - .5, seg(S, G.ride.b, p.a));
      } else {
        x = G.hw; for (i = 0; i < 4; i++) { a = 1 - Math.min(1, Math.abs(u - i)); q = mix(G.nw, G.ww, a); pane(1 + i, x, z - .012, i < 3 ? x + q : AS + .1, y, 1 - ease(a) * e); x += q; }
        pane(5, G.hw, G.et + z, AS + .1, y, 0, .80, 1); pane(6, -.1, z - .012, G.hw, y, 0, .74, 1);
        k = Math.min(3, Math.floor(u)); q = [6, 8, 3, 2]; plate(q[k], q[Math.min(3, k + 1)], ease(seg(u - k, .08, .92)), G.hx, G.hy + z, G.hs * (1 - .08 * Math.sin(PI * (u - k))), G.hs * .040, .10, .25);
      } return true;
    }
    /* packages: one ribbed sheet, the clear plate lies on the one you look at */
    y = G.rail.y - S / CH;
    if (y < h + .1 && y + G.rail.h > -.1) {
      pane(0, t ? -.1 : G.rail.x, y, t ? AS + .1 : G.rail.x + G.rail.w, y + G.rail.h, 1, .70, 0, t ? 0 : .046); photo('a', 'satin', AS / 2, y + G.rail.h / 2, t ? 1.1 : 1.15, .52 + .02 * Math.sin(clock * .25), .5);
      X.xb[0] = T.w / 2 + (t ? 0 : .010); X.xb[1] = G.rail.h / 2 + (t ? -.012 : .018); X.xb[2] = .046; plate(0, 0, 0, T.x, y + G.rail.h / 2, 1, t ? .018 : .021, .90, .22); return true;
    }
    /* the end: the lens rolls over the last line; the name of Aghaz is cut from clear glass */
    y = G.last.y - S / CH; x = G.wall.y - S / CH; if (y > h + .12 || (y + G.last.h < -.12 && x > h + .1)) return false;
    X.y[0] = x - .02; words('s', G.last, y); X.mi = 1; if (y + G.last.h > -.1) lens(G.last, y, t ? .078 : .150, 1);
    if (x < h + .1) { pane(0, -X.w * 2, x, AS + .1, 3, 1); photo('a', 'cotton', AS / 2 + .02 * Math.sin(clock * .3), x + G.wall.h * .5, t ? .95 : AS * .92, .55, .52); plate(10, 10, 0, G.word.x + G.word.w / 2, G.word.y + G.word.h / 2 - S / CH, G.word.w, G.word.w * .0105, 0); } return true;
  }
  var LOOK = [.12, .42, .66, .88];
  function shop(s, u, z, e) {
    var k = Math.min(2, Math.floor(u)), n; e = ease(e || 0);
    if (!G.t) { photo(s, 'shop', mix(AS, G.hw + AS, e) / 2 + .012 * Math.sin(clock * .35), mix(.5, .425, e) + z, mix(Math.max(1.04, AS * .59), Math.max(.90, (AS - G.hw) * .635), e), .5 + (u - 1.5) * .012 * e, mix(.5, .47, e)); return; }
    photo(s, 'shop', AS / 2, .5 + z * e, mix(1.08, .62, e), mix(LOOK[k], LOOK[k + 1], ease(u - k)), .5); n = X['r' + s]; n[0] = clamp(n[0], AS + .02 - 1 / n[2], -.02);
  }

  /* ---------------------------------------------------------------- the words follow the same place */
  var seen = -1;
  function flow() {
    var f, u, g, i, x, a; put(tubeB, 'transform', T3(0, S / G.max * G.tube)); if (calm) return;
    f = S / G.hero.b; cls(heroPin, 'is-over', f > .46);
    if (f > .4 && f < 1.3) { g = 1 - ease(seg(f, .53, .92)); caps.forEach(function (e, i) { var c = G.t ? i % 2 * 2 - 1 : i % 3 - 1; put(e, 'transform', T3(-c * g * G.vw * .16, 0)); }); }
    if (S > G.feats.a - G.H * 1.2 && S < G.ride.a + G.H) {
      f = seg(S, G.feats.a, G.feats.b); u = steps(seg(f, 0, .9), 9, .5); pick(cards, Math.round(u)); pick(rows, Math.round(u)); put(thumb, 'transform', T3(0, u * G.rh)); g = seg(f, .905, 1); put(slab, 'transform', T3((G.sx || 0) * CH, (G.sy || 0) * CH)); put(slab, 'opacity', (1 - seg(g, .02, .22)).toFixed(3)); put(slab, 'visibility', g > .22 ? 'hidden' : 'visible');
    }
    if (S > G.ride.a - G.H && S < G.why.a) {
      f = seg(S, G.ride.a, G.ride.b) * 6; pick(stops, clamp(Math.floor(f + .24), 0, 5)); x = clamp(mix(.03, 1, seg(f, 0, 5.3)), 0, 1); put(fill, 'transform', G.t ? T3(0, (x - 1) * G.fw.height) : T3((x - 1) * G.fw.width, 0)); put(strip, 'transform', T3(0, S > G.ride.a ? (G.sink || 0) * CH : 0)); put(strip, 'visibility', S >= G.ride.b - 1 ? 'hidden' : 'visible');
    }
    if (S > G.ride.b - G.H * .5 && S < G.why.e) {
      f = seg(S, G.why.a, G.why.b); u = steps(f, 4, .5); pick(whys, Math.round(u)); x = G.t ? G.wtop : G.hw; for (i = 0; i < 4; i++) { a = 1 - Math.min(1, Math.abs(u - i)); if (G.t) { put(whys[i], 'transform', T3(0, x * CH)); put(whyP[i], 'opacity', ease(seg(a, .74, .98)).toFixed(3)); x += G.bar + a * G.wsum; } else { put(whys[i], 'transform', T3(x * CH, 0)); x += mix(G.nw, G.ww, a); } }
    }
  }

  /* ---------------------------------------------------------------- one clock for everything */
  var lenis = null, last = 0, raf = 0, idle = 0, bad = 0, good = 0, shown = false, quiet = 0;
  if (!calm && fine && W.Lenis) lenis = new Lenis({ lerp: .1, wheelMultiplier: 1, anchors: true, autoRaf: false });
  function show(on) { if (on !== shown) { shown = on; cv.classList.toggle('on', on); } }
  function frame(force) { var on = gl ? state() : false; if (S !== seen || intro.on || force) { seen = S; flow(); } if (on) draw(); show(on); return on; }
  function tick(now) {
    raf = 0; var dt = clamp(last ? (now - last) / 1000 : .016, .001, .05), real = now - last; last = now; if (lenis) lenis.raf(now);
    var y = lenis ? lenis.scroll : W.scrollY, moves = Math.abs(y - S) > .05; S = clamp(y, 0, G.max + 200); quiet = moves || Q.tp ? 0 : quiet + dt; clock += dt * (1 - .85 * seg(quiet, 25, 32));
    if (intro.run) intro.step(dt);
    if (T.go) { var k = 1 - Math.exp(-dt * 10), x = T.x; T.x += (T.tx - T.x) * k; T.w += (T.tw - T.w) * k; if (Math.abs(T.tx - T.x) < .0002) { T.x = T.tx; T.w = T.tw; T.go = false; } }
    var c = Math.min(1, dt * 14); Q.x += (Q.tx - Q.x) * c; Q.y += (Q.ty - Q.y) * c; Q.p += (Q.tp - Q.p) * Math.min(1, dt * 6); if (Q.p < .002) Q.p = 0;
    if (J.on) { c = 1 - Math.exp(-dt * 5.5); J.x += (J.tx - J.x) * c; J.y += (J.ty - J.y) * c; }
    var on = frame(false);
    /* a slow machine gets a smaller picture of the glass, never fewer frames */
    if (on && !intro.on && real < 200) { if (real > 23) { bad++; good = 0; } else if (++good > 30) bad = 0; if (bad > 26 && slow > .45) { slow *= .8; bad = 0; scale(); draw(); } }
    idle = on || moves || T.go ? 0 : idle + 1; if (lenis || idle < 30) wake();
  }
  function wake() { if (!raf && live) raf = requestAnimationFrame(tick); }

  /* ---------------------------------------------------------------- the refresh: colours and letters broken by the ribs, then the panes sink and the title stands clear */
  var intro = {
    on: false, run: false, t: 0, rate: 1, end: 3.05,
    isActive: function () { return intro.on; }, time: function (t) { if (t === undefined || !G.hero) return intro.t; intro.t = t; clock = 2 + t; J.on = false; root.classList.toggle('is-in', t > 2.1); frame(true); }, play: function () { intro.run = true; }, pause: function () { intro.run = false; }, fast: function () { intro.rate = 2.6; },
    step: function (dt) { intro.t += dt * intro.rate; if (intro.t > 2.1) root.classList.add('is-in'); if (intro.t > intro.end) settle(); }
  };
  function settle() { drop(); intro.on = intro.run = false; root.classList.add('is-in', 'is-lit', 'is-done'); if (lenis) lenis.start(); live = true; seen = -1; rest(); warm(); wake(); W.__ready = true; }
  var moved = 0;
  function warm() { var q = $$('img[loading=lazy]'); (function next() { if (performance.now() - moved < 220) { setTimeout(next, 240); return; } var i = q.shift(); if (!i) return; i.loading = 'eager'; (i.decode ? i.decode().catch(function () {}) : Promise.resolve()).then(function () { setTimeout(next, 16); }); })(); }
  /* the other photos come in while the opening plays; until then their tiny soft copies stand behind the ribs */
  function more() {
    var s = d.createElement('script'); s.src = 'assets/m5-rest' + (W.G5S || '') + '.js'; s.onload = function () {
      var r = W.G5R; later.push(function () { if (gl) shapeOf(r.logo); }); ['rolls', 'rack', 'pack', 'parcels', 'courier', 'hand', 'cash', 'shop', 'satin', 'cotton'].reduce(function (p, k) { return p.then(function () { return bitmap(r[k]); }).then(function (b) { later.push(function () { if (gl) { load(k, b, 0, TX[k] && TX[k].ar); if (b.close) b.close(); } }); if (later.length < 3) setTimeout(rest, 20); }); }, Promise.resolve()).then(function () { W.__full = true; });
    }; d.head.appendChild(s);
  }

  /* ---------------------------------------------------------------- things to press */
  (function () {
    var sw = $$('button[data-tone]', room), cur = 'navy', base = $('[data-page]'), view = $('[data-view]'), tint = $('[data-tint]'), run = null;
    function done() { if (!run) return; var r = run; run = null; base.setAttribute('data-t', r.k); r.el.remove(); tint.style.visibility = 'hidden'; r.a.forEach(function (a) { a.cancel(); }); }
    sw.forEach(function (b) { b.addEventListener('click', function () {
      var k = b.getAttribute('data-tone'); if (k === cur) return; cur = k; room.setAttribute('data-tone', k); sw.forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); done();
      if (calm || !base.animate) { base.setAttribute('data-t', k); return; }
      var n = base.cloneNode(true), w = view.clientWidth, tw = tint.offsetWidth, tm = { duration: 1150, easing: 'cubic-bezier(.5,.05,.25,1)', fill: 'both' }; n.removeAttribute('data-page'); n.setAttribute('data-t', k); n.classList.add('is-new'); $$('img', n).forEach(function (i) { i.loading = 'eager'; i.decoding = 'sync'; }); view.appendChild(n); tint.style.setProperty('--nc', b.style.getPropertyValue('--c')); tint.style.visibility = 'visible';
      run = { k: k, el: n, a: [tint.animate([{ transform: T3(-tw * 1.05, 0) }, { transform: T3(w + tw * .05, 0) }], tm), n.animate([{ clipPath: 'inset(0 ' + (w + tw * .55) + 'px 0 0)' }, { clipPath: 'inset(0 ' + (-tw * .55) + 'px 0 0)' }], tm)] }; run.a[0].onfinish = done;
    }); });
    $$('[data-seg]', room).forEach(function (e) { var bs = $$('button', e); bs.forEach(function (b, k) { b.addEventListener('click', function () { e.setAttribute('data-at', k); room.setAttribute('data-' + e.getAttribute('data-seg'), b.getAttribute('data-v')); bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); }); }); });
  })();
  var now = 2, back = 0;
  function layOn(k, hard) { now = k; pks.forEach(function (e, j) { cls(e, 'is-on', j === k); }); T.tx = G.t ? G.vw / 2 / CH : G.pk[k].x; T.tw = G.pk[k].w; if (hard) { T.x = T.tx; T.w = T.tw; } else { T.go = true; wake(); } }
  (function () {
    pks.forEach(function (e, k) { ['pointerenter', 'focusin'].forEach(function (n) { e.addEventListener(n, function (v) { if (G.t || (n === 'pointerenter' && v.pointerType === 'touch')) return; clearTimeout(back); layOn(k); }); }); });
    rail.addEventListener('pointerleave', function () { if (G.t) return; clearTimeout(back); back = setTimeout(function () { if (!rail.contains(d.activeElement)) layOn(2); }, 700); });
    rail.addEventListener('scroll', function () { if (!G.t) return; var m = rail.scrollLeft + G.vw / 2, b = 0, n = 1e9; G.pk.forEach(function (p, k) { var x = Math.abs(p.ox + p.ow / 2 - m); if (x < n) { n = x; b = k; } }); if (b !== now) layOn(b); }, { passive: true });
    var sg = $('[data-period]'), bs = $$('button', sg);
    bs.forEach(function (b, i) { b.addEventListener('click', function () {
      var v = b.getAttribute('data-v'); sg.setAttribute('data-at', i); bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      $$('.pk__p').forEach(function (p) { var on = p.getAttribute('data-p') === v; p.classList.toggle('on', on); if (on) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true'); });
      $$('[data-href]').forEach(function (a) { a.href = a.getAttribute('data-href') + '&period=' + v; });
    }); });
  })();
  (function () {
    var t = $$('[data-tabs] [role=tab]'), bar = $('[data-tabline]');
    function go(b, f) { t.forEach(function (o, i) { var on = o === b, p = d.getElementById(o.getAttribute('aria-controls')); o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; p.hidden = !on; if (on) { bar.style.transform = G.t ? 'translateX(' + i * 100 + '%)' : 'translateY(' + i * 100 + '%)'; if (!calm && p.animate) p.animate([{ opacity: 0, transform: 'translateX(20px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.75,.2,1)' }); } }); if (f) b.focus(); }
    t.forEach(function (b, i) { b.addEventListener('click', function () { go(b); }); b.addEventListener('keydown', function (e) { var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); go(t[(i + k + t.length) % t.length], true); } }); });
  })();
  var menu = $('[data-menu]'), sheet = $('[data-sheet]'), shut = 0;
  $$('a', sheet).forEach(function (a, i) { a.style.setProperty('--i', i); });
  menu.addEventListener('click', function () {
    var o = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', o); menu.setAttribute('aria-label', o ? 'Close' : 'Menu'); clearTimeout(shut); if (lenis) lenis[o ? 'stop' : 'start'](); root.style.overflow = o ? 'hidden' : '';
    if (o) { sheet.hidden = false; void sheet.offsetWidth; sheet.classList.add('on'); } else { sheet.classList.remove('on'); shut = setTimeout(function () { sheet.hidden = true; }, calm ? 0 : 600); }
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) { menu.click(); menu.focus(); } });
  if (fine && !calm) {
    W.addEventListener('pointermove', function (e) { Q.tx = e.clientX / CH; Q.ty = e.clientY / CH; if (Q.p < .02) { Q.x = Q.tx; Q.y = Q.ty; } Q.tp = 1; clearTimeout(Q.w); Q.w = setTimeout(function () { Q.tp = 0; }, 1600); wake(); }, { passive: true });
    d.addEventListener('pointerleave', function () { Q.tp = 0; });
  }
  /* keyboard: whatever gets the focus comes into view, also while the page is still moving */
  d.addEventListener('focusin', function (e) {
    var x = e.target, r; if (!lenis || !x.matches(':focus-visible') || x.closest('.pin,header,.head')) return;
    r = x.getBoundingClientRect(); if (lenis.isScrolling || r.top < 90 || r.bottom > W.innerHeight - 30) lenis.scrollTo(W.scrollY + r.top + r.height / 2 - W.innerHeight * .5, { immediate: true, force: true });
  });
  caps.forEach(function (e) { e.addEventListener('focusin', function () { if (!calm && e.querySelector('a').matches(':focus-visible')) goTo(G.hero.b); }); });
  function goTo(y) { if (lenis) lenis.scrollTo(y, { duration: 1 }); else W.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); }
  rows.forEach(function (r, k) { r.addEventListener('focusin', function () { if (calm || !$('a', r).matches(':focus-visible')) return; goTo(G.feats.a + (k + .22) / 9 * .9 * (G.feats.b - G.feats.a)); }); });

  /* ---------------------------------------------------------------- start */
  W.__intro = intro; W.__lenis = lenis;
  W.__go = function (id, f) { var p = G[id], y = p.b > p.a ? mix(p.a, p.b, f) : p.y * CH - G.H + f * (p.h * CH + G.H); y = clamp(y, 0, G.max); if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else W.scrollTo(0, y); };
  function again() { measure(); layOn(now, true); if (G.t && !again.r) { again.r = true; rail.scrollLeft = G.pk[2].ox + G.pk[2].ow / 2 - G.vw / 2; } seen = -1; if (live || calm) { S = lenis ? lenis.scroll : W.scrollY; J.on = false; frame(true); if (later.length) rest(); } }
  /* the picture the page waited behind gives way to the live one */
  function open(ms) {
    if (!lead) return; lead.style.pointerEvents = 'none';
    try { lead.animate([{ opacity: 0 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }).onfinish = drop; } catch (e) { drop(); }
  }
  function nogl() { root.classList.add('nogl', 'calm'); root.classList.remove('live'); drop(); calm = true; }
  var ok = !calm && boot(); if (!ok) nogl();
  function begin() {
    if (begin.on) return; begin.on = true;
    if (ok && !gl.getProgramParameter(PR.p.p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(PR.p.p)); gl = null; ok = false; nogl(); }
    again();
    if (calm) { root.classList.add('is-in', 'is-lit', 'is-done'); stops.concat(whys, rows, cards).forEach(function (e) { e.classList.add('on'); }); if (!G.t) { var x = G.hw; [0, 1, 0, 0].forEach(function (a, i) { whys[i].style.transform = T3(x * CH, 0); cls(whys[i], 'on', !!a); whys[i].classList.toggle('on', !!a); x += a ? G.ww : G.nw; }); } fill.style.transform = 'none'; frame(true); W.__ready = true; W.addEventListener('scroll', function () { S = W.scrollY; frame(true); }, { passive: true }); if (jump) jump.scrollIntoView(); return; }
    if (still || jump) { more(); settle(); if (jump) { if (lenis) lenis.resize(); goTo(jump.getBoundingClientRect().top + W.scrollY); } return; }
    if (lenis) lenis.stop(); intro.on = true; live = true; intro.time(0); root.classList.add('is-lit');
    requestAnimationFrame(function () { requestAnimationFrame(function () { performance.mark('go'); last = 0; intro.play(); open(300); wake(); setTimeout(rest, 250); more(); }); });
  }
  /* the program is compiled in the background; the first photo and the letters come in meanwhile */
  Promise.all(['680 40px Flex', '420 17px Flex'].map(function (f) { return Promise.race([Promise.resolve(d.fonts.load(f)).catch(function () {}), new Promise(function (r) { setTimeout(r, 4500); })]); }).concat(ok ? [
    Promise.all(Object.keys(W.G5T).map(function (k) { var i = new Image(); i.src = W.G5T[k][0]; return i.decode().then(function () { load(k, i, 0, W.G5T[k][1]); }); })).then(function () { var c = d.createElement('canvas'); c.width = c.height = 1; load('none', c); return bitmap(W.G5H.bazaar); }).then(function (b) { load('bazaar', b, 0, W.G5T.bazaar[1]); }),
    new Promise(function (r) { (function look() { if (has('p')) { performance.mark('glass'); r(); } else setTimeout(look, 12); })(); })] : [])).then(begin); setTimeout(begin, 9000);
  ['wheel', 'touchmove', 'keydown'].forEach(function (n) { W.addEventListener(n, function () { if (intro.on) intro.fast(); }, { passive: true }); });
  W.addEventListener('scroll', function () { moved = performance.now(); idle = 0; wake(); }, { passive: true });
  var lw = root.clientWidth, lh = W.innerHeight, tm = 0;
  W.addEventListener('resize', function () { var w = root.clientWidth, h = W.innerHeight; if (w === lw && !fine && Math.abs(h - lh) < 160) return; lw = w; lh = h; clearTimeout(tm); tm = setTimeout(again, 60); });
  W.addEventListener('load', function () { if (begin.on && !intro.on) again(); });
  if (W.ResizeObserver) { var first = true; new ResizeObserver(function () { if (first) { first = false; return; } if (live && !intro.on) { clearTimeout(tm); tm = setTimeout(again, 40); } }).observe($('.asks')); }
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gl = null; show(false); });
  cv.addEventListener('webglcontextrestored', function () { location.reload(); });
})();
