/* Home: real starting prices for every service, taken from each service page at build time (never invented).
   Tabs by group, instant search, Apply now straight into the application with the service chosen. */
(function () {
  var d = document, V = ((d.currentScript && d.currentScript.src) || '').split('v=')[1] || '';
  function money(v) { return 'AED ' + Math.round(v).toLocaleString('en-US'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var NOTE = { 'own': 'Brightlink price', 'cheapest route': 'Cheapest route on the page', 'total row': 'Total listed on the page', 'sum of listed fees': 'Listed fees added up', 'page': 'Starting price on the page' };
  var ICON = {
    golden: 'M12 2 4 6v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6zM9 12l2 2 4-4',
    setup: 'M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6',
    visa: 'M4 5h16v14H4zM8 9h4M8 13h8M16 9h.01',
    corp: 'M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18M12 3 3 8h18z',
    docs: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M9 13h6M9 17h6'
  };
  function svg(p) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>'; }

  function card(it) {
    var price = it.from
      ? '<div class="pr-price"><small>From</small><b data-v="' + it.from + '">' + money(it.from) + '</b><i>' + esc(NOTE[it.src] || 'Listed on the page') + '</i></div>'
      : '<div class="pr-price pr-quote"><small>Price</small><b>Quoted in writing</b><i>Depends on your case</i></div>';
    return '<article class="pr-card" data-g="' + it.group + '" data-q="' + esc((it.name + ' ' + it.desc).toLowerCase()) + '">' +
      '<div class="pr-top"><span class="pr-ic">' + svg(ICON[it.group] || ICON.corp) + '</span><h3><a href="' + esc(it.url) + '">' + esc(it.name) + '</a></h3></div>' +
      (it.desc ? '<p>' + esc(it.desc) + '</p>' : '') + price +
      '<div class="pr-act"><a class="pr-apply" href="/portal/apply?service=' + encodeURIComponent(it.slug) + (it.from ? '&estimate=' + it.from : '') + '">Apply now <span aria-hidden="true">→</span></a>' +
      '<a class="pr-more" href="' + esc(it.url) + '">Full price list</a></div></article>';
  }

  function build(data) {
    var SP = (window.BL_SITE_DATA || {}).servicePrices || {};
    data.items.forEach(function (it) { if (SP[it.slug]) { it.from = SP[it.slug]; it.src = 'own'; } });
    var ORDER = data.groups.map(function (g) { return g[0]; });
    var items = data.items.slice().sort(function (a, b) { return ((b.from ? 1 : 0) - (a.from ? 1 : 0)) || (ORDER.indexOf(a.group) - ORDER.indexOf(b.group)); });
    var anchor = d.querySelector('section#services') || d.querySelector('.bl-page section:nth-of-type(2)');
    if (!anchor || d.querySelector('.pr-home')) return;
    var groups = data.groups.filter(function (g) { return items.some(function (i) { return i.group === g[0]; }); });
    var s = d.createElement('section'); s.className = 'pr-home'; s.id = 'prices'; s.setAttribute('data-keep', '1');
    s.innerHTML = '<div class="pr-wrap">' +
      '<div class="pr-head"><span class="pr-kick">Prices</span><h2>Real starting prices. <span class="pr-hl">Apply online in minutes.</span></h2>' +
      '<p>Every figure comes from the fee table or price written on that service’s own page. You get the full quote in writing before you pay anything.</p></div>' +
      '<div class="pr-bar"><div class="pr-tabs" role="tablist">' +
      '<button type="button" role="tab" class="on" data-g="all" aria-selected="true">All <small>' + items.length + '</small></button>' +
      groups.map(function (g) { return '<button type="button" role="tab" data-g="' + g[0] + '" aria-selected="false">' + esc(g[1]) + ' <small>' + items.filter(function (i) { return i.group === g[0]; }).length + '</small></button>'; }).join('') +
      '</div><label class="pr-search"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="Search a service…" aria-label="Search a service"></label></div>' +
      '<div class="pr-grid">' + items.map(card).join('') + '</div>' +
      '<p class="pr-empty" hidden>No service matches. <a href="/portal/apply">Apply and tell us what you need →</a></p>' +
      '<div class="pr-foot"><button type="button" class="pr-all">Show all services</button><span>Government fees change from time to time; the figure on each page is the one we quote from.</span></div></div>';
    anchor.parentNode.insertBefore(s, anchor.nextSibling);

    var grid = s.querySelector('.pr-grid'), cards = [].slice.call(grid.children), tab = 'all', q = '', open = false, LIMIT = 9;
    var more = s.querySelector('.pr-all'), empty = s.querySelector('.pr-empty');
    function apply() {
      var shown = 0, match = 0;
      cards.forEach(function (c) {
        var ok = (tab === 'all' || c.getAttribute('data-g') === tab) && (!q || c.getAttribute('data-q').indexOf(q) > -1);
        if (ok) match++;
        var vis = ok && (open || q || match <= LIMIT);
        c.hidden = !vis; if (vis) shown++;
      });
      empty.hidden = match > 0;
      more.hidden = open || !!q || match <= LIMIT;
      more.textContent = 'Show all ' + match + ' services';
    }
    s.querySelector('.pr-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      [].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
      tab = b.getAttribute('data-g'); open = false; apply();
    });
    var inp = s.querySelector('input'), t = 0;
    inp.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { q = inp.value.trim().toLowerCase(); apply(); }, 80); });
    more.addEventListener('click', function () { open = true; apply(); });
    apply();

    /* figures count up once when the section comes into view */
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return; io.unobserve(e.target);
          var b = e.target, v = +b.getAttribute('data-v'), t0 = performance.now();
          (function step(n) { var k = Math.min(1, (n - t0) / 700); b.textContent = money(v * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
        });
      }, { threshold: .6 });
      [].forEach.call(s.querySelectorAll('.pr-price b[data-v]'), function (b) { io.observe(b); });
    }
  }

  function go() {
    fetch('/blc/prices.json?v=' + V)
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j || !j.items) return;
        var tries = 0;
        (function keep() { if (!d.querySelector('.pr-home')) build(j); if (++tries < 40) setTimeout(keep, tries < 10 ? 250 : 1000); })();
      }).catch(function () {});
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', go); else go();
})();
