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

  /* ---------- Cost calculator: the visa fee calculators (fvc.js), loaded when first needed ---------- */
  function loadFvc(cb) {
    if (window.FVC) return cb();
    let sc = document.querySelector('script[data-fvc-js]');
    if (!sc) {
      const me = document.querySelector('script[src*="/blc/w-widgets.js"]'), v = me && /[?&]v=([^&]+)/.exec(me.src);
      sc = document.createElement('script'); sc.src = '/blc/fvc.js' + (v ? '?v=' + v[1] : ''); sc.setAttribute('data-fvc-js', ''); document.head.appendChild(sc);
    }
    sc.addEventListener('load', () => cb());
    sc.addEventListener('error', () => { const b = document.querySelector('.w-calc .wc-fvc'); if (b) b.innerHTML = '<p class="wc-load">Could not load the calculator. <a href="/golden-visa-cost-calculator/">Open the calculator page</a></p>'; });
  }
  function calc() {
    const tab = document.createElement('button');
    tab.type = 'button'; tab.className = 'w-calc-tab notranslate'; tab.setAttribute('aria-label', 'Open cost calculator');
    tab.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M8.5 7h7M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15v2.5"/></svg><span>Cost calculator</span>`;
    const panel = document.createElement('aside');
    panel.className = 'w-calc'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Cost calculator');
    panel.innerHTML = `<div class="wc-head"><div><span class="wc-kick">INSTANT ESTIMATE</span><b>Cost calculator</b></div><button type="button" class="wc-x" aria-label="Close calculator">✕</button></div><div class="wc-body wc-fvc"></div>`;
    const scrim = document.createElement('div'); scrim.className = 'w-scrim';
    document.body.append(tab, scrim, panel);
    const body = panel.querySelector('.wc-fvc');
    let ready = false;
    const open = (v) => {
      document.documentElement.classList.toggle('wc-open', v); tab.setAttribute('aria-expanded', v);
      if (v && !ready) { ready = true; body.innerHTML = '<p class="wc-load">Loading…</p>'; loadFvc(() => window.FVC.dock(body)); }
    };
    tab.addEventListener('click', () => open(true));
    panel.querySelector('.wc-x').addEventListener('click', () => open(false));
    scrim.addEventListener('click', () => open(false));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
    window.__openCalc = () => open(true);
    // pages with their own visa calculator get it on the page too
    const pathCalc = /visa|golden|medical|emirates-id|famil|dependent|marriage-and-birth|labor|iloe|domestic|dld-trustee|mortgage-registration|property-valuation|gift-hiba|driving-license|change-of-status/.test(location.pathname);
    if (!pathCalc) {
      const pre = () => loadFvc(() => {});
      addEventListener('load', () => { if ('requestIdleCallback' in window) requestIdleCallback(pre, { timeout: 4000 }); else setTimeout(pre, 2500); });
    }
    if (/visa|golden|medical|emirates-id|famil|dependent|marriage-and-birth|labor|iloe|domestic|dld-trustee|mortgage-registration|property-valuation|gift-hiba|driving-license|change-of-status/.test(location.pathname)) {
      loadFvc(() => {});
    }
  }

  function init() { backTop(); calc(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
