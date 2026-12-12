/* "On this page" on every content page that does not already have one (client pages build their own in blc-hp.js).
   A slim rail of numbers on the left that ticks as you read; hovering it shows the section titles. Phones get a small
   icon on the left that opens the list. */
(function () {
  var d = document;
  function run() {
    if (location.pathname === '/' || /^\/(ar|ur|hi|fr|ru|zh|de|es|tr|fa|bn|ml|ta|tl|it|pt|ja|ko|id|nl)\/$/.test(location.pathname)) return; /* home */
    if (d.querySelector('.bl-toc') || d.body.hasAttribute('data-notoc')) return;
    [].forEach.call(d.querySelectorAll('.tc-float:not(.hm-rail)'), function (e) { e.style.display = 'none'; });
    var SKIP = 'header,footer,nav,aside,dialog,.hx,.blc-hero,.sh-hero,.rv-sec,.blc-cta-s,.blc-dir,.blc-pn,.mm,.lg-pop,.lg-toc,.ft-g,[hidden],.v2-jr,.v2-dash,.wc-panel,.bl-chat';
    var seen = [], items = [];
    [].forEach.call(d.querySelectorAll('h2'), function (h) {
      if (h.closest(SKIP)) return;
      var hid = h.closest('section') || h; if (getComputedStyle(hid).display === 'none') return;
      var t = h.textContent.replace(/\s+/g, ' ').trim(); if (!t || t.length > 110) return;
      var sec = h.closest('section'); var box = h.closest('.blc-chap') || (sec && sec.querySelectorAll('h2').length > 1) ? h : (sec || h);
      if (seen.indexOf(box) >= 0) return; seen.push(box);
      if (!box.id) box.id = (h.id || 'sec') + '-t' + items.length;
      items.push({ el: box, t: t });
    });
    if (items.length < 4) return;
    var tick = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    var nav = d.createElement('aside'); nav.className = 'hp-tree bl-toc'; nav.setAttribute('aria-label', 'On this page');
    nav.innerHTML = '<div class="hp-tree-h"><b>On this page</b><span class="hp-tree-p">0%</span><button type="button" class="bl-toc-x" aria-label="Close">&times;</button></div><div class="hp-tree-bar"><i></i></div><ol>' + items.map(function (it, i) {
      var n = ('0' + (i + 1)).slice(-2);
      return '<li><a href="#' + it.el.id + '"><span class="hp-dot"><em>' + n + '</em>' + tick + '</span><small>' + n + '</small><span class="bl-toc-t">' + it.t.replace(/</g, '&lt;') + '</span></a></li>';
    }).join('') + '</ol>';
    var btn = d.createElement('button'); btn.type = 'button'; btn.className = 'bl-toc-btn'; btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'On this page');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg><b>0%</b>';
    d.body.appendChild(nav); d.body.appendChild(btn); d.body.classList.add('has-bl-toc');
    nav.querySelector('.bl-toc-x').addEventListener('click', function () { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); });
    btn.addEventListener('click', function () { var o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a') && innerWidth < 1100) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') nav.classList.remove('open'); });
    d.addEventListener('click', function (e) { if (nav.classList.contains('open') && !nav.contains(e.target) && !btn.contains(e.target)) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
    var lis = [].slice.call(nav.querySelectorAll('li')), first = items[0].el, last = items[items.length - 1].el;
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
    addEventListener('resize', onScroll);
    onScroll();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { setTimeout(run, 400); }); else setTimeout(run, 400);
})();
