/* Mockup 6 - Kaleidoscope: real goods in star tiles, photos that unfold tile by tile, a cross of mirrors, a painted ring (WebGL2). Everything follows the scroll. */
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

  /* ---------------------------------------------------------------- the mirrors. Lengths are device pixels */
  var VS = '#version 300 es\nuniform vec4 Z;uniform vec2 R;in vec2 a;void main(){vec2 p=mix(Z.xy,Z.zw,a)/R;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}';
  var HEAD = `#version 300 es
precision highp float;
uniform vec2 R;out vec4 o;
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 fold(vec2 p){p=abs(p);return p.y>p.x?p.yx:p;}
float star(vec2 p,float h){p=abs(p);return min(max(p.x,p.y),(p.x+p.y)*.70711)-h;}
float hash(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
`;
  /* stars and crosses: every tile has its own size, turns while it shrinks, and shows its goods in 8 mirrors */
  var LAT = `uniform vec2 O;uniform float L,Gr;uniform vec4 F;
bool st;vec2 l,c,i;float h;
void lat(vec2 P){vec2 p=P-O;h=L*.353553;i=floor(p/L+.5);c=i*L;l=p-c;st=star(l,h)<0.;if(!st){i=floor(p/L);c=(i+.5)*L;l=p-c;}c+=O;}
float tile(vec2 m){return st?star(m,h):max(-star(abs(m)-L*.5,h),max(abs(m.x),abs(m.y))-L*.5);}
float line(vec2 g){return min(1.,1.07*smoothstep(0.,1.,(dot(F.xy,g)-F.z)/F.w));}
`;
  var FW = HEAD + LAT + `uniform vec2 Vk,Vo;uniform float V,Wd,Wv;uniform vec3 Pt,Es;uniform vec4 Ca,Cb,Cc,Cd,E,Wh;uniform sampler2D A,B,C,D;
vec3 goods(bool nx,vec2 m,float s){
  vec2 f;if(Wd>.786){float a=abs(atan(m.y,m.x));a=Wd-abs(mod(a,2.*Wd)-Wd);f=length(m)*vec2(cos(a),sin(a))/L;}else f=fold(m)/L;
  vec4 k=nx?(st?Cc:Cd):(st?Ca:Cb);vec2 u=k.xy+ro(k.w)*f*k.z;float v=log2(Es.y*k.z/(L*s))-.25;
  return (nx?(st?textureLod(C,u,v).rgb:textureLod(D,u,v).rgb):(st?textureLod(A,u,v).rgb:textureLod(B,u,v).rgb))*(.965+.07*hash(i+(st?7.3:41.7)));
}
void main(){
  vec2 P=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);lat(P);float w=1.;
  if(E.z>0.){vec2 q=abs(c-E.xy)/E.zw;w=smoothstep(1.,1.+Es.x,pow(pow(q.x,3.)+pow(q.y,3.),.33333));}
  w=min(w,line(c));
  if(Pt.z>0.){vec2 q=(c-Pt.xy)/(L*1.5);w+=Pt.z*exp(-dot(q,q))*((1.-w)*.75*smoothstep(.02,.3,w)-.20*smoothstep(.9,1.,w));}
  if(w<.03){o=vec4(0.);return;}
  float q=clamp(V*(1.+Vk.y)-Vk.y*distance(c,Vo)/Vk.x,0.,1.);bool wh=false,ap=false;
  if(Wv>0.&&st&&i.x>=Wh.x&&i.x<=Wh.z&&i.y>=Wh.y&&i.y<=Wh.w){vec2 n=Wh.zw-Wh.xy,u=i-Wh.xy;q=clamp(Wv*1.9-.9*(u.x+u.y*1.6)/(n.x+n.y*1.6),0.,1.);wh=true;ap=i==Wh.zw;}
  vec2 m=ro((1.-w)*1.2)*l/w;float dd=tile(m)*w+Gr*.5,al=smoothstep(.6,-.6,dd),gd=smoothstep(.55,.95,w)*Es.z;
  vec3 z=q<1.?goods(false,m,w):vec3(1.);
  if(q>0.){ /* the next goods grow over the old ones, tile by tile: the wall is never empty */
    float s=.02+.98*smoothstep(0.,1.,q),b=smoothstep(0.,.06,q);vec2 n=ro((s-1.)*1.2)*m/s;float dn=tile(n)*s*w,an=b*smoothstep(.6,-.6,dn+Gr*.5);z=mix(z,vec3(1.),b*smoothstep(.6,-.6,dn-Gr*.35));
    if(an>0.){vec3 y;if(wh){y=ap?vec3(.114,.231,.608):vec3(1.);y=mix(y,ap?vec3(1.):vec3(.114,.231,.608),smoothstep(Gr*.34,Gr*.12,abs(dn+Gr*2.4))*.95);}else y=goods(true,n,w*s);z=mix(z,y,an);}
  }
  o=vec4(mix(vec3(1.)*gd,z,al),max(al,gd));
}`;
  /* a photo grows out of its tiles: first every tile shows its own part in mirrors, then the mirrors open */
  var FP = HEAD + LAT + `uniform vec4 Ra,Rb;uniform float T,Aa;uniform vec2 To,Tk;uniform sampler2D A,B;
void main(){
  vec2 P=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);lat(P);float w=line(c);if(w<.03){o=vec4(0.);return;}
  vec4 z=vec4(0.);if(Aa>.5&&T<1.)z=vec4(texture(A,(P-Ra.xy)*Ra.zw).rgb,1.);
  if(T>=1.)z=vec4(texture(B,(P-Rb.xy)*Rb.zw).rgb,1.);
  else if(T>0.){
    float q=clamp(T*(1.+Tk.y)-Tk.y*distance(c,To)/Tk.x,0.,1.),s=smoothstep(0.,.5,q),f=smoothstep(.45,1.,q);
    if(s>.02){vec2 m=ro((1.-s)*1.2)*l/s;float g=1.-smoothstep(.72,1.,q),dd=tile(m)*s+Gr*.5*g,al=max(smoothstep(.6,-.6,dd),smoothstep(.93,1.,q)),wg=smoothstep(.36,.5,q)*g;
      vec3 b=textureLod(B,(c+mix(fold(l),l,f)-Rb.xy)*Rb.zw,.4).rgb;z=mix(vec4(mix(z.rgb,vec3(1.),wg),max(z.a,wg)),vec4(b,1.),al);}
  }
  float al=1.;if(w<.999){vec2 m=ro((1.-w)*1.2)*l/w;al=smoothstep(.6,-.6,tile(m)*w+Gr*.5*min(1.,(1.-w)*9.));}
  o=z*al;
}`;
  /* four panes of mirrors around a white cross; one of them opens to its true photo, one turns white for the words */
  var FC = HEAD + `uniform vec2 X;uniform float L,Gp,Bw,Yb,Gr,Sp;uniform vec4 Fo,Wq,Q0,Q1,Q2,Q3,K0,K1,K2,K3;uniform sampler2D A,B,C,D,E,F,G,H;
vec3 tx(int k,vec2 u,float v){return k==0?textureLod(A,u,v).rgb:k==1?textureLod(B,u,v).rgb:k==2?textureLod(C,u,v).rgb:textureLod(D,u,v).rgb;}
vec3 gx(int k,vec2 u,float v){return k==0?textureLod(E,u,v).rgb:k==1?textureLod(F,u,v).rgb:k==2?textureLod(G,u,v).rgb:textureLod(H,u,v).rgb;}
void main(){
  vec2 P=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),q=P-X,g=abs(q)-Gp;float e=min(g.x,g.y);if(e<-Bw-.6||P.y>Yb){o=vec4(0.);return;}if(e<-.6){o=vec4(smoothstep(-.6,.6,e+Bw));return;}
  int k=q.y<0.?(q.x<0.?0:1):(q.x<0.?3:2);vec4 r=k==0?Q0:k==1?Q1:k==2?Q2:Q3,p=k==0?K0:k==1?K1:k==2?K2:K3;
  vec2 i=floor(max(g,0.)/L),c=X+sign(q)*(Gp+(i+.5)*L),l=P-c;float D=length((i+.5)*L)/Sp;
  vec2 f=fold(l)/L;vec3 z=gx(k,p.xy+ro(p.w)*f*p.z,log2(1024.*p.z/L)-.25)*(.965+.07*hash(i+float(k)*13.7));
  float a=max(abs(l.x),abs(l.y))-L*.5;z=mix(vec3(1.),z,smoothstep(0.,-1.2,a+Gr*.22));
  float t=clamp(Fo[k]*1.8-.8*D,0.,1.);
  if(t>0.){float s=smoothstep(0.,.55,t),u=smoothstep(.45,1.,t);float al=t>=1.?1.:smoothstep(.7,-.7,star(l,s*L*.52));if(al>0.)z=mix(z,tx(k,(c+mix(fold(l),l,u)-r.xy)*r.zw,.3),al);}
  t=clamp(Wq[k]*1.8-.8*D,0.,1.);if(t>0.)z=mix(z,vec3(1.),t>=1.?1.:smoothstep(.7,-.7,star(l,t*L*.52)));
  o=vec4(mix(vec3(1.),z,smoothstep(-.6,.6,e)),1.);
}`;
  /* the painted ring with a white star in the middle */
  var FR = HEAD + `uniform vec4 M;uniform vec3 Mt;uniform vec2 Mc;uniform float Gr;uniform sampler2D A;
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)-M.xy;float n=16.,r=length(p),w=3.14159265/n,a=abs(mod(atan(p.y,p.x)+Mt.x,2.*w)-w);vec2 q=r*vec2(cos(a),sin(a)),v0=vec2(.86,0.),v1=vec2(cos(w),sin(w)),e=v1-v0,nn=normalize(vec2(e.y,-e.x));
  float d=dot(q-v0*M.z,nn),al=M.z>0.?smoothstep(-.7,.7,d):1.;if(al<=0.){o=vec4(0.);return;}
  vec2 u=Mc+ro(Mt.y)*(q/M.w)*Mt.z;vec3 z=textureLod(A,u,log2(1024.*Mt.z/M.w)-.2).rgb;
  float s=M.w*.36;if(M.z>0.)z=mix(z,vec3(1.),smoothstep(Gr*.75,Gr*.35,abs(d-Gr*3.2)));z=mix(z,vec3(1.),smoothstep(Gr*.75,Gr*.35,abs(d-s)));
  o=vec4(z*al,al);
}`;
  /* the title: two mirrors around the letters open like a fan */
  var FT = HEAD + `uniform vec4 Tt,Tr;uniform sampler2D A;uniform float Ta;
void main(){
  vec2 p=ro(Tt.w)*(vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)-Tr.xy)/Tt.z;float r=length(p),s=p.x<0.?-1.:1.,w=Tt.x,a=atan(p.y,abs(p.x)),t=mod(a+w,4.*w),k=t<2.*w?t-w:3.*w-t;
  vec2 u=r*vec2(s*cos(k),sin(k))/Tr.zw+.5;float m=u.x<0.||u.x>1.||u.y<0.||u.y>1.?0.:textureLod(A,u,Tt.y).r;m*=Ta;o=vec4(vec3(.110,.039,.063)*m,m);
}`;

  var cv = $('[data-tiles]'), gl = null, PR = {}, TX = {}, CW = 0, CH = 1, K = 1, slow = 1, par = null;
  function boot() {
    try { gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
    if (!gl) return false; par = gl.getExtension('KHR_parallel_shader_compile');
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    [['w', FW], ['t', FT], ['p', FP], ['c', FC], ['r', FR]].forEach(function (k) { var P = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, k[1]]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(P, o); }); gl.bindAttribLocation(P, 0, 'a'); gl.linkProgram(P); PR[k[0]] = { p: P, l: {}, ok: false }; });
    return true;
  }
  /* true as soon as the browser has a program ready; never waits for it */
  function has(k) { var P = PR[k]; if (!P.ok && (!par || gl.getProgramParameter(P.p, par.COMPLETION_STATUS_KHR))) { P.ok = true; P.good = gl.getProgramParameter(P.p, gl.LINK_STATUS); if (!P.good) console.error(k, gl.getProgramInfoLog(P.p), gl.getAttachedShaders(P.p).map(function (s) { return gl.getShaderInfoLog(s); }).join('')); } return P.ok && P.good; }
  function load(name, src, clip) {
    var o = TX[name] || (TX[name] = { t: gl.createTexture() }), T = gl.TEXTURE_2D, w = clip ? gl.CLAMP_TO_EDGE : gl.MIRRORED_REPEAT; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, o.t); gl.texImage2D(T, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(T);
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, w); gl.texParameteri(T, gl.TEXTURE_WRAP_T, w);
    o.ar = src.width / src.height; o.px = src.width; return o;
  }
  function bitmap(uri) { return fetch(uri).then(function (r) { return r.blob(); }).then(function (b) { return createImageBitmap(b); }).catch(function () { var i = new Image(); i.src = uri; return i.decode().then(function () { return i; }); }); }
  /* the title as a picture the mirrors can turn */
  function letters(box) {
    var vb = box.el.viewBox.baseVal, k = Math.min(W.devicePixelRatio || 1, 1.6), w = Math.max(2, Math.round(box.w * k)), h = Math.max(2, Math.round(box.h * k)), c = d.createElement('canvas'), x = c.getContext('2d'), m = 8; c.width = w + 2 * m; c.height = h + 2 * m; x.fillRect(0, 0, c.width, c.height); x.translate(m, m); x.scale(w / vb.width, h / vb.height); x.fillStyle = '#fff'; x.fill(new Path2D($('path', box.el).getAttribute('d')));
    var o = load('title', c, true); o.w = c.width / k; o.h = c.height / k;
  }
  function use(k, tex, x0, y0, x1, y1) {
    var P = PR[k], g = gl; function L(n) { return P.l[n] === undefined ? (P.l[n] = g.getUniformLocation(P.p, n)) : P.l[n]; } g.useProgram(P.p); if (!P.s) { P.s = true; (k === 'c' ? 'ABCDEFGH' : 'ABCD').split('').forEach(function (n, i) { if (L(n)) g.uniform1i(L(n), i); }); }
    tex.forEach(function (n, i) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, (TX[n] || TX.none).t); });
    g.uniform2f(L('R'), cv.width, cv.height); g.uniform4f(L('Z'), Math.max(0, x0 || 0) * K, Math.max(0, y0 || 0) * K, Math.min(CW, x1 === undefined ? CW : x1) * K, Math.min(CH, y1 === undefined ? CH : y1) * K); return L;
  }
  function quad() { gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

  /* the goods: star (name, middle x, y, size, turn, how far it turns), cross (the same) */
  var HOME = [['pottery', .5, .5, .55, .3, 1], ['silk', .5, .47, .22, 0, .1]];
  var LOOK = [HOME,
    [['flower', .5, .62, .7, .4, 1], ['silk', .5, .17, .22, 0, .1]], [['plate', .5, .5, .62, .2, 1], ['pottery', .3, .3, .42, 1.1, .5]], [['wheel', .5, .5, .95, 0, 1], ['thread', .3, .3, .4, .2, .3]],
    [['silk', .5, .17, .24, 0, .1], ['pottery', .5, .5, .5, .3, 1]], [['pottery', .5, .5, .9, .12, 1], ['pottery', .3, .32, .5, 2.2, .5]], [['spices', .5, .5, .5, .26, 1], ['plate', .3, .5, .4, .2, .4]],
    [['pottery', .5, .5, .55, .3, 1], ['thread', .2, .2, .4, .2, .3]], [['plate', .5, .5, .9, .4, 1], ['silk', .5, .84, .18, 0, .1]], [['pottery', .26, .26, .45, .78, 1], ['silk', .5, .47, .22, 0, .1]]];
  var turn = 0, Q = { x: 0, y: 0, tx: 0, ty: 0, p: 0, tp: 0 }, G = {}, S = 0, live = false, clock = 0;
  var B = {};                          /* what the wall looks like now */
  function base(L, ox, oy) { B.L = L; B.ox = ox; B.oy = oy; B.a = HOME; B.b = null; B.v = 0; B.vo = [CW / 2, CH / 2]; B.vk = [Math.hypot(CW, CH) * .5, 1.1]; B.e = null; B.es = .5; B.f = null; B.wv = 0; B.wh = null; B.gd = 1; B.wd = 0; B.sa = 0; B.ta = 0; B.gr = clamp(L * .028, 2.6, 6); }
  function wall() {
    if (!has('w')) return; var a = B.a, b = B.b || a, L = use('w', [a[0][0], a[1][0], b[0][0], b[1][0]]), g = gl;
    function crop(n, k) { g.uniform4f(L(n), k[1], k[2], n === 'Ca' && B.sa ? B.sa : k[3], k[4] + turn * k[5] + (n === 'Ca' ? B.ta : 0)); } crop('Ca', a[0]); crop('Cb', a[1]); crop('Cc', b[0]); crop('Cd', b[1]);
    g.uniform2f(L('O'), B.ox * K, B.oy * K); g.uniform1f(L('L'), B.L * K); g.uniform1f(L('Gr'), B.gr * K); g.uniform1f(L('Wd'), B.wd); g.uniform1f(L('V'), B.v); g.uniform2f(L('Vo'), B.vo[0] * K, B.vo[1] * K); g.uniform2f(L('Vk'), B.vk[0] * K, B.vk[1]);
    var e = B.e || [0, 0, 0, 0], f = B.f || [0, 0, -1, 1]; g.uniform4f(L('E'), e[0] * K, e[1] * K, e[2] * K, e[3] * K); g.uniform3f(L('Es'), B.es, (TX.pottery || TX.none).px || 1024, B.gd); g.uniform4f(L('F'), f[0], f[1], f[2] * K, f[3] * K); g.uniform1f(L('Wv'), B.wv); if (B.wh) g.uniform4fv(L('Wh'), B.wh); g.uniform3f(L('Pt'), Q.x * K, Q.y * K, Q.p); quad();
  }
  /* photo rect that covers a box, with its own point (fx, fy) as near the middle of the box as possible */
  function cover(n, x0, y0, x1, y1, fx, fy, z) { var ar = (TX[n] || {}).ar || 1, w = x1 - x0, h = y1 - y0, H = Math.max(h, w / ar) * (z || 1), wd = H * ar; return [clamp((x0 + x1) / 2 - fx * wd, x1 - wd, x0), clamp((y0 + y1) / 2 - fy * H, y1 - H, y0), 1 / wd, 1 / H]; }
  function rect(L, n, r) { gl.uniform4f(L(n), r[0] * K, r[1] * K, r[2] / K, r[3] / K); }
  function photo(a, ra, b, rb, t, to, tk, f, l, ox, oy) {
    if (!has('p') || !TX[b]) return; var L = use('p', [a || b, b]), g = gl; rect(L, 'Ra', ra || rb); rect(L, 'Rb', rb); g.uniform1f(L('Aa'), a ? 1 : 0); g.uniform1f(L('T'), t); g.uniform2f(L('To'), to[0] * K, to[1] * K); g.uniform2f(L('Tk'), tk * K, 1.5);
    f = f || [0, 0, -1, 1]; g.uniform4f(L('F'), f[0], f[1], f[2] * K, f[3] * K); g.uniform1f(L('L'), l * K); g.uniform2f(L('O'), ox * K, oy * K); g.uniform1f(L('Gr'), clamp(l * .028, 2.4, 5) * K); quad();
  }
  function ring(cy, hole, big, spin) { if (!has('r')) return; var L = use('r', ['pottery']), g = gl; g.uniform4f(L('M'), CW / 2 * K, cy * K, hole * K, big * K); g.uniform3f(L('Mt'), spin, -.588 + .16 * Math.sin(spin * 1.7), 1); g.uniform2f(L('Mc'), .2, .3); g.uniform1f(L('Gr'), 3.4 * K); quad(); }
  /* e: 0 = a small star of letters, 1 = the title in its place */
  function type(e) {
    if (!has('t') || !TX.title || e <= .004) return; var t = TX.title, b = G.title, L = use('t', ['title']), g = gl, z = Math.max(.02, .55 * out(seg(e, 0, .45)) + .45 * io(seg(e, .36, 1))), y = b.y + b.h / 2;
    g.uniform4f(L('Tt'), mix(PI / 13, PI / 2, io(seg(e, .08, 1))), z < .7 ? .6 : 0, z, 1.1 * (1 - out(e))); g.uniform4f(L('Tr'), (b.x + b.w / 2) * K, mix(G.clear.y, y, io(seg(e, .3, 1))) * K, t.w * K, t.h * K); g.uniform1f(L('Ta'), 1); quad();
  }

  /* ---------------------------------------------------------------- the page: places are measured once, never while it moves */
  var SC = ['hero', 'feats', 'ride', 'why', 'start'], el = {}, pins = {}; SC.forEach(function (n) { el[n] = $('.' + n); pins[n] = $$('.pin', el[n]); });
  var room = $('.room'), packs = $('.packs'), marks = $$('[data-mark]'), worksH = $('[data-worksh]'), feH = $('[data-fh]'), names = $('[data-names]'), nms = $$('[data-nm]'), nmS = nms.map(function (e) { return $('i', e); }), says = $$('[data-say]'), cards = $$('[data-card]'), plaque = $('[data-plaque]'), rideC = $('.ride__c'), stops = $$('[data-stop]'), fill = $('[data-fill]'), whyH = $('[data-whyh]'), heroX = [$('.hero__l'), $('.hero__a')], heroT = $$('.hero__t'), whys = $$('[data-why]'), rail = $('[data-rail]'), pks = $$('[data-pk]'), beads = $$('[data-beads] i'), word = $('[data-word]'), sayBox = $('.says');
  var probe = d.createElement('i'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100vh;height:100svh;visibility:hidden'; d.body.appendChild(probe);
  function rel(e, b) { var r = e.getBoundingClientRect(), q = b ? b.getBoundingClientRect() : { top: -W.scrollY, left: 0 }; return { x: r.left - q.left, y: r.top - q.top, w: r.width, h: r.height, el: e }; }
  function scale() { var m = fine ? 1.25 : 1.5, k = Math.min(W.devicePixelRatio || 1, m, Math.sqrt(2.3e6 / (CW * CH))) * slow, w = Math.round(CW * k), h = Math.round(CH * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } K = w / CW; }
  function measure() {
    var y = W.scrollY, t = G.t = tall.matches, p, H, b, i; CW = root.clientWidth; CH = cv.clientHeight; H = G.H = probe.offsetHeight; if (gl) scale();
    SC.forEach(function (n) { p = el[n].getBoundingClientRect(); var q = pins[n][0].offsetHeight; G[n] = { a: p.top + y, b: Math.max(p.top + y + 1, p.bottom + y - q), e: p.bottom + y }; });
    p = pins.hero[0]; G.title = rel($('[data-big=t' + (t ? 'p' : 'd') + ']'), p); var q1 = rel($('.hero__l'), p), q2 = rel($('.hero__a'), p); b = q2.y + q2.h; G.clear = { x: CW / 2, y: (G.title.y + b) / 2, rx: t ? CW * 1.5 : Math.max(G.title.w, q1.w) / 2 * 1.09, ry: (b - G.title.y) / 2 * (t ? 1.10 : 1.27) };
    G.L1 = t ? clamp(CW * .205, 62, 130) : clamp(Math.min(CW * .1, H * .19), 92, 210); G.o1 = [CW / 2 - 2.5 * G.L1, H * .5 - .5 * G.L1]; if (t) G.o1 = [CW / 2 - G.L1, H * .5 - 1.5 * G.L1];
    p = pins.hero[1]; b = rel(marks[0], p); G.L2 = b.w / .72; G.o2 = [b.x + b.w / 2, b.y + b.h / 2]; G.wh = t ? [0, 0, 2, 3] : [0, 0, 5, 1];
    p = pins.feats[0]; [feH, names].forEach(function (e) { e.style.transform = 'none'; if (e.__s) e.__s.transform = null; }); G.says = rel(sayBox, p); b = rel(feH, p); G.fh = b.w; G.pos = [b.x + b.w / 2]; G.ngap = b.x + b.w + CW * (t ? .5 : .16); names.style.left = G.ngap + 'px'; nms.forEach(function (e) { var r = rel($('h3', e), p); G.pos.push(r.x + r.w / 2); });
    G.L3 = t ? clamp(CW * .19, 60, 110) : clamp(Math.min(CW * .083, H * .158), 84, 170); b = rel(plaque, pins.feats[1]); G.plq = b;
    p = pins.ride[0]; b = rel(rideC, p); G.edge = t ? b.y : b.x + b.w; G.dot = stops.map(function (e) { var r = rel($('i', e), p); return [r.x + r.w / 2, r.y + r.h / 2]; }); G.fw = $('.stops__l').offsetHeight; G.L4 = t ? clamp(CW * .18, 56, 104) : clamp(Math.min(CW * .078, H * .148), 80, 160);
    p = pins.why[0]; G.wc = whys.map(function (e) { return rel(e, p); }); G.L5 = t ? clamp(CW * .2, 62, 116) : clamp(Math.min(CW * .1, H * .19), 90, 210); b = whyH.offsetWidth; G.whw = [whyH.offsetWidth, whyH.offsetHeight]; G.yb = t ? H - G.wc[0].h : CH + 2; var yb = t ? G.yb : H, w = CW, c = G.wc;
    G.X = t ? [[w * .5, yb * .5], [w * .71, yb * .66], [w * .29, yb * .66], [w * .29, yb * .36], [w * .71, yb * .36]] : [[w * .5, H * .5], [w - c[0].w, H - c[0].h], [c[1].w, H - c[1].h], [c[2].w, c[2].h], [w - c[3].w, c[3].h]];
    G.store = rel(room); G.packs = rel(packs); G.rail = rel(rail); G.pk = pks.map(function (e) { var r = e.getBoundingClientRect(), z = rail.getBoundingClientRect(); return { x: r.left - z.left + rail.scrollLeft + r.width / 2, w: r.width }; }); G.mh = $('.pk__m').offsetHeight; G.word = rel(word); G.max = Math.max(1, root.scrollHeight - W.innerHeight);
    G.marks = ['#top', '#features', '#order', '#pakistan', '#store', '#pricing', '#developers', '#questions', '#start'].map(function (s) { return rel($(s)).y; }); if (gl) letters(G.title); sizeMeds(); sizeWord();
  }
  var later = [];
  function rest(sync) { if (!later.length) return; later.shift()(); if (sync) rest(true); else setTimeout(rest, 45); }

  /* ---------------------------------------------------------------- what the mirrors show for a place on the page */
  var OP = [['winter', .74, .56], ['door', .42, .5], ['pack', .52, .56], ['courier', .44, .52], ['hand', .46, .5], ['cash', .46, .46]];
  var OPN = [0, 1, 2, 3], WQ = [2, 3, 0, 1];           /* reason -> the pane that opens, the pane for the words */
  var PN = [['cash', .42, .42], ['shop', .5, .4], ['parcels', .42, .5], ['bazaar', .46, .55]];
  var PT = [['pottery', .5, .5, .62, .3, 1], ['spices', .5, .5, .5, .26, 1], ['plate', .5, .5, .72, .4, 1], ['silk', .5, .42, .7, .6, .05]];   /* goods in the closed panes: name, middle, size, turn */
  var film = { a: $('[data-stage=a] .film'), b: $('[data-stage=b] .film') };
  function stage(s) { if (cv.parentNode !== film[s]) film[s].appendChild(cv); }
  function state() {
    var H = G.H, t = G.t, f, h, e, u, k, q, g, i, x, y, a, b, r; if (!gl) return false; turn = .5 * Math.sin(clock * .13) + S * .00035 + (Q.x / CW - .5) * .3 * Q.p;
    if (S > G.why.e + 60 && S < G.start.a - CH - 60) return false; stage(S > G.why.e + 60 ? 'b' : 'a'); clear();
    /* ---- the opening and the wall of marks */
    if (S < G.feats.a) {
      h = S / G.hero.b; var C = G.clear, o = intro.on ? intro.t : 9;
      if (o < 9) {
        e = io(seg(o, .1, 1.75)); var big = Math.max(CW, H) * 2.5, L = big * Math.pow(G.L1 / big, e), mx0 = Math.max(CW, H), s1 = L * .76 / mx0, s2 = .84 * Math.pow(HOME[0][3] / .84, clamp(Math.log(mx0 / L) / Math.log(mx0 / G.L1), 0, 1)), sa = Math.pow(Math.pow(s1, 8) + Math.pow(s2, 8), .125), n = t ? [1, 1] : [2, 0], fx = mix(CW / 2, G.o1[0] + n[0] * G.L1, e), fy = mix(H * .5, G.o1[1] + n[1] * G.L1, e);
        base(L, fx - n[0] * L, fy - n[1] * L); B.sa = sa; B.ta = 1.9 * (1 - out(o / 2.3)); B.wd = mix(PI, PI / 4, ease(seg(o, .12, 1.05))); if (B.wd < .79) B.wd = 0; B.gd = 0; e = out(seg(o, 1.4, 2.5)); if (e > 0) B.e = [C.x, C.y, C.rx * e, C.ry * e]; B.es = t ? .34 : .28; if (e >= 1) B.sa = 0; wall();
        type(seg(o, 1.6, 2.78)); return true;
      }
      if (h > .02 && h < .24) type(1 - seg(h, .02, .205)); e = ease(seg(h, .20, .44)); base(mix(G.L1, G.L2, e), mix(G.o1[0], G.o2[0], e), mix(G.o1[1], G.o2[1], e)); u = 1 - ease(seg(h, .012, .25)); if (u > 0) B.e = [C.x, C.y, C.rx * u + .1, C.ry * u + .1]; B.es = (t ? .34 : .28) / Math.max(u, .12);
      B.wh = G.wh; B.wv = seg(h, .37, .56) * (1 - seg(h, .87, .985)); y = G.o2[1] - G.L2 * .40; e = ease(seg(h, .33, .45)) * (1 - ease(seg(h, .9, .99))); if (e > 0) B.f = [0, 1, mix(-G.L2, y, e), G.L2 * .34]; wall(); return true;
    }
    /* ---- nine features: the goods in the wall change in a wave */
    if (S < G.ride.a) {
      f = seg(S, G.feats.a, G.feats.b); e = io(seg(f, 0, .055)); g = seg(f, .905, .985); base(mix(G.L2, G.L3, e), mix(G.o2[0], CW / 2 - (t ? 1 : 2.5) * G.L3, e), mix(G.o2[1], H * (t ? .2 : .30) - .5 * G.L3, e));
      u = G.u; k = Math.floor(u); q = u - k; B.a = LOOK[k]; if (q > 0 && k < 9) { B.b = LOOK[k + 1]; B.v = q; } B.vo = [CW / 2, G.plq.y + G.plq.h / 2]; B.vk = [Math.hypot(CW / 2, G.says.y) * 1.02, t ? .7 : 1];
      y = G.says.y + (t ? 6 : -4); x = t ? G.L3 * 1.7 : G.L3 * 1.9; y = mix(mix(H + x + G.L3, y, e), H + x + G.L3, ease(g)); B.f = [0, -1, -y, x]; wall(); return true;
    }
    /* ---- order #1042: the photo of a step grows out of its star */
    if (S < G.why.a) {
      f = seg(S, G.ride.a, G.ride.b); e = ease(seg(f, 0, .05)); u = seg(f, .065, .90) * 6; k = Math.min(5, Math.floor(u)); q = k < 5 ? seg(u - k, .46, 1) : 0; g = ease(seg(f, .885, .955));
      var ed = t ? [0, -1, -(G.edge - 4), G.L4 * 1.5] : [1, 0, G.edge + 4, G.L4 * 2.2], far = t ? H + G.L4 * 3 : -G.L4 * 3.4; ed[2] = t ? -mix(far, G.edge - 4, e) : mix(far, G.edge + 4, e); if (g > 0) ed[2] = t ? -mix(G.edge - 4, H + G.L4 * 2.4, g) : mix(G.edge + 4, -G.L4 * 3, g);
      var l = G.L4, ox = CW - l * .5, oy = H * .5; function shot(k, m) { var n = OP[k], x0 = t ? 0 : G.edge - 10; var a = cover(n[0], x0, 0, CW, t ? G.edge + 6 : CH, n[1], n[2], 1.07 + .03 * m), b, z; if (k < 5 || !g) return a; b = full(); z = Math.pow(b[2] / a[2], g); return [mix(a[0], b[0], (1 / z - 1) / (a[2] / b[2] - 1 || 1)), mix(a[1], b[1], (1 / z - 1) / (a[2] / b[2] - 1 || 1)), a[2] * z, a[3] * z]; }
      if (f < .075 && has('w')) { base(G.L3, CW / 2 - (t ? 1 : 2.5) * G.L3, H * (t ? .2 : .30) - .5 * G.L3); B.a = LOOK[9]; B.f = ed; wall(); }
      if (u <= 0) photo(null, null, OP[0][0], shot(0, 0), seg(f, .004, .066), G.dot[0], Math.hypot(CW, H), ed, l, ox, oy);
      else if (q <= 0) photo(null, null, OP[k][0], shot(k, u - k), 1, [0, 0], 1, ed, l, ox, oy);
      else photo(OP[k][0], shot(k, u - k), OP[k + 1][0], shot(k + 1, 0), Math.min(q, .9999), G.dot[k + 1], Math.hypot(CW, H) * .98, ed, l, ox, oy);
      if (f > .945) cross(0, gap(seg(f, .945, 1) * .5)); return true;
    }
    /* ---- four reasons */
    if (S < G.why.e + 60) { f = seg(S, G.why.a, G.why.b); e = gap(.5 + .5 * seg(f, 0, .06)); if (e > 5) photo(null, null, 'cash', full(), 1, [0, 0], 1, t ? [0, -1, -mix(H + G.L4 * 2.4, G.yb - G.L4 * .4, ease(seg(f, 0, .036))), G.L4 * 1.5] : [0, -1, -H * 3, 1], G.L4, CW - G.L4 * .5, H * .5); cross(G.w, e); return true; }
    /* ---- the end */
    f = seg(S, G.start.a, G.start.b); r = t ? Math.min(H * .40, CW * .86) : Math.min(H * .455, CW * .40); ring(H * (t ? .5 : .5), r * io(seg(f, .02, .72)), Math.hypot(CW, H) * .62, clock * .03 + S * .0004); return true;
  }
  function clear() { gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
  function full() { var n = OP[5]; return cover(n[0], 0, 0, CW, CH, n[1], n[2], 1.02); }
  function gap(v) { return mix(Math.max(CW, G.yb) * .51, G.t ? 3 : 4.5, Math.pow(ease(v), .62)); }
  function cross(u, gap) {
    if (!has('c')) return; var k = Math.floor(u), q = u - k, X0 = G.X[k], X1 = G.X[Math.min(4, k + 1)], x = mix(X0[0], X1[0], q), y = mix(X0[1], X1[1], q), L = use('c', ['none', 'none', 'none', 'none', 'none', 'none', 'none', 'none']), g = gl, fo = [0, 0, 0, 0], wq = [0, 0, 0, 0], i, a;
    for (i = 0; i < 4; i++) { a = 1 - Math.min(1, Math.abs(u - i - 1)); fo[OPN[i]] = a; if (!G.t) wq[WQ[i]] = Math.max(wq[WQ[i]], a); }
    g.uniform2f(L('X'), x * K, y * K); g.uniform1f(L('L'), G.L5 * K); g.uniform1f(L('Gp'), gap * K); g.uniform1f(L('Bw'), (G.t ? 3 : 4.5) * K); g.uniform1f(L('Yb'), G.yb * K); g.uniform1f(L('Gr'), 4 * K); g.uniform1f(L('Sp'), Math.hypot(CW, G.H) * .72 * K); g.uniform4fv(L('Fo'), fo); g.uniform4fv(L('Wq'), wq);
    for (i = 0; i < 4; i++) {
      var c = OPN[i], z = G.X[i + 1], yb = G.t ? G.yb : CH, bx = [c === 0 || c === 3 ? 0 : z[0], c < 2 ? 0 : z[1], c === 0 || c === 3 ? z[0] : CW, c < 2 ? z[1] : yb], n = PN[i], p = PT[i]; rect(L, 'Q' + c, cover(n[0], bx[0], bx[1], bx[2], bx[3], n[1], n[2], 1.04)); g.uniform4f(L('K' + c), p[1], p[2], p[3], p[4] + turn * p[5]);
    }
    [0, 1, 2, 3].forEach(function (i) { g.activeTexture(g.TEXTURE0 + OPN[i]); g.bindTexture(g.TEXTURE_2D, (TX[PN[i][0]] || TX.none).t); g.activeTexture(g.TEXTURE4 + OPN[i]); g.bindTexture(g.TEXTURE_2D, (TX[PT[i][0]] || TX.none).t); }); quad();
  }

  /* ---------------------------------------------------------------- the words follow the same place */
  var seen = -1;
  function here(n, on) { pins[n].forEach(function (p) { cls(p, 'is-here', on); }); }
  function octo(e, w, h, k, c) { /* a plate with cut corners that opens out of a small diamond */
    if (k >= 1) { put(e, 'clipPath', 'polygon(' + c + 'px 0,' + (w - c) + 'px 0,' + w + 'px ' + c + 'px,' + w + 'px ' + (h - c) + 'px,' + (w - c) + 'px ' + h + 'px,' + c + 'px ' + h + 'px,0 ' + (h - c) + 'px,0 ' + c + 'px)'); return; }
    var a = w / 2 * k, b = h / 2 * Math.min(1, k * 1.5), m = Math.min(a, b), q = Math.min(m, mix(m, c, ease(k))), x = w / 2, y = h / 2; function P(px, py) { return px.toFixed(1) + 'px ' + py.toFixed(1) + 'px'; }
    put(e, 'clipPath', 'polygon(' + [P(x - a + q, y - b), P(x + a - q, y - b), P(x + a, y - b + q), P(x + a, y + b - q), P(x + a - q, y + b), P(x - a + q, y + b), P(x - a, y + b - q), P(x - a, y - b + q)].join() + ')');
  }
  function flow() {
    var f, u, g, i, x, a, k, H = G.H, t = G.t; G.marks.forEach(function (y, i) { var n = G.marks[i + 1] || G.max; a = i ? seg(S, y - H * .6, y - H * .1) : 1; put(beads[i], '--v', a.toFixed(3)); if (beads[i].__v !== a) { beads[i].__v = a; beads[i].style.setProperty('--v', a.toFixed(3)); } });
    if (calm) return;
    here('hero', S < G.hero.b); here('feats', S >= G.feats.a && S < G.feats.b); here('ride', S >= G.ride.a && S < G.ride.b); here('why', S >= G.why.a && S < G.why.e + 80); here('start', S > G.start.a - CH - 80);
    if (S < G.hero.b) {
      f = S / G.hero.b; a = 1 - seg(f, .012, .075); heroX.forEach(function (e) { put(e, 'opacity', a >= 1 ? '' : a.toFixed(3)); put(e, 'visibility', a > .01 ? '' : 'hidden'); }); heroT.forEach(function (e) { put(e, 'opacity', gl && f > .02 && has('t') ? '0' : ''); }); put(pins.hero[0], 'opacity', f > .22 ? '0' : '1'); a = ease(seg(f, .42, .52)) * (1 - ease(seg(f, .86, .9))); put(worksH, 'opacity', a.toFixed(3)); put(worksH, 'visibility', a > .01 ? '' : 'hidden');
      marks.forEach(function (e, i) { var r = t ? (i % 3 + (i / 3 | 0) * 1.6) / 6.8 : (i % 6 + (i / 6 | 0) * 1.6) / 6.6; a = seg(f, .435 + .085 * r, .475 + .085 * r) * (1 - seg(f, .872 + .05 * r, .89 + .05 * r)); put(e, 'opacity', a.toFixed(3)); put(e, 'visibility', a > .01 ? '' : 'hidden'); put(e, 'transform', a >= 1 ? 'none' : 'scale(' + (.7 + .3 * ease(a)).toFixed(3) + ')'); });
    }
    if (S >= G.feats.a - 2 && S < G.ride.a + 2) {
      f = seg(S, G.feats.a, G.feats.b); u = G.u = steps(seg(f, .05, .905), 10, .52); k = Math.floor(u); x = CW / 2 - mix(G.pos[k], G.pos[Math.min(9, k + 1)], u - k); put(feH, 'transform', T3(x)); put(names, 'transform', T3(x)); put(feH, 'visibility', u > 1.5 ? 'hidden' : ''); k = Math.round(u); pick(nms, k - 1); pick(says, k - 1); pick(cards, Math.max(0, k - 1));
      nmS.forEach(function (e, i) { if (Math.abs(i + 1 - u) < 2.5) put(e, 'transform', 'rotate(' + ((u - i) * 135).toFixed(1) + 'deg)'); });
      a = ease(seg(u, .3, 1)) * (1 - ease(seg(f, .905, .95))); octo(plaque, G.plq.w, G.plq.h, a, t ? 20 : 30); put(plaque, 'visibility', a > .02 ? '' : 'hidden');
    }
    if (S >= G.ride.a - 2 && S < G.why.a + 2) {
      f = seg(S, G.ride.a, G.ride.b); u = seg(f, .065, .90) * 6; k = clamp(Math.floor(u + .3), 0, 5); pick(stops, k); stops.forEach(function (e, i) { cls(e, 'was', i < k); }); put(fill, 'transform', T3(0, (clamp((u - .1) / 5, 0, 1) - 1) * G.fw));
    }
    if (S >= G.why.a - 2 && S < G.why.e + 80) {
      f = seg(S, G.why.a, G.why.b); u = G.w = steps(seg(f, .05, 1), 5, .5); k = Math.round(u); pick(whys, Math.abs(u - k) < .3 ? k - 1 : -1);
      if (t) { a = ease(seg(f, .026, .055)) * (1 - ease(seg(u, .05, .4))); put(whyH, 'opacity', a.toFixed(3)); put(whyH, 'visibility', a > .01 ? '' : 'hidden'); } else { a = ease(seg(f, .005, .055)) * (1 - ease(seg(u, .02, .5))); octo(whyH, G.whw[0], G.whw[1], a, 44); put(whyH, 'visibility', a > .02 ? '' : 'hidden'); }
    }
  }

  /* ---------------------------------------------------------------- the five stars of the packages (their own small canvas, so they move with the page) */
  var mc = $('[data-meds]'), mx = mc.getContext('2d'), mp = null, MD = [[4, .60, .5, .5, .62, .4], [5, .58, .5, .5, .58, .9], [6, .60, .22, .3, .62, 1.3], [8, .70, .35, .6, .62, 2], [12, .80, .5, .5, .82, .2]], ms = [0, 0, 1, 0, 0], now = 2, back = 0;
  function sizeMeds() { var k = Math.min(W.devicePixelRatio || 1, 2), w = Math.round(mc.clientWidth * k), h = Math.round(mc.clientHeight * k); if (mc.width !== w || mc.height !== h) { mc.width = w; mc.height = h; } }
  function meds(all) {
    if (!mp || (!all && (S + G.H < G.rail.y || S > G.rail.y + G.mh))) return false; var k = mc.width / mc.clientWidth || 1, off = mc.getBoundingClientRect ? parseFloat(getComputedStyle(mc.parentNode).paddingLeft) : 0, h = G.mh; mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, mc.width, mc.height);
    MD.forEach(function (m, i) {
      var cx = G.pk[i].x, n = m[0], w = PI / n, r = (h * .5 - 4) * (.80 + .20 * ease(ms[i])), sp = (i % 2 ? -1 : 1) * clock * .05 * (1 + ms[i]), ta = m[5] + clock * .07 + S * .0006, z = m[4] * 512 / r, j, a, M; if (G.t && (cx - rail.scrollLeft < -r || cx - rail.scrollLeft > CW + r)) return;
      M = new DOMMatrix().scale(1 / z).rotate(-ta * 180 / PI).translate(-m[2] * 512, -m[3] * 512); mp.setTransform(M); mx.fillStyle = mp;
      for (j = 0; j < 2 * n; j++) { a = sp + Math.floor((j + 1) / 2) * 2 * w; mx.setTransform(k, 0, 0, k, cx * k, h * .5 * k); mx.rotate(a); mx.scale(1, j % 2 ? -1 : 1); mx.beginPath(); mx.moveTo(-.4, -.5); mx.lineTo(r * m[1], -.5); mx.lineTo(r * Math.cos(w) - .3 * Math.sin(w), r * Math.sin(w) + .4); mx.closePath(); mx.fill(); }
    }); return true;
  }
  /* the name of Aghaz unfolds out of a star of letters at the very end */
  var wc = $('[data-wordc]'), wx = wc.getContext('2d'), wp = null, wo = -1;
  function sizeWord() { var k = Math.min(W.devicePixelRatio || 1, 1.5), w = Math.round(wc.clientWidth * k), h = Math.round(wc.clientHeight * k); if (wc.width !== w || wc.height !== h) { wc.width = w; wc.height = h; } wo = -1; G.wcy = -wc.offsetTop; }
  function name() {
    var y = G.word.y - S, H = G.H, p = seg(S, Math.min(G.word.y - H * .92, G.max - H * .3), G.max - 6), on = y < H + 80 && p < 1; if (calm) return; cls(word, 'is-open', on); if (!on || p === wo) return; wo = p; if (!wp) { wp = new Path2D(); $$('#logo path').forEach(function (e) { wp.addPath(new Path2D(e.getAttribute('d'))); }); }
    var k = wc.width / wc.clientWidth, cw = word.clientWidth, z = cw / 1600, e = io(seg(p, .04, 1)), w = mix(PI / 13, PI / 2, e), n1 = Math.pow(Math.pow(.27, 4) + Math.pow(Math.max(0, -Math.cos(2 * w)), 4), .25), s = Math.min(1, n1) * z, r = 900 * z, a = -.9 * Math.asin(clamp((240 / n1 - 240) / 800, 0, 1)), cx = wc.clientWidth / 2, cy = G.wcy + cw * .15; wx.setTransform(1, 0, 0, 1, 0, 0); wx.clearRect(0, 0, wc.width, wc.height); wx.fillStyle = '#1c0a10';
    [1, -1].forEach(function (sd) { var n = Math.ceil((PI / 2 - w) / (2 * w) - 1e-6), j; for (j = -n; j <= n; j++) {
      var a0 = Math.max(-PI / 2, 2 * w * j - w), a1 = Math.min(PI / 2, 2 * w * j + w); if (a1 - a0 < .002) continue; wx.save(); wx.setTransform(k, 0, 0, k, cx * k, cy * k); wx.rotate(a); wx.scale(sd, 1); wx.beginPath(); wx.moveTo(0, 0); var R = r * 1.6, c = [a0 - .002, (a0 + a1) / 2, a1 + .002]; if (a1 - a0 > 3) c = [a0, -PI / 4, 0, PI / 4, a1]; c.forEach(function (q) { wx.lineTo(R * 1.8 * Math.cos(q), R * 1.8 * Math.sin(q)); }); wx.closePath(); wx.clip();
      wx.rotate(2 * w * j); wx.scale(1, j % 2 ? -1 : 1); wx.scale(sd * s, s); wx.translate(-800, -240); wx.fill(wp, 'evenodd'); wx.restore(); } });
  }

  /* ---------------------------------------------------------------- one clock for everything */
  var lenis = null, last = 0, raf = 0, idle = 0, bad = 0, good = 0, quiet = 0, shown = true;
  if (!calm && fine && W.Lenis) lenis = new Lenis({ lerp: .1, wheelMultiplier: 1, anchors: true, autoRaf: false });
  function frame(force) { if (S !== seen || intro.on || force) { seen = S; flow(); name(); } var on = gl ? state() : false, m = calm ? false : meds(); return on || m; }
  function tick(t) {
    raf = 0; var dt = clamp(last ? (t - last) / 1000 : .016, .001, .05), real = t - last; last = t; if (lenis) lenis.raf(t);
    var y = lenis ? lenis.scroll : W.scrollY, moves = Math.abs(y - S) > .05; S = clamp(y, 0, G.max + 200); quiet = moves || Q.tp ? 0 : quiet + dt; clock += dt * (1 - .85 * seg(quiet, 25, 32));
    if (intro.run) intro.step(dt); var c = Math.min(1, dt * 9); Q.x += (Q.tx - Q.x) * c; Q.y += (Q.ty - Q.y) * c; Q.p += (Q.tp - Q.p) * Math.min(1, dt * 5); if (Q.p < .002) Q.p = 0; ms.forEach(function (v, i) { ms[i] = v + ((i === now ? 1 : 0) - v) * Math.min(1, dt * 7); });
    var on = frame(false);
    /* a slow machine gets a smaller picture, never fewer frames */
    if (on && !intro.on && real < 200) { if (real > 23) { bad++; good = 0; } else if (++good > 30) bad = 0; if (bad > 26 && slow > .45) { slow *= .8; bad = 0; scale(); frame(true); } }
    idle = on || moves ? 0 : idle + 1; if (lenis || idle < 30) wake();
  }
  function wake() { if (!raf && live) raf = requestAnimationFrame(tick); }

  /* ---------------------------------------------------------------- the refresh: a painted plate, folded again and again, becomes the wall; the title opens out of a star of letters */
  var intro = {
    on: false, run: false, t: 0, rate: 1, end: 2.95,
    isActive: function () { return intro.on; }, time: function (t) { if (t === undefined || !G.hero) return intro.t; intro.t = t; clock = 2 + t; root.classList.toggle('is-in', t > 2.15); frame(true); }, play: function () { intro.run = true; }, pause: function () { intro.run = false; }, fast: function () { intro.rate = 2.6; },
    step: function (dt) { intro.t += dt * intro.rate; if (intro.t > 2.15) root.classList.add('is-in'); if (intro.t > intro.end) settle(); }
  };
  function settle() { drop(); intro.on = intro.run = false; root.classList.add('is-in', 'is-done'); if (lenis) lenis.start(); live = true; seen = -1; rest(); warm(); wake(); W.__ready = true; }
  var moved = 0;
  function warm() { var q = $$('img[loading=lazy]'); (function next() { if (performance.now() - moved < 220) { setTimeout(next, 240); return; } var i = q.shift(); if (!i) return; i.loading = 'eager'; (i.decode ? i.decode().catch(function () {}) : Promise.resolve()).then(function () { setTimeout(next, 16); }); })(); }
  /* the other goods and photos come in while the opening plays */
  function more() {
    var s = d.createElement('script'); s.src = 'assets/m6-rest' + (W.K6S || '') + '.js'; s.onload = function () {
      var r = W.K6R; ['flower', 'plate', 'wheel', 'thread', 'spices', 'winter', 'door', 'pack', 'courier', 'hand', 'cash', 'shop', 'parcels', 'bazaar'].reduce(function (p, k) { return p.then(function () { return bitmap(r[k]); }).then(function (b) { later.push(function () { if (gl) { load(k, b); if (b.close) b.close(); } }); if (later.length < 3) setTimeout(rest, 20); }); }, Promise.resolve()).then(function () { W.__full = true; });
    }; d.head.appendChild(s);
  }

  /* ---------------------------------------------------------------- things to press */
  (function () {
    var sw = $$('button[data-tone]', room), cur = 'navy', pg = $('[data-page]'), view = $('[data-view]'), run = null;
    function star(x, y, r) { var a = [], i, q; for (i = 0; i < 16; i++) { q = r * (i % 2 ? .765 : 1); a.push((x + q * Math.sin(PI * i / 8)).toFixed(1) + 'px ' + (y - q * Math.cos(PI * i / 8)).toFixed(1) + 'px'); } return 'polygon(' + a.join() + ')'; }
    function done() { if (!run) return; var r = run; run = null; pg.setAttribute('data-t', r.k); r.el.remove(); r.a.cancel(); }
    sw.forEach(function (b) { b.addEventListener('click', function () {
      var k = b.getAttribute('data-tone'); if (k === cur) return; cur = k; room.setAttribute('data-tone', k); sw.forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); done(); if (calm || !pg.animate) { pg.setAttribute('data-t', k); return; }
      var n = pg.cloneNode(true), v = view.getBoundingClientRect(), c = $('i', b).getBoundingClientRect(), x = clamp(c.left + c.width / 2 - v.left, 0, v.width), y = clamp(c.top + c.height / 2 - v.top, 0, v.height), r = Math.hypot(Math.max(x, v.width - x), Math.max(y, v.height - y)) / .76; n.removeAttribute('data-page'); n.setAttribute('data-t', k); n.classList.add('is-new'); $$('img', n).forEach(function (i) { i.loading = 'eager'; i.decoding = 'sync'; }); view.appendChild(n);
      run = { k: k, el: n, a: n.animate([{ clipPath: star(x, y, 0) }, { clipPath: star(x, y, r) }], { duration: 1050, easing: 'cubic-bezier(.5,.05,.25,1)', fill: 'both' }) }; run.a.onfinish = done;
    }); });
    $$('[data-seg]', room).forEach(function (e) { var bs = $$('button', e); bs.forEach(function (b) { b.addEventListener('click', function () { room.setAttribute('data-' + e.getAttribute('data-seg'), b.getAttribute('data-v')); bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); }); }); });
  })();
  function chose(k) { now = k; pks.forEach(function (e, j) { cls(e, 'is-on', j === k); }); if (calm) { ms = ms.map(function (v, i) { return i === k ? 1 : 0; }); meds(true); } idle = 0; wake(); }
  (function () {
    pks.forEach(function (e, k) { e.__c = { 'is-on': k === 2 }; ['pointerenter', 'focusin'].forEach(function (n) { e.addEventListener(n, function (v) { if (G.t || (n === 'pointerenter' && v.pointerType === 'touch')) return; clearTimeout(back); chose(k); }); }); });
    rail.addEventListener('pointerleave', function () { if (G.t) return; clearTimeout(back); back = setTimeout(function () { if (!rail.contains(d.activeElement)) chose(2); }, 700); });
    rail.addEventListener('scroll', function () { if (!G.t) return; var m = rail.scrollLeft + CW / 2, b = 0, n = 1e9; G.pk.forEach(function (p, k) { var x = Math.abs(p.x - m); if (x < n) { n = x; b = k; } }); if (b !== now) chose(b); }, { passive: true });
    var sg = $('[data-period]'), bs = $$('button', sg);
    bs.forEach(function (b) { b.addEventListener('click', function () {
      var v = b.getAttribute('data-v'); bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      $$('.pk__p').forEach(function (p) { var on = p.getAttribute('data-p') === v; p.classList.toggle('on', on); if (on) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true'); });
      $$('[data-href]').forEach(function (a) { a.href = a.getAttribute('data-href') + '&period=' + v; });
    }); });
  })();
  (function () {
    var t = $$('[data-tabs] [role=tab]');
    function go(b, f) { t.forEach(function (o) { var on = o === b, p = d.getElementById(o.getAttribute('aria-controls')); o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; p.hidden = !on; if (on && !calm && p.animate) p.animate([{ opacity: 0, transform: 'translateX(20px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.75,.2,1)' }); }); if (f) b.focus(); }
    t.forEach(function (b, i) { b.addEventListener('click', function () { go(b); }); b.addEventListener('keydown', function (e) { var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); go(t[(i + k + t.length) % t.length], true); } }); });
  })();
  var menu = $('[data-menu]'), sheet = $('[data-sheet]'), shut = 0;
  $$('a', sheet).forEach(function (a, i) { a.style.setProperty('--i', i); });
  menu.addEventListener('click', function () {
    var o = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', o); menu.setAttribute('aria-label', o ? 'Close' : 'Menu'); clearTimeout(shut); if (lenis) lenis[o ? 'stop' : 'start'](); root.style.overflow = o ? 'hidden' : '';
    if (o) { sheet.hidden = false; void sheet.offsetWidth; sheet.classList.add('on'); } else { sheet.classList.remove('on'); shut = setTimeout(function () { sheet.hidden = true; }, calm ? 0 : 660); }
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) { menu.click(); menu.focus(); } });
  if (fine && !calm) {
    W.addEventListener('pointermove', function (e) { Q.tx = e.clientX; Q.ty = e.clientY; if (Q.p < .02) { Q.x = Q.tx; Q.y = Q.ty; } Q.tp = 1; clearTimeout(Q.w); Q.w = setTimeout(function () { Q.tp = 0; }, 1600); wake(); }, { passive: true });
    d.addEventListener('pointerleave', function () { Q.tp = 0; });
  }
  /* keyboard: whatever gets the focus comes into view, also while the page is still moving */
  d.addEventListener('focusin', function (e) {
    var x = e.target, r; if (!lenis || !x.matches(':focus-visible') || x.closest('.pin,header,.head')) return;
    r = x.getBoundingClientRect(); if (lenis.isScrolling || r.top < 90 || r.bottom > W.innerHeight - 30) lenis.scrollTo(W.scrollY + r.top + r.height / 2 - W.innerHeight * .5, { immediate: true, force: true });
  });
  function goTo(y) { if (lenis) lenis.scrollTo(y, { duration: 1 }); else W.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); }
  nms.forEach(function (r, k) { r.addEventListener('focusin', function () { if (calm || !$('a', r).matches(':focus-visible')) return; sayBox.scrollLeft = 0; pins.feats[0].scrollLeft = 0; goTo(mix(G.feats.a, G.feats.b, .05 + .855 * (k + 1.24) / 10)); }); });

  /* ---------------------------------------------------------------- start */
  W.__intro = intro; W.__lenis = lenis;
  W.__go = function (id, f) { var p = G[id], y = p.b > p.a ? mix(p.a, p.b, f) : p.y - G.H + f * (p.h + G.H); y = clamp(y, 0, G.max); if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else W.scrollTo(0, y); };
  function again() { measure(); if (G.t && !again.r) { again.r = true; rail.scrollLeft = G.pk[2].x - CW / 2; } seen = -1; if (live || calm) { S = lenis ? lenis.scroll : W.scrollY; frame(true); if (calm) meds(true); if (later.length) rest(); } }
  /* the picture the page waited behind gives way to the live one */
  function open(ms) {
    if (!lead) return; lead.style.pointerEvents = 'none';
    try { lead.animate([{ opacity: 0 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }).onfinish = drop; } catch (e) { drop(); }
  }
  function nogl() { root.classList.add('nogl', 'calm'); root.classList.remove('live'); drop(); calm = true; }
  var ok = !calm && boot(); if (!ok) nogl();
  /* the still version shows the photos as normal pictures */
  function stills() {
    var s = d.createElement('script'); s.src = 'assets/m6-rest' + (W.K6S || '') + '.js'; s.onload = function () {
      function add(el, p) { var i = new Image(); i.alt = ''; i.className = 'ph'; i.decoding = 'async'; i.src = W.K6R[p[0]]; i.style.objectPosition = p[1] * 100 + '% ' + p[2] * 100 + '%'; el.insertBefore(i, el.firstChild); }
      stops.forEach(function (e, k) { add(e, OP[k]); }); whys.forEach(function (e, k) { add(e, PN[k]); }); again(); W.__full = true;
    }; d.head.appendChild(s);
  }
  function plate() { bitmap(W.K6H.pottery).then(function (b) { var c = d.createElement('canvas'); c.width = c.height = 512; var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, 512, 512); mp = mx.createPattern(c, 'repeat'); if (calm) meds(true); }); }
  function begin() {
    if (begin.on) return; begin.on = true;
    if (ok && !gl.getProgramParameter(PR.w.p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(PR.w.p)); gl = null; ok = false; nogl(); }
    again(); if (gl) later.push(plate); else plate();
    if (calm) { root.classList.add('is-in', 'is-done'); stops.concat(whys, nms, cards, says).forEach(function (e) { e.classList.add('on'); }); frame(true); stills(); W.__ready = true; W.addEventListener('scroll', function () { S = W.scrollY; frame(true); }, { passive: true }); if (jump) jump.scrollIntoView(); return; }
    if (still || jump) { more(); settle(); if (jump) { if (lenis) lenis.resize(); goTo(jump.getBoundingClientRect().top + W.scrollY); } return; }
    if (lenis) lenis.stop(); intro.on = true; live = true; intro.time(0);
    requestAnimationFrame(function () { requestAnimationFrame(function () { performance.mark('go'); last = 0; intro.play(); open(300); wake(); setTimeout(rest, 250); more(); }); });
  }
  /* the programs are compiled in the background; the first two goods and the letters come in meanwhile */
  Promise.all(['800 40px Brico', '430 17px Fig'].map(function (f) { return Promise.race([Promise.resolve(d.fonts.load(f)).catch(function () {}), new Promise(function (r) { setTimeout(r, 4500); })]); }).concat(ok ? [
    (function () { var c = d.createElement('canvas'); c.width = c.height = 1; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1, 1); load('none', c); return Promise.all(['pottery', 'silk'].map(function (k) { return bitmap(W.K6H[k]).then(function (b) { load(k, b); }); })); })(),
    new Promise(function (r) { (function look() { if (has('w')) { performance.mark('tiles'); r(); } else setTimeout(look, 12); })(); })] : [])).then(begin); setTimeout(begin, 9000);
  ['wheel', 'touchmove', 'keydown'].forEach(function (n) { W.addEventListener(n, function () { if (intro.on) intro.fast(); }, { passive: true }); });
  W.addEventListener('scroll', function () { moved = performance.now(); idle = 0; wake(); }, { passive: true });
  var lw = root.clientWidth, lh = W.innerHeight, tm = 0;
  W.addEventListener('resize', function () { var w = root.clientWidth, h = W.innerHeight; if (w === lw && !fine && Math.abs(h - lh) < 160) return; lw = w; lh = h; clearTimeout(tm); tm = setTimeout(again, 60); });
  W.addEventListener('load', function () { if (begin.on && !intro.on) again(); });
  if (W.ResizeObserver) { var first = true; new ResizeObserver(function () { if (first) { first = false; return; } if (live && !intro.on) { clearTimeout(tm); tm = setTimeout(again, 40); } }).observe($('.asks')); }
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gl = null; });
  cv.addEventListener('webglcontextrestored', function () { location.reload(); });
})();
