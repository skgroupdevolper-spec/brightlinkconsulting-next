/* Client pages (html_port.py): a chapter tree that ticks as you scroll, step grids as a timeline,
   icon badges on cards, animated checklists and progress, and reveal on scroll. */
(function () {
  var d = document, R = d.querySelector('.hp-root'), X = !R && d.querySelector('.hpx');
  if (!R) R = X;
  if (!R) return;


  var IC = {
    doc: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5', bank: 'M3 10h18L12 4zM5 10v8M9 10v8M15 10v8M19 10v8M3 20h18',
    home: 'M3 11l9-7 9 7M5 10v10h14V10', coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9.5c0-1.4 1.3-2 3-2s3 .6 3 2-1.3 2-3 2.5-3 1.1-3 2.5 1.3 2 3 2 3-.6 3-2M12 6v1.5M12 16.5V18',
    shield: 'M12 3 4.5 6v6c0 4.4 3.2 7.9 7.5 9 4.3-1.1 7.5-4.6 7.5-9V6ZM9 12l2 2 4-4', globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
    truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7zM7 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1', gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 4.6V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5.9z',
    chip: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4', people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c0-3.5 3-6 7-6s7 2.5 7 6M17 11a3 3 0 1 0 0-6M22 20c0-3-2-5-5-5.5',
    chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', scale: 'M12 3v18M5 21h14M4 7h16M7 7l-3 7h6zM17 7l-3 7h6z', key: 'M8 15a4 4 0 1 0 0-.1M11 12l9-9M17 6l3 3',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
    heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z', tick: 'M5 12.5l4.5 4.5L19 7.5', plane: 'M2 16l20-6-20-6 4 6zM6 10h8',
    building: 'M4 21V5l8-3v19M12 21V9l8 3v9M2 21h20M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3'
  };
  var RULES = [[/bank|account|loan|mortgage|financ|lender|noc/i, 'bank'], [/propert|title|real estate|villa|apartment|home|house|ownership|gift|hiba/i, 'home'],
    [/fee|cost|price|budget|pay|charge|capital|fund|revenue|money|tax|vat|valuation|value/i, 'coin'], [/complian|risk|safe|secur|protect|insur|aml|trust/i, 'shield'],
    [/international|global|export|market|world|regional|foreign|abroad|emirate/i, 'globe'], [/logist|freight|transport|deliver|shipping|cargo|warehouse|supply/i, 'truck'],
    [/manufactur|production|factory|industr|machin|equipment|install/i, 'gear'], [/tech|software|digital|data|cloud|ai\b|cyber|platform|online/i, 'chip'],
    [/team|staff|people|talent|family|relative|spouse|child|parent|partner|customer|client/i, 'people'], [/growth|scale|analytic|performance|chart|demand/i, 'chart'],
    [/law|legal|regulat|legislat|court|contract|rule|framework|licen|approval|permit/i, 'scale'], [/key|transfer|handover|release/i, 'key'],
    [/time|deadline|renew|valid|date|process|timeline|schedule/i, 'clock'], [/idea|innovat|opportunit|start|design|creative/i, 'bulb'],
    [/construct|build|develop|contract|infrastructure|engineer/i, 'building'], [/document|paper|record|evidence|certificate|report|statement|letter/i, 'doc'],
    [/check|review|assess|verify|confirm|identify|find|search/i, 'search'], [/travel|visa|residen|entry|flight/i, 'plane']];
  function svg(k, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 22) + '" height="' + (s || 22) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + IC[k] + '"/></svg>'; }
  function iconFor(t) { for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(t)) return RULES[i][1]; return 'tick'; }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. top-level sections with a heading become chapters */
  var secs = [].slice.call(R.querySelectorAll(':scope > section, :scope > header:not(.hero), :scope > div > section')).filter(function (s) { return s.querySelector('h2') && !s.closest('[data-hpnav]'); });
  secs.forEach(function (s, i) {
    if (!s.id) s.id = 'hp-c' + (i + 1);
    s.classList.add('hp-ch');
    if (X) return; /* service pages keep their headings exactly as supplied */
    var h = s.querySelector('h2');
    if (h && !s.querySelector('.hp-no')) { var n = d.createElement('span'); n.className = 'hp-no'; n.textContent = ('0' + (i + 1)).slice(-2); h.parentNode.insertBefore(n, h); }
    if (h && !h.querySelector('em')) { var w = h.textContent.trim().split(' '); if (w.length > 3) h.innerHTML = w.slice(0, -2).join(' ') + ' <em>' + w.slice(-2).join(' ') + '</em>'; }
  });
  if (secs.length > 3 && X) [].forEach.call(R.querySelectorAll('nav'), function (n) { if (n.querySelectorAll('a[href^="#"]').length >= 4) n.style.display = 'none'; });
  if (false) {
    var nav = d.createElement('aside'); nav.className = 'hp-tree'; nav.setAttribute('aria-label', 'On this page');
    nav.innerHTML = '<div class="hp-tree-h"><b>On this page</b><span class="hp-tree-p">0%</span></div><div class="hp-tree-bar"><i></i></div><ol>' + secs.map(function (s, i) {
      var t = s.querySelector('h2').textContent.trim(); return '<li><a href="#' + s.id + '"><span class="hp-dot">' + svg('tick', 12) + '</span><small>' + ('0' + (i + 1)).slice(-2) + '</small>' + t.replace(/</g, '&lt;') + '</a></li>';
    }).join('') + '</ol>';
    var oldNav = R.querySelector('[data-hpnav]'); if (oldNav) oldNav.style.display = 'none';
    /* service pages: their own row of section links gives way to the side chapter list */
    if (X) [].forEach.call(R.querySelectorAll('nav'), function (n) { if (n.querySelectorAll('a[href^="#"]').length >= 4) n.style.display = 'none'; });
    var col = d.createElement('div'); col.className = 'hp-body';
    while (R.firstChild) col.appendChild(R.firstChild);
    R.classList.add('hp-has-tree'); R.appendChild(nav); R.appendChild(col);
    var links = [].slice.call(nav.querySelectorAll('li'));
    function onScroll() {
      var y = innerHeight * .35, cur = -1;
      secs.forEach(function (s, i) { if (s.getBoundingClientRect().top < y) cur = i; });
      links.forEach(function (li, i) { li.classList.toggle('done', i < cur || (i === cur && secs[i].getBoundingClientRect().bottom < y)); li.classList.toggle('on', i === cur); });
      var r = col.getBoundingClientRect(), p = Math.max(0, Math.min(1, (y - r.top) / r.height));
      nav.querySelector('.hp-tree-bar i').style.width = (p * 100) + '%'; nav.querySelector('.hp-tree-p').textContent = Math.round(p * 100) + '%';
      var on = links[cur]; if (on && innerWidth < 1100) { var ol = nav.querySelector('ol'); ol.scrollLeft = on.offsetLeft - 20; }
    }
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
  }

  if (X) {
    /* service pages: compact layouts. Checklists become a grid of tick cards, loose label + field pairs are kept
       together, and long runs of fields sit two to a row (one on phones). Runs again when a list is redrawn. */
    var tidy = function () {
      [].forEach.call(R.querySelectorAll('label[for]'), function (l) {
        var f = l.nextElementSibling;
        if (!f || !/^(INPUT|SELECT|TEXTAREA)$/.test(f.tagName) || f.type === 'checkbox' || l.parentNode.classList.contains('hpx-field')) return;
        var w = d.createElement('div'); w.className = 'hpx-field'; l.parentNode.insertBefore(w, l); w.appendChild(l); w.appendChild(f);
      });
      [].forEach.call(R.querySelectorAll('div,form,section,fieldset'), function (c) {
        var kids = [].slice.call(c.children);
        var ticks = kids.filter(function (k) { return k.tagName === 'LABEL' && k.querySelector('input[type=checkbox],input[type=radio]'); });
        if (ticks.length >= 3) { c.classList.add('hpx-checks'); return; }
        var fields = kids.filter(function (k) { return (k.tagName === 'LABEL' && k.querySelector('input:not([type=checkbox]):not([type=radio]),select,textarea')) || k.classList.contains('hpx-field'); });
        if (fields.length >= 4 && !/grid|flex/.test(getComputedStyle(c).display)) c.classList.add('hpx-fields');
      });
    };
    /* flat near-black blocks of the supplied designs take the brand gradient; text on them turns white */
    var dark = function (c) { var m = (c || '').match(/\d+/g); return m && m.length >= 3 && (m.length < 4 || +m[3] > 0.5) && (+m[0] + +m[1] + +m[2]) / 3 < 70; };
    var shade = function () {
      var gw = [];
      [].forEach.call(R.querySelectorAll('*'), function (e) {
        if (e.classList.contains('hpx-grad') || e.closest('.hp-tree,.v2-jr,.v2-dash,svg')) return;
        var cs = getComputedStyle(e);
        if (cs.backgroundImage !== 'none' || !dark(cs.backgroundColor) || e.offsetWidth < 30) return;
        if (e.tagName === 'TH') { var tr = e.parentNode; if ([].some.call(tr.children, function (c) { return c.tagName === 'TD'; })) { e.classList.add('hpx-rowh'); return; } if (!tr.classList.contains('hpx-grad')) tr.classList.add('hpx-grad'); e.classList.add('hpx-th'); return; }
        if (e.tagName === 'BUTTON' || e.tagName === 'A') return; /* pressed buttons: handled in the style sheet */
        gw.push(e);
      });
      gw.forEach(function (e) { e.classList.add('hpx-grad', e.offsetHeight > 260 ? 'hpx-grad-big' : 'hpx-grad-box'); });
      [].forEach.call(R.querySelectorAll('.hpx-grad'), function (g) {
        [].forEach.call(g.querySelectorAll('*'), function (e) {
          if (e.closest('svg')) return;
          var p = e.parentElement; while (p && p !== g && getComputedStyle(p).backgroundColor.replace(/\s/g, '') === 'rgba(0,0,0,0)') p = p.parentElement;
          if (p !== g) return; /* sits on its own white card */
          var cs = getComputedStyle(e);
          if (/^(BUTTON|A)$/.test(e.tagName) && cs.backgroundColor.replace(/\s/g, '') !== 'rgba(0,0,0,0)') { var m = cs.backgroundColor.match(/\d+/g); if (m && (+m[0] + +m[1] + +m[2]) / 3 > 200) e.classList.add('hpx-light-btn'); return; } /* red buttons stay red; white ones get red text */
          if (/^(INPUT|SELECT|TEXTAREA|OPTION|LABEL)$/.test(e.tagName) && e.closest('form')) return;
          if (/^(INPUT|SELECT|TEXTAREA|OPTION)$/.test(e.tagName) || cs.backgroundColor.replace(/\s/g, '') !== 'rgba(0,0,0,0)') return; /* a card or field with its own colour */
          e.classList.add(/^(SMALL)$/.test(e.tagName) || e.classList.contains('eyebrow') ? 'hpx-onred-soft' : 'hpx-onred');
        });
      });
    };
    tidy(); shade();
    var busy = 0; new MutationObserver(function () { if (busy) return; busy = setTimeout(function () { tidy(); busy = 0; }, 700); }).observe(R, { childList: true, subtree: true });
    return; /* service pages: no other changes */
  }

  /* 2. numbered step grids become a timeline that ticks on scroll */
  [].forEach.call(R.querySelectorAll('.grid'), function (g) {
    var kids = [].slice.call(g.children);
    if (kids.length < 3) return;
    var num = kids.filter(function (k) { return /^\s*(step\s*)?0?\d{1,2}\b/i.test(k.textContent.trim().slice(0, 12)); }).length;
    if (num < kids.length - 0) return;
    g.classList.add('hp-steps');
    kids.forEach(function (k, i) { k.classList.add('hp-step'); var n = d.createElement('span'); n.className = 'hp-node'; n.innerHTML = '<b>' + (i + 1) + '</b>' + svg('tick', 16); k.insertBefore(n, k.firstChild); });
  });

  /* 3. icon badges on plain cards */
  /* the new theme (hpx-theme.js) gives every box its own coded icon: no second set here */
  if (window.__hpxIcons !== false) { } else [].forEach.call(R.querySelectorAll('article, .tile, .panel, .card'), function (c) {
    if (c.classList.contains('hp-step') || c.querySelector('.hp-ic,svg,input,select,textarea,form,progress') || c.closest('.dark') || !c.querySelector('h3')) return;
    var h = c.querySelector('h3'); var i = d.createElement('span'); i.className = 'hp-ic'; i.innerHTML = svg(iconFor(h.textContent + ' ' + c.textContent.slice(0, 120)));
    c.insertBefore(i, c.firstChild); c.classList.add('hp-card');
  });
  /* big figures in tiles (e.g. "10 years", "AED 2 million") */
  [].forEach.call(R.querySelectorAll('.tile > strong:first-child, .card > .big:first-child'), function (s) { s.classList.add('hp-fig'); });

  /* 4. checklists: tick tiles and a progress ring */
  [].forEach.call(R.querySelectorAll('label'), function (l) { var cb = l.querySelector('input[type=checkbox]'); if (!cb || l.closest('form')) return; l.classList.add('hp-tick'); if (!l.querySelector('.hp-box')) { var b = d.createElement('span'); b.className = 'hp-box'; b.innerHTML = svg('tick', 14); cb.after(b); } });
  [].forEach.call(R.querySelectorAll('progress'), function (p) {
    if (p.dataset.hpr) return; p.dataset.hpr = 1;
    var w = d.createElement('div'); w.className = 'hp-ring'; w.innerHTML = '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" class="t"/><circle cx="22" cy="22" r="18" class="a"/></svg><b>0%</b>';
    p.parentNode.insertBefore(w, p); p.classList.add('hp-prog');
    var a = w.querySelector('.a'), C = 2 * Math.PI * 18; a.style.strokeDasharray = C;
    function up() { var v = (+p.value || 0) / (+p.max || 1); a.style.strokeDashoffset = C * (1 - v); w.querySelector('b').textContent = Math.round(v * 100) + '%'; w.classList.toggle('full', v >= 1); }
    up(); new MutationObserver(up).observe(p, { attributes: true }); p.closest('section, .panel, div').addEventListener('change', function () { setTimeout(up, 0); });
  });

  /* 5. reveal on scroll */
  if ('IntersectionObserver' in window && !reduce) {
    var els = [].slice.call(R.querySelectorAll('.hp-card, .hp-step, .hp-ch > h2, .scroll, .tablewrap, details, .dark, .band, .soft'));
    els.forEach(function (e, i) { e.classList.add('hp-rv'); e.style.setProperty('--hp-d', (i % 4) * 70 + 'ms'); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('hp-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
    var so = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('hp-done'); }); }, { rootMargin: '0px 0px -35% 0px' });
    [].forEach.call(R.querySelectorAll('.hp-step'), function (s) { so.observe(s); });
  } else {
    [].forEach.call(R.querySelectorAll('.hp-step'), function (s) { s.classList.add('hp-done'); });
  }
})();
