/* Brightlink motion pack: 3D boxes, word-by-word headings, pictures in perspective, and a chapter rail that tells the page's story.
   Only transform and opacity are animated; everything stops for people who prefer less motion. */
(function () {
  var d = document, b = d.body;
  if (!b || !b.classList.contains('pv')) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var BOX = '.blc-card,.blc-dcard,.blc-colcard,.blc-step,.of-card,.blc-askcard,.blc-side-card,.blc-h3card,.blc-gband';
  var SKIP = '.blc-deck,.blc-stack,.lib,.dbk,.gvc,.blc-doccheck,header,footer,nav,form,[data-3d]';
  function ok(e) { return !e.closest(SKIP); }

  /* 1. boxes rise in 3D, one after another inside their row */
  if (!RM && 'IntersectionObserver' in window) {
    var boxes = [].filter.call(d.querySelectorAll(BOX), ok);
    var io = new IntersectionObserver(function (es) {
      var bt = es.filter(function (en) { return en.isIntersecting; }).map(function (en) { return en.target; }); bt.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; }); var per = new Map(); bt.forEach(function (el) { var p = el.parentElement, k = per.get(p) || 0; per.set(p, k + 1); el.style.setProperty('--m3d', Math.min(k, 6) * 40 + 'ms'); el.classList.add('m3-in'); io.unobserve(el); });
    }, { rootMargin: '0px 0px 18% 0px', threshold: 0 });
    boxes.forEach(function (e) {
      var sib = e.parentElement ? [].indexOf.call(e.parentElement.children, e) : 0;
      e.style.setProperty('--m3d', Math.min(sib, 3) * 40 + 'ms');
      e.classList.remove('blc-anim', 'blc-in');
      if (e.getBoundingClientRect().top < innerHeight * 1.05) { e.classList.add('m3-in'); return; }
      e.classList.add('m3'); io.observe(e);
    });
  }

  /* 2. boxes lean toward the pointer, with a soft light on the surface */
  if (!RM && FINE) {
    var cur = null, raf = 0, px = 0, py = 0;
    function paint() {
      raf = 0; if (!cur) return;
      var r = cur.getBoundingClientRect(), x = (px - r.left) / r.width, y = (py - r.top) / r.height;
      var big = r.width > 520 ? 0.45 : 1;
      cur.style.setProperty('--m3x', ((0.5 - y) * 7 * big).toFixed(2) + 'deg');
      cur.style.setProperty('--m3y', ((x - 0.5) * 9 * big).toFixed(2) + 'deg');
      cur.style.setProperty('--m3gx', (x * 100).toFixed(1) + '%');
      cur.style.setProperty('--m3gy', (y * 100).toFixed(1) + '%');
    }
    d.addEventListener('pointermove', function (e) {
      var t = e.target.closest && e.target.closest(BOX);
      if (t && !ok(t)) t = null;
      if (t !== cur) { if (cur) cur.classList.remove('m3-tilt'); cur = t; if (cur) { cur.classList.add('m3-tilt'); if (!cur.querySelector(':scope>.m3-glare')) { var g = d.createElement('span'); g.className = 'm3-glare'; g.setAttribute('aria-hidden', 'true'); cur.appendChild(g); } } }
      px = e.clientX; py = e.clientY; if (cur && !raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    d.addEventListener('pointerleave', function () { if (cur) cur.classList.remove('m3-tilt'); cur = null; });
  }

  /* 3. section headings arrive word by word */
  if (!RM && 'IntersectionObserver' in window) {
    var hs = [].filter.call(d.querySelectorAll('.blc-sec h2, .blc-hero h1'), function (h) { return ok(h) && !h.querySelector('.wr') && !h.classList.contains('wr-h') && !h.closest('.blc-ctasec') && h.textContent.length < 140; });
    var ioh = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('mw-in'); ioh.unobserve(en.target); } });
    }, { rootMargin: '0px 0px 18% 0px', threshold: 0 });
    hs.forEach(function (h) {
      var n = 0;
      (function walk(node) {
        [].slice.call(node.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            var parts = c.textContent.split(/(\s+)/), f = d.createDocumentFragment();
            parts.forEach(function (p) {
              if (!p) return;
              if (/^\s+$/.test(p)) { f.appendChild(d.createTextNode(p)); return; }
              var s = d.createElement('span'); s.className = 'mw'; s.style.setProperty('--mwd', Math.min(n++, 10) * 22 + 'ms'); s.textContent = p; f.appendChild(s);
            });
            node.replaceChild(f, c);
          } else if (c.nodeType === 1 && !/^(svg|img|br)$/i.test(c.tagName)) walk(c);
        });
      })(h);
      h.classList.add('mw-h');
      if (h.getBoundingClientRect().top < innerHeight * 1.05) h.classList.add('mw-in'); else ioh.observe(h);
    });
  }

  /* 4. pictures turn gently in perspective as they pass through the screen */
  if (!RM) {
    var figs = [].filter.call(d.querySelectorAll('.blc-fig, .blc-sec .blc-ill, .blc-side-ill'), function (f) { return ok(f) && !f.closest('.blc-hero'); });
    figs.forEach(function (f) { f.classList.add('m3-fig'); });
    var tick = 0;
    function scroll() {
      tick = 0; var H = innerHeight;
      figs.forEach(function (f) {
        var r = f.getBoundingClientRect(); if (r.bottom < -50 || r.top > H + 50) return;
        var p = ((r.top + r.height / 2) - H / 2) / H; p = Math.max(-1, Math.min(1, p));
        f.style.setProperty('--m3f', (p * 6).toFixed(2) + 'deg');
        f.style.setProperty('--m3s', (1 - Math.abs(p) * 0.04).toFixed(3));
      });
    }
    addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(scroll); }, { passive: true });
    scroll();
  }

  /* 4b. sections that have been read are marked done */
  (function () {
    var secs = [].slice.call(d.querySelectorAll('.blc-chap,.blc-sec:not(.blc-ctasec)'));
    if (!secs.length) return; var t3 = 0;
    function mark() { t3 = 0; var H = innerHeight; secs.forEach(function (x) { var r = x.getBoundingClientRect(); x.classList.toggle('is-read', r.bottom < H * 0.55); x.classList.toggle('is-now', r.top < H * 0.55 && r.bottom >= H * 0.55); }); }
    addEventListener('scroll', function () { if (!t3) t3 = requestAnimationFrame(mark); }, { passive: true }); mark();
  })();

  /* 5. "On this page": every section listed, done ones ticked, the current one lit (sidebar card, floating card on wide screens, or a card under the hero) */
  (function () {
    if (!b.classList.contains('blc-content')) return;
    var post = d.querySelector('.blc-post-s .blc-toc');
    var heads, box;
    if (post) {
      heads = [].map.call(post.querySelectorAll('a'), function (a) { return d.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
      box = post;
      var side = post.parentNode; side.insertBefore(post, side.firstChild);
    } else {
      heads = [].filter.call(d.querySelectorAll('.blc-sec h2'), function (h) { return ok(h) && !h.closest('.blc-ctasec, .rv-sec, .ml-sec, .pl-sec, .fz-sec, .kt-svcfaq') && h.textContent.trim().length > 2 && h.offsetParent; }).slice(0, 12);
      if (heads.length < 3) return;
      box = d.createElement('nav'); box.setAttribute('aria-label', 'On this page');
    }
    var list = '<span class="tc-k">On this page</span><ol>';
    heads.forEach(function (h, i) {
      if (!h.id) h.id = 'ch-' + (i + 1);
      var t = h.textContent.replace(/\s+/g, ' ').replace(/^\d+[.)]\s*/, '').trim(); if (t.length > 80) t = t.slice(0, 78).replace(/\s\S*$/, '') + '…';
      list += '<li><a href="#' + h.id + '"><i>' + (i < 9 ? '0' : '') + (i + 1) + '</i><span>' + t.replace(/</g, '&lt;') + '</span></a></li>';
    });
    box.innerHTML = list + '</ol>';
    box.classList.add('tc');
    var wide = innerWidth >= 1000;
    if (post && wide) { box.classList.add('tc-float'); b.appendChild(box); }
    if (!post && wide) { box.classList.add('tc-float'); b.appendChild(box); }
    else if (!post) {
      var sideEl = d.querySelector('.blc-with-side .blc-side');
      if (sideEl) { box.classList.add('tc-side'); sideEl.insertBefore(box, sideEl.firstChild); }
      else {
        var h1 = d.querySelector('h1'), first = (h1 && h1.closest('section')) || d.querySelector('.blc-hero, .blc-sec'); if (!first) return;
        var wrap = d.createElement('section'); wrap.className = 'tc-inline-sec'; wrap.innerHTML = '<div class="blc-wrap"></div>';
        box.classList.add('tc-inline'); wrap.firstChild.appendChild(box); first.parentNode.insertBefore(wrap, first.nextSibling);
      }
    }
    var links = [].slice.call(box.querySelectorAll('a')), on = -2, t2 = 0;
    function upd() {
      t2 = 0; var k = -1;
      heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < innerHeight * 0.4) k = i; });
      if (k !== on) { on = k; links.forEach(function (a, i) { a.classList.toggle('on', i === k); a.classList.toggle('done', i < k); }); var ca = links[k]; if (ca && box.scrollHeight > box.clientHeight + 4) { var li = ca.closest('li') || ca; var top = li.offsetTop - box.clientHeight / 2 + li.offsetHeight / 2; box.scrollTo({ top: Math.max(0, top), behavior: 'smooth' }); } }
      if (box.classList.contains('tc-float')) { var max = d.documentElement.scrollHeight - innerHeight; box.classList.toggle('show', scrollY > innerHeight * 0.5 && scrollY < max - innerHeight * 0.4); }
    }
    addEventListener('scroll', function () { if (!t2) t2 = requestAnimationFrame(upd); }, { passive: true });
    upd();
    links.forEach(function (a) { a.addEventListener('click', function (e) { var h = d.getElementById(a.getAttribute('href').slice(1)); if (!h) return; e.preventDefault(); scrollTo({ top: h.getBoundingClientRect().top + scrollY - 110, behavior: RM ? 'auto' : 'smooth' }); }); });
  })();
})();
