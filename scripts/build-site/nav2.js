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
    panel.setAttribute('data-active', k);
  }
  [].forEach.call(d.querySelectorAll('header .bl-nav.nv2 .nv-dd'), function (dd) {
    dd.addEventListener('mouseenter', function () { show(dd); });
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
