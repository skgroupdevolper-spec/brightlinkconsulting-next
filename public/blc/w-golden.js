/* Brightlink — cinematic Golden Visa chapters, 3D review cylinder, magnetic buttons. */
(function () {
  const WA = 'https://wa.me/971566556645';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------------- 1. Cinematic Golden Visa chapters ---------------- */
  const CH = [
    { k: 'CHAPTER 01', t: 'Find your route', s: 'Investor, professional, entrepreneur, talent or family — a free check tells you which Golden Visa path fits.' },
    { k: 'CHAPTER 02', t: 'Prepare the file', s: 'Title deeds, salary letters, attestations and translations — gathered and checked before anything is submitted.' },
    { k: 'CHAPTER 03', t: 'Submit & approve', s: 'We file with the authority, track the application and answer every request until approval.' },
    { k: 'CHAPTER 04', t: 'Medical & Emirates ID', s: 'Appointments booked, biometrics done, your family added to the same journey.' },
    { k: 'THE ENDING', t: 'Ten years. Yours.', s: 'Your UAE Golden Visa — renewable, family included, no sponsor needed.' }
  ];
  // sky keyframes: [top, bottom, sun glow]
  // a real day over Dubai: clear afternoon → golden hour → sunset → dusk → night (top of sky, horizon, sun glow)
  const SKY = [['#2f6fb8', '#cfe6f7', '#fff3d1'], ['#4b7fc0', '#f7d6a4', '#ffd08a'], ['#5a3f7a', '#f2865a', '#ff8a4c'], ['#1c2450', '#a2476a', '#ff6a3d'], ['#03050d', '#101a3a', '#2a3a78']];
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t, al = 1) => { const A = hex(a), B = hex(b); return `rgba(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')},${al})`; };
  const SKYLINE_BACK = 'M0 300V210h40v-30h30v40h50v-60h22v60h40v-90h18v90h50v-40h40v50h60v-70h30v70h40v-30h50v40h60v-100h20v100h40v-50h50v50h70v-40h40v40h60v-80h25v80h50v-30h50v30h55h50v-40h40v40h60v-60h30v60h40V300Z';
  const SKYLINE_FRONT = 'M0 300v-60h60v-40h40v50h40v-80h30v80h30v-30h50v40h40v-120l12-10 12 10v120h30v-50h40v50h40v-160h8l4-60 3-90 3 90 4 60h8v160h40v-70h50v70h40v-40h60v40h40v-90h30v90h50v-50h40v60h60v-40h50h40v-60h30v60h50v-90h20v90h60v-40h50v40h40V300Z';
  function mountCine(host) {
    const N = CH.length;
    host.innerHTML = `<div class="cn" style="--n:${N}"><div class="cn-sticky">
      <div class="cn-sky"></div><div class="cn-stars"></div><div class="cn-stars cn-stars2"></div><div class="cn-moon"></div><div class="cn-clouds"><i></i><i></i><i></i><i></i></div><div class="cn-sun"></div><div class="cn-haze"></div>
      <svg class="cn-city back" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="${SKYLINE_BACK}"/></svg>
      <svg class="cn-city front" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="${SKYLINE_FRONT}"/></svg>
      <svg class="cn-city cn-lights" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><clipPath id="cnClipF"><path d="${SKYLINE_FRONT}"/></clipPath><clipPath id="cnClipB"><path d="${SKYLINE_BACK}"/></clipPath><pattern id="cnWinA" width="23" height="29" patternUnits="userSpaceOnUse"><rect x="4" y="5" width="3" height="4.5" fill="#ffd98a"/><rect x="15" y="17" width="2.6" height="4" fill="#ffe7b0" opacity=".75"/></pattern><pattern id="cnWinB" width="29" height="23" patternUnits="userSpaceOnUse"><rect x="5" y="3" width="3" height="5" fill="#fff1c9"/><rect x="18" y="14" width="3" height="4" fill="#ffc46b"/></pattern></defs><rect class="cn-wa" width="1200" height="300" fill="url(#cnWinA)" clip-path="url(#cnClipF)" opacity=".8"/><rect class="cn-wb" width="1200" height="300" fill="url(#cnWinB)" clip-path="url(#cnClipB)" opacity=".35"/></svg>
      <svg class="cn-plane" width="60" height="60" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z"/></svg>
      <div class="cn-text">${CH.map((c, i) => `<div class="cn-ch" data-i="${i}"><span>${c.k}</span><h2>${c.t}</h2><p>${c.s}</p>${i === N - 1 ? `<a class="cn-cta" href="${WA}" target="_blank" rel="noopener">Check my eligibility free →</a>` : ''}</div>`).join('')}</div>
      <div class="cn-cardwrap"><div class="cn-card" tabindex="0" aria-label="UAE Golden Visa card">
        <div class="cn-foil"></div><div class="cn-glare"></div>
        <div class="cn-ct"><span class="cn-flag"><i></i><i></i><i></i><i></i></span><span>UNITED ARAB EMIRATES</span></div>
        <b class="cn-gt">GOLDEN<br>VISA</b>
        <div class="cn-chip"></div>
        <div class="cn-cb"><span><small>HOLDER</small>YOUR NAME</span><span><small>VALIDITY</small>10 YEARS</span><span><small>TYPE</small>RESIDENCE</span></div>
      </div></div>
      <div class="cn-dots">${CH.map(() => '<i></i>').join('')}</div></div></div>`;
    const cn = host.querySelector('.cn'), sky = host.querySelector('.cn-sky'), sun = host.querySelector('.cn-sun'), stars = host.querySelector('.cn-stars'), back = host.querySelector('.cn-city.back'), front = host.querySelector('.cn-city.front'), plane = host.querySelector('.cn-plane'), chs = [...host.querySelectorAll('.cn-ch')], dots = [...host.querySelectorAll('.cn-dots i')], card = host.querySelector('.cn-card'), cwrap = host.querySelector('.cn-cardwrap');
    const moon = host.querySelector('.cn-moon'), clouds = host.querySelector('.cn-clouds'), haze = host.querySelector('.cn-haze'), lights = host.querySelector('.cn-lights'), stars2 = host.querySelector('.cn-stars2');
    const lum = (c) => { const m = c.match(/\d+(\.\d+)?/g).map(Number); return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255; };
    let raf = 0, mx = 0, my = 0;
    function update() {
      raf = 0;
      const r = cn.getBoundingClientRect(), total = cn.offsetHeight - innerHeight, p = clamp(-r.top / Math.max(1, total), 0, 1);
      const f = p * (N - 1), i0 = Math.floor(f), i1 = Math.min(N - 1, i0 + 1), t = f - i0;
      sky.style.background = `radial-gradient(60% 50% at 70% ${lerp(70, 30, Math.sin(p * Math.PI))}%, ${mix(SKY[i0][2], SKY[i1][2], t, 0.35)}, transparent 70%), linear-gradient(180deg, ${mix(SKY[i0][0], SKY[i1][0], t)}, ${mix(SKY[i0][1], SKY[i1][1], t)})`;
      const sa = p * Math.PI; sun.style.transform = `translate(${lerp(58, 80, p)}vw, ${lerp(12, 78, clamp(p / 0.8, 0, 1))}vh)`; sun.style.background = mix(SKY[i0][2], SKY[i1][2], t); sun.style.opacity = p > 0.85 ? (1 - (p - 0.85) / 0.15) : 1;
      stars.style.opacity = clamp((p - 0.55) / 0.3, 0, 1); stars2.style.opacity = clamp((p - 0.7) / 0.25, 0, 1) * 0.8;
      const dark = clamp((p - 0.45) / 0.45, 0, 1);
      // buildings: blue haze by day, warm silhouettes at sunset, near-black at night
      back.style.fill = p < 0.5 ? mix('#8696b4', '#b07a7a', p / 0.5) : mix('#b07a7a', '#16203d', clamp((p - 0.5) / 0.4, 0, 1));
      front.style.fill = p < 0.5 ? mix('#3e4a66', '#5a3444', p / 0.5) : mix('#5a3444', '#060912', clamp((p - 0.5) / 0.4, 0, 1));
      lights.style.opacity = clamp((p - 0.5) / 0.3, 0, 1).toFixed(3);
      lights.style.transform = front.style.transform;
      moon.style.opacity = clamp((p - 0.72) / 0.2, 0, 1).toFixed(3); moon.style.transform = `translate(${lerp(18, 26, p)}vw, ${lerp(30, 12, clamp((p - 0.7) / 0.3, 0, 1))}vh)`;
      clouds.style.opacity = (lerp(0.85, 0.25, p)).toFixed(3); clouds.style.color = mix(SKY[i0][1], SKY[i1][1], t, 1); clouds.style.transform = `translateX(${(-p * 12).toFixed(2)}vw)`;
      haze.style.background = `linear-gradient(0deg, ${mix(SKY[i0][2], SKY[i1][2], t, 0.55)}, transparent 70%)`;
      host.querySelector('.cn').classList.toggle('cn-night', lum(mix(SKY[i0][0], SKY[i1][0], t)) < 0.42 || p > 0.4);
      back.style.transform = `translateY(${(1 - p) * 30}px) scale(${1 + p * 0.08})`; front.style.transform = `translateY(${(1 - p) * 10}px) scale(${1 + p * 0.18})`;
      plane.style.transform = `translate(${lerp(-15, 115, (p * 1.6) % 1)}vw, ${lerp(30, 8, (p * 1.6) % 1)}vh) rotate(${70}deg)`; plane.style.opacity = p < 0.78 ? 0.9 : 0;
      chs.forEach((c, i) => { const d = f - i, a = clamp(1 - Math.abs(d) * 1.8, 0, 1); c.style.opacity = a.toFixed(3); c.style.transform = `translateY(${(-d * 40).toFixed(1)}px)`; c.style.pointerEvents = a > 0.6 ? 'auto' : 'none'; });
      dots.forEach((d, i) => { d.classList.toggle('on', Math.round(f) === i); d.classList.toggle('done', i < Math.round(f)); });
      if (dots[0]) dots[0].parentNode.style.setProperty('--p', p.toFixed(3));
      const cp = clamp((p - 0.7) / 0.25, 0, 1), e = 1 - Math.pow(1 - cp, 3);
      cwrap.style.opacity = e.toFixed(3);
      card.style.transform = `translateY(${(1 - e) * 120}px) rotateX(${(1 - e) * 50 + my * -12}deg) rotateY(${(1 - e) * -30 + mx * 16 + Math.sin(p * 10) * (1 - e) * 10}deg) rotateZ(${(1 - e) * -8}deg)`;
      card.style.setProperty('--fx', (50 + mx * 60).toFixed(1) + '%'); card.style.setProperty('--fy', (50 + my * 60).toFixed(1) + '%'); card.style.setProperty('--fa', (p * 360 + mx * 120).toFixed(1) + 'deg');
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    function pm(e) { const b = card.getBoundingClientRect(); mx = clamp((e.clientX - b.left) / b.width - 0.5, -0.6, 0.6); my = clamp((e.clientY - b.top) / b.height - 0.5, -0.6, 0.6); on(); }
    cn.addEventListener('pointermove', pm); cn.addEventListener('pointerleave', () => { mx = my = 0; on(); });
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on); update();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }

  /* ---------------- 2. 3D review cylinder ---------------- */
  const REVIEWS = [
    ['Ummad Jatala', 'PRO services', 'Abbas and the whole team were exceptional — they exceeded my expectations in all aspects of PRO. Customer experience is clearly at the heart of the company.'],
    ['Hakan Tekercioglu', 'Family Golden Visa', 'Our family\'s Golden Visa application was completed smoothly, on time, and at reasonable prices. I would definitely recommend this service.'],
    ['Tony Neri', 'Family visas', 'Very professional and effective. I have used various visa agencies for my family members in the past — this one is the best.'],
    ['M J', 'Golden Visa', 'Excellent service with prompt response and follow-up. My Golden Visa took three days to process from start to finish.'],
    ['ZeeShan Butt', 'Golden Visa', 'Golden Visa and nationality change completed A to Z in less than 36 hours. Smooth, stress-free — a real VIP service.'],
    ['Tausif Ahmad', 'PRO services', 'Excellent service — a very honest and helpful team. Got all paperwork done in a week with no hidden charges.'],
    ['Muhammad', 'Golden Visa', 'Professional, responsive and handled the entire process smoothly. Got the visa within 2 days. Highly recommended.'],
    ['Ritik Gupta', '2-year residency', 'Got my 2-year residency done in 4 business days, during Ramadan with shortened hours. Highly recommend the VIP package.']
  ];
  const STAR = '<svg width="15" height="15" viewBox="0 0 24 24" fill="#F5B301"><path d="m12 2 3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6Z"/></svg>';
  function mountCyl(host) {
    const N = REVIEWS.length, step = 360 / N; // duplicate for a fuller drum
    host.innerHTML = `<div class="cy" tabindex="0" aria-label="Client reviews"><div class="cy-drum">${Array.from({ length: N }, (_, i) => { const [n, w, q] = REVIEWS[i % REVIEWS.length]; return `<figure class="cy-card"><div class="cy-top"><span class="cy-av">${esc(n[0])}</span><span><b>${esc(n)}</b><small>${esc(w)}</small></span><span class="cy-g">G</span></div><div class="cy-stars">${STAR.repeat(5)}</div><blockquote>“${esc(q)}”</blockquote></figure>`; }).join('')}</div>
      <div class="cy-fade l"></div><div class="cy-fade r"></div></div>
      <div class="cy-nav"><button type="button" class="cy-arr cy-prev" aria-label="Previous review"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>
      <div class="cy-dots" role="tablist" aria-label="Choose a review">${Array.from({ length: N }, (_, i) => `<button type="button" class="cy-dot" role="tab" aria-label="Review ${i + 1}"></button>`).join('')}</div>
      <button type="button" class="cy-arr cy-next" aria-label="Next review"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button></div>`;
    const cy = host.querySelector('.cy'), drum = host.querySelector('.cy-drum'), cards = [...host.querySelectorAll('.cy-card')];
    const dots = [...host.querySelectorAll('.cy-dot')];
    let R = 900, rot = 0, tgt = 0, idle = 0, vel = 0, drag = null, raf = 0, last = performance.now(), visible = false, disposed = false, cw = 340;
    function size() { cw = Math.min(360, cy.clientWidth * 0.78); R = Math.round((cw / 2 + 14) / Math.tan(Math.PI / N)); cy.style.setProperty('--cw', cw + 'px'); cards.forEach((c, i) => { c.style.transform = `rotateY(${i * step}deg) translateZ(${R}px)`; }); }
    cy.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, r: rot, lx: e.clientX, lt: performance.now() }; vel = 0; });
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    function mv(e) { if (!drag) return; rot = drag.r + (e.clientX - drag.x) * 0.12; const n = performance.now(); vel = (e.clientX - drag.lx) * 0.12 / Math.max(1, n - drag.lt) * 1000; drag.lx = e.clientX; drag.lt = n; }
    function up() { if (!drag) return; drag = null; tgt = Math.round((rot + vel * 0.25) / step) * step; idle = 0; }
    /* arrows, dots and arrow keys: go to the previous / next review or straight to one */
    function wake() { idle = 0; if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    function go(d) { tgt = Math.round(tgt / step) * step - d * step; wake(); }
    function goTo(i) { let t = -i * step; while (t - tgt > 180) t -= 360; while (tgt - t > 180) t += 360; tgt = t; wake(); }
    host.querySelector('.cy-prev').addEventListener('click', () => go(-1));
    host.querySelector('.cy-next').addEventListener('click', () => go(1));
    dots.forEach((b, i) => b.addEventListener('click', () => goTo(i)));
    cy.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } });
    let lastOn = -1;
    function loop(now) {
      raf = 0; if (disposed) return; const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!drag) { idle += dt; if (!RM() && idle > 4) { idle = 0; tgt -= step; } rot += (tgt - rot) * Math.min(1, dt * 5); }
      drum.style.transform = `translateZ(${-R}px) rotateY(${rot}deg)`;
      cards.forEach((c, i) => { const a = ((i * step + rot) % 360 + 540) % 360 - 180; const k = Math.cos(a * Math.PI / 180); const vis = Math.abs(a) < 50; c.style.visibility = vis ? 'visible' : 'hidden'; c.style.opacity = vis ? clamp((k - 0.64) / 0.3, 0, 1).toFixed(3) : 0; c.classList.toggle('on', Math.abs(a) < step / 2); });
      const cur = ((Math.round(-tgt / step) % N) + N) % N; if (cur !== lastOn) { lastOn = cur; dots.forEach((b, i) => { b.classList.toggle('on', i === cur); b.setAttribute('aria-selected', i === cur ? 'true' : 'false'); }); }
      if (visible) raf = requestAnimationFrame(loop);
    }
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }, { threshold: 0.1 }); io.observe(cy);
    const ro = new ResizeObserver(size); ro.observe(cy); size();
    return () => { disposed = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
  }

  /* ---------------- 3. Magnetic buttons + spotlight (site-wide) ---------------- */
  function magnetic() {
    if (matchMedia('(pointer: coarse)').matches || RM()) return;
    let cur = null;
    document.addEventListener('pointermove', (e) => {
      let el = e.target.closest && e.target.closest('.bl-btn, .seal-btn, .stk-cta, .gl-go, .cn-cta, .ta-cta, .hs-end a');
      if (el && el.closest('header, nav, .blc-dock, .bl-tabbar')) el = null; // menu buttons stay in place
      if (cur && cur !== el) { cur.style.transform = ''; cur.classList.remove('bl-mag'); }
      cur = el; if (!el) return;
      const r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      el.classList.add('bl-mag'); el.style.setProperty('--sx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); el.style.setProperty('--sy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      el.style.transform = `translate(${(dx * 0.22).toFixed(1)}px, ${(dy * 0.3).toFixed(1)}px)`;
    }, { passive: true });
  }

  window.__mount3d = window.__mount3d || {};
  Object.assign(window.__mount3d, { cine: mountCine, cyl: mountCyl });
  /* magnetic buttons off: they were cut by their boxes */
  if (window.__scan3d) window.__scan3d();
})();
