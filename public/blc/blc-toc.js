/* "On this page" on every content page that does not already have one (client pages build their own in blc-hp.js).
   A slim numbered rail on the left that ticks as you read; it opens to the full list on hover or tap, and stays open
   on screens wide enough to hold it beside the content. Phones get a small "On this page" button that opens it. */
(function () {
  var d = document;
  function run() {
    if (location.pathname === '/' || /^\/(ar|ur|hi|fr|ru|zh|de|es|tr|fa|bn|ml|ta|tl|it|pt|ja|ko|id|nl)\/$/.test(location.pathname)) return; /* home */
    if (d.querySelector('.hpx,.hp-root,.hp-tree,.bl-toc') || d.body.hasAttribute('data-notoc')) return;
    [].forEach.call(d.querySelectorAll('.tc-float:not(.hm-rail)'), function (e) { e.style.display = 'none'; });
    var SKIP = 'header,footer,nav,aside,dialog,.hx,.blc-hero,.sh-hero,.rv-sec,.blc-cta-s,.blc-dir,.blc-pn,.mm,.lg-pop,.lg-toc,.ft-g,[hidden],.v2-jr,.v2-dash,.wc-panel,.bl-chat';
    var seen = [], items = [];
    [].forEach.call(d.querySelectorAll('h2'), function (h) {
      if (h.closest(SKIP)) return;
      var hid = h.closest('section') || h; if (getComputedStyle(hid).display === 'none') return;
      var t = h.textContent.replace(/\s+/g, ' ').trim(); if (!t || t.length > 110) return;
      var box = h.closest('.blc-chap') ? h : (h.closest('section') || h);
      if (seen.indexOf(box) >= 0) return; seen.push(box);
      if (!box.id) box.id = (h.id || 'sec') + '-t' + items.length;
      items.push({ el: box, t: t });
    });
    if (items.length < 4) return;
    var tick = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    var nav = d.createElement('aside'); nav.className = 'hp-tree bl-toc'; nav.setAttribute('aria-label', 'On this page');
    nav.innerHTML = '<div class="hp-tree-h"><b>On this page</b><span class="hp-tree-p">0%</span></div><div class="hp-tree-bar"><i></i></div><ol>' + items.map(function (it, i) {
      var n = ('0' + (i + 1)).slice(-2);
      return '<li><a href="#' + it.el.id + '"><span class="hp-dot"><em>' + n + '</em>' + tick + '</span><small>' + n + '</small><span class="bl-toc-t">' + it.t.replace(/</g, '&lt;') + '</span></a></li>';
    }).join('') + '</ol>';
    var btn = d.createElement('button'); btn.type = 'button'; btn.className = 'bl-toc-btn'; btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span>On this page</span><b>0%</b>';
    d.body.appendChild(nav); d.body.appendChild(btn); d.body.classList.add('has-bl-toc');
    btn.addEventListener('click', function () { var o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a') && innerWidth < 1100) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') nav.classList.remove('open'); });
    var lis = [].slice.call(nav.querySelectorAll('li')), first = items[0].el, last = items[items.length - 1].el;
    function wide() { /* room beside the content for the full list */
      var c = first.querySelector('.wrap,.blc-w,.container,[class*=wrap]') || first, r = c.getBoundingClientRect();
      nav.classList.toggle('wide', innerWidth >= 1100 && r.left >= 320);
    }
    function onScroll() {
      var y = innerHeight * .35, cur = -1;
      items.forEach(function (it, i) { if (it.el.getBoundingClientRect().top < y) cur = i; });
      lis.forEach(function (li, i) { li.classList.toggle('done', i < cur); li.classList.toggle('on', i === cur); });
      var top = first.getBoundingClientRect().top + scrollY, end = last.getBoundingClientRect().bottom + scrollY;
      var p = Math.max(0, Math.min(1, (scrollY + y - top) / Math.max(1, end - top)));
      var pc = Math.round(p * 100) + '%';
      nav.querySelector('.hp-tree-bar i').style.width = pc; nav.querySelector('.hp-tree-p').textContent = pc; btn.querySelector('b').textContent = pc;
      /* only while the reader is inside the content */
      var show = first.getBoundingClientRect().top < innerHeight * .8 && last.getBoundingClientRect().bottom > innerHeight * .2;
      nav.classList.toggle('vis', show); btn.classList.toggle('vis', show);
    }
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', function () { wide(); onScroll(); });
    wide(); onScroll();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { setTimeout(run, 400); }); else setTimeout(run, 400);
})();
