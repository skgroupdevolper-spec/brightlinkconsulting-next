/* Brightlink — red smoke that follows the mouse (a small WebGL fluid simulation).
   Off on phones/touch, for "reduce motion", and when WebGL float textures are not available. */
(function () {
  if (window.__blcSmoke) return;
  window.__blcSmoke = 1;
  if (/^\/(portal|admin)/.test(location.pathname)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(pointer: coarse)').matches || innerWidth < 900) return;

  var CFG = {
    SIM: 128, DYE: 640,
    DENSITY_DISS: 4.2, VELOCITY_DISS: 1.6, PRESSURE: 0.12, PRESSURE_ITER: 18,
    CURL: 22,              // swirl: the zig-zag curls in the trail
    RADIUS: 0.22, FORCE: 5200,
    IDLE_MS: 2500
  };
  // theme colours (red, deep red, rose), kept dim because the smoke adds up
  var COLORS = [[0.92, 0.14, 0.2], [0.55, 0.05, 0.09], [1, 0.36, 0.42], [0.77, 0.07, 0.12]];

  var canvas = document.createElement('canvas');
  canvas.className = 'blc-smoke';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9990;display:block';

  var params = { alpha: true, depth: false, stencil: false, antialias: false, preserveDrawingBuffer: false, premultipliedAlpha: true };
  var gl = canvas.getContext('webgl2', params), isGL2 = !!gl;
  if (!gl) gl = canvas.getContext('webgl', params) || canvas.getContext('experimental-webgl', params);
  if (!gl) return;

  var halfType, linear;
  if (isGL2) {
    gl.getExtension('EXT_color_buffer_float');
    halfType = gl.HALF_FLOAT;
    linear = !!gl.getExtension('OES_texture_float_linear') || true; // half floats filter linearly in WebGL2
  } else {
    var hf = gl.getExtension('OES_texture_half_float');
    if (!hf) return;
    halfType = hf.HALF_FLOAT_OES;
    linear = !!gl.getExtension('OES_texture_half_float_linear');
  }
  var internal = isGL2 ? gl.RGBA16F : gl.RGBA;
  var filtering = linear ? gl.LINEAR : gl.NEAREST;

  // ---------- shaders ----------
  function sh(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  var VS = sh(gl.VERTEX_SHADER, [
    'precision highp float;attribute vec2 aPosition;varying vec2 vUv,vL,vR,vT,vB;uniform vec2 texelSize;',
    'void main(){vUv=aPosition*.5+.5;vL=vUv-vec2(texelSize.x,0.);vR=vUv+vec2(texelSize.x,0.);vT=vUv+vec2(0.,texelSize.y);vB=vUv-vec2(0.,texelSize.y);gl_Position=vec4(aPosition,0.,1.);}'
  ].join(''));
  function prog(fs) {
    var p = gl.createProgram();
    gl.attachShader(p, VS); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision highp float;precision highp sampler2D;varying vec2 vUv,vL,vR,vT,vB;' + fs));
    gl.bindAttribLocation(p, 0, 'aPosition');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
    return { p: p, u: u };
  }
  var P;
  try {
    P = {
      clear: prog('uniform sampler2D uTexture;uniform float value;void main(){gl_FragColor=value*texture2D(uTexture,vUv);}'),
      splat: prog('uniform sampler2D uTarget;uniform float aspectRatio,radius;uniform vec3 color;uniform vec2 point;void main(){vec2 p=vUv-point;p.x*=aspectRatio;vec3 s=exp(-dot(p,p)/radius)*color;gl_FragColor=vec4(texture2D(uTarget,vUv).xyz+s,1.);}'),
      advect: prog('uniform sampler2D uVelocity,uSource;uniform vec2 texelSize;uniform float dt,dissipation;void main(){vec2 c=vUv-dt*texture2D(uVelocity,vUv).xy*texelSize;gl_FragColor=texture2D(uSource,c)/(1.+dissipation*dt);}'),
      divergence: prog('uniform sampler2D uVelocity;void main(){float L=texture2D(uVelocity,vL).x,R=texture2D(uVelocity,vR).x,T=texture2D(uVelocity,vT).y,B=texture2D(uVelocity,vB).y;vec2 C=texture2D(uVelocity,vUv).xy;if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;gl_FragColor=vec4(.5*(R-L+T-B),0.,0.,1.);}'),
      curl: prog('uniform sampler2D uVelocity;void main(){float L=texture2D(uVelocity,vL).y,R=texture2D(uVelocity,vR).y,T=texture2D(uVelocity,vT).x,B=texture2D(uVelocity,vB).x;gl_FragColor=vec4(.5*(R-L-T+B),0.,0.,1.);}'),
      vorticity: prog('uniform sampler2D uVelocity,uCurl;uniform float curl,dt;void main(){float L=texture2D(uCurl,vL).x,R=texture2D(uCurl,vR).x,T=texture2D(uCurl,vT).x,B=texture2D(uCurl,vB).x,C=texture2D(uCurl,vUv).x;vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+.0001;f*=curl*C;f.y*=-1.;vec2 v=texture2D(uVelocity,vUv).xy+f*dt;gl_FragColor=vec4(clamp(v,-1000.,1000.),0.,1.);}'),
      pressure: prog('uniform sampler2D uPressure,uDivergence;void main(){float L=texture2D(uPressure,vL).x,R=texture2D(uPressure,vR).x,T=texture2D(uPressure,vT).x,B=texture2D(uPressure,vB).x,d=texture2D(uDivergence,vUv).x;gl_FragColor=vec4((L+R+B+T-d)*.25,0.,0.,1.);}'),
      gradient: prog('uniform sampler2D uPressure,uVelocity;void main(){float L=texture2D(uPressure,vL).x,R=texture2D(uPressure,vR).x,T=texture2D(uPressure,vT).x,B=texture2D(uPressure,vB).x;vec2 v=texture2D(uVelocity,vUv).xy-vec2(R-L,T-B);gl_FragColor=vec4(v,0.,1.);}'),
      display: prog('uniform sampler2D uTexture;void main(){vec3 c=texture2D(uTexture,vUv).rgb;float a=clamp(max(c.r,max(c.g,c.b)),0.,.92);gl_FragColor=vec4(min(c,vec3(a)),a);}')
    };
  } catch (e) { return; }

  // full-screen quad
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);
  function blit(target) {
    if (target) { gl.viewport(0, 0, target.w, target.h); gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb); }
    else { gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  // ---------- frame buffers ----------
  function fbo(w, h) {
    gl.activeTexture(gl.TEXTURE0);
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtering);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtering);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, gl.RGBA, halfType, null);
    var fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fbo');
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { t: t, fb: fb, w: w, h: h, tx: 1 / w, ty: 1 / h, use: function (id) { gl.activeTexture(gl.TEXTURE0 + id); gl.bindTexture(gl.TEXTURE_2D, t); return id; } };
  }
  function dbl(w, h) {
    var a = fbo(w, h), b = fbo(w, h);
    return { w: w, h: h, tx: a.tx, ty: a.ty, get read() { return a; }, get write() { return b; }, swap: function () { var x = a; a = b; b = x; } };
  }
  function res(r) {
    var ar = gl.drawingBufferWidth / gl.drawingBufferHeight; if (ar < 1) ar = 1 / ar;
    var mn = Math.round(r), mx = Math.round(r * ar);
    return gl.drawingBufferWidth > gl.drawingBufferHeight ? { w: mx, h: mn } : { w: mn, h: mx };
  }
  var dye, vel, divg, curlF, prs;
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var W = Math.floor(innerWidth * dpr), H = Math.floor(innerHeight * dpr);
    if (canvas.width === W && canvas.height === H && dye) return;
    canvas.width = W; canvas.height = H;
    var s = res(CFG.SIM), d = res(CFG.DYE);
    dye = dbl(d.w, d.h); vel = dbl(s.w, s.h);
    divg = fbo(s.w, s.h); curlF = fbo(s.w, s.h); prs = dbl(s.w, s.h);
  }
  try { document.body.appendChild(canvas); size(); } catch (e) { canvas.remove(); return; }

  // ---------- simulation ----------
  function use(p) { gl.useProgram(p.p); return p.u; }
  function step(dt) {
    gl.disable(gl.BLEND);
    var u = use(P.curl);
    gl.uniform2f(u.texelSize, vel.tx, vel.ty); gl.uniform1i(u.uVelocity, vel.read.use(0)); blit(curlF);
    u = use(P.vorticity);
    gl.uniform2f(u.texelSize, vel.tx, vel.ty); gl.uniform1i(u.uVelocity, vel.read.use(0)); gl.uniform1i(u.uCurl, curlF.use(1));
    gl.uniform1f(u.curl, CFG.CURL); gl.uniform1f(u.dt, dt); blit(vel.write); vel.swap();
    u = use(P.divergence);
    gl.uniform2f(u.texelSize, vel.tx, vel.ty); gl.uniform1i(u.uVelocity, vel.read.use(0)); blit(divg);
    u = use(P.clear);
    gl.uniform1i(u.uTexture, prs.read.use(0)); gl.uniform1f(u.value, CFG.PRESSURE); blit(prs.write); prs.swap();
    u = use(P.pressure);
    gl.uniform2f(u.texelSize, vel.tx, vel.ty); gl.uniform1i(u.uDivergence, divg.use(0));
    for (var i = 0; i < CFG.PRESSURE_ITER; i++) { gl.uniform1i(u.uPressure, prs.read.use(1)); blit(prs.write); prs.swap(); }
    u = use(P.gradient);
    gl.uniform2f(u.texelSize, vel.tx, vel.ty); gl.uniform1i(u.uPressure, prs.read.use(0)); gl.uniform1i(u.uVelocity, vel.read.use(1)); blit(vel.write); vel.swap();
    u = use(P.advect);
    gl.uniform2f(u.texelSize, vel.tx, vel.ty);
    var v = vel.read.use(0); gl.uniform1i(u.uVelocity, v); gl.uniform1i(u.uSource, v);
    gl.uniform1f(u.dt, dt); gl.uniform1f(u.dissipation, CFG.VELOCITY_DISS); blit(vel.write); vel.swap();
    gl.uniform1i(u.uVelocity, vel.read.use(0)); gl.uniform1i(u.uSource, dye.read.use(1));
    gl.uniform1f(u.dissipation, CFG.DENSITY_DISS); blit(dye.write); dye.swap();
  }
  function splat(x, y, dx, dy, c) {
    gl.disable(gl.BLEND);
    var ar = canvas.width / canvas.height, r = CFG.RADIUS / 100;
    if (ar > 1) r *= ar;
    var u = use(P.splat);
    gl.uniform1i(u.uTarget, vel.read.use(0)); gl.uniform1f(u.aspectRatio, ar);
    gl.uniform2f(u.point, x, y); gl.uniform3f(u.color, dx, dy, 0); gl.uniform1f(u.radius, r);
    blit(vel.write); vel.swap();
    gl.uniform1i(u.uTarget, dye.read.use(0)); gl.uniform3f(u.color, c[0], c[1], c[2]);
    blit(dye.write); dye.swap();
  }
  function render() {
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.BLEND);
    var u = use(P.display);
    gl.uniform1i(u.uTexture, dye.read.use(0));
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  // ---------- pointer ----------
  var ptr = { x: 0, y: 0, dx: 0, dy: 0, moved: false, seen: false }, ci = 0, colorT = 0;
  function color() {
    var c = COLORS[ci % COLORS.length];
    return [c[0] * 0.09, c[1] * 0.09, c[2] * 0.09];
  }
  var cur = color();
  var last = performance.now(), lastMove = 0, running = false;
  function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.0166); last = now;
    size();
    colorT += dt * 1.4;
    if (colorT >= 1) { colorT = 0; ci++; cur = color(); }
    if (ptr.moved) { ptr.moved = false; splat(ptr.x, ptr.y, ptr.dx * CFG.FORCE, ptr.dy * CFG.FORCE, cur); }
    step(dt);
    render();
    if (now - lastMove < CFG.IDLE_MS && !document.hidden) requestAnimationFrame(loop);
    else { running = false; gl.clearColor(0, 0, 0, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clear(gl.COLOR_BUFFER_BIT); }
  }
  function wake() {
    lastMove = performance.now();
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
  }
  addEventListener('mousemove', function (e) {
    var x = e.clientX / innerWidth, y = 1 - e.clientY / innerHeight;
    if (!ptr.seen) { ptr.seen = true; ptr.x = x; ptr.y = y; return; }
    var ar = innerWidth / innerHeight;
    ptr.dx = (x - ptr.x) * (ar < 1 ? ar : 1);
    ptr.dy = (y - ptr.y) / (ar > 1 ? ar : 1);
    ptr.x = x; ptr.y = y;
    ptr.moved = Math.abs(ptr.dx) > 0 || Math.abs(ptr.dy) > 0;
    wake();
  }, { passive: true });
  addEventListener('mousedown', function (e) {
    // a small burst on click
    var x = e.clientX / innerWidth, y = 1 - e.clientY / innerHeight, c = COLORS[(ci + 1) % COLORS.length];
    splat(x, y, 10 * (Math.random() - .5) * 60, 30 * (Math.random() - .5) * 60, [c[0] * 1.2, c[1] * 1.2, c[2] * 1.2]);
    wake();
  }, { passive: true });
  addEventListener('mouseout', function (e) { if (!e.relatedTarget) ptr.seen = false; });
})();
