/* Brightlink — 3D team ring. Drag / swipe / arrows / dots; auto-rotates while in view. */
(function () {
  // ▼ Replace names, roles and photo paths with your real team.
  const TEAM = [
    { name: 'Mohammed Bilal Saleem', role: 'Chairman & Founder', tag: 'Leadership', langs: ['English', 'Arabic', 'Urdu'], photo: '/wp-content/ext/propertyvisadubai.com/wp-content/uploads/2025/07/Bilal-saleem.jpg' },
    { name: 'Muhammad Anas', role: 'Managing Partner', tag: 'Leadership', langs: ['English', 'Urdu', 'Arabic'], photo: '/wp-content/ext/propertyvisadubai.com/wp-content/uploads/2025/07/Anas.jpeg' },
    { name: 'Aziza Kamilova', role: 'Director Operations', tag: 'Operations', langs: ['English', 'Russian', 'Uzbek'], photo: '/wp-content/ext/propertyvisadubai.com/wp-content/uploads/2025/07/Aziza-Kamilova.jpeg' },
    { name: 'Faizan Riaz', role: 'Director Operations', tag: 'Operations', langs: ['English', 'Urdu'], photo: '/wp-content/uploads/2026/09/faizan-riaz.webp' },
    { name: 'Haroon Saleem', role: 'Policy & Planning Manager', tag: 'Planning', langs: ['English', 'Urdu'], photo: '/wp-content/uploads/2025/08/Haroon-Saleem.jpg' },
    { name: 'Ali Hassan', role: 'Public Relations Manager', tag: 'Government services', langs: ['English', 'Arabic', 'Urdu'], photo: '/wp-content/uploads/2026/09/ali-hassan.webp' },
    { name: 'Dana Saleh', role: 'Customer Service Manager', tag: 'Client care', langs: ['English', 'Arabic'], photo: '/wp-content/uploads/2026/09/dana-saleh.webp' },
    { name: 'Zarina Khan', role: 'Human Resource Manager', tag: 'People', langs: ['English', 'Hindi', 'Urdu'], photo: '/wp-content/uploads/2026/09/zarina-khan.webp' },
    { name: 'Olga Kulish', role: 'Project Manager', tag: 'Projects', langs: ['English', 'Russian', 'Ukrainian'], photo: '/wp-content/ext/propertyvisadubai.com/wp-content/uploads/2025/07/Olga-Kulish.jpeg' },
    { name: 'Abbas Raza', role: 'Public Relations Executive', tag: 'Government services', langs: ['English', 'Urdu', 'Arabic'], photo: '/wp-content/ext/propertyvisadubai.com/wp-content/uploads/2025/07/Abbas.jpg' },
    { name: 'Hajra Ali', role: 'Accountant', tag: 'Finance', langs: ['English', 'Urdu'], photo: '/wp-content/ext/propertyvisadubai.com/wp-content/uploads/2025/07/Hajra-Khan-e1718029913516-1.jpeg' }
  ];
  const GRADS = ['linear-gradient(150deg,#EB2433,#8D0C16)', 'linear-gradient(150deg,#4a3f43,#141012)', 'linear-gradient(150deg,#ff8a93,#C4121F)'];
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function mountTeam(host) {
    const advisor = host.getAttribute('data-photo') || '';
    const N = TEAM.length;
    host.innerHTML = `<div class="ta" tabindex="0" aria-roledescription="carousel" aria-label="Our team">
      <div class="ta-glow"></div><div class="ta-stage"></div><div class="ta-floor"></div>
      <div class="ta-ui"><span class="ta-count"><b>01</b> / ${String(N).padStart(2, '0')}</span>
        <div class="ta-bar"><i></i></div>
        <button class="ta-btn ta-prev" type="button" aria-label="Previous team member"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg></button>
        <button class="ta-btn ta-next" type="button" aria-label="Next team member"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button></div></div>`;
    const ta = host.querySelector('.ta'), stage = host.querySelector('.ta-stage'), bar = host.querySelector('.ta-bar i'), countB = host.querySelector('.ta-count b');
    const cards = TEAM.map((m, i) => {
      const photo = m.photo === '@advisor' ? advisor : (m.photo && m.photo.startsWith('img-') ? ((window.__BLIMG || {})[m.photo] || '') : m.photo);
      const el = document.createElement('article'); el.className = 'ta-card'; el.style.setProperty('--g', GRADS[i % 3]);
      el.innerHTML = `<div class="ta-media">${photo ? `<img src="${photo}" alt="${esc(m.role)}" draggable="false">` : `<span class="ta-ph" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0"/></svg></span>`}</div>
        <span class="ta-tag">${esc(m.tag)}</span><span class="ta-shine"></span>
        <div class="ta-body"><span class="ta-role">${esc(m.role)}</span><b>${esc(m.name)}</b><div class="ta-langs">${m.langs.map((l) => `<i>${esc(l)}</i>`).join('')}</div>
          <a class="ta-cta" href="https://wa.me/971566556645" target="_blank" rel="noopener">Talk to ${m.name === '[NAME]' ? 'this advisor' : esc(m.name.split(' ')[0])} <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>`;
      el.addEventListener('click', (e) => { if (moved) { e.preventDefault(); return; } const d = delta(i); if (Math.abs(d) > 0.5) { e.preventDefault(); goTo(i); } });
      el.addEventListener('pointermove', (e) => { if (Math.abs(delta(i)) > 0.5 || coarse) return; const r = el.getBoundingClientRect(); el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); el.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3)); });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0); });
      stage.appendChild(el); return el;
    });
    const coarse = matchMedia('(pointer: coarse)').matches;
    let cw = 300, gap = 260, pos = 0, target = 0, drag = null, moved = false, raf = 0, last = performance.now(), visible = false, idle = 0, disposed = false;
    const mod = (v, n) => ((v % n) + n) % n;
    const delta = (i) => mod(i - pos + N / 2, N) - N / 2;
    function size() {
      const w = ta.clientWidth; const mob = w < 640;
      cw = mob ? Math.min(300, w * 0.68) : Math.max(250, Math.min(330, w * 0.25));
      gap = mob ? cw * 0.74 : cw * 0.96;
      ta.style.setProperty('--cw', cw + 'px'); ta.style.setProperty('--chh', (cw * 1.32) + 'px'); kick();
    }
    function goTo(i) { const cur = Math.round(target); let d = i - mod(cur, N); if (d > N / 2) d -= N; if (d < -N / 2) d += N; target = cur + d; idle = 0; kick(); }
    function step(dir) { target = Math.round(target) + dir; idle = 0; kick(); }
    host.querySelector('.ta-prev').addEventListener('click', () => step(-1));
    host.querySelector('.ta-next').addEventListener('click', () => step(1));
    ta.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
    ta.addEventListener('pointerdown', (e) => { if (e.target.closest('.ta-btn')) return; drag = { x: e.clientX, t: target, lx: e.clientX, lt: performance.now(), v: 0 }; moved = false; });
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
    function onMove(e) { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) moved = true; target = drag.t - dx / gap; const now = performance.now(); drag.v = -(e.clientX - drag.lx) / gap / Math.max(1, now - drag.lt) * 1000; drag.lx = e.clientX; drag.lt = now; idle = 0; kick(); }
    function onUp() { if (!drag) return; target = Math.round(target + Math.max(-2, Math.min(2, drag.v * 0.18))); drag = null; idle = 0; kick(); setTimeout(() => { moved = false; }, 0); }
    function render() {
      const f = mod(Math.round(pos), N);
      cards.forEach((c, i) => {
        const d = delta(i), a = Math.abs(d);
        if (a > 3.2) { c.style.visibility = 'hidden'; return; }
        c.style.visibility = 'visible';
        const x = Math.sign(d) * (a <= 1 ? a * gap : gap + (a - 1) * gap * 0.82);
        const z = -Math.pow(a, 1.15) * 150, ry = -Math.max(-2.2, Math.min(2.2, d)) * 15;
        c.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${(a * a * 6).toFixed(1)}px,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateX(calc(var(--my,0) * -8deg)) rotateY(calc(var(--mx,0) * 10deg))`;
        c.style.zIndex = 100 - Math.round(a * 10);
        c.style.opacity = a > 2.4 ? Math.max(0, (3.2 - a) / 0.8).toFixed(3) : 1;
        c.classList.toggle('on', a < 0.5);
      });
      countB.textContent = String(f + 1).padStart(2, '0');
      bar.style.transform = `scaleX(${((f + 1) / N).toFixed(3)})`;
    }
    function kick() { if (!raf && !disposed) raf = requestAnimationFrame(loop); }
    function loop(now) {
      raf = 0; const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!drag && visible && !matchMedia('(prefers-reduced-motion: reduce)').matches && !ta.matches(':hover')) { idle += dt; if (idle > 4) { idle = 0; step(1); } }
      pos += (target - pos) * (drag ? 0.4 : Math.min(1, dt * 7)); if (Math.abs(target - pos) < 0.001) pos = target;
      render();
      if (pos !== target || drag || visible) kick();
    }
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) { last = performance.now(); kick(); } }, { threshold: 0.2 }); io.observe(ta);
    const ro = new ResizeObserver(size); ro.observe(ta);
    size(); render();
    return function dispose() { disposed = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
  }

  // 3D pointer tilt for cards across the site
  function tiltInit() {
    if (matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cur = null;
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest('.bl-card, .bl-pass, .fr-box');
      if (cur && cur !== el) { cur.style.transform = ''; cur.style.transition = ''; }
      cur = el; if (!el) return;
      const r = el.getBoundingClientRect(); const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      el.style.transition = 'transform .12s ease-out, box-shadow .5s';
      el.style.transform = `perspective(900px) rotateX(${(-ny * 9).toFixed(2)}deg) rotateY(${(nx * 11).toFixed(2)}deg) translateY(-8px) translateZ(10px)`;
    }, { passive: true });
  }

  window.__mount3d = window.__mount3d || {};
  window.__mount3d.team = mountTeam;
  tiltInit();
  if (window.__scan3d) window.__scan3d();
})();
