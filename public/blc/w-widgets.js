/* Brightlink — floating widgets: plane back-to-top (left) and setup cost calculator (right). */
(function () {
  const WA = 'https://wa.me/971566556645';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (n) => Math.round(n).toLocaleString('en-US');

  /* ---------- Back to top: progress ring + plane take-off ---------- */
  function backTop() {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'w-top notranslate'; b.setAttribute('aria-label', 'Back to top');
    b.innerHTML = `<svg class="w-ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" class="w-ring-bg"/><circle cx="32" cy="32" r="29" class="w-ring-fg" pathLength="1"/></svg>
      <span class="w-trail" aria-hidden="true"></span>
      <svg class="w-plane" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5c.9 0 1.6.9 1.6 2.1v5.6l7.4 4.6v2.1l-7.4-2.3v4.6l2 1.6v1.7L12 20.4l-3.6 1.1v-1.7l2-1.6v-4.6L3 15.9v-2.1l7.4-4.6V3.6c0-1.2.7-2.1 1.6-2.1Z"/></svg>
      <span class="w-tip">Back to top</span>`;
    document.body.appendChild(b);
    const fg = b.querySelector('.w-ring-fg');
    let raf = 0;
    const upd = () => { raf = 0; const h = document.documentElement.scrollHeight - innerHeight, p = h > 0 ? Math.min(1, scrollY / h) : 0; fg.style.strokeDashoffset = (1 - p).toFixed(4); b.classList.toggle('on', scrollY > innerHeight * 0.6); };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd();
    b.addEventListener('click', () => {
      if (b.classList.contains('fly')) return;
      b.classList.add('fly');
      setTimeout(() => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }), RM ? 0 : 260);
      setTimeout(() => b.classList.remove('fly'), 1500);
    });
  }

  /* ---------- Cost calculator ---------- */
  const JUR = [
    { id: 'dxb-ml', n: 'Dubai Mainland', g: 'Mainland', p: 14999, note: 'Trade anywhere in the UAE' },
    { id: 'dxb-fz', n: 'Dubai Free Zone', g: 'Free zone', p: 12500, note: 'DMCC, Meydan, DSO and more' },
    { id: 'shj', n: 'Sharjah Free Zone', g: 'Free zone', p: 5750, note: 'Cost-effective for startups' },
    { id: 'rak', n: 'RAK Free Zone', g: 'Free zone', p: 6000, note: 'RAKEZ licences' },
    { id: 'ajm', n: 'Ajman Free Zone', g: 'Free zone', p: 5500, note: 'Lowest-priced licence' },
    { id: 'fuj', n: 'Fujairah Free Zone', g: 'Free zone', p: 5570, note: 'Flexible, good for trading' },
    { id: 'off', n: 'Offshore (RAK ICC / JAFZA)', g: 'Offshore', p: 6000, note: 'No visas, international only', noVisa: true }
  ];
  // ESTIMATES — replace with Brightlink's real prices before going live.
  const VISA = 3950;
  const ADD = [
    { id: 'bank', n: 'Corporate bank account assistance', p: 2500 },
    { id: 'vat', n: 'VAT / corporate tax registration', p: 1500 },
    { id: 'pro', n: 'PRO services (12 months)', p: 6000 },
    { id: 'office', n: 'Office / Ejari support', p: 4500 }
  ];
  function calc() {
    const st = { j: 0, visas: 1, add: new Set(['bank']) };
    const tab = document.createElement('button');
    tab.type = 'button'; tab.className = 'w-calc-tab notranslate'; tab.setAttribute('aria-label', 'Open cost calculator');
    tab.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M8.5 7h7M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15v2.5"/></svg><span>Cost calculator</span>`;
    const panel = document.createElement('aside');
    panel.className = 'w-calc'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Business setup cost calculator');
    panel.innerHTML = `<div class="wc-head"><div><span class="wc-kick">INSTANT ESTIMATE</span><b>Business setup cost</b></div><button type="button" class="wc-x" aria-label="Close calculator">✕</button></div>
      <div class="wc-body">
        <label class="wc-lab">1 · Jurisdiction</label>
        <div class="wc-jur">${JUR.map((j, i) => `<button type="button" class="wc-j${i ? '' : ' on'}" data-i="${i}"><span><b>${j.n}</b><small>${j.note}</small></span><i>AED ${fmt(j.p)}</i></button>`).join('')}</div>
        <label class="wc-lab">2 · Residence visas <small class="wc-vnote"></small></label>
        <div class="wc-step"><button type="button" class="wc-m" aria-label="Fewer visas">−</button><output class="wc-v">1</output><button type="button" class="wc-p" aria-label="More visas">+</button><span class="wc-vs">investor / employee visas</span></div>
        <label class="wc-lab">3 · Add-ons</label>
        <div class="wc-add">${ADD.map((a) => `<label class="wc-a"><input type="checkbox" value="${a.id}"${a.id === 'bank' ? ' checked' : ''}><span class="wc-box"></span><span class="wc-an">${a.n}</span><i>+${fmt(a.p)}</i></label>`).join('')}</div>
      </div>
      <div class="wc-foot">
        <div class="wc-lines"></div>
        <div class="wc-tot"><span>Estimated total</span><b>AED <span class="wc-num">0</span></b></div>
        <a class="wc-apply" href="/portal/apply">Apply now for this setup <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
        <a class="wc-go" target="_blank" rel="noopener" href="${WA}">Get my exact quote <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
        <p class="wc-fine">Starting prices. Your final quote depends on activity and approvals — free consultation.</p>
      </div>`;
    const scrim = document.createElement('div'); scrim.className = 'w-scrim';
    document.body.append(tab, scrim, panel);
    const num = panel.querySelector('.wc-num'), lines = panel.querySelector('.wc-lines'), out = panel.querySelector('.wc-v'), go = panel.querySelector('.wc-go'), vnote = panel.querySelector('.wc-vnote');
    let shown = 0, anim = 0;
    function render() {
      const j = JUR[st.j]; if (j.noVisa) st.visas = 0;
      out.textContent = st.visas; panel.classList.toggle('novisa', !!j.noVisa); vnote.textContent = j.noVisa ? '— not available offshore' : `AED ${fmt(VISA)} each`;
      const rows = [[j.n + ' licence', j.p]];
      if (st.visas) rows.push([`${st.visas} residence visa${st.visas > 1 ? 's' : ''}`, st.visas * VISA]);
      ADD.forEach((a) => { if (st.add.has(a.id)) rows.push([a.n, a.p]); });
      const total = rows.reduce((s, r) => s + r[1], 0);
      lines.innerHTML = rows.map(([n, v]) => `<div><span>${n}</span><b>${fmt(v)}</b></div>`).join('');
      const from = shown, t0 = performance.now(), D = RM ? 1 : 650; cancelAnimationFrame(anim);
      const step = (now) => { const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3); shown = from + (total - from) * e; num.textContent = fmt(shown); if (k < 1) anim = requestAnimationFrame(step); };
      anim = requestAnimationFrame(step);
      num.parentElement.classList.remove('bump'); void num.offsetWidth; num.parentElement.classList.add('bump');
      const msg = `Hi Brightlink, I used your cost calculator:\n• ${rows.map(([n, v]) => `${n}: AED ${fmt(v)}`).join('\n• ')}\nEstimated total: AED ${fmt(total)}\nPlease send me an exact quote.`;
      go.href = WA + '?text=' + encodeURIComponent(msg);
      // Apply now opens the application for the chosen setup, with this estimate
      const SVC = { 'Mainland': 'dubai-mainland-company-formation', 'Free zone': 'free-zone-company-formation', 'Offshore': 'offshore-company-formation-in-uae' };
      panel.querySelector('.wc-apply').href = '/portal/apply?service=' + encodeURIComponent(SVC[j.g] || 'dubai-mainland-company-formation') + '&estimate=' + Math.round(total) + '&note=' + encodeURIComponent(rows.map(([n]) => n).join(', '));
    }
    panel.querySelectorAll('.wc-j').forEach((b) => b.addEventListener('click', () => { panel.querySelectorAll('.wc-j').forEach((x) => x.classList.toggle('on', x === b)); st.j = +b.dataset.i; if (!JUR[st.j].noVisa && !st.visas) st.visas = 1; render(); }));
    panel.querySelector('.wc-m').addEventListener('click', () => { if (JUR[st.j].noVisa) return; st.visas = Math.max(0, st.visas - 1); render(); });
    panel.querySelector('.wc-p').addEventListener('click', () => { if (JUR[st.j].noVisa) return; st.visas = Math.min(20, st.visas + 1); render(); });
    panel.querySelectorAll('.wc-a input').forEach((c) => c.addEventListener('change', () => { c.checked ? st.add.add(c.value) : st.add.delete(c.value); render(); }));
    const open = (v) => { document.documentElement.classList.toggle('wc-open', v); tab.setAttribute('aria-expanded', v); if (v) { render(); setTimeout(() => panel.querySelector('.wc-j.on').focus({ preventScroll: true }), 350); } };
    tab.addEventListener('click', () => open(true));
    panel.querySelector('.wc-x').addEventListener('click', () => open(false));
    scrim.addEventListener('click', () => open(false));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
    window.__openCalc = () => open(true);
  }

  function init() { backTop(); calc(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
