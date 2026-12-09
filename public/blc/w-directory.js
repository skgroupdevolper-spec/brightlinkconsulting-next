/* Brightlink — services directory (tabs + search) and tabbed FAQ. Content from brightlinkconsulting.ae */
(function () {
  const WA = 'https://wa.me/971566556645';
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SVC = {
    'Residence Visas': [
      ['Golden Visa', 'Long-term UAE residency through property investment, employment, entrepreneurship or exceptional talent — from eligibility assessment to visa issuance.'],
      ['Retirement Visa', 'A renewable long-term residence visa for retirees, with guidance through every requirement.'],
      ['Property Visa', 'Investor residence visas for eligible property owners, with document verification and end-to-end processing.'],
      ['Dependent Visa', 'Sponsor your spouse, children or parents — documents, approvals, Emirates ID and residency issuance.'],
      ['Newborn Visa', 'Residency formalities for newborns, including Emirates ID, residence visa and government approvals.'],
      ['Maid Visa', 'Hire and sponsor a domestic worker legally — permits, medical testing, Emirates ID and residence visa.'],
      ['Investor Visa', 'Residency for business owners, partners and shareholders through their company.'],
      ['Employment Visa', 'Sponsor employees — work permit, medical fitness, Emirates ID and residence processing.'],
      ['Student Visa', 'UAE residency for students at an approved university, college or institution.']
    ],
    'Legal & Business Support': [
      ['PRO Services', 'Approvals, renewals, licensing, immigration and document processing across the UAE.'],
      ['Amer Center', 'Visa applications, residency updates and immigration transactions — fast and reliable.'],
      ['Attestation', 'Certificate attestation, embassy legalisation and MOFA authentication.'],
      ['Translation', 'Certified legal and official translations accepted by UAE authorities.'],
      ['Power of Attorney', 'Drafting, notarisation, attestation and registration for personal and business matters.'],
      ['Wills & Testament', 'Draft, register and manage wills that safeguard your assets and loved ones.'],
      ['HR and Admin', 'Payroll processing, employee relations and workforce administration.'],
      ['Corporate Bank Account', 'Business banking guidance, company profile and KYC preparation.'],
      ['Personal Bank Account', 'Personal account opening support tailored to your needs.'],
      ['Tax & VAT Consultancy', 'VAT and corporate tax registration, returns and compliance with the FTA.'],
      ['Website Design', 'Professional, user-friendly websites tailored to your business.'],
      ['Media & Marketing', 'Digital campaigns and advertising that help your brand stand out.']
    ],
    'Property & Support': [
      ['DLD Trustee Services', 'Property transfers, registrations and gift (Hiba) transfers with the Dubai Land Department.'],
      ['Revaluation', 'Official DLD-approved valuation certificates for visas, refinancing and transfers.'],
      ['Emirates ID', 'New, renewal, replacement or detail updates — guided throughout.'],
      ['Medical & EID', 'Medical fitness test and Emirates ID with priority assistance.'],
      ['Visa Validity Checker', 'Check the status and validity of residence, visit, employment or investor visas.'],
      ['ILOE Insurance', 'Register or renew Involuntary Loss of Employment insurance.'],
      ['Health Insurance', 'Approved UAE health insurance plans for individuals, families and employees.'],
      ['Visa Cancellation', 'Cancel residence, employment, investor or dependent visas with full clearance support.'],
      ['Update Personal Information', 'Update passport details, nationality or name across your residency records.']
    ]
  };
  const ICONS = ['M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.1l1.4-7L2 9.3l7-.8Z', 'M4 21V5l8-3v19M12 21V9l8 3v9M2 21h20', 'M6 2h12v20l-3-2-3 2-3-2-3 2V2ZM9 7h6M9 11h6', 'M9 3h6v6l3 4H6l3-4V3ZM5 17h14v4H5z'];
  function mountDir(host) {
    const cats = Object.keys(SVC);
    host.innerHTML = `<div class="sd"><div class="sd-bar"><div class="sd-tabs" role="tablist">${['All', ...cats].map((c, i) => `<button type="button" role="tab" class="sd-tab${i ? '' : ' on'}" data-c="${esc(c)}">${esc(c)} <i>${i ? SVC[c].length : cats.reduce((n, k) => n + SVC[k].length, 0)}</i></button>`).join('')}<span class="sd-ink"></span></div>
      <label class="sd-search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input type="search" placeholder="Search 30 services…" aria-label="Search services"></label></div>
      <div class="sd-grid">${cats.map((c, ci) => SVC[c].map(([t, d]) => `<article class="sd-card" data-c="${esc(c)}" data-q="${esc((t + ' ' + d).toLowerCase())}"><span class="sd-ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="${ICONS[ci % ICONS.length]}"/></svg></span><span class="sd-cat">${esc(c)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p><a href="${WA}?text=${encodeURIComponent('Hi Brightlink, I need help with ' + t)}" target="_blank" rel="noopener">Enquire <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></article>`).join('')).join('')}</div>
      <p class="sd-empty" hidden>No service matches — <a href="${WA}" target="_blank" rel="noopener">ask us on WhatsApp</a>.</p></div>`;
    const tabs = [...host.querySelectorAll('.sd-tab')], cards = [...host.querySelectorAll('.sd-card')], input = host.querySelector('input'), ink = host.querySelector('.sd-ink'), empty = host.querySelector('.sd-empty');
    let cat = 'All';
    function moveInk() { const t = tabs.find((x) => x.classList.contains('on')); if (!t) return; ink.style.width = t.offsetWidth + 'px'; ink.style.transform = `translateX(${t.offsetLeft}px)`; }
    function apply() {
      const q = input.value.trim().toLowerCase(); let n = 0;
      cards.forEach((c) => { const ok = (cat === 'All' || c.dataset.c === cat) && (!q || c.dataset.q.includes(q)); if (ok) { c.hidden = false; c.style.animationDelay = (n++ * 30) + 'ms'; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); } else c.hidden = true; });
      empty.hidden = n > 0;
    }
    tabs.forEach((t) => t.addEventListener('click', () => { tabs.forEach((x) => x.classList.toggle('on', x === t)); cat = t.dataset.c; moveInk(); apply(); }));
    input.addEventListener('input', apply);
    const ro = new ResizeObserver(moveInk); ro.observe(host); moveInk(); apply();
    return () => ro.disconnect();
  }

  const FAQ = {
    Mainland: [
      ['What is a UAE Mainland Company?', 'An onshore business entity registered with the Department of Economic Development (DED) in the respective emirate. It can operate freely within the UAE and internationally, without geographical restrictions.'],
      ['Do I need a local sponsor or service agent?', 'Many commercial and trading activities now permit 100% foreign ownership. Professional services (consultancy, legal, medical) require a Local Service Agent (LSA) — a UAE national who holds no ownership or profit rights.'],
      ['What is the minimum capital requirement?', 'There is no fixed minimum for most activities. The capital is stated in the Memorandum of Association and should match your operational needs.'],
      ['How long does it take?', 'Typically 3 to 7 working days, depending on the business activity and how complete your documents are.'],
      ['Is a physical office required?', 'Traditional mainland licences need an office with Ejari registration, but newer options allow mainland licences without physical office space. We confirm the right licence type for your activity.'],
      ['Can a mainland company sponsor visas?', 'Yes — for investors and employees. The number of visas depends on office size and business activity.'],
      ['What types of licences are available?', 'E-commerce, Commercial, Professional and Industrial licences.'],
      ['Can I have multiple activities under one licence?', 'Yes, related activities can be grouped under one licence if they fall under the same licence category.'],
      ['Is VAT applicable?', 'Yes, mainland companies are subject to 5% VAT on taxable transactions under the Federal Tax Authority (FTA).']
    ],
    'Free zone': [
      ['What is a free zone?', 'A designated area where foreign companies can set up with 100% ownership and enjoy tax benefits and other incentives.'],
      ['Why choose a free zone?', '100% foreign ownership, tax exemptions, repatriation of profits and simplified setup procedures.'],
      ['Which businesses can set up?', 'Trading, manufacturing, services, technology, media, healthcare, education, logistics and more.'],
      ['Do I need a local sponsor?', 'No — free zones allow 100% foreign ownership.'],
      ['What does it cost?', 'It depends on the free zone, activity and office requirements. Common expenses are licence fees, visa costs and office rent. Packages start from AED 5,500.'],
      ['Can I operate outside the free zone?', 'Generally, free zone companies operate within their zone or internationally, and reach the UAE market through local distributors or agents.'],
      ['How long does it take?', 'From a few days to a few weeks, depending on the free zone and your documents.']
    ],
    Offshore: [
      ['What is an offshore company?', 'A legal entity used mainly for international business, holding assets and tax planning — outside the UAE mainland and free zones.'],
      ['Popular offshore jurisdictions?', 'JAFZA Offshore (Dubai), RAK ICC (Ras Al Khaimah) and Ajman Offshore.'],
      ['Can it operate inside the UAE?', 'No. Offshore companies can only operate internationally.'],
      ['Main benefits?', '100% foreign ownership, no physical office, no corporate or income tax, asset protection and privacy, easy international transactions, low setup and maintenance costs.'],
      ['Can I get a residence visa?', 'No. If you need a visa, choose a free zone or mainland company instead.'],
      ['Documents required?', 'Individuals: passport copy, proof of address, CV or business profile. Corporate shareholders: board resolution, certificate of incorporation, memorandum & articles of association.'],
      ['How long does registration take?', 'Typically 2–5 working days, depending on jurisdiction and document checks.'],
      ['What does it cost?', 'Generally AED 6,000 to AED 15,000, including registration, agent fees and documentation.'],
      ['Can it own property in the UAE?', 'In certain cases — e.g. JAFZA Offshore companies in designated areas of Dubai; RAK ICC under certain conditions.'],
      ['Is annual renewal required?', 'Yes — government and registered agent fees are paid every year.']
    ]
  };
  function mountFaq(host) {
    const cats = Object.keys(FAQ);
    host.innerHTML = `<div class="fq"><div class="fq-side"><div class="fq-tabs" role="tablist">${cats.map((c, i) => `<button type="button" role="tab" class="fq-tab${i ? '' : ' on'}" data-c="${esc(c)}"><b>${esc(c)}</b><i>${FAQ[c].length} questions</i></button>`).join('')}</div>
      <div class="fq-help"><b>Still have questions?</b><span>Talk to a setup specialist — free.</span><a href="${WA}" target="_blank" rel="noopener">Chat on WhatsApp</a></div></div><div class="fq-list"></div></div>`;
    const list = host.querySelector('.fq-list'), tabs = [...host.querySelectorAll('.fq-tab')];
    function show(c) {
      list.innerHTML = FAQ[c].map(([q, a], i) => `<details class="fq-item" style="animation-delay:${i * 40}ms"${i ? '' : ' open'}><summary><span>${esc(q)}</span><i aria-hidden="true"></i></summary><div class="fq-a"><p>${esc(a)}</p></div></details>`).join('');
      tabs.forEach((t) => t.classList.toggle('on', t.dataset.c === c));
    }
    tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.c)));
    show(cats[0]);
    return () => {};
  }


  /* ---------- Small red glowing particles (hero): blink on / off, some jump to new spots ---------- */
  function mountSand(host) {
    const cv = document.createElement('canvas'); cv.className = 'sand-cv'; host.appendChild(cv);
    const ctx = cv.getContext('2d'), rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const COLS = [[235, 36, 51], [196, 18, 31], [255, 92, 104], [141, 12, 22]];
    let W = 0, H = 0, dpr = 1, P = [], raf = 0, visible = false, disposed = false, last = performance.now(), mx = -999, my = -999;
    function place(p) { p.x = Math.random() * W; p.y = Math.random() * H; }
    function make() {
      const p = {}; place(p);
      p.r = 0.7 + Math.random() * 1.3;                          // small grains
      p.c = COLS[Math.floor(Math.random() * COLS.length)];
      p.period = 2.2 + Math.random() * 3.2;                    // one on/off cycle
      p.t = Math.random() * p.period; p.jumper = Math.random() < 0.45;
      p.vx = (Math.random() - 0.5) * 6; p.vy = -2 - Math.random() * 5;
      return p;
    }
    function size() {
      dpr = Math.min(2, devicePixelRatio || 1); W = host.clientWidth; H = host.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(160, Math.max(50, W * H / 7500)));
      while (P.length < n) P.push(make()); P.length = n; if (rm) draw(0);
    }
    function draw(dt) {
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        const prev = p.t; p.t += dt;
        if (p.t >= p.period) { p.t -= p.period; if (p.jumper) place(p); }   // switched off → reappear somewhere new
        const ph = p.t / p.period;
        // glow → off → glow → off : two quick flashes per cycle, dark between
        const f1 = Math.max(0, Math.sin(Math.min(1, ph / 0.35) * Math.PI)), f2 = ph > 0.45 && ph < 0.75 ? Math.sin((ph - 0.45) / 0.3 * Math.PI) * 0.75 : 0;
        let a = Math.max(f1, f2);
        if (!rm) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.y < -6) p.y = H + 6; if (p.x < -6) p.x = W + 6; if (p.x > W + 6) p.x = -6; }
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy; if (d2 < 12000) a = Math.min(1, a + (1 - d2 / 12000) * 0.7);
        if (a < 0.03) continue;
        const [r, g, b] = p.c, R = p.r * 4;
        const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
        gr.addColorStop(0, `rgba(255,120,128,${a})`); gr.addColorStop(0.22, `rgba(${r},${g},${b},${a})`); gr.addColorStop(0.5, `rgba(${r},${g},${b},${a * 0.28})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, 6.283); ctx.fill();
      }
    }
    function loop(now) { raf = 0; if (disposed) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; draw(dt); if (visible && !rm) raf = requestAnimationFrame(loop); }
    const sec = host.parentElement;
    const pm = (e) => { const b = host.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; }, pl = () => { mx = my = -999; };
    sec.addEventListener('pointermove', pm, { passive: true }); sec.addEventListener('pointerleave', pl);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf && !rm) { last = performance.now(); raf = requestAnimationFrame(loop); } }, { threshold: 0 }); io.observe(host);
    const ro = new ResizeObserver(size); ro.observe(host); size();
    return () => { disposed = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); sec.removeEventListener('pointermove', pm); sec.removeEventListener('pointerleave', pl); cv.remove(); };
  }

  /* ---------- Handwritten accent words: pen-written reveal + looping hand-drawn underline ---------- */
  const UL = '<svg class="ink-ul" aria-hidden="true" viewBox="0 0 300 24" preserveAspectRatio="none"><path pathLength="1" d="M4 15 C 60 7, 120 6, 170 10 S 260 17, 296 8"/></svg>';
  const PEN = '<span class="ink-pen" aria-hidden="true"></span>';
  const SEL = 'span[style*="Instrument Serif"][style*="italic"], h2 em, .cn-ch h2, .hs-head h2 em';
  const seen = new Set(); let inkIO = null;
  function inkify(el) {
    if (el.__ink || el.closest('.ink-skip, .bl-logo-full, .bt, svg, button, .ta, .cy, .fan')) return;
    if (el.matches('.cn-ch h2')) return;
    const text = el.textContent; el.__ink = true; el.__inkT = text;
    el.classList.add('ink'); el.style.setProperty('--n', Math.max(4, text.length));
    el.insertAdjacentHTML('beforeend', PEN + UL);
    el.__inkT = el.textContent;                       // text after adding (svg/pen have no text)
    const key = text + '|' + (el.closest('section') || {}).id;
    if (seen.has(key) || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.classList.add('ink-go', 'ink-done'); return; }
    inkIO.observe(el);
  }
  function inkScan() { document.querySelectorAll(SEL).forEach(inkify); }
  function inkInit() {
    inkIO = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return; const el = en.target; inkIO.unobserve(el);
      seen.add(el.textContent + '|' + (el.closest('section') || {}).id);
      el.classList.add('ink-go'); setTimeout(() => el.classList.add('ink-done'), 300 + el.textContent.length * 70 + 900);
    }), { threshold: 0, rootMargin: '0px 0px -12% 0px' });
    const kick = () => document.querySelectorAll('.ink:not(.ink-go)').forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < innerHeight * 0.9 && r.bottom > 0 && r.width) { inkIO.unobserve(el); seen.add(el.textContent + '|' + (el.closest('section') || {}).id); el.classList.add('ink-go'); setTimeout(() => el.classList.add('ink-done'), 300 + el.textContent.length * 70 + 900); } });
    let kt = 0; window.addEventListener('scroll', () => { clearTimeout(kt); kt = setTimeout(kick, 120); }, { passive: true }); setTimeout(kick, 400);
    inkScan();
    let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(inkScan, 60); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inkInit); else setTimeout(inkInit, 0);


  /* ---------- Hero headline: red & charcoal particles stream in and gather into the words, then keep glinting ---------- */
  function heroParticles(hero) {
    /* the headline is shown at once (no particle assembly): faster first view and no waiting for words */
    if (true) return () => {};
    const h1 = hero.querySelector('h1'); if (!h1 || h1.__hpx) return () => {};
    h1.__hpx = 1;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
    h1.classList.add('hpx-hide');
    const safety = setTimeout(() => h1.classList.remove('hpx-hide'), 2600);
    const box = h1.closest('.hx-copy') || hero; if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    const M = 220, cv = document.createElement('canvas'); cv.className = 'hpx-cv'; box.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, Hh = 0, dpr = 1, P = [], G = [], raf = 0, t0 = 0, disposed = false, phase = 0, last = 0, visible = true;
    const fontWait = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 450))]);
    function size() { const r = box.getBoundingClientRect(); W = r.width + M * 2; Hh = r.height + M * 2; dpr = Math.min(2, devicePixelRatio || 1); cv.style.cssText = `left:${-M}px;top:${-M}px;width:${W}px;height:${Hh}px`; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function sample() {
      const br = box.getBoundingClientRect(), hr = { left: br.left - M, top: br.top - M }, words = [...h1.querySelectorAll('.bl-w > span')], out = [];
      const small = innerWidth < 700, gap = small ? 2 : 3;
      words.forEach((w, wi) => {
        const r = w.getBoundingClientRect(), cs = getComputedStyle(w), fs = parseFloat(cs.fontSize);
        const oc = document.createElement('canvas'); oc.width = Math.ceil(r.width) + 8; oc.height = Math.ceil(r.height) + 8;
        const o = oc.getContext('2d'); o.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`; if ('letterSpacing' in o) o.letterSpacing = cs.letterSpacing;
        const m = o.measureText(w.textContent), asc = m.fontBoundingBoxAscent || fs * 0.92, desc = m.fontBoundingBoxDescent || fs * 0.24;
        o.fillStyle = '#000'; o.fillText(w.textContent, 0, (r.height - (asc + desc)) / 2 + asc);
        const d = o.getImageData(0, 0, oc.width, oc.height).data, col = cs.color;
        for (let y = 0; y < oc.height; y += gap) for (let x = 0; x < oc.width; x += gap) if (d[(y * oc.width + x) * 4 + 3] > 130) out.push({ tx: r.left - hr.left + x, ty: r.top - hr.top + y, c: col, wi });
      });
      return out;
    }
    function build() {
      const pts = sample(); const step = Math.max(1, Math.ceil(pts.length / (innerWidth < 700 ? 2600 : 5200)));
      G = []; P = [];
      for (let i = 0; i < pts.length; i += step) {
        const q = pts[i], a = Math.random() * 6.283, rad = 120 + Math.random() * Math.max(W, Hh) * 0.6;
        // start scattered around the hero, nearer for the first words
        const sx = q.tx + Math.cos(a) * rad, sy = q.ty + Math.sin(a) * rad * 0.7;
        P.push({ sx, sy, x: sx, y: sy, tx: q.tx, ty: q.ty, c: q.c, s: (innerWidth < 700 ? 1.6 : 2.2) + Math.random() * 1.2, d: q.wi * 0.07 + Math.random() * 0.28, sw: (Math.random() - 0.5) * 2.4 });
      }
      G = P.filter(() => Math.random() < 0.06);
    }
    const ease = (k) => 1 - Math.pow(1 - k, 4);
    const DUR = 0.85;
    function frame(now) {
      raf = 0; if (disposed) return;
      const t = (now - t0) / 1000; ctx.clearRect(0, 0, W, Hh);
      if (phase === 1) {
        let allIn = true;
        for (const p of P) {
          const k = Math.max(0, Math.min(1, (t - p.d) / DUR)); if (k < 1) allIn = false; const e = ease(k);
          const swirl = Math.sin(k * Math.PI) * 60 * p.sw;
          p.x = p.sx + (p.tx - p.sx) * e + swirl * (1 - e); p.y = p.sy + (p.ty - p.sy) * e - Math.sin(k * Math.PI) * 30;
          ctx.globalAlpha = 0.25 + 0.75 * Math.min(1, k * 2.5); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s);
        }
        ctx.globalAlpha = 1;
        if (allIn) { phase = 2; t0 = now; h1.classList.remove('hpx-hide'); h1.classList.add('hpx-in'); clearTimeout(safety); }
      } else if (phase === 2) { // particles dissolve into the real text
        const k = Math.min(1, t / 0.45);
        ctx.globalAlpha = 1 - k; for (const p of P) { ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s); } ctx.globalAlpha = 1;
        if (k >= 1) { phase = 3; t0 = now; P = []; }
      } else if (phase === 3) { // forever after: soft glints travel over the letters
        for (let i = 0; i < G.length; i++) {
          const g = G[i], k = ((t * 0.35 + i * 0.137) % 1); const a = Math.sin(k * Math.PI);
          if (a < 0.05) continue; const r = 1 + a * 2.2;
          ctx.globalAlpha = a * 0.55; ctx.fillStyle = '#ff6b76'; ctx.beginPath(); ctx.arc(g.tx + 1, g.ty + 1, r, 0, 6.283); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (visible) raf = requestAnimationFrame(frame);
    }
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf && phase) { raf = requestAnimationFrame(frame); } }, { threshold: 0 }); io.observe(h1);
    let rz = 0; const onR = () => { clearTimeout(rz); rz = setTimeout(() => { size(); if (phase === 3) { const pts = sample(); G = pts.filter(() => Math.random() < 0.012); } }, 150); };
    window.addEventListener('resize', onR);
    fontWait.then(() => { if (disposed) return; size(); build(); phase = 1; t0 = performance.now(); raf = requestAnimationFrame(frame); });
    return () => { disposed = true; clearTimeout(safety); cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', onR); cv.remove(); h1.classList.remove('hpx-hide'); };
  }
  /* ---------- Hero FX: spotlight, 3D depth parallax, scroll zoom-out; homepage section reveal ---------- */
  function mountHeroFx(host) {
    const hero = host.closest('.hx-hero'); if (!hero) return () => {};
    const stopPx = heroParticles(hero);
    const copy = hero.querySelector('.hx-copy'), vis = hero.querySelector('.hx-vis');
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer: fine)').matches;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, sp = 0, alive = true;
    const pm = (e) => { const r = hero.getBoundingClientRect(); hero.style.setProperty('--sx', (e.clientX - r.left) + 'px'); hero.style.setProperty('--sy', (e.clientY - r.top) + 'px'); tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5; hero.classList.add('hx-lit'); kick(); };
    const pl = () => { tx = ty = 0; hero.classList.remove('hx-lit'); kick(); };
    const sc = () => { sp = Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / (hero.offsetHeight * 0.9))); kick(); };
    function kick() { if (!raf && alive) raf = requestAnimationFrame(tick); }
    function tick() {
      raf = 0; cx += (tx - cx) * 0.09; cy += (ty - cy) * 0.09;
      if (vis) vis.style.transform = `perspective(1400px) rotateY(${(cx * 10).toFixed(2)}deg) rotateX(${(-cy * 8).toFixed(2)}deg) translate3d(${(cx * 14).toFixed(1)}px, ${(cy * 10 + sp * -60).toFixed(1)}px, 0) scale(${(1 - sp * 0.12).toFixed(3)})`;
      if (copy) { copy.style.transform = `translate3d(${(cx * -10).toFixed(1)}px, ${(sp * 90).toFixed(1)}px, 0)`; copy.style.opacity = (1 - sp * 1.1).toFixed(3); }
      hero.style.setProperty('--hp', sp.toFixed(3));
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) kick();
    }
    if (!rm) { if (fine) { hero.addEventListener('pointermove', pm); hero.addEventListener('pointerleave', pl); } window.addEventListener('scroll', sc, { passive: true }); }
    // homepage sections open like cards
    const secs = [...document.querySelectorAll('.bl-page > section:not(.hx-hero)')].filter((x) => x.offsetHeight < innerHeight * 2.2);
    secs.forEach((x) => x.classList.add('sx-open'));
    let r2 = 0; const rv = () => { r2 = 0; secs.forEach((x) => { const b = x.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (innerHeight - b.top) / (innerHeight * 0.55))); x.style.setProperty('--op', p.toFixed(3)); }); };
    const rs = () => { if (!r2) r2 = requestAnimationFrame(rv); };
    if (!rm) { window.addEventListener('scroll', rs, { passive: true }); rv(); } else secs.forEach((x) => x.style.setProperty('--op', 1));
    return () => { stopPx(); alive = false; cancelAnimationFrame(raf); cancelAnimationFrame(r2); hero.removeEventListener('pointermove', pm); hero.removeEventListener('pointerleave', pl); window.removeEventListener('scroll', sc); window.removeEventListener('scroll', rs); secs.forEach((x) => { x.classList.remove('sx-open'); x.style.removeProperty('--op'); }); if (vis) vis.style.transform = ''; if (copy) { copy.style.transform = ''; copy.style.opacity = ''; } };
  }


  /* ---------- Desert road CTA: sand grains gather into the headline, Apply now rises from the sand and keeps pulling sand in ---------- */
  function mountSandCta(host) {
    const txt = host.querySelector('.prc-h'), btn = host.querySelector('.prc-btn');
    if (!txt || !btn) return () => {};
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* headline and Apply button show at once (no slow particle build-up) */
    if (true) { host.classList.add('prc-on', 'prc-btn-on'); return () => {}; }
    const cv = document.createElement('canvas'); cv.className = 'prc-cv'; host.appendChild(cv);
    const ctx = cv.getContext('2d');
    const SAND = ['#F6D9A8', '#EEC488', '#E2A964', '#FFF0D2', '#D9934E'];
    let W = 0, H = 0, dpr = 1, G = [], A = [], raf = 0, visible = false, started = false, disposed = false;
    let phase = 0, t0 = 0, last = performance.now(), sv = 0, lastY = scrollY, glow = 0;
    const fine = matchMedia('(pointer: fine)').matches;
    function size() {
      const r = host.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function targets() {
      // draw the headline off-screen with the same font and wrapping, then sample its pixels
      const hr = host.getBoundingClientRect(), r = txt.getBoundingClientRect(), cs = getComputedStyle(txt);
      const fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight) || fs * 1.04;
      const oc = document.createElement('canvas'); oc.width = Math.ceil(r.width) + 4; oc.height = Math.ceil(r.height) + 8;
      const o = oc.getContext('2d'); o.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`; o.textBaseline = 'alphabetic'; o.fillStyle = '#000';
      if ('letterSpacing' in o) o.letterSpacing = cs.letterSpacing;
      const words = txt.textContent.trim().split(/\s+/), lines = []; let line = '';
      words.forEach((w) => { const t = line ? line + ' ' + w : w; if (o.measureText(t).width > r.width + 1 && line) { lines.push(line); line = w; } else line = t; });
      if (line) lines.push(line);
      lines.forEach((l, i) => o.fillText(l, 0, i * lh + fs * 0.86 + (lh - fs) / 2));
      const d = o.getImageData(0, 0, oc.width, oc.height).data, gap = 2, pts = [];
      for (let y = 0; y < oc.height; y += gap) for (let x = 0; x < oc.width; x += gap) if (d[(y * oc.width + x) * 4 + 3] > 140) pts.push([r.left - hr.left + x, r.top - hr.top + y]);
      return pts;
    }
    function build() {
      const pts = targets(); G = [];
      const step = Math.max(1, Math.ceil(pts.length / 5200));
      for (let i = 0; i < pts.length; i += step) {
        const [tx, ty] = pts[i];
        // grains start in the dunes along the bottom, nearest dune first
        const sx = tx + (Math.random() - 0.5) * W * 0.5, sy = H - Math.random() * H * 0.18;
        G.push({ sx, sy, x: sx, y: sy, tx, ty, d: (tx / W) * 0.55 + Math.random() * 0.45, c: SAND[(Math.random() * SAND.length) | 0], s: 1.3 + Math.random() * 1.5, wob: Math.random() * 6.28 });
      }
    }
    function bc() { const h = host.getBoundingClientRect(), b = btn.getBoundingClientRect(); return { x: b.left - h.left + b.width / 2, y: b.top - h.top + b.height / 2, w: b.width, h: b.height }; }
    function spawnAttract(n) {
      for (let i = 0; i < n; i++) {
        const edge = Math.random();
        const x = edge < 0.7 ? Math.random() * W : (edge < 0.85 ? 0 : W), y = edge < 0.7 ? H * (0.55 + Math.random() * 0.45) : H * (0.4 + Math.random() * 0.6);
        A.push({ x, y, vx: (Math.random() - 0.5) * 0.4, vy: -Math.random() * 0.4, c: SAND[(Math.random() * SAND.length) | 0], s: 0.8 + Math.random() * 1.4, life: 1 });
      }
    }
    function burst() { // grains thrown up when the button breaks out of the sand
      const b = bc();
      for (let i = 0; i < 140; i++) { const a = -Math.PI * (0.1 + Math.random() * 0.8); const sp = 1.5 + Math.random() * 4.5; A.push({ x: b.x + (Math.random() - 0.5) * b.w, y: b.y + b.h * 0.6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c: SAND[(Math.random() * SAND.length) | 0], s: 1 + Math.random() * 1.6, life: 1, free: 1 }); }
    }
    const ease = (k) => 1 - Math.pow(1 - k, 3);
    function frame(now) {
      raf = 0; if (disposed) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, W, H);
      const t = (now - t0) / 1000;
      if (phase === 1) { // grains fly in to form the words
        let done = true; const fade = Math.max(0, Math.min(1, (t - 2.5) / 0.7));
        if (t > 2.3 && !host.classList.contains('prc-on')) host.classList.add('prc-on');
        ctx.globalAlpha = 1 - fade;
        for (const g of G) {
          let k = Math.max(0, Math.min(1, (t - g.d * 1.1) / 1.25)); if (k < 1) done = false; const e = ease(k);
          const arc = Math.sin(k * Math.PI) * 40 * (1 - g.d);
          g.x = g.sx + (g.tx - g.sx) * e + Math.sin(g.wob + t * 6) * (1 - e) * 3; g.y = g.sy + (g.ty - g.sy) * e - arc;
          ctx.fillStyle = g.c; ctx.fillRect(g.x, g.y, g.s, g.s);
          if (k > 0 && k < 1 && (g.wob > 5.6)) { ctx.fillStyle = 'rgba(255,236,200,.5)'; ctx.fillRect(g.x - 1, g.y - 1, g.s + 2, g.s + 2); }
        }
        ctx.globalAlpha = 1;
        if (done && fade >= 1) { phase = 2; t0 = now; G = []; host.classList.add('prc-btn-on'); setTimeout(() => { if (!disposed) burst(); }, 180); }
      }
      if (phase >= 2) { // the button keeps pulling sand towards itself; scrolling makes the pull stronger
        sv *= Math.pow(0.04, dt); glow += ((Math.min(1, sv / 25)) - glow) * Math.min(1, dt * 6);
        host.style.setProperty('--gl', glow.toFixed(3));
        const rate = 18 + glow * 140; spawnAttract(Math.floor(rate * dt + Math.random()));
        const b = bc();
        for (let i = A.length - 1; i >= 0; i--) {
          const p = A[i];
          if (p.free) { p.vy += 9 * dt; p.x += p.vx; p.y += p.vy; p.life -= dt * 0.9; }
          else {
            const dx = b.x - p.x, dy = b.y - p.y, dist = Math.hypot(dx, dy) || 1, f = (0.9 + glow * 2.4) * Math.min(3, 160 / dist);
            p.vx = p.vx * 0.94 + (dx / dist) * f * 0.6 - (dy / dist) * 0.35; p.vy = p.vy * 0.94 + (dy / dist) * f * 0.6 + (dx / dist) * 0.35;
            p.x += p.vx; p.y += p.vy;
            if (dist < b.h * 0.55) p.life -= dt * 6;
          }
          if (p.life <= 0 || p.y > H + 10 || p.x < -10 || p.x > W + 10) { A.splice(i, 1); continue; }
          ctx.globalAlpha = Math.min(1, p.life * 1.4); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s);
        }
        ctx.globalAlpha = 1;
        if (A.length > 900) A.splice(0, A.length - 900);
      }
      if (visible) raf = requestAnimationFrame(frame);
    }
    function start() {
      if (started) return; started = true; size();
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (disposed) return; build(); phase = 1; t0 = performance.now(); if (!raf) raf = requestAnimationFrame(frame); });
    }
    const io = new IntersectionObserver((es) => {
      es.forEach((en) => { visible = en.isIntersecting; if (visible && en.intersectionRatio > 0.45) start(); if (visible && started && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
    }, { threshold: [0, 0.45, 0.7] });
    io.observe(host);
    const onScroll = () => { sv += Math.abs(scrollY - lastY); lastY = scrollY; };
    window.addEventListener('scroll', onScroll, { passive: true });
    // magnetic: the button leans towards a nearby pointer
    const pm = (e) => { const b = btn.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2), d = Math.hypot(dx, dy); const k = d < 220 ? (1 - d / 220) * 0.35 : 0; btn.style.setProperty('--mx', (dx * k).toFixed(1) + 'px'); btn.style.setProperty('--my', (dy * k).toFixed(1) + 'px'); };
    const pl = () => { btn.style.setProperty('--mx', '0px'); btn.style.setProperty('--my', '0px'); };
    if (fine) { host.addEventListener('pointermove', pm); host.addEventListener('pointerleave', pl); }
    let rz = 0; const onResize = () => { clearTimeout(rz); rz = setTimeout(() => { size(); if (phase === 1) build(); }, 150); };
    window.addEventListener('resize', onResize);
    return () => { disposed = true; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize); host.removeEventListener('pointermove', pm); host.removeEventListener('pointerleave', pl); cv.remove(); };
  }
  window.__mount3d = window.__mount3d || {};
  Object.assign(window.__mount3d, { herofx: mountHeroFx, svcdir: mountDir, faqtabs: mountFaq, sand: mountSand, sandcta: mountSandCta });
  if (window.__scan3d) window.__scan3d();
})();
