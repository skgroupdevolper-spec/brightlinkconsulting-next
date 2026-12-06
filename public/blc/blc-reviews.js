/* Real Google reviews: rating card, name tabs and a large quote that changes on its own (pauses on hover). */
(function () {
  var d = document, R = window.BL_REVIEWS; if (!R || !d.body) return;
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var STAR = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#f5b301" d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
  var stars = function (n) { return '<span class="rv-st" aria-label="' + n + ' out of 5 stars">' + Array(n + 1).join(STAR) + '</span>'; };
  var ini = function (n) { return n.replace(/[^\p{L} ]/gu, '').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || '★'; };
  var cur = 0, timer = 0, paused = false;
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
  function auto() { clearInterval(timer); timer = setInterval(function () { if (!paused && !d.hidden && S()) show(cur + 1); }, 7000); }
  d.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.rv-sec')) return; var t = e.target.closest('.rv-tab'); if (t) { show(+t.getAttribute('data-i')); auto(); } if (e.target.closest('.rv-n, .rv-tr')) { show(cur + 1); auto(); } if (e.target.closest('.rv-p, .rv-tl')) { show(cur - 1); auto(); } });
  d.addEventListener('mouseover', function (e) { var on = !!(e.target.closest && e.target.closest('.rv-sec')); if (on !== paused) { paused = on; var sec = S(); if (sec) sec.classList.toggle('rv-hold', on); } });
  if (!S()) return;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) auto();
})();
