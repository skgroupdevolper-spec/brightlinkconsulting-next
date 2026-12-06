/* Service page layout v2: every service page follows one section order
   hero > stats > authorities > tools > who it's for > risk (3D clock) > process > quote > full guide (collapsible) > FAQ > reviews > CTA.
   Runs last, after the other page scripts have added their sections. */
(function () {
  var d = document, b = d.body, p = location.pathname.toLowerCase().replace(/^\/[a-z]{2}(?=\/)/, '');
  if (!b.classList.contains('has-sh')) return;
  var hero = d.querySelector('.sh-hero'), page = hero && hero.parentElement;
  if (!page || page.querySelector('.v2-stats')) return;
  var WA = 'https://wa.me/971566556645?text=';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ic(path, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 22) + '" height="' + (s || 22) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>'; }
  function sec(cls, inner) { var s = d.createElement('section'); s.className = 'v2 ' + cls; s.innerHTML = '<div class="v2-in">' + inner + '</div>'; return s; }
  var cr = d.querySelector('.sh-hero .blc-crumbs > :last-child'), title = ((cr && cr.textContent.trim().length > 3 ? cr : d.querySelector('.sh-h1')) || {}).textContent || 'this service'; title = title.replace(/\s+/g, ' ').trim();
  var kind = /golden|visa|emirates|medical|labor|employment/.test(p) ? 'visa' : /tax|vat|audit|account|aml|trc/.test(p) ? 'tax' : /attest|mofa|mea-|notary|translation|poa|legaliz/.test(p) ? 'doc' : 'biz';
  var I = { star: 'm12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z', chat: 'M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 21l2.2-5.3A8.4 8.4 0 1 1 21 11.5Z', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2', shield: 'M12 2 4 6v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6zM9 12l2 2 4-4', rocket: 'M13 2 4 14h7l-1 8 9-12h-7z', biz: 'M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6', user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', fam: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8', globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18', doc: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8ZM14 3v5h5', cap: 'M22 10 12 5 2 10l10 5 10-5ZM6 12v5c3 2 9 2 12 0v-5', alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z', bank: 'M3 10 12 4l9 6M5 10v8m4-8v8m6-8v8m4-8v8M3 21h18', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4' };

  /* 1. stats bar (real figures only) */
  var stats = sec('v2-stats', [['4.8', 'Google rating', I.star], ['45', 'Google reviews', I.chat], ['13+ yrs', 'In the UAE', I.clock], ['DET', 'Licensed consultancy', I.shield]].map(function (x) { return '<div><i>' + ic(x[2]) + '</i><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join(''));

  /* 2. authorities we work with */
  var AUTH = ['Dubai DET', 'GDRFA', 'ICP', 'MOHRE', 'Federal Tax Authority', 'MOFA', 'Dubai Land Department', 'Free zone authorities', 'Abu Dhabi ADDED', 'Sharjah SEDD'];
  var auth = sec('v2-auth', '<p class="v2-k">Authorities we deal with every day</p><div class="v2-marq"><div>' + AUTH.concat(AUTH).map(function (a) { return '<span>' + ic(I.shield, 16) + esc(a) + '</span>'; }).join('') + '</div></div>');

  /* 3. who it's for */
  var WHO = {
    biz: [['Startups & first-time founders', 'You want a licence, a visa and a bank account without learning every rule yourself.', I.rocket], ['Growing SMEs', 'You need renewals, amendments and more visas handled on time.', I.biz], ['Freelancers & consultants', 'You want a simple, low-cost licence that lets you invoice legally.', I.user], ['International companies', 'You are opening a branch or moving a team to the UAE.', I.globe]],
    visa: [['Investors & property owners', 'Your investment or property can qualify you for long-term residency.', I.biz], ['Professionals & employees', 'Your salary and degree can open a 10-year route.', I.user], ['Families & dependents', 'You want your spouse, children or parents with you.', I.fam], ['Retirees & students', 'There are dedicated routes for retirees and top students.', I.cap]],
    tax: [['New companies', 'You must register for corporate tax, even if no tax is due.', I.rocket], ['SMEs filing returns', 'You want returns filed right and every deadline met.', I.doc], ['Free zone companies', 'You want to keep the 0% rate on qualifying income.', I.shield], ['Groups & holding companies', 'You need group relief, transfer pricing or audits handled.', I.bank]],
    doc: [['Employees & job seekers', 'Your degree must be attested for a work permit.', I.user], ['Students & graduates', 'Your certificates need attestation for study or equivalency.', I.cap], ['Families', 'Marriage and birth certificates are needed for family visas.', I.fam], ['Companies', 'Commercial documents need legalising for UAE or abroad.', I.biz]]
  }[kind];
  var who = sec('v2-who', '<div class="v2-head"><p class="v2-k">Who it’s for</p><h2>Is this service <em>right for you?</em></h2><p>If one of these sounds like you, we can take it from here.</p></div><div class="v2-who-g">' +
    WHO.map(function (w, i) { return '<article><span class="v2-n">0' + (i + 1) + '</span><i>' + ic(w[2], 24) + '</i><h3>' + esc(w[0]) + '</h3><p>' + esc(w[1]) + '</p><a target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, about ' + title + ': ' + w[0] + '. Can you help?') + '">This is me →</a></article>'; }).join('') + '</div>');

  /* 4. risk section with a ticking 3D watch */
  var RISK = {
    biz: ['What happens if you wait?', ['Government fines start to build up after expiry.', 'Bank, visa and tenancy services can be blocked.', 'Clients, contracts and tenders can be lost.']],
    visa: ['Why timing matters', ['Overstay fines are charged for every day.', 'An expired visa can block travel and new applications.', 'Family visas linked to yours stop with it.']],
    tax: ['The cost of missing a deadline', ['Late registration and late filing carry penalties.', 'Unpaid tax keeps adding penalties each month.', 'Late filers are more likely to be audited.']],
    doc: ['Why getting it right first time matters', ['A rejected document means starting again.', 'Job offers and university places can lapse while you wait.', 'Repeat attestation means paying the fees twice.']]
  }[kind];
  var ticks = ''; for (var t = 0; t < 60; t++) ticks += '<i style="transform:rotate(' + t * 6 + 'deg)"' + (t % 5 ? '' : ' class="h"') + '></i>';
  var risk = sec('v2-risk', '<div class="v2-watch" aria-hidden="true"><div class="v2-wf">' + ticks + '<b class="wh"></b><b class="wm"></b><b class="ws"></b><em></em><span class="v2-wl">ACT IN TIME</span></div><span class="v2-tag t1">' + ic(I.alert, 14) + 'Deadline</span><span class="v2-tag t2">' + ic(I.clock, 14) + 'Ticking</span><span class="v2-tag t3">' + ic(I.lock, 14) + 'Blocked</span></div>' +
    '<div class="v2-rt"><p class="v2-k">The wake-up call</p><h2>' + esc(RISK[0]) + '</h2><ul>' + RISK[1].map(function (r) { return '<li><i>' + ic(I.alert, 18) + '</i>' + esc(r) + '</li>'; }).join('') + '</ul><a class="v2-btn" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, I need help with ' + title + ' before a deadline.') + '">Sort it out now <span>→</span></a></div>');
  function tick() { var n = new Date(), s = n.getSeconds(), m = n.getMinutes(), h = n.getHours() % 12; var f = risk.querySelector('.v2-wf'); f.querySelector('.ws').style.transform = 'rotate(' + s * 6 + 'deg)'; f.querySelector('.wm').style.transform = 'rotate(' + (m * 6 + s * .1) + 'deg)'; f.querySelector('.wh').style.transform = 'rotate(' + (h * 30 + m * .5) + 'deg)'; }
  tick(); setInterval(tick, 1000);
  risk.addEventListener('mousemove', function (e) { var w = risk.querySelector('.v2-watch'), r = w.getBoundingClientRect(); w.style.setProperty('--rx', ((e.clientY - r.top) / r.height - .5) * -14 + 'deg'); w.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 18 + 'deg'); });

  /* numbered step grids become the same scroll timeline */
  [].forEach.call(page.querySelectorAll('.blc-vsteps'), function (vs) {
    var steps = [].filter.call(vs.children, function (c) { return c.classList.contains('blc-vstep'); }); if (steps.length < 3) return;
    var ol = d.createElement('ol'); ol.className = 'tl-list';
    steps.forEach(function (st, i) { var body = st.querySelector('.blc-vstep-b') || st; var li = d.createElement('li'); li.className = 'tl-item'; li.innerHTML = '<span class="tl-n">' + (i + 1) + '</span><div class="tl-b"></div>'; [].slice.call(body.childNodes).forEach(function (n) { li.lastChild.appendChild(n); }); ol.appendChild(li); });
    [].forEach.call(ol.querySelectorAll('*'), function (x) { x.classList.remove('blc-anim'); x.removeAttribute('style'); });
    vs.parentNode.replaceChild(ol, vs);
  });
  /* long sections with several sub-headings are split, one section per heading, so each part lands in the right place */
  function splitSec(g) {
    var hs = [].slice.call(g.querySelectorAll('h2,h3')).filter(function (h) { return !h.closest('.blc-card,.blc-accs,.kt-faq,table,.blc-cards,li,.tl-list,.kt-steps,.pk-grid'); });
    if (hs.length < 2) return [g];
    var box = hs[0].parentNode;
    hs = hs.filter(function (h) { return h.parentNode === box; });
    if (hs.length < 2) return [g];
    var parts = [], cur = null;
    [].slice.call(box.childNodes).forEach(function (n) { if (n.nodeType === 1 && hs.indexOf(n) > -1) { cur = []; parts.push(cur); } if (cur && parts.length > 1) cur.push(n); });
    var out = [g];
    parts.slice(1).forEach(function (nodes) {
      var ns = d.createElement('section'); ns.className = 'blc-sec';
      ns.innerHTML = '<div class="blc-wrap"><div class="blc-flow"></div></div>';
      var f = ns.querySelector('.blc-flow'); nodes.forEach(function (n) { f.appendChild(n); });
      g.parentNode.insertBefore(ns, out[out.length - 1].nextSibling); out.push(ns);
    });
    return out;
  }
  [].slice.call(page.children).forEach(function (c) { if (c.matches('section.blc-sec') && !c.matches('.blc-ctasec,.tc-inline-sec')) splitSec(c); });
  /* 5. sort the existing sections */
  var kids = [].slice.call(page.children), TOOLS = '.sv-need,.sv-exp,.bk-sec,.ct-sec,.vt-sec,.pr-sec,.pk-sit,.gv-sec,.ml-sec,.pl-sec,.fz-sec,.kt-band';
  var tools = [], process = [], quote = [], faq = [], reviews = [], cta = [], tail = [], guide = [];
  kids.forEach(function (c) {
    if (c === hero || c.matches('.tc-inline-sec')) return;
    if (c.matches(TOOLS)) tools.push(c);
    else if (c.matches('.sv-quote')) quote.push(c);
    else if (c.matches('.rv-sec')) reviews.push(c);
    else if (c.matches('.blc-ctasec')) cta.push(c);
    else if (c.matches('.blc-dir, .blc-cta-s, .kt-next') || c.tagName !== 'SECTION') tail.push(c);
    else if (c.querySelector('.kt-faq, .blc-accs') && /faq|question/i.test((c.querySelector('h2') || {}).textContent || '')) faq.push(c);
    else if (c.querySelector('.kt-steps, .tl-list, .pk-grid, .rt-bar')) process.push(c);
    else guide.push(c);
  });
  var gbox = null;
  // a heading named "Conclusion" or "Final thoughts" becomes a highlighted summary box
  guide.forEach(function (g) {
    var h = g.querySelector('h2,h3');
    if (h && /^(conclusion|final thoughts|summary|in summary)\b/i.test(h.textContent.trim())) g.classList.add('v2-concl');
    [].forEach.call(g.querySelectorAll('h3,h4'), function (x) { x.classList.add('v2-ph'); });
  });
  // sections without their own heading join the topic before them
  guide = guide.reduce(function (acc, g) { var h = g.querySelector('h2,h3'); if (!h && acc.length) { var w = acc[acc.length - 1].querySelector('.blc-wrap') || acc[acc.length - 1]; [].slice.call((g.querySelector('.blc-wrap') || g).childNodes).forEach(function (n) { w.appendChild(n); }); g.remove(); } else acc.push(g); return acc; }, []);
  if (guide.length) {
    gbox = sec('v2-guide', '<div class="v2-head"><p class="v2-k">Complete guide</p><h2>Everything about <em>' + esc(title) + '</em></h2><p>Pick a topic. Rules, steps, documents and tips, one at a time.</p></div><div class="v2-gt"><div class="v2-gl" role="tablist"></div><div class="v2-gp"></div></div>');
    var gl = gbox.querySelector('.v2-gl'), gp = gbox.querySelector('.v2-gp'), btns = [];
    guide.forEach(function (g, i) {
      var h = g.querySelector('h2') || g.querySelector('h3'), t = h ? h.textContent.replace(/\s+/g, ' ').trim() : 'More details';
      t = t.replace(/[:：]\s*$/, ''); if (t.length > 70) t = t.slice(0, 66).replace(/\s\S*$/, '') + '…';
      var bt = d.createElement('button'); bt.type = 'button'; bt.setAttribute('role', 'tab');
      bt.innerHTML = '<i>' + (i < 9 ? '0' : '') + (i + 1) + '</i><span>' + esc(t) + '</span><em>→</em>';
      gl.appendChild(bt); btns.push(bt); g.classList.add('v2-pane'); gp.appendChild(g);
      bt.addEventListener('click', function () { show(i, true); });
    });
    var curG = -1;
    function show(i, scroll) {
      if (i === curG) return; curG = i;
      guide.forEach(function (g, j) { g.hidden = j !== i; });
      btns.forEach(function (x, j) { x.classList.toggle('on', j === i); x.setAttribute('aria-selected', j === i); });
      var pane = guide[i]; pane.classList.remove('v2-pin'); void pane.offsetWidth; pane.classList.add('v2-pin');
      [].forEach.call(pane.querySelectorAll('.blc-anim'), function (x) { x.classList.add('blc-in'); });
      dispatchEvent(new Event('scroll'));
      if (scroll && innerWidth < 900) scrollTo({ top: gp.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' });
    }
    show(0);
    d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.tc a'); if (!a) return; var tgt = d.getElementById(a.getAttribute('href').slice(1)); if (!tgt) return; guide.forEach(function (g, j) { if (g.contains(tgt)) show(j); }); }, true);
  }
  var order = [hero].concat(kids.filter(function (c) { return c.matches && c.matches('.tc-inline-sec'); }), [stats, auth], tools, [who, risk], process, quote, gbox ? [gbox] : [], faq, reviews, cta, tail);
  order.forEach(function (n) { page.appendChild(n); });
  b.classList.add('v2-on');

  /* scroll motion: cards rise in with a 3D tilt */
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var REV = '.v2-who-g article,.v2-rt li,.v2-stats .v2-in>div,.sh-tiles>div,.tl-item,.rt-cond li,.bk-ps button,.gv-ps button,.pk-card,.sv-qs li,.kt-step,.blc-card,.blc-step,.v2-gl button,.rv-card,.rv-side,.kt-faq>*,.blc-accs>*,.sv-tool .sv-opts>*,.sv-need-g>*,.blc-dir a,.blc-pcards>*,.v2-risk .v2-rk,.blc-cols>.blc-col,.v2-pane table';
  if (!RM && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('v2-in-v'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    [].forEach.call(page.querySelectorAll(REV), function (el, i) {
      var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) return;
      var sib = el.parentNode ? [].indexOf.call(el.parentNode.children, el) : i;
      el.classList.add('v2-rv', 'v2-fly', ['fl-l', 'fl-u', 'fl-r', 'fl-f'][sib % 4]); el.style.setProperty('--d', (sib % 6) * 90 + 'ms'); io.observe(el);
    });
  }

  /* timelines: the line fills as you scroll, passed steps turn into ticks */
  var tls = [].slice.call(page.querySelectorAll('.tl-list'));
  tls.forEach(function (tl) { if (!tl.querySelector('.tl-fill')) { var f = d.createElement('span'); f.className = 'tl-fill'; tl.appendChild(f); } });
  function tlUpd() {
    tls.forEach(function (tl) {
      if (!tl.offsetParent) return;
      var r = tl.getBoundingClientRect(), mark = innerHeight * 0.55, items = [].slice.call(tl.querySelectorAll('.tl-item'));
      var p = Math.max(0, Math.min(1, (mark - r.top) / Math.max(1, r.height)));
      tl.querySelector('.tl-fill').style.transform = 'scaleY(' + p + ')';
      items.forEach(function (it) { var q = it.querySelector('.tl-n').getBoundingClientRect(), c = q.top + q.height / 2; it.classList.toggle('done', c < mark - 60); it.classList.toggle('on', c >= mark - 60 && c < mark + 80); });
    });
  }
  var tq = 0; addEventListener('scroll', function () { if (!tq) tq = requestAnimationFrame(function () { tq = 0; tlUpd(); }); }, { passive: true });
  addEventListener('resize', tlUpd); tlUpd();

  if (!RM) {
    /* quote form floats in 3D with the mouse */
    var form = hero.querySelector('.sh-form');
    if (form && matchMedia('(pointer: fine)').matches) {
      hero.addEventListener('mousemove', function (e) { var r = form.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; form.style.transform = 'perspective(1100px) rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 6).toFixed(2) + 'deg)'; });
      hero.addEventListener('mouseleave', function () { form.style.transform = ''; });
    }
    /* stats count up when they come into view */
    var sb = stats.querySelectorAll('b');
    if ('IntersectionObserver' in window) {
      var so = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; so.disconnect();
        [].forEach.call(sb, function (el) { var m = el.textContent.match(/^([\d.]+)(.*)$/); if (!m) return; var to = +m[1], dec = (m[1].split('.')[1] || '').length, t0 = performance.now();
          (function f(now) { var k = Math.min(1, (now - t0) / 1200), e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toFixed(dec) + m[2]; if (k < 1) requestAnimationFrame(f); })(t0); });
      }, { threshold: .4 }); so.observe(stats);
    }
    /* hero: floating 3D shapes that drift with mouse and scroll */
    if (!hero.querySelector('.sh-3d')) {
      var fl = document.createElement('div'); fl.className = 'sh-3d'; fl.setAttribute('aria-hidden', 'true');
      fl.innerHTML = '<i class="f-ring"></i><i class="f-cube"><b></b><b></b><b></b><b></b><b></b><b></b></i><i class="f-disc"></i><i class="f-dot"></i>';
      hero.insertBefore(fl, hero.firstChild);
      hero.addEventListener('mousemove', function (e) { var r = hero.getBoundingClientRect(); fl.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); fl.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
    }
    /* buttons: magnetic pull and light that follows the pointer */
    if (matchMedia('(pointer: fine)').matches) [].forEach.call(page.querySelectorAll('.sh-b1,.sh-b2,.v2-btn,.sh-next'), function (b) {
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; b.style.setProperty('--gx', x + 'px'); b.style.setProperty('--gy', y + 'px'); b.style.translate = ((x / r.width - .5) * 8).toFixed(1) + 'px ' + ((y / r.height - .5) * 6).toFixed(1) + 'px'; });
      b.addEventListener('mouseleave', function () { b.style.translate = ''; });
    });
    /* scroll depth: sections tip back in 3D as they enter and leave the screen */
    var dep = [].slice.call(page.querySelectorAll('.v2-stats>div,.v2-who-g article,.tl-item,.pk-card,.sh-tiles>div,.v2-risk .v2-watch,.rv-card,.blc-ctasec>*'));
    dep.forEach(function (d) { d.classList.add('v2-dp'); });
    function depUpd() { var vh = innerHeight; dep.forEach(function (d) { var r = d.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return; var k = ((r.top + r.height / 2) / vh - .5) * 2; k = Math.max(-1, Math.min(1, k)); d.style.setProperty('--dk', k.toFixed(3)); }); }
    var dq = 0; addEventListener('scroll', function () { if (!dq) dq = requestAnimationFrame(function () { dq = 0; depUpd(); }); }, { passive: true }); depUpd();
    /* safety: anything that should have flown in but was missed shows once it is on screen */
    var flyLeft = [].slice.call(page.querySelectorAll('.v2-fly:not(.v2-in-v)'));
    /* colour on scroll: the section in view lights up, page tint follows scroll progress */
    var secs = [].slice.call(page.children).filter(function (c) { return c.tagName === 'SECTION' && !c.matches('.sh-hero'); });
    secs.forEach(function (c) { c.classList.add('v2-glow'); });
    function litUpd() {
      var vh = innerHeight, de = d.documentElement;
      de.style.setProperty('--sp', Math.min(1, scrollY / Math.max(1, de.scrollHeight - vh)).toFixed(3));
      secs.forEach(function (c) { var r = c.getBoundingClientRect(), on = r.top < vh * .6 && r.bottom > vh * .4; if (on !== c.classList.contains('v2-lit')) c.classList.toggle('v2-lit', on); });
      if (flyLeft.length) flyLeft = flyLeft.filter(function (e) { if (e.classList.contains('v2-in-v')) return false; var r = e.getBoundingClientRect(); if (r.height && r.top < vh * .95 && r.bottom > 0) { e.classList.add('v2-in-v'); return false; } return true; });
    }
    var lq = 0; addEventListener('scroll', function () { if (!lq) lq = requestAnimationFrame(function () { lq = 0; litUpd(); }); }, { passive: true }); litUpd();
    /* light glare follows the pointer on cards */
    if (matchMedia('(pointer: fine)').matches) [].forEach.call(page.querySelectorAll('.v2-who-g article,.pk-card,.tl-body,.v2-stats>div,.blc-card,.v2-pane ul.blc-list>li,.rv-card'), function (c) {
      c.classList.add('v2-glr');
      c.addEventListener('mousemove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--lx', (e.clientX - r.left) + 'px'); c.style.setProperty('--ly', (e.clientY - r.top) + 'px'); });
    });
    /* hero tiles and who-cards follow the mouse slightly */
    [].forEach.call(page.querySelectorAll('.v2-who-g article,.sh-tiles>div,.pk-card,.v2-stats>div,.tl-body'), function (c) {
      c.addEventListener('mousemove', function (e) { var r = c.getBoundingClientRect(); c.style.transform = 'perspective(800px) rotateX(' + (((e.clientY - r.top) / r.height - .5) * -8).toFixed(2) + 'deg) rotateY(' + (((e.clientX - r.left) / r.width - .5) * 10).toFixed(2) + 'deg) translateY(-4px)'; });
      c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });
  }
})();
