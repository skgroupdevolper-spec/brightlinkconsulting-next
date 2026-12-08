/* Brightlink — official documents book.
   A framed folio whose leaves turn one at a time as you scroll (or with the
   arrows / keyboard / swipe). Real scans can be placed in SCANS below, or
   imported in the browser with "Add your scans". */
(function () {
  // ▼ Put the paths of your real scanned documents here (jpg / png / webp).
  const SCANS = { det: '/blc/docs/unified-license.webp', vat: '/blc/docs/vat-registration.webp', chamber: '/blc/docs/chamber-membership.webp' };

  const DOCS = {
    det: { k: 'UNIFIED LICENSE', t: 'Dubai DET Licence', s: 'Department of Economy and Tourism — Dubai', rows: [['Licence no.', '1053387'], ['Company', 'Brightlink Management Consultancy L.L.C'], ['Valid until', '09 Apr 2027']] },
    vat: { k: 'TAX REGISTRATION', t: 'VAT Registration', s: 'Federal Tax Authority — United Arab Emirates', rows: [['TRN', '104189336100003'], ['Issued', '27 Jan 2026'], ['Status', 'Registered']] },
    chamber: { k: 'MEMBERSHIP', t: 'Dubai Chamber', s: 'Dubai Chamber of Commerce & Industry', rows: [['Membership no.', '456074'], ['Valid until', '09 Apr 2027'], ['Category', 'Member']] }
  };
  const ORDER = ['det', 'vat', 'chamber'];
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function head(n, label) { return `<div class="dbk-ph"><span>BRIGHTLINK · ${label}</span><span>${String(n).padStart(2, '0')}</span></div>`; }
  function foot(txt) { return `<div class="dbk-pf"><span>${txt}</span><span>BUSINESS BAY · DUBAI</span></div>`; }
  function summary(id, n) {
    const d = DOCS[id];
    return `<div class="dbk-page">${head(n, 'OFFICIAL DOCUMENTS')}
      <div class="dbk-cert"><span class="dbk-seal">✓<br>VERIFIED</span><span class="dbk-ck">${d.k}</span><span class="dbk-ct">${d.t}</span><span class="dbk-cs">${d.s}</span>
      <dl class="dbk-dl">${d.rows.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div>
      ${foot('DOCUMENT SUMMARY')}</div>`;
  }
  function scan(id, n, src) {
    const d = DOCS[id];
    const body = src
      ? `<div class="dbk-scan" style="background-image:url('${src}')" role="img" aria-label="Scanned ${esc(d.t)}"></div>`
      : `<div class="dbk-slot"><span><b style="display:block;color:#C4121F;font-size:1.15em;margin-bottom:6px">${d.t}</b>Your scanned certificate appears here.<br>Use “Add your scans” or set SCANS.${id} in the code.</span></div>`;
    return `<div class="dbk-page">${head(n, d.k)}${body}${foot(src ? 'SCANNED COPY' : 'SCAN SLOT')}</div>`;
  }
  function cover() {
    return `<div class="dbk-page cover"><div style="position:relative;display:grid;gap:4%;justify-items:center">
      <span style="display:grid;place-items:center;width:max(44px,17cqw);aspect-ratio:1;border-radius:22%;background:#fff;box-shadow:0 0 0 2px rgba(244,210,154,.85),0 10px 26px -10px rgba(0,0,0,.55)"><img src="/wp-content/uploads/2026/09/cropped-brightlink-consulting-web-icon-192x192.png" alt="" width="64" height="64" style="width:72%;height:72%;object-fit:contain;display:block;border-radius:0;max-width:none;max-height:none"></span>
      <span style="font-size:max(7px,2.4cqw);font-weight:800;letter-spacing:.24em;line-height:1.7;color:#f4d29a">BRIGHTLINK<br>MANAGEMENT CONSULTANCY</span>
      <span style="font-family:'Instrument Serif',serif;font-size:max(18.2px,10.8cqw);line-height:.95;color:#fff">Licences &amp;<br>Registrations</span>
      <span style="font-size:max(7px,2.25cqw);letter-spacing:.2em;color:#fff;opacity:.85">SCROLL TO OPEN ↓</span></div></div>`;
  }
  function office(n) {
    return `<div class="dbk-page">${head(n, 'VISIT US')}
      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:4%">
      <span class="dbk-ck">OUR OFFICE</span><span class="dbk-ct">Crystal Tower, Business Bay</span>
      <span class="dbk-cs" style="line-height:1.6">Office M08-27, M1 Floor, Millennium Central, Al Asayel Street, Business Bay, Dubai</span>
      <dl class="dbk-dl" style="margin-top:6%"><dt>Hours</dt><dd>Mon–Sat · 9–6</dd><dt>WhatsApp</dt><dd>+971 56 655 6645</dd><dt>Email</dt><dd>visa@brightlinkconsulting.ae</dd></dl></div>
      ${foot('CONTACT')}</div>`;
  }
  function verify(n) {
    return `<div class="dbk-page">${head(n, 'TRANSPARENCY')}
      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:5%">
      <span class="dbk-ck">BEFORE YOU PAY</span><span class="dbk-ct">Verify us, any time.</span>
      <span class="dbk-cs" style="line-height:1.6">Ask your advisor for a copy of any document in this folio. Brightlink is an independent private consultancy — not a government authority. Final visa and licence decisions rest with UAE authorities.</span>
      <a href="https://wa.me/971566556645" target="_blank" rel="noopener" style="align-self:flex-start;margin-top:4%;padding:.8em 1.3em;border-radius:999px;background:#EB2433;color:#fff;font-weight:800;font-size:max(6.3px,2.7cqw);text-decoration:none">Request copies on WhatsApp</a></div>
      ${foot('VERIFICATION')}</div>`;
  }
  function backCover() {
    return `<div class="dbk-page dark"><div style="display:grid;gap:6%;justify-items:center">
      <span style="font-family:'Instrument Serif',serif;font-size:max(15.4px,7.8cqw);color:#fff">Your trusted link to success.</span>
      <span style="font-size:max(7px,2.25cqw);letter-spacing:.24em">DET 1053387 · TRN 104189336100003 · CHAMBER 456074</span></div></div>`;
  }

  function mountDocs(host) {
    const scans = Object.assign({}, SCANS);
    const pagesHTML = () => [cover(), summary('det', 1), scan('det', 2, scans.det), summary('vat', 3), scan('vat', 4, scans.vat), summary('chamber', 5), scan('chamber', 6, scans.chamber), office(7), verify(8), backCover()];
    const LABELS = ['Cover', 'Dubai DET Licence', 'VAT Registration', 'Dubai Chamber', 'Office & verification', 'Back cover'];
    const L = 5;
    host.innerHTML = `<div class="dbk" style="--dbk-steps:${L}">
      <div class="dbk-sticky">
        <div class="dbk-top"><div><div class="dbk-kick">— OFFICIAL DOCUMENTS · FRAMED FOLIO</div><h2>Our licences, <em>page by page.</em></h2></div>
          <div class="dbk-tools"><button class="dbk-tool dbk-zoom" type="button">⤢ Zoom page</button><label class="dbk-tool red" style="cursor:pointer">＋ Add your scans<input class="dbk-file" type="file" accept="image/*" multiple style="position:absolute;width:1px;height:1px;opacity:0"></label></div></div>
        <div class="dbk-stage"><div class="dbk-frame"><div class="dbk-desk"><div class="dbk-book"><div class="dbk-shadow"></div><div class="dbk-gutter"></div></div></div></div></div>
        <div class="dbk-nav"><button class="dbk-btn dbk-prev" type="button" aria-label="Previous page">‹</button><div class="dbk-count" aria-live="polite"><span class="dbk-lab">Cover</span><small class="dbk-num">Scroll to turn</small></div><button class="dbk-btn dbk-next" type="button" aria-label="Next page">›</button></div>
        <div class="dbk-prog"><i></i></div>
      </div></div>
      <div class="dbk-lb" role="dialog" aria-label="Zoomed page"><div class="dbk-lb-inner"></div></div>`;
    const $ = (s) => host.querySelector(s);
    const wrap = $('.dbk'), book = $('.dbk-book'), frame = $('.dbk-frame'), lab = $('.dbk-lab'), num = $('.dbk-num'), bar = $('.dbk-prog i'), lb = $('.dbk-lb'), lbIn = $('.dbk-lb-inner');
    let leaves = [];
    function build() {
      leaves.forEach((l) => l.el.remove()); leaves = [];
      const P = pagesHTML();
      for (let i = 0; i < L; i++) {
        const el = document.createElement('div'); el.className = 'dbk-leaf';
        el.innerHTML = `<div class="dbk-face front">${P[2 * i]}<div class="dbk-shade"></div></div><div class="dbk-face back">${P[2 * i + 1]}<div class="dbk-shade"></div></div>`;
        book.appendChild(el); leaves.push({ el, front: el.children[0], back: el.children[1] });
      }
      render(cur);
    }
    let cur = 0, target = 0, raf = 0, disposed = false;
    const ease = (t) => t * t * (3 - 2 * t);
    function stepped(x) { const i = Math.floor(x); const f = x - i; return i + ease(Math.min(1, Math.max(0, (f - 0.18) / 0.64))); }
    function render(p) {
      leaves.forEach((l, i) => {
        const t = Math.min(1, Math.max(0, p - i)); const ang = -180 * t;
        const lift = Math.sin(Math.PI * t);
        l.el.style.transform = `rotateY(${ang}deg) translateZ(${lift * 26}px) rotateZ(${lift * -0.8}deg)`;
        l.el.style.zIndex = t > 0 && t < 1 ? 300 : t >= 1 ? 100 + i : 100 + (L - i);
        l.front.style.setProperty('--sh', (lift * 0.9).toFixed(3)); l.back.style.setProperty('--sh', (lift * 0.9).toFixed(3));
      });
      const shift = p < 1 ? -25 * (1 - ease(Math.min(1, p))) : p > L - 1 ? 25 * ease(Math.min(1, p - (L - 1))) : 0;
      book.style.setProperty('--dbk-shift', shift + '%');
      book.style.setProperty('--dbk-open', (p <= 0.02 || p >= L - 0.02) ? 0 : 1);
      const k = Math.round(p); lab.textContent = LABELS[Math.min(LABELS.length - 1, k)];
      num.textContent = k === 0 ? 'Scroll to turn' : k >= L ? 'End · scroll on' : `Spread ${k} of ${L - 1}`;
      bar.style.width = (p / L * 100).toFixed(2) + '%';
      $('.dbk-prev').disabled = target <= 0.01; $('.dbk-next').disabled = target >= L - 0.01;
    }
    function fromScroll() {
      const r = wrap.getBoundingClientRect(); const span = wrap.offsetHeight - window.innerHeight;
      const x = Math.min(1, Math.max(0, -r.top / Math.max(1, span))) * L;
      target = stepped(x); tick();
    }
    function tick() { if (!raf && !disposed) raf = requestAnimationFrame(loop); }
    function loop() { raf = 0; cur += (target - cur) * 0.14; if (Math.abs(target - cur) < 0.001) cur = target; render(cur); if (cur !== target) tick(); }
    function scrollToStep(k) {
      k = Math.max(0, Math.min(L, k)); const span = wrap.offsetHeight - window.innerHeight;
      const top = window.scrollY + wrap.getBoundingClientRect().top + (k / L) * span + (k > 0 && k < L ? 2 : 0);
      window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    $('.dbk-prev').addEventListener('click', () => scrollToStep(Math.round(target) - 1));
    $('.dbk-next').addEventListener('click', () => scrollToStep(Math.round(target) + 1));
    window.addEventListener('scroll', fromScroll, { passive: true }); window.addEventListener('resize', fromScroll);
    const onKey = (e) => { const r = wrap.getBoundingClientRect(); if (r.top > 10 || r.bottom < window.innerHeight - 10) return; if (e.target.closest && e.target.closest('input,textarea,select')) return; if (e.key === 'ArrowRight') { e.preventDefault(); scrollToStep(Math.round(target) + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); scrollToStep(Math.round(target) - 1); } };
    window.addEventListener('keydown', onKey);
    // swipe on the book
    let sx = null; frame.addEventListener('pointerdown', (e) => { sx = e.clientX; });
    frame.addEventListener('pointerup', (e) => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 50) scrollToStep(Math.round(target) + (d < 0 ? 1 : -1)); });
    // tilt
    frame.addEventListener('pointermove', (e) => { const r = frame.getBoundingClientRect(); const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5; frame.style.setProperty('--dbk-ry', (nx * 6).toFixed(2) + 'deg'); frame.style.setProperty('--dbk-rx', (-ny * 5).toFixed(2) + 'deg'); });
    frame.addEventListener('pointerleave', () => { frame.style.setProperty('--dbk-ry', '0deg'); frame.style.setProperty('--dbk-rx', '0deg'); });
    // zoom: opens above everything; certificate scans show the real image, large
    document.body.appendChild(lb);
    let zoom = 1;
    const SCAN_AT = { 2: 'det', 4: 'vat', 6: 'chamber' };
    $('.dbk-zoom').addEventListener('click', () => {
      const k = Math.round(target); const P = pagesHTML(); const idx = k <= 0 ? 0 : k >= L ? 2 * L - 1 : 2 * k;
      const left = k > 0 && k < L ? 2 * k - 1 : -1;
      const pick = SCAN_AT[idx] ? idx : SCAN_AT[left] ? left : -1;
      lb.classList.toggle('is-scan', pick > 0);
      lbIn.innerHTML = pick > 0
        ? `<img src="${scans[SCAN_AT[pick]]}" alt="${esc(DOCS[SCAN_AT[pick]].t)}"><span class="dbk-lb-ok">✓ Verified · ${esc(DOCS[SCAN_AT[pick]].t)}</span>`
        : P[idx];
      zoom = 1; lbIn.style.transform = ''; lb.classList.add('on'); document.documentElement.classList.add('dbk-lb-open');
    });
    book.addEventListener('click', (e) => { if (e.target.closest('.dbk-scan')) $('.dbk-zoom').click(); });
    const closeLb = () => { lb.classList.remove('on'); document.documentElement.classList.remove('dbk-lb-open'); };
    lb.insertAdjacentHTML('beforeend', '<button class="dbk-lb-x" type="button" aria-label="Close">✕</button>');
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('.dbk-lb-x')) closeLb(); else if (!lb.classList.contains('is-scan')) { zoom = zoom === 1 ? 1.5 : 1; lbIn.style.transform = `scale(${zoom})`; } });
    const onEsc = (e) => { if (e.key === 'Escape') closeLb(); }; window.addEventListener('keydown', onEsc);
    // import scans
    $('.dbk-file').addEventListener('change', (e) => {
      const files = [...e.target.files].filter((f) => f.type.startsWith('image/')).slice(0, 3);
      files.forEach((f, i) => { scans[ORDER[i]] = URL.createObjectURL(f); });
      if (files.length) { build(); scrollToStep(1); }
    });
    build(); fromScroll();
    window.__docsGo = (id) => { const k = { det: 1, vat: 2, chamber: 3 }[id] || 1; scrollToStep(k); };
    return function dispose() {
      disposed = true; lb.remove(); cancelAnimationFrame(raf); window.removeEventListener('scroll', fromScroll); window.removeEventListener('resize', fromScroll); window.removeEventListener('keydown', onKey); window.removeEventListener('keydown', onEsc);
      if (window.__docsGo) delete window.__docsGo;
    };
  }

  window.__mount3d = window.__mount3d || {};
  window.__mount3d.docs = mountDocs;
  if (window.__scan3d) window.__scan3d();
})();
