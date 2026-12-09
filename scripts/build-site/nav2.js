/* header (menu handoff): drop-downs that open on hover, focus and tap; the phone menu with expandable sections; site search */
(function () {
  var d = document, N = window.BL_NAV; if (!N) return;
  var lp = (location.pathname.match(/^\/[a-z]{2}(?=\/)/) || [''])[0];
  var L = function (h) { return /^https?:/.test(h) ? h : lp + h; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ext = function (h) { return /^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ''; };
  var ICON = function (p, s) { return '<svg aria-hidden="true" width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="' + p + '"/></svg>'; };
  var P = { x: 'M18 6 6 18M6 6l12 12', chev: 'm6 9 6 6 6-6', s: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-3.5-3.5', arr: 'M5 12h14M13 6l6 6-6 6', globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20' };

  /* desktop: one shared drop-down panel; the hovered menu shows its own pane */
  var panel = d.querySelector('header .bl-nav.nv2 .mm2');
  function show(dd) {
    if (!panel) return;
    if (panel.parentNode !== dd) dd.appendChild(panel);
    var k = 'm' + dd.getAttribute('data-m');
    [].forEach.call(panel.querySelectorAll('.mm-tab'), function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === k); });
    [].forEach.call(panel.querySelectorAll('.mm-pane'), function (p) { p.classList.toggle('on', p.getAttribute('data-pane') === k); });
    [].forEach.call(panel.querySelectorAll('.mm-fts[data-feat]'), function (f) { f.hidden = f.getAttribute('data-feat') !== k; });
    panel.setAttribute('data-active', k);
  }
  var holdT;
  /* the menus listed inside the panel switch the featured tiles too */
  if (panel) panel.addEventListener('pointerover', function (e) {
    var b = e.target.closest && e.target.closest('.mm-tab'); if (!b) return;
    var k = b.getAttribute('data-tab');
    [].forEach.call(panel.querySelectorAll('.mm-fts[data-feat]'), function (f) { f.hidden = f.getAttribute('data-feat') !== k; });
  });
  [].forEach.call(d.querySelectorAll('header .bl-nav.nv2 .nv-dd'), function (dd) {
    dd.addEventListener('mouseenter', function () {
      clearTimeout(holdT);
      [].forEach.call(d.querySelectorAll('header .nv-dd.nv-hold'), function (x) { if (x !== dd) x.classList.remove('nv-hold'); });
      show(dd); dd.classList.add('nv-hold');
    });
    /* the panel stays open for a moment after the cursor leaves, so it can travel from the menu word to the panel */
    dd.addEventListener('mouseleave', function () { clearTimeout(holdT); holdT = setTimeout(function () { dd.classList.remove('nv-hold'); }, 450); });
    dd.addEventListener('focusin', function (e) { if (!panel || !panel.contains(e.target)) show(dd); });
  });

  /* the utility row folds away once the page scrolls */
  var sc = function () { d.documentElement.classList.toggle('nv-scrolled', scrollY > 60); };
  addEventListener('scroll', sc, { passive: true }); sc();

  /* glossary: copy a term's link */
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-copy]'); if (!a) return;
    e.preventDefault(); var url = location.href.split('#')[0] + a.getAttribute('href');
    history.replaceState(null, '', a.getAttribute('href'));
    var done = function () { var t = a.textContent; a.textContent = 'Link copied'; setTimeout(function () { a.textContent = t; }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, done); else done();
  });

  /* footer services: one drop-down open at a time */
  d.addEventListener('toggle', function (e) {
    var t = e.target; if (!t.classList || !t.classList.contains('bl-fall-dd') || !t.open) return;
    [].forEach.call(d.querySelectorAll('.bl-fall-dd[open]'), function (x) { if (x !== t) x.open = false; });
  }, true);

  /* right-to-left languages (Arabic, Urdu, Persian): text that a style pins to the left reads from the right instead; centred text stays centred */
  if ((d.documentElement.getAttribute('dir') || '').toLowerCase() === 'rtl') {
    var SEL = 'p,h1,h2,h3,h4,h5,h6,li,dt,dd,label,small,blockquote,td,th,figcaption,summary';
    var fixRtl = function (root) {
      [].forEach.call((root || d.body).querySelectorAll(SEL), function (e) {
        if (e.closest('svg,code,pre,.notranslate[dir=ltr],input,textarea')) return;
        var ta = getComputedStyle(e).textAlign;
        if (ta === 'left' || ta === '-webkit-left') e.style.setProperty('text-align', 'right', 'important');
      });
    };
    var rtlT = 0; var rtlRun = function () { if (rtlT) return; rtlT = setTimeout(function () { rtlT = 0; fixRtl(); }, 250); };
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', rtlRun); else rtlRun();
    addEventListener('load', rtlRun);
    setInterval(rtlRun, 2000);
    if ('MutationObserver' in window) new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length || ms[i].type === 'attributes') { rtlRun(); break; } }).observe(d.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
  }

  /* search */
  var so, idx = null;
  function openSearch() {
    if (!so) {
      so = d.createElement('div'); so.className = 'nv-so'; so.hidden = true; so.setAttribute('role', 'dialog'); so.setAttribute('aria-modal', 'true'); so.setAttribute('aria-label', 'Search');
      so.innerHTML = '<div class="nv-sbox"><div class="nv-sin">' + ICON(P.s, 20) + '<input type="search" placeholder="Search services, visas and guides" aria-label="Search"><button type="button" class="nv-sx" aria-label="Close search">' + ICON(P.x, 18) + '</button></div><ul class="nv-sres"></ul></div>';
      d.body.appendChild(so);
      var q = so.querySelector('input'), res = so.querySelector('.nv-sres');
      var run = function () {
        var v = q.value.trim().toLowerCase(); if (!idx) return;
        if (!v) { res.innerHTML = N.menus.slice(0, 4).map(function (m) { return '<li><a href="' + L(m.h) + '"><span>' + esc(m.t) + '</span><small>Overview</small></a></li>'; }).join(''); return; }
        var ws = v.split(/\s+/), out = [];
        for (var i = 0; i < idx.length && out.length < 10; i++) { var t = idx[i][0].toLowerCase(); if (ws.every(function (w) { return t.indexOf(w) >= 0; })) out.push(idx[i]); }
        res.innerHTML = out.length ? out.map(function (x) { return '<li><a href="' + lp + x[1] + '"><span>' + esc(x[0]) + '</span><small>' + esc(x[2] || '') + '</small></a></li>'; }).join('') : '<li class="nv-snone">No results. Try “golden visa”, “free zone” or <a href="' + L('/contact-us/') + '">ask us</a>.</li>';
      };
      q.addEventListener('input', run);
      q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = res.querySelector('a'); if (a) location.href = a.href; } });
      so.addEventListener('click', function (e) { if (e.target === so || e.target.closest('.nv-sx')) closeSearch(); });
      so.__run = run;
    }
    so.hidden = false; d.documentElement.classList.add('nv-so-open');
    var q = so.querySelector('input'); setTimeout(function () { q.focus(); }, 30);
    if (!idx) fetch('/blc/search.json').then(function (r) { return r.json(); }).then(function (j) { idx = j; so.__run(); }).catch(function () { idx = []; });
    else so.__run();
  }
  function closeSearch() { if (so) { so.hidden = true; d.documentElement.classList.remove('nv-so-open'); } }
  d.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.nv-search-btn')) { e.preventDefault(); openSearch(); } });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSearch();
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((d.activeElement || {}).tagName || '') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); openSearch(); }
  });
})();
/* policy / legal pages: the "On this page" list lights the section you are reading, ticks the ones above it */
(function () {
  var d = document; function go() {
    var toc = d.querySelector('.lg-toc'); if (!toc) return;
    var links = [].slice.call(toc.querySelectorAll('a[href^="#"]')), secs = links.map(function (a) { try { return d.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); } catch (e) { return null; } });
    var ol = toc.querySelector('ol'), on = -2, raf = 0;
    function upd() {
      raf = 0; var k = -1, line = Math.min(innerHeight * 0.35, 260);
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) k = i; });
      if ((innerHeight + scrollY) >= d.documentElement.scrollHeight - 4) { for (var j = secs.length - 1; j >= 0; j--) if (secs[j]) { k = j; break; } }
      if (k === on) return; on = k;
      links.forEach(function (a, i) { a.classList.toggle('on', i === k); a.classList.toggle('done', i < k); if (i === k) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
      var ca = links[k]; if (ca && ol && ol.scrollHeight > ol.clientHeight + 4) { var li = ca.parentNode; ol.scrollTo({ top: Math.max(0, li.offsetTop - ol.clientHeight / 2), behavior: 'smooth' }); }
      secs.forEach(function (s, i) { if (s) s.classList.toggle('lg-now', i === k); });
    }
    addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    addEventListener('resize', upd); upd();
    links.forEach(function (a, i) { a.addEventListener('click', function () { setTimeout(function () { on = -2; upd(); }, 450); }); });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', go); else go();
})();
/* safety net for fast scrolling: anything still waiting to appear that is already on screen shows at once */
(function () {
  var d = document; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var PAIRS = [['.blc-anim:not(.blc-in)', 'blc-in'], ['.v2-rv:not(.v2-in-v)', 'v2-in-v'], ['.bl-rv:not(.in)', 'in'], ['h2:not(.wr-in)>.wr,h1:not(.wr-in)>.wr', 'wr-in', 1], ['.svt-hid:not(.svt-on)', 'svt-on']];
  var raf = 0;
  var last = 0;
  function sweep() {
    raf = 0; var now = Date.now(); if (now - last < 90) { raf = requestAnimationFrame(sweep); return; } last = now;
    var H = innerHeight * 1.02, todo = [];
    PAIRS.forEach(function (p) {
      [].forEach.call(d.querySelectorAll(p[0]), function (el) {
        var t = p[2] ? el.parentNode : el; var r = t.getBoundingClientRect();
        if (r.top < H && r.bottom > -40) todo.push([t, p[1]]);
      });
    });
    todo.forEach(function (x) { x[0].style.transitionDelay = '0ms'; x[0].classList.add(x[1]); });
  }
  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(sweep); }, { passive: true });
  addEventListener('load', function () { setTimeout(sweep, 300); });
})();
