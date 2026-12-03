/* Brightlink — small helpers for the finished pages: phone menu, blog filter, reading progress, reveal on scroll */
(function () {
  var d = document;
  // blog: filter the articles by category
  var chips = d.querySelector('.blc-chips');
  if (chips) {
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      [].forEach.call(chips.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); });
      var c = b.getAttribute('data-cat');
      [].forEach.call(d.querySelectorAll('.blc-post-card'), function (card) {
        card.hidden = !!c && (' ' + card.getAttribute('data-cats') + ' ').indexOf(' ' + c + ' ') < 0;
      });
    });
  }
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
    }, { rootMargin: '0px 0px -8% 0px' });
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
    if (l === 'Open menu') { e.preventDefault(); set(true); }
    else if (l === 'Close menu' && panel.contains(b)) { e.preventDefault(); set(false); }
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
  d.addEventListener('submit', function (e) {
    var f = e.target; var a = f.querySelector && f.querySelector('a[href="#subscribe"]');
    if (a) { e.preventDefault(); a.click(); }
  });
  d.addEventListener('input', function (e) {
    var dir = e.target.closest && e.target.closest('.blc-dir');
    if (dir && e.target.matches('.blc-dsearch input')) dirFilter(dir);
  });
  // the right-side dock (as on brightlink.ae): cost calculator, WhatsApp, advisor chat, review, account.
  // Back to top stays on the left (the plane button).
  function dock() {
    if (d.querySelector('.blc-dock')) return;
    var lp = (location.pathname.match(/^\/[a-z]{2}(?=\/)/) || [''])[0];
    var I = {
      calc: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M8.5 7h7M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15h.01M8.5 18.2h.01M12 18.2h3.5"/></svg>',
      wa: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
      heart: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-8.6-9A4.7 4.7 0 0 1 12 6.6 4.7 4.7 0 0 1 20.6 11C19 15.6 12 20 12 20Z"/><path d="m9 12 2 2 4-4"/></svg>',
      user: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18.5c1.2-2 3.1-3 5.5-3s4.3 1 5.5 3"/></svg>'
    };
    var w = d.createElement('div'); w.className = 'blc-dock notranslate';
    w.innerHTML =
      '<button type="button" class="blc-dock-btn blc-dock-calc" aria-label="Cost calculator"><span class="blc-calc-wave"></span><span class="blc-calc-wave blc-calc-wave2"></span><span class="blc-calc-ic">' + I.calc + '</span><span class="blc-calc-txt">Cost calculator</span></button>' +
      '<a class="blc-dock-btn blc-dock-wa" data-tip="Chat on WhatsApp" href="https://wa.me/971566556645" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">' + I.wa + '</a>' +
      '<button type="button" class="blc-dock-btn blc-dock-face" data-tip="Talk to an advisor" aria-label="Talk to an advisor"><img src="/brand/advisor.svg" alt="" width="52" height="52"><span class="blc-dock-online"></span></button>' +
      '<a class="blc-dock-btn" data-tip="Review us on Google" href="https://g.page/r/CdQ9UxY-AOkxEAE/review" target="_blank" rel="noopener" aria-label="Review us on Google">' + I.heart + '</a>' +
      '<a class="blc-dock-btn" data-tip="My account" href="' + lp + '/portal" aria-label="My account">' + I.user + '</a>';
    d.body.appendChild(w);
    d.documentElement.classList.add('blc-has-dock');
    w.querySelector('.blc-dock-calc').addEventListener('click', function () {
      var t = d.querySelector('.w-calc-tab'); if (t) t.click(); else location.href = lp + '/cost-calculator/';
    });
    w.querySelector('.blc-dock-face').addEventListener('click', function () {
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

  // words and boxes come in as the page scrolls (as on the home page)
  function reveal() {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var sel = '.blc-sec h2,.blc-sec h3,.blc-sec h4,.blc-sec h5,.blc-sec p,.blc-sec li,.blc-sec .blc-card,.blc-sec .blc-colcard,.blc-sec .blc-fig,.blc-sec .blc-btns,.blc-sec .blc-acc,.blc-sec .blc-table,.blc-sec .blc-quote,.blc-dir-head,.blc-hero-in>*';
    var els = [].slice.call(d.querySelectorAll(sel)).filter(function (e) { return !e.closest('.blc-colcard,.blc-card,.blc-acc,.blc-table') || e.matches('.blc-colcard,.blc-card,.blc-acc,.blc-table'); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
        el.style.transitionDelay = Math.min(sib % 6, 5) * 70 + 'ms';
        el.classList.add('blc-in'); io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e) {
      var r = e.getBoundingClientRect();
      if (r.top < innerHeight * 0.9) return; // already on screen: leave as it is
      e.classList.add('blc-anim'); io.observe(e);
    });
  }
  d.readyState === 'loading' ? d.addEventListener('DOMContentLoaded', reveal) : reveal();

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
