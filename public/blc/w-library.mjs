/* Brightlink — Service Library: a 3D bookshelf where every service is a volume.
   Original implementation (Three.js r165). Browse with drag / arrows / markers,
   open a volume, turn its pages, enquire. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const SERVICES = [
  { id: 'golden', roman: 'I', title: 'Golden Visa', kicker: 'Residency', note: '10-year UAE residency, done right.',
    deck: 'Eligibility review, category advice, document verification and VIP processing for the 10-year Golden Visa, the 5-year Retirement visa and the 2-year Property Investor visa.',
    includes: ['Free eligibility assessment', 'Property, investor & talent routes', 'Medical & Emirates ID booking', 'Family sponsorship'],
    steps: ['Eligibility check', 'Documents verified', 'Submitted to GDRFA / ICP', 'Visa & Emirates ID'],
    docs: ['Passport & photo', 'Title deed or investment proof', 'Salary certificate (skilled route)', 'Health insurance'],
    color: '#C4121F', foil: '#F4D29A', bg1: '#2a0b0f', bg2: '#5c0910', w: 1.04, h: 1.58, d: 0.27, motif: 'crown' },
  { id: 'setup', roman: 'II', title: 'Business Setup', kicker: 'Company formation', note: 'Mainland, free zone & offshore — from AED 5,500.',
    deck: 'Trade licence, legal structure and registration across all seven emirates — with visas and bank account handled by the same advisor.',
    includes: ['Mainland, free zone & offshore', 'Trade licence & MOA', 'Establishment card', 'Investor visas'],
    steps: ['Free consultation', 'Activity & jurisdiction', 'Licence issued', 'Visas & bank account'],
    docs: ['Passport copies', 'Proposed trade names', 'Activity list', 'Proof of address'],
    color: '#141012', foil: '#EB2433', bg1: '#141012', bg2: '#33282B', w: 1.1, h: 1.48, d: 0.3, motif: 'tower' },
  { id: 'family', roman: 'III', title: 'Family Visas', kicker: 'Sponsorship', note: 'Spouse, children, parents and newborns.',
    deck: 'Residence visas for your loved ones — entry permit, medical, Emirates ID and stamping, coordinated end to end.',
    includes: ['Spouse & children', 'Parents', 'Newborn visas', 'Domestic worker visas'],
    steps: ['Eligibility & salary check', 'Entry permit', 'Medical & biometrics', 'Visa stamped'],
    docs: ['Sponsor passport & visa', 'Attested marriage / birth certificates', 'Tenancy contract', 'Salary certificate'],
    color: '#E8B4B8', foil: '#7d0f18', bg1: '#3b1418', bg2: '#8D0C16', w: 0.96, h: 1.52, d: 0.24, motif: 'family' },
  { id: 'pro', roman: 'IV', title: 'PRO & Amer', kicker: 'Government services', note: 'Paperwork without the queues.',
    deck: 'Our PRO team prepares, submits and follows up every government transaction so you never wait at a counter.',
    includes: ['Amer & typing services', 'Labour & immigration', 'Renewals & cancellations', 'Status tracking'],
    steps: ['Requirement review', 'Typing & submission', 'Follow-up', 'Delivered to you'],
    docs: ['Passport & visa copies', 'Emirates ID', 'Trade licence (company)', 'Authority-specific forms'],
    color: '#C4121F', foil: '#FFD9A0', bg1: '#2b0a0d', bg2: '#6b0c15', w: 1.0, h: 1.62, d: 0.26, motif: 'stamp' },
  { id: 'tax', roman: 'V', title: 'Tax & VAT', kicker: 'Compliance', note: 'VAT, corporate tax and UBO — on time.',
    deck: 'VAT registration and returns, corporate tax registration, UBO filing and tax residency certificates, prepared by specialists.',
    includes: ['VAT registration & returns', 'Corporate tax (9% above AED 375K)', 'UBO filing', 'Tax residency certificate'],
    steps: ['Review your books', 'Register with FTA', 'File on schedule', 'Stay compliant'],
    docs: ['Trade licence', 'Financial statements', 'Bank statements', 'Shareholder IDs'],
    color: '#1B2F6B', foil: '#F4D29A', bg1: '#161113', bg2: '#3d3236', w: 0.98, h: 1.46, d: 0.29, motif: 'percent' },
  { id: 'bank', roman: 'VI', title: 'Bank Accounts', kicker: 'Banking', note: 'Corporate and personal, with KYC ready.',
    deck: 'We prepare your company profile, compliance documents and KYC so your corporate or personal account opens smoothly.',
    includes: ['Corporate accounts', 'Personal accounts', 'KYC & compliance pack', 'Bank introductions'],
    steps: ['Profile prepared', 'Documents compiled', 'Bank meeting', 'Account opened'],
    docs: ['Trade licence & MOA', 'Passport & Emirates ID', 'Business plan', 'Proof of address'],
    color: '#E9413F', foil: '#FFFFFF', bg1: '#3a0a10', bg2: '#C4121F', w: 1.06, h: 1.56, d: 0.25, motif: 'bank' },
  { id: 'legal', roman: 'VII', title: 'Attestation & Legal', kicker: 'Documents', note: 'Attestation, translation, POA and wills.',
    deck: 'MOFA and embassy attestation, certified legal translation, power of attorney, notarisation, and will preparation and registration.',
    includes: ['MOFA & embassy attestation', 'Certified translation', 'Power of attorney', 'Wills & notary'],
    steps: ['Document review', 'Attest / translate', 'Notarise', 'Courier back'],
    docs: ['Original documents', 'Passport copy', 'Purpose of use', 'Translation language'],
    color: '#14532D', foil: '#F7C9CE', bg1: '#1e1719', bg2: '#4a3f43', w: 0.94, h: 1.5, d: 0.23, motif: 'scroll' },
  { id: 'global', roman: 'VIII', title: 'Global Visas', kicker: 'Travel', note: 'From Dubai to anywhere in the world.',
    deck: 'Tourist, visit and business visas for Schengen, the UK, the USA, Canada, Australia and more — documents, appointments and follow-up.',
    includes: ['Schengen & UK', 'USA & Canada', 'Australia & Asia', 'Appointments & follow-up'],
    steps: ['Choose destination', 'Documents checked', 'Appointment booked', 'Visa collected'],
    docs: ['Passport (6+ months)', 'Bank statements', 'Travel itinerary', 'Employment letter'],
    color: '#F2EBE3', foil: '#C4121F', bg1: '#3a1418', bg2: '#C4121F', w: 1.08, h: 1.64, d: 0.27, motif: 'globe' }
];

const HEAD = "'Actay Wide', 'Space Grotesk', Arial, sans-serif";
const SANS = "'Space Grotesk', 'Helvetica Neue', Arial, sans-serif"; /* real bold faces, so page text is crisp and bold */
const clamp = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp, lerp = THREE.MathUtils.lerp;
const smooth = (v) => v * v * (3 - 2 * v);
const smoother = (v) => v * v * v * (v * (v * 6 - 15) + 10);
const mod = (v, n) => ((v % n) + n) % n;
const pad = (v) => String(v).padStart(2, '0');

function rand(seed) { let s = seed >>> 0; return () => { s += 0x6d2b79f5; let r = Math.imul(s ^ (s >>> 15), s | 1); r ^= r + Math.imul(r ^ (r >>> 7), r | 61); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
function luminance(hex) { const c = new THREE.Color(hex); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }

function drawMotif(ctx, key, cx, cy, s, color) {
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(3, s * 0.035); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  if (key === 'crown') { ctx.moveTo(cx - s, cy + s * 0.5); ctx.lineTo(cx - s, cy - s * 0.4); ctx.lineTo(cx - s * 0.5, cy); ctx.lineTo(cx, cy - s * 0.7); ctx.lineTo(cx + s * 0.5, cy); ctx.lineTo(cx + s, cy - s * 0.4); ctx.lineTo(cx + s, cy + s * 0.5); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - s, cy + s * 0.75); ctx.lineTo(cx + s, cy + s * 0.75); ctx.stroke(); }
  else if (key === 'tower') { [[-0.9, 0.3], [-0.45, 0.8], [0, 1.3], [0.45, 0.6], [0.9, 1.0]].forEach(([x, hgt]) => { ctx.strokeRect(cx + x * s - s * 0.17, cy + s * 0.8 - hgt * s, s * 0.34, hgt * s); }); ctx.beginPath(); ctx.moveTo(cx, cy + s * 0.8 - 1.3 * s); ctx.lineTo(cx, cy - s * 0.85); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - s * 1.15, cy + s * 0.8); ctx.lineTo(cx + s * 1.15, cy + s * 0.8); }
  else if (key === 'family') { [[-0.55, -0.35, 0.28], [0.55, -0.35, 0.28], [0, 0.05, 0.2]].forEach(([x, y, r]) => { ctx.moveTo(cx + x * s + r * s, cy + y * s); ctx.arc(cx + x * s, cy + y * s, r * s, 0, Math.PI * 2); }); ctx.moveTo(cx - s * 1.05, cy + s * 0.85); ctx.quadraticCurveTo(cx - s * 0.55, cy - s * 0.1, cx - s * 0.1, cy + s * 0.85); ctx.moveTo(cx + s * 0.1, cy + s * 0.85); ctx.quadraticCurveTo(cx + s * 0.55, cy - s * 0.1, cx + s * 1.05, cy + s * 0.85); }
  else if (key === 'stamp') { ctx.moveTo(cx - s * 0.3, cy - s * 0.9); ctx.lineTo(cx + s * 0.3, cy - s * 0.9); ctx.lineTo(cx + s * 0.2, cy - s * 0.1); ctx.lineTo(cx - s * 0.2, cy - s * 0.1); ctx.closePath(); ctx.rect(cx - s * 0.8, cy + s * 0.05, s * 1.6, s * 0.4); ctx.moveTo(cx - s * 1, cy + s * 0.75); ctx.lineTo(cx + s * 1, cy + s * 0.75); }
  else if (key === 'percent') { ctx.moveTo(cx + s * 0.8, cy - s * 0.8); ctx.lineTo(cx - s * 0.8, cy + s * 0.8); ctx.moveTo(cx - s * 0.25, cy - s * 0.55); ctx.arc(cx - s * 0.5, cy - s * 0.55, s * 0.25, 0, Math.PI * 2); ctx.moveTo(cx + s * 0.75, cy + s * 0.55); ctx.arc(cx + s * 0.5, cy + s * 0.55, s * 0.25, 0, Math.PI * 2); }
  else if (key === 'bank') { ctx.moveTo(cx - s, cy - s * 0.3); ctx.lineTo(cx, cy - s * 0.9); ctx.lineTo(cx + s, cy - s * 0.3); ctx.closePath(); [-0.7, -0.25, 0.25, 0.7].forEach((x) => { ctx.moveTo(cx + x * s, cy - s * 0.15); ctx.lineTo(cx + x * s, cy + s * 0.6); }); ctx.moveTo(cx - s * 1.1, cy + s * 0.8); ctx.lineTo(cx + s * 1.1, cy + s * 0.8); }
  else if (key === 'scroll') { ctx.rect(cx - s * 0.7, cy - s * 0.9, s * 1.4, s * 1.8); [-0.45, -0.15, 0.15].forEach((y) => { ctx.moveTo(cx - s * 0.4, cy + y * s); ctx.lineTo(cx + s * 0.4, cy + y * s); }); ctx.moveTo(cx + s * 0.35, cy + s * 0.55); ctx.arc(cx + s * 0.2, cy + s * 0.55, s * 0.15, 0, Math.PI * 2); }
  else { ctx.moveTo(cx + s, cy); ctx.arc(cx, cy, s, 0, Math.PI * 2); ctx.moveTo(cx - s, cy); ctx.lineTo(cx + s, cy); ctx.moveTo(cx, cy - s); ctx.bezierCurveTo(cx + s * 0.6, cy - s * 0.5, cx + s * 0.6, cy + s * 0.5, cx, cy + s); ctx.moveTo(cx, cy - s); ctx.bezierCurveTo(cx - s * 0.6, cy - s * 0.5, cx - s * 0.6, cy + s * 0.5, cx, cy + s); }
  ctx.stroke(); ctx.restore();
}

function clothNoise(ctx, w, h, r, n = 2200) {
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, l = 4 + r() * 24; ctx.strokeStyle = r() > 0.5 ? `rgba(255,255,255,${0.02 + r() * 0.03})` : `rgba(0,0,0,${0.02 + r() * 0.03})`; ctx.lineWidth = 0.5 + r() * 0.7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y + (r() - 0.5) * 1.6); ctx.stroke(); }
}
function wrapText(ctx, text, x, y, maxW, lh, maxLines = 8) {
  const words = text.split(/\s+/); let line = '', n = 0;
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, y + n * lh); line = w; n++; if (n >= maxLines) return n; } else line = t; }
  if (line && n < maxLines) { ctx.fillText(line, x, y + n * lh); n++; } return n;
}

export function mountShelf(host) {
  // phones: a light, readable list of volumes (no 3D) that opens each one in place
  /* the same 3D book on every screen (phones included) */
  const isNarrow = () => host.clientWidth < 820;
  host.innerHTML = `
  <div class="lib" style="--lib-bg1:${SERVICES[0].bg1};--lib-bg2:${SERVICES[0].bg2}">
    <div class="lib-glow" aria-hidden="true"></div>
    <canvas class="lib-canvas" aria-hidden="true"></canvas>
    <header class="lib-head"><div><span class="lib-k">THE BRIGHTLINK LIBRARY</span><strong>Every service, bound as a volume.</strong></div><div class="lib-idx"><span class="lib-count">01 / 08</span><span class="lib-hint">Drag · arrows · click a book</span></div></header>
    <section class="lib-ui" aria-label="Service shelf navigation">
      <div class="lib-sel"><span class="lib-roman">I</span><div><h3 class="lib-title">Golden Visa</h3><p class="lib-note">10-year UAE residency, done right.</p></div></div>
      <div class="lib-actions"><button class="lib-round lib-prev" type="button" aria-label="Previous service">‹</button><button class="lib-open" type="button">Open volume</button><button class="lib-round lib-next" type="button" aria-label="Next service">›</button></div>
      <div class="lib-markers" role="tablist" aria-label="Choose a service"></div>
    </section>
    <aside class="lib-detail" aria-hidden="true">
      <button class="lib-close" type="button" aria-label="Return to shelf">✕</button>
      <p class="lib-eyebrow"></p><h3 class="lib-dtitle"></h3><p class="lib-deck"></p>
      <ul class="lib-incl"></ul>
      <div class="lib-pages"><button class="lib-pbtn lib-pprev" type="button" aria-label="Previous page">‹</button><p><strong class="lib-plabel">Closed</strong><span class="lib-pcount">Click the book to open</span></p><button class="lib-pbtn lib-pnext" type="button" aria-label="Next page">›</button></div>
      <div class="lib-cta"><a class="lib-wa" href="/portal/apply">Apply now</a><button class="lib-toggle" type="button">Open book</button></div>
    </aside>
    <div class="lib-loading"><span></span>Binding the library…</div>
  </div>`;
  const $ = (s) => host.querySelector(s);
  const root = $('.lib'), canvas = $('.lib-canvas');
  const ui = { title: $('.lib-title'), note: $('.lib-note'), roman: $('.lib-roman'), count: $('.lib-count'), markers: $('.lib-markers'), detail: $('.lib-detail'),
    eyebrow: $('.lib-eyebrow'), dtitle: $('.lib-dtitle'), deck: $('.lib-deck'), incl: $('.lib-incl'), plabel: $('.lib-plabel'), pcount: $('.lib-pcount'),
    pprev: $('.lib-pprev'), pnext: $('.lib-pnext'), toggle: $('.lib-toggle'), wa: $('.lib-wa') };

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { showFallback(); return () => {}; }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; // lighter than soft shadows, the same look at this size
  renderer.setClearColor(0x000000, 0);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04); scene.environment = envRT.texture; scene.environmentIntensity = 0.55; pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  const shelfStage = new THREE.Group(); scene.add(shelfStage);

  const texs = [], geos = [], mats = [];
  const tex = (cv, opts = {}) => { const t = new THREE.CanvasTexture(cv); if (opts.color !== false) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(16, maxAniso); if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...opts.repeat); } texs.push(t); return t; };
  const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

  // ---------- shared textures ----------
  function woodTexture() {
    const [c, g] = canvasOf(1024, 256); const r = rand(91);
    const grd = g.createLinearGradient(0, 0, 0, 256); grd.addColorStop(0, '#5a3322'); grd.addColorStop(0.5, '#4a2a1c'); grd.addColorStop(1, '#3a2016'); g.fillStyle = grd; g.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 260; i++) { const y = r() * 256; g.strokeStyle = `rgba(${r() > 0.5 ? '255,220,180' : '20,8,4'},${0.04 + r() * 0.08})`; g.lineWidth = 0.6 + r() * 2.2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x * 0.008 + i) * (2 + r() * 5)); g.stroke(); }
    for (let k = 0; k < 6; k++) { const x = r() * 1024, y = r() * 256; g.strokeStyle = 'rgba(30,12,6,.25)'; for (let j = 0; j < 6; j++) { g.beginPath(); g.ellipse(x, y, 10 + j * 6, 3 + j * 2, 0, 0, Math.PI * 2); g.stroke(); } }
    return tex(c);
  }
  function pageEdgeTexture() {
    const [c, g] = canvasOf(256, 1024); const r = rand(7); g.fillStyle = '#ece5d6'; g.fillRect(0, 0, 256, 1024);
    for (let x = 0; x < 256; x += 1.6) { const s = 120 + r() * 70; g.strokeStyle = `rgba(${s},${s - 4},${s - 12},${0.12 + r() * 0.14})`; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5), 1024); g.stroke(); }
    return tex(c);
  }
  function shadowTexture() {
    const [c, g] = canvasOf(256, 64); const grd = g.createRadialGradient(128, 32, 4, 128, 32, 128); grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.5, 'rgba(255,255,255,.45)'); grd.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = grd; g.fillRect(0, 0, 256, 64); return tex(c, { color: false });
  }
  const woodTex = woodTexture(), edgeTex = pageEdgeTexture(), shadowTex = shadowTexture();

  // ---------- per-book textures ----------
  function coverTexture(s) {
    const [c, g] = canvasOf(1152, 1728); g.scale(1.5, 1.5); const r = rand(s.roman.length * 97 + s.title.length);
    if (s.img) {
      g.drawImage(s.img, 0, 0, 768, 1152);
      const sh2 = g.createLinearGradient(0, 0, 768, 0); sh2.addColorStop(0, 'rgba(0,0,0,.3)'); sh2.addColorStop(0.07, 'rgba(255,255,255,.05)'); sh2.addColorStop(0.9, 'rgba(255,255,255,0)'); sh2.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = sh2; g.fillRect(0, 0, 768, 1152);
      const lt = luminance(s.color) > 0.6;
      const band = g.createLinearGradient(0, 820, 0, 1152); band.addColorStop(0, lt ? 'rgba(243,238,232,0)' : 'rgba(10,6,8,0)'); band.addColorStop(0.3, lt ? 'rgba(243,238,232,.94)' : 'rgba(10,6,8,.86)'); band.addColorStop(1, lt ? 'rgba(243,238,232,.98)' : 'rgba(10,6,8,.94)'); g.fillStyle = band; g.fillRect(0, 820, 768, 332);
      g.fillStyle = lt ? '#8D0C16' : '#F4D29A'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.shadowColor = lt ? 'rgba(255,255,255,.6)' : 'rgba(0,0,0,.6)'; g.shadowBlur = 6;
      g.font = `800 20px ${SANS}`; if ('letterSpacing' in g) g.letterSpacing = '6px'; g.fillText(`BRIGHTLINK  ·  VOL. ${s.roman}`, 384, 950); if ('letterSpacing' in g) g.letterSpacing = '0px';
      g.font = `600 ${s.title.length > 13 ? 66 : 80}px ${HEAD}`; g.fillText(s.title, 384, 1030); g.shadowBlur = 0;
      return tex(c);
    }
    g.fillStyle = s.color; g.fillRect(0, 0, 768, 1152);
    const sh = g.createLinearGradient(0, 0, 768, 0); sh.addColorStop(0, 'rgba(0,0,0,.28)'); sh.addColorStop(0.07, 'rgba(255,255,255,.05)'); sh.addColorStop(0.9, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = sh; g.fillRect(0, 0, 768, 1152);
    clothNoise(g, 768, 1152, r);
    g.strokeStyle = s.foil; g.globalAlpha = 0.75; g.lineWidth = 2; g.strokeRect(46, 46, 676, 1060); g.strokeRect(60, 60, 648, 1032); g.globalAlpha = 1;
    drawMotif(g, s.motif, 384, 420, 120, s.foil);
    g.fillStyle = s.foil; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 20px ${SANS}`; if ('letterSpacing' in g) g.letterSpacing = '6px'; g.fillText(`BRIGHTLINK  ·  VOL. ${s.roman}`, 384, 118);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    g.font = `400 ${s.title.length > 13 ? 76 : 96}px ${HEAD}`; wrapText(g, s.title, 384, 780, 600, 92, 2);
    g.font = `700 18px ${SANS}`; if ('letterSpacing' in g) g.letterSpacing = '5px'; g.fillText(s.kicker.toUpperCase(), 384, 960);
    g.globalAlpha = 0.7; g.fillRect(334, 1000, 100, 2); g.globalAlpha = 1;
    return tex(c);
  }
  function spineTexture(s) {
    const [c, g] = canvasOf(512, 2304); g.scale(2, 2); const r = rand(13 + s.title.length);
    g.fillStyle = s.color; g.fillRect(0, 0, 256, 1152); clothNoise(g, 256, 1152, r, 900);
    const sh = g.createLinearGradient(0, 0, 256, 0); sh.addColorStop(0, 'rgba(0,0,0,.25)'); sh.addColorStop(0.5, 'rgba(255,255,255,.06)'); sh.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = sh; g.fillRect(0, 0, 256, 1152);
    g.strokeStyle = s.foil; g.lineWidth = 2; g.strokeRect(24, 30, 208, 1092);
    g.fillStyle = s.foil; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 22px ${SANS}`; g.fillText(s.roman, 128, 96);
    g.save(); g.translate(128, 590); g.rotate(Math.PI / 2); g.font = `600 ${s.title.length > 13 ? 64 : 76}px ${HEAD}`; g.fillText(s.title, 0, 0); g.restore();
    g.beginPath(); g.arc(128, 1060, 18, 0, Math.PI * 2); g.stroke();
    return tex(c);
  }
  function paperBase(g, w, h, seed) {
    const r = rand(seed); g.fillStyle = '#fbf8f2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const x = r() * w, y = r() * h; g.strokeStyle = r() > 0.5 ? `rgba(255,255,255,${0.04 + r() * 0.05})` : `rgba(110,90,70,${0.02 + r() * 0.03})`; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + r() * 20, y + (r() - 0.5) * 2); g.stroke(); }
  }
  function pageTextures(s) {
    const ink = '#0b0607', accent = s.color === '#F2EBE3' || luminance(s.color) > 0.7 ? '#C4121F' : s.color;
    const pages = [];
    const PS = isNarrow() ? 2 : 3; /* phones: lighter page images, so the GPU never runs out */ const make = (idx, draw) => { const [c, g] = canvasOf(512 * PS, 768 * PS); g.scale(PS, PS); paperBase(g, 512, 768, idx * 31 + s.title.length); g.fillStyle = ink; g.strokeStyle = ink;
      g.globalAlpha = 1; g.font = `800 13px ${SANS}`; g.textAlign = 'left'; g.fillText(`BRIGHTLINK · VOL. ${s.roman}`, 44, 44); g.textAlign = 'right'; g.fillText(pad(idx + 1), 468, 44); g.textAlign = 'left'; g.fillRect(44, 58, 424, 1); g.fillRect(44, 724, 424, 1); g.globalAlpha = 1;
      draw(g); pages.push(tex(c)); };
    const T = (g, t, x, y, w, size, lh, lines, wt = 700) => { g.font = `${wt} ${size}px ${SANS}`; return wrapText(g, t, x, y, w, lh, lines); };
    const head = (g, t) => { g.fillStyle = accent; g.font = `900 20px ${SANS}`; if ('letterSpacing' in g) g.letterSpacing = '2px'; g.fillText(t, 46, 122); if ('letterSpacing' in g) g.letterSpacing = '0px'; g.fillRect(46, 134, 60, 4); g.fillStyle = ink; };
    make(0, (g) => { head(g, s.kicker.toUpperCase()); g.font = `700 40px ${HEAD}`; const n = wrapText(g, s.title, 44, 205, 424, 52, 2); T(g, s.deck, 46, 205 + n * 52 + 34, 420, 28, 40, 10, 700); });
    make(1, (g) => { head(g, "WHAT'S INCLUDED"); s.includes.forEach((t, i) => { const y = 200 + i * 118; g.fillStyle = accent; g.beginPath(); g.arc(64, y - 9, 19, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.font = `800 19px ${SANS}`; g.textAlign = 'center'; g.fillText('✓', 64, y - 2); g.textAlign = 'left'; g.fillStyle = ink; T(g, t, 98, y, 370, 29, 36, 2); }); });
    make(2, (g) => { head(g, 'THE PROCESS'); g.strokeStyle = accent; g.lineWidth = 3; g.beginPath(); g.moveTo(68, 200); g.lineTo(68, 200 + 3 * 128); g.stroke(); s.steps.forEach((t, i) => { const y = 200 + i * 128; g.fillStyle = accent; g.beginPath(); g.arc(68, y, 23, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.font = `800 20px ${SANS}`; g.textAlign = 'center'; g.fillText(String(i + 1), 68, y + 7); g.textAlign = 'left'; g.fillStyle = ink; T(g, t, 108, y + 10, 360, 29, 35, 2); }); });
    make(3, (g) => { head(g, 'DOCUMENTS YOU NEED'); s.docs.forEach((t, i) => { const y = 206 + i * 100; g.strokeStyle = accent; g.lineWidth = 3; g.strokeRect(48, y - 26, 30, 36); g.fillStyle = accent; g.fillRect(55, y - 15, 16, 3); g.fillRect(55, y - 7, 11, 3); g.fillStyle = ink; T(g, t, 96, y, 372, 27, 33, 2); }); g.fillStyle = accent; T(g, "Missing something? We guide you in the free consultation.", 46, 640, 420, 22, 30, 2, 700); });
    make(4, (g) => { head(g, 'START TODAY'); g.font = `700 36px ${HEAD}`; wrapText(g, 'Talk to an advisor — it’s free.', 44, 205, 424, 46, 3); g.fillStyle = ink; ['WhatsApp  +971 56 655 6645', 'info@brightlinkconsulting.ae', 'Crystal Tower, Business Bay'].forEach((t, i) => T(g, t, 46, 420 + i * 50, 430, 24, 30, 1)); g.fillStyle = accent; g.fillRect(46, 600, 280, 70); g.fillStyle = '#fff'; g.font = `800 26px ${SANS}`; g.fillText('APPLY NOW  →', 66, 646); });
    make(5, (g) => { g.globalAlpha = 0.5; drawMotif(g, s.motif, 256, 360, 90, ink); g.globalAlpha = 0.85; g.font = `700 20px ${SANS}`; g.textAlign = 'center'; g.fillText('Brightlink Management Consultancy', 256, 560); g.font = `800 13px ${SANS}`; g.fillText('BUSINESS BAY · DUBAI', 256, 592); g.textAlign = 'left'; g.globalAlpha = 1; });
    return pages;
  }
  function endpaperTexture(s) {
    const [c, g] = canvasOf(512, 768); paperBase(g, 512, 768, 5); g.globalAlpha = 0.16; g.fillStyle = s.color; g.fillRect(0, 0, 512, 768); g.globalAlpha = 0.25; g.strokeStyle = s.color === '#F2EBE3' ? '#C4121F' : s.color;
    for (let y = 0; y < 768; y += 48) for (let x = (y / 48) % 2 ? 24 : 0; x < 512; x += 48) { g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.stroke(); }
    g.globalAlpha = 1; return tex(c);
  }

  // ---------- build a book ----------
  const SEG = 16;
  function buildBook(s, index) {
    const root = new THREE.Group(); const motion = new THREE.Group(); root.add(motion);
    const { w, h, d } = s; const board = 0.03;
    const cover = coverTexture(s), spine = spineTexture(s), pages = Array.from({ length: 6 }, () => blankPage()), endp = endpaperTexture(s);
    const cloth = new THREE.MeshPhysicalMaterial({ color: s.color, roughness: 0.82, metalness: 0.02, sheen: 0.4, sheenRoughness: 0.7, sheenColor: new THREE.Color(s.foil), transparent: true });
    const coverMat = new THREE.MeshPhysicalMaterial({ map: cover, roughness: 0.78, metalness: 0.04, clearcoat: 0.12, clearcoatRoughness: 0.6, sheen: 0.3, sheenRoughness: 0.8, transparent: true });
    const spineMat = new THREE.MeshPhysicalMaterial({ map: spine, roughness: 0.8, metalness: 0.03, sheen: 0.3, transparent: true });
    const endMat = new THREE.MeshStandardMaterial({ map: endp, roughness: 0.95, transparent: true, side: THREE.DoubleSide });
    const edgeMat = new THREE.MeshStandardMaterial({ map: edgeTex, roughness: 0.95, transparent: true });
    const paperMat = new THREE.MeshStandardMaterial({ color: 0xf1ebdf, roughness: 0.95, transparent: true });
    const pageMats = pages.map((t) => new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); /* unlit, no tone mapping: page text stays sharp black on white */
    mats.push(cloth, coverMat, spineMat, endMat, edgeMat, paperMat, ...pageMats);

    const coverGeo = new RoundedBoxGeometry(w, h, board, 2, 0.006); geos.push(coverGeo);
    // back cover
    const back = new THREE.Mesh(coverGeo, cloth); back.position.set(0, 0, -d / 2 - board / 2); back.castShadow = back.receiveShadow = true; motion.add(back);
    // page block: [+x, -x, +y, -y, +z, -z]
    const pw = w - 0.07, ph = h - 0.07, pd = d - 0.02;
    const blockGeo = new THREE.BoxGeometry(pw, ph, pd); geos.push(blockGeo);
    const block = new THREE.Mesh(blockGeo, [edgeMat, paperMat, edgeMat, edgeMat, paperMat, paperMat]); block.position.x = 0.02; block.castShadow = block.receiveShadow = true; motion.add(block);
    // spine
    const spineGeo = new RoundedBoxGeometry(0.03, h - 0.004, d + board * 2, 2, 0.008); geos.push(spineGeo);
    const spineMesh = new THREE.Mesh(spineGeo, cloth); spineMesh.position.x = -w / 2 - 0.004; spineMesh.castShadow = true; motion.add(spineMesh);
    const spineFace = new THREE.Mesh(new THREE.PlaneGeometry(d + board * 2 - 0.01, h - 0.02), spineMat); geos.push(spineFace.geometry);
    spineFace.rotation.y = -Math.PI / 2; spineFace.position.x = -w / 2 - 0.0205; motion.add(spineFace);
    // front cover pivot
    const front = new THREE.Group(); front.position.set(-w / 2, 0, d / 2 + board / 2); motion.add(front);
    const frontMesh = new THREE.Mesh(coverGeo, cloth); frontMesh.position.x = w / 2; frontMesh.castShadow = frontMesh.receiveShadow = true; front.add(frontMesh);
    const faceGeo = new THREE.PlaneGeometry(w - 0.008, h - 0.008); geos.push(faceGeo);
    const coverFace = new THREE.Mesh(faceGeo, coverMat); coverFace.position.set(w / 2, 0, board / 2 + 0.0008); front.add(coverFace);
    const inside = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.05, h - 0.05), endMat); geos.push(inside.geometry);
    inside.rotation.y = Math.PI; inside.position.set(w / 2, 0, -board / 2 - 0.0008); front.add(inside);
    // leaves (flexible) — leaf k: front = page 2k, back = page 2k+1
    const leaves = [];
    for (let k = 0; k < 3; k++) {
      const pivot = new THREE.Group(); const lw = pw - 0.02;
      pivot.position.set(-w / 2 + 0.035, 0, pd / 2 + 0.003 + (2 - k) * 0.0016);
      const fg = new THREE.PlaneGeometry(1, 1, SEG, 4), bg = new THREE.PlaneGeometry(1, 1, SEG, 4); geos.push(fg, bg);
      const fm = new THREE.Mesh(fg, pageMats[k * 2]); fm.scale.set(lw, ph - 0.012, 1); fm.position.x = lw / 2; fm.receiveShadow = true;
      const bm = new THREE.Mesh(bg, pageMats[k * 2 + 1]); bm.scale.set(lw, ph - 0.012, 1); bm.position.x = lw / 2; bm.rotation.y = Math.PI; bm.receiveShadow = true;
      pivot.add(fm, bm); motion.add(pivot);
      leaves.push({ pivot, restZ: pivot.position.z, turnedZ: d / 2 + board + 0.004 + k * 0.0016, curve: 0, surfaces: [
        { pos: fg.attributes.position, base: Float32Array.from(fg.attributes.position.array), dir: 1, geo: fg },
        { pos: bg.attributes.position, base: Float32Array.from(bg.attributes.position.array), dir: -1, geo: bg }] });
    }
    // hit target + contact shadow
    const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }); mats.push(hitMat);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w * 1.25, h * 1.15, Math.max(d * 3, 0.8)), hitMat); geos.push(hit.geometry); hit.userData.index = index; motion.add(hit);
    const shMat = new THREE.MeshBasicMaterial({ color: 0x1a0c08, alphaMap: shadowTex, transparent: true, opacity: 0.35, depthWrite: false }); mats.push(shMat);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shMat); geos.push(shadow.geometry); shadow.rotation.x = -Math.PI / 2; shadow.scale.set(w * 1.3, d * 2.6, 1); shadow.position.y = -h / 2 - 0.012; root.add(shadow);
    const fade = [cloth, coverMat, spineMat, endMat, edgeMat, paperMat, ...pageMats];
    return { s, root, motion, front, leaves, hit, shadow, fade, pageMats, painted: false, opacity: 1, lastOffset: null };
  }
  let blankTex = null;
  function blankPage() { if (!blankTex) { const [c, g] = canvasOf(64, 96); g.fillStyle = '#f6f1e7'; g.fillRect(0, 0, 64, 96); blankTex = tex(c); } return blankTex; }
  function paintPages(b) { if (b.painted) return; b.painted = true; const tx = pageTextures(b.s); b.pageMats.forEach((m, i) => { if (!tx[i]) return; m.map = tx[i]; m.needsUpdate = true; }); }

  function bendLeaf(leaf, target, dt) {
    leaf.curve = dt > 0 ? damp(leaf.curve, target, 12, dt) : target;
    for (const sf of leaf.surfaces) {
      const { pos, base, dir } = sf;
      for (let v = 0; v < pos.count; v++) {
        const o = v * 3, x = base[o], y = base[o + 1], u = x + 0.5;
        const arch = Math.sin(Math.PI * u) * 0.8 + u * u * 0.2;
        pos.setXYZ(v, x, y, leaf.curve * arch * (1 + y * 0.12) * dir);
      }
      pos.needsUpdate = true; sf.geo.computeVertexNormals();
    }
  }

  // ---------- room ----------
  const walnut = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55, metalness: 0 }); mats.push(walnut);
  woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(4, 1);
  const shelf = new THREE.Mesh(new RoundedBoxGeometry(16, 0.26, 1.1, 3, 0.03), walnut); geos.push(shelf.geometry); shelf.position.set(0, 0.33, 0); shelf.receiveShadow = shelf.castShadow = true; shelfStage.add(shelf);
  const lipMat = new THREE.MeshStandardMaterial({ color: 0x2a170f, roughness: 0.7 }); mats.push(lipMat);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(16.04, 0.06, 1.14), lipMat); geos.push(lip.geometry); lip.position.set(0, 0.2, 0.01); shelfStage.add(lip);
  const groundMat = new THREE.ShadowMaterial({ opacity: 0.18 }); mats.push(groundMat);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), groundMat); geos.push(ground.geometry); ground.rotation.x = -Math.PI / 2; ground.position.y = 0.461; ground.receiveShadow = true; shelfStage.add(ground);

  const hemi = new THREE.HemisphereLight(0xfff4ea, 0x3a2016, 0.65); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffe6cc, 1.6); key.position.set(-4.5, 7.5, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -2, near: 1, far: 20 }); key.shadow.bias = -0.0002; key.shadow.normalBias = 0.02; key.shadow.radius = 4; scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8a93, 0.7); rim.position.set(5, 4, -3); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xdfe6ea, 0.35); fill.position.set(4, 3, 5); scene.add(fill);

  // dust motes
  const dustGeo = new THREE.BufferGeometry(); const dp = new Float32Array(120 * 3); const dr = rand(2026);
  for (let i = 0; i < 120; i++) { dp[i * 3] = (dr() - 0.5) * 12; dp[i * 3 + 1] = 0.6 + dr() * 4; dp[i * 3 + 2] = -1.5 + dr() * 3.5; }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3)); geos.push(dustGeo);
  const dustMat = new THREE.PointsMaterial({ color: 0xffd9c0, size: 0.016, transparent: true, opacity: 0.45, depthWrite: false }); mats.push(dustMat);
  const dust = new THREE.Points(dustGeo, dustMat); scene.add(dust);

  // ---------- state ----------
  const N = SERVICES.length, spacing = 1.48, shelfTop = 0.46;
  let books = [], hits = [];
  let autoOn = !matchMedia('(prefers-reduced-motion: reduce)').matches, autoClock = 0, autoMove = false, showAmt = 0, lastUser = -1e9;
  let pos = 0, target = 0, sel = 0, hover = -1, mode = 'shelf', t = 0, active = null, open = false, spread = 0, view = { w: 1, h: 1 };
  const SPREADS = 4; // closed-open: 0..3 (3 leaves turned max)
  const camShelf = new THREE.Vector3(), lookShelf = new THREE.Vector3(), camRead = new THREE.Vector3(), lookRead = new THREE.Vector3(), readPos = new THREE.Vector3();
  const readQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.04, -0.1, 0));
  const fromPos = new THREE.Vector3(), fromQuat = new THREE.Quaternion(), fromScale = new THREE.Vector3(), camFrom = new THREE.Vector3(), lookFrom = new THREE.Vector3(), lookNow = new THREE.Vector3();
  const stageFrom = new THREE.Vector3(), stageAway = new THREE.Vector3(0, -4.4, -3);
  const raycaster = new THREE.Raycaster(); const ndc = new THREE.Vector2(3, 3); let parallax = { x: 0, y: 0 };

  function layoutTargets() {
    const narrow = isNarrow();
    camShelf.set(0, narrow ? 2.05 : 1.95, narrow ? 9.6 : 8.2); lookShelf.set(0, 1.5, 0);
    readPos.set(narrow ? 0 : -1.55, narrow ? 2.05 : 1.55, 0.4);
    const asp = view && view.h ? view.w / view.h : 1.6;
    camRead.set(narrow ? 0 : -0.3, narrow ? 2.2 : 1.75, narrow ? 6.3 * Math.max(1, 0.66 / asp) : 5.4); lookRead.copy(readPos); if (!narrow) lookRead.x += 0.55;
  }

  // markers
  SERVICES.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'lib-mark'; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', `${s.title}`); b.addEventListener('click', () => goTo(i)); ui.markers.appendChild(b); });

  function setSelection(i) {
    sel = mod(i, N); const s = SERVICES[sel];
    ui.title.textContent = s.title; ui.note.textContent = s.note; ui.roman.textContent = s.roman; ui.count.textContent = `${pad(sel + 1)} / ${pad(N)}`;
    [...ui.markers.children].forEach((m, k) => { m.setAttribute('aria-current', k === sel ? 'true' : 'false'); m.setAttribute('aria-selected', k === sel ? 'true' : 'false'); });
    root.style.setProperty('--lib-bg1', s.bg1); root.style.setProperty('--lib-bg2', s.bg2);
  }
  function goTo(i) { if (mode !== 'shelf') return; const cur = mod(Math.round(target), N); let dlt = i - cur; if (dlt > N / 2) dlt -= N; if (dlt < -N / 2) dlt += N; target = Math.round(target) + dlt; setSelection(i); kick(); }
  function step(dir) { if (mode !== 'shelf') return; target = Math.round(target) + dir; setSelection(mod(Math.round(target), N)); kick(); }

  function labels() { return ['Closed', 'Overview & included', 'Process & documents', 'Start today']; }
  function updatePageUI() {
    const L = labels(); ui.plabel.textContent = open ? L[spread] || L[0] : 'Closed'; ui.pcount.textContent = open ? `${pad(spread + 1)} / ${pad(SPREADS)}` : 'Click the book to open';
    ui.pprev.disabled = !open || spread === 0; ui.pnext.disabled = !open || spread === SPREADS - 1; ui.toggle.textContent = open ? 'Close book' : 'Open book';
    readPage();
  }
  const PAGES = { 'Golden Visa': '/golden-visa/', 'Business Setup': '/business-setup/', 'Family Visas': '/uae-family-visa-sponsorship/', 'PRO & Amer': '/services/', 'Tax & VAT': '/mandatory-corporate-tax-registration-in-the-uae/', 'Bank Accounts': '/services/corporate-bank-account-opening-uae/', 'Attestation & Legal': '/services/embassy-and-mofa-attestation-uae/', 'Global Visas': '/services/' };
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function readPage() {
    const s = active ? active.s : SERVICES[sel]; if (!s) return;
    const k = open ? spread : 0; ui.detail.setAttribute('data-page', k);
    if (k === 2) {
      ui.deck.textContent = 'How it works, and what to keep ready.';
      ui.incl.innerHTML = '<li class="lib-h">The process</li>' + s.steps.map((x, i) => `<li class="lib-step"><b>${i + 1}</b>${esc(x)}</li>`).join('') +
        '<li class="lib-h">Documents you need</li>' + s.docs.map((x) => `<li class="lib-doc">${esc(x)}</li>`).join('') +
        '<li class="lib-note2">Missing something? We guide you in the free consultation.</li>';
    } else if (k === 3) {
      ui.deck.textContent = 'Talk to an advisor — it’s free, and you get a clear next step.';
      ui.incl.innerHTML = '<li class="lib-c"><b>WhatsApp</b><a href="https://wa.me/971566556645" target="_blank" rel="noopener">+971 56 655 6645</a></li><li class="lib-c"><b>Visit</b><span>Crystal Tower, Business Bay, Dubai</span></li>' +
        `<li class="lib-c"><b>Read more</b><a href="${PAGES[s.title] || '/services/'}">Full ${esc(s.title)} guide →</a></li>`;
    } else {
      ui.deck.textContent = s.deck;
      ui.incl.innerHTML = '<li class="lib-h">What’s included</li>' + s.includes.map((x) => `<li>${esc(x)}</li>`).join('');
    }
  }
  function fillDetail(s) {
    ui.eyebrow.textContent = `Volume ${s.roman} · ${s.kicker}`; ui.dtitle.textContent = s.title; ui.deck.textContent = s.deck;
    ui.incl.innerHTML = ''; s.includes.forEach((x) => { const li = document.createElement('li'); li.textContent = x; ui.incl.appendChild(li); });
    ui.wa.href = '/portal/apply?service=' + encodeURIComponent(s.title);
    readPage();
  }
  function openDetail() {
    if (mode !== 'shelf') return; mode = 'opening'; t = 0; open = false; spread = 0; active = books[sel]; paintPages(active);
    fillDetail(active.s); updatePageUI(); root.classList.add('is-detail'); ui.detail.setAttribute('aria-hidden', 'false');
    active.root.updateWorldMatrix(true, true); active.root.matrixWorld.decompose(fromPos, fromQuat, fromScale);
    scene.add(active.root); active.root.position.copy(fromPos); active.root.quaternion.copy(fromQuat); active.root.scale.copy(fromScale); active.shadow.visible = false;
    camFrom.copy(camera.position); lookFrom.copy(lookNow); stageFrom.copy(shelfStage.position); kick();
  }
  function closeDetail() {
    if (mode !== 'detail') return; mode = 'closing'; t = 0; open = false; spread = 0; updatePageUI();
    root.classList.remove('is-detail'); ui.detail.setAttribute('aria-hidden', 'true');
    fromPos.copy(active.root.position); fromQuat.copy(active.root.quaternion); fromScale.copy(active.root.scale); camFrom.copy(camera.position); lookFrom.copy(lookNow); stageFrom.copy(shelfStage.position); kick();
  }
  function setOpen(v) { if (mode !== 'detail') return; open = v; if (!v) spread = 0; else if (spread === 0) spread = 1; updatePageUI(); kick(); }
  function turn(dir) { if (mode !== 'detail' || !open) return; spread = clamp(spread + dir, 1, SPREADS - 1); updatePageUI(); kick(); }

  host.querySelector('.lib-prev').addEventListener('click', () => step(-1));
  host.querySelector('.lib-next').addEventListener('click', () => step(1));
  host.querySelector('.lib-open').addEventListener('click', openDetail);
  host.querySelector('.lib-close').addEventListener('click', closeDetail);
  ui.toggle.addEventListener('click', () => setOpen(!open));
  ui.pprev.addEventListener('click', () => { if (spread <= 1) setOpen(false); else turn(-1); });
  ui.pnext.addEventListener('click', () => turn(1));

  // pointer: drag to browse (shelf) / drag to turn (detail)
  let drag = null;
  function setNDC(e) { const r = canvas.getBoundingClientRect(); ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1; ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1; parallax.x = ndc.x; parallax.y = ndc.y; }
  function pick() { raycaster.setFromCamera(ndc, camera); const h = raycaster.intersectObjects(mode === 'detail' && active ? [active.hit] : hits, false); return h.length ? h[0].object.userData.index : -1; }
  canvas.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; setNDC(e); drag = { x: e.clientX, y: e.clientY, start: target, moved: 0, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    setNDC(e);
    if (drag) { const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx)); if (mode === 'shelf' && Math.abs(dx) > 4) { target = drag.start - dx / (isNarrow() ? 140 : 190); setSelection(mod(Math.round(target), N)); } }
    else if (mode === 'shelf') { const h = pick(); if (h !== hover) { hover = h; canvas.style.cursor = h >= 0 ? 'pointer' : 'grab'; } }
    kick();
  });
  function endDrag(e) {
    if (!drag) return; const d = drag; drag = null; const dx = e.clientX - d.x;
    if (mode === 'shelf') { if (d.moved < 6) { const h = pick(); if (h >= 0) { if (h === sel) openDetail(); else goTo(h); } } else { target = Math.round(target); setSelection(mod(Math.round(target), N)); } }
    else if (mode === 'detail') { if (d.moved < 6) { if (!open && pick() >= 0) setOpen(true); } else if (open) { if (dx < -40) { if (spread < SPREADS - 1) turn(1); } else if (dx > 40) { if (spread <= 1) setOpen(false); else turn(-1); } } else if (dx < -40) setOpen(true); }
    kick();
  }
  canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', () => { hover = -1; parallax.x = parallax.y = 0; kick(); });
  // horizontal wheel / trackpad swipe only (vertical wheel scrolls the page)
  canvas.addEventListener('wheel', (e) => { if (mode !== 'shelf' || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); target += clamp(e.deltaX * 0.004, -0.6, 0.6); clearTimeout(canvas._wt); canvas._wt = setTimeout(() => { target = Math.round(target); setSelection(mod(Math.round(target), N)); kick(); }, 140); setSelection(mod(Math.round(target), N)); kick(); }, { passive: false });
  root.tabIndex = 0;
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mode === 'detail') { e.preventDefault(); closeDetail(); return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); const dir = e.key === 'ArrowRight' ? 1 : -1; if (mode === 'shelf') step(dir); else if (mode === 'detail') { if (!open && dir > 0) setOpen(true); else if (dir < 0 && spread <= 1) setOpen(false); else turn(dir); } }
    if (e.key === 'Enter' && mode === 'shelf') { e.preventDefault(); openDetail(); }
  });

  // ---------- frame loop ----------
  let raf = 0, last = performance.now(), visible = true, disposed = false, readyFonts = false;
  function kick() { if (!raf && visible && !disposed) raf = requestAnimationFrame(frame); }
  const userAct = () => { lastUser = performance.now(); autoMove = false; autoClock = 0; };
  ['pointerdown', 'wheel', 'touchstart'].forEach((ev) => host.addEventListener(ev, userAct, { passive: true })); host.addEventListener('keydown', userAct);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) { last = performance.now(); kick(); } }, { threshold: 0.01 }); io.observe(host);
  const onVis = () => { if (!document.hidden) { last = performance.now(); kick(); } }; document.addEventListener('visibilitychange', onVis);

  function placeOnShelf(b, i, dt, instant) {
    let off = i - pos; off -= Math.round(off / N) * N; const dist = Math.abs(off); const focus = 1 - clamp(dist, 0, 1);
    const wrapped = b.lastOffset !== null && Math.abs(off - b.lastOffset) > N * 0.5; b.lastOffset = off;
    const sh = (i === sel && mode === 'shelf') ? showAmt : 0;
    const tx = off * spacing, ty = shelfTop + b.s.h / 2 + focus * 0.14 + sh * 0.07, tz = 0.12 + focus * 0.26 - Math.min(dist, 2.8) * 0.08 + sh * 0.3;
    const k = instant ? 1000 : 12;
    if (wrapped || instant) { b.root.position.x = tx; if (wrapped) b.opacity = 0; }
    b.root.position.x = damp(b.root.position.x, tx, k, dt); b.root.position.y = damp(b.root.position.y, ty, k, dt); b.root.position.z = damp(b.root.position.z, tz, k, dt);
    b.root.rotation.y = damp(b.root.rotation.y, -off * 0.11, k, dt); b.root.rotation.z = damp(b.root.rotation.z, -off * 0.02, k, dt);
    b.root.scale.setScalar(damp(b.root.scale.x, 1 + focus * 0.1, k, dt));
    const op = 1 - smooth(clamp((dist - 2.6) / 0.7, 0, 1)); b.opacity = instant ? op : damp(b.opacity, op, 16, dt);
    b.fade.forEach((m) => { m.opacity = b.opacity; }); b.shadow.material.opacity = b.opacity * 0.35; b.hit.visible = b.opacity > 0.15;
    const hov = hover === i && mode === 'shelf';
    b.front.rotation.y = damp(b.front.rotation.y, hov ? -0.12 : -0.62 * sh, hov ? 12 : 3.2, dt);
    b.motion.position.y = damp(b.motion.position.y, (hov ? 0.05 : 0) + Math.sin(performance.now() / 1000 * 0.8 + i) * 0.012 * focus, 9, dt);
    b.motion.rotation.x = damp(b.motion.rotation.x, hov ? ndc.y * 0.05 : -0.06 * sh, 10, dt); b.motion.rotation.y = damp(b.motion.rotation.y, hov ? -ndc.x * 0.05 : 0.22 * sh, 4, dt);
    b.leaves.forEach((lf) => { lf.pivot.rotation.y = damp(lf.pivot.rotation.y, 0, 12, dt); lf.pivot.position.z = lf.restZ; if (Math.abs(lf.curve) > 0.0005) bendLeaf(lf, 0, dt); });
  }
  function readingPose(b, dt) {
    const amount = open ? 1 : 0;
    b.front.rotation.y = damp(b.front.rotation.y, amount ? -Math.PI + 0.06 : 0, 9, dt);
    b.leaves.forEach((lf, k) => {
      const turned = open && k < spread - 1 + 0; // spread 1 = cover open only, spread 2 = leaf0 turned, spread 3 = leaf0+1 turned
      const isTurned = open && k < spread - 1;
      const tgt = isTurned ? -Math.PI + 0.09 + k * 0.012 : (open ? -0.03 + k * 0.008 : 0);
      lf.pivot.rotation.y = damp(lf.pivot.rotation.y, tgt, 9, dt);
      lf.pivot.position.z = damp(lf.pivot.position.z, isTurned ? lf.turnedZ : lf.restZ, 9, dt);
      const prog = clamp(Math.abs(lf.pivot.rotation.y) / Math.PI, 0, 1);
      bendLeaf(lf, open ? 0.004 + Math.sin(Math.PI * prog) * 0.09 : 0, dt);
      void turned;
    });
    b.motion.rotation.x = damp(b.motion.rotation.x, parallax.y * 0.03, 6, dt); b.motion.rotation.y = damp(b.motion.rotation.y, parallax.x * 0.05, 6, dt);
  }
  function readScale() { return isNarrow() ? 0.88 : 1.12; }

  // the page scrolling past: the shelf holds still (no drawing) so the scroll stays smooth; it carries on right after
  let lastScroll = 0, skip = 0;
  addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
  function frame(now) {
    raf = 0; if (disposed) return;
    if (now - lastScroll < 220 && now - lastUser > 600 && mode === 'shelf' && !drag) { last = now; frame.lt = now; if (visible && !document.hidden) raf = requestAnimationFrame(frame); return; }
    // nothing moving on the shelf (only the slow dust): draw a third as often
    const still = mode === 'shelf' && !drag && hover < 0 && Math.abs(pos - target) < 0.001 && (showAmt < 0.002 || showAmt > 0.998) && now - lastUser > 1500;
    if (still && (skip = (skip + 1) % 3)) { if (visible && !document.hidden) raf = requestAnimationFrame(frame); return; }
    const dt = Math.min((now - last) / 1000, 0.05); last = now; const time = now / 1000;
    const rdt = Math.min(1.2, (now - (frame.lt || now)) / 1000); frame.lt = now;
    const idle = autoOn && !drag && mode === 'shelf' && hover < 0 && now - lastUser > 7000;
    if (idle) {
      autoClock += rdt; const C = 6.5;                      // 2.4s glide, 3.4s show, 0.7s put back
      if (autoClock > C) { autoClock -= C; target = Math.round(target) + 1; autoMove = true; }
      const ph = autoClock, want = ph > 2.4 && ph < 5.8 ? 1 : 0;
      showAmt = damp(showAmt, want, want ? 2.2 : 4, Math.min(rdt, .25));
    } else { showAmt = damp(showAmt, 0, 6, dt); }
    if (!drag && mode === 'shelf') { pos = damp(pos, target, autoMove ? 1.9 : 9, autoMove ? Math.min(rdt, .3) : dt); if (Math.abs(pos - target) < 0.0005) { pos = target; autoMove = false; } }
    else if (drag && mode === 'shelf') pos = damp(pos, target, 20, dt);
    const nearest = mod(Math.round(pos), N); if (mode === 'shelf' && nearest !== sel) setSelection(nearest);
    books.forEach((b, i) => { if (b.root.parent === shelfStage) placeOnShelf(b, i, dt, false); });

    if (mode === 'opening' || mode === 'closing') {
      t = Math.min(1, t + dt / 0.95); const e = smoother(t);
      if (mode === 'opening') {
        shelfStage.position.lerpVectors(stageFrom, stageAway, smoother(clamp(t / 0.7, 0, 1)));
        active.root.position.lerpVectors(fromPos, readPos, e); active.root.quaternion.slerpQuaternions(fromQuat, readQuat, e);
        active.root.scale.setScalar(lerp(fromScale.x, readScale(), e));
        camera.position.lerpVectors(camFrom, camRead, e); lookNow.lerpVectors(lookFrom, lookRead, e);
        if (t >= 1) { mode = 'detail'; setOpen(true); }
      } else {
        const back = new THREE.Vector3(0, shelfTop + active.s.h / 2 + 0.14, 0.38);
        shelfStage.position.lerpVectors(stageFrom, new THREE.Vector3(), smoother(clamp((t - 0.2) / 0.8, 0, 1)));
        active.root.position.lerpVectors(fromPos, back, e); active.root.quaternion.slerpQuaternions(fromQuat, new THREE.Quaternion(), e);
        active.root.scale.setScalar(lerp(fromScale.x, 1.1, e));
        camera.position.lerpVectors(camFrom, camShelf, e); lookNow.lerpVectors(lookFrom, lookShelf, e);
        if (t >= 1) { shelfStage.attach(active.root); active.shadow.visible = true; active.lastOffset = null; mode = 'shelf'; active = null; target = Math.round(target); pos = target; }
      }
      if (active) readingPose(active, dt);
    } else if (mode === 'detail') {
      readingPose(active, dt);
      camera.position.x = damp(camera.position.x, camRead.x + parallax.x * 0.15, 4, dt); camera.position.y = damp(camera.position.y, camRead.y + parallax.y * 0.08, 4, dt); camera.position.z = damp(camera.position.z, camRead.z, 4, dt);
      lookNow.lerp(lookRead, 1 - Math.exp(-dt * 6));
    } else {
      shelfStage.position.lerp(new THREE.Vector3(), 1 - Math.exp(-dt * 8));
      camera.position.x = damp(camera.position.x, camShelf.x + parallax.x * 0.25, 4, dt); camera.position.y = damp(camera.position.y, camShelf.y + parallax.y * 0.1, 4, dt); camera.position.z = damp(camera.position.z, camShelf.z, 4, dt);
      lookNow.lerp(lookShelf, 1 - Math.exp(-dt * 6));
    }
    camera.lookAt(lookNow);
    dust.rotation.y = time * 0.015; dust.position.y = Math.sin(time * 0.2) * 0.03;
    { const nar = isNarrow() && mode !== 'shelf'; const goal = nar ? view.h * 0.27 : (isNarrow() ? view.h * 0.1 : 0); /* phones: shelf sits a little higher, under the heading */ vOff += (goal - vOff) * 0.18; if (Math.abs(goal - vOff) < 0.5) vOff = goal; const z = 1; camera.zoom += (z - camera.zoom) * 0.18; camera.setViewOffset(view.w, view.h, 0, vOff, view.w, view.h); if (Math.abs(goal - vOff) > 0.5 || Math.abs(z - camera.zoom) > 0.002) kick(); }
    renderer.render(scene, camera);
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  }

  let vOff = 0;
  function resize() {
    const w = host.clientWidth || 1, h = host.clientHeight || 1; view = { w, h };
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 820 ? 1 : 1.25)); // sharp enough, far less work per frame renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix(); layoutTargets();
    if (mode === 'shelf') { camera.position.copy(camShelf); lookNow.copy(lookShelf); }
    kick();
  }
  const ro = new ResizeObserver(resize); ro.observe(host);

  async function loadCovers() {
    const M = window.__BLIMG || {};
    await Promise.all(SERVICES.map((sv) => new Promise((res) => { const u = M['cover-' + sv.id]; if (!u) return res(); const im = new Image(); im.onload = () => { sv.img = im; res(); }; im.onerror = () => res(); im.src = u; })));
  }
  async function start() {
    await loadCovers();
    try { await Promise.race([Promise.all([document.fonts.ready, document.fonts.load("700 24px 'Space Grotesk'"), document.fonts.load("500 24px 'Space Grotesk'"), document.fonts.load("700 24px 'Actay Wide'")]), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* system fonts */ }
    readyFonts = true;
    if (disposed) return;
    books = SERVICES.map((s, i) => { const b = buildBook(s, i); shelfStage.add(b.root); return b; });
    hits = books.map((b) => b.hit);
    layoutTargets(); resize(); setSelection(0); updatePageUI();
    books.forEach((b, i) => placeOnShelf(b, i, 0.016, true));
    renderer.render(scene, camera); root.classList.add('is-ready'); kick();
  }
  start();

  function showFallback() {
    host.querySelector('.lib-canvas')?.remove(); host.querySelector('.lib-loading')?.remove();
    const grid = document.createElement('div'); grid.className = 'lib-fallback';
    grid.innerHTML = SERVICES.map((s) => `<article style="--c:${s.color};--f:${s.foil}"><span>Vol. ${s.roman}</span><strong>${s.title}</strong><em>${s.note}</em></article>`).join('');
    host.querySelector('.lib').appendChild(grid);
  }

  return function dispose() {
    disposed = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', onVis);
    geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); texs.forEach((x) => x.dispose()); envRT.dispose(); renderer.dispose();
  };
}

function mountShelfMobile(host) {
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  host.classList.add('lib-m-host');
  host.innerHTML = '<div class="lib-m">' + SERVICES.map((s, i) => `
    <article class="lib-m-book" style="--c:${s.color};--f:${s.foil}">
      <button type="button" class="lib-m-spine" aria-expanded="false">
        <span class="lib-m-roman">${s.roman}</span>
        <span class="lib-m-t"><small>${esc(s.kicker)}</small><b>${esc(s.title)}</b><em>${esc(s.note)}</em></span>
        <i aria-hidden="true">▾</i>
      </button>
      <div class="lib-m-body">
        <p>${esc(s.deck)}</p>
        <h4>What is included</h4><ul>${s.includes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <h4>How it works</h4><ol>${s.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
        ${s.docs ? `<h4>Documents you need</h4><ul>${s.docs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        <div class="lib-m-cta"><a class="lib-m-apply" href="/portal/apply?service=${encodeURIComponent(s.title)}">Apply now →</a><a class="lib-m-wa" target="_blank" rel="noopener" href="https://wa.me/971566556645?text=${encodeURIComponent('Hi Brightlink, I have a question about ' + s.title + '.')}">WhatsApp</a></div>
      </div>
    </article>`).join('') + '</div>';
  host.addEventListener('click', (e) => {
    const b = e.target.closest('.lib-m-spine'); if (!b) return;
    const book = b.parentElement, open = !book.classList.contains('open');
    host.querySelectorAll('.lib-m-book.open').forEach((x) => { if (x !== book) { x.classList.remove('open'); x.querySelector('.lib-m-spine').setAttribute('aria-expanded', 'false'); } });
    book.classList.toggle('open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) setTimeout(() => book.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);
  });
  return () => {};
}

window.__mount3d = window.__mount3d || {};
window.__mount3d.shelf = mountShelf;
if (window.__scan3d) window.__scan3d();
