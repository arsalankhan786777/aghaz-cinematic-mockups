/* Mockup 4 - Silk: the cloth is drawn live (WebGL2). Where it lies, how it is pulled and what presses through it all follow the scroll. */
(function go(x) {
  'use strict';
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
  /* n stops with a rest on each one and a soft move between them */
  function steps(h, n, w) { var u = clamp(h, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)); return i < n - 1 ? i + ease((u - i - 1 + w) / w) : n - 1; }

  W.__on = true; root.classList.remove('wait');
  var lead = $('[data-first]'); function drop() { if (lead) { lead.remove(); lead = null; } }
  var calm = !root.classList.contains('live'), still = /[?&]still\b/.test(location.search);
  var fine = W.matchMedia('(hover: hover) and (pointer: fine)').matches, tall = W.matchMedia('(max-width: 899px)');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var jump = location.hash.length > 1 ? d.getElementById(location.hash.slice(1)) : null;
  if (!jump) W.scrollTo(0, 0);

  /* ---------------------------------------------------------------- the cloth */
  var RAMP = {
    emerald: [.008, .085, .07, .035, .30, .235, .25, .60, .49, .86, .98, .92], garnet: [.12, .012, .035, .42, .06, .13, .76, .33, .38, 1, .88, .85],
    midnight: [.02, .03, .085, .075, .12, .29, .30, .39, .66, .88, .92, 1], pearl: [.665, .62, .565, .872, .84, .795, .955, .938, .908, 1, .998, .99],
    plum: [.07, .02, .085, .26, .09, .28, .60, .38, .61, .98, .90, 1], copper: [.15, .05, .02, .50, .215, .10, .83, .54, .36, 1, .93, .85],
    teal: [.008, .07, .095, .03, .245, .31, .26, .54, .61, .86, .97, 1], rose: [.22, .05, .09, .60, .24, .30, .88, .57, .58, 1, .93, .91],
    navy: [.015, .028, .09, .065, .125, .33, .32, .43, .73, .9, .94, 1], brown: [.075, .033, .014, .33, .18, .09, .66, .46, .31, 1, .93, .84],
    green: [.008, .08, .055, .035, .31, .21, .26, .62, .45, .87, .98, .9], black: [.012, .012, .018, .085, .085, .102, .37, .37, .42, .95, .95, .99]
  };
  Object.keys(RAMP).forEach(function (k) { RAMP[k] = new Float32Array(RAMP[k]); });
  function ramp(o, a, b, t) { for (var i = 0; i < 12; i++) o[i] = a[i] + (b[i] - a[i]) * t; return o; }

  var VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = `#version 300 es
precision highp float;
uniform vec2 R,D0,D1,B,S;uniform float T,K,A,GF;uniform vec4 E[4],V,N,Z,Zc,Q,Y,X0,X1;uniform vec3 C[4],G[4];uniform sampler2D M0,M1;out vec4 o;
/* the folds: slow warped waves, big ones carry small ones */
float F(vec2 p,vec2 D){
  float t=T;vec2 q=(p-D)*K;
  q+=.20*sin(q.yx*vec2(2.3,1.9)+vec2(t*.23,-t*.19));
  q+=.09*sin(q.yx*vec2(5.1,4.3)+vec2(-t*.31,t*.27)+1.3);
  float a=q.x*.82+q.y*.57,b=q.x*-.57+q.y*.82;
  float s1=sin(a*7.+1.5*sin(b*2.1+t*.21)),s2=sin(a*13.-t*.25+2.2*sin(b*1.7+1.)),s3=sin(b*9.+t*.3+1.7*sin(a*3.1)),s4=sin(a*29.+2.6*sin(b*3.3-t*.2)+1.8*s1);
  return (1.-sqrt(s1*s1+.03))*.60+(1.-sqrt(s2*s2+.04))*.26*(.6+.4*s1)+s3*.10+s4*.030*(.5+.5*s2);
}
vec4 rel(sampler2D M,vec4 X,vec2 p,float b){vec2 u=(p-X.xy)*X.zw;if(b<=0.||u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec4(0.);return textureLod(M,u,0.)*b;}
vec3 ramp(vec3 c[4],float v){return v<.34?mix(c[0],c[1],smoothstep(.02,.34,v)):v<.66?mix(c[1],c[2],smoothstep(.34,.66,v)):mix(c[2],c[3],smoothstep(.66,1.12,v));}
/* light on satin: one warm light from the left, a weak one from the right, a long sheen along the threads */
float lit(vec2 p,vec2 D,vec4 m,vec2 ex,float eh){
  float e=1.6/R.y,h=F(p,D),fl=1.-.86*m.w;
  vec2 zq=smoothstep(Z.xy-Zc.w,Z.xy+Zc.w,p)*(1.-smoothstep(Z.zw-Zc.w,Z.zw+Zc.w,p));float z=zq.x*zq.y*Zc.x*(1.-.88*min(1.,m.w));
  vec2 gr=vec2(F(p+vec2(e,0.),D)-h,F(p+vec2(0.,e),D)-h)/e*A*fl;
  gr=(gr+ex)*(1.-z*.7)+m.xy*A*251.;h=h*fl+m.z*.62+eh;
  vec3 n=normalize(vec3(-gr.x,gr.y,1.)),L=vec3(-.522,.602,.602),L2=vec3(.747,-.249,.617);
  vec3 Hv=normalize(L+vec3(0.,0.,1.)),H2=normalize(L2+vec3(0.,0.,1.)),th=vec3(.57,.82,0.);th=normalize(th-n*dot(th,n));
  float a1=dot(th,Hv),a2=dot(th,H2),d1=dot(n,L),d2=dot(n,L2);
  float k1=pow(max(0.,1.-a1*a1),34.)*smoothstep(.25,.95,d1),k2=pow(max(0.,1.-a2*a2),20.)*smoothstep(.3,1.,d2),g1=pow(max(0.,dot(n,Hv)),38.);
  float v=.10+.34*pow(clamp(.5+.5*d1,0.,1.),1.6)+.10*max(0.,d2)+.26*k1+.36*g1+.10*k2;
  v*=mix(.66,1.,smoothstep(-.12,.62,h))*(1.+.42*m.z);
  float bd=p.x*.9+p.y*.42-S.x;v+=S.y*exp(-bd*bd*9.)*(.08+.92*smoothstep(.52,1.,d1))*(.35+v);
  v=mix(v,clamp(v,Zc.y,Zc.z),min(1.,z*1.5));
  vec2 fx=gl_FragCoord.xy;float w=fract(sin(dot(floor(vec2(fx.x*.57+fx.y*.82,(fx.x*-.82+fx.y*.57)*.07)),vec2(12.9898,78.233)))*43758.5453)-.5;
  return v+w*.045*(.25+v);
}
void hang(float x,float s,vec2 q,inout vec2 ex,inout float eh){float r=exp(-max(x,0.)*34.),g=V.y*exp(-max(x,0.)*1.5),a=x*GF+1.7*sin(s*2.2+T*.2)+.8*sin(s*5.1-T*.15);ex+=q*(r*1.15+g*(.62*cos(a)+.30*cos(a*2.13+1.)));eh+=g*.3*sin(a);}
void main(){
  float px=1./R.y,as=R.x*px;vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*px;
  /* how deep a point lies inside the sheet: four hems that move in the wind, and one hanging length. Every hem adds its own roll and its own folds */
  float d=9.,eh=0.;vec2 dn=vec2(0.,1.),ex=vec2(0.);
  for(int i=0;i<4;i++){if(E[i].z>8.)continue;vec2 n=E[i].xy,t=vec2(-n.y,n.x);float s=dot(p-vec2(.5*as,.5),t),f=float(i),
    a=s*5.3+T*.9+f,b=s*11.7-T*1.3+f*2.,c=s*31.+T*1.1,di=E[i].z+V.x*(.026*sin(a)+.012*sin(b)+.004*sin(c))+E[i].w*s*s-dot(p,n);
    if(di<-1.){d=min(d,di);continue;}vec2 q=normalize(t*(V.x*(.1378*cos(a)+.1404*cos(b)+.124*cos(c))+2.*E[i].w*s)-n);if(di<d){d=di;dn=q;}hang(di,s,q,ex,eh);}
  if(N.y>0.){float sx=p.x-N.x+N.w*p.y*p.y,l=N.y+sx+.007*sin(p.y*6.3+T*.8)+.003*sin(p.y*17.-T*1.1),r=N.y-sx+.007*sin(p.y*5.7+T*.7+2.)+.003*sin(p.y*19.-T),y=N.z-p.y+.010*sin(p.x*15.+T*.9)+.004*sin(p.x*37.-T*1.3),sd=min(l,r),db=sd<0.&&y<0.?-length(vec2(sd,y)):min(sd,y);
    vec2 dm=mix(l<r?vec2(1.,0.):vec2(-1.,0.),vec2(.15*cos(p.x*15.+T*.9),-1.),smoothstep(-.06,.06,sd-y)),e2=vec2(0.);float h2=0.,hh=clamp(.5+.5*(db-d)/.07,0.,1.);
    if(db>-.09){hang(l,p.y,vec2(1.,0.),e2,h2);hang(r,p.y+3.,vec2(-1.,0.),e2,h2);e2+=vec2(0.,-1.)*exp(-max(y,0.)*34.)*1.15;}
    d=mix(d,db,hh)+.07*hh*(1.-hh);dn=mix(dn,dm,hh);dn/=max(length(dn),1e-4);ex=mix(ex,e2,hh);eh=mix(eh,h2,hh);}
  /* the shadow is longest away from the light and starts right under the hem */
  float up=smoothstep(-px,px,d),ds=min(0.,d)/(1.+1.2*max(0.,dot(-dn,vec2(.55,.83))));vec4 sh=vec4(0.);
  if(up<1.&&V.z<.5){float a=V.w*(.25*exp(ds*21.)+.25*exp(ds*64.));if(a<.004)a=0.;sh=vec4(vec3(.09,.03,.055)*a,a);if(up<=0.){o=sh;return;}}
  vec4 m0=rel(M0,X0,p,B.x),m1=rel(M1,X1,p,B.y);vec3 top=vec3(0.),low=vec3(0.);
  vec2 q=p-Q.xy;float w2=Q.w*Q.w,z=Q.z*exp(-dot(q,q)/w2);vec2 dent=q*z*2./w2;
  if(up>0.){
    vec4 m=V.z<.5?m0+m1:m0;float dye=0.;ex+=dent;
    if(Y.w>0.){vec2 y=p-Y.xy;float l=length(y),a=atan(y.y,y.x),f=l-Y.z+.05*sin(a*3.+1.)+.03*sin(a*7.+l*5.)+.02*sin(a*13.-l*9.);ex+=y/max(l,.001)*cos(f*30.)*exp(-abs(f)*7.)*.55;dye=smoothstep(.05,-.05,f);}
    float v=lit(p,D0,m,ex,eh-z*.4);top=ramp(C,v);if(dye>0.)top=mix(top,ramp(G,v),dye);
  }
  if(up<1.&&V.z>.5){float v=lit(p,D1,m1,dent,-z*.4)*(1.-min(.86,exp(ds*8.)*.5+exp(ds*34.)*.3));low=ramp(G,v);o=vec4(mix(low,top,up),1.);return;}
  o=mix(sh,vec4(top,1.),up);
}`;
  /* letters and shapes become a soft relief once: blur in three sizes, then height and slopes in one texture */
  var FB = '#version 300 es\nprecision highp float;uniform sampler2D M;uniform vec2 u;uniform vec3 s;out vec4 o;void main(){ivec2 c=ivec2(gl_FragCoord.xy),m=textureSize(M,0)-1;vec3 a=vec3(0.),w=vec3(0.);int n=int(ceil(s.z*2.5));for(int i=-n;i<=n;i++){vec3 k=exp(-float(i*i)/(2.*s*s));a+=k*texelFetch(M,clamp(c+ivec2(u)*i,ivec2(0),m),0).rgb;w+=k;}o=vec4(a/w,1.);}';
  var FC = '#version 300 es\nprecision highp float;uniform sampler2D M;uniform float s;out vec4 o;float H(ivec2 c){vec3 q=texelFetch(M,clamp(c,ivec2(0),textureSize(M,0)-1),0).rgb;return .62*smoothstep(.10,.84,q.r)+.5*min(1.,q.g*1.25);}void main(){ivec2 c=ivec2(gl_FragCoord.xy);float a=H(c+ivec2(-1,-1)),b=H(c+ivec2(0,-1)),e=H(c+ivec2(1,-1)),f=H(c+ivec2(-1,0)),g=H(c+ivec2(1,0)),h=H(c+ivec2(-1,1)),i=H(c+ivec2(0,1)),j=H(c+ivec2(1,1));o=vec4(vec2(e+2.*g+j-a-2.*f-h,h+2.*i+j-a-2.*b-e)/8.*s,H(c),smoothstep(.012,.30,texelFetch(M,c,0).b));}';

  var cv = $('[data-silkcv]'), gl = null, PR = {}, REL = {}, SC = 1, CW = 0, CH = 1, AS = 1, NONE = null;
  function shader(vs, fs) {
    var p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(p, o); });
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return { p: p, u: {} };
  }
  function L(P, k) { return P.u[k] === undefined ? (P.u[k] = gl.getUniformLocation(P.p, k)) : P.u[k]; }
  function boot() {
    try { gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) { gl = null; return false; }
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    PR.main = shader(VS, FS); PR.blur = shader(VS, FB); PR.comb = shader(VS, FC); NONE = tex(1, 1); return true;
  }
  function tex(w, h, src) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); }); return t;
  }
  function relief(name, w, h, s, paint) {
    if (!gl || !w || !h) return; var old = REL[name]; if (old && old.w === w && old.h === h) return;
    var pad = s * 13, k = clamp(660 / Math.max(w, h), .5, 1), tw = Math.ceil((w + 2 * pad) * k), th = Math.ceil((h + 2 * pad) * k), sg = s * k, c = d.createElement('canvas'), x = c.getContext('2d');
    c.width = tw; c.height = th; x.fillRect(0, 0, tw, th); x.scale(k, k); x.translate(pad, pad); x.fillStyle = x.strokeStyle = '#fff'; x.lineJoin = x.lineCap = 'round'; paint(x, w, h);
    gl.activeTexture(gl.TEXTURE0); var a = tex(0, 0, c), b = tex(tw, th), e = tex(tw, th), f = gl.createFramebuffer();
    function pass(P, from, to, set) { gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, to, 0); gl.viewport(0, 0, tw, th); gl.bindTexture(gl.TEXTURE_2D, from); gl.uniform1i(L(P, 'M'), 0); set(); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    pass(PR.blur, a, b, function () { gl.uniform2f(L(PR.blur, 'u'), 1, 0); gl.uniform3f(L(PR.blur, 's'), sg, sg * 3.5, sg * 5.2); });
    pass(PR.blur, b, e, function () { gl.uniform2f(L(PR.blur, 'u'), 0, 1); gl.uniform3f(L(PR.blur, 's'), sg, sg * 3.5, sg * 5.2); });
    pass(PR.comb, e, b, function () { gl.uniform1f(L(PR.comb, 's'), sg / 2.6); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteTexture(a); gl.deleteTexture(e); if (old) gl.deleteTexture(old.t);
    REL[name] = { t: b, w: w, h: h, pad: pad };
  }
  function box(vb, path, st) { return function (x, w, h) { x.scale(w / vb[0], h / vb[1]); var p = new Path2D(path); x.fill(p); if (st) { x.lineWidth = st; x.stroke(p); } }; }
  function mark(path) { return function (x, w) { x.scale(w / 24, w / 24); var p = new Path2D(path); x.fillStyle = '#6e6e6e'; x.fill(p); x.lineWidth = 2.15; x.stroke(p); }; }

  /* everything the next picture needs, in one place; lengths are parts of the screen height */
  var X = { on: false, e: new Float32Array(16), v: [1, .3, 0, 1], n: [0, 0, 0, 0], d0: [0, 0], d1: [0, 0], k: .85, a: .17, gf: 26, c: new Float32Array(12), g: new Float32Array(12), r0: '', r1: '', x0: [0, 0], x1: [0, 0], b: [0, 0], z: [0, 0, 0, 0], zc: [0, 0, 9, .16], s: [-9, 0], y: [0, 0, 0, 0] };
  var Q = { x: 0, y: 0, tx: 0, ty: 0, p: 0, tp: 0 };
  function hem(i, ang, x, y, bow) { var c = Math.cos(ang), s = Math.sin(ang), e = X.e; e[i * 4] = c; e[i * 4 + 1] = s; e[i * 4 + 2] = x * c + y * s; e[i * 4 + 3] = bow || 0; }
  function noHems() { for (var i = 0; i < 4; i++) X.e[i * 4 + 2] = 9; X.n[1] = 0; }
  function range(ang) { var c = Math.cos(ang), s = Math.sin(ang), l = [0, AS * c, s, AS * c + s]; return [Math.min.apply(0, l), Math.max.apply(0, l)]; }
  function setR(i, name, x, y, b) { X['r' + i] = b > .002 && REL[name] ? name : ''; X['x' + i][0] = x; X['x' + i][1] = y; X.b[i] = X['r' + i] ? b : 0; }
  function draw(t) {
    var P = PR.main, i, r; gl.useProgram(P.p); gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(L(P, 'R'), cv.width, cv.height); gl.uniform1f(L(P, 'T'), t); gl.uniform1f(L(P, 'K'), X.k); gl.uniform1f(L(P, 'A'), X.a); gl.uniform1f(L(P, 'GF'), X.gf);
    gl.uniform4fv(L(P, 'E'), X.e); gl.uniform4fv(L(P, 'V'), X.v); gl.uniform4fv(L(P, 'N'), X.n); gl.uniform2fv(L(P, 'D0'), X.d0); gl.uniform2fv(L(P, 'D1'), X.d1); gl.uniform3fv(L(P, 'C'), X.c); gl.uniform3fv(L(P, 'G'), X.g);
    gl.uniform4fv(L(P, 'Z'), X.z); gl.uniform4fv(L(P, 'Zc'), X.zc); gl.uniform2fv(L(P, 'S'), X.s); gl.uniform4fv(L(P, 'Y'), X.y); gl.uniform4f(L(P, 'Q'), Q.x, Q.y, Q.p * .075, .085); gl.uniform2f(L(P, 'B'), X.b[0], X.b[1]);
    for (i = 0; i < 2; i++) { r = REL[X['r' + i]]; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, r ? r.t : NONE); gl.uniform1i(L(P, 'M' + i), i); if (r) gl.uniform4f(L(P, 'X' + i), (X['x' + i][0] - r.pad) / CH, (X['x' + i][1] - r.pad) / CH, CH / (r.w + 2 * r.pad), CH / (r.h + 2 * r.pad)); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------------------------------------------------------------- the page: places are measured once, never while it moves */
  var data = W.SILK, hero = $('.hero'), feats = $('.feats'), ride = $('.ride'), why = $('.why'), room = $('.room'), packs = $('.packs'), start = $('.start'), foot = $('.foot');
  var heroBox = $('.pin--u', hero), tag = $('.hero__tag'), ghostB = $('[data-ghostbox]'), ghost = $('[data-ghost]'), hang = $('[data-hang]'), rideT = $('.ride__g'), rows = $$('[data-row]'), cards = $$('[data-card]'), stops = $$('[data-stop]'), whys = $$('[data-why]'), rail = $('[data-rail]'), pks = $$('[data-pk]'), word = $('[data-word] svg');
  var line = $('[data-thread]'), needle = $('[data-needle]'), G = {}, S = 0, live = false, wind = 0, clock = 0;
  var RC = ['emerald', 'garnet', 'midnight', 'copper', 'plum', 'teal', 'garnet', 'emerald', 'midnight'].map(function (k) { return RAMP[k]; });
  var OC = ['midnight', 'emerald', 'copper', 'plum', 'garnet', 'teal', 'pearl'].map(function (k) { return RAMP[k]; }), OR = ['bag', 'wa', 'truck', 'pin', 'check', 'cash'], OD = [PI, -PI / 2, 0, PI * .78, PI * .5, -PI / 2], WR = ['rs', 'zero', 'truck', 'wa'];
  var probe = d.createElement('i'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100vh;height:100svh;visibility:hidden'; d.body.appendChild(probe);
  function place(el, y) { var r = el.getBoundingClientRect(); return { x: r.left, y: r.top + y, w: r.width, h: r.height, b: r.bottom + y, cx: r.left + r.width / 2, cy: r.top + y + r.height / 2 }; }
  function scale() { var m = fine ? 1.25 : 1.6; SC = Math.min(W.devicePixelRatio || 1, m, Math.sqrt(2.2e6 / (CW * CH))) * slow; var w = Math.round(CW * SC), h = Math.round(CH * SC); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  var slow = 1;
  function measure() {
    var y = W.scrollY, i, p, H; CW = cv.clientWidth; CH = cv.clientHeight; AS = CW / CH; H = G.H = probe.offsetHeight; G.vw = root.clientWidth; G.t = tall.matches; if (gl) scale();
    [['hero', hero], ['feats', feats], ['ride', ride], ['why', why]].forEach(function (s) { p = place(s[1], y); G[s[0]] = { a: p.y, b: Math.max(p.y + 1, p.b - H), t: p.y, e: p.b }; });
    G.store = place(room, y); G.packs = place(packs, y); G.start = place(start, y); G.max = Math.max(1, root.scrollHeight - H); G.pin = [G.hero, G.feats, G.ride, G.why];
    p = $('[data-title=' + (G.t ? 'p' : 'd') + ']'); var r = p.getBoundingClientRect(), h0 = heroBox.getBoundingClientRect(); G.title = { x: r.left, y: r.top - h0.top, w: Math.round(r.width), h: Math.round(r.height), el: p };
    r = rows[0].getBoundingClientRect(); G.rh = r.height; G.row = r.top + r.height / 2 - $('.pin--u', feats).getBoundingClientRect().top;
    [['ride', '.h2', '.stops'], ['why', '.h2', '.why__l']].forEach(function (s) {
      var o = G[s[0]], q = $('.pin--o', { ride: ride, why: why }[s[0]]), t = q.getBoundingClientRect().top, a = $(s[1], q).getBoundingClientRect(), b = $(s[2], q).getBoundingClientRect();
      if (G.t) { var gap = b.top - a.bottom; o.sz = Math.max(90, Math.min(gap * .84, G.vw * .66)); o.cx = G.vw / 2; o.cy = a.bottom - t + gap / 2; } else { o.sz = Math.min(G.vw * .335, H * .6); o.cx = G.vw * .735; o.cy = (H + 78) / 2; }
      o.zx = G.t ? 9 : (a.right + G.vw * .02) / CH; o.zy = [(a.top - t) / CH, (b.bottom - t) / CH];
    });
    G.rail = place(rail, y); G.pk = pks.map(function (e) { var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, w: r.width, ox: e.offsetLeft }; }); G.word = place(word, y); G.wh = place($('.head', packs), y);
    if (gl) reliefs();
  }
  /* what presses through the cloth: the title first, the other shapes one by one while the opening plays */
  var later = [];
  function reliefs() {
    var t = G.title, vb = t.el.viewBox.baseVal, fs = t.w / vb.width * 200; later = [];
    relief('t', t.w, t.h, fs * .034, box([vb.width, vb.height], $('path', t.el).getAttribute('d'), 5));
    var a = Math.round(G.ride.sz), b = Math.round(G.why.sz);
    OR.forEach(function (k) { later.push(function () { relief(k, a, a, a * .0165, mark(data.icons[k])); }); });
    later.push(function () { relief('w', Math.round(G.word.w), Math.round(G.word.h), Math.max(2.6, G.word.w * .0046), function (x, w, h) { x.scale(w / 1600, h / 480); $$('#logo path').forEach(function (p) { x.fill(new Path2D(p.getAttribute('d')), 'evenodd'); }); }); });
    ['rs', 'zero'].forEach(function (k) { later.push(function () { var s = data.shapes[k], w = Math.min(b * 1.16, G.vw * (G.t ? .72 : .4)), h = w * s[1] / s[0]; relief(k, Math.round(w), Math.round(h), b * .0155, box(s, s[2], 6)); }); });
  }
  function rest(sync) { if (!later.length) return; later.shift()(); if (sync) rest(true); else setTimeout(rest, 40); }

  /* ---------------------------------------------------------------- where the silk is for a place on the page. o = opening: 0 covers everything, 1 lies at the right */
  var u8 = ramp(new Float32Array(12), RC[0], RC[0], 0), tone = { c: RAMP.navy, n: null, r: 0, x: 0, y: 0 }, T = { x: 0, v: 0, w: 0 };
  function travel() { var t = S; G.pin.forEach(function (p) { t -= clamp(S - p.a, 0, p.b - p.a); }); return t / CH; }
  function off(p) { return S < p.a ? p.a - S : S > p.b ? p.b - S : 0; }
  function zone(x0, y0, x1, y1, f, lo, hi, soft) { var z = X.z; z[0] = x0; z[1] = y0; z[2] = x1; z[3] = y1; X.zc[0] = f; X.zc[1] = lo; X.zc[2] = hi; X.zc[3] = soft || .16; }
  function shape(i, p, k, b) { var r = REL[k]; if (r) setR(i, k, p.cx - r.w / 2, p.cy - r.h / 2 + off(p), b); }
  function state(o) {
    var H = G.H, t = G.t, v = X.v, f, p, q, k, u, x, y; noHems(); setR(0, '', 0, 0, 0); setR(1, '', 0, 0, 0); X.zc[0] = 0; X.s[1] = 0; X.y[3] = 0; v[0] = 1; v[1] = .3; v[2] = 0; v[3] = 1; X.k = .85; X.a = .17; X.gf = 26; X.d0[0] = X.d1[0] = 0; X.d0[1] = X.d1[1] = -travel(); G.shift = 0;
    /* the opening sheet: it is pulled aside, comes back over the title and then leaves for good */
    if (S <= G.hero.b) {
      f = calm ? 0 : S / G.hero.b; if (f > .84) return false; var hold = o < 1 ? o : 1 - ease(seg(f, .02, .30)), gone = ease(seg(f, .44, .84)), mv = o < 1 ? Math.sin(PI * o) : Math.sin(PI * seg(f, .02, .30)) * .5 + Math.sin(PI * seg(f, .44, .84)) * .8;
      ramp(X.c, RAMP.emerald, RAMP.emerald, 0); v[1] = .28 + .55 * hold + .3 * mv; X.k = mix(.8, 1.12, hold); X.gf = mix(20, 30, hold);
      if (t) {
        u = mix(-.28, (H - Math.min(H * .25, 206)) / CH, hold); hem(0, -PI / 2 - .10, .5 * AS, u, -.10 - .5 * mv); if (gone) hem(1, PI / 2 - .09, .5 * AS, mix(1.3, -.3, gone), .3 * mv); G.shift = (u - (H - Math.min(H * .25, 206)) / CH) * .9; G.lift = 1.3 - mix(1.3, -.3, gone); X.d0[0] = AS; X.d0[1] = 1 + G.shift - G.lift * .9;
      } else {
        u = mix(-.32, AS * .672, hold); hem(0, PI + .13, u, .5, -.07 - .34 * mv); if (gone) hem(1, -.12, mix(AS + .32, -.34, gone), .5, .3 * mv); G.shift = (u - AS * .672) * .86; G.lift = AS + .32 - mix(AS + .32, -.34, gone); X.d0[0] = AS + G.shift - G.lift * .9; X.d0[1] = .3;
      }
      setR(0, 't', G.title.x, G.title.y, 1 - ease(seg(f, .36, .46))); return true;
    }
    /* the ribbon goes from name to name and grows into the next scene */
    p = G.feats; q = calm ? 0 : seg(S, p.a - H * .7, p.a); if (S < p.a - H * .7) return false;
    if (S < G.ride.a - 1 && !calm) {
      f = seg(S, p.a, p.b); u = steps(seg(f, 0, .9), 9, .5); k = Math.min(7, Math.floor(u)); x = u - k; ramp(X.c, RC[k], RC[k + 1], x); var g = ease(seg(f, .915, 1)); G.grow = g;
      y = (G.row + u * G.rh + off(p)) / CH; var hh = (G.rh * .5 + (t ? 3 : 5)) / CH, mvv = Math.sin(PI * x);
      if (S <= p.b) { hem(0, -PI / 2, 0, mix(y - hh, -.3, g), mvv * .05); hem(1, PI / 2, 0, mix(y + hh, H / CH + .35, g), -mvv * .05); if (q < 1) hem(2, .32, mix(-.4, AS + .5, ease(q)), y); zone(-.5, y - hh, t ? 9 : G.vw * .5 / CH, y + hh, .8 * (1 - g), 0, .40, .1); }
      v[3] = mix(.62, 1, g); v[0] = mix(.17 + .22 * mvv, 1, g); v[1] = mix(.62, .3, g); X.gf = mix(t ? 130 : 96, 26, g); X.k = mix(1.25, .85, g); X.a = mix(.13, .17, g); X.d0[0] = -u * .4 * (1 - g); X.d0[1] = mix(y, -travel(), g);
      if (S > p.b) X.d0[1] = -travel();
      p = G.ride; shape(0, p, 'bag', ease(seg(S, p.a - H * .55, p.a))); if (S > G.feats.b) zone(-1, p.zy[0] + off(p) / CH - .05, p.zx, p.zy[1] + off(p) / CH + .05, .62, 0, .36); return true;
    }
    /* six sheets, each one pulled away in its own direction */
    p = G.ride;
    if (S <= p.b && !calm) {
      f = seg(S, p.a, p.b) * 6; k = Math.min(5, Math.floor(f)); q = seg(f - k, .5, 1); var e = io(q), a = OD[k], r = range(a), m = Math.sin(PI * e), last = k === 5; ramp(X.c, OC[k], OC[k], 0); ramp(X.g, OC[k + 1], OC[k + 1], 0);
      if (q > 0) { v[2] = 1; x = mix(r[1] + .16, r[0] - .3, e); hem(0, a, 0, 0, .55 * m); X.e[2] = x; v[1] = .3 + .65 * m; X.d0[0] -= Math.cos(a) * e * 1.1; X.d0[1] -= Math.sin(a) * e * 1.1; }
      shape(0, p, OR[k], 1 - ease(q * 2.4)); if (last) shape(1, G.why, 'rs', 0); else shape(1, p, OR[k + 1], ease(seg(q, .4, 1))); zone(-1, p.zy[0] - .05, p.zx, p.zy[1] + .05, .62, 0, .36); if (last && q > 0) X.zc[0] = 0; X.a = last && q > .5 ? .15 : .17; X.d1[1] -= .37 * (k + 1); X.d0[1] -= .37 * k; X.d0[0] += .21 * k; X.d1[0] += .21 * (k + 1); return true;
    }
    /* without motion: the order lies on one still sheet, the pearl one follows right under it */
    if (calm && S > p.t - H * 1.1 && S < p.e) {
      ramp(X.c, RAMP.midnight, RAMP.midnight, 0); x = (p.e - S) / CH; hem(0, -PI / 2, 0, (p.t - S) / CH, 0); hem(1, PI / 2, 0, x, 0); zone(-1, -9, 9, 9, .75, 0, .36);
      if (x < H / CH + .1) { ramp(X.g, RAMP.pearl, RAMP.pearl, 0); v[2] = 1; X.a = .15; X.d1[1] -= 2.22; X.d1[0] += 1.26; shape(1, G.why, 'zero', t ? 0 : 1); } return true;
    }
    /* pearl: shapes rise and sink */
    p = G.why; var sy = (G.store.y - S) / CH;
    if (sy > -.12 && S > (calm ? p.t : G.ride.b) && S < G.rail.y) {
      f = seg(S, p.a, p.b) * 4; k = Math.min(3, Math.floor(f)); q = k < 3 ? seg(f - k, .56, 1) : 0; x = seg(S, p.a - H * .6, p.a); X.d0[1] -= 2.22; X.d0[0] += 1.26;
      var b0 = (k ? 1 : ease(x)) * (1 - ease(q * 2)), b1 = ease(q * 2 - 1), z = off(p) / CH; if (calm) { b0 = t ? 0 : 1; b1 = 0; k = 1; }
      if (sy > H / CH + .1) { ramp(X.c, RAMP.pearl, RAMP.pearl, 0); X.a = .14; shape(0, p, WR[k], b0); if (b1) shape(1, p, WR[k + 1], b1); zone(-1, p.zy[0] + z - .05, p.zx, p.zy[1] + z + .05, .7, .47, 9); return true; }
      ramp(X.g, RAMP.pearl, RAMP.pearl, 0); X.d1[1] = X.d0[1]; X.d1[0] = X.d0[0]; v[2] = 1; X.a = .15; shape(1, p, WR[k], b0);
    }
    /* your store: the cloth takes the colour that is picked; a length of it hangs on behind the packages */
    var by = (G.rail.y - 52 - S) / CH, hang = G.rail.b + CH * .045;
    if (sy < H / CH + .1 && S < hang) {
      X.d0[0] = 0; X.d0[1] = -travel(); ramp(X.c, tone.c, tone.c, 0); hem(0, -PI / 2, 0, sy, .02 * wind); if (by < 1.4) hem(1, PI / 2, 0, by, .02 * wind);
      if (tone.n) { ramp(X.g, tone.n, tone.n, 0); X.y[0] = tone.x; X.y[1] = tone.y - S / CH; X.y[2] = tone.r; X.y[3] = 1; v[2] = 0; }
      if (by < 1.4 && !calm) { X.n[0] = T.x / CH; X.n[1] = T.w / 2 / CH; X.n[2] = (hang - S) / CH; X.n[3] = clamp(T.v * .00005, -.08, .08); if (by < -.2) { X.e[4] = 0; X.e[5] = 1; X.e[6] = -8; X.e[2] = 9; } v[1] = .55; X.gf = 58; zone(-1, (G.wh.y - S) / CH - .04, 9, 9, .5, 0, .40, .1); } else zone(-1, sy + .1, 9, 9, .4, 0, .40);
      return true;
    }
    /* the last sheet: the whole end of the page lies on it */
    sy = (G.start.y - S) / CH; if (sy > H / CH + .1) return false;
    hem(0, -PI / 2 - .05, .5 * AS, sy, .05 + .03 * wind); ramp(X.c, RAMP.emerald, RAMP.emerald, 0); x = calm ? 1 : ease(seg(S, G.word.cy - H * 1.02, G.word.cy - H * .72)); setR(0, 'w', G.word.x, G.word.y - S, x); y = (G.word.y - S) / CH - .06; zone(-1, sy + .2, 9, y, .6, 0, .36, .12);
    X.s[0] = -.6 + ((clock * .55) % 4.6); X.s[1] = x * .75; return true;
  }

  /* ---------------------------------------------------------------- the words follow the same place */
  var seen = -1;
  function pick(l, k) { l.forEach(function (e, j) { cls(e, 'on', j === k); }); }
  function flow() {
    var f, u, k, g; put(line, 'transform', 'scaleY(' + (S / G.max).toFixed(4) + ')'); put(needle, 'transform', T3(0, S / G.max * (G.lh - 46)));
    if (calm) return;
    f = S / G.hero.b; cls(heroBox, 'is-over', f > .37);
    if (S < G.hero.b + G.H) { k = intro.on ? 1 - out(seg(intro.t, 1.75, 2.8)) : ease(seg(f, .05, .26)); u = (G.shift - (f > .44 ? G.lift || 0 : 0) * .9) * CH; put(tag, 'transform', G.t ? T3(-k * G.vw * 1.05, u) : T3(u, -k * G.H * .98)); }
    if (S > G.feats.a - G.H && S < G.feats.b + G.H) {
      f = seg(S, G.feats.a, G.feats.b); u = steps(seg(f, 0, .9), 9, .5); k = Math.round(u); put(ghostB, 'transform', T3(0, u * G.rh)); put(ghost, 'transform', T3(0, -u * G.rh)); put(ghostB, 'opacity', (seg(S, G.feats.a - G.H * .42, G.feats.a - G.H * .3) * (1 - seg(f, .915, .94))).toFixed(3)); pick(cards, k);
      g = seg(f, .895, .965); put(hang, 'transform', T3(0, Math.pow(g, 1.8) * G.H * (G.t ? .62 : -1)));
    }
    if (S > G.ride.b - G.H * 1.2 && S < G.why.b) { g = io(seg(seg(S, G.ride.a, G.ride.b) * 6 - 5, .5, 1)); put(rideT, 'transform', T3(0, -g * 1.1 * CH)); put(rideT, 'opacity', (1 - seg(g, .22, .48)).toFixed(3)); }
    if (S > G.ride.a - G.H && S < G.why.b) pick(stops, clamp(Math.floor(seg(S, G.ride.a, G.ride.b) * 6 + .24), 0, 5));
    if (S > G.ride.b - G.H && S < G.store.b) pick(whys, clamp(Math.floor(seg(S, G.why.a, G.why.b) * 4 + .2), 0, 3));
  }

  /* ---------------------------------------------------------------- one clock for everything */
  var lenis = null, last = 0, raf = 0, idle = 0, bad = 0, good = 0, shown = false, sig = '';
  if (!calm && fine && W.Lenis) lenis = new Lenis({ lerp: .1, wheelMultiplier: 1, anchors: true, autoRaf: false });
  function show(on) { if (on !== shown) { shown = on; cv.classList.toggle('on', on); } }
  function frame(force) { var o = intro.on ? intro.pull() : 1, on = gl ? state(o) : false; if (intro.on) intro.light(); if (S !== seen || intro.on || force) { seen = S; flow(); } if (on) draw(clock); show(on); return on; }
  function tick(now) {
    raf = 0; var dt = clamp(last ? (now - last) / 1000 : .016, .001, .05), real = now - last; last = now; if (lenis) lenis.raf(now);
    var y = lenis ? lenis.scroll : W.scrollY, vel = Math.abs(y - S) / dt / G.H; wind += (clamp(vel * .5, 0, 1.4) - wind) * Math.min(1, dt * 5); S = clamp(y, 0, G.max + 200); clock += dt * (.85 + wind * 1.6);
    if (intro.run) intro.step(dt);
    if (tone.n) { tone.r += dt * mix(1.1, 2.6, clamp(tone.r / 1.4, 0, 1)); if (tone.r > tone.far) { tone.c = tone.n; tone.n = null; } }
    if (T.go) { var k = 1 - Math.exp(-dt * 9), x = T.x; T.x += (T.tx - T.x) * k; T.v += ((T.x - x) / dt - T.v) * Math.min(1, dt * 12); T.w += (T.tw - T.w) * k; if (Math.abs(T.tx - T.x) < .1 && Math.abs(T.v) < 2) { T.x = T.tx; T.v = 0; T.go = false; } }
    Q.x += (Q.tx - Q.x) * Math.min(1, dt * 12); Q.y += (Q.ty - Q.y) * Math.min(1, dt * 12); Q.p += (Q.tp - Q.p) * Math.min(1, dt * 6);
    var on = frame(false);
    /* a slow machine gets a smaller picture of the cloth, never fewer frames */
    if (on && !intro.on && real < 200) { if (real > 23) { bad++; good = 0; } else if (++good > 30) bad = 0; if (bad > 26 && slow > .45) { slow *= .8; bad = 0; scale(); draw(clock); } }
    idle = on || vel > .001 || T.go || tone.n ? 0 : idle + 1; if (lenis || idle < 30) wake();
  }
  function wake() { if (!raf && live) raf = requestAnimationFrame(tick); }

  /* ---------------------------------------------------------------- the refresh: letters press through the silk, light runs over them, the sheet is pulled away */
  var intro = {
    on: false, run: false, t: 0, rate: 1, end: 2.9,
    isActive: function () { return intro.on; }, time: function (t) { if (t === undefined || !G.pin) return intro.t; intro.t = t; clock = 3 + t; root.classList.toggle('is-in', t > 1.75); frame(true); }, play: function () { intro.run = true; }, pause: function () { intro.run = false; }, fast: function () { intro.rate = 2.6; },
    pull: function () { return ease(Math.pow(seg(intro.t, 1.15, 2.72), .9)); },
    light: function () { X.s[0] = mix(-.55, AS + 1, Math.pow(seg(intro.t, 0, 1.75), .85)); X.s[1] = .58; X.b[0] *= mix(.7, 1, out(intro.t / 1.1)); },
    step: function (dt) { intro.t += dt * intro.rate; if (intro.t > 1.75) root.classList.add('is-in'); if (intro.t > intro.end) settle(); }
  };
  function settle() { drop(); intro.on = intro.run = false; root.classList.add('is-in', 'is-lit', 'is-done'); if (lenis) lenis.start(); live = true; seen = -1; rest(); warm(); wake(); W.__ready = true; }
  var moved = 0;
  function warm() { var q = $$('img[loading=lazy]'); (function next() { if (performance.now() - moved < 220) { setTimeout(next, 240); return; } var i = q.shift(); if (!i) return; i.loading = 'eager'; (i.decode ? i.decode().catch(function () {}) : Promise.resolve()).then(function () { setTimeout(next, 16); }); })(); }

  /* ---------------------------------------------------------------- things to press */
  (function () {
    var sw = $$('button[data-tone]', room), cur = 'navy';
    sw.forEach(function (b) { b.addEventListener('click', function () {
      var k = b.getAttribute('data-tone'); if (k === cur) return; cur = k; room.setAttribute('data-tone', k); sw.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      if (tone.n) tone.c = tone.n; if (calm || !gl) { tone.c = RAMP[k]; tone.n = null; frame(true); return; }
      var r = b.getBoundingClientRect(); tone.x = (r.left + r.width / 2) / CH; tone.y = (r.top + r.height / 2 + S) / CH; tone.n = RAMP[k]; tone.r = .02; tone.far = Math.hypot(Math.max(tone.x, AS - tone.x), 1.2) + .2; wake();
    }); });
    $$('[data-seg]', room).forEach(function (e) { var bs = $$('button', e); bs.forEach(function (b, k) { b.addEventListener('click', function () { e.setAttribute('data-at', k); room.setAttribute('data-' + e.getAttribute('data-seg'), b.getAttribute('data-v')); bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); }); }); });
  })();
  var now = 2, back = 0;
  function hangTo(k, hard) { now = k; pks.forEach(function (e, j) { cls(e, 'is-on', j === k); }); T.tx = G.t ? G.vw / 2 : G.pk[k].x; T.tw = G.pk[k].w + (G.t ? 0 : 2); if (hard) { T.x = T.tx; T.w = T.tw; T.v = 0; } else { T.go = true; wake(); } }
  (function () {
    pks.forEach(function (e, k) { ['pointerenter', 'focusin'].forEach(function (n) { e.addEventListener(n, function (v) { if (G.t || (n === 'pointerenter' && v.pointerType === 'touch')) return; clearTimeout(back); hangTo(k); }); }); });
    rail.addEventListener('pointerleave', function () { if (G.t) return; clearTimeout(back); back = setTimeout(function () { if (!rail.contains(d.activeElement)) hangTo(2); }, 700); });
    rail.addEventListener('scroll', function () { if (!G.t) return; var m = rail.scrollLeft + G.vw / 2, b = 0, n = 1e9; G.pk.forEach(function (p, k) { var x = Math.abs(p.ox + p.w / 2 - m); if (x < n) { n = x; b = k; } }); if (b !== now) hangTo(b); }, { passive: true });
    var sg = $('[data-period]'), bs = $$('button', sg);
    bs.forEach(function (b, i) { b.addEventListener('click', function () {
      var v = b.getAttribute('data-v'); sg.setAttribute('data-at', i); bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      $$('.pk__p').forEach(function (p) { var on = p.getAttribute('data-p') === v; p.classList.toggle('on', on); if (on) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true'); });
      $$('[data-href]').forEach(function (a) { a.href = a.getAttribute('data-href') + '&period=' + v; });
    }); });
  })();
  (function () {
    var t = $$('[data-tabs] [role=tab]'), bar = $('[data-tabline]');
    function go(b, f) { t.forEach(function (o, i) { var on = o === b, p = d.getElementById(o.getAttribute('aria-controls')); o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; p.hidden = !on; if (on) { bar.style.transform = G.t ? 'translateX(' + i * 100 + '%)' : 'translateY(' + i * 100 + '%)'; if (!calm && p.animate) p.animate([{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' }); } }); if (f) b.focus(); }
    t.forEach(function (b, i) { b.addEventListener('click', function () { go(b); }); b.addEventListener('keydown', function (e) { var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); go(t[(i + k + t.length) % t.length], true); } }); });
  })();
  var menu = $('[data-menu]'), sheet = $('[data-sheet]'), shut = 0;
  $$('a', sheet).forEach(function (a, i) { a.style.setProperty('--i', i); });
  menu.addEventListener('click', function () {
    var o = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', o); menu.setAttribute('aria-label', o ? 'Close' : 'Menu'); clearTimeout(shut); if (lenis) lenis[o ? 'stop' : 'start'](); root.style.overflow = o ? 'hidden' : '';
    if (o) { sheet.hidden = false; void sheet.offsetWidth; sheet.classList.add('on'); } else { sheet.classList.remove('on'); shut = setTimeout(function () { sheet.hidden = true; }, calm ? 0 : 560); }
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) { menu.click(); menu.focus(); } });
  if (fine && !calm) {
    W.addEventListener('pointermove', function (e) { Q.tx = e.clientX / CH; Q.ty = e.clientY / CH; if (Q.p < .02) { Q.x = Q.tx; Q.y = Q.ty; } Q.tp = 1; clearTimeout(Q.w); Q.w = setTimeout(function () { Q.tp = 0; }, 900); }, { passive: true });
    d.addEventListener('pointerleave', function () { Q.tp = 0; });
  }
  /* keyboard: whatever gets the focus comes into view, also while the page is still moving */
  d.addEventListener('focusin', function (e) {
    var x = e.target, r; if (!lenis || !x.matches(':focus-visible') || x.closest('.pin,header,.head')) return;
    r = x.getBoundingClientRect(); if (lenis.isScrolling || r.top < 90 || r.bottom > W.innerHeight - 30) lenis.scrollTo(W.scrollY + r.top + r.height / 2 - W.innerHeight * .5, { immediate: true, force: true });
  });
  function goTo(y) { if (lenis) lenis.scrollTo(y, { duration: 1 }); else W.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); }
  rows.forEach(function (r, k) { r.addEventListener('focusin', function () { if (calm || !$('a', r).matches(':focus-visible')) return; goTo(G.feats.a + (k + .22) / 9 * .9 * (G.feats.b - G.feats.a)); }); });

  /* ---------------------------------------------------------------- start */
  W.__intro = intro; W.__lenis = lenis;
  W.__go = function (id, f) { var p = G[id], y = p.b > p.a ? mix(p.a, p.b, f) : p.y + (f - .5) * G.H; if (!p.a && p.a !== 0) y = p.y - G.H + f * (p.h + G.H); if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else W.scrollTo(0, y); };
  function again() { measure(); G.lh = $('.thread').clientHeight; hangTo(now, true); if (G.t && !again.r) { again.r = true; rail.scrollLeft = G.pk[2].ox + G.pk[2].w / 2 - G.vw / 2; } seen = -1; if (live || calm) { S = lenis ? lenis.scroll : W.scrollY; frame(true); if (later.length) rest(); } }
  /* the picture the page waited behind gives way to the live one */
  function open(ms) {
    if (!lead) return; lead.style.pointerEvents = 'none';
    try { lead.animate([{ opacity: 0 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }).onfinish = drop; } catch (e) { drop(); }
  }
  function nogl() { root.classList.add('nogl', 'calm'); root.classList.remove('live'); drop(); calm = true; }
  var ok = boot(); if (!ok) nogl();
  function begin() {
    if (begin.on) return; begin.on = true;
    if (ok) { var bad = [PR.main, PR.blur, PR.comb].some(function (p) { return !gl.getProgramParameter(p.p, gl.LINK_STATUS); }); if (bad) { gl = null; ok = false; nogl(); } }
    again();
    if (calm) { if (gl) { while (later.length) later.shift()(); X.on = true; } root.classList.add('is-in', 'is-lit', 'is-done'); stops.concat(whys).forEach(function (e) { e.classList.add('on'); }); frame(true); W.__ready = true; W.addEventListener('scroll', function () { S = W.scrollY; frame(true); }, { passive: true }); if (jump) jump.scrollIntoView(); return; }
    if (still || jump) { settle(); if (jump) { if (lenis) lenis.resize(); goTo(jump.getBoundingClientRect().top + W.scrollY); } return; }
    if (lenis) lenis.stop(); intro.on = true; live = true; intro.time(0); root.classList.add('is-lit');
    requestAnimationFrame(function () { requestAnimationFrame(function () { performance.mark('go'); last = 0; intro.play(); open(320); wake(); setTimeout(rest, 350); }); });
  }
  /* the program is compiled in the background; the fonts come in meanwhile */
  Promise.all(['560 40px Bodoni', '400 17px Jost', '500 17px Jost'].map(function (f) { return Promise.resolve(d.fonts.load(f)).catch(function () {}); }).concat(new Promise(function (r) {
    var x = ok && gl.getExtension('KHR_parallel_shader_compile'), n = 0; if (!x) { setTimeout(r, 0); return; } (function look() { if (++n > 90 || gl.getProgramParameter(PR.main.p, x.COMPLETION_STATUS_KHR)) r(); else setTimeout(look, 16); })();
  }))).then(begin); setTimeout(begin, 2600);
  ['wheel', 'touchmove', 'keydown'].forEach(function (n) { W.addEventListener(n, function () { if (intro.on) intro.fast(); }, { passive: true }); });
  W.addEventListener('scroll', function () { moved = performance.now(); idle = 0; wake(); }, { passive: true });
  var lw = root.clientWidth, lh = W.innerHeight, tm = 0;
  W.addEventListener('resize', function () { var w = root.clientWidth, h = W.innerHeight; if (w === lw && !fine && Math.abs(h - lh) < 160) return; lw = w; lh = h; clearTimeout(tm); tm = setTimeout(again, 60); });
  W.addEventListener('load', function () { if (begin.on && !intro.on) again(); });
  if (W.ResizeObserver) { var first = true; new ResizeObserver(function () { if (first) { first = false; return; } if (live && !intro.on) { clearTimeout(tm); tm = setTimeout(again, 40); } }).observe($('.asks')); }
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gl = null; show(false); });
  cv.addEventListener('webglcontextrestored', function () { REL = {}; PR = {}; if (boot()) again(); });
})();
