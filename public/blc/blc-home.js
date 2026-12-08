/* Home page:
   1. "The road to success": the plane follows the route as you scroll, stops at the end of the line,
      the line fills behind it and the step it is over lights up (earlier steps are ticked).
   2. "On this page" rail on the left, the same one the service pages use (rings fill as each section is read). */
(function () {
  var d = document, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. flight path ---------- */
  var road = null;
  function setupRoad() {
    var sec = d.getElementById('process'); if (!sec) return null;
    var path = sec.querySelector('#fp'), svg = path && path.ownerSVGElement; if (!path) return null;
    var g = [].filter.call(svg.querySelectorAll('g'), function (x) { return x.querySelector('circle'); })[0]; if (!g) return null;
    [].forEach.call(g.querySelectorAll('animateMotion'), function (a) { a.remove(); });
    var cards = [].slice.call(sec.querySelectorAll('article.bl-card'));
    var L = path.getTotalLength();
    [g, path].concat(cards).forEach(function (x) { x.__wm = 1; });   // the page renderer leaves these alone
    path.style.strokeDasharray = L; sec.classList.add('rd-live');
    cards.forEach(function (c, i) { c.classList.add('rd-card'); c.style.setProperty('--rd-i', i); });
    return { sec: sec, svg: svg, path: path, g: g, cards: cards, L: L, last: -1 };
  }
  function flyRoad() {
    if (!road || !road.sec.isConnected) road = setupRoad();
    if (!road) return;
    var r = road.svg.getBoundingClientRect(), H = innerHeight;
    if (r.bottom < -200 || r.top > H + 200) return;
    // starts when the route enters the lower part of the screen, ends (and stays) once it is a third of the way up
    var p = RM ? 1 : Math.max(0, Math.min(1, (H * .85 - r.top) / (H * .55)));
    var at = road.path.getPointAtLength(p * road.L), nx = road.path.getPointAtLength(Math.min(road.L, p * road.L + 1)), pv = road.path.getPointAtLength(Math.max(0, p * road.L - 1));
    var deg = Math.atan2(nx.y - pv.y, nx.x - pv.x) * 180 / Math.PI;
    road.g.setAttribute('transform', 'translate(' + at.x.toFixed(1) + ' ' + at.y.toFixed(1) + ') rotate(' + deg.toFixed(1) + ')');
    road.path.style.strokeDashoffset = (road.L * (1 - p)).toFixed(1);
    road.g.classList.toggle('rd-land', p >= .999);
    var n = road.cards.length, k = p <= 0 ? -1 : Math.min(n - 1, Math.floor(p * n - 1e-6));
    if (k !== road.last) {
      road.last = k;
      road.cards.forEach(function (c, i) { c.classList.toggle('rd-on', i === k); c.classList.toggle('rd-done', i < k || (p >= .999 && i <= k)); });
    }
  }

  /* ---------- 2. "On this page" rail ---------- */
  var rail = null, items = [];
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function setupRail() {
    if (innerWidth < 1300 || d.querySelector('nav.tc')) return;
    var page = d.querySelector('.bl-page'); if (!page) return;
    var seen = {};
    [].forEach.call(page.querySelectorAll('section'), function (sx) {
      if (sx.closest('section') !== sx || sx.parentElement.closest('section')) return;
      if (sx.matches('.hx-hero,#home,.blc-dir,[hidden]') || !sx.offsetHeight) return;
      var h = [].filter.call(sx.querySelectorAll('h2'), function (x) { return x.offsetParent && !x.closest('[hidden]'); })[0];
      var t = h ? h.textContent : sx.matches('.rv-sec') ? 'Client reviews' : '';
      t = t.replace(/\s+/g, ' ').replace(/[:：]\s*$/, '').trim(); if (!t || seen[t]) return; seen[t] = 1;
      if (t.length > 44) t = t.slice(0, 42).replace(/\s\S*$/, '') + '…';
      if (!sx.id) sx.id = 'hm-' + (items.length + 1);
      items.push({ id: sx.id, t: t });
    });
    if (items.length < 3) return;
    rail = d.createElement('nav'); rail.setAttribute('aria-label', 'On this page'); rail.setAttribute('data-keep', '1');
    rail.className = 'tc tc-float v2-rail hm-rail';
    rail.innerHTML = '<span class="tc-k">On this page</span><ol class="rr">' + items.map(function (r, i) {
      return '<li><a href="#' + r.id + '"><i><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="rr-f" cx="18" cy="18" r="15" pathLength="100"/></svg><b>' + (i < 9 ? '0' : '') + (i + 1) + '</b></i><span>' + esc(r.t) + '</span></a><em class="rr-l"></em></li>';
    }).join('') + '</ol>';
    d.body.appendChild(rail); d.documentElement.classList.add('hm-rail-on');
    rail.addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a) return; e.preventDefault();
      var t = d.getElementById(a.getAttribute('href').slice(1)); if (t) scrollTo({ top: t.getBoundingClientRect().top + scrollY - 90, behavior: RM ? 'auto' : 'smooth' });
    });
  }
  function updRail() {
    if (!rail) return;
    var vh = innerHeight, cur = -1, lis = rail.querySelectorAll('li');
    items.forEach(function (r, i) {
      var s = d.getElementById(r.id); if (!s) return;
      var q = s.getBoundingClientRect(), pr = Math.max(0, Math.min(1, (vh * .5 - q.top) / Math.max(1, q.height)));
      lis[i].style.setProperty('--rp', (pr * 100).toFixed(1)); lis[i].classList.toggle('done', pr >= .999); if (pr > 0 && pr < .999) cur = i;
    });
    [].forEach.call(lis, function (li, i) { li.classList.toggle('on', i === cur); });
    var max = d.documentElement.scrollHeight - vh;
    rail.classList.toggle('show', scrollY > vh * .6 && scrollY < max - vh * .3);
    var ca = lis[cur];
    if (ca && rail.scrollHeight > rail.clientHeight + 4 && ca !== rail.__cur) {
      rail.__cur = ca; rail.scrollTo({ top: Math.max(0, ca.offsetTop - rail.clientHeight / 2 + ca.offsetHeight / 2), behavior: 'smooth' });
    }
  }

  var q = 0;
  function frame() { q = 0; flyRoad(); updRail(); }
  function ask() { if (!q) q = requestAnimationFrame(frame); }
  function start() {
    road = setupRoad();
    setTimeout(function () { setupRail(); ask(); }, 900);     // after the page's own scripts have placed every section
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    setInterval(ask, 1500);                                   // the page renders again now and then: keep the plane where it belongs
    ask();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();
