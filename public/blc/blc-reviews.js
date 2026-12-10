/* Real Google reviews: rating card, name tabs and a large quote that changes on its own (pauses on hover). */
(function () {
  var d = document, R0 = window.BL_REVIEWS; if (!R0 || !d.body) return; var R = { rating: R0.rating, count: R0.count, url: R0.url, items: R0.items.filter(function (x) { return !x.ns; }) };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var STAR = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#f5b301" d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
  var stars = function (n) { return '<span class="rv-st" aria-label="' + n + ' out of 5 stars">' + Array(n + 1).join(STAR) + '</span>'; };
  var ini = function (n) { return n.replace(/[^\p{L} ]/gu, '').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || '★'; };
  var cur = 0, timer = 0, paused = false;
  // reviews edited in the admin: draw the name tabs from that list (the built-in tabs are written into the page)
  function retab() {
    var D = window.BL_SITE_DATA; if (!D || !D.reviews || !D.reviews.length) return;
    [].forEach.call(d.querySelectorAll('.rv-sec .rv-tabs'), function (bar) {
      var first = bar.querySelector('.rv-tab'); if (first && first.getAttribute('data-n') === R.items[0].n && bar.children.length === R.items.length) return;
      bar.__wm = 1;
      bar.innerHTML = R.items.map(function (x, i) { return '<button type="button" role="tab" class="rv-tab' + (i ? '' : ' on') + '" data-i="' + i + '" data-n="' + esc(x.n) + '" data-s="' + esc(x.s || '') + '" data-w="' + esc(x.w || '') + '" data-t="' + esc(x.t) + '"><i>' + esc(ini(x.n)) + '</i><span><b>' + esc(x.n) + '</b><small>' + esc(x.s || '') + '</small></span></button>'; }).join('');
      var faces = bar.closest('.rv-sec').querySelector('.rv-faces'); if (faces) faces.__wm = 1; if (faces) faces.innerHTML = R.items.slice(0, 5).map(function (x) { return '<i>' + esc(ini(x.n)) + '</i>'; }).join('');
    });
  }
  // the section is written into the page at build time; bind to whichever copy is on screen now (the page engine may re-render it)
  function S() { return d.querySelector('.rv-sec'); }
  function show(i) {
    var sec = S(); if (!sec) return; var tabs = [].slice.call(sec.querySelectorAll('.rv-tab')), card = sec.querySelector('.rv-card'); if (!tabs.length || !card) return;
    cur = (i + tabs.length) % tabs.length; var t = tabs[cur], x = { n: t.getAttribute('data-n'), s: t.getAttribute('data-s'), w: t.getAttribute('data-w'), t: t.getAttribute('data-t') };
    tabs.forEach(function (b, j) { b.classList.toggle('on', j === cur); b.setAttribute('aria-selected', j === cur); });
    card.innerHTML = '<div class="rv-top">' + stars(5) + '<span class="rv-ok">✓ Verified Google review</span></div><blockquote>“' + esc(x.t) + '”</blockquote><figcaption><i>' + esc(ini(x.n)) + '</i><span><b>' + esc(x.n) + '</b><small>' + esc(x.s) + ' · ' + esc(x.w) + '</small></span><span class="rv-nav"><button type="button" class="rv-p" aria-label="Previous review">←</button><button type="button" class="rv-n" aria-label="Next review">→</button></span></figcaption><span class="rv-bar"><b></b></span>';
    card.classList.remove('rv-in'); void card.offsetWidth; card.classList.add('rv-in');
    var bar = t.parentNode; if (bar.scrollWidth > bar.clientWidth) { var br = bar.getBoundingClientRect(), tr = t.getBoundingClientRect(); bar.scrollTo({ left: bar.scrollLeft + (tr.left - br.left) - (br.width - tr.width) / 2, behavior: 'smooth' }); }
  }
  function auto() { clearInterval(timer); timer = setInterval(function () { var sec = S(); if (paused || d.hidden || !sec) return; var r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; show(cur + 1); }, 7000); }
  d.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.rv-sec')) return; var t = e.target.closest('.rv-tab'); if (t) { show(+t.getAttribute('data-i')); auto(); } if (e.target.closest('.rv-n, .rv-tr')) { show(cur + 1); auto(); } if (e.target.closest('.rv-p, .rv-tl')) { show(cur - 1); auto(); } });
  d.addEventListener('mouseover', function (e) { var on = !!(e.target.closest && e.target.closest('.rv-sec')); if (on !== paused) { paused = on; var sec = S(); if (sec) sec.classList.toggle('rv-hold', on); } });
  retab(); setInterval(function () { var b = d.querySelector('.rv-sec .rv-tabs'), f = b && b.querySelector('.rv-tab'); retab(); if (f && b.querySelector('.rv-tab') !== f) show(0); }, 1500);
  if (!S()) return;
  show(0);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) auto();
})();
