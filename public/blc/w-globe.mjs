/* Brightlink — 3D visa globe (Three.js). Dot-matrix earth, flight arcs from Dubai, destination focus. */
import * as THREE from 'three';
const MASK = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg/wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA/v8/AOD//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+///D/////5//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAH/j/+//////8PAAAAgB0AAHgAAAAAAH8AAAAAAAAAAAAAAAAAAAAAAAAAAOD//wP8//////8BAACAfx4AAAAAAAAAAP4AAAAAAAAAAAAAAAAAAAAAAAA4+I73//n///////8AAAAAfwAAAAAAAAAAAAAfAAAAAAAAAAAAAAAAAAAAAOAQACDwP4D///////8BAAAAPAQAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAADzAgPP5H8D//////38AAAAAAAAAAAAA4AEAAAD+DwAAAAAAAAAAAAAAAAAAAIC/g7PfBwAA/v////8AAAAAAAAAAADgBwAAwP//PwAA4B8AAAAAAAAAAAAAAAAMAAB8AgAA+P////8AAAAAAAAAAABwAAAA/P//AwAAAAAAAAAAAAAAAAAAAP8Ahvc5OwAA8P///38AAAAAAAAAAAAcAADg////34cHAAcAAAAAAAAAAAAAgN9/xzf8RwAA4P///z8AAAAAAAAAAAAPAB7g//////8fgD8AAAAAAQAAAAAAAO//B3f8/wsA4P///z8AAAAAAAAAAAAPAG////////8f2f8HAAAAAAD4HwAAAAD4H/D4/38A4P///xMAAAAAAPAHAAAAgN//////////////DwAAAAD+///h/4//H+/Bg/8BwP7//w8AAAAAwP8fAAAAj9///////////////88/A+D///////8DB8TPB/4AAP///wAAAAAA8P//AwDjf77/////////////////DwD////////////vh/kPwP//BwAAAAAA/P//H/P//5//////////////////34H8////////////Afw/gP//AQAQAAAA/v8fH////+///////////////////vD///////////9fAPwYgP8PAOA/AAAA/+N/8P//////////////////////QID4///////////Pw/0DAP8HAMAfAACA//F//v////////////////////8/AAP4///////////BBPAHAP4HAAAAAADg//z///////////////////////9/AID///////////8AQ4ABAPwBAAAAAAD8P/7///////////////////////9fAMD//////////z8AwA8AAPgBAAAAAAD+H/7/////////////////////Of8BAID///z//////z8AwD8AAMABAAAAAAD+P/z///////////////////9/wH8AAAD8MwD//////x8AwH8MAAAAAAAAAAD+P2D///////////////////95cAAAAACAAwD8/////38AwP8eAAAAAAAAgAGcH/D//////////////////wEAOAAAAADADgDA/////38AgP8/AAAAAAAAwANAH/T//////////////////wAAfgAAAAAwAAAA//////8PgP8/AAAAAAAAwAFwD/7/////////////////PwAAfwAAAAAGAAAA//////8/wP//AAAAAAAAwAOwA/7/////////////////DwCAPwAAAIAAAAAA/v//////8///BwAAAAAAOAcgcP//////////////////HwAAHwAAAAAAAACA+P//////4///DwAAAAAAOA74/////////////////////wUADwAAAAAAAAAA8P//////4///DwAAAAAAGD///////////////////////wUAAwAAAAAAAAAA8P//////7///FwAAAAAAAB///////////////////////wUAAgAAAAAAAAAA0P//////////DAAAAAAAgOH//////////////////////w0AAAAAAAAAAAAAYP////////8xLAAAAAAAAPz//////////////////////wwAAAAAAAAAAAAAAP7//////38HfgAAAAAAgP///////////////////////wQAAAAAAAAAAAAAAP3///////8HUAAAAAAAAP7/////////////////////fwQAAAAAAAAAAAAAAP////////+XAAAAAAAAAPz///93/D/+////////////PwwAAAAAAAAAAAAAAP////////9/AAAAAAAAAPj//f9j/g/+////////////HwAAAAAAAAAAAAAAAP////////8MAAAAAAAAAPj/+P8B/Mf/////////////DwQAAAAAAAAAAAAAAP///////z8AAAAAAAAAcPzH8/8A8I//////////////Bx4AAAAAAAAAAAAAAP///////x8AAAAAAAAA+H+Aw/8AwA/+//////////9/AA8AAAAAAAAAAAAAAP///////x8AAAAAAAAA+D8Aj//w4R/8//////////8/AAAAAAAAAAAAAAAAAP///////wMAAAAAAAAA+B8wuE/+/z/+/////////98fAAMAAAAAAAAAAAAAAP///////wMAAAAAAAAA+A8wEMf//x/+/////////0cOAAMAAAAAAAAAAAAAAP7//////wEAAAAAAAAA+A8AAM7//x/8/////////wMOAAEAAAAAAAAAAAAAAP7//////wAAAAAAAAAA+AcABob//z/8/////////zccwAEAAAAAAAAAAAAAAPz//////wAAAAAAAAAAQOB/AAQ2/////////////x8c8AEAAAAAAAAAAAAAAPj//////wAAAAAAAAAAQPx/AAAA/////////////w8Y/gEAAAAAAAAAAAAAAPD/////fwAAAAAAAAAA4P8/AAAA/////////////w+EGwAAAAAAAAAAAAAAAMD/////HwAAAAAAAAAA8P9/AACA/////////////x/AAwAAAAAAAAAAAAAAAID/////DwAAAAAAAAAA+P//BwaA/////////////x/AAAAAAAAAAAAAAAAAAID9////BwAAAAAAAAAA/P//D3+E/////////////z9AAAAAAAAAAAAAAAAAAAD5////BwAAAAAAAAAA/P//f////////////////x8AAAAAAAAAAAAAAAAAAADy/x8GBgAAAAAAAAAA/P/////v/8///////////z8AAAAAAAAAAAAAAAAAAAD0/w8ABgAAAAAAAAAA/v////+//4///////////z8AAAAAAAAAAAAAAAAAAADu/wcADgAAAAAAAACA//////8f/x/+/////////x8AAAAAAAAAAAAAAAAAAACI/wcALAAAAAAAAADA//////8//z/g/////////w8AAAAAAAAAAAAAAAAAAACQ/wcACAAAAAAAAADg//////9//r+A/////////wcAAAAAAAAAAAAAAAAAAAAQ/wMAAAAAAAAAAADg//////9//n8cgP///////ycAAAAAAAAAAAAAAAAAAAAA/gMAAAAAAAAAAADw////////+P9/AP///////xEAAAAAAAAAAAAAAAAAAAAA/AMAHQAAAAAAAADw////////+P//APz/f///fxAAAAAAAAAAAAAAAAAAAAAA+AcAYAAAAAAAAAD4////////+f9/APz/B///BgAAAAAAAAAAAAAAAAAAAAAA/AccgAEAAAAAAADw////////8f9/AOD/B/5/AAAAAAAAAAAAAAAAAQAAAAAA+A8eADgAAAAAAADw////////4f8/AOD/Afw/BgAAAAAAAAAAAAAAAAAAAAAA8J8PAPwCAAAAAADw////////4/8fAOD/APw/AgAAAAAAAAAAAAAAAAAAAAAAgP8PAAAAAAAAAADw////////x/8HAOB/APx/ADAAAAAAAAAAAAAAAAAAAAAAAP4PAAAAAAAAAAD4////////h/8BAOA/APz/ADAAAAAAAAAAAAAAAAAAAAAAAID/AAAAAAAAAAD4////////j/8AAMAPAMD/ATAAAAAAAAAAAAAAAAAAAAAAAAD/AQAAAAAAAAD4////////nx8AAMAPAMD/ATAAAAAAAAAAAAAAAAAAAAAAAAD8AAAAAAAAAAD4////////vwcAAIAPAMD/AcAAAAAAAAAAAAAAAAAAAAAAAADgAQAAAAAAAAD4////////fwAAAIAPAMD8AQABAAAAAAAAAAAAAAAAAAAAAADAAAgAAAAAAADw////////f2AAAAAPAID4AUACAAAAAAAAAAAAAAAAAAAAAADAAe9TAAAAAADg/////////34AAAAPAEBwAAgAAAAAAAAAAAAAAAAAAAAAAAAAE+9/AAAAAADA/////////38AAAAXAEAgAAQCAAAAAAAAAAAAAAAAAAAAAAAAz///AAAAAACA/////////z8AAAASAMAAAIACAAAAAAAAAAAAAAAAAAAAAAAAyP//AQAAAACA/////////z8AAAAwAIAAAEAHAAAAAAAAAAAAAAAAAAAAAAAAgP//AwAAAAAA/v///////x8AAAAwAAADAAMBAAAAAAAAAAAAAAAAAAAAAAAAwP//fwAAAAAA/A/+/////x8AAAAAAAAHAAcAAAAAAAAAAAAAAAAAAAAAAAAAgP///wAAAAAAEAD8/////w8AAAAAADAGwAcAAAAAAAAAAAAAAAAAAAAAAAAAgP///wEAAAAAAADA/////wcAAAAAAGAG4AEAAAAAAAAAAAAAAAAAAAAAAAAA4P///wEAAAAAAADA/////wMAAAAAAMAM+AMAAAAAAAAAAAAAAAAAAAAAAAAA4P///wMAAAAAAADg/////wEAAAAAAIAL/gMQAAAAAAAAAAAAAAAAAAAAAAAA8P///wMAAAAAAADg////fwAAAAAAAIAH/vMQAAAAAAAAAAAAAAAAAAAAAAAA8P///wcAAAAAAADg////PwAAAAAAAAAP/gMAAQAAAAAAAAAAAAAAAAAAAAAA+P///38AAAAAAADg////PwAAAAAAAAAO/DmAAwAAAAAAAAAAAAAAAAAAAAAA+P///38BAAAAAADA////HwAAAAAAAAA+/DkA8gAAAAAAAAAAAAAAAAAAAAAA8P////8fAAAAAACA////DwAAAAAAAAA8wChE/gcAAAAAAAAAAAAAAAAAAAAA+P////8/AAAAAACA////BwAAAAAAAAA4AEAA8B8AAAAAAAAAAAAAAAAAAAAA+P//////AQAAAAAA////BwAAAAAAAAAwAEAAxD8NAAAAAAAAAAAAAAAAAAAA+P//////AQAAAAAA////BwAAAAAAAADAAQAAxP+AAAAAAAAAAAAAAAAAAAAA8P//////AQAAAAAA/v//BwAAAAAAAACAHwAAwH8ABAAAAAAAAAAAAAAAAAAA4P//////AQAAAAAA/v//BwAAAAAAAAAAQFYEAMcAAAAAAAAAAAAAAAAAAAAA4P//////AAAAAAAA/v//DwAAAAAAAAAAAAgBAIABMAAAAAAAAAAAAAAAAAAAwP//////AAAAAAAA/v//DwAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAgP////9/AAAAAAAA/P//DwAAAAAAAAAAAAAAAQQAAAAAAAAAAAAAAAAAAAAAgP////8/AAAAAAAA/v//HyAAAAAAAAAAAACAHwQAAAAAAAAAAAAAAAAAAAAAAP////8fAAAAAAAA/v//HyAAAAAAAAAAAADADwwAAAAAAAAAAAAAAAAAAAAAAP////8fAAAAAAAA////HzAAAAAAAAAAAADsDxwAAAAAAAAAAAAAAAAAAAAAAP7///8fAAAAAAAA////DzgAAAAAAAAAAAD/DxwAAAAAAAAAAAAAAAAAAAAAAPj///8fAAAAAAAA////Dz8AAAAAAAAAAAD/Pz4AAAiAAAAAAAAAAAAAAAAAAOD///8fAAAAAAAA////Ax8AAAAAAAAAAMD//z4AAABAAAAAAAAAAAAAAAAAAMD///8PAAAAAAAA////AB8AAAAAAAAAAMD//z8AAAAAAAAAAAAAAAAAAAAAAMD///8PAAAAAAAA/v9/AB8AAAAAAAAAAOD//38AAAAAAAAAAAAAAAAAAAAAAMD///8PAAAAAAAA/v9/AB8AAAAAAAAAAPz///8BAAEAAAAAAAAAAAAAAAAAAMD///8HAAAAAAAA/P9/gA8AAAAAAAAAgP////8BAAIAAAAAAAAAAAAAAAAAAMD///8DAAAAAAAA/P//gA8AAAAAAAAAwP////8DAAAAAAAAAAAAAAAAAAAAAMD//38AAAAAAAAA/P9/AA8AAAAAAAAAwP////8HAAAAAAAAAAAAAAAAAAAAAOD//x8AAAAAAAAA+P9/AAcAAAAAAAAA4P////8PAAAAAAAAAAAAAAAAAAAAAOD//w8AAAAAAAAA+P8fAAIAAAAAAAAAwP////8fAAAAAAAAAAAAAAAAAAAAAOD//wcAAAAAAAAA+P8fAAAAAAAAAAAA4P////8fAAAAAAAAAAAAAAAAAAAAAOD//wcAAAAAAAAA+P8fAAAAAAAAAAAAwP////8fAAAAAAAAAAAAAAAAAAAAAOD//wcAAAAAAAAA8P8PAAAAAAAAAAAAgP////8/AAAAAAAAAAAAAAAAAAAAAOD//wMAAAAAAAAA4P8HAAAAAAAAAAAAgP////8fAAAAAAAAAAAAAAAAAAAAAPD//wMAAAAAAAAA4P8HAAAAAAAAAAAAgP////8fAAAAAAAAAAAAAAAAAAAAAPD//wEAAAAAAAAAwP8DAAAAAAAAAAAAAP////8fAAAAAAAAAAAAAAAAAAAAAOD//wAAAAAAAAAAwP8BAAAAAAAAAAAAAP8D/P8PAAAAAAAAAAAAAAAAAAAAAPD/fwAAAAAAAAAAwH8AAAAAAAAAAAAAgP8A2P8HAAAAAAAAAAAAAAAAAAAAAPD/OwAAAAAAAAAAgAEAAAAAAAAAAAAAAAcA6P8HAAAAAAAAAAAAAAAAAAAAAPj/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP8DAAACAAAAAAAAAAAAAAAAAPj/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8DAAAEAAAAAAAAAAAAAAAAAPz/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8DAAAIAAAAAAAAAAAAAAAAAPj/AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGgAAAA4AAAAAAAAAAAAAAAAAPg/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAPw/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAPwHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAALAAAAAAAAAAAAAAAAAPwfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAIADAAAAAAAAAAAAAAAAAPgHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAMABAAAAAAAAAAAAAAAAAPwHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAAAP4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHgAAAAAAAAAAAAAAAAAAP4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAP4DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAIAfAAAAAAAeeADADwAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAPD/AADA/////////z8AAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAgP///wH4//////////8DAAAAAAAAAAAAAAAAAAAAADAfAAAAAAAAAAAAAADw8////wP+////////////AwAAAAAAAAAAAAAAAAAAAHA/AAAAAAAAAAA8//P//////+D/////////////HwAAAAAAAAAAAAAAAAAAAP5+AAAAAAAA5v////////////D//////////////38AAAAAAAAAAAAAAAAAAAB+AAAAAACA/////////////////////////////38AAAAAAAAAYAYA4ON/OPh/AAAAAADw/////////////////////////////x8AAAAAAADwv/EXgP////8fAAAAAADw/////////////////////////////wMAAAAAAPz///////////8HAAAAAAD+/////////////////////////////wAAAAAAAPz//////////z8AAAAAAP///////////////////////////////wAAAADA/////////////wEAAAAA8P///////////////////////////////wAAAACH////////////PwAAAPgA/////////////////////////////////wcAAAAcgP//////////fwAAAP4BwP//////////////////////////////HwAAAAAAAP7//////////wf8wD8AwP//////////////////////////////DwAAAAAA/v////////////8HAAD4////////////////////////////////HwAAAAAA+P//////////////4f///////////////////////////////////wAAAAAA/P///////////////////////////////////////////////////x8A3x8AAP7///////////////////////////////////////////////////8/////f///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////';
const DUBAI = { lat: 25.2, lon: 55.27 };
const DEST = [
  { id: 'sch', n: 'Schengen (Europe)', c: 'France · Germany · Italy · Spain +', lat: 48.86, lon: 2.35, v: ['Tourist', 'Business', 'Family visit'] },
  { id: 'uk', n: 'United Kingdom', c: 'Standard visitor visa', lat: 51.5, lon: -0.12, v: ['Visitor', 'Business', 'Student'] },
  { id: 'us', n: 'United States', c: 'B1/B2 visitor visa', lat: 40.7, lon: -74, v: ['Tourist', 'Business', 'Interview prep'] },
  { id: 'ca', n: 'Canada', c: 'Visitor visa (TRV)', lat: 43.65, lon: -79.38, v: ['Visitor', 'Super visa', 'Study'] },
  { id: 'au', n: 'Australia', c: 'Visitor visa', lat: -33.87, lon: 151.2, v: ['Tourist', 'Business', 'Family'] },
  { id: 'jp', n: 'Japan', c: 'Short-term visa', lat: 35.68, lon: 139.7, v: ['Tourist', 'Business'] },
  { id: 'sg', n: 'Singapore', c: 'Visit visa', lat: 1.35, lon: 103.8, v: ['Tourist', 'Business'] },
  { id: 'tr', n: 'Türkiye', c: 'e-Visa & sticker visa', lat: 41, lon: 28.97, v: ['Tourist', 'Business'] },
  { id: 'za', n: 'South Africa', c: 'Visitor visa', lat: -33.92, lon: 18.42, v: ['Tourist', 'Business'] },
  { id: 'cn', n: 'China', c: 'L / M visa', lat: 31.23, lon: 121.47, v: ['Tourist', 'Business'] }
];
const RED = new THREE.Color('#EB2433');
function v3(lat, lon, r) { const p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)); }
function isLand(lat, lon) { if (!isLand.b) { const s = atob(MASK); isLand.b = Uint8Array.from(s, (c) => c.charCodeAt(0)); } const x = Math.min(359, Math.max(0, Math.floor(lon + 180))), y = Math.min(179, Math.max(0, Math.floor(90 - lat))); const i = y * 360 + x; return (isLand.b[i >> 3] >> (i & 7)) & 1; }

function mountGlobe(host) {
  host.innerHTML = `<div class="gl"><div class="gl-canvas"></div>
    <div class="gl-side"><span class="gl-kick">— VISAS WORLDWIDE · FROM DUBAI</span><h2>Where are you <em>flying</em> next?</h2>
      <p class="gl-sub">Pick a destination. We prepare the forms, appointment, insurance and document pack — you just travel.</p>
      <div class="gl-chips">${DEST.map((d) => `<button type="button" class="gl-chip" data-id="${d.id}">${d.n}</button>`).join('')}</div>
      <div class="gl-card" aria-live="polite"><span class="gl-from">DXB <i></i> <b class="gl-code"></b></span><h3 class="gl-name"></h3><span class="gl-c"></span><div class="gl-types"></div>
        <a class="gl-go" target="_blank" rel="noopener" href="https://wa.me/971566556645">Get my checklist <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div></div>
    <span class="gl-hint">Drag to spin</span></div>`;
  const wrap = host.querySelector('.gl-canvas');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { wrap.innerHTML = '<div class="gl-nogl">3D globe needs WebGL</div>'; return () => {}; }
  renderer.setPixelRatio(Math.min(2, devicePixelRatio)); wrap.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100); cam.position.set(0, 0, 6.4);
  const globe = new THREE.Group(); scene.add(globe);
  const R = 1.6;
  // ocean sphere
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.995, 64, 64), new THREE.MeshBasicMaterial({ color: 0x1a1214 })));
  // land dots (fibonacci)
  const pts = [], cols = [], N = 26000;
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
    const lat = Math.asin(y) * 180 / Math.PI; let lon = Math.atan2(Math.sin(th) * r, Math.cos(th) * r) * 180 / Math.PI;
    if (!isLand(lat, lon)) continue;
    const p = v3(lat, lon, R); pts.push(p.x, p.y, p.z);
    const near = Math.hypot(lat - DUBAI.lat, (lon - DUBAI.lon) * Math.cos(lat * Math.PI / 180));
    const c = near < 14 ? RED.clone().lerp(new THREE.Color('#ff8a93'), near / 14) : new THREE.Color('#e9dfe1').lerp(new THREE.Color('#8f8487'), Math.random() * 0.5);
    cols.push(c.r, c.g, c.b);
  }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); dg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, '#fff'); gr.addColorStop(0.6, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); return new THREE.CanvasTexture(c); })();
  globe.add(new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.03, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, alphaTest: 0.2 })));
  // atmosphere
  const atm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.1, 64, 64), new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 n; void main(){ n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec3 n; void main(){ float i = pow(max(0.0, 0.66 - dot(n, vec3(0.,0.,1.))), 3.0); gl_FragColor = vec4(0.92,0.14,0.2,1.0) * i * 0.75; }'
  })); scene.add(atm);
  // dubai marker + pulse ring
  const dpos = v3(DUBAI.lat, DUBAI.lon, R * 1.005);
  const mk = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })); mk.position.copy(dpos); globe.add(mk);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.065, 48), new THREE.MeshBasicMaterial({ color: RED, transparent: true, side: THREE.DoubleSide })); ring.position.copy(dpos); ring.lookAt(dpos.clone().multiplyScalar(2)); globe.add(ring);
  // arcs
  const arcs = DEST.map((d) => {
    const a = dpos.clone(), b = v3(d.lat, d.lon, R * 1.005);
    const mid = a.clone().add(b).multiplyScalar(0.5); const dist = a.distanceTo(b); mid.setLength(R + dist * 0.42);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const geo = new THREE.TubeGeometry(curve, 80, 0.006, 6, false);
    const mat = new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0.35 });
    const line = new THREE.Mesh(geo, mat); globe.add(line);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffd6d9 })); globe.add(head);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), new THREE.MeshBasicMaterial({ color: RED })); pin.position.copy(b); globe.add(pin);
    return { d, curve, mat, head, pin, t: Math.random() };
  });
  // stars
  const sp = []; for (let i = 0; i < 600; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(14 + Math.random() * 10); sp.push(v.x, v.y, v.z); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.05, color: 0xffd6d9, transparent: true, opacity: 0.55, map: dotTex, depthWrite: false })));

  // an airliner that flies Dubai → destination each time a destination is chosen (or any button is pressed)
  const PLN = 0.34;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(PLN, PLN), new THREE.MeshBasicMaterial({ map: airlinerTexture(false), transparent: true, depthWrite: false, side: THREE.DoubleSide })); plane.visible = false; globe.add(plane);
  const pshadow = new THREE.Mesh(new THREE.PlaneGeometry(PLN, PLN), new THREE.MeshBasicMaterial({ map: airlinerTexture(true), transparent: true, opacity: 0.3, depthWrite: false })); pshadow.visible = false; globe.add(pshadow);
  const trailGeo0 = new THREE.BufferGeometry(); const trailMat = new THREE.MeshBasicMaterial({ color: 0xff5a64, transparent: true, opacity: 0.95 }); const trail = new THREE.Mesh(trailGeo0, trailMat); globe.add(trail);
  let flyT = 1, flyCurve = null, hold = 0;
  const PX = new THREE.Vector3(), PY = new THREE.Vector3(), PZ = new THREE.Vector3(), PM = new THREE.Matrix4();
  function fly(i) {
    flyCurve = arcs[i].curve; flyT = 0; hold = 0;
    trail.geometry.dispose(); trail.geometry = new THREE.TubeGeometry(flyCurve, 120, 0.011, 6, false); trail.geometry.setDrawRange(0, 0);
  }
  // interaction
  let rotY = -(DUBAI.lon + 90) * Math.PI / 180 - 0.6, rotX = 0.25, tY = rotY, tX = rotX, drag = null, active = -1, visible = false, raf = 0, disposed = false, idle = 0, last = performance.now();
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, ry: tY, rx: tX }; el.setPointerCapture(e.pointerId); idle = 0; });
  el.addEventListener('pointermove', (e) => { if (!drag) return; tY = drag.ry + (e.clientX - drag.x) * 0.006; tX = Math.max(-0.9, Math.min(0.9, drag.rx + (e.clientY - drag.y) * 0.004)); });
  el.addEventListener('pointerup', () => { drag = null; });
  const chips = [...host.querySelectorAll('.gl-chip')], card = host.querySelector('.gl-card');
  function focus(i) {
    active = i; const d = DEST[i]; idle = 0;
    // rotate so midpoint between Dubai and destination faces camera
    const midLon = (DUBAI.lon + d.lon) / 2 + (Math.abs(DUBAI.lon - d.lon) > 180 ? 180 : 0), midLat = (DUBAI.lat + d.lat) / 2;
    let want = -(midLon + 90) * Math.PI / 180; while (want - tY > Math.PI) want -= Math.PI * 2; while (tY - want > Math.PI) want += Math.PI * 2;
    tY = want; tX = midLat * Math.PI / 180 * 0.8;
    chips.forEach((c, j) => c.classList.toggle('on', j === i));
    host.querySelector('.gl-code').textContent = d.id.toUpperCase(); host.querySelector('.gl-name').textContent = d.n; host.querySelector('.gl-c').textContent = d.c;
    host.querySelector('.gl-types').innerHTML = d.v.map((x) => `<i>${x}</i>`).join('');
    host.querySelector('.gl-go').href = 'https://wa.me/971566556645?text=' + encodeURIComponent('Hi Brightlink, I need a ' + d.n + ' visa checklist.');
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    fly(i);
  }
  chips.forEach((c, i) => c.addEventListener('click', (ev) => { ev.stopPropagation(); focus(i); }));
  // any other button or link on the page sends the plane to the next destination
  const anyClick = (ev) => { if (!visible || host.contains(ev.target)) return; if (ev.target.closest && ev.target.closest('a,button')) focus((active + 1) % DEST.length); };
  document.addEventListener('click', anyClick, true);
  focus(0);
  function size() { const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.position.z = w < 520 ? 8 : 7.4; cam.updateProjectionMatrix(); }
  const ro = new ResizeObserver(size); ro.observe(wrap); size();
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(now) {
    raf = 0; if (disposed) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; idle += dt;
    if (!drag && idle > 6 && !rm) tY += dt * 0.08;
    rotY += (tY - rotY) * Math.min(1, dt * 4); rotX += (tX - rotX) * Math.min(1, dt * 4);
    globe.rotation.set(rotX, rotY, 0);
    const s = 1 + ((now / 1000) % 1.6) / 1.6 * 2.2; ring.scale.setScalar(s); ring.material.opacity = 1 - (s - 1) / 2.2;
    arcs.forEach((a, i) => { const on = i === active; a.t = (a.t + dt * (on ? 0.45 : 0.22)) % 1; a.head.position.copy(a.curve.getPoint(a.t)); a.mat.opacity += ((on ? 0.95 : 0.22) - a.mat.opacity) * 0.1; a.head.visible = on || !rm; a.pin.scale.setScalar(on ? 1.8 : 1); });
    // flight
    if (flyCurve && flyT < 1) {
      flyT = Math.min(1, flyT + dt / 2.6); const e = flyT < 0.5 ? 2 * flyT * flyT : 1 - Math.pow(-2 * flyT + 2, 2) / 2;
      const q = flyCurve.getPoint(e), up = q.clone().normalize(); PX.copy(flyCurve.getTangent(e)).normalize(); PY.crossVectors(up, PX).normalize(); PZ.crossVectors(PX, PY).normalize(); PM.makeBasis(PX, PY, PZ);
      plane.position.copy(q).addScaledVector(up, 0.03); plane.quaternion.setFromRotationMatrix(PM); const k = Math.sin(Math.PI * e); plane.scale.setScalar(0.8 + k * 0.4); plane.visible = true;
      const sp2 = q.clone().setLength(R * 1.006); pshadow.position.copy(sp2); pshadow.quaternion.copy(plane.quaternion); pshadow.scale.setScalar(0.7); pshadow.material.opacity = 0.35 - k * 0.15; pshadow.visible = true;
      trail.geometry.setDrawRange(0, Math.round(e * 120) * 6 * 6); trailMat.opacity = 0.95;
    } else if (flyCurve) {
      hold += dt; plane.visible = pshadow.visible = hold < 0.6; trailMat.opacity = Math.max(0, 0.95 - hold * 0.5);
      if (!drag && hold > 7 && !rm) focus((active + 1) % DEST.length);
    }
    renderer.render(scene, cam);
    if (visible) raf = requestAnimationFrame(loop);
  }
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }, { threshold: 0.05 }); io.observe(wrap);
  return () => { disposed = true; document.removeEventListener('click', anyClick, true); cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); renderer.dispose(); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); };
}

/* ---------- Hero globe: realistic airliners, flights into and out of Dubai, one at a time ---------- */
function airlinerTexture(shadow) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const cy = 128;
  if (shadow) { g.filter = 'blur(6px)'; g.fillStyle = 'rgba(60,10,15,.9)'; }
  const body = (fill, stk) => {
    g.fillStyle = fill || g.fillStyle;
    // wings (swept)
    g.beginPath(); g.moveTo(150, cy - 10); g.lineTo(98, cy - 112); g.lineTo(80, cy - 112); g.lineTo(110, cy - 10); g.closePath(); g.fill(); if (stk) g.stroke();
    g.beginPath(); g.moveTo(150, cy + 10); g.lineTo(98, cy + 112); g.lineTo(80, cy + 112); g.lineTo(110, cy + 10); g.closePath(); g.fill(); if (stk) g.stroke();
    // tailplane
    g.beginPath(); g.moveTo(54, cy - 8); g.lineTo(26, cy - 46); g.lineTo(14, cy - 46); g.lineTo(30, cy - 8); g.closePath(); g.fill(); if (stk) g.stroke();
    g.beginPath(); g.moveTo(54, cy + 8); g.lineTo(26, cy + 46); g.lineTo(14, cy + 46); g.lineTo(30, cy + 8); g.closePath(); g.fill(); if (stk) g.stroke();
    // fuselage
    g.beginPath(); g.moveTo(16, cy - 6); g.quadraticCurveTo(30, cy - 14, 60, cy - 14); g.lineTo(218, cy - 14); g.quadraticCurveTo(250, cy - 12, 252, cy); g.quadraticCurveTo(250, cy + 12, 218, cy + 14); g.lineTo(60, cy + 14); g.quadraticCurveTo(30, cy + 14, 16, cy + 6); g.closePath(); g.fill(); if (stk) g.stroke();
  };
  if (shadow) { body(); return new THREE.CanvasTexture(c); }
  // wings with metallic gradient
  const wg = g.createLinearGradient(0, cy - 112, 0, cy + 112); wg.addColorStop(0, '#9aa3ae'); wg.addColorStop(0.5, '#e6e9ed'); wg.addColorStop(1, '#8e97a3');
  g.save(); g.shadowColor = 'rgba(40,10,15,.55)'; g.shadowBlur = 8; body(wg); g.restore(); g.save(); g.strokeStyle = '#5b6470'; g.lineWidth = 3; g.lineJoin = 'round'; body('rgba(0,0,0,0)', true); g.restore();
  // fuselage shading
  const fg = g.createLinearGradient(0, cy - 14, 0, cy + 14); fg.addColorStop(0, '#ffffff'); fg.addColorStop(0.5, '#e9ecf0'); fg.addColorStop(1, '#a7afba');
  g.fillStyle = fg; g.beginPath(); g.moveTo(16, cy - 6); g.quadraticCurveTo(30, cy - 14, 60, cy - 14); g.lineTo(218, cy - 14); g.quadraticCurveTo(250, cy - 12, 252, cy); g.quadraticCurveTo(250, cy + 12, 218, cy + 14); g.lineTo(60, cy + 14); g.quadraticCurveTo(30, cy + 14, 16, cy + 6); g.closePath(); g.fill();
  // red livery: tail fin + spine stripe
  g.fillStyle = '#EB2433'; g.beginPath(); g.moveTo(14, cy - 3); g.lineTo(64, cy - 3); g.lineTo(64, cy + 3); g.lineTo(14, cy + 3); g.closePath(); g.fill();
  g.fillStyle = '#C4121F'; g.fillRect(64, cy - 1.5, 140, 3);
  // engines
  g.fillStyle = '#9aa1ab'; [[122, cy - 50], [122, cy + 50]].forEach(([x, y]) => { g.beginPath(); g.roundRect(x - 4, y - 7, 34, 14, 6); g.fill(); g.fillStyle = '#5b6168'; g.fillRect(x + 26, y - 5, 4, 10); g.fillStyle = '#9aa1ab'; });
  // wing tips red
  g.fillStyle = '#EB2433'; g.fillRect(80, cy - 113, 18, 4); g.fillRect(80, cy + 109, 18, 4);
  // cockpit windows
  g.fillStyle = '#1d2733'; g.beginPath(); g.ellipse(238, cy, 6, 9, 0, -1.2, 1.2); g.lineTo(236, cy); g.fill();
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const FACES = {"f1": "data:image/webp;base64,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", "f2": "data:image/webp;base64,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", "f3": "data:image/webp;base64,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", "f4": "data:image/webp;base64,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"};
const PIN_SVG = '<svg viewBox="0 0 24 32" width="22" height="30"><path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 32 12 32s12-11.6 12-20.3C24 5.2 18.6 0 12 0Z" fill="currentColor"/><circle cx="12" cy="11.5" r="4.6" fill="#fff"/></svg>';
/* ---------- Hero globe v2: one client journey at a time — Apply → In review → Approved → Visa issued → Flying ---------- */
// home = where the client is; auth = where the visa is issued (Dubai for inbound clients, the embassy country for outbound)
const JOURNEYS = [
  { dir: 'in',  city: 'London',    ctry: 'United Kingdom', code: 'LHR', lat: 51.47, lon: -0.45,  v: 'Golden Visa' },
  { dir: 'out', city: 'Paris',     ctry: 'France · Schengen', code: 'CDG', lat: 49.0,  lon: 2.55,   v: 'Schengen tourist visa' },
  { dir: 'in',  city: 'Mumbai',    ctry: 'India',          code: 'BOM', lat: 19.09, lon: 72.87,  v: 'Employment visa', fix: true },
  { dir: 'out', city: 'New York',  ctry: 'United States',  code: 'JFK', lat: 40.64, lon: -73.78, v: 'B1/B2 visitor visa' },
  { dir: 'in',  city: 'Lagos',     ctry: 'Nigeria',        code: 'LOS', lat: 6.58,  lon: 3.32,   v: 'Investor visa' },
  { dir: 'out', city: 'Tokyo',     ctry: 'Japan',          code: 'HND', lat: 35.55, lon: 139.78, v: 'Short-term visa' },
  { dir: 'in',  city: 'Lahore',    ctry: 'Pakistan',       code: 'LHE', lat: 31.52, lon: 74.4,   v: 'Family visa' },
  { dir: 'out', city: 'Sydney',    ctry: 'Australia',      code: 'SYD', lat: -33.94, lon: 151.18, v: 'Visitor visa' },
  { dir: 'in',  city: 'São Paulo', ctry: 'Brazil',         code: 'GRU', lat: -23.43, lon: -46.47, v: 'Golden Visa' },
  { dir: 'out', city: 'Toronto',   ctry: 'Canada',         code: 'YYZ', lat: 43.68, lon: -79.63, v: 'Visitor visa (TRV)' },
  { dir: 'in',  city: 'Cairo',     ctry: 'Egypt',          code: 'CAI', lat: 30.12, lon: 31.41,  v: 'Employment visa' },
  { dir: 'out', city: 'Singapore', ctry: 'Singapore',      code: 'SIN', lat: 1.36,  lon: 103.99, v: 'Business visa' }
];
const PEOPLE = [{ n: 'Amara O.', f: 'f1' }, { n: 'Daniel K.', f: 'f2' }, { n: 'Sara L.', f: 'f3' }, { n: 'Layla H.', f: 'f4' }];
// world hubs for the always-on network (every continent)
const HUBS = [[51.5, -0.12], [48.86, 2.35], [52.52, 13.4], [41.9, 12.5], [40.42, -3.7], [59.33, 18.07], [55.75, 37.62], [41.0, 28.97], [30.04, 31.24], [6.52, 3.38], [-1.29, 36.82], [-33.92, 18.42], [33.57, -7.59], [24.71, 46.68], [21.49, 39.19], [29.37, 47.98], [23.59, 58.41], [33.69, 73.05], [31.52, 74.36], [24.86, 67.0], [19.08, 72.88], [28.61, 77.21], [13.08, 80.27], [23.81, 90.41], [6.93, 79.86], [13.75, 100.5], [1.35, 103.82], [3.14, 101.69], [14.6, 120.98], [-6.2, 106.85], [22.32, 114.17], [31.23, 121.47], [39.9, 116.4], [37.57, 126.98], [35.68, 139.69], [-33.87, 151.21], [-36.85, 174.76], [40.71, -74.0], [43.65, -79.38], [34.05, -118.24], [25.76, -80.19], [19.43, -99.13], [4.71, -74.07], [-23.55, -46.63], [-34.6, -58.38], [-12.05, -77.04]];
const STEP_ICONS = [
  '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.2-4.2"/>',
  '<path d="M20 6 9 17l-5-5"/>',
  '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="12" r="2.2"/><path d="M14 10h4M14 14h3"/>',
  '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z" fill="currentColor" stroke="none"/>'
];
const STEP_NAMES = ['Apply', 'In review', 'Approved', 'Visa issued', 'Flying'];
function reticleTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.strokeStyle = '#EB2433'; g.lineWidth = 6; g.setLineDash([22, 14]); g.beginPath(); g.arc(128, 128, 100, 0, 7); g.stroke();
  g.setLineDash([]); g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 64, 0, 7); g.stroke();
  g.lineWidth = 8; [[128, 6, 128, 40], [128, 216, 128, 250], [6, 128, 40, 128], [216, 128, 250, 128]].forEach(([a, b, c2, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c2, d); g.stroke(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function mountHeroGlobe(host) {
  const fallback = host.innerHTML;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return () => {}; }
  const steps = STEP_NAMES.map((n, i) => `<li class="hj-st" data-i="${i}"><span class="hj-sd"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${STEP_ICONS[i]}</svg></span><small>${n}</small></li>`).join('');
  host.innerHTML = `<div class="hg hj"><div class="hg-cv"></div>
    <span class="hg-loc hj-home"><span class="hg-pinic">${PIN_SVG}<img class="hg-pinav" alt=""></span><b></b></span>
    <span class="hg-loc hj-auth"><span class="hg-pinic">${PIN_SVG}</span><b></b></span>
    <span class="hj-doc"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${STEP_ICONS[0]}</svg>Application</span>
    <span class="hj-stamp">✓ APPROVED</span>
    <span class="hj-visa"><i></i><b>e-VISA</b><small></small></span>
    <div class="hj-pax"><span class="hg-av"><img alt=""></span><span class="hj-pt"><b class="hj-pn"></b><small class="hj-pv"></small></span><span class="hj-pill"></span></div>
    <div class="hj-track"><ol class="hj-steps"><span class="hj-line"><i></i></span>${steps}</ol><p class="hj-cap"></p></div></div>`;
  const $ = (q) => host.querySelector(q);
  const wrap = $('.hg-cv'); wrap.appendChild(renderer.domElement); renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100); cam.position.set(0, 0, 7.4);
  const globe = new THREE.Group(); scene.add(globe); const R = 1.6;
  // ocean shell with soft light + rim
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.99, 72, 72), new THREE.ShaderMaterial({
    vertexShader: 'varying vec3 n; void main(){ n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec3 n; void main(){ float l = clamp(dot(n, normalize(vec3(-0.55,0.65,1.0))), 0.0, 1.0); vec3 c = mix(vec3(0.95,0.76,0.79), vec3(1.0,0.985,0.985), pow(l,0.8)); float rim = pow(1.0 - max(dot(n, vec3(0.,0.,1.)), 0.0), 2.2); c = mix(c, vec3(0.93,0.42,0.48), rim*0.55); gl_FragColor = vec4(c,1.0); }'
  })));
  // atmosphere halo: thin soft glow hugging the rim
  const haloTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const gr = g.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, 'rgba(235,36,51,0)'); gr.addColorStop(0.68, 'rgba(235,36,51,0)'); gr.addColorStop(0.735, 'rgba(235,36,51,.32)'); gr.addColorStop(0.8, 'rgba(235,36,51,.12)'); gr.addColorStop(1, 'rgba(235,36,51,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false })); halo.scale.setScalar(R * 2 / 0.735); halo.renderOrder = -1; scene.add(halo);
  // land dots, brighter towards the lit side
  const pts = [], shade = [], N = 16000;
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963; const lat = Math.asin(y) * 180 / Math.PI, lon = Math.atan2(Math.sin(th) * r, Math.cos(th) * r) * 180 / Math.PI; if (!isLand(lat, lon)) continue; const p = v3(lat, lon, R); pts.push(p.x, p.y, p.z); const k = 0.75 + Math.random() * 0.25; shade.push(0.86 * k, 0.1 * k, 0.16 * k); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); dg.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3));
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill(); return new THREE.CanvasTexture(c); })();
  globe.add(new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.056, map: dot, vertexColors: true, transparent: true, alphaTest: 0.3, depthWrite: false })));
  // graticule
  const gr = [];
  for (let la = -60; la <= 60; la += 30) for (let lo = 0; lo < 360; lo += 4) { const a = v3(la, lo, R * 1.002), b = v3(la, lo + 4, R * 1.002); gr.push(a.x, a.y, a.z, b.x, b.y, b.z); }
  for (let lo = 0; lo < 360; lo += 30) for (let la = -84; la < 84; la += 4) { const a = v3(la, lo, R * 1.002), b = v3(la + 4, lo, R * 1.002); gr.push(a.x, a.y, a.z, b.x, b.y, b.z); }
  const grg = new THREE.BufferGeometry(); grg.setAttribute('position', new THREE.Float32BufferAttribute(gr, 3));
  globe.add(new THREE.LineSegments(grg, new THREE.LineBasicMaterial({ color: 0x8D0C16, transparent: true, opacity: 0.1, depthWrite: false })));
  // always-on network: Dubai to every hub, with light pulses running along
  const dpos = v3(DUBAI.lat, DUBAI.lon, R * 1.004);
  const arcOf = (A, B) => { const mid = A.clone().add(B).multiplyScalar(0.5); mid.setLength(R + A.distanceTo(B) * 0.38); return new THREE.QuadraticBezierCurve3(A, mid, B); };
  const hubCurves = HUBS.map(([la, lo]) => arcOf(dpos, v3(la, lo, R * 1.004)));
  const net = []; hubCurves.forEach((c) => { const p = c.getPoints(40); for (let i = 0; i < p.length - 1; i++) net.push(p[i].x, p[i].y, p[i].z, p[i + 1].x, p[i + 1].y, p[i + 1].z); });
  const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(net, 3));
  globe.add(new THREE.LineSegments(ng, new THREE.LineBasicMaterial({ color: 0xEB2433, transparent: true, opacity: 0.16, depthWrite: false })));
  const NP = 26, pulse = new Float32Array(NP * 3), pState = Array.from({ length: NP }, () => ({ c: (Math.random() * hubCurves.length) | 0, t: Math.random(), sp: 0.18 + Math.random() * 0.25, back: Math.random() < 0.5 }));
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pulse, 3));
  globe.add(new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.075, map: dot, color: 0xEB2433, transparent: true, alphaTest: 0.2, depthWrite: false })));
  // pulsing beacons on every hub
  const hp = [], ph = []; HUBS.forEach(([la, lo]) => { const p = v3(la, lo, R * 1.006); hp.push(p.x, p.y, p.z); ph.push(Math.random()); });
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3)); hg.setAttribute('ph', new THREE.Float32BufferAttribute(ph, 1));
  const beaconMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, s: { value: 1 } },
    vertexShader: 'attribute float ph; uniform float t; uniform float s; varying float a; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); float k = fract(t*0.45 + ph); a = 1.0 - k; gl_PointSize = (5.0 + k*20.0) * s * (7.0 / -mv.z); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying float a; void main(){ float d = length(gl_PointCoord - 0.5); float ring = smoothstep(0.5,0.42,d) * smoothstep(0.28,0.4,d); float core = smoothstep(0.14,0.0,d) * a; gl_FragColor = vec4(0.88,0.12,0.18, max(ring*a*0.75, core)); }'
  });
  globe.add(new THREE.Points(hg, beaconMat));
  // Dubai HQ ring
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.055, 0.075, 48), new THREE.MeshBasicMaterial({ color: 0xEB2433, transparent: true, side: THREE.DoubleSide })); ring.position.copy(dpos); ring.lookAt(dpos.clone().multiplyScalar(2)); globe.add(ring);
  // targeting reticle that locks on the issuing country
  const ret = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: reticleTexture(), transparent: true, depthWrite: false, side: THREE.DoubleSide })); globe.add(ret);
  // orbit ring with a satellite
  const orbit = new THREE.Group(); orbit.rotation.set(1.15, 0.2, 0.35); scene.add(orbit);
  orbit.add(new THREE.Mesh(new THREE.TorusGeometry(R * 1.3, 0.0045, 6, 160), new THREE.MeshBasicMaterial({ color: 0xC4121F, transparent: true, opacity: 0.32 })));
  const sat = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 16), new THREE.MeshBasicMaterial({ color: 0xEB2433 })); orbit.add(sat);
  // the journey: application path (dashed), flight trail (tube), plane + shadow, landing ring
  const SEG = 140, RAD = 6; let lineGeo = new THREE.BufferGeometry();
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xEB2433, transparent: true }); const trail = new THREE.Mesh(lineGeo, lineMat); globe.add(trail);
  const ghostMat = new THREE.LineDashedMaterial({ color: 0x141012, transparent: true, opacity: 0.35, dashSize: 0.035, gapSize: 0.035 }); const ghost = new THREE.Line(new THREE.BufferGeometry(), ghostMat); globe.add(ghost);
  const PL = 0.38;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(PL, PL), new THREE.MeshBasicMaterial({ map: airlinerTexture(false), transparent: true, depthWrite: false, side: THREE.DoubleSide })); globe.add(plane);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(PL, PL), new THREE.MeshBasicMaterial({ map: airlinerTexture(true), transparent: true, opacity: 0.22, depthWrite: false })); globe.add(shadow);
  const end = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.068, 48), new THREE.MeshBasicMaterial({ color: 0xEB2433, transparent: true, side: THREE.DoubleSide })); globe.add(end);
  const pinH = $('.hj-home'), pinA = $('.hj-auth'), docEl = $('.hj-doc'), stampEl = $('.hj-stamp'), visaEl = $('.hj-visa'), pax = $('.hj-pax'), pill = $('.hj-pill'), cap = $('.hj-cap'), lineI = $('.hj-line i'), stEls = [...host.querySelectorAll('.hj-st')];
  // timeline (seconds)
  const T = { turn: 1.2, apply: 1.7, review: 1.8, approve: 1.1, issue: 1.1, fly: 3.4, land: 2.0 };
  const AT = []; let acc = 0; ['turn', 'apply', 'review', 'approve', 'issue', 'fly', 'land'].forEach((k) => { AT.push(acc); acc += T[k]; }); const T_ALL = acc;
  let idx = -1, J = null, H = null, A = null, curve = null, t0 = 0, rotY = -(DUBAI.lon + 90) * Math.PI / 180, rotX = 0.3, tY = rotY, tX = rotX, visible = false, raf = 0, disposed = false, last = performance.now(), clock = 0, phase = -1, fixShown = false;
  let drag = null, dragY = 0, dragX = 0, idleT = 0;
  function setStep(i) {
    stEls.forEach((el, k) => { el.classList.toggle('done', k < i || (i === 5)); el.classList.toggle('on', k === i); });
    lineI.style.transform = `scaleX(${Math.max(0, Math.min(1, i / 4))})`;
  }
  function next() {
    idx = (idx + 1) % JOURNEYS.length; J = JOURNEYS[idx]; t0 = clock; phase = -1; fixShown = false;
    const P = PEOPLE[idx % PEOPLE.length], dest = v3(J.lat, J.lon, R * 1.004);
    H = J.dir === 'in' ? dest : dpos.clone(); A = J.dir === 'in' ? dpos.clone() : dest;
    curve = arcOf(H, A);
    lineGeo.dispose(); lineGeo = new THREE.TubeGeometry(curve, SEG, 0.011, RAD, false); trail.geometry = lineGeo; lineGeo.setDrawRange(0, 0);
    ghost.geometry.dispose(); ghost.geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(90)); ghost.computeLineDistances();
    end.position.copy(A); end.lookAt(A.clone().multiplyScalar(2)); ret.position.copy(A).setLength(R * 1.012); ret.lookAt(A.clone().multiplyScalar(2));
    const ml = curve.getPoint(0.5).normalize(); const lat = Math.asin(ml.y) * 180 / Math.PI, lon = Math.atan2(ml.z, -ml.x) * 180 / Math.PI - 180;
    let want = -(lon + 90) * Math.PI / 180; while (want - tY > Math.PI) want -= Math.PI * 2; while (tY - want > Math.PI) want += Math.PI * 2;
    tY = want; tX = Math.max(-0.6, Math.min(0.75, lat * Math.PI / 180));
    const homeName = J.dir === 'in' ? J.city.toUpperCase() : 'DUBAI', authName = J.dir === 'in' ? 'DUBAI · UAE' : J.city.toUpperCase();
    pinH.querySelector('b').textContent = homeName; pinA.querySelector('b').textContent = authName;
    pinH.querySelector('.hg-pinav').src = FACES[P.f]; pinH.classList.toggle('dxb', J.dir === 'out'); pinA.classList.toggle('dxb', J.dir === 'in');
    pax.querySelector('img').src = FACES[P.f]; $('.hj-pn').textContent = P.n;
    $('.hj-pv').textContent = J.v + ' · ' + (J.dir === 'in' ? J.city + ' → Dubai' : 'Dubai → ' + J.city);
    visaEl.querySelector('small').textContent = J.dir === 'in' ? 'United Arab Emirates' : J.ctry;
    pax.classList.remove('in'); void pax.offsetWidth; pax.classList.add('in');
    [docEl, stampEl, visaEl].forEach((e) => e.classList.remove('on')); pinH.classList.add('on'); pinA.classList.remove('on', 'hit');
    setStep(-1); pill.className = 'hj-pill'; pill.textContent = 'New client'; cap.innerHTML = `<b>New client</b> · ${J.dir === 'in' ? J.ctry + ' → UAE' : 'UAE → ' + J.ctry}`;
  }
  function enter(p) {
    phase = p; const route = J.dir === 'in' ? `${J.city} → Dubai` : `Dubai → ${J.city}`;
    const where = J.dir === 'in' ? 'UAE immigration' : `the ${J.ctry.split(' · ')[0]} embassy`;
    if (p === 1) { setStep(0); pill.className = 'hj-pill'; pill.textContent = 'Submitting'; cap.innerHTML = `<b>Apply</b> · Brightlink files your ${J.v.toLowerCase()} with ${where}`; docEl.classList.add('on'); pinA.classList.add('on'); }
    if (p === 2) { setStep(1); pill.className = 'hj-pill wait'; pill.textContent = 'In review'; cap.innerHTML = `<b>In review</b> · documents checked and tracked daily`; docEl.classList.remove('on'); }
    if (p === 3) { setStep(2); pill.className = 'hj-pill ok'; pill.textContent = '✓ Approved'; cap.innerHTML = `<b>Approved</b> · ${J.v}`; stampEl.classList.add('on'); }
    if (p === 4) { setStep(3); pill.textContent = 'Visa issued'; cap.innerHTML = `<b>Visa issued</b> · ready to travel`; stampEl.classList.remove('on'); visaEl.classList.add('on'); }
    if (p === 5) { setStep(4); pill.className = 'hj-pill fly'; pill.textContent = 'In flight'; cap.innerHTML = `<b>Flying</b> · ${route}`; visaEl.classList.remove('on'); }
    if (p === 6) { setStep(5); pill.className = 'hj-pill ok'; pill.textContent = 'Landed'; cap.innerHTML = `<b>Welcome to ${J.dir === 'in' ? 'Dubai' : J.city}</b> · journey complete`; pinA.classList.add('hit'); }
  }
  const tmp = new THREE.Vector3(), camDir = new THREE.Vector3();
  function place(el, v, lift) { tmp.copy(v); if (lift) tmp.setLength(v.length() + lift); tmp.applyMatrix4(globe.matrixWorld); const n = tmp.clone().normalize(); camDir.copy(cam.position).normalize(); const front = n.dot(camDir) > 0.08; tmp.project(cam); el.style.transform = `translate(${((tmp.x + 1) / 2 * wrap.clientWidth).toFixed(1)}px, ${((1 - tmp.y) / 2 * wrap.clientHeight).toFixed(1)}px)`; el.classList.toggle('back', !front); }
  function size() { const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.position.z = w < 460 ? 7.9 : 7.4; cam.updateProjectionMatrix(); beaconMat.uniforms.s.value = Math.min(2, devicePixelRatio) * (h / 560); }
  const ro = new ResizeObserver(size); ro.observe(wrap); size();
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
  next();
  function loop(now) {
    raf = 0; if (disposed) return; const rdt = Math.min(0.25, (now - last) / 1000), dt = Math.min(0.05, rdt); last = now; clock += rdt;
    let e = clock - t0; if (e > T_ALL) { next(); e = 0; }
    let p = 0; for (let i = AT.length - 1; i >= 0; i--) if (e >= AT[i]) { p = i; break; }
    if (p !== phase && p > 0) enter(p);
    if (p === 2 && J.fix && !fixShown && e > AT[2] + 0.7) { fixShown = true; pill.className = 'hj-pill no'; pill.textContent = 'Document missing'; setTimeout(() => { if (phase === 2) { pill.className = 'hj-pill wait'; pill.textContent = 'Fixed by Brightlink'; } }, 650); }
    // rotation (auto + drag)
    if (!drag) { idleT += dt; dragY *= Math.pow(0.15, dt); dragX *= Math.pow(0.15, dt); }
    rotY += (tY + dragY - rotY) * Math.min(1, dt * 2.6); rotX += (Math.max(-0.9, Math.min(0.9, tX + dragX)) - rotX) * Math.min(1, dt * 2.6); globe.rotation.set(rotX, rotY, 0); globe.updateMatrixWorld();
    orbit.rotation.y += dt * 0.12; const sa = clock * 0.6; sat.position.set(Math.cos(sa) * R * 1.3, Math.sin(sa) * R * 1.3, 0);
    beaconMat.uniforms.t.value = clock;
    const s = 1 + ((clock % 1.8) / 1.8) * 2.4; ring.scale.setScalar(s); ring.material.opacity = 1 - (s - 1) / 2.4;
    // network pulses
    pState.forEach((q, i) => { q.t += dt * q.sp; if (q.t > 1) { q.t = 0; q.c = (Math.random() * hubCurves.length) | 0; q.back = Math.random() < 0.5; } const v = hubCurves[q.c].getPoint(q.back ? 1 - q.t : q.t); pulse[i * 3] = v.x; pulse[i * 3 + 1] = v.y; pulse[i * 3 + 2] = v.z; });
    pg.attributes.position.needsUpdate = true;
    // application path + reticle
    const ap = Math.max(0, Math.min(1, (e - AT[1]) / T.apply));
    ghostMat.opacity = e < AT[6] ? 0.35 : Math.max(0, 0.35 * (1 - (e - AT[6]) / T.land));
    const targeting = e >= AT[1] && e < AT[5];
    ret.visible = targeting; if (targeting) { const k = Math.min(1, (e - AT[1]) / 0.6); ret.scale.setScalar(2.2 - 1.2 * k); ret.material.opacity = k; ret.rotateZ(dt * (p === 2 ? 2.4 : 0.8)); }
    // flight
    const f = Math.max(0, Math.min(1, (e - AT[5]) / T.fly)), ease = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
    lineGeo.setDrawRange(0, Math.round(ease * SEG) * RAD * 6);
    const fade = e > AT[6] + T.land * 0.4 ? Math.max(0, 1 - (e - AT[6] - T.land * 0.4) / (T.land * 0.6)) : 1; lineMat.opacity = fade;
    const flying = f > 0 && f < 1; plane.visible = shadow.visible = flying;
    if (flying) {
      const q = curve.getPoint(ease); X.copy(curve.getTangent(ease)).normalize(); const up = q.clone().normalize();
      Y.crossVectors(up, X).normalize(); Z.crossVectors(X, Y).normalize(); M.makeBasis(X, Y, Z);
      plane.position.copy(q).addScaledVector(up, 0.03); plane.quaternion.setFromRotationMatrix(M);
      const k = Math.sin(Math.PI * ease); plane.scale.setScalar(0.75 + k * 0.35);
      const sp = q.clone().setLength(R * 1.006); const sx = X.clone().sub(sp.clone().normalize().multiplyScalar(X.dot(sp.clone().normalize()))).normalize();
      const sz = sp.clone().normalize(), sy = new THREE.Vector3().crossVectors(sz, sx); shadow.position.copy(sp).addScaledVector(sx, -0.05 * k).addScaledVector(sy, -0.06 * k);
      shadow.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(sx, sy, sz)); shadow.scale.setScalar(0.7 + k * 0.15); shadow.material.opacity = 0.42 - k * 0.16;
    }
    if (f >= 1) { const s2 = 1 + (((e - AT[6]) % 1.2) / 1.2) * 2.2; end.scale.setScalar(s2); end.material.opacity = (1 - (s2 - 1) / 2.2) * fade; } else end.material.opacity = 0;
    // DOM overlays follow the globe
    place(pinH, H); place(pinA, A);
    if (ap > 0 && ap < 1) place(docEl, curve.getPoint(ap < 0.5 ? 2 * ap * ap : 1 - Math.pow(-2 * ap + 2, 2) / 2), 0.02);
    place(stampEl, A, 0.05); place(visaEl, H, 0.05);
    pinH.style.opacity = fade < 1 ? fade.toFixed(2) : ''; pinA.style.opacity = fade < 1 ? fade.toFixed(2) : '';
    renderer.render(scene, cam);
    if (visible && !rm) raf = requestAnimationFrame(loop);
  }
  // drag to spin
  const cv = renderer.domElement; cv.style.touchAction = 'pan-y'; cv.style.cursor = 'grab';
  const pd = (ev) => { drag = { x: ev.clientX, y: ev.clientY, dy: dragY, dx: dragX }; cv.style.cursor = 'grabbing'; };
  const pm = (ev) => { if (!drag) return; dragY = drag.dy + (ev.clientX - drag.x) * 0.008; dragX = drag.dx + (ev.clientY - drag.y) * 0.004; };
  const pu = () => { drag = null; cv.style.cursor = 'grab'; };
  cv.addEventListener('pointerdown', pd); window.addEventListener('pointermove', pm); window.addEventListener('pointerup', pu);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }, { threshold: 0.05 }); io.observe(wrap);
  // a click on any button: the plane takes off at once (next journey if it is already flying or landed)
  const heroClick = (ev) => {
    if (!visible || !(ev.target.closest && ev.target.closest('a,button'))) return;
    const e = clock - t0;
    if (e >= AT[5]) { next(); }
    t0 = clock - AT[5]; if (phase < 5) { enter(4); enter(5); }
  };
  document.addEventListener('click', heroClick, true);
  if (rm) { clock = AT[6] + 0.2; t0 = 0; requestAnimationFrame(loop); }
  return () => { disposed = true; document.removeEventListener('click', heroClick, true); cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); cv.removeEventListener('pointerdown', pd); window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu); renderer.dispose(); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); host.innerHTML = fallback; };
}


window.__mount3d = window.__mount3d || {};
window.__mount3d.globe = mountGlobe;
window.__mount3d.heroglobe = mountHeroGlobe;
if (window.__scan3d) window.__scan3d();
