/* Real Google reviews: rating card, name tabs and a large quote that changes on its own (pauses on hover). */
(function () {
  var d = document, R = window.BL_REVIEWS; if (!R || !d.body) return;
  var path = location.pathname.toLowerCase();
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var topic = /famil|depend|spouse|child|parent|newborn/.test(path) ? /famil|wife|visa/i : /golden/.test(path) ? /golden/i : /business|company|licen|pro|setup/.test(path) ? /pro|paper|business/i : null;
  var items = R.items.slice();
  if (topic) items.sort(function (a, b) { return (topic.test(b.s + b.t) ? 1 : 0) - (topic.test(a.s + a.t) ? 1 : 0); });
  items = items.slice(0, 8);
  var STAR = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#f5b301" d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
  var stars = function (n) { return '<span class="rv-st" aria-label="' + n + ' out of 5 stars">' + Array(n + 1).join(STAR) + '</span>'; };
  var G = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#4285F4" d="M45 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8a10 10 0 0 1-4.4 6.6v5.5h7.1C42.6 36.8 45 31.2 45 24.5z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.4l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7A22 22 0 0 0 24 46z"/><path fill="#FBBC05" d="M11.8 28.2a13 13 0 0 1 0-8.4v-5.7H4.5a22 22 0 0 0 0 19.8z"/><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3A22 22 0 0 0 4.5 14.1l7.3 5.7c1.7-5.2 6.5-9 12.2-9z"/></svg>';
  var ini = function (n) { return n.replace(/[^\p{L} ]/gu, '').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || '★'; };
  var sec = d.createElement('section'); sec.className = 'rv-sec'; sec.setAttribute('aria-label', 'Google reviews');
  sec.innerHTML = '<div class="rv-wrap"><div class="rv-score"><span class="rv-g">' + G + ' Google reviews</span><b class="rv-big">' + R.rating.toFixed(1) + '</b>' + stars(5) +
    '<p>From <strong>' + R.count + ' reviews</strong> on our Google Business profile</p><div class="rv-faces">' + items.slice(0, 5).map(function (x) { return '<i>' + esc(ini(x.n)) + '</i>'; }).join('') + '</div>' +
    '<a class="rv-link" href="' + R.url + '" target="_blank" rel="noopener">Read all reviews on Google →</a></div>' +
    '<div class="rv-main"><p class="rv-eye">Clients in their own words</p><div class="rv-tabs" role="tablist">' + items.map(function (x, i) { return '<button type="button" role="tab" class="rv-tab" data-i="' + i + '"><i>' + esc(ini(x.n)) + '</i><span><b>' + esc(x.n) + '</b><small>' + esc(x.s) + '</small></span></button>'; }).join('') + '</div>' +
    '<figure class="rv-card" aria-live="polite"></figure></div></div>';
  var card = sec.querySelector('.rv-card'), tabs = [].slice.call(sec.querySelectorAll('.rv-tab')), cur = -1, timer = 0, paused = false;
  function show(i) {
    cur = (i + items.length) % items.length; var x = items[cur];
    tabs.forEach(function (t, j) { t.classList.toggle('on', j === cur); t.setAttribute('aria-selected', j === cur); });
    card.innerHTML = '<div class="rv-top">' + stars(5) + '<span class="rv-ok">✓ Verified Google review</span></div><blockquote>“' + esc(x.t) + '”</blockquote><figcaption><i>' + esc(ini(x.n)) + '</i><span><b>' + esc(x.n) + '</b><small>' + esc(x.s) + ' · ' + esc(x.w) + '</small></span><span class="rv-nav"><button type="button" class="rv-p" aria-label="Previous review">←</button><button type="button" class="rv-n" aria-label="Next review">→</button></span></figcaption><span class="rv-bar"><b></b></span>';
    card.classList.remove('rv-in'); void card.offsetWidth; card.classList.add('rv-in');
    var ac = tabs[cur]; if (ac && ac.parentNode.scrollWidth > ac.parentNode.clientWidth) ac.parentNode.scrollTo({ left: ac.offsetLeft - 20, behavior: 'smooth' });
  }
  function auto() { clearInterval(timer); timer = setInterval(function () { if (!paused && !d.hidden) show(cur + 1); }, 7000); }
  sec.addEventListener('click', function (e) { var t = e.target.closest('.rv-tab'); if (t) { show(+t.getAttribute('data-i')); auto(); } if (e.target.closest('.rv-n')) { show(cur + 1); auto(); } if (e.target.closest('.rv-p')) { show(cur - 1); auto(); } });
  sec.addEventListener('mouseenter', function () { paused = true; sec.classList.add('rv-hold'); }); sec.addEventListener('mouseleave', function () { paused = false; sec.classList.remove('rv-hold'); });
  show(0); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) auto();
  function place() {
  // where it goes: in place of the old "write a review" band, else before the closing call-to-action, else before the footer
    var band = d.querySelector('.blc-gband'), spot;
    if (band) { spot = band.closest('section') || band; if (spot.tagName === 'SECTION' && spot.querySelectorAll('h2').length <= 1) spot.replaceWith(sec); else band.replaceWith(sec); return; }
    spot = d.querySelector('.blc-ctasec') || [].slice.call(d.querySelectorAll('main section, #dc-root section, .bl-page > section')).filter(function (x) { return /ready|get started|talk to|start your/i.test((x.querySelector('h2') || {}).textContent || ''); }).pop();
    if (spot && spot.parentNode) spot.parentNode.insertBefore(sec, spot);
    else { var f = d.querySelector('footer'); if (f && f.parentNode) f.parentNode.insertBefore(sec, f); }
  }
  place();
  function keepIn(el, place) { var n = 0, t = setInterval(function () { if (!el.isConnected) place(); if (++n > 40) clearInterval(t); }, 400); if (window.MutationObserver) { var mo = new MutationObserver(function () { if (!el.isConnected) place(); }); mo.observe(document.body, { childList: true, subtree: true }); setTimeout(function () { mo.disconnect(); }, 20000); } }
  keepIn(sec, place);
})();
