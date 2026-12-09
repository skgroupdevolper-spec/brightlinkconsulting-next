/* header (menu handoff): drop-downs that open on hover, focus and tap; the phone menu with expandable sections; site search */
(function () {
  var d = document, N = window.BL_NAV; if (!N) return;
  var lp = (location.pathname.match(/^\/[a-z]{2}(?=\/)/) || [''])[0];
  var L = function (h) { return /^https?:/.test(h) ? h : lp + h; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ext = function (h) { return /^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ''; };
  var ICON = function (p, s) { return '<svg aria-hidden="true" width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="' + p + '"/></svg>'; };
  var P = { x: 'M18 6 6 18M6 6l12 12', chev: 'm6 9 6 6 6-6', s: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-3.5-3.5', arr: 'M5 12h14M13 6l6 6-6 6', globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20' };

  /* desktop: keep aria-expanded in step; Escape closes; a tap on a touch screen opens the panel first */
  [].forEach.call(d.querySelectorAll('.nv-dd'), function (dd) {
    var a = dd.querySelector('.nv-top');
    var set = function (v) { a.setAttribute('aria-expanded', v ? 'true' : 'false'); dd.classList.toggle('nv-open', v); };
    dd.addEventListener('mouseenter', function () { set(true); });
    dd.addEventListener('mouseleave', function () { set(false); });
    dd.addEventListener('focusin', function () { set(true); });
    dd.addEventListener('focusout', function (e) { if (!dd.contains(e.relatedTarget)) set(false); });
    dd.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); a.focus(); dd.classList.add('nv-shut'); setTimeout(function () { dd.classList.remove('nv-shut'); }, 400); } });
    a.addEventListener('click', function (e) { if (matchMedia('(hover: none)').matches && !dd.classList.contains('nv-open')) { e.preventDefault(); set(true); } });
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

  /* phone menu */
  var mob;
  function buildMob() {
    mob = d.createElement('div'); mob.className = 'nv-mob'; mob.hidden = true; mob.setAttribute('role', 'dialog'); mob.setAttribute('aria-modal', 'true'); mob.setAttribute('aria-label', 'Menu');
    var logo = d.querySelector('header .blc-logo img');
    var secs = N.menus.map(function (m, i) {
      return '<div class="nv-ms"><button type="button" class="nv-mt" aria-expanded="false" aria-controls="nv-mp' + i + '"><span>' + esc(m.t) + '</span>' + ICON(P.chev, 18) + '</button>' +
        '<div class="nv-mp" id="nv-mp' + i + '" hidden><a class="nv-mo" href="' + L(m.h) + '">' + esc(m.t) + ' overview ' + ICON(P.arr, 14) + '</a>' +
        m.g.map(function (g) { return '<p class="nv-mgh">' + esc(g.t) + '</p>' + g.l.map(function (x) { return '<a href="' + L(x[1]) + '"' + ext(x[1]) + '>' + esc(x[0]) + '</a>'; }).join(''); }).join('') + '</div></div>';
    }).join('');
    mob.innerHTML = '<div class="nv-mh">' + (logo ? '<a href="' + L('/') + '" class="nv-mlogo"><img src="' + logo.getAttribute('src') + '" alt="Brightlink Consulting"></a>' : '') + '<button type="button" class="nv-mx" aria-label="Close menu">' + ICON(P.x, 20) + '</button></div>' +
      '<button type="button" class="nv-msearch">' + ICON(P.s, 17) + '<span>Search services, visas and guides</span></button>' +
      '<div class="nv-mcta"><a class="nv-mbook" href="' + L(N.book[1]) + '">' + esc(N.book[0]) + '</a><a class="nv-mtrack" href="' + L('/portal/') + '">Track Application</a></div>' +
      '<nav class="nv-msecs" aria-label="Main">' + secs + '</nav>' +
      '<div class="nv-mutil"><button type="button" class="nv-mlang">' + ICON(P.globe, 16) + '<span>Language</span></button>' + N.util.map(function (u) { return '<a href="' + L(u[1]) + '">' + esc(u[0]) + '</a>'; }).join('') + '</div>';
    d.body.appendChild(mob);
    mob.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.classList.contains('nv-mx')) openMob(false);
      else if (t.classList.contains('nv-mt')) { var p = d.getElementById(t.getAttribute('aria-controls')), o = t.getAttribute('aria-expanded') !== 'true'; t.setAttribute('aria-expanded', o); p.hidden = !o; }
      else if (t.classList.contains('nv-msearch')) { openMob(false); openSearch(); }
      else if (t.classList.contains('nv-mlang')) { openMob(false); var lb = d.querySelector('header .lg-btn'); if (lb) lb.click(); }
    });
  }
  function openMob(v) {
    if (!mob) buildMob();
    mob.hidden = !v; d.documentElement.classList.toggle('nv-mob-open', v);
    [].forEach.call(d.querySelectorAll('header .bl-burger'), function (b) { b.setAttribute('aria-expanded', v ? 'true' : 'false'); });
    if (v) mob.querySelector('.nv-mx').focus();
  }
  addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('header .bl-burger');
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation(); openMob(true);
  }, true);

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
    if (e.key === 'Escape') { closeSearch(); if (mob && !mob.hidden) openMob(false); }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((d.activeElement || {}).tagName || '') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); openSearch(); }
  });
})();
