/* Brightlink — extra motion sections (stacking cards, pinned horizontal steps, fanned case deck, wax-seal CTA). */
(function () {
  const WA = 'https://wa.me/971566556645';
  const IMG = (k) => (window.__BLIMG || {})[k] || '';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ICON = {
    crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5L3 8Z"/>',
    building: '<path d="M4 21V5l8-3v19M12 21V9l8 3v9M2 21h20M7 8h2M7 12h2M7 16h2M15 14h2M15 18h2"/>',
    family: '<circle cx="8" cy="6" r="3"/><circle cx="17" cy="8" r="2.4"/><path d="M2 21v-2a6 6 0 0 1 12 0v2M14 21v-1.5a4 4 0 0 1 8 0V21"/>',
    stamp: '<path d="M9 3h6v6l3 4H6l3-4V3ZM5 17h14v4H5z"/>',
    receipt: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2V2Z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  const svg = (k, s = 22, w = 1.8) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

  /* ---------------- 1. Stacking service cards ---------------- */
  const STACK = [
    { img: 'img-podium', kind: 'cut', k: 'crown', t: 'UAE Golden Visa', s: '10-year residency for investors, professionals, entrepreneurs and talents.', b: ['Eligibility check in minutes', 'Property, salary & business routes', 'Medical, Emirates ID & stamping handled'], c: ['#EB2433', '#8D0C16'], chip: ['10-year', 'Renewable', 'Family included'] },
    { img: 'img-handshake', kind: 'photo', k: 'building', t: 'Business Setup', s: 'Mainland, free zone or offshore — the right licence for your activity.', b: ['Jurisdiction & activity advice', 'Trade name, licence & MOA', 'Office, establishment card & visas'], c: ['#2b2124', '#141012'], chip: ['Mainland', 'Free zone', 'Offshore'] },
    { img: 'img-family', kind: 'photo', k: 'family', t: 'Family Visas', s: 'Sponsor your spouse, children and parents with a clear document list.', b: ['Spouse, child & parent sponsorship', 'Attestation & translation', 'Medical & Emirates ID booking'], c: ['#ff6b77', '#C4121F'], chip: ['Spouse', 'Children', 'Parents'] },
    { img: 'img-pro', kind: 'photo', k: 'stamp', t: 'PRO & Amer Services', s: 'Government paperwork done for you — renewals, cancellations, approvals.', b: ['Visa renewals & cancellations', 'Labour & immigration files', 'Licence renewals on time'], c: ['#C4121F', '#5c0910'], chip: ['Renewals', 'Amer', 'Tasheel'] },
    { k: 'receipt', t: 'Corporate Tax & VAT', s: 'Registration, filing and compliance with the Federal Tax Authority.', b: ['VAT & corporate tax registration', 'Return filing reminders', 'Bookkeeping hand-off'], c: ['#4a3f43', '#1d1719'], chip: ['VAT', 'Corporate tax', 'FTA'] }
  ];
  function mountStack(host) {
    host.innerHTML = `<div class="stk">${STACK.map((c, i) => `
      <article class="stk-card" style="--i:${i};--c1:${c.c[0]};--c2:${c.c[1]}">
        <div class="stk-in">
          <div class="stk-text"><span class="stk-n">0${i + 1} / 0${STACK.length}</span><h3>${c.t}</h3><p>${c.s}</p>
            <ul>${c.b.map((x) => `<li>${svg('check', 16, 2.6)}${x}</li>`).join('')}</ul>
            <a class="stk-cta" href="${WA}" target="_blank" rel="noopener">Ask about ${c.t} ${svg('arrow', 16, 2.4)}</a></div>
          <div class="stk-vis${c.img && c.kind === 'photo' && IMG(c.img) ? ' has-photo' : ''}">${c.img && c.kind === 'photo' && IMG(c.img) ? `<img class="stk-photo" src="${IMG(c.img)}" alt="" loading="lazy">` : '<div class="stk-orb"></div>'}
            ${c.img && c.kind === 'cut' && IMG(c.img) ? `<img class="stk-cut" src="${IMG(c.img)}" alt="" loading="lazy">` : c.kind === 'photo' && IMG(c.img) ? '' : `<div class="stk-doc"><span class="stk-ic">${svg(c.k, 40, 1.4)}</span><b>${c.t}</b><i></i><i></i><i class="s"></i></div>`}
            ${c.chip.map((x, j) => `<span class="stk-chip" style="--j:${j}">${x}</span>`).join('')}</div>
        </div></article>`).join('')}</div>`;
    const cards = [...host.querySelectorAll('.stk-card')];
    let raf = 0;
    function update() {
      raf = 0;
      cards.forEach((c, i) => {
        const nx = cards[i + 1]; let p = 0;
        if (nx) { const r = c.getBoundingClientRect(), rn = nx.getBoundingClientRect(); p = clamp((r.bottom - rn.top) / r.height, 0, 1); }
        const inner = c.firstElementChild;
        inner.style.transform = `scale(${(1 - p * 0.08).toFixed(4)}) rotateX(${(p * 8).toFixed(2)}deg)`;
        inner.style.filter = p > 0.01 ? `brightness(${(1 - p * 0.35).toFixed(3)})` : '';
      });
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on); update();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }

  /* ---------------- 2. Pinned horizontal steps ---------------- */
  const STEPS = [
    { t: 'Free business consultation', s: 'We understand your goals, activities, ownership and visa needs, then recommend the most suitable mainland or free zone setup.', d: 'Step 1' },
    { t: 'Business trade licence', s: 'We select the activity, legal structure, jurisdiction and licence, prepare the documents and coordinate your company registration.', d: 'Step 2' },
    { t: 'Visa application processing', s: 'Establishment and immigration procedures, investor or partner visas, employee visas and eligible dependent visas.', d: 'Step 3' },
    { t: 'Bank account assistance', s: 'We prepare your company profile and documents and guide you through corporate bank account opening, including KYC.', d: 'Step 4' }
  ];
  function mountHScroll(host) {
    host.innerHTML = `<div class="hs" style="--n:${STEPS.length}"><div class="hs-sticky">
      <div class="hs-head"><div><span class="hs-kick">— YOUR COMPANY IN ${STEPS.length} STEPS</span><h2>From idea to <em>licence</em>, step by step.</h2></div>
        <div class="hs-meter"><b class="hs-cur">01</b><span>/ 0${STEPS.length}</span></div></div>
      <div class="hs-rail">
        <svg class="hs-path" preserveAspectRatio="none" viewBox="0 0 1000 60" aria-hidden="true"><path d="M0 30 Q 125 0 250 30 T 500 30 T 750 30 T 1000 30" fill="none" stroke="rgba(235,36,51,.35)" stroke-width="2" stroke-dasharray="6 8" vector-effect="non-scaling-stroke"/><path class="hs-fill" d="M0 30 Q 125 0 250 30 T 500 30 T 750 30 T 1000 30" fill="none" stroke="#EB2433" stroke-width="3" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" vector-effect="non-scaling-stroke"/></svg>
        ${STEPS.map((_, i) => `<i class="hs-dot" style="left:${((i + .5) / STEPS.length * 100).toFixed(2)}%;top:${i % 2 ? 45 : 15}px"></i>`).join('')}
        <span class="hs-plane" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 24 24" fill="#EB2433"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z"/></svg></span>
      </div>
      <div class="hs-view"><div class="hs-track">
        ${STEPS.map((s, i) => `<article class="hs-card"><span class="hs-num">0${i + 1}</span><span class="hs-day">${s.d}</span><h3>${s.t}</h3><p>${s.s}</p><span class="hs-ok">${svg('check', 14, 3)} Handled by Brightlink</span></article>`).join('')}
        <article class="hs-card hs-end"><h3>Ready to start?</h3><p>Tell us your activity — we'll send a clear quote and timeline.</p><a href="${WA}" target="_blank" rel="noopener">Get my setup plan ${svg('arrow', 16, 2.4)}</a></article>
      </div></div>
      <div class="hs-bar"><i></i></div></div></div>`;
    const hs = host.querySelector('.hs'), track = host.querySelector('.hs-track'), bar = host.querySelector('.hs-bar i'), cur = host.querySelector('.hs-cur'), plane = host.querySelector('.hs-plane'), cards = [...host.querySelectorAll('.hs-card')], fill = host.querySelector('.hs-fill'), dots = [...host.querySelectorAll('.hs-dot')];
    // right-to-left (Arabic, Urdu, Persian): the cards start on the right and slide to the right, the plane flies from right to left
    const rtl = getComputedStyle(track).direction === 'rtl';
    if (rtl) dots.forEach((d, i) => { d.style.left = (100 - (i + .5) / STEPS.length * 100).toFixed(2) + '%'; });
    let raf = 0;
    function update() {
      raf = 0;
      const r = hs.getBoundingClientRect(), total = hs.offsetHeight - innerHeight;
      const p = clamp(-r.top / Math.max(1, total), 0, 1);
      const max = track.scrollWidth - track.parentElement.clientWidth + 40;
      track.style.transform = `translate3d(${((rtl ? p : -p) * Math.max(0, max)).toFixed(1)}px,0,0)`;
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
      const idx = clamp(Math.floor(p * STEPS.length), 0, STEPS.length - 1); cur.textContent = '0' + (idx + 1);
      // the plane flies exactly on the dashed line (4 curved segments), nose along the line; the line fills behind it
      const W = plane.parentElement.clientWidth, seg = Math.min(3, Math.floor(p * 4)), t = p * 4 - seg, up = seg % 2 === 0;
      const yv = up ? 30 - 60 * t * (1 - t) : 30 + 60 * t * (1 - t), dy = (up ? -60 : 60) * (1 - 2 * t), dx = 250 * W / 1000;
      plane.style.left = `calc(${((rtl ? 1 - p : p) * 100).toFixed(2)}% - 17px)`;
      plane.style.transform = `translateY(${(yv - 30).toFixed(1)}px) rotate(${(90 + Math.atan2(dy, rtl ? -dx : dx) * 180 / Math.PI).toFixed(1)}deg)`;
      if (fill) fill.style.strokeDashoffset = (1 - p).toFixed(4);
      dots.forEach((d, i) => d.classList.toggle('on', p >= (i + .5) / STEPS.length - .001));
      const vw = innerWidth;
      cards.forEach((c) => { const b = c.getBoundingClientRect(); const k = clamp(1 - Math.abs(b.left + b.width / 2 - vw / 2) / vw, 0, 1); c.style.setProperty('--k', k.toFixed(3)); });
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on); update();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }

  /* ---------------- 3. Fanned case deck ---------------- */
  const CASES = [
    { k: 'crown', tag: 'Golden Visa', t: 'Property investor, 10-year residency', s: 'Eligibility confirmed, valuation and documents prepared, medical and Emirates ID booked.', c: ['#EB2433', '#8D0C16'] },
    { k: 'building', tag: 'Mainland LLC', t: 'Trading company, Business Bay', s: 'Activity selection, trade name, MOA, Ejari office and investor visa for the owner.', c: ['#2b2124', '#141012'] },
    { k: 'family', tag: 'Family visa', t: 'Spouse and two children', s: 'Marriage and birth certificates attested, files submitted and residency stamped.', c: ['#ff6b77', '#C4121F'] },
    { k: 'receipt', tag: 'Tax & VAT', t: 'VAT registration for an SME', s: 'Turnover review, FTA registration and TRN issued with a filing calendar.', c: ['#4a3f43', '#1d1719'] },
    { k: 'globe', tag: 'Global visas', t: 'Schengen tourist visa', s: 'Itinerary, insurance and appointment arranged with a complete document pack.', c: ['#C4121F', '#5c0910'] }
  ];
  function mountFan(host) {
    const N = CASES.length;
    host.innerHTML = `<div class="fan" tabindex="0" aria-label="Example client cases"><div class="fan-deck">${CASES.map((c, i) => `
      <button class="fan-card" type="button" style="--c1:${c.c[0]};--c2:${c.c[1]}" aria-label="${c.tag}: ${c.t}">
        <span class="fan-top"><span class="fan-ic">${svg(c.k, 22, 1.8)}</span><span class="fan-tag">${c.tag}</span></span>
        <b>${c.t}</b><p>${c.s}</p><span class="fan-st">${svg('check', 14, 3)} APPROVED</span><span class="fan-shine"></span></button>`).join('')}</div>
      <p class="fan-note">Swipe, tap or use ← → keys to see more cases.</p></div>`;
    const fan = host.querySelector('.fan'), cards = [...host.querySelectorAll('.fan-card')];
    let active = Math.floor(N / 2), hover = -1, open = 0, raf = 0, visible = false, t0 = 0, disposed = false, timer = 0;
    const mob = () => fan.clientWidth < 640;
    function layout() {
      const m = mob(), spread = m ? 34 : 120, rot = m ? 7 : 9;
      cards.forEach((c, i) => {
        let d = ((i - active) % N + N) % N; if (d > N / 2) d -= N; const a = Math.abs(d);
        const lift = i === hover && i !== active ? -26 : 0;
        const x = d * spread * open, r = d * rot * open, y = (a * a * 6) * open + lift + (i === active ? -18 * open : 0);
        c.style.transform = `translate(-50%,0) translate3d(${x}px,${y}px,${i === active ? 60 : -a * 20}px) rotate(${r}deg) scale(${i === active ? 1.04 : 1 - a * 0.03})`;
        c.style.zIndex = i === active ? 50 : 40 - a;
        c.classList.toggle('on', i === active);
      });
    }
    cards.forEach((c, i) => {
      c.addEventListener('click', () => { if (swiped) return; active = i; layout(); restart(); });
      c.addEventListener('pointerenter', () => { hover = i; layout(); });
      c.addEventListener('pointerleave', () => { hover = -1; layout(); });
      c.addEventListener('pointermove', (e) => { if (i !== active) return; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', ((e.clientX - r.left) / r.width).toFixed(3)); c.style.setProperty('--my', ((e.clientY - r.top) / r.height).toFixed(3)); });
    });
    let sx = null;
    fan.addEventListener('pointerdown', (e) => { sx = e.clientX; });
    window.addEventListener('pointerup', onUpFan);
    let swiped = false;
    function onUpFan(e) { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { swiped = true; setTimeout(() => { swiped = false; }, 50); active = (active + (dx < 0 ? 1 : -1) + N) % N; layout(); restart(); } }
    fan.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { active = (active + 1) % N; layout(); } if (e.key === 'ArrowLeft') { active = (active - 1 + N) % N; layout(); } });
    function restart() { clearInterval(timer); if (RM()) return; timer = setInterval(() => { if (visible && hover < 0) { active = (active + 1) % N; layout(); } }, 3000); }
    function opening(now) { if (disposed) return; if (!t0) t0 = now; open = RM() ? 1 : clamp((now - t0) / 1100, 0, 1); open = 1 - Math.pow(1 - open, 3); layout(); if (open < 1) raf = requestAnimationFrame(opening); }
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !t0) raf = requestAnimationFrame(opening); }, { threshold: 0.3 }); io.observe(fan);
    const ro = new ResizeObserver(layout); ro.observe(fan);
    layout(); restart();
    return () => { disposed = true; cancelAnimationFrame(raf); clearInterval(timer); io.disconnect(); ro.disconnect(); window.removeEventListener('pointerup', onUpFan); };
  }

  /* ---------------- 4. Wax-seal CTA with embers ---------------- */
  function mountSeal(host) {
    host.innerHTML = `<div class="seal"><canvas class="seal-fx" aria-hidden="true"></canvas>
      <div class="seal-in">
        <div class="seal-copy"><span class="seal-kick">— YOUR APPLICATION, SEALED</span><h2>One consultation.<br><em>Every step handled.</em></h2>
          <p>Press the seal to start. We review your case, send a document checklist and a fixed quote — usually within the hour.</p>
          <div class="seal-acts"><a class="seal-btn red" href="${WA}" target="_blank" rel="noopener">Start on WhatsApp ${svg('arrow', 16, 2.4)}</a><a class="seal-btn" href="#/contact">Book a consultation</a></div></div>
        <div class="seal-letter" role="button" tabindex="0" aria-label="Press the wax seal">
          <div class="seal-paper"><span class="seal-l1">BRIGHTLINK · BUSINESS BAY · DUBAI</span><b>Letter of engagement</b>
            <i></i><i></i><i class="s"></i><i></i><i class="s"></i>
            <span class="seal-sig">Your trusted link to success.</span></div>
          <div class="seal-wax"><span class="seal-drip"></span><span class="seal-face"><svg viewBox="0 0 40 40" aria-hidden="true"><text x="20" y="27" text-anchor="middle" font-family="Instrument Serif, Georgia, serif" font-size="22" fill="rgba(255,220,200,.75)">B</text><circle cx="20" cy="20" r="15.5" fill="none" stroke="rgba(255,220,200,.45)" stroke-width="1" stroke-dasharray="2 2.4"/></svg></span></div>
          <span class="seal-hint">Press the seal</span>
        </div></div></div>`;
    { const sbg = IMG('img-sunset'); if (sbg) host.firstElementChild.style.background = `linear-gradient(100deg, rgba(20,16,18,.94) 30%, rgba(20,16,18,.55)), url(${sbg}) center/cover`; }
    const root = host.querySelector('.seal'), letter = host.querySelector('.seal-letter'), cv = host.querySelector('.seal-fx'), ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, parts = [], raf = 0, visible = false, disposed = false, last = performance.now();
    function size() { dpr = Math.min(2, devicePixelRatio || 1); W = root.clientWidth; H = root.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn(x, y, burst) { parts.push({ x, y, vx: (Math.random() - 0.5) * (burst ? 260 : 20), vy: -(burst ? 80 + Math.random() * 260 : 18 + Math.random() * 40), life: 0, max: burst ? 0.8 + Math.random() * 0.9 : 3 + Math.random() * 4, r: burst ? 1 + Math.random() * 2.4 : 0.8 + Math.random() * 1.8 }); }
    function loop(now) {
      raf = 0; if (disposed) return; const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!RM() && parts.length < 90 && Math.random() < 0.6) spawn(Math.random() * W, H + 4, false);
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
      parts = parts.filter((p) => { p.life += dt; p.x += p.vx * dt + Math.sin(p.life * 2 + p.y * 0.01) * 0.3; p.y += p.vy * dt; p.vx *= 0.98; const a = Math.sin(Math.PI * Math.min(1, p.life / p.max));
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4); g.addColorStop(0, `rgba(255,190,120,${(a * 0.9).toFixed(3)})`); g.addColorStop(0.4, `rgba(235,60,40,${(a * 0.45).toFixed(3)})`); g.addColorStop(1, 'rgba(235,36,51,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 7); ctx.fill(); return p.life < p.max; });
      ctx.globalCompositeOperation = 'source-over';
      if (visible) raf = requestAnimationFrame(loop);
    }
    function press() {
      if (letter.classList.contains('done')) { letter.classList.remove('done'); void letter.offsetWidth; }
      letter.classList.add('press');
      setTimeout(() => {
        letter.classList.remove('press'); letter.classList.add('done'); host.querySelector('.seal-hint').textContent = '✓ Sealed — tap WhatsApp to begin';
        const wr = host.querySelector('.seal-wax').getBoundingClientRect(), rr = root.getBoundingClientRect();
        for (let i = 0; i < 46; i++) spawn(wr.left - rr.left + wr.width / 2, wr.top - rr.top + wr.height / 2, true);
      }, 380);
    }
    letter.addEventListener('click', press);
    letter.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } });
    letter.addEventListener('pointermove', (e) => { if (matchMedia('(pointer: coarse)').matches) return; const r = letter.getBoundingClientRect(); letter.style.setProperty('--rx', (((e.clientY - r.top) / r.height - 0.5) * -10).toFixed(2) + 'deg'); letter.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(2) + 'deg'); });
    letter.addEventListener('pointerleave', () => { letter.style.setProperty('--rx', '0deg'); letter.style.setProperty('--ry', '0deg'); });
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }, { threshold: 0.05 }); io.observe(root);
    const ro = new ResizeObserver(size); ro.observe(root); size();
    return () => { disposed = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }


  /* ---------------- 5. Footer brand name: letter rise, red sheen, magnetic letters ---------------- */
  function mountBrand(host) {
    const word = (host.textContent || 'BRIGHTLINK').trim();
    host.innerHTML = `<div class="bt" aria-hidden="true">${[...word].map((ch, i) => `<span class="bt-l" style="--i:${i}"><span>${ch}</span></span>`).join('')}</div>`;
    const bt = host.querySelector('.bt'), letters = [...host.querySelectorAll('.bt-l')];
    const io = new IntersectionObserver(([en]) => { bt.classList.toggle('on', en.isIntersecting); }, { threshold: 0.25 }); io.observe(bt);
    let raf = 0, mx = -9999;
    function upd() { raf = 0; letters.forEach((l) => { const r = l.getBoundingClientRect(), c = r.left + r.width / 2, d = Math.abs(mx - c), k = Math.max(0, 1 - d / 260); l.style.setProperty('--k', k.toFixed(3)); }); }
    const pm = (e) => { mx = e.clientX; if (!raf) raf = requestAnimationFrame(upd); }, pl = () => { mx = -9999; if (!raf) raf = requestAnimationFrame(upd); };
    if (!matchMedia('(pointer: coarse)').matches) { bt.addEventListener('pointermove', pm); bt.addEventListener('pointerleave', pl); }
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }

  window.__mount3d = window.__mount3d || {};
  Object.assign(window.__mount3d, { brand: mountBrand, stack: mountStack, hscroll: mountHScroll, fan: mountFan, seal: mountSeal });
  if (window.__scan3d) window.__scan3d();
})();
