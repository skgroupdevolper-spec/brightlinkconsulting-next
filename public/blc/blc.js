/* Brightlink — small helpers for the finished pages: phone menu, blog filter, reading progress, reveal on scroll */
(function () {
  var d = document;
  // blog: filter the articles by category and by words typed in the search box (works on whichever copy the page engine shows)
  var bsCat = '', bsQ = '';
  function bsRun() {
    var words = bsQ.toLowerCase().split(/\s+/).filter(Boolean), n = 0;
    [].forEach.call(d.querySelectorAll('.blc-post-card'), function (card) {
      if (!card.__q) card.__q = card.textContent.toLowerCase();
      var ok = (!bsCat || (' ' + card.getAttribute('data-cats') + ' ').indexOf(' ' + bsCat + ' ') > -1) && words.every(function (w) { return card.__q.indexOf(w) > -1; });
      card.hidden = !ok; if (ok) n++;
    });
    [].forEach.call(d.querySelectorAll('.bs-count b'), function (b) { b.textContent = n; });
    [].forEach.call(d.querySelectorAll('.bs-none'), function (p) { p.hidden = n > 0; });
    [].forEach.call(d.querySelectorAll('.bs-x'), function (x) { x.hidden = !bsQ; });
    lmApply();
  }
  // blog list: 15 guides first, then "Load more"
  var LM_STEP = 15, lmN = LM_STEP;
  function lmApply() {
    [].forEach.call(d.querySelectorAll('.blc-post-grid'), function (g) {
      var vis = [].filter.call(g.querySelectorAll(':scope>.blc-post-card'), function (c) { return !c.hidden; });
      vis.forEach(function (c, i) { c.classList.toggle('lm-hid', i >= lmN); });
      [].forEach.call(g.querySelectorAll(':scope>.blc-post-card[hidden]'), function (c) { c.classList.remove('lm-hid'); });
      var w = g.nextElementSibling && g.nextElementSibling.classList.contains('lm-wrap') ? g.nextElementSibling : null;
      if (!w) { w = d.createElement('div'); w.className = 'lm-wrap'; w.setAttribute('data-keep', '1'); w.innerHTML = '<button type="button" class="lm-btn">Load more guides <small></small></button>'; g.parentNode.insertBefore(w, g.nextSibling); w.querySelector('button').addEventListener('click', function () { lmN += LM_STEP; lmApply(); }); }
      var left = vis.length - lmN; w.hidden = left <= 0; w.querySelector('small').textContent = left > 0 ? '(' + left + ' more)' : '';
    });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', lmApply); else lmApply();
  addEventListener('load', function () { lmApply(); setTimeout(lmApply, 800); setTimeout(lmApply, 2500); });
  if ('MutationObserver' in window) { var lmT = 0; new MutationObserver(function (ms) { if (!ms.some(function (m) { return m.target.closest && m.target.closest('.blc-post-grid'); })) return; clearTimeout(lmT); lmT = setTimeout(lmApply, 60); }).observe(d.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); }
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.blc-chips button');
    if (b) { lmN = LM_STEP; bsCat = b.getAttribute('data-cat') || ''; [].forEach.call(b.parentNode.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); }); bsRun(); }
    if (e.target.closest && e.target.closest('.bs-x')) { bsQ = ''; [].forEach.call(d.querySelectorAll('.bs-in'), function (i) { i.value = ''; }); bsRun(); }
  });
  d.addEventListener('input', function (e) { if (e.target.classList && e.target.classList.contains('bs-in')) { lmN = LM_STEP; bsQ = e.target.value; bsRun(); } });
  // the page engine can redraw the blog list; keep what the reader typed or picked
  if (d.querySelector('.bs-in') && 'MutationObserver' in window) {
    var bsT = 0;
    new MutationObserver(function () {
      if (!bsQ && !bsCat) return;
      clearTimeout(bsT);
      bsT = setTimeout(function () {
        var stale = false;
        [].forEach.call(d.querySelectorAll('.bs-in'), function (i) { if (i.value !== bsQ) { i.value = bsQ; stale = true; } });
        [].forEach.call(d.querySelectorAll('.blc-chips button'), function (x) { var on = (x.getAttribute('data-cat') || '') === bsCat; if (x.classList.contains('on') !== on) { x.classList.toggle('on', on); stale = true; } });
        if (stale) bsRun();
      }, 30);
    }).observe(d.body, { childList: true, subtree: true });
  }
  // service pages: document checklist — taxes on/off and a ready counter
  function dfCount(box) {
    var vis = [].filter.call(box.querySelectorAll('.df-list li'), function (li) { return !li.hidden; });
    var ok = vis.filter(function (li) { return li.querySelector('input').checked; }).length;
    box.querySelector('.df-n').textContent = ok; box.querySelector('.df-all').textContent = vis.length;
    box.querySelector('.df-prog u').style.width = (vis.length ? ok / vis.length * 100 : 0) + '%';
  }
  [].forEach.call(d.querySelectorAll('.df-box'), dfCount);
  d.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.df-t'); if (!t) return;
    var box = t.closest('.df-box'), on = !t.classList.contains('on');
    t.classList.toggle('on', on); t.setAttribute('aria-pressed', on);
    [].forEach.call(box.querySelectorAll('.df-list li[data-t="' + t.getAttribute('data-t') + '"]'), function (li) { li.hidden = !on; });
    dfCount(box);
  });
  d.addEventListener('change', function (e) { var box = e.target.closest && e.target.closest('.df-box'); if (box) dfCount(box); });
  // reading progress bar at the top
  var bar = d.querySelector('.bl-progbar');
  if (bar) {
    var upd = function () {
      var h = d.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
    };
    addEventListener('scroll', upd, { passive: true });
    upd();
  }
  // things that appear while scrolling (the template's .bl-rv)
  var rv = d.querySelectorAll('.bl-rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in', 'bl-in', 'is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px 12% 0px' });
    [].forEach.call(rv, function (el) { io.observe(el); });
  }
  // phone menu (the template's menu button)
  var btn = d.querySelector('header [aria-label*="menu" i], header .bl-burger, header button[aria-expanded]');
  var menu = d.querySelector('.bl-mmenu, .bl-mobile-menu, header .bl-mm');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.style.display = open ? '' : 'none';
      d.documentElement.classList.toggle('blc-menu-open', open);
    });
  }
})();
/* phone menu of the content pages (the main pages use the template's own engine) */
(function () {
  var d = document;
  var panel = d.querySelector('.blc-mpanel');
  if (!panel) return;
  function set(open) {
    panel.hidden = !open;
    d.documentElement.style.overflow = open ? 'hidden' : '';
    [].forEach.call(d.querySelectorAll('header button[aria-label="Open menu"]'), function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var l = b.getAttribute('aria-label') || '';
    // by place, not by label (labels are translated on other languages)
    if (b.matches('header .bl-burger') || l === 'Open menu') { e.preventDefault(); set(panel.hidden); }
    else if (panel.contains(b) && (l === 'Close menu' || b === panel.querySelector('button'))) { e.preventDefault(); set(false); }
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) set(false); });
})();
/* v3: directory filter + search, newsletter, floating buttons, 404 search */
(function () {
  var d = document;
  function toast(t) {
    var el = d.querySelector('.blc-toast');
    if (!el) { el = d.createElement('div'); el.className = 'blc-toast'; el.setAttribute('role', 'status'); d.body.appendChild(el); }
    el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 3200);
  }
  // directories (all services / golden visa / visas …): tabs + live search
  function dirFilter(dir) {
    var on = dir.querySelector('.blc-dtabs button.on'), g = on ? on.getAttribute('data-g') : '';
    var inp = dir.querySelector('.blc-dsearch input'), q = inp ? inp.value.trim().toLowerCase() : '';
    var n = 0;
    [].forEach.call(dir.querySelectorAll('.blc-dcard'), function (c) {
      var ok = (!g || c.getAttribute('data-g') === g) && (!q || q.split(/\s+/).every(function (w) { return (c.getAttribute('data-q') || '').indexOf(w) >= 0; }));
      c.hidden = !ok; if (ok) n++;
    });
    var none = dir.querySelector('.blc-dnone'); if (none) none.hidden = n > 0;
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('.blc-dtabs button');
    if (b) {
      var dir = b.closest('.blc-dir');
      [].forEach.call(dir.querySelectorAll('.blc-dtabs button'), function (x) { x.classList.toggle('on', x === b); });
      dirFilter(dir); return;
    }
    // footer newsletter (#subscribe)
    var s = e.target.closest('a[href="#subscribe"]');
    if (s) {
      e.preventDefault();
      var f = s.closest('form'), inp = f && f.querySelector('input[type=email]');
      var v = inp ? inp.value.trim() : '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { toast('Please enter a valid email address'); if (inp) inp.focus(); return; }
      fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: v }) })
        .then(function (r) { toast(r.ok ? 'Thank you — you are subscribed!' : 'Could not subscribe right now, please try again'); if (r.ok) inp.value = ''; })
        .catch(function () { toast('Could not subscribe right now, please try again'); });
      return;
    }
    var t = e.target.closest('a[href="#top"]');
    if (t) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  // promotion pop-up (set in the admin: Pop-up)
  (function () {
    if (/^\/(portal|admin)/.test(location.pathname)) return;
    var KEY = 'blc-popup-closed';
    function esc(x) { return String(x || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    fetch('/api/popup').then(function (r) { return r.json(); }).then(function (p) {
      if (!p || !p.enabled) return;
      var path = location.pathname.replace(/^\/[a-z]{2}(?=\/)/, '') || '/';
      if (p.showOn === 'home' && path !== '/') return;
      if (p.showOn === 'services' && !/^\/(services|business-setup|golden-visa)/.test(path)) return;
      try { var t = +localStorage.getItem(KEY) || 0; if (t && Date.now() - t < (p.everyDays || 0) * 864e5) return; if (sessionStorage.getItem(KEY)) return; } catch (e) {}
      var shown = false;
      function show() {
        if (shown) return; shown = true;
        var w = d.createElement('div'); w.className = 'blc-pop'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', p.title || 'Offer');
        w.innerHTML = '<div class="blc-pop-bg"></div><div class="blc-pop-box">' + (p.image ? '<div class="blc-pop-img"><img src="' + esc(p.image) + '" alt=""></div>' : '') +
          '<div class="blc-pop-b"><button type="button" class="blc-pop-x" aria-label="Close">×</button>' + (p.badge ? '<span class="blc-pop-k">' + esc(p.badge) + '</span>' : '') +
          '<b class="blc-pop-t">' + esc(p.title) + '</b><p>' + esc(p.text) + '</p><div class="blc-pop-btns">' +
          (p.button ? '<a class="blc-btn" href="' + esc(p.link || '/contact-us/') + '">' + esc(p.button) + '</a>' : '') +
          (p.button2 ? '<a class="blc-btn blc-btn-2" href="' + esc(p.link2 || '#') + '"' + (/^https?:/.test(p.link2 || '') ? ' target="_blank" rel="noopener"' : '') + '>' + esc(p.button2) + '</a>' : '') +
          '</div><button type="button" class="blc-pop-no">No thanks</button></div></div>';
        d.body.appendChild(w);
        requestAnimationFrame(function () { w.classList.add('on'); });
        function close() { w.classList.remove('on'); setTimeout(function () { w.remove(); }, 400); try { localStorage.setItem(KEY, String(Date.now())); sessionStorage.setItem(KEY, '1'); } catch (e) {} }
        w.addEventListener('click', function (e) { if (e.target.closest('.blc-pop-x,.blc-pop-no,.blc-pop-bg')) close(); else if (e.target.closest('a')) { try { localStorage.setItem(KEY, String(Date.now())); } catch (er) {} } });
        d.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); d.removeEventListener('keydown', k); } });
      }
      var ms = Math.max(0, (p.delaySec || 0) * 1000);
      if (p.trigger === 'scroll') {
        addEventListener('scroll', function f() { if (scrollY > (d.documentElement.scrollHeight - innerHeight) * .5) { removeEventListener('scroll', f); show(); } }, { passive: true });
      } else if (p.trigger === 'exit' && !matchMedia('(pointer: coarse)').matches) {
        d.addEventListener('mouseout', function f(e) { if (!e.relatedTarget && e.clientY < 10) { d.removeEventListener('mouseout', f); show(); } });
      } else setTimeout(show, ms);
    }).catch(function () {});
  })();

  // glossary: search, family filter and A–Z
  (function () {
    var q = d.getElementById('gs-q'); if (!q) return;
    var items = [].slice.call(d.querySelectorAll('.gs-item')), letters = [].slice.call(d.querySelectorAll('.gs-letter')), cat = '';
    function run() {
      var v = q.value.trim().toLowerCase(), n = 0;
      items.forEach(function (it) { var ok = (!cat || it.getAttribute('data-cat') === cat) && (!v || v.split(/\s+/).every(function (w) { return it.getAttribute('data-q').indexOf(w) >= 0; })); it.hidden = !ok; if (ok) n++; });
      letters.forEach(function (L) { var any = L.querySelector('.gs-item:not([hidden])'); L.hidden = !any; var a = d.querySelector('.gs-az a[href="#' + L.id + '"]'); if (a) a.classList.toggle('off', !any); });
      d.getElementById('gs-n').textContent = n; d.querySelector('.gs-none').hidden = n > 0;
    }
    q.addEventListener('input', run);
    [].forEach.call(d.querySelectorAll('.gs-tabs button'), function (b) { b.addEventListener('click', function () { cat = b.getAttribute('data-cat'); [].forEach.call(d.querySelectorAll('.gs-tabs button'), function (x) { x.classList.toggle('on', x === b); }); run(); }); });
  })();

  // mega menu: the family under the pointer shows its pages
  function mmTab(btn) {
    var mm = btn.closest('.mm'); if (!mm) return;
    var k = btn.getAttribute('data-tab');
    [].forEach.call(mm.querySelectorAll('.mm-tab'), function (b) { b.classList.toggle('on', b === btn); });
    [].forEach.call(mm.querySelectorAll('.mm-pane'), function (p) { p.classList.toggle('on', p.getAttribute('data-pane') === k); });
  }
  d.addEventListener('pointerover', function (e) { var b = e.target.closest && e.target.closest('.mm-tab'); if (b && !b.classList.contains('on')) mmTab(b); });
  d.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.mm-tab'); if (b) { e.preventDefault(); mmTab(b); } });

  // any "Apply" link drawn by the page script: the application form
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a || a.closest('.blc-mega,footer nav')) return;
    var t = (a.textContent || '').trim();
    if (/^apply\b/i.test(t) && !/portal\/apply|app\./.test(a.getAttribute('href') || '')) {
      e.preventDefault(); e.stopPropagation();
      location.href = '/portal/apply';
    }
  }, true);
  d.addEventListener('submit', function (e) {
    var f = e.target; var a = f.querySelector && f.querySelector('a[href="#subscribe"]');
    if (a) { e.preventDefault(); a.click(); }
  });
  d.addEventListener('input', function (e) {
    var dir = e.target.closest && e.target.closest('.blc-dir');
    if (dir && e.target.matches('.blc-dsearch input')) dirFilter(dir);
  });
  // ---- soft interface sounds (Web Audio, no files). Off with the speaker button; remembered. ----
  var SND = (function () {
    var ctx = null, on = true;
    try { on = localStorage.getItem('blc-sound') !== 'off'; } catch (e) {}
    function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } } return ctx; }
    function note(freq, at, dur, vol, type, q) {
      if (!on || !unlocked) return;
      var c = ac(); if (!c) return;
      var t = c.currentTime + (at || 0), o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
      o2.type = 'sine'; o2.frequency.setValueAtTime(freq * 2.01, t);
      f.type = 'lowpass'; f.frequency.setValueAtTime(q || 2600, t);
      var g2 = c.createGain(); g2.gain.value = 0.25;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(c.destination);
      o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
    }
    function tone(f1, f2, dur, vol, type) { note(f1, 0, dur, vol, type); }
    var unlocked = false, lastHover = 0;
    addEventListener('pointerdown', function () { unlocked = true; var c = ac(); if (c && c.state === 'suspended') c.resume(); }, { once: true, capture: true });
    return {
      hover: function () { var n = performance.now(); if (n - lastHover < 140) return; lastHover = n; note(2093, 0, 0.07, 0.008, 'sine', 4000); },
      click: function () { note(784, 0, 0.18, 0.05, 'sine', 2200); note(1175, 0.045, 0.22, 0.03, 'sine', 2600); },
      open: function () { note(659, 0, 0.35, 0.05, 'triangle', 2400); note(988, 0.08, 0.35, 0.04, 'triangle', 2600); note(1319, 0.16, 0.5, 0.035, 'sine', 3000); },
      get on() { return on; },
      toggle: function () { on = !on; try { localStorage.setItem('blc-sound', on ? 'on' : 'off'); } catch (e) {} if (on) { unlocked = true; this.click(); } return on; }
    };
  })();
  // (interface sounds removed: they added nothing for visitors)

  // ---- the side dock: one glass capsule with the website's own icons ----
  function dock() {
    if (d.querySelector('.blc-dock')) return;
    var lp = (location.pathname.match(/^\/[a-z]{2}(?=\/)/) || [''])[0];
    function ic(p, sw) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.9) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
    var I = {
      calc: ic('<rect x="4.5" y="2.5" width="15" height="19" rx="3.5"/><path d="M8 7h8"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M8.5 18.3h.01M12 18.3h.01"/><path d="M15.5 14.5v4"/>'),
      wa: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
      chat: ic('<path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 19.5l1.3-4.6A7.5 7.5 0 1 1 20 11.5Z"/><path d="M12 8.2l.9 1.9 1.9.9-1.9.9-.9 1.9-.9-1.9-1.9-.9 1.9-.9Z"/>'),
      star: ic('<path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z"/>'),
      user: ic('<circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 20c.9-3.6 3.7-5.6 7.2-5.6s6.3 2 7.2 5.6"/>'),
      snd: ic('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
      mute: ic('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>')
    };
    var w = d.createElement('nav'); w.className = 'blc-dock notranslate'; w.setAttribute('aria-label', 'Quick actions');
    w.innerHTML =
      '<button type="button" class="blc-dock-btn is-main" data-tip="Setup cost calculator" aria-label="Setup cost calculator"><span class="blc-pulse"></span>' + I.calc + '</button>' +
      '<span class="blc-dock-sep"></span>' +
      '<a class="blc-dock-btn is-wa" data-tip="WhatsApp us" href="https://wa.me/971566556645" target="_blank" rel="noopener" aria-label="WhatsApp us">' + I.wa + '</a>' +
      '<button type="button" class="blc-dock-btn is-chat" data-tip="Ask an advisor" aria-label="Ask an advisor"><span class="blc-ava"><img src="/wp-content/uploads/2026/09/cropped-brightlink-consulting-web-icon-192x192.png" alt="" width="30" height="30"></span><span class="blc-dock-live"></span><span class="blc-ava-hi" aria-hidden="true">Hi! Need help?</span></button>' +
      '<button type="button" class="blc-dock-btn nv-search-btn is-search" data-tip="Search the site" aria-label="Search the site"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></button>' +
      '<a class="blc-dock-btn" data-tip="Rate us on Google" href="https://g.page/r/CdQ9UxY-AOkxEAE/review" target="_blank" rel="noopener" aria-label="Rate us on Google">' + I.star + '</a>' +
      '<a class="blc-dock-btn" data-tip="Client portal" href="/portal" aria-label="Client portal">' + I.user + '</a>' +
      '';
    d.body.appendChild(w);
    d.documentElement.classList.add('blc-has-dock');
    w.querySelector('.is-main').addEventListener('click', function () {
      var t = d.querySelector('.w-calc-tab'); if (t) t.click(); else location.href = lp + (/golden|visa|residen|famil|depend|invest|retire/i.test(location.pathname) ? '/golden-visa-cost-calculator/' : '/business-setup-cost-calculator-dubai/');
    });
    w.querySelector('.is-chat').addEventListener('click', function () {
      var c = d.getElementById('chatBtn'); if (c) c.click(); else window.open('https://wa.me/971566556645', '_blank', 'noopener');
    });
  }
  if (!/^\/(portal|admin)/.test(location.pathname)) (d.readyState === 'loading' ? d.addEventListener('DOMContentLoaded', dock) : dock());

  // two columns: the shorter one stays in view beside the longer one
  function sticky() {
    [].forEach.call(d.querySelectorAll('.blc-cols-2'), function (row) {
      var c = [].filter.call(row.children, function (x) { return x.classList.contains('blc-col'); });
      if (c.length !== 2) return;
      c.forEach(function (x) { x.classList.remove('blc-stick'); });
      if (innerWidth < 901) return;
      var a = c[0].offsetHeight, b = c[1].offsetHeight, s = a < b ? c[0] : c[1], sh = Math.min(a, b), lg = Math.max(a, b);
      if (lg - sh > 80 && sh < innerHeight - 150) s.classList.add('blc-stick');
    });
  }
  addEventListener('load', sticky); addEventListener('resize', function () { clearTimeout(sticky._t); sticky._t = setTimeout(sticky, 200); });

  // cards light up where the pointer is, tilt a little; buttons lean towards the pointer; banners glow after it
  if (!matchMedia('(pointer: coarse)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    d.addEventListener('pointermove', function (e) {
      var c = e.target.closest && e.target.closest('.blc-card,.blc-colcard,.blc-colphoto,.blc-dcard,.blc-hub-t,.nf-tile');
      if (c) {
        var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty('--sx', x + 'px'); c.style.setProperty('--sy', y + 'px');
        if (!c.closest('.blc-dgrid')) {
          var rx = ((y / r.height) - .5) * -6, ry = ((x / r.width) - .5) * 6;
          c.classList.add('blc-tilt'); c.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-6px)';
        }
      }
      var b = e.target.closest && e.target.closest('.blc-sec .blc-btn,.blc-cta-band .blc-btn'); if (b && b.closest('header')) b = null;
      if (b) { var q = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - q.left - q.width / 2) * .18).toFixed(1) + 'px,' + ((e.clientY - q.top - q.height / 2) * .25 - 3).toFixed(1) + 'px)'; }
      var band = e.target.closest && e.target.closest('.blc-cta-band');
      if (band) { var g = band.getBoundingClientRect(); band.style.setProperty('--mx', (e.clientX - g.left) + 'px'); band.style.setProperty('--my', (e.clientY - g.top) + 'px'); }
    }, { passive: true });
    d.addEventListener('pointerout', function (e) {
      var c = e.target.closest && e.target.closest('.blc-tilt');
      if (c && !c.contains(e.relatedTarget)) c.style.transform = '';
      var b = e.target.closest && e.target.closest('.blc-btn');
      if (b && !b.contains(e.relatedTarget)) b.style.transform = '';
    });
  }

  // numbers count up when they come into view (data-count="5000")
  (function () {
    var els = [].slice.call(d.querySelectorAll('[data-count]'));
    if (!els.length || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var io3 = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        io3.unobserve(en.target);
        var el = en.target, to = parseFloat(el.getAttribute('data-count')) || 0, dec = (String(el.getAttribute('data-count')).split('.')[1] || '').length, t0 = performance.now(), dur = 1600;
        (function step(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (k < 1) requestAnimationFrame(step); })(t0);
      });
    }, { threshold: .4 });
    els.forEach(function (el) { el.textContent = '0'; io3.observe(el); });
  })();

  // numbered steps light up one after another as they come into view
  d.documentElement.classList.add('blc-js');
  (function () {
    var steps = [].slice.call(d.querySelectorAll('.blc-step'));
    if (!steps.length || !('IntersectionObserver' in window)) { steps.forEach(function (x) { x.classList.add('on'); }); return; }
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        /* light every step up to this one, in order (never a later tick before an earlier one) */
        var grid = en.target.parentElement, all = [].filter.call(grid.children, function (c) { return c.classList.contains('blc-step'); }), k = all.indexOf(en.target);
        var q = grid.__q || (grid.__q = { n: 0, t: 0 });
        all.slice(0, k + 1).forEach(function (x) { if (!x.classList.contains('on') && !x.__qd) { x.__qd = 1; io2.unobserve(x); setTimeout(function () { x.classList.add('on'); }, q.n++ * 120); } });
        clearTimeout(q.t); q.t = setTimeout(function () { q.n = 0; }, 400);
      });
    }, { rootMargin: '0px 0px 12% 0px' });
    steps.forEach(function (x) { io2.observe(x); });
  })();

  // the header fits on one line in every language: smaller steps until nothing overlaps
  var fitW = -1, fitL = '';
  function fitHeader(force) {
    var nav = d.querySelector('header nav[aria-label="Main"]'); if (!nav) return;
    /* already fitted for this width and language: nothing to measure again (a phone's toolbar changing the height is not a new width) */
    var lg = d.documentElement.lang + (d.fonts && d.fonts.status); if (force !== true && innerWidth === fitW && lg === fitL) return; fitW = innerWidth; fitL = lg;
    var links = nav.querySelector('.bl-nav'), logo = nav.firstElementChild, right = nav.lastElementChild;
    d.documentElement.classList.remove('nav-fold');
    if (!links || getComputedStyle(links).display === 'none') { d.documentElement.classList.remove('hfit-1', 'hfit-2', 'hfit-3', 'hfit-4', 'hfit-5', 'hfit-6', 'hfit-7'); return; }
    function bad() {
      var L = logo.getBoundingClientRect(), N = links.getBoundingClientRect(), R = right.getBoundingClientRect();
      var last = links.lastElementChild ? links.lastElementChild.getBoundingClientRect() : N, first = links.firstElementChild ? links.firstElementChild.getBoundingClientRect() : N;
      var tall = [].some.call(links.querySelectorAll(':scope>a,:scope>.bl-dd>a'), function (a) { return a.getBoundingClientRect().height > 46; });
      var rtl = getComputedStyle(nav).direction === 'rtl';
      // nothing may run off the screen either (the Apply button in longer languages)
      var out = [].some.call(nav.querySelectorAll(':scope>*,:scope>div:last-child>*'), function (c) { var r = c.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth + 1); }) || (getComputedStyle(nav).direction !== 'rtl' && nav.scrollWidth > nav.clientWidth + 6); /* in right-to-left pages the hidden drop-down panel inflates scrollWidth, so only the real items are checked there */
      return (rtl ? (first.right > L.left + 1 || last.left < R.right - 1) : (first.left < L.right - 1 || last.right > R.left + 1)) || tall || out;
    }
    var h = d.documentElement;
    /* Arabic, Urdu and Persian: keep the full menu on desktop and shrink it a few more steps before folding it into the burger */
    var rtlLang = /^(ar|ur|fa)/.test(d.documentElement.lang || '') || getComputedStyle(nav).direction === 'rtl';
    var maxK = links.classList.contains("nv2") ? 7 : 2; /* every language gets the extra shrink steps before folding */
    // each try changes a class on the whole page (the browser lays the whole page out again), so: start from the size that
    // fitted last time and only check it and the one before it; classes change only where they differ
    function setK(k) { for (var j = 1; j <= 7; j++) { var on = j === k || (k > 4 && j === 4); if (h.classList.contains('hfit-' + j) !== on) h.classList.toggle('hfit-' + j, on); } }
    var k0 = fitHeader.k;
    if (k0 != null && k0 <= maxK) {
      setK(k0);
      if (!bad()) { if (k0 === 0) return; setK(k0 - 1); if (bad()) { setK(k0); return; } }
    }
    for (var k = 0; k <= maxK; k++) {
      setK(k);
      if (!bad()) { fitHeader.k = k; return; }
    }
    fitHeader.k = null;
    // still too long for one line: the menu folds into the burger button (as on tablets)
    h.classList.remove('hfit-1', 'hfit-2', 'hfit-3', 'hfit-4', 'hfit-5', 'hfit-6', 'hfit-7');
    h.classList.add('nav-fold');
  }
  var fitT;
  function fitSoon() { if (innerWidth === fitW) return; clearTimeout(fitT); fitT = setTimeout(fitHeader, 120); }
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { fitSoon(); setTimeout(fitHeader, 600); });
  addEventListener('load', function () { setTimeout(fitHeader, 300); });
  addEventListener('resize', fitSoon); addEventListener('load', fitHeader);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(fitHeader);
  setTimeout(fitHeader, 900); setTimeout(fitHeader, 2500); setTimeout(fitHeader, 5000);

  // section headings come in word by word
  (function () {
    if (!d.body.classList.contains('blc-content') || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var hs = [].slice.call(d.querySelectorAll('.blc-sec h2, .blc-hero h1'));
    var io4 = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('wr-in'); io4.unobserve(en.target); } }); }, { rootMargin: '0px 0px 18% 0px' });
    hs.forEach(function (h) {
      var k = 0;
      (function walk(n) {
        [].slice.call(n.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            if (!c.textContent.trim()) return;
            var f = d.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { f.appendChild(d.createTextNode(w)); return; } var sp = d.createElement('span'); sp.className = 'wr'; sp.style.setProperty('--i', k++); sp.textContent = w; f.appendChild(sp); });
            c.parentNode.replaceChild(f, c);
          } else if (c.nodeType === 1 && !/^(SVG|IMG|BR)$/i.test(c.tagName)) walk(c);
        });
      })(h);
      h.classList.remove('blc-anim');
      io4.observe(h);
    });
  })();

  // words and boxes come in as the page scrolls (as on the home page)
  function reveal() {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var sel = '.blc-sec h3,.blc-sec h4,.blc-sec h5,.blc-sec p,.blc-sec li,.blc-sec .blc-card,.blc-sec .blc-colcard,.blc-sec .blc-dcard,.blc-sec .blc-step,.blc-sec .blc-vstep,.blc-sec .blc-fig,.blc-sec .blc-btns,.blc-sec .blc-acc,.blc-sec .blc-table,.blc-sec .blc-quote,.blc-dir-head,.blc-sec .blc-gband,.blc-sec .blc-askcard,.blc-sec .blc-hicon,.blc-sec .blc-ill,.blc-sec .blc-visual,.of-map,.of-card,.of-hours,.of-head,.blc-sec .blc-doccheck';
    var els = [].slice.call(d.querySelectorAll(sel)).filter(function (e) { return (!e.closest('.blc-colcard,.blc-card,.blc-acc,.blc-table,.blc-dcard,.blc-step,.blc-gband,.blc-askcard,.of-card,.of-hours,.blc-doccheck') || e.matches('.blc-colcard,.blc-card,.blc-acc,.blc-table,.blc-dcard,.blc-step,.blc-gband,.blc-askcard,.of-card,.of-hours,.blc-doccheck')) && !e.closest('.blc-deck,.blc-stack'); });
    var io = new IntersectionObserver(function (es) {
      /* items arriving together come in top-to-bottom, so a later tick never shows before an earlier one */
      var batch = es.filter(function (en) { return en.isIntersecting; }).map(function (en) { return en.target; });
      batch.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
      var per = new Map();
      batch.forEach(function (el) { var p = el.parentElement, k = per.get(p) || 0; per.set(p, k + 1); el.style.transitionDelay = Math.min(k, 6) * 45 + 'ms'; });
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('blc-in'); io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 20% 0px', threshold: 0 });
    els.forEach(function (e) {
      var r = e.getBoundingClientRect();
      if (r.top < innerHeight * 0.9) return; // already on screen: leave as it is
      e.classList.add('blc-anim'); io.observe(e);
    });
  }
  d.readyState === 'loading' ? d.addEventListener('DOMContentLoaded', reveal) : reveal();


  // scroll feeling: every section knows how far it has been read (--sp 0→1) and how far it has been left behind (--lv);
  // the hero knows how far you have scrolled away from it (--hp). The page designs use these in blc.css.
  (function () {
    var b = d.body;
    if (!b.classList.contains('pv') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var secs = [].slice.call(d.querySelectorAll('.blc-sec,.blc-chap')), hero = d.querySelector('.blc-hero');
    var rails = [];
    var busy = false, cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    // all measuring first, then only the values that changed are written (no re-layout per section, no repeated writes)
    function put(el, k, v) { var key = '__' + k; if (el[key] !== v) { el[key] = v; el.style.setProperty(k, v); } }
    function frame() {
      busy = false;
      var H = innerHeight, hv = null, todo = [];
      if (hero) { var hr = hero.getBoundingClientRect(); hv = cl(-hr.top / Math.max(1, hr.height)).toFixed(2); }
      secs.forEach(function (s) {
        var r = s.getBoundingClientRect();
        if (r.bottom < -200 || r.top > H + 200) return;
        todo.push([s, cl((H - r.top) / (H + r.height)).toFixed(2), cl((H * .45 - r.bottom) / (H * .45)).toFixed(2)]);
      });
      var rl = rails.map(function (c) { var m = c.scrollWidth - c.clientWidth; return m < 8 || c.matches(':hover') ? null : [c, cl((H * .85 - c.getBoundingClientRect().top) / (H * .7)) * m]; });
      if (hv !== null) put(hero, '--hp', hv);
      todo.forEach(function (t) { put(t[0], '--sp', t[1]); put(t[0], '--lv', t[2]); });
      rl.forEach(function (x) { if (x && Math.abs(x[0].scrollLeft - x[1]) > 1) x[0].scrollLeft = x[1]; });
    }
    function ask() { if (!busy) { busy = true; requestAnimationFrame(frame); } }
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); frame();
  })();


  // article chapters come in as whole pieces
  (function () {
    var cs = [].slice.call(d.querySelectorAll('.blc-chap[data-c]'));
    if (!cs.length || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.remove('ch-off'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px 12% 0px', threshold: 0 });
    cs.forEach(function (c) { if (c.getBoundingClientRect().top > innerHeight * .9) { c.classList.add('ch-off'); io.observe(c); } });
  })();


  // code drawings: the plane flies along its route as you scroll, the ticks draw in when the drawing is seen
  (function () {
    var ills = [].slice.call(d.querySelectorAll('svg.ill'));
    if (!ills.length) return;
    var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var flights = ills.map(function (s) {
      var r = s.querySelector('.ill-route'), p = s.querySelector('.ill-plane');
      return r && p ? { s: s, r: r, p: p, L: r.getTotalLength() } : null;
    }).filter(Boolean);
    function fly() {
      var H = innerHeight;
      flights.forEach(function (f) {
        var b = f.s.getBoundingClientRect(); if (b.bottom < 0 || b.top > H) return;
        var t = RM ? .62 : Math.max(0, Math.min(1, (H - b.top) / (H + b.height) * 1.25 - .1));
        var a = f.r.getPointAtLength(t * f.L), c = f.r.getPointAtLength(Math.min(f.L, t * f.L + 2));
        var deg = Math.atan2(c.y - a.y, c.x - a.x) * 180 / Math.PI;
        f.p.setAttribute('transform', 'translate(' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + ') rotate(' + deg.toFixed(1) + ')');
      });
    }
    var q = false;
    addEventListener('scroll', function () { if (!q) { q = true; requestAnimationFrame(function () { q = false; fly(); }); } }, { passive: true });
    fly();
    var boxes = ills.map(function (s) { return s.parentNode; });
    if (!('IntersectionObserver' in window) || RM) { boxes.forEach(function (x) { x.classList.add('ill-on'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('ill-on'); io.unobserve(e.target); } }); }, { threshold: .35 });
    boxes.forEach(function (x) { io.observe(x); });
  })();


  // office: open / closed sign by Dubai time, today's row, copy address
  (function () {
    var box = d.querySelector('.blc-office'); if (!box) return;
    var live = box.querySelector('.of-live'), em = live && live.querySelector('em');
    function now() {
      try {
        var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
        var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
        return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), m: (+o.hour % 24) * 60 + +o.minute };
      } catch (e) { var t = new Date(Date.now() + (new Date().getTimezoneOffset() + 240) * 60000); return { d: t.getDay(), m: t.getHours() * 60 + t.getMinutes() }; }
    }
    function upd() {
      var t = now(), open = t.d !== 0 && t.m >= 540 && t.m < 1080;
      [].forEach.call(box.querySelectorAll('.of-hours li'), function (li) { li.classList.toggle('is-today', +li.getAttribute('data-d') === t.d); });
      if (!live) return;
      live.classList.toggle('is-open', open); live.classList.toggle('is-closed', !open);
      var left = 1080 - t.m;
      var T = function (k) { var mp = window.__blMap; return (mp && mp[k]) || k; };
      em.textContent = open ? (left <= 60 ? T('Open now') + ' · ' + T('closes in') + ' ' + left + ' ' + T('min') : T('Open now') + ' · ' + T('until 6:00 pm'))
        : T('Closed') + ' · ' + (t.d === 6 && t.m >= 1080 || t.d === 0 ? T('opens Monday 9:00 AM') : t.m < 540 ? T('opens today 9:00 am') : T('opens tomorrow 9:00 AM'));
    }
    upd(); setInterval(upd, 60000); setTimeout(upd, 3500);
    var c = box.querySelector('.of-copy');
    if (c) c.addEventListener('click', function () {
      var txt = c.getAttribute('data-copy'), done = function () { c.textContent = 'Copied ✓'; setTimeout(function () { c.textContent = 'Copy address'; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, done); else done();
    });
  })();


  // stacked slides: each box sits a little lower than the one before
  [].forEach.call(d.querySelectorAll('.blc-stack'), function (g) {
    [].forEach.call(g.children, function (c, i) { c.style.setProperty('--k', i); c.setAttribute('data-step', ('0' + (i + 1)).slice(-2) + ' / ' + ('0' + g.children.length).slice(-2)); });
  });
  // fanned card deck: swipe, tap a side card, or use the arrow keys
  [].forEach.call(d.querySelectorAll('.blc-cards.blc-deck'), function (g) {
    var cards = [].slice.call(g.children), n = cards.length, at = Math.floor(n / 2);
    var wrap = d.createElement('div'); wrap.className = 'blc-deck-wrap';
    var stage = d.createElement('div'); stage.className = 'blc-deck-stage';
    g.parentNode.insertBefore(wrap, g); stage.appendChild(g); wrap.appendChild(stage);
    var nav = d.createElement('div'); nav.className = 'blc-deck-nav';
    nav.innerHTML = '<button type="button" aria-label="Previous">&larr;</button><small>Swipe, tap or use &larr; &rarr; keys</small><button type="button" aria-label="Next">&rarr;</button>';
    wrap.appendChild(nav);
    cards.forEach(function (c) { if (!c.querySelector('.blc-deck-ok')) { var s = d.createElement('span'); s.className = 'blc-deck-ok'; s.textContent = '✓ We handle this'; c.appendChild(s); } });
    function lay() {
      if (!stage.clientWidth) return; /* hidden (closed tab or pane): laid out when it shows */
      cards.forEach(function (c) { c.style.removeProperty('height'); c.style.removeProperty('overflow'); });
      var sw = stage.clientWidth || Math.min(innerWidth, 1200), cw = (cards[0] && cards[0].offsetWidth) || 300, room = Math.max(0, (sw - cw * 1.04) / 2), step = Math.max(18, Math.min(150, room / 2)), rot = step < 60 ? 4 : 7, H = 0;
      var hs = cards.map(function (c) { return c.offsetHeight; }); /* measured once, before any card moves */
      cards.forEach(function (c, i) {
        var o = i - at; if (o > n / 2) o -= n; if (o < -n / 2) o += n;
        var a = Math.abs(o);
        c.style.setProperty('transform', 'translateX(' + (o * step) + 'px) translateY(' + (a * 22) + 'px) rotate(' + (o * rot) + 'deg) scale(' + (1 - a * .07) + ')', 'important'); c.classList.remove('blc-anim');
        c.style.zIndex = 20 - a; c.style.setProperty('opacity', a > 2 ? '0' : '1', 'important'); c.style.pointerEvents = a > 2 ? 'none' : 'auto';
        c.classList.toggle('is-front', o === 0); c.setAttribute('aria-hidden', o === 0 ? 'false' : 'true');
        H = Math.max(H, hs[i]);
      });
      /* the cards behind are as tall as the front card (their text is hidden), so the deck is one tidy fan */
      var F = hs[at] || H;
      if (F > 0) {
        stage.style.setProperty('--dh', (F + 70) + 'px');
        cards.forEach(function (c, i) { if (i !== at) { c.style.setProperty('height', F + 'px', 'important'); c.style.setProperty('overflow', 'hidden', 'important'); } });
      }
    }
    if (window.ResizeObserver) { var rq = 0, dro = new ResizeObserver(function () { if (rq) return; rq = requestAnimationFrame(function () { rq = 0; lay(); }); }); dro.observe(stage); cards.forEach(function (c) { dro.observe(c); }); }
    function go(k) { at = (at + k + n) % n; lay(); }
    nav.firstChild.addEventListener('click', function () { go(-1); });
    nav.lastChild.addEventListener('click', function () { go(1); });
    cards.forEach(function (c, i) { c.addEventListener('click', function () { if (i !== at) { at = i; lay(); } }); });
    wrap.tabIndex = 0;
    wrap.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
    var x0 = null;
    stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    stage.addEventListener('pointerup', function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 40) go(e.clientX < x0 ? 1 : -1); x0 = null; });
    addEventListener('resize', lay); lay(); setTimeout(lay, 600);
  });


  // document checklist: progress, and a WhatsApp message with what is ready and what is missing
  [].forEach.call(d.querySelectorAll('.blc-doccheck'), function (box) {
    var boxes = [].slice.call(box.querySelectorAll('input[type=checkbox]')), n = boxes.length;
    var cnt = box.querySelector('.dc-count b'), bar = box.querySelector('.dc-bar i'), wa = box.querySelector('.dc-wa');
    var name = function (i) { return (i.closest('label').querySelector('.dc-t').textContent || '').replace(/\s+/g, ' ').trim(); };
    function upd() {
      var have = boxes.filter(function (b) { return b.checked; }), miss = boxes.filter(function (b) { return !b.checked; });
      cnt.textContent = have.length; bar.style.width = (n ? have.length / n * 100 : 0) + '%';
      box.classList.toggle('is-done', have.length === n);
      var svc = box.getAttribute('data-service') || 'your service';
      var msg = 'Hello Brightlink, I am looking at: ' + svc + '.' +
        (have.length ? '\n\nDocuments I have:\n- ' + have.map(name).join('\n- ') : '') +
        (miss.length ? '\n\nStill missing:\n- ' + miss.map(name).join('\n- ') : '\n\nI have all the documents on the list.') +
        '\n\nCan you tell me what else is needed?';
      wa.href = 'https://wa.me/971566556645?text=' + encodeURIComponent(msg);
      wa.textContent = have.length === n ? 'Send my documents list on WhatsApp' : 'Ask on WhatsApp what is missing';
    }
    boxes.forEach(function (b) { b.addEventListener('change', upd); }); upd();
  });


  // live opening hours (Dubai time): the header line, the footer card and the office section
  (function () {
    var OPEN = 540, CLOSE = 1080; // 9:00 to 18:00, Monday to Saturday
    function now() {
      try {
        var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()), o = {};
        p.forEach(function (x) { o[x.type] = x.value; });
        return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), m: (+o.hour % 24) * 60 + +o.minute };
      } catch (e) { var t = new Date(Date.now() + (new Date().getTimezoneOffset() + 240) * 60000); return { d: t.getDay(), m: t.getHours() * 60 + t.getMinutes() }; }
    }
    // the line is built from short phrases, each translated on its own (the site's translations), with the numbers kept
    function T(k) { var mp = window.__blMap; return (mp && mp[k]) || k; }
    function left(min) { var h = Math.floor(min / 60), m = min % 60; return h ? h + 'h ' + (m ? m + 'm' : '') : m + ' ' + T('min'); }
    function status() {
      var t = now(), open = t.d !== 0 && t.m >= OPEN && t.m < CLOSE, txt;
      if (open) txt = T('Open now') + ' · ' + T('closes in') + ' ' + left(CLOSE - t.m).trim();
      else if (t.d !== 0 && t.m < OPEN) txt = T('Closed') + ' · ' + T('opens in') + ' ' + left(OPEN - t.m).trim();
      else if (t.d === 6 || t.d === 0) txt = T('Closed') + ' · ' + T('opens Monday 9:00 AM');
      else txt = T('Closed') + ' · ' + T('opens tomorrow 9:00 AM');
      return { open: open, txt: txt, d: t.d, pct: open ? (t.m - OPEN) / (CLOSE - OPEN) * 100 : 0 };
    }
    // the header line "Mon–Sat · 9:00am–6:00pm" becomes a live sign (again if the page redraws its header)
    function liveTop() {
    var top = [].filter.call(d.querySelectorAll('span'), function (x) { return /Mon.Sat\s*·\s*9:00am.6:00pm/i.test(x.textContent) && x.children.length <= 1; })[0];
    if (top && !top.querySelector('.bl-live')) {
      var sv = top.querySelector('svg');
      top.innerHTML = ''; if (sv) top.appendChild(sv);
      var lv = d.createElement('span'); lv.className = 'bl-live bl-live-top'; lv.innerHTML = '<i></i><em></em>'; lv.title = 'Mon–Sat · 9:00am–6:00pm (Dubai time)';
      top.appendChild(lv);
    }
    }
    function upd() {
      liveTop();
      var s = status();
      [].forEach.call(d.querySelectorAll('.bl-live'), function (l) {
        if (l.closest('.blc-office')) return;
        l.classList.toggle('is-open', s.open); l.classList.toggle('is-closed', !s.open);
        var em = l.querySelector('em'); if (em) em.textContent = s.txt;
      });
      [].forEach.call(d.querySelectorAll('[data-hours]'), function (h) {
        [].forEach.call(h.querySelectorAll('li[data-d]'), function (li) { li.classList.toggle('is-today', +li.getAttribute('data-d') === s.d); });
        var bar = h.querySelector('.bl-fhours-bar i'); if (bar) bar.style.width = s.pct.toFixed(1) + '%';
      });
    }
    upd(); setInterval(upd, 30000); setTimeout(upd, 1500); setTimeout(upd, 4000);
  })();

  // 404: search every page
  var q = d.getElementById('nf-q'), res = d.getElementById('nf-res');
  if (q && res) {
    var idx = null, lp = (location.pathname.match(/^\/[a-z]{2}(?=\/)/) || [''])[0];
    var load = function () { if (!idx) { idx = []; fetch('/blc/search.json').then(function (r) { return r.json(); }).then(function (j) { idx = j; run(); }).catch(function () {}); } };
    var run = function () {
      var v = q.value.trim().toLowerCase();
      if (!v) { res.hidden = true; return; }
      var ws = v.split(/\s+/), out = [];
      for (var i = 0; i < idx.length && out.length < 8; i++) {
        var t = idx[i][0].toLowerCase();
        if (ws.every(function (w) { return t.indexOf(w) >= 0; })) out.push(idx[i]);
      }
      res.innerHTML = out.length ? out.map(function (x) {
        return '<li><a href="' + lp + x[1] + '"><span>' + x[0].replace(/</g, '&lt;') + '</span><small>' + (x[2] || '') + '</small></a></li>';
      }).join('') : '<li class="nf-empty">No results — try “golden visa”, “free zone” or <a href="' + lp + '/contact-us/">ask us</a>.</li>';
      res.hidden = false;
    };
    q.addEventListener('focus', load);
    q.addEventListener('input', function () { load(); run(); });
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = res.querySelector('a'); if (a) location.href = a.href; } if (e.key === 'Escape') res.hidden = true; });
    d.addEventListener('click', function (e) { if (!e.target.closest('.nf-search')) res.hidden = true; });
  }
})();

/* boxes: when the last row is not full, its boxes share the whole row (no lone box off to one side) — the same on every page */
(function () {
  var SKIP = '.hpx,.hp-root,.rs-grid,.rs-portals,.rs-posts,.gs-pop,.blc-accs,.dc-list,form,table,nav,header,footer,.bl-fgrid,.bl-fall,.lib,.dbk,.gvc,.of-grid,.blc-deck,.blc-stack,[data-3d],.blc-team,.fz-list,.kt-opts,.rv-tabs,.blc-pcards,.v2,.tl-list';
  function reset(c) { c.style.gridTemplateColumns = c.__gtc0 != null ? c.__gtc0 : ''; var f0 = c.firstElementChild; if (f0 && f0.__gr0 != null) f0.style.gridRow = f0.__gr0; [].forEach.call(c.children, function (k) { k.style.gridColumn = ''; k.style.maxWidth = ''; k.style.flexGrow = ''; k.style.flexBasis = ''; }); c.removeAttribute('data-rows'); }
  function fixFlex(c, kids) {
    if (c.__gtc0 == null) c.__gtc0 = c.style.gridTemplateColumns;
    if (c.matches('.blc-btns,.blc-dtabs,.blc-chips,.hx-chips,.blc-tags') || !kids.every(function (k) { var r = k.getBoundingClientRect(); return r.width >= 140 && r.height >= 70; })) return;
    var top = {}; kids.forEach(function (k) { var y = Math.round(k.offsetTop / 6); (top[y] = top[y] || []).push(k); });
    var ys = Object.keys(top).map(Number).sort(function (a, b) { return a - b; }); if (ys.length < 2) return;
    var first = top[ys[0]], last = top[ys[ys.length - 1]]; if (last.length >= first.length) return;
    var w = first[0].getBoundingClientRect().width * first.length, gap = parseFloat(getComputedStyle(c).columnGap) || 0;
    last.forEach(function (k) { k.style.maxWidth = 'none'; k.style.flexGrow = '1'; k.style.flexBasis = Math.floor((w + gap * (first.length - 1)) / last.length - gap) + 'px'; });
    c.setAttribute('data-rows', '1');
  }
  function fix(c) {
    var kids = [].filter.call(c.children, function (k) { return !k.hidden && getComputedStyle(k).display !== 'none' && getComputedStyle(k).position !== 'absolute'; });
    if (kids.length < 2) return;
    var cs = getComputedStyle(c);
    if (cs.display.indexOf('flex') >= 0) { if (cs.flexWrap === 'wrap' && cs.flexDirection.indexOf('row') === 0 && kids.length >= 3) fixFlex(c, kids); return; }
    var cols = cs.gridTemplateColumns.split(' ').filter(Boolean).length;
    if (cols < 2 || cols > 6) return;
    /* a tall first box (it spans rows, like the Golden Visa card): give it as many rows as the other boxes fill, so no box is left alone below */
    var tall = kids[0].getAttribute('style') || '';
    if (/grid-row\s*:\s*span/.test(tall) && cols >= 3) {
      var others = kids.length - 1, per = cols - 1;
      if (kids.slice(1).every(function (k) { return !/grid-(row|column)/.test(k.getAttribute('style') || ''); }) && others % per === 0) {
        if (c.__gtc0 == null) c.__gtc0 = c.style.gridTemplateColumns;
        if (kids[0].__gr0 == null) kids[0].__gr0 = kids[0].style.gridRow;
        kids[0].style.gridRow = 'span ' + Math.max(2, others / per); c.setAttribute('data-rows', '1');
      }
      return;
    }
    if (kids.some(function (k) { return /grid-(row|column)\s*:/.test(k.getAttribute('style') || ''); })) return;
    for (var i = 0; i < kids.length; i++) { var gc = getComputedStyle(kids[i]); if (gc.gridColumnStart !== 'auto' || gc.gridColumnEnd !== 'auto' || gc.gridRowEnd !== 'auto') return; }
    var rest = kids.length % cols;
    if (!rest) return;
    if (c.__gtc0 == null) c.__gtc0 = c.style.gridTemplateColumns;
    c.style.gridTemplateColumns = 'repeat(' + cols * rest + ',minmax(0,1fr))';
    kids.forEach(function (k, i) { k.style.gridColumn = 'span ' + (i >= kids.length - rest ? cols : rest); k.style.maxWidth = 'none'; });
    c.setAttribute('data-rows', '1');
  }
  function run() {
    document.querySelectorAll('[data-rows]').forEach(reset);
    var all = document.querySelectorAll('.blc-sec *, .bl-page section *, main section *');
    for (var i = 0; i < all.length; i++) {
      var c = all[i];
      if (c.children.length < 2 || c.closest(SKIP)) continue;
      if (!/grid|flex/.test(getComputedStyle(c).display)) continue;
      fix(c);
    }
  }
  window.__blcRows = run;
  var t; function later() { clearTimeout(t); t = setTimeout(run, 200); }
  if (document.readyState === "complete") later(); else window.addEventListener("load", later);
  setTimeout(run, 2500);
  window.addEventListener('resize', later);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.blc-dtabs button')) setTimeout(run, 30); });
  document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.blc-dsearch')) { clearTimeout(t); t = setTimeout(run, 120); } });
})();

/* hero: title, text and buttons always stop before the picture beside them, on any screen width */
(function () {
  function fit() {
    document.querySelectorAll('.blc-hero').forEach(function (h) {
      var ph = h.querySelector('.hx-photo, .kt-find-s, .kt-find-f'); if (!ph) return;
      var els = h.querySelectorAll('h1,.blc-hero-lead,.blc-crumbs,.blc-post-meta,.blc-hero p,.blc-hero .blc-btns,.hx-chips');
      els.forEach(function (e) { e.style.removeProperty('max-width'); });
      var p = ph.getBoundingClientRect(); if (innerWidth < 900 || p.width < 80 || p.left < innerWidth * 0.4) return;
      els.forEach(function (e) {
        if (ph.contains(e)) return;
        var r = e.getBoundingClientRect();
        if (r.bottom < p.top || r.top > p.bottom) return;
        if (r.right > p.left - 24) e.style.setProperty('max-width', Math.max(220, p.left - r.left - 40) + 'px', 'important');
      });
    });
  }
  var t; function later() { clearTimeout(t); t = setTimeout(fit, 120); }
  if (document.readyState === 'complete') fit(); else addEventListener('load', fit);
  addEventListener('resize', later); setTimeout(fit, 1200);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();


/* phone menu: the arrow opens the pages of a menu item, the words open the page itself */
(function () {
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.mob-tg'); if (!b || b.hasAttribute('data-on-click')) return;
    e.preventDefault(); e.stopPropagation();
    var dd = b.parentElement, open = !dd.classList.contains('open');
    [].forEach.call(document.querySelectorAll('.mob-dd.open'), function (x) { if (x !== dd) { x.classList.remove('open'); var t = x.querySelector('.mob-tg'); if (t) t.setAttribute('aria-expanded', 'false'); } });
    dd.classList.toggle('open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }, true);
})();

/* app bar middle button: opens the cost calculator panel when the page has it, otherwise the calculator page */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('.bl-tabbar .tb-calc'); if (!a) return;
  var t = document.querySelector('.w-calc-tab');
  if (t) { e.preventDefault(); t.click(); return; }
  var lp = (location.pathname.match(/^\/[a-z]{2}(?=\/)/) || [''])[0];
  if (/golden|visa|residen|famil|depend|invest|retire/i.test(location.pathname)) { e.preventDefault(); location.href = lp + '/golden-visa-cost-calculator/'; }
});

/* sideways chip rows: the chosen chip slides into view */
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('button.bl-tab, .blc-dtabs > button, button[data-g]'); if (!b) return;
  var row = b.parentElement; if (!row || row.scrollWidth <= row.clientWidth + 2) return;
  setTimeout(function () { var r = b.getBoundingClientRect(), rr = row.getBoundingClientRect(); row.scrollBy({ left: (r.left + r.width / 2) - (rr.left + rr.width / 2), behavior: 'smooth' }); }, 30);
});

/* fast reveal: sections start their entrance a little before they reach the screen, so nothing waits blank while scrolling */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var MAP = [['.blc-anim', 'blc-in'], ['.m3', 'm3-in'], ['.v2-rv', 'v2-in-v'], ['.bl-rv', 'bl-in']];
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      MAP.forEach(function (m) { if (el.matches(m[0])) el.classList.add(m[1]); });
      if (el.classList.contains('bl-rv')) el.classList.add('is-in');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px 30% 0px', threshold: 0 });
  var seen = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  function scan() {
    [].forEach.call(document.querySelectorAll('.blc-anim:not(.blc-in),.m3:not(.m3-in),.v2-rv:not(.v2-in-v),.bl-rv:not(.bl-in)'), function (el) {
      if (seen) { if (seen.has(el)) return; seen.add(el); }
      io.observe(el);
    });
  }
  var t; function soon() { clearTimeout(t); t = setTimeout(scan, 150); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  addEventListener('load', scan); setTimeout(scan, 1500);
  if (window.MutationObserver) new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true });
})();

/* phone menu: language choice first */
(function () {
  var d = document;
  var LANGS = [['en', 'English'], ['ar', 'العربية'], ['ur', 'اردو'], ['hi', 'हिन्दी'], ['fr', 'Français'], ['ru', 'Русский'], ['zh', '中文'], ['de', 'Deutsch'], ['es', 'Español'], ['fa', 'فارسی'], ['tr', 'Türkçe'], ['it', 'Italiano'], ['pt', 'Português'], ['bn', 'বাংলা'], ['nl', 'Nederlands'], ['pl', 'Polski'], ['id', 'Bahasa Indonesia'], ['ja', '日本語'], ['ko', '한국어'], ['uk', 'Українська'], ['kk', 'Қазақша']];
  var GLOBE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/></svg>';
  function fill() {
    [].forEach.call(d.querySelectorAll('.mob-lang'), function (box) {
      box.__wm = 1; // the page script leaves this block alone
      if (box.firstChild) return;
      var m = location.pathname.match(/^\/([a-z]{2})(?=\/)/), cur = m ? m[1] : 'en', rest = m ? location.pathname.slice(3) : location.pathname;
      var name = (LANGS.filter(function (l) { return l[0] === cur; })[0] || LANGS[0])[1];
      box.innerHTML = '<button type="button" class="mob-lang-tg" aria-expanded="false">' + GLOBE + '<span>' + (((window.__blMap || {})['Language']) || 'Language') + '</span><b>' + name + '</b><i aria-hidden="true">▾</i></button><div class="mob-lang-list">' +
        LANGS.map(function (l) { return '<a href="' + (l[0] === 'en' ? '' : '/' + l[0]) + rest + location.search + '"' + (l[0] === cur ? ' class="on" aria-current="true"' : '') + ' lang="' + l[0] + '">' + l[1] + '</a>'; }).join('') + '</div>';
    });
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.mob-lang-tg'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var box = b.parentElement, open = !box.classList.contains('open'); box.classList.toggle('open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }, true);
  var t; if (window.MutationObserver) new MutationObserver(function () { clearTimeout(t); t = setTimeout(fill, 50); }).observe(d.documentElement, { childList: true, subtree: true });
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', fill); else fill();
})();
/* cookie notice: shown once at the bottom; only essential cookies until accepted */
(function () {
  var d = document, K = 'bl-cookies', seen = 1;
  try { seen = localStorage.getItem(K); } catch (e) {}
  function show() {
    if (d.querySelector('.bl-ck')) return;
    var b = d.createElement('div'); b.className = 'bl-ck notranslate-no'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Cookies');
    b.innerHTML = '<p>We use essential cookies to run this website. With your consent we also use analytics to improve it. <a href="/privacy-policy/">Privacy Policy</a></p><button type="button" class="ck-no">Essential only</button><button type="button" class="ck-ok">Accept all</button>';
    d.body.appendChild(b);
    b.addEventListener('click', function (e) { var t = e.target.closest('button'); if (!t) return; try { localStorage.setItem(K, t.classList.contains('ck-ok') ? 'all' : 'essential'); } catch (x) {} b.remove(); });
  }
  // Cookie Settings (footer) opens the same choice again
  window.blCookieSettings = show;
  d.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.nv-cookie,[data-cookie-settings]')) { e.preventDefault(); show(); } });
  if (seen) return;
  if (d.readyState === 'complete') setTimeout(show, 1500); else addEventListener('load', function () { setTimeout(show, 1500); });
})();
/* legal pages: the contents list starts closed on phones */
(function () { if (innerWidth < 901) [].forEach.call(document.querySelectorAll('.lg-toc[open]'), function (d) { d.removeAttribute('open'); }); })();
/* speed: pause CSS animations of sections that are off screen */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var d = document, seen = new WeakSet(), all = [];
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.__off = !e.isIntersecting; e.target.classList.toggle('blc-offv', e.target.__off); }); }, { rootMargin: '300px 0px' });
  /* page redraws can drop the class, so it is put back from the saved state */
  function scan() { all = all.filter(function (s) { return s.isConnected; }); [].forEach.call(d.querySelectorAll('section,footer'), function (s) { if (seen.has(s) || (s.parentElement && s.parentElement.closest('section,footer'))) return; seen.add(s); all.push(s); io.observe(s); }); all.forEach(function (s) { if (s.__off !== undefined && s.classList.contains('blc-offv') !== s.__off) s.classList.toggle('blc-offv', s.__off); }); }
  var t = 0; function soon() { if (!t) t = setTimeout(function () { t = 0; scan(); }, 250); }
  addEventListener('scroll', soon, { passive: true });
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', scan); else scan();
  addEventListener('load', soon);
  new MutationObserver(soon).observe(d.body, { childList: true, subtree: true });
})();
/* smart check slider: the red part of the track follows the handle (kept in its own style tag, because the page redraw resets inline styles) */
(function () {
  var st = document.createElement('style'); document.head.appendChild(st); var last = '';
  function upd() { var i = document.getElementById('amt'); if (!i) return; var mn = +i.min || 0, mx = +i.max || 100, p = (mx > mn ? (+i.value - mn) / (mx - mn) * 100 : 0).toFixed(1) + '%'; if (p !== last) { last = p; st.textContent = 'input#amt[type=range]{--p:' + p + '}'; } }
  document.addEventListener('input', function (e) { if (e.target.id === 'amt') { upd(); requestAnimationFrame(upd); } }, true);
  document.addEventListener('change', function (e) { if (e.target.id === 'amt') upd(); }, true);
  setInterval(function () { if (!document.hidden) upd(); }, 1000); upd();
})();

/* Phone layout fixer (all pages, screens up to 600px wide), run when the page is drawn and again after tools redraw:
   1. card grids with two narrow columns of sentences (words broke one per line) become one column;
   2. buttons squeezed into circles or tall blocks become one-line pills, and their row wraps to the next line;
   3. rows of chips that run past the edge (Home -> UAE -> Home) wrap;
   4. note boxes that sit at half width with a long sentence take the full width. */
(function () {
  var d = document;
  if (window.__blPhoneFit) return; window.__blPhoneFit = 1;
  function txtLen(e) { return (e.textContent || '').replace(/\s+/g, ' ').trim().length; }
  function fit() {
    if (window.innerWidth > 600) return;
    var root = d.querySelector('main') || d.querySelector('.bl-page') || d.body;
    // 0. a row of tabs or filter pills wider than the screen, with scrolling switched off: it scrolls sideways (nothing is cut off)
    [].forEach.call(d.querySelectorAll('div,nav,ul'), function (g) {
      if (g.__pf0 || g.children.length < 2 || g.closest('header,.blc-dock,.bl-ddm')) return;
      var cs = getComputedStyle(g);
      if (!/flex/.test(cs.display) || cs.flexWrap !== 'nowrap' || cs.flexDirection.indexOf('row') !== 0 || /auto|scroll/.test(cs.overflowX)) return;
      var gr = g.getBoundingClientRect(), spills = gr.right > innerWidth + 2 || gr.left < -2 || [].some.call(g.children, function (c) { var r = c.getBoundingClientRect(); return r.width && (r.right > innerWidth + 2 || r.left < -2); });
      if (!(/hidden|clip/.test(cs.overflowX) && g.scrollWidth > g.clientWidth + 4) && !spills) return;
      var kids = [].filter.call(g.children, function (c) { return c.offsetWidth > 0; });
      if (!kids.length || !kids.every(function (c) { return /^(BUTTON|A|LI)$/.test(c.tagName) || c.getAttribute('role') === 'tab'; })) return;
      g.__pf0 = 1; g.classList.add('bl-pf-scroll');
    });
    // 1. narrow prose columns
    [].forEach.call(root.querySelectorAll('div,ul,ol,section'), function (g) {
      if (g.__pf1) return;
      var cs = getComputedStyle(g);
      if (!/grid|flex/.test(cs.display) || (cs.display.indexOf('flex') >= 0 && cs.flexDirection.indexOf('column') === 0)) return;
      var kids = [].filter.call(g.children, function (k) { return k.offsetParent && k.getBoundingClientRect().width > 0; });
      if (kids.length < 2) return;
      var r0 = kids[0].getBoundingClientRect(), r1 = kids[1].getBoundingClientRect();
      if (Math.abs(r0.top - r1.top) > 4) return; // already stacked
      var narrow = kids.filter(function (k) { return k.getBoundingClientRect().width < 205; });
      if (narrow.length < 2) return;
      var prose = kids.filter(function (k) { return txtLen(k) > 70 && k.querySelector('p,li,h3,h4') ; });
      if (prose.length < 2) return;
      if (/scroll|auto/.test(cs.overflowX)) return; // a sideways rail stays a rail
      g.__pf1 = 1; g.classList.add('bl-pf-1col');
    });
    // 2. squeezed buttons
    [].forEach.call(root.querySelectorAll('a[class*=btn],button,a.btn,.btn,[role=button]'), function (b) {
      if (b.__pf2 || !b.offsetParent || b.closest('nav,header,.bl-tabbar,.blc-dock,.blc-mpanel')) return;
      var r = b.getBoundingClientRect(), cs = getComputedStyle(b), fs = parseFloat(cs.fontSize) || 14;
      var lines = r.height / (fs * 1.45);
      var round = parseFloat(cs.borderTopLeftRadius) >= Math.min(r.width, r.height) * 0.4;
      if (txtLen(b) < 4 || r.width < 30) return;
      if (!((lines > 1.9 && txtLen(b) < 60) || (round && Math.abs(r.width - r.height) < 12 && txtLen(b) > 6))) return;
      b.__pf2 = 1; b.classList.add('bl-pf-pill'); if (txtLen(b) > 30) b.classList.add('bl-pf-long');
      var p = b.parentElement;
      if (p && getComputedStyle(p).position !== 'sticky' && !p.matches('.blc-dtabs,[role=tablist]') && /flex|grid/.test(getComputedStyle(p).display) && [].every.call(p.children, function (k) { return /^(A|BUTTON)$/.test(k.tagName) || !k.offsetParent; })) p.classList.add('bl-pf-row');
    });
    // 3. chip rows past the edge
    [].forEach.call(root.querySelectorAll('div,ul,p,span'), function (row) {
      if (row.__pf3 || !row.offsetParent) return;
      var cs = getComputedStyle(row);
      if (cs.display.indexOf('flex') < 0 || cs.flexWrap === 'wrap' || /scroll|auto|hidden/.test(cs.overflowX) || cs.position === 'sticky' || row.matches('.blc-dtabs,[role=tablist]')) return;
      if (cs.flexDirection.indexOf('column') === 0 || row.children.length < 2) return;
      if (row.scrollWidth <= row.clientWidth + 2) return;
      row.__pf3 = 1; row.classList.add('bl-pf-wrap');
    });
    // 4. half-width notes
    [].forEach.call(root.querySelectorAll('p,div,aside,blockquote'), function (n) {
      if (n.__pf4 || !n.offsetParent || n.children.length > 3) return;
      var p = n.parentElement; if (!p) return;
      var r = n.getBoundingClientRect(), pr = p.getBoundingClientRect();
      if (txtLen(n) < 90 || r.width > pr.width * 0.75 || r.width > 300) return;
      var sib = [].filter.call(p.children, function (k) { return k !== n && k.offsetParent && Math.abs(k.getBoundingClientRect().top - r.top) < 6; });
      if (sib.length) return; // shares the row with another box on purpose
      n.__pf4 = 1; n.classList.add('bl-pf-full');
    });
    // 7. a grid or table wider than its box (content forced a 600px column) fits the screen
    [].forEach.call(root.querySelectorAll('table'), function (tb) {
      if (tb.__pf7 || !tb.offsetParent) return;
      var p = tb.parentElement; if (!p || /auto|scroll/.test(getComputedStyle(p).overflowX)) return;
      var tr = tb.getBoundingClientRect();
      // past the screen edge (its box was stretched with it): it scrolls sideways inside a box as wide as the screen
      if (tr.right > innerWidth + 2 || tr.left < -2) {
        var wrap = d.createElement('div'); wrap.className = 'bl-pf-tscroll'; p.insertBefore(wrap, tb); wrap.appendChild(tb);
        tb.__pf7 = 1; return;
      }
      if (tr.width <= p.getBoundingClientRect().width + 2) return;
      tb.__pf7 = 1; tb.classList.add('bl-pf-tbl');
    });
    [].forEach.call(root.querySelectorAll('div,section,article,ul'), function (g) {
      if (g.__pf8 || !g.offsetParent) return;
      var cs = getComputedStyle(g); if (cs.display.indexOf('grid') < 0 || /auto|scroll/.test(cs.overflowX)) return;
      var gw = g.getBoundingClientRect().width, over = [].some.call(g.children, function (k) { return k.getBoundingClientRect().width > gw + 2; });
      if (!over) return;
      g.__pf8 = 1; g.classList.add('bl-pf-1col');
      [].forEach.call(g.children, function (k) { k.style.setProperty('min-width', '0', 'important'); });
    });
    // 6. a big figure (AED 30,000.00) shrinks to fit one line instead of breaking in two
    [].forEach.call(root.querySelectorAll('b,strong,span,div,p,h2,h3,output'), function (el) {
      if (!el.offsetParent || el.children.length > 2) return;
      var t = (el.textContent || '').trim(); if (t.length > 22 || !/\d/.test(t)) return;
      var cs = getComputedStyle(el), fs = parseFloat(cs.fontSize); if (fs < 26) return;
      var lh = parseFloat(cs.lineHeight) || fs * 1.2;
      if (el.getBoundingClientRect().height < lh * 1.6) return;
      var w = el.parentElement.clientWidth || el.clientWidth;
      el.style.setProperty('white-space', 'nowrap', 'important');
      for (var k = 0; k < 14 && el.scrollWidth > w && fs > 18; k++) { fs -= 2; el.style.setProperty('font-size', fs + 'px', 'important'); }
    });
    // 5. a section badge in the top corner never covers the small label or heading under it
    [].forEach.call(root.querySelectorAll('.hpx-secic'), function (bd) {
      if (!bd.offsetParent) return;
      var br = bd.getBoundingClientRect(), sec = bd.parentElement;
      [].forEach.call(sec.querySelectorAll('p,span,h1,h2,h3,div'), function (el) {
        if (el === bd || bd.contains(el) || el.__pf5 || el.children.length > 2 || !txtLen(el)) return;
        var r = el.getBoundingClientRect();
        if (r.bottom <= br.top || r.top >= br.bottom || r.right <= br.left || r.left >= br.right) return;
        el.__pf5 = 1; el.classList.add('bl-pf-avoid');
      });
    });
  }
  // at every width: text never runs under a corner icon, and the loose text of an opened box gets inner room
  function always() {
    var root = d.querySelector('main') || d.querySelector('.bl-page') || d.body;
    [].forEach.call(root.querySelectorAll('.hpx-secic,.hpx-stat-ic,.hpx-ico,.blc-card-ic'), function (bd) {
      if (!bd.offsetParent || getComputedStyle(bd).position !== 'absolute') return;
      var br = bd.getBoundingClientRect(), box = bd.parentElement; if (!box || br.width < 10) return;
      [].forEach.call(box.querySelectorAll('p,span,h1,h2,h3,h4,b,strong,small,div,a'), function (el) {
        if (el === bd || bd.contains(el) || el.contains(bd) || el.__pf5 || el.children.length > 3 || !txtLen(el)) return;
        var r = el.getBoundingClientRect();
        if (r.bottom <= br.top + 2 || r.top >= br.bottom - 2 || r.right <= br.left + 2 || r.left >= br.right - 2) return;
        el.__pf5 = 1; var bx = box.getBoundingClientRect(), onRight = (br.left + br.right) / 2 > (bx.left + bx.right) / 2; el.style.setProperty(onRight ? 'padding-right' : 'padding-left', Math.round(br.width + 14) + 'px', 'important'); el.style.setProperty('box-sizing', 'border-box', 'important');
      });
    });
    // icon tiles alternate red / black: every second card (counting only the cards of the same row that have a tile)
    var ICS = '.hpx-ico:not(.hpx-secic),.blc-card-ic,.blc-ictile';
    [].forEach.call(root.querySelectorAll(ICS), function (ic) {
      if (ic.__alt || ic.closest('.blc-deck')) return;
      var card = ic, row = null;
      for (var k = 0; k < 5 && card.parentElement; k++) {
        var p = card.parentElement;
        var peers = [].filter.call(p.children, function (c) { return c.matches(ICS) || c.querySelector(ICS); });
        if (peers.length >= 2 && peers.indexOf(card) >= 0 && card !== ic) { row = peers; break; }
        card = p;
      }
      if (!row) return; ic.__alt = 1;
      if (row.indexOf(card) % 2 === 1) ic.classList.add('bl-ic-alt');
    });
    [].forEach.call(root.querySelectorAll('details'), function (dt) {
      if (dt.__pf6) return; dt.__pf6 = 1;
      var loose = [].filter.call(dt.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
      if (!loose.length) return;
      var w = d.createElement('div'); w.className = 'bl-dt-body';
      [].slice.call(dt.childNodes).forEach(function (n) { if (n.nodeName !== 'SUMMARY') w.appendChild(n); });
      dt.appendChild(w);
    });
  }
  // re-run only when the page adds new boxes, and at most every 1.5s (live counters and animations change text constantly)
  var t = 0, last = 0;
  function soon(muts) {
    if (muts && muts.length && !muts.some(function (m) { return [].some.call(m.addedNodes, function (n) { return n.nodeType === 1 && n.childElementCount + (n.matches && n.matches('svg,i,span') ? 0 : 1) > 0; }); })) return;
    if (t) return;
    var wait = Math.max(250, 1500 - (Date.now() - last));
    t = setTimeout(function () { t = 0; last = Date.now(); always(); fit(); }, wait);
  }
  if (d.readyState === 'complete') always(); else addEventListener('load', always);
  setTimeout(always, 1500); setTimeout(always, 4000);
  if (d.readyState === 'complete') { fit(); } else addEventListener('load', fit);
  setTimeout(fit, 1500); setTimeout(fit, 4000);
  addEventListener('resize', function () { soon(); });
  try { new MutationObserver(function (m) { soon(m); }).observe(d.body, { childList: true, subtree: true }); } catch (e) {}
})();

/* The side dock (calculator, WhatsApp, search… on the right) stays out of the hero: it fades in once the hero has
   scrolled away, so its rounded top never sits on the hero like a cut corner. */
(function () {
  var d = document, h = d.documentElement;
  function hero() { return d.querySelector('.bl-page > section:first-child, .bl-page > .hx, .blc-hero, .bl-page > *:first-child'); }
  function upd() {
    var e = hero(); if (!e) { h.classList.remove('bl-dock-hide'); return; }
    var b = e.getBoundingClientRect().bottom;
    h.classList.toggle('bl-dock-hide', b > 140 && window.innerWidth > 900);
  }
  var q = 0; function soon() { if (q) return; q = requestAnimationFrame(function () { q = 0; upd(); }); }
  // measured only while the hero is near the screen (it was measured on every scroll frame of the whole page)
  var heroNear = true, watched = null;
  function watch() { var e = hero(); if (!e || e === watched || !('IntersectionObserver' in window)) return; watched = e; new IntersectionObserver(function (es) { heroNear = es[0].isIntersecting; upd(); }, { rootMargin: '0px 0px 0px 0px', threshold: [0, 0.01] }).observe(e); }
  addEventListener('scroll', function () { if (heroNear) soon(); }, { passive: true }); addEventListener('resize', soon);
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { upd(); watch(); }); else { upd(); watch(); }
  setTimeout(function () { upd(); watch(); }, 1200);
})();

/* Bottom tab bar (phones): the tab of the page you are on is the active one (it was always Home) */
(function () {
  function set() {
    var bar = document.querySelector('.bl-tabbar'); if (!bar) return;
    var p = location.pathname.replace(/^\/[a-z]{2}(?=\/)/, '') || '/';
    var key = p === '/' ? 'home' : /^\/(contact|contact-us)\//.test(p) ? 'contact' : /^\/(portal|account|login)/.test(p) ? 'account' : 'services';
    [].forEach.call(bar.querySelectorAll('a:not(.tb-calc)'), function (a) {
      var h = (a.getAttribute('href') || '').replace(/^\/[a-z]{2}(?=\/)/, '');
      var k = h === '/' ? 'home' : /contact/.test(h) ? 'contact' : /portal|account|login/.test(h) ? 'account' : /services/.test(h) ? 'services' : '';
      var on = k === key;
      a.style.setProperty('color', on ? '#ff6b76' : 'rgba(255,255,255,.65)');
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', set); else set();
  setTimeout(set, 1500);
})();

/* Jumps to a section (contents rail, in-page links) land exactly: sections far off screen are drawn only when near,
   so after the jump the target is aligned again once the sections above it have their real height. */
(function () {
  var o = Element.prototype.scrollIntoView;
  if (!o || o.__bl) return;
  function again(el, arg) {
    [450, 900].forEach(function (ms) {
      setTimeout(function () {
        var top = el.getBoundingClientRect().top;
        if (Math.abs(top - (el.__blTop || 0)) > 24) { var a2 = typeof arg === 'object' ? Object.assign({}, arg, { behavior: 'auto' }) : arg; o.call(el, a2); }
      }, ms);
    });
  }
  var w = function (arg) {
    o.call(this, arg);
    var el = this;
    // where the element should end up (top of the screen, or its scroll-margin)
    el.__blTop = arg && arg.block === 'center' ? (innerHeight - el.offsetHeight) / 2 : parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    if (!(arg && arg.block === 'nearest')) again(el, arg);
  };
  w.__bl = 1; Element.prototype.scrollIntoView = w;
  addEventListener('hashchange', function () { var id = decodeURIComponent(location.hash.slice(1)), el = id && document.getElementById(id); if (el) { el.__blTop = parseFloat(getComputedStyle(el).scrollMarginTop) || 0; again(el, true); } });
})();

/* the "Hi! Need help?" bubble sits in the side dock, which the page translator leaves alone: translate just this line */
(function () {
  var lang = (document.documentElement.lang || 'en').slice(0, 2); if (lang === 'en') return;
  var n = 0; (function go() {
    var e = document.querySelector('.blc-ava-hi'), m = window.__blMap;
    if (e && m) {
      [].forEach.call(document.querySelectorAll('.blc-ava-hi,.mob-lang-tg>span'), function (x) { var k = x.textContent.trim(); if (m[k]) x.textContent = m[k]; x.setAttribute('dir', 'auto'); });
      return;
    }
    if (++n < 20) setTimeout(go, 500);
  })();
})();

/* right-to-left pages (Arabic, Urdu, Persian): arrows point the reading way. Text arrows swap (→ becomes ←), and arrow
   icons are mirrored with the scale property so their own hover nudges and rotations keep working */
(function () {
  var d = document; if ((d.documentElement.getAttribute('dir') || '').toLowerCase() !== 'rtl') return;
  var ARW = /^\s*(M5 12h1[34]|M4 12h16|m12 5 7 7-7 7|M12 5l7 7-7 7|M13 6l6 6-6 6|M13 5l7 7-7 7|m9 6 6 6-6 6|M9 6l6 6-6 6|m9 18 6-6-6-6|M9 18l6-6-6-6|M7 17 17 7|M7 17L17 7|M7 7h10v10|M15 18l-6-6 6-6|m15 18-6-6 6-6|M15 6l-6 6 6 6|m15 6-6 6 6 6|M19 12H5|M20 12H4|m12 19-7-7 7-7|M12 19l-7-7 7-7|M11 18l-6-6 6-6|M11 6l-6 6 6 6)/;
  var SW = { '→': '←', '←': '→', '↗': '↖', '⟶': '⟵', '➜': '←' };
  var flipped = function (el) { var t = getComputedStyle(el), m = /matrix\(([-\d.e]+)/.exec(t.transform); return (m && +m[1] < 0) || /^-1/.test(t.scale || ''); };
  function run() {
    var w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; return p && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) && /[→←↗⟶➜]/.test(n.nodeValue) ? 1 : 2; } });
    var list = []; for (var n; (n = w.nextNode());) list.push(n);
    var mp = window.__blMap, lk = window.__blLook;
    list.forEach(function (n) { if (n.__blAr === n.nodeValue) return;
      if (mp && lk && /[A-Za-z]{2}/.test(n.nodeValue) && !(n.parentNode.closest && n.parentNode.closest('.notranslate,[translate=no]'))) { var k = n.nodeValue.replace(/\s+/g, ' ').trim(), tr = lk(mp, k); if (tr) n.nodeValue = n.nodeValue.replace(n.nodeValue.trim(), tr); }
      // an arrow the site already mirrors (its box or a near parent is flipped) stays as it is, or it would point back again
      var up = n.parentNode, mir = false; for (var j = 0; j < 4 && up && up !== d.body; j++, up = up.parentElement) if (flipped(up)) { mir = true; break; }
      if (!mir) n.nodeValue = n.nodeValue.replace(/[\u2192\u2190\u2197\u27f6\u279c]/g, function (c) { return SW[c]; }); n.__blAr = n.nodeValue; });
    // headings, labels and text set to align left for English start on the right here
    [].forEach.call(d.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,dt,dd,label,blockquote,figcaption,span,small,strong,b,em,a,div,button'), function (el) {
      if (el.style.textAlign === 'right' || el.__blTaSkip) return;
      if (el.closest('[dir=ltr],input,textarea,code,pre')) { el.__blTaSkip = 1; return; }
      var cs = getComputedStyle(el);
      if (cs.textAlign === 'left' && /[\u0600-\u06ff\u0750-\u077f\ufb50-\ufdff\ufe70-\ufeff]/.test(el.textContent || '')) el.style.setProperty('text-align', 'right', 'important');
      if (/flex/.test(cs.display) && cs.justifyContent === 'left') el.style.setProperty('justify-content', 'right', 'important');
      // a narrow block pushed to the left by its margins (max-width + margin-right: auto) moves to the right
      if (!el.__blMg && /^(block|flex|grid|list-item|table)$/.test(cs.display) && cs.position === 'static' && cs.float === 'none' && parseFloat(cs.marginLeft) === 0 && parseFloat(cs.marginRight) > 24 && el.parentElement) {
        var pcs = getComputedStyle(el.parentElement);
        // a parent the page set left-to-right on purpose (the hero keeps its words clear of the photo that way) is left as it is
        if (pcs.display === 'block' && pcs.direction === 'rtl' && pcs.textAlign !== 'center' && /[\u0600-\u06ff]/.test(el.textContent || '')) { el.__blMg = 1; el.style.setProperty('margin-left', cs.marginRight, 'important'); el.style.setProperty('margin-right', '0px', 'important'); }
      }
    });
    // dots, ticks and numbers drawn before/after a line of text sit on the start side: a small marker pinned to the left
    // inside the left padding (built for English) moves to the right, and the padding swaps with it
    [].forEach.call(d.querySelectorAll('li:not([data-blrm]),a:not([data-blrm]),p:not([data-blrm]),dt:not([data-blrm]),dd:not([data-blrm]),label:not([data-blrm])'), function (el) {
      el.setAttribute('data-blrm', '1');
      if (!el.offsetParent) { el.removeAttribute('data-blrm'); return; }
      var cs = getComputedStyle(el), pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0;
      if (pl < 12 || pl <= pr + 6) return;
      var hit = 0;
      ['before', 'after'].forEach(function (k) {
        var ps = getComputedStyle(el, '::' + k); if (ps.content === 'none' || ps.content === 'normal' || ps.position !== 'absolute') return;
        var w = parseFloat(ps.width) || 0, h = parseFloat(ps.height) || 0, l = parseFloat(ps.left), r = parseFloat(ps.right);
        // a marker outside the box (left below 0) is a connector the component places itself (timelines, trees): left as it is
        if (!w || w > 44 || h > 44 || isNaN(l) || l < 0 || (!isNaN(r) && l > r) || l > pl) return;
        el.style.setProperty('--bl-m' + k[0], l + 'px'); el.classList.add('bl-rm-' + k[0]); hit = 1;
      });
      // a dot painted as a background (radial gradient at a point near the left edge) moves to the same place from the right
      if (!hit && /radial-gradient/.test(cs.backgroundImage)) {
        var bi = cs.backgroundImage.replace(/(radial-gradient\([^,]*?\bat )(-?[\d.]+)px( -?[\d.]+px)/g, function (m0, a1, x, y1) { if (+x > pl) return m0; hit = 1; return a1 + 'calc(100% - ' + x + 'px)' + y1; });
        if (hit) el.style.setProperty('background-image', bi, 'important');
      }
      if (hit) { el.style.setProperty('padding-left', pr + 'px', 'important'); el.style.setProperty('padding-right', pl + 'px', 'important'); }
    });
    [].forEach.call(d.querySelectorAll('svg:not(.bl-rtl-flip):not([data-blrf])'), function (s) {
      s.setAttribute('data-blrf', '1');
      var p = s.querySelector('path,polyline'); if (!p) return;
      var dd = p.getAttribute('d') || (p.getAttribute('points') ? 'M' + p.getAttribute('points') : '');
      if (!ARW.test(dd) || s.querySelectorAll('path,polyline,line,circle,rect').length > 3) return;
      if (flipped(s) || flipped(p) || (s.parentElement && flipped(s.parentElement))) return;
      s.classList.add('bl-rtl-flip');
    });
  }
  var last = 0, q = 0, ready = false;
  function soon() { if (!ready || q) return; q = setTimeout(function () { q = 0; last = Date.now(); run(); }, Math.max(0, 1200 - (Date.now() - last))); }
  // only after the page translator has looked texts up (it matches the English text, arrows included)
  function start() { if (ready) return; ready = true; setTimeout(run, 300); setTimeout(run, 2500); setTimeout(run, 6000); }
  (function wait(k) { if (window.__blMap && window.__blLook) start(); else if (k < 150) setTimeout(function () { wait(k + 1); }, 100); else start(); })(0);
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length || ms[i].type === 'characterData') { soon(); return; } }).observe(d.body, { childList: true, subtree: true, characterData: true });
})();

/* Builder sections (Admin → Pages): parts with an entrance animation come in when they reach the screen.
   Pages drawn again by the page script get new parts, so new ones are picked up as they appear. */
(function () {
  if (!('IntersectionObserver' in window) || !document.querySelector('.sb-anim, template')) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('sb-in'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  function scan() {
    var els = document.querySelectorAll('.sb-anim:not(.sb-seen)');
    if (!els.length) return;
    document.documentElement.classList.add('sb-js');
    [].forEach.call(els, function (el) { el.classList.add('sb-seen'); io.observe(el); });
  }
  scan();
  var t;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(scan, 60); }).observe(document.body || document.documentElement, { childList: true, subtree: true });
  window.addEventListener('load', scan);
})();

/* Instant pages: a link is loaded in the background as soon as the pointer rests on it (or a finger touches it),
   so the page (or the same page in another language) opens at once when it is clicked */
(function () {
  if (!document.head || !('relList' in HTMLLinkElement.prototype)) return;
  var test = document.createElement('link');
  if (!test.relList.supports || !test.relList.supports('prefetch')) return;
  var done = {}, n = 0, t;
  function ok(a) {
    if (!a || !a.href || a.target === '_blank' || a.hasAttribute('download') || a.origin !== location.origin) return false;
    var p = a.pathname;
    if (/^\/(admin|api|portal|referral\/dashboard)/.test(p) || /\.(pdf|jpe?g|png|webp|gif|svg|zip|docx?|xlsx?)$/i.test(p)) return false;
    if (p === location.pathname && a.search === location.search) return false;
    return true;
  }
  function go(a) {
    var h = a.href.split('#')[0];
    if (done[h] || n > 40) return;
    done[h] = 1; n++;
    var l = document.createElement('link');
    l.rel = 'prefetch'; l.href = h; l.as = 'document';
    document.head.appendChild(l);
  }
  function linkOf(e) { return e.target && e.target.closest ? e.target.closest('a[href]') : null; }
  document.addEventListener('mouseover', function (e) {
    var a = linkOf(e);
    clearTimeout(t);
    if (ok(a)) t = setTimeout(function () { go(a); }, 65);
  }, { passive: true });
  document.addEventListener('touchstart', function (e) { var a = linkOf(e); if (ok(a)) go(a); }, { passive: true });
})();
