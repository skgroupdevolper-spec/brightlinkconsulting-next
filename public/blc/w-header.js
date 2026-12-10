/* Brightlink — header: language translator (Google Translate, 130+ languages) and stroke-written logo. */
(function () {
  /* ---------------- Languages ---------------- */
  // the website's own languages: each one has its own pages (/ar/…, /ru/…); English has no prefix
  const LANGS = [['en','English','English'],['ar','Arabic','العربية'],['ur','Urdu','اردو'],['hi','Hindi','हिन्दी'],['fr','French','Français'],['ru','Russian','Русский'],['zh','Chinese','中文'],['de','German','Deutsch'],['es','Spanish','Español'],['fa','Persian','فارسی'],['tr','Turkish','Türkçe'],['it','Italian','Italiano'],['pt','Portuguese','Português'],['bn','Bengali','বাংলা'],['nl','Dutch','Nederlands'],['pl','Polish','Polski'],['id','Indonesian','Bahasa Indonesia'],['ja','Japanese','日本語'],['ko','Korean','한국어'],['uk','Ukrainian','Українська'],['kk','Kazakh','Қазақша']];
  const SEEN = new Set(); const L = LANGS.filter(([c]) => !SEEN.has(c) && SEEN.add(c));
  const TOP = 12;
  const GLOBE = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>';
  const CODES = LANGS.map((l) => l[0]);
  const pm = location.pathname.match(/^\/([a-z]{2})(?=\/|$)/);
  let cur = pm && CODES.indexOf(pm[1]) > 0 ? pm[1] : 'en';
  // an older Google Translate choice must not translate the page again on top
  try { if (/googtrans=/.test(document.cookie)) { const d = location.hostname; ['', '; domain=' + d, '; domain=.' + d.replace(/^www\./, '')].forEach((dm) => { document.cookie = 'googtrans=; path=/' + dm + '; expires=Thu, 01 Jan 1970 00:00:00 GMT'; }); } } catch (e) {}
  let gtLoading = null;
  function loadGT() {
    if (gtLoading) return gtLoading;
    gtLoading = new Promise((res, rej) => {
      const box = document.createElement('div'); box.id = 'google_translate_element'; box.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(box);
      window.__gtInit = function () { try { new google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'google_translate_element'); } catch (e) { rej(e); } let n = 0; const iv = setInterval(() => { const c = document.querySelector('select.goog-te-combo'); if (c && c.options.length > 1) { clearInterval(iv); res(c); } else if (++n > 120) { clearInterval(iv); rej(new Error('timeout')); } }, 100); };
      const s = document.createElement('script'); s.src = 'https://translate.google.com/translate_a/element.js?cb=__gtInit'; s.onerror = () => rej(new Error('blocked')); document.head.appendChild(s);
    });
    return gtLoading;
  }
  function setCookie(v) { const d = location.hostname; ['', '; domain=' + d, '; domain=.' + d.replace(/^www\./, '')].forEach((dm) => { document.cookie = 'googtrans=' + v + '; path=/' + dm + (v ? '' : '; expires=Thu, 01 Jan 1970 00:00:00 GMT'); }); }
  function translate(code, ui) {
    cur = code; paint(ui);
    const rest = location.pathname.replace(/^\/[a-z]{2}(?=\/|$)/, (m) => (CODES.indexOf(m.slice(1)) > 0 ? '' : m)) || '/';
    location.href = (code === 'en' ? '' : '/' + code) + (rest.charAt(0) === '/' ? rest : '/' + rest) + location.search + location.hash;
  }
  function short(code) { return code.split('-')[0].toUpperCase().slice(0, 3); }
  function paint(ui) { ui.querySelector('.lg-code').textContent = short(cur); ui.querySelectorAll('.lg-it').forEach((b) => b.classList.toggle('on', b.dataset.c === cur)); }
  function mountLang(host) {
    const item = ([c, en, nat]) => `<button type="button" class="lg-it" data-c="${c}" data-q="${(en + ' ' + nat + ' ' + c).toLowerCase()}"><b>${nat}</b><small>${en}</small></button>`;
    host.innerHTML = `<div class="lg notranslate" translate="no"><button type="button" class="lg-btn" aria-haspopup="true" aria-expanded="false" aria-label="Change language">${GLOBE}<span class="lg-code">EN</span><svg class="lg-car" aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m6 9 6 6 6-6"/></svg></button>
      <div class="lg-pop" role="dialog" aria-label="Choose language"><div class="lg-head"><b>Choose language</b><small>${L.length} languages</small></div>
        <label class="lg-search">${GLOBE}<input type="search" placeholder="Search language…" aria-label="Search language"></label>
        <div class="lg-list">${L.map(item).join('')}</div>
        <p class="lg-note" hidden>Translation needs an internet connection.</p></div></div>`;
    const ui = host.firstElementChild, btn = ui.querySelector('.lg-btn'), inp = ui.querySelector('input');
    const open = (v) => { ui.classList.toggle('open', v); btn.setAttribute('aria-expanded', v); if (v) { setTimeout(() => inp.focus(), 50); } };
    btn.addEventListener('click', (e) => { e.stopPropagation(); open(!ui.classList.contains('open')); });
    ui.querySelector('.lg-pop').addEventListener('click', (e) => { e.stopPropagation(); const it = e.target.closest('.lg-it'); if (it) { translate(it.dataset.c, ui); open(false); } });
    const out = () => open(false); document.addEventListener('click', out);
    const esc = (e) => { if (e.key === 'Escape') open(false); }; document.addEventListener('keydown', esc);
    inp.addEventListener('input', () => { const q = inp.value.trim().toLowerCase(); ui.querySelectorAll('.lg-it').forEach((b) => { b.hidden = q && !b.dataset.q.includes(q); }); ui.querySelectorAll('.lg-cap').forEach((c) => { c.hidden = !!q; }); });
    paint(ui);
    // (pages in other languages come translated from the server)
    return () => { document.removeEventListener('click', out); document.removeEventListener('keydown', esc); };
  }

  /* ---------------- Stroke-written wordmark (Unbounded) ---------------- */
  const WORD = 'Brightlink', NS = 'http://www.w3.org/2000/svg';
  let measure = null;
  function getMeasure() {
    if (measure) return measure;
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:1200px;height:200px');
    const t = document.createElementNS(NS, 'text'); t.setAttribute('x', 0); t.setAttribute('y', 100); t.setAttribute('font-family', 'Unbounded, Geist, sans-serif'); t.setAttribute('font-weight', 700); t.setAttribute('font-size', 100); t.setAttribute('letter-spacing', -4);
    t.textContent = 'Brıghtlınk'; svg.appendChild(t); document.body.appendChild(svg);
    const pos = [...WORD].map((_, i) => { const ex = t.getExtentOfChar(i); return { x: t.getStartPositionOfChar(i).x, w: ex.width, top: ex.y }; });
    const bb = t.getBBox(); svg.remove();
    let xh = 58; try { const c = document.createElement('canvas').getContext('2d'); c.font = '700 100px Unbounded, Geist, sans-serif'; xh = c.measureText('ı').actualBoundingBoxAscent || 58; } catch (e) {}
    measure = { pos, w: bb.width, top: bb.y, h: bb.height, xh };
    return measure;
  }
  function buildWm(el) {
    if (el.__wm) return; el.__wm = true;
    const m = getMeasure(), pad = 6, top = Math.min(m.top, 100 - m.xh - 30) - pad, H = 100 + 28 - top, W = m.w + pad * 2;
    const letters = [...'Brıghtlınk'].map((ch, i) => `<text class="wm-l" x="${(m.pos[i].x + pad).toFixed(1)}" y="100" style="--i:${i}">${ch}</text>`).join('');
    const dots = [2, 7].map((i, k) => { const p = m.pos[i]; return `<circle class="wm-dot" style="--k:${k}" cx="${(p.x + pad + p.w / 2).toFixed(1)}" cy="${(100 - m.xh - 13).toFixed(1)}" r="10.5"/>`; }).join('');
    el.innerHTML = `<svg class="wm-svg" viewBox="0 ${top.toFixed(1)} ${W.toFixed(1)} ${H.toFixed(1)}" style="height:${(H / 100).toFixed(3)}em;width:auto" role="img" aria-label="Brightlink"><g class="wm-g">${letters}</g>${dots}<rect class="wm-sweep" x="-60" y="${top}" width="40" height="${H}"/></svg>`;
    el.classList.add('wm-on', 'notranslate'); el.setAttribute('translate', 'no');
    el.__inkT = el.textContent;
    const svg = el.firstElementChild;
    const play = () => { svg.classList.remove('wm-play'); void svg.getBoundingClientRect(); svg.classList.add('wm-play'); };
    play();
    const a = el.closest('a, .bl-logo-full'); if (a && !a.__wmh) { a.__wmh = true; a.addEventListener('mouseenter', () => { if (svg.classList.contains('wm-ready')) play(); }); }
    setTimeout(() => svg.classList.add('wm-ready'), 2600);
  }
  function scan() { document.querySelectorAll('.bl-wm:not(.wm-on)').forEach(buildWm); }
  function init() {
    const go = () => { scan(); let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 40); }).observe(document.body, { childList: true, subtree: true }); };
    const f = document.fonts && document.fonts.load ? document.fonts.load('700 100px Unbounded') : Promise.resolve();
    Promise.race([f, new Promise((r) => setTimeout(r, 1500))]).then(go, go);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  const hs = () => document.documentElement.classList.toggle('hd-scrolled', scrollY > 30); addEventListener('scroll', hs, { passive: true }); hs();

  window.__mount3d = window.__mount3d || {};
  window.__mount3d.lang = mountLang;
  if (window.__scan3d) window.__scan3d();
})();

/* FAQs and other accordions: opening one closes the others in the same list */
(function () {
  if (window.__blAcc) return; window.__blAcc = 1;
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (!d || d.tagName !== 'DETAILS' || !d.open || d.classList.contains('lg-toc') || d.hasAttribute('data-multi')) return;
    var p = d.parentElement; if (!p) return;
    [].forEach.call(p.children, function (x) { if (x !== d && x.tagName === 'DETAILS' && x.open && !x.classList.contains('lg-toc')) x.open = false; });
  }, true);
})();

/* Two-column sections: when one column is much shorter (a heading, an intro, a summary card or a calculator result),
   it stays in view while the long column scrolls past. Desktop only. */
(function () {
  if (window.__blStk) return; window.__blStk = 1;
  var SKIP = 'header,footer,nav,.blc-hero,.hx,.sh-hero,.rv-sec,.blc-cta-s,.hp-tree,.rdp-top,.mm,.dk,.ft-g,[data-nostick]';
  function vis(e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).position !== 'absolute' && getComputedStyle(e).position !== 'fixed'; }
  function run() {
    var wide = innerWidth >= 1024;
    [].forEach.call(document.querySelectorAll('.bl-stk'), function (e) { e.classList.remove('bl-stk'); e.parentElement && e.parentElement.classList.remove('bl-stk-p'); });
    if (!wide) return;
    var box = document.querySelector('main,#dc-root') || document.body;
    [].forEach.call(box.querySelectorAll('div,section,form'), function (p) {
      if (p.closest(SKIP)) return;
      var cs = getComputedStyle(p); if (cs.display !== 'grid' && cs.display !== 'flex') return;
      if (cs.display === 'flex' && cs.flexDirection.indexOf('column') === 0) return;
      var k = [].filter.call(p.children, vis); if (k.length !== 2) return;
      var a = k[0].getBoundingClientRect(), b = k[1].getBoundingClientRect();
      if (Math.abs(a.top - b.top) > 40 || a.right > b.left + 10) return;               /* side by side only */
      if (a.width < 220 || b.width < 220) return;
      var s = a.height < b.height ? k[0] : k[1], l = s === k[0] ? b : a, sh = Math.min(a.height, b.height);
      if (l.height < 700 || sh > l.height * 0.62 || sh > innerHeight - 140) return;      /* worth it, and it fits on screen */
      if (s.querySelector('.bl-stk') || s.closest('.bl-stk')) return;
      p.classList.add('bl-stk-p'); s.classList.add('bl-stk');
    });
  }
  var t; function later() { clearTimeout(t); t = setTimeout(run, 400); }
  if (document.readyState === 'complete') setTimeout(run, 1200); else addEventListener('load', function () { setTimeout(run, 1200); });
  addEventListener('resize', later);
})();

/* Long question lists show the first 6, then "Show all N questions" */
(function () {
  if (window.__blMore) return; window.__blMore = 1;
  function run() {
    var seen = [];
    [].forEach.call(document.querySelectorAll('details'), function (d) {
      var p = d.parentElement; if (!p || seen.indexOf(p) >= 0 || p.closest('.lg-toc,.hp-tree,[data-nomore]') || p.querySelector(':scope > .bl-more')) return; seen.push(p);
      var list = [].filter.call(p.children, function (x) { return x.tagName === 'DETAILS' && !x.classList.contains('lg-toc'); });
      if (list.length < 9) return;
      list.slice(6).forEach(function (x) { x.classList.add('bl-more-h'); });
      var b = document.createElement('button'); b.type = 'button'; b.className = 'bl-more';
      b.innerHTML = 'Show all ' + list.length + ' questions <span aria-hidden="true">↓</span>';
      b.addEventListener('click', function () { list.forEach(function (x) { x.classList.remove('bl-more-h'); }); b.remove(); });
      p.appendChild(b);
    });
  }
  if (document.readyState === 'complete') setTimeout(run, 900); else addEventListener('load', function () { setTimeout(run, 900); });
})();

/* Enquiry forms that open WhatsApp (data-wa): checks the fields, then builds the message from the labels */
(function () {
  if (window.__blWaf) return; window.__blWaf = 1;
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f.matches || !f.matches('form[data-wa]')) return; e.preventDefault();
    var bad = null, lines = [f.getAttribute('data-wa')];
    [].forEach.call(f.querySelectorAll('input,select,textarea'), function (x) {
      var v = (x.value || '').trim(), ok = !x.required || (v && (x.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)));
      x.classList.toggle('bad', !ok); if (!ok && !bad) bad = x;
      var l = x.closest('label'), t = l && l.querySelector('span') ? l.querySelector('span').textContent : x.name;
      if (v) lines.push(t + ': ' + v);
    });
    if (bad) { bad.focus(); return; }
    window.open('https://wa.me/971566556645?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });
})();
