/* Brightlink theme for the pages built from the client's HTML (.hpx): marks section bands, card grids,
   timelines, tables, link buttons and forms for hpx-theme.css; adds the policy checkbox to every form and
   sends a form that the page itself does not handle to WhatsApp. */
(function () {
  var WA = '971566556645';
  function txt(e) { return (e && e.textContent || '').replace(/\s+/g, ' ').trim(); }
  function run(root) {
    if (!root || root.__hxDone) return;
    root.__hxDone = 1;
    var secs = [].filter.call(root.children, function (s) { return s.tagName === 'SECTION' && !s.hidden; });
    var lastDark = true, light = 0, isFV = /\bhpx-fv/.test(root.className);
    function isDarkBg(el) {
      if (/\b(fv-dark|dark|dk|bg-dark|is-dark|fv-cta)\b/.test(el.className)) return true;
      var cs = getComputedStyle(el), m = (cs.backgroundColor || '').match(/[\d.]+/g);
      if (m && (m[3] === undefined || +m[3] > .6)) return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 90;
      if (/gradient/.test(cs.backgroundImage)) { var c = cs.backgroundImage.match(/rgba?\([^)]*\)|#[0-9a-f]{3,6}/gi) || []; return c.length && c.every(function (x) { var n = x.match(/[\d.]+/g); return n && (0.299 * n[0] + 0.587 * n[1] + 0.114 * n[2]) < 90; }); }
      // text colour tells it too: a section written in white is a dark one
      var tc = (getComputedStyle(el.querySelector('h2') || el).color || '').match(/[\d.]+/g);
      return tc && (0.299 * tc[0] + 0.587 * tc[1] + 0.114 * tc[2]) > 200;
    }
    var darkFirst = secs.map(isDarkBg);
    secs.forEach(function (s, i) {
      s.classList.add('hpx-band');
      if (darkFirst[i]) { s.classList.add(isFV ? 'hpx-dkown' : 'hpx-dark'); lastDark = true; return; }
      var hasForm = s.querySelector('form,input:not([type=checkbox]):not([type=radio]),select,textarea');
      var hasTable = s.querySelector('table');
      var hasFaq = s.querySelectorAll('details').length > 2;
      var visual = s.querySelector(':scope > .grid > article, :scope > ol, :scope > .grid > .tile, :scope > .cards > *');
      // a dark band for every third plain content section, never two dark ones in a row, never the first
      if (i > 0 && !lastDark && !hasForm && !hasTable && !hasFaq && visual && (i % 3 === 2 || s.classList.contains('dark'))) {
        s.classList.add('hpx-dark'); lastDark = true;
      } else {
        lastDark = false;
        if (light++ % 2) s.classList.add('hpx-warm');
      }
    });

    // figure cards ("24/7", "AED 5,000", "18+"): a large gradient figure that counts up, and an icon
    function statCard(c) {
      var f = c.querySelector('.metric,.big') || c.firstElementChild; if (!f) return;
      c.classList.add('hpx-stat'); f.classList.add('hpx-fig');
      var t = txt(f), m = t.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
      if (m && !/\d\s+\d/.test(t) && t.length < 14) {
        var to = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, done = false;
        if (to > 1 && to < 1e7 && 'IntersectionObserver' in window) {
          new IntersectionObserver(function (es, o) {
            if (!es[0].isIntersecting || done) return; done = true; o.disconnect();
            var t0 = performance.now();
            (function step(n) { var k = Math.min(1, (n - t0) / 1100), v = to * (1 - Math.pow(1 - k, 3));
              f.textContent = m[1] + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3];
              if (k < 1) requestAnimationFrame(step); })(t0);
          }, { threshold: .4 }).observe(c);
        }
      }
      var lab = txt(c).replace(t, '').trim(), nm = pick(lab);
      if (nm && !c.querySelector('img')) c.appendChild(img(nm, 'hpx-stat-ic'));
    }
    // a run of numbered small headings ("1. Assessment", "2. Scope"…) with their text: a timeline
    root.querySelectorAll('section, section > div, .hpx-card').forEach(function (box) {
      var hs = [].filter.call(box.children, function (h) { return /^H[34]$/.test(h.tagName) && /^\s*0?\d{1,2}\s*[.)·:–-]\s+\S/.test(txt(h)); });
      if (hs.length < 3) return;
      if (!hs.every(function (h, i) { return +/\d+/.exec(txt(h))[0] === i + 1; })) return;
      var ol = document.createElement('ol'); ol.className = 'hpx-steps-from-cards';
      box.insertBefore(ol, hs[0]);
      hs.forEach(function (h, i) {
        var li = document.createElement('li'), b = document.createElement('b');
        b.textContent = txt(h).replace(/^\s*0?\d{1,2}\s*[.)·:–-]\s*/, ''); li.appendChild(b);
        var n = h.nextElementSibling; h.remove();
        while (n && n !== hs[i + 1] && !/^H[1-4]$/.test(n.tagName) && n.tagName !== 'SECTION') { var nx = n.nextElementSibling; li.appendChild(n); n = nx; }
        ol.appendChild(li);
      });
    });
    // every text keeps a readable colour against what is really behind it (dark text on light, white on dark)
    function fixContrast(rt) {
      function rgbs(v) { var m, r = [], re = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/g; while ((m = re.exec(v || ''))) r.push([+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]]); return r; }
      function L(c) { function f(v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); } return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }
      var cache = new Map();
      function bgOf(e) {
        var chain = [];
        for (var a = e; a && a !== document.documentElement; a = a.parentElement) {
          if (cache.has(a)) { var v = cache.get(a); chain.forEach(function (x) { cache.set(x, v); }); return v; }
          chain.push(a);
          var c = getComputedStyle(a), res;
          if (/text/.test(c.webkitBackgroundClip || '')) res = 'skip';
          else if (a.tagName === 'CANVAS') res = undefined;
          else if (c.backgroundImage && c.backgroundImage !== 'none') {
            if (/url\(/.test(c.backgroundImage)) res = 'skip';
            else { var cl = rgbs(c.backgroundImage).filter(function (x) { return x[3] > .85; }); if (cl.length) res = cl.reduce(function (s, x) { return [s[0] + x[0] / cl.length, s[1] + x[1] / cl.length, s[2] + x[2] / cl.length]; }, [0, 0, 0]);
              else { var b0 = rgbs(c.backgroundColor)[0]; if (b0 && b0[3] > .85) res = b0; } }
          } else { var b = rgbs(c.backgroundColor)[0]; if (b && b[3] > .85) res = b; }
          if (res !== undefined) { chain.forEach(function (x) { cache.set(x, res); }); return res; }
        }
        return [250, 246, 244];
      }
      rt.querySelectorAll('h1,h2,h3,h4,h5,p,li,span,small,b,strong,em,i,label,a,td,th,div,article,summary,dt,dd,figcaption').forEach(function (e) {
        if (e.closest('.w-calc,.blc-mpanel,[aria-hidden=true],select,option,button,.hpx-btn,.hpx-chip,.hpx-send,.hpx-more,.bl-more') || /\bhpx-(badge|fig|when)\b/.test(e.className)) return;
        if (![].some.call(e.childNodes, function (n) { return n.nodeType === 3 && /\S\S/.test(n.textContent); })) return;
        var cs = getComputedStyle(e); if (/text/.test(cs.webkitBackgroundClip || '')) return;
        var fg = rgbs(cs.webkitTextFillColor)[0] || rgbs(cs.color)[0]; if (!fg || fg[3] < .35) return;
        var bg = bgOf(e); if (bg === 'skip') return;
        var l1 = L(fg), l2 = L(bg), r = (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05);
        if (r >= 3) return;
        var lightBg = l2 > .35, col = lightBg ? (e.tagName === 'A' && L([196, 18, 31]) < .2 ? '#b8141b' : '#1d1517') : '#ffffff';
        if (lightBg && /^(SMALL|SPAN|P|LI|DD|TD)$/.test(e.tagName) && !/^(H|B|S)/.test(e.tagName) && (cs.fontWeight | 0) < 600) col = e.tagName === 'A' ? col : '#4a3d40';
        e.style.setProperty('color', col, 'important'); e.style.setProperty('-webkit-text-fill-color', col, 'important');
      });
    }
    // country lists: a flag, centred name, and a real tap target (asks us on WhatsApp for that passport)
    (function () {
      var FL = {"Albania":"al","Andorra":"ad","Australia":"au","Austria":"at","Azerbaijan":"az","Bahamas":"bs","Barbados":"bb","Belgium":"be","Bosnia and Herzegovina":"ba","Brazil":"br","Brunei":"bn","Bulgaria":"bg","Canada":"ca","China":"cn","Croatia":"hr","Cyprus":"cy","Czech Republic":"cz","Czechia":"cz","Denmark":"dk","Estonia":"ee","Finland":"fi","France":"fr","Georgia":"ge","Germany":"de","Greece":"gr","Grenada":"gd","Guyana":"gy","Hungary":"hu","Iceland":"is","Ireland":"ie","Italy":"it","Japan":"jp","Kazakhstan":"kz","Kosovo":"xk","Kyrgyzstan":"kg","Latvia":"lv","Liechtenstein":"li","Lithuania":"lt","Luxembourg":"lu","Malaysia":"my","Maldives":"mv","Malta":"mt","Mauritius":"mu","Mexico":"mx","Monaco":"mc","Montenegro":"me","Netherlands":"nl","New Zealand":"nz","North Macedonia":"mk","Norway":"no","Panama":"pa","Poland":"pl","Portugal":"pt","Romania":"ro","Russia":"ru","Saint Kitts and Nevis":"kn","San Marino":"sm","Serbia":"rs","Seychelles":"sc","Singapore":"sg","Slovakia":"sk","Slovenia":"si","South Africa":"za","South Korea":"kr","Spain":"es","Sweden":"se","Switzerland":"ch","Tajikistan":"tj","Thailand":"th","Türkiye":"tr","Turkey":"tr","Ukraine":"ua","United Kingdom":"gb","UK":"gb","United States":"us","USA":"us","Uzbekistan":"uz","India":"in","Pakistan":"pk","Bangladesh":"bd","Philippines":"ph","Nepal":"np","Sri Lanka":"lk","Egypt":"eg","Saudi Arabia":"sa","Qatar":"qa","Kuwait":"kw","Oman":"om","Bahrain":"bh","Jordan":"jo","Lebanon":"lb","Nigeria":"ng","Kenya":"ke","Indonesia":"id","Vietnam":"vn","Argentina":"ar","Chile":"cl","Colombia":"co","Peru":"pe","Israel":"il","Hong Kong":"hk","Macau":"mo","Taiwan":"tw","Iran":"ir","Iraq":"iq","Syria":"sy","Yemen":"ye","Morocco":"ma","Tunisia":"tn","Algeria":"dz","Ethiopia":"et","Ghana":"gh","Uganda":"ug","Tanzania":"tz","Afghanistan":"af","Armenia":"am","Belarus":"by","Moldova":"md","Mongolia":"mn","Myanmar":"mm","Cambodia":"kh","Laos":"la","Uruguay":"uy","Paraguay":"py","Bolivia":"bo","Ecuador":"ec","Venezuela":"ve","Costa Rica":"cr","Fiji":"fj","Vatican City":"va","Holy See":"va","Antigua and Barbuda":"ag","Dominica":"dm","Saint Lucia":"lc","Saint Vincent and the Grenadines":"vc","Trinidad and Tobago":"tt","Jamaica":"jm","El Salvador":"sv","Honduras":"hn","Nicaragua":"ni","Guatemala":"gt","Dominican Republic":"do","Cuba":"cu","Haiti":"ht","Belize":"bz","Suriname":"sr","Libya":"ly","Sudan":"sd","Somalia":"so","Zimbabwe":"zw","Zambia":"zm","Namibia":"na","Botswana":"bw","Rwanda":"rw","Cameroon":"cm","Senegal":"sn","United Arab Emirates":"ae","UAE":"ae","Turkmenistan":"tm","Brunei Darussalam":"bn","Solomon Islands":"sb","Tonga":"to","Tuvalu":"tv","Palau":"pw","Samoa":"ws","Nauru":"nr","Kiribati":"ki","Marshall Islands":"mh","Micronesia":"fm","Papua New Guinea":"pg","Vanuatu":"vu","Timor-Leste":"tl"};
      function iso(t) { t = t.replace(/\s*\(.*\)\s*$/, '').trim(); return FL[t]; }
      root.querySelectorAll('.countries, section div, section ul').forEach(function (box) {
        if (box.classList.contains('hpx-flags')) return;
        var kids = [].filter.call(box.children, function (c) { return /^(SPAN|LI|A|BUTTON|DIV)$/.test(c.tagName) && c.children.length <= 2 && iso(txt(c)); });
        if (kids.length < 8 || kids.length < box.children.length * .7) return;
        box.classList.add('hpx-flags');
        kids.forEach(function (c) {
          var name = txt(c), code = iso(name);
          c.classList.add('hpx-flag');
          if (!c.querySelector('img.hpx-fl')) { var im = document.createElement('img'); im.className = 'hpx-fl'; im.alt = ''; im.loading = 'lazy'; im.width = 28; im.height = 20; im.src = 'https://flagcdn.com/w40/' + code + '.png'; im.onerror = function () { im.remove(); }; c.insertBefore(im, c.firstChild); }
          if (!/^(A|BUTTON)$/.test(c.tagName) && !c.__fl) {
            c.__fl = 1; c.setAttribute('role', 'button'); c.tabIndex = 0;
            var go = function () { window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Brightlink, I hold a ' + name + ' passport. Can you check ' + txt(document.querySelector('h1')) + ' for me?'), '_blank', 'noopener'); };
            c.addEventListener('click', go); c.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
          }
        });
      });
    })();
    // link chips that sit one under another: one wrapped row
    root.querySelectorAll('section').forEach(function (sec) {
      var only = function (el) { return el && /^(P|LI|DIV)$/.test(el.tagName) && el.children.length === 1 && el.firstElementChild.matches('a.hpx-chip') && !txt(el).replace(txt(el.firstElementChild), '').trim(); };
      [].slice.call(sec.querySelectorAll('p, li, div')).forEach(function (el) {
        if (!only(el) || el.parentNode.classList.contains('hpx-chiprow') || el.__chk) return;
        var run = [el], n = el.nextElementSibling; while (only(n)) { run.push(n); n = n.nextElementSibling; }
        run.forEach(function (x) { x.__chk = 1; });
        if (run.length < 2) return;
        if (el.tagName === 'LI' && run.length === el.parentNode.children.length) { el.parentNode.classList.add('hpx-chiprow'); return; }
        var row = document.createElement('div'); row.className = 'hpx-chiprow'; el.parentNode.insertBefore(row, el);
        run.forEach(function (x) { row.appendChild(x.firstElementChild); x.remove(); });
      });
    });
    root.querySelectorAll('section :is(span,small,p,b,strong,div,em)').forEach(function (e) {
      if (e.closest('a,button,h1,h2,h3,.hpx-btn,.hpx-chip,.hpx-tag,.hpx-badge,.hpx-fig,.hpx-dark,.hpx-dkown,.hpx-net,form,label') || e.children.length > 1) return;
      if (![].some.call(e.childNodes, function (n) { return n.nodeType === 3 && /\S\S/.test(n.textContent); })) return;
      var m = (getComputedStyle(e).color.match(/[\d.]+/g) || []).map(Number);
      if (!(m[0] > 170 && m[1] < 90 && m[2] < 100)) return;
      var t = txt(e);
      if (/^[\d\s\/.,+%-]{1,8}$/.test(t) || e.matches('.num,[class*=badge],[class*=step],[class*=count]')) return;
      if (t.length <= 48 && !/[.!?]$/.test(t)) e.classList.add('hpx-tag'); else e.classList.add('hpx-redtxt');
    });
    // checklists: ticks are remembered on this device
    (function () {
      var boxes = [].filter.call(root.querySelectorAll("section input[type=checkbox]"), function (c) { return !c.closest('.bl-policy,.hpx-policy,.hpx-refund,form.hpx-formcard,.w-calc'); });
      boxes.forEach(function (c, i) {
        if (c.__hk) return; c.__hk = 1;
        var k = 'hpxck:' + location.pathname + ':' + i;
        try { if (localStorage.getItem(k) === '1' && !c.checked) { c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); } } catch (e) {}
        c.addEventListener('change', function () { try { localStorage.setItem(k, c.checked ? '1' : '0'); } catch (e) {} });
      });
    })();
    function net(box) {
      if (box.querySelector(':scope>canvas.hpx-netc') || !window.IntersectionObserver) return;
      var cv = document.createElement('canvas'); cv.className = 'hpx-netc'; cv.setAttribute('aria-hidden', 'true');
      if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
      box.insertBefore(cv, box.firstChild);
      var cx = cv.getContext('2d'), pts = [], W = 0, H = 0, on = false, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      function size() { var r = box.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
        var n = Math.min(70, Math.round(W * H / 16000)); pts = []; for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }); }
      function draw() {
        cx.clearRect(0, 0, W, H);
        for (var i = 0; i < pts.length; i++) { var a = pts[i]; if (!still) { a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > W) a.vx *= -1; if (a.y < 0 || a.y > H) a.vy *= -1; }
          for (var j = i + 1; j < pts.length; j++) { var b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
            if (d2 < 15000) { cx.strokeStyle = 'rgba(255,120,130,' + (0.16 * (1 - d2 / 15000)) + ')'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); } }
          cx.fillStyle = i % 5 ? 'rgba(255,255,255,.28)' : 'rgba(255,77,90,.7)'; cx.beginPath(); cx.arc(a.x, a.y, i % 5 ? 1.4 : 2.2, 0, 7); cx.fill(); }
        if (on && !still) requestAnimationFrame(draw);
      }
      size(); addEventListener('resize', function () { size(); if (!on) draw(); });
      new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !on) { on = true; draw(); } else if (!v) on = false; }).observe(box);
      draw();
    }
    // a 3D icon for every section, picked from its heading
    var IC = [
      [/faq|question/i, 'mm-res-faqs'], [/refund|payment|cancell|reject/i, 'mm-bank-account'], [/track|status|framework|after.?care|aftercare/i, 'mm-res-track'],
      [/cost|fee|price|planner|budget|calculat|quotation/i, 'mm-res-cost-calc'], [/document|checklist|evidence|paper|photo/i, 'mm-document-clearing'],
      [/eligib|who can|requirement|qualif/i, 'mm-res-eligibility'], [/resource|official|reference|source|guidance|regulat|law/i, 'mm-res-resources'],
      [/glossary|definition|terms/i, 'mm-res-glossary'], [/newborn|baby/i, 'newborn'], [/maid|domestic/i, 'maid'], [/family|dependent|children|spouse|parent/i, 'family'],
      [/golden/i, 'golden-passport'], [/saudi|umrah|hajj|nusuk|ksa/i, 'mm-saudi-1-year-visa'], [/transit/i, 'mm-48-hour-transit'],
      [/passport|identity|emirates id|medical|insurance|health/i, 'id-card'], [/work|employ|labour|staff|hr\b|payroll|workforce|wps/i, 'work-visa'],
      [/vat|tax/i, 'mm-vat-registration'], [/bank/i, 'mm-bank-account'], [/invest/i, 'investor-visa'], [/free.?zone/i, 'mm-free-zone-company'],
      [/office|workspace|premises|desk/i, 'mm-office-setup'], [/translat|legal|court|probate|will|death|legacy/i, 'mm-legal-translation'],
      [/notary|attorney|poa/i, 'mm-power-of-attorney'], [/attest|mofa|embassy|consulate/i, 'mm-mofa-attestation'], [/property|valuation|estate|ejari|tenancy/i, 'mm-property-valuation'],
      [/trademark|brand|media|marketing|website|design/i, 'mm-trademark'], [/licen|renewal|amend/i, 'mm-licence-renewal'],
      [/company|business|setup|structure|mainland|sponsor|ownership|trading|sector/i, 'mm-mainland-company'],
      [/tourist|travel|visit|trip|arrival|stay|air|road|sea|journey/i, 'mm-uae-tourist-visa'], [/type|route|option|choose|compare|package|level/i, 'mm-uae-visa-types'],
      [/why|benefit|advantage|overview/i, 'mm-why-the-uae'], [/plan|contact|enquir|start|apply|ready|next/i, 'mm-pro-services'],
      [/process|step|how|timeline|checkpoint/i, 'mm-res-eligibility']
    ];
    function pick(t) { for (var k = 0; k < IC.length; k++) if (IC[k][0].test(t)) return IC[k][1]; return ''; }
    function img(name, cls) { var m = document.createElement('img'); m.src = '/blc/img/' + name + '.webp'; m.alt = ''; m.className = cls; m.loading = 'lazy'; m.decoding = 'async'; m.width = 96; m.height = 96; m.setAttribute('aria-hidden', 'true'); return m; }
    var used = {};
    secs.forEach(function (s) {
      var h = s.querySelector(':scope > h2'); if (!h) return;
      var name = pick(txt(h)) || 'mm-why-the-uae';
      s.classList.add('hpx-has-ic');
      s.appendChild(img(name, 'hpx-ic3d'));
      s.classList.add('hpx-box-rv');
    });

    // card rows that are really steps ("1 / Evidence", "Step 2", "03 Submit") become a timeline
    root.querySelectorAll('.grid,.steps,.cards,.fv-grid,.fv-cards,div').forEach(function (g) {
      if (g.closest('form,.hpx-tl,ol') || g.classList.contains('hpx-stepper') || !g.parentNode) return;
      var kids = [].filter.call(g.children, function (c) { return /^(ARTICLE|DIV|LI)$/.test(c.tagName); });
      if (kids.length < 3 || kids.length !== g.children.length) return;
      var rx = /^\s*(?:step\s*)?0?(\d{1,2})\s*(?:[\/.)·:–-]|\s)\s*/i;
      // a "STEP 01" label above the title counts too
      // "Day 0", "Days 1 to 3", "Week 2", "Stage 3": a sequence in time
      var timeRx = /^\s*(day|days|week|weeks|month|months|stage|phase)\b/i;
      var timed = kids.every(function (c) { var h = (c.querySelector('h3,h4') || c.querySelector('b:not(.hp-node b),strong')); return h && timeRx.test(txt(h)) && !c.querySelector('input,select,button,table'); });
      var sec0 = g.closest('section'), hd = sec0 ? txt(sec0.querySelector('h2')) : '';
      var stepsy = kids.every(function (c) { return /step|stage|journey|timeline|phase/i.test(c.className); }) || /process|steps?\b|journey|how (it|we|brightlink)|timeline|from .+ to |stages|workflow|roadmap|checkpoints|coordinat/i.test(hd);
      // a "STEP 01" label above the title, or a bare "01" when the section is a process
      var lab = function (c) { var f = c.firstElementChild; return f && f.children.length === 0 && (/^\s*step\s*0?(\d{1,2})\s*$/i.test(txt(f)) || (stepsy && /^\s*0?\d{1,2}\s*$/.test(txt(f)))) ? f : null; };
      if (isFV && !timed) return;
      if (!/\b(grid|steps|cards|fv-grid|fv-cards)\b/.test(g.className) && !timed && !(stepsy && kids.every(lab))) return;
      var ok = timed || kids.every(function (c, i) {
        if (c.querySelector('input,select,button,table')) return false;
        var l = lab(c); if (l) return +/(\d+)/.exec(txt(l))[1] === i + 1;
        var h = (c.querySelector('h3,h4') || c.querySelector('b:not(.hp-node b),strong')); var m = h && rx.exec(txt(h)); return m && +m[1] === i + 1;
      });
      if (!ok) return;
      var ol = document.createElement('ol'); ol.className = 'hpx-steps-from-cards';
      kids.forEach(function (c) {
        var li = document.createElement('li'), l = lab(c), h = (c.querySelector('h3,h4') || c.querySelector('b:not(.hp-node b),strong')), b = document.createElement('b');
        b.textContent = (l || timed) ? txt(h) : txt(h).replace(rx, '');
        li.appendChild(b);
        [].forEach.call(c.childNodes, function (n) { if (n !== h && n !== l && !(n.nodeType === 1 && (n.contains(h) || n.classList.contains('hp-node')))) li.appendChild(n.cloneNode(true)); });
        ol.appendChild(li);
      });
      g.parentNode.replaceChild(ol, g);
    });

    // card grids
    root.querySelectorAll('.grid, .cards, .two, .three, .fv-cards').forEach(function (g) {
      if (g.querySelector('.fvx-ctr') || g.closest('.fv-dir')) return;
      var kids = [].filter.call(g.children, function (c) { return /^(ARTICLE|DIV|A|LI)$/.test(c.tagName) && !c.matches('.result,.tablewrap,.scroll,form,[hidden]') && !c.querySelector('input,select,textarea,table'); });
      if (kids.length < 2 || kids.length !== g.children.length) return;
      var n = kids.length, cols = n <= 4 ? n : (n % 4 === 0 ? 4 : n % 3 === 0 ? 3 : n === 5 ? 3 : n === 7 ? 4 : 4);
      if (g.closest('.hpx-tl') || g.closest('.hpx-card')) return;
      g.classList.add('hpx-cards');
      g.style.setProperty('--cols', cols);
      var cardIc = kids.map(function (c) { if (c.firstElementChild && /^\s*\d{1,2}\s*$/.test(c.firstElementChild.textContent)) return ''; var t = txt(c.querySelector('h3,h4,b')); return t && !c.querySelector('svg,img,.flag,.metric,.big,.price,.amount') ? pick(t) : ''; });
      var FALL = ['mm-why-the-uae', 'mm-res-resources', 'mm-pro-services', 'mm-res-eligibility', 'mm-document-clearing', 'mm-res-track'];
      cardIc = cardIc.map(function (x, k) { return x || FALL[k % FALL.length]; });
      var allIc = true;
      kids.forEach(function (c, k) {
        c.classList.add('hpx-card', 'hpx-rv');
        c.style.transitionDelay = (k % 4) * 70 + 'ms';
        if (c.tagName === 'A') return; // the card is the link itself
        var links = c.querySelectorAll('a[href]');
        var onlyLink = links.length === 1 && txt(c).length - txt(links[0]).length < 4;
        if (onlyLink) { c.classList.add('hpx-linkcard'); return; }
        links.forEach(function (a) { if (!a.classList.contains('btn') && !a.classList.contains('cta') && a.closest('p,div,article') === c || (a.parentNode.tagName === 'P' && txt(a.parentNode) === txt(a))) a.classList.add('hpx-chip'); });
        // a number badge for cards that have no icon of their own, in grids of three or more
        // 3D icons only when every card of the row gets one; otherwise all get numbers, so a row looks even
        var fe = c.firstElementChild, numbered = fe && /^\s*\d{1,2}\s*$/.test(fe.textContent) && !fe.children.length;
        if (c.querySelector('.metric,.big') || !g.classList.contains('fv-numbered') && !/^\s*0?\d{1,2}\s*$/.test(txt(fe)) && !/^\s*0?\d{1,2}\s*[.\/)·:–-]?\s*[A-Za-z]/.test(txt(fe)) && /^\s*[\d+.,%]+/.test(txt(fe)) && txt(fe).length < 14 && fe !== c.querySelector('h3,h4')) { statCard(c); return; }
        if (!numbered && allIc && cardIc[k] && !c.querySelector('img,svg')) { c.insertBefore(img(cardIc[k], 'hpx-card-ic'), c.firstChild); return; }
        // the card already starts with its own number ("01"): that number becomes the badge
        var first = c.firstElementChild;
        if (first && /^\s*\d{1,2}\s*$/.test(first.textContent) && !first.children.length) { first.classList.add('hpx-badge'); return; }
        // no extra badge when the card already says its number ("01 / AML programme")
        if (/^\s*0?\d{1,2}\s*[\/.·:–-]/.test(txt(c.querySelector('h3,h4,.eyebrow,.num,small')))) return;
        if (n >= 3 && !c.querySelector('svg,img,.num,.number,.icon,.ico,.symbol,.flag,.metric,.big,.price,.amount') && c.querySelector('h3,h4,b')) {
          var b = document.createElement('span'); b.className = 'hpx-badge'; b.setAttribute('aria-hidden', 'true');
          b.textContent = (k + 1 < 10 ? '0' : '') + (k + 1);
          c.insertBefore(b, c.firstChild);
        }
      });
    });

    // a label and its field that sit side by side in a grid become one block, so the fields line up
    root.querySelectorAll('label[for]').forEach(function (l) {
      var f = l.nextElementSibling;
      if (!f || !f.matches('input:not([type=checkbox]):not([type=radio]),select,textarea') || l.closest('.hpx-fld')) return;
      var w = document.createElement('div'); w.className = 'hpx-fld';
      l.parentNode.insertBefore(w, l); w.appendChild(l); w.appendChild(f);
      var o = w.nextElementSibling; if (o && o.tagName === 'OUTPUT') w.appendChild(o);
    });
    // a row of tick boxes: a grid of tick cards
    root.querySelectorAll('div,fieldset').forEach(function (g) {
      var ls = [].filter.call(g.children, function (c) { return c.tagName === 'LABEL' && c.querySelector('input[type=checkbox]'); });
      if (ls.length >= 3 && !g.closest('form.hpx-formcard') && !g.classList.contains('hpx-checks')) g.classList.add('hpx-checks');
    });
    // step choosers: a row of three or more buttons that switch what is shown below
    if (!isFV) root.querySelectorAll('div,nav').forEach(function (g) {
      var bs = [].filter.call(g.children, function (c) { return c.tagName === 'BUTTON'; });
      if (bs.length < 3 || bs.length !== g.children.length || g.closest('form,.hpx-send')) return;
      g.classList.remove('hpx-cards'); g.classList.add('hpx-stepper'); g.style.setProperty('--n', bs.length);
      bs.forEach(function (b, k) { b.setAttribute('data-n', k + 1); b.textContent = txt(b).replace(/^\s*0?\d{1,2}\s*[.·:)–-]?\s*/, ''); });
      var on = function (b) { var k = bs.indexOf(b); bs.forEach(function (x, j) { x.classList.toggle('hpx-on', x === b); x.classList.toggle('hpx-done', j < k); }); g.style.setProperty('--p', bs.length > 1 ? k / (bs.length - 1) : 1); };
      bs.forEach(function (b) { b.addEventListener('click', function () { on(b); }); });
      var cur = bs.filter(function (b) { return b.matches('[aria-pressed=true],[aria-selected=true],[aria-current],.active,.on,.is-active,.selected,.sel'); })[0];
      on(cur || bs[0]);
      // "Next" / "Previous" buttons elsewhere in the section move the highlight too
      var sec = g.closest('section');
      if (sec) sec.querySelectorAll('button').forEach(function (b) {
        if (bs.indexOf(b) >= 0) return;
        var t = txt(b);
        if (/^next/i.test(t) || /^prev|^back/i.test(t)) b.addEventListener('click', function () {
          var i = bs.findIndex(function (x) { return x.classList.contains('hpx-on'); });
          i = Math.max(0, Math.min(bs.length - 1, i + (/^next/i.test(t) ? 1 : -1)));
          on(bs[i]);
        });
      });
    });
    // every other plain button: the site's pill style, a light one for reset / print / back
    if (!isFV) root.querySelectorAll('button').forEach(function (b) {
      if (b.closest('.hpx-stepper,form.hpx-formcard,summary,.hp-tree,.hpx-send') || b.hasAttribute('aria-pressed') || !txt(b) || b.classList.contains('btn') || b.classList.contains('cta')) return;
      if (b.parentElement && [].filter.call(b.parentElement.children, function (c) { return c.tagName === 'BUTTON'; }).length >= 3 && !/reset|print|clear|next|prev/i.test(txt(b))) return;
      b.classList.add(/reset|print|clear|previous|back|cancel|remove|close/i.test(txt(b)) ? 'secondary' : 'hpx-btn');
    });

    // familyvisauae step lists and day-by-day lists: real scroll timelines
    if (isFV) root.querySelectorAll('ol.fv-steps, ol.fv-time').forEach(function (ol) {
      if (ol.closest('.fv-card,.fv-route') && ol.children.length < 3) return;
      var time = ol.classList.contains('fv-time');
      [].forEach.call(ol.children, function (li) {
        li.className = '';
        var n = li.querySelector(':scope>.fv-n'); if (n) n.remove();
        var d = li.querySelector(':scope>div'); if (d && !time) { while (d.firstChild) li.insertBefore(d.firstChild, d); d.remove(); }
        if (time) { var sp = li.querySelector(':scope>span'), b = li.querySelector(':scope>b'); if (sp && b) { li.insertBefore(b, li.firstChild); sp.className = 'hpx-when'; b.after(sp); } }
      });
      ol.className = 'hpx-steps-from-cards hpx-fvtl';
    });
    // timelines: numbered lists of steps
    root.querySelectorAll(isFV ? 'ol.hpx-steps-from-cards, ol.hpx-fvtl' : 'section > ol, section > div > ol, ol.steps, ol.timeline, ol.journey, ol.hpx-steps-from-cards').forEach(function (ol) {
      if (ol.classList.contains('hpx-tl') || ol.closest('form,details,table,nav,.hp-tree')) return;
      var lis = [].filter.call(ol.children, function (l) { return l.tagName === 'LI'; });
      if (lis.length < 3) return;
      ol.classList.add('hpx-tl');
      if (ol.offsetWidth && ol.offsetWidth < 760) ol.classList.add('hpx-tl-1');
      else if (lis.length <= 4) { ol.classList.add('hpx-tl-row'); ol.style.setProperty('--n', lis.length); }
      lis.forEach(function (l) {
        l.classList.add('hpx-rv');
        // "Title — text" in one line: the title becomes a heading
        if (!l.querySelector('b,strong,h3,h4') && l.childNodes.length === 1) {
          var t = txt(l), m = t.match(/^([^.:—–-]{3,60})[:—–-]\s+(.+)$/);
          if (m) l.innerHTML = '<b></b><p></p>', l.firstChild.textContent = m[1], l.lastChild.textContent = m[2];
        }
      });
    });

    // tables in a rounded, lined box
    root.querySelectorAll('table').forEach(function (t) {
      if (t.closest('.hpx-tw')) return;
      var p = t.parentElement;
      if (p && p.children.length === 1 && /tablewrap|scroll|table/.test(p.className)) { p.classList.add('hpx-tw', 'hpx-rv'); return; }
      var w = document.createElement('div'); w.className = 'hpx-tw hpx-rv';
      t.parentNode.insertBefore(w, t); w.appendChild(t);
    });

    // link lists in "related", "resources" and "links" sections become buttons
    secs.forEach(function (s) {
      var h = txt(s.querySelector('h2'));
      if (!/related|resource|links|explore|guidance|reference|official|connected|useful|next step/i.test(h)) return;
      s.querySelectorAll('a[href]').forEach(function (a) {
        if (a.closest('.hpx-linkcard') || a.classList.contains('btn') || a.classList.contains('cta') || a.closest('form,nav')) return;
        a.classList.add('hpx-chip');
      });
    });

    // forms: a card, the policy checkbox, and WhatsApp when the page itself does nothing with the form
    root.querySelectorAll('form').forEach(function (f) {
      if (f.closest('.hp-tree')) return;
      var fields = f.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,select');
      if (!fields.length) return;
      var isContact = f.querySelector('textarea, input[type=email], input[type=tel], input[name*=name i], input[id*=name i]') || /whatsapp|send|enquir|request|submit|contact|book/i.test(txt(f.querySelector('button,[type=submit]')));
      if (!isContact) return;
      f.classList.add('hpx-formcard');
      if (!f.querySelector('.hpx-policy') && !/privacy|policy|terms|consent|agree/i.test(txt(f))) {
        var l = document.createElement('label'); l.className = 'hpx-policy';
        l.innerHTML = '<input type="checkbox" required> <span>I agree to the <a href="/privacy-policy/" target="_blank">Privacy Policy</a>, the <a href="/terms-and-conditions/" target="_blank">Terms</a> and the <a href="/refund-policy/" target="_blank">Refund Policy</a>, and I am happy to be contacted on WhatsApp.</span>';
        var btn = f.querySelector('button:not([type=button]),[type=submit]') || f.querySelector('button');
        if (btn) { var host = btn.parentNode === f ? btn : btn.closest('form > *'); f.insertBefore(l, host); } else f.appendChild(l);
      }
      var pol = f.querySelector('.hpx-policy input,label input[required][type=checkbox]');
      function blocked(ev) {
        if (pol && !pol.checked) {
          ev.preventDefault(); ev.stopImmediatePropagation();
          var box = pol.closest('label'); if (box) { box.classList.remove('hpx-need'); void box.offsetWidth; box.classList.add('hpx-need'); box.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
          return true;
        }
      }
      f.addEventListener('submit', blocked, true);
      // buttons that do not submit (onclick handlers) are held back too until the box is ticked
      f.querySelectorAll('button[type=button],button[onclick],a.btn[onclick]').forEach(function (b) {
        if (/whatsapp|send|enquir|request|submit|continue|book/i.test(txt(b))) b.addEventListener('click', blocked, true);
      });
      // a form with no handler of its own goes to WhatsApp with what the visitor typed
      f.addEventListener('submit', function (ev) {
        setTimeout(function () {}, 0);
        if (ev.defaultPrevented) return;
        ev.preventDefault();
        var parts = [txt(document.querySelector('h1')) + ' enquiry'];
        f.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,select').forEach(function (x) {
          if (!x.value) return;
          var lab = x.labels && x.labels[0] ? txt(x.labels[0]).replace(txt(x), '').slice(0, 40) : (x.placeholder || x.name || '');
          parts.push((lab ? lab + ': ' : '') + x.value);
        });
        f.querySelectorAll('input[type=checkbox]:checked,input[type=radio]:checked').forEach(function (x) {
          if (x.closest('.hpx-policy')) return;
          var lab = x.closest('label'); if (lab) parts.push('✓ ' + txt(lab));
        });
        window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(parts.join('\n')), '_blank', 'noopener');
      });
    });

    // refund / cancellation sections: read-and-agree box with the policy and a button to go ahead
    secs.forEach(function (s) {
      var h = txt(s.querySelector('h2'));
      if (!/refund|cancell|rejection|payment terms/i.test(h) || s.querySelector('.hpx-refund')) return;
      var box = document.createElement('div'); box.className = 'hpx-refund';
      box.innerHTML = '<label class="hpx-policy"><input type="checkbox"> <span>I have read and accept the <a href="/refund-policy/" target="_blank">Refund Policy</a> and the <a href="/terms-and-conditions/" target="_blank">Terms</a>: government fees are not refundable once submitted.</span></label>' +
        '<div class="hpx-refund-b"><a class="secondary" href="/refund-policy/" target="_blank">Read the refund policy</a><a class="btn hpx-go" href="#" aria-disabled="true">Continue on WhatsApp</a></div>';
      s.appendChild(box);
      var cb = box.querySelector('input'), go = box.querySelector('.hpx-go');
      cb.addEventListener('change', function () { go.setAttribute('aria-disabled', cb.checked ? 'false' : 'true'); });
      go.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (!cb.checked) { var l = cb.closest('label'); l.classList.remove('hpx-need'); void l.offsetWidth; l.classList.add('hpx-need'); return; }
        window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(txt(document.querySelector('h1')) + '\nI have read the refund policy and terms and would like to go ahead.'), '_blank', 'noopener');
      });
    });

    // checklists and choosers that only sit on the page get a "Send to WhatsApp" button
    secs.forEach(function (s) {
      if (s.querySelector('a[href*="wa.me"],.hpx-send')) return;
      var boxes = [].filter.call(s.querySelectorAll('input[type=checkbox],input[type=radio],select,input:not([type]),input[type=text],input[type=number],input[type=date],button[aria-pressed],[role=tab]'), function (x) { return !x.closest('form.hpx-formcard,.hpx-policy,details,nav'); });
      if (boxes.length < 2) return;
      var host = s, kidsWith = [].filter.call(s.children, function (c) { return boxes.some(function (b) { return c.contains(b); }); });
      if (kidsWith.length === 1 && kidsWith[0].tagName !== 'H2') host = kidsWith[0];
      var bar = document.createElement('div'); bar.className = 'hpx-send' + (host !== s ? ' hpx-send-in' : '');
      bar.innerHTML = '<a class="btn hpx-wa" href="#" role="button">Send this to WhatsApp</a><small>Your choices from this section go to our advisor as a WhatsApp message. Nothing is sent until you press send in WhatsApp.</small>';
      host.appendChild(bar);
      // ticking a box fills the WhatsApp bar: count, progress and a pulse on the button
      var cks = [].filter.call(s.querySelectorAll('input[type=checkbox]'), function (x) { return !x.closest('.hpx-send,form.hpx-formcard,.hpx-policy,.bl-policy,.hpx-refund'); });
      if (cks.length) {
        bar.classList.add('hpx-send-ck');
        var mt = document.createElement('div'); mt.className = 'hpx-meter'; mt.innerHTML = '<span class="hpx-meter-t"></span><span class="hpx-meter-b"><i></i></span>';
        bar.insertBefore(mt, bar.children[1]);
        var btn = bar.firstChild, upd = function (pulse) {
          var n = cks.filter(function (x) { return x.checked; }).length;
          mt.querySelector('.hpx-meter-t').textContent = n + ' of ' + cks.length + ' ticked' + (n === cks.length ? ' · all ready ✓' : '');
          mt.querySelector('i').style.width = (n / cks.length * 100) + '%';
          btn.textContent = n ? 'Send ' + n + ' of ' + cks.length + ' to WhatsApp' : 'Send this to WhatsApp';
          bar.classList.toggle('hpx-send-on', n > 0); bar.classList.toggle('hpx-send-all', n === cks.length);
          if (pulse) { btn.classList.remove('hpx-pulse'); void btn.offsetWidth; btn.classList.add('hpx-pulse'); }
        };
        cks.forEach(function (x) { x.addEventListener('change', function () { upd(true); }); });
        upd(false); setTimeout(function () { upd(false); }, 600);
      }
      bar.firstChild.addEventListener('click', function (ev) {
        ev.preventDefault();
        var out = [txt(document.querySelector('h1')), txt(s.querySelector('h2'))];
        s.querySelectorAll('select,input,textarea').forEach(function (x) {
          if (x.closest('.hpx-send,form.hpx-formcard,.hpx-policy')) return;
          var lab = x.closest('label') ? txt(x.closest('label')).replace(x.tagName === 'SELECT' ? txt(x) : '', '').trim() : (x.labels && x.labels[0] ? txt(x.labels[0]) : (x.placeholder || x.id || ''));
          if (x.type === 'checkbox') { out.push((x.checked ? '✓ ' : '✗ ') + (lab || x.value)); return; }
          if (x.type === 'radio') { if (x.checked) out.push('✓ ' + (lab || x.value)); return; }
          var val = x.tagName === 'SELECT' ? (x.options[x.selectedIndex] || {}).text : x.value;
          if (val) out.push((lab ? lab.slice(0, 50) + ': ' : '') + val);
        });
        s.querySelectorAll('button[aria-pressed=true],[role=tab][aria-selected=true],.active,.on,.selected').forEach(function (b) { if (!b.closest('.hpx-send') && txt(b).length < 80) out.push('• ' + txt(b)); });
        s.querySelectorAll('.result,output,[aria-live]').forEach(function (r) { var t = txt(r); if (t && t.length < 400) out.push(t); });
        window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(out.filter(Boolean).join('\n')), '_blank', 'noopener');
      });
    });

    // very long grids and lists: the first 12, then "Show all"
    root.querySelectorAll('.grid,.cards,.hpx-cards,ul,.countries,.chips,div').forEach(function (g) {
      if (g.closest('nav,form,.hpx-tl,.hp-tree,header,footer,.dk,select') || g.__hxLong) return;
      var kids = [].filter.call(g.children, function (c) { return !c.matches('script,style,[hidden]'); });
      if (kids.length <= 16 || kids.some(function (c) { return c.querySelector('input,select,textarea,details'); })) return;
      if (kids.some(function (c) { return c.offsetHeight > 400; })) return;
      g.__hxLong = 1;
      kids.slice(12).forEach(function (c) { c.classList.add('hpx-more-h'); });
      var b = document.createElement('button'); b.type = 'button'; b.className = 'secondary hpx-more';
      b.textContent = 'Show all ' + kids.length; b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', function () { var open = g.classList.toggle('hpx-more-open'); b.setAttribute('aria-expanded', open); b.textContent = open ? 'Show fewer' : 'Show all ' + kids.length; });
      g.parentNode.insertBefore(b, g.nextSibling);
    });
    // timelines fill as you scroll: the line grows and each number turns red when it is reached
    var tls = [].slice.call(root.querySelectorAll('ol.hpx-tl'));
    if (tls.length) {
      var tick = function () {
        var vh = innerHeight;
        tls.forEach(function (ol) {
          var r = ol.getBoundingClientRect(), row = ol.classList.contains('hpx-tl-row') && innerWidth >= 900;
          var pr = Math.max(0, Math.min(1, (vh * 0.62 - r.top) / Math.max(1, r.height)));
          [].forEach.call(ol.children, function (li, k) {
            var lr = li.getBoundingClientRect();
            var on = row ? pr > 0 && (k / ol.children.length) <= pr + 0.02 : lr.top < vh * 0.62;
            li.classList.toggle('hpx-act', on);
          });
          if (row) { var n = ol.querySelectorAll('.hpx-act').length; pr = n / ol.children.length; }
          ol.style.setProperty('--hxp', pr.toFixed(3));
        });
      };
      var raf = 0; addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; tick(); }); }, { passive: true });
      addEventListener('resize', tick); tick();
    }
    // numbered boxes light up one after another while they are on screen, then start again
    root.querySelectorAll('.hpx-cards, .fv-cards').forEach(function (g) {
      if (g.closest('.fv-dir') || g.querySelector('.fvx-ctr')) return;
      var cards = [].filter.call(g.children, function (c) { return c.matches('.hpx-card,.fv-card') && !c.matches('a'); });
      if (cards.length > 8) return;
      if (cards.length < 3) return;
      g.classList.add('hpx-cycle');
      var i = -1, tm = 0;
      var step = function () { cards.forEach(function (c) { c.classList.remove('hpx-hot'); }); i = (i + 1) % cards.length; cards[i].classList.add('hpx-hot'); };
      var start = function () { if (!tm) { step(); tm = setInterval(step, 1800); } }, stop = function () { clearInterval(tm); tm = 0; };
      g.addEventListener('mouseenter', stop); g.addEventListener('mouseleave', start);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es[0].isIntersecting ? start() : stop(); }, { threshold: 0.25 }).observe(g); else start();
    });
    root.querySelectorAll('.hpx-band div, .hpx-band aside, .hpx-band article').forEach(function (e) {
      if (e.closest('.hpx-dark,.hpx-dkown,form,.hpx-card') || e.offsetWidth < 240 || e.offsetHeight < 90) return;
      var m = (getComputedStyle(e).backgroundColor || '').match(/[\d.]+/g), gi = getComputedStyle(e).backgroundImage;
      var dark = m && (m[3] === undefined || +m[3] > .6) && (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 70;
      if (!dark && /gradient/.test(gi)) { var c = gi.match(/rgba?\([^)]*\)/g) || []; dark = c.length && c.every(function (x) { var n = x.match(/[\d.]+/g); return (0.299 * n[0] + 0.587 * n[1] + 0.114 * n[2]) < 80; }); }
      if (dark) e.classList.add('hpx-net');
    });
    // search box + dropdown + other single fields sitting one under another: one tidy row
    root.querySelectorAll('section div, section form').forEach(function (box) {
      if (box.classList.contains('hpx-frow') || box.closest('.hpx-frow,.hpx-checks')) return;
      var kids = [].filter.call(box.children, function (c) {
        if (c.tagName === 'LABEL') return c.querySelector('input:not([type=checkbox]):not([type=radio]),select') || c.htmlFor;
        return c.classList.contains('hpx-fld');
      });
      if (kids.length >= 2 && kids.length <= 4 && kids.length === [].filter.call(box.children, function (c) { return c.tagName === 'LABEL' || c.classList.contains('hpx-fld'); }).length
          && !box.querySelector('textarea')) {
        var wrap = document.createElement('div'); wrap.className = 'hpx-frow'; wrap.style.setProperty('--n', kids.length);
        box.insertBefore(wrap, kids[0]); kids.forEach(function (k) { wrap.appendChild(k); });
      }
    });
    // dark boxes: a moving net of points in the background (behind the text)
    root.querySelectorAll('section.hpx-dark, section.hpx-dkown, .hpx-net').forEach(net);
    // link cards: loose text under the title becomes a small line, no double arrow, not a chip
    root.querySelectorAll('a.hpx-card').forEach(function (a) {
      a.classList.remove('hpx-chip');
      [].slice.call(a.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && /\S/.test(n.textContent)) { var sp = document.createElement('span'); sp.className = 'hpx-lk-sub'; sp.textContent = n.textContent.replace(/\s*[→›»]\s*$/, '').trim(); a.replaceChild(sp, n); }
      });
      a.querySelectorAll(':scope>span,:scope>small,:scope>p').forEach(function (x) { if (/[→›»]\s*$/.test(x.textContent)) x.textContent = x.textContent.replace(/\s*[→›»]\s*$/, ''); });
    });
    root.classList.add('hpx-ready');
    fixContrast(root); setTimeout(function () { fixContrast(root); }, 1200); setTimeout(function () { fixContrast(root); }, 3500);
    if (!root.__hxc) { root.__hxc = 1; var ct; root.addEventListener('click', function () { clearTimeout(ct); ct = setTimeout(function () { fixContrast(root); }, 350); }); }
    // reveal on scroll
    var els = root.querySelectorAll('.hpx-rv,.hpx-box-rv');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('hpx-in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('hpx-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    els.forEach(function (e) { io.observe(e); });
    // anything still hidden after a while (printing, odd browsers) shows anyway
    setTimeout(function () { els.forEach(function (e) { e.classList.add('hpx-in'); }); }, 6000);
  }
  // Print buttons: a branded page with the checklist (✓ ticked, ✗ not yet) that saves as a PDF, and a WhatsApp button
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function printSection(sec) {
    var title = txt(document.querySelector('h1')), h = txt(sec.querySelector('h2')) || 'Checklist';
    var items = [];
    sec.querySelectorAll('input[type=checkbox]').forEach(function (x) {
      if (x.closest('.hpx-policy,.bl-policy,.hpx-refund')) return;
      var l = x.closest('label') || x.parentNode; var t = txt(l); if (t) items.push([t, x.checked]);
    });
    sec.querySelectorAll('.dk-i').forEach(function (b) { items.push([txt(b), b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true']); });
    var fields = [];
    sec.querySelectorAll('select,input:not([type=checkbox]):not([type=radio]):not([type=hidden]),textarea').forEach(function (x) {
      if (x.closest('.hpx-policy,.bl-policy')) return;
      var v = x.tagName === 'SELECT' ? (x.options[x.selectedIndex] || {}).text : x.value; if (!v) return;
      var l = x.closest('label'); var lab = l ? txt(l).replace(x.tagName === 'SELECT' ? txt(x) : '', '').trim() : (x.labels && x.labels[0] ? txt(x.labels[0]) : (x.placeholder || ''));
      fields.push([lab, v]);
    });
    var done = items.filter(function (i) { return i[1]; }).length;
    var wa = 'https://wa.me/' + WA + '?text=' + encodeURIComponent([title, h].concat(fields.map(function (f) { return f[0] + ': ' + f[1]; })).concat(items.map(function (i) { return (i[1] ? '✓ ' : '✗ ') + i[0]; })).join('\n'));
    var d = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    var html = '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(h + ' · Brightlink') + '</title><style>' +
      '@page{size:A4;margin:16mm}*{box-sizing:border-box}body{margin:0;font:14px/1.55 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#141012;background:#f6f1ef}' +
      '.pg{max-width:800px;margin:24px auto;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 20px 60px -30px rgba(60,10,20,.4)}' +
      '.hd{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:22px 28px;background:#fff;color:#141012}.hd img{height:38px}.hd small{color:#5d5155;font-size:12px;text-align:right}' +
      '.bar{height:4px;background:linear-gradient(90deg,#ff4d5a,#EB2433,#b80f1c)}.bd{padding:26px 28px}.k{color:#EB2433;font-weight:700;font-size:11px;letter-spacing:.16em;text-transform:uppercase}h1{margin:4px 0 2px;font-size:22px}h2{margin:0 0 18px;font-size:16px;color:#5d5155;font-weight:600}' +
      '.sum{display:flex;align-items:center;gap:12px;margin:0 0 18px;padding:12px 16px;border-radius:12px;background:#fff6f7;border:1px solid #f6d9dd}.sum b{font-size:20px;color:#EB2433}' +
      'ul{list-style:none;margin:0;padding:0}li{display:flex;gap:12px;align-items:flex-start;padding:11px 14px;margin:0 0 8px;border:1px solid #efe3e5;border-radius:12px}li i{flex:0 0 24px;height:24px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;color:#fff}li.y i{background:#13a74e}li.n i{background:#EB2433}li.n span{color:#5d5155}' +
      'table{width:100%;border-collapse:collapse;margin:0 0 18px}td{padding:9px 12px;border-bottom:1px solid #efe3e5}td:first-child{color:#5d5155;width:45%}' +
      '.ft{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:16px 28px;background:#faf6f4;font-size:12px;color:#5d5155}.act{display:flex;gap:10px;justify-content:center;margin:18px}.act a,.act button{padding:12px 22px;border-radius:999px;border:0;font:600 14px sans-serif;cursor:pointer;text-decoration:none}.act button{background:#EB2433;color:#fff}.act a{background:#13a74e;color:#fff}' +
      '@media print{body{background:#fff}.pg{margin:0;box-shadow:none;border-radius:0}.act{display:none}}</style></head><body>' +
      '<div class="act"><button onclick="print()">Save as PDF / Print</button><a href="' + esc(wa) + '" target="_blank" rel="noopener">Send to WhatsApp</a></div>' +
      '<div class="pg"><div class="hd"><img src="' + location.origin + '/blc/img/bl-wordmark.png" alt="BRIGHTLINK" style="font:800 22px sans-serif;color:#EB2433"><small>Brightlink Management Consultancy<br>' + esc(d) + '</small></div><div class="bar"></div><div class="bd">' +
      '<div class="k">' + esc(title) + '</div><h1>' + esc(h) + '</h1><h2>Prepared on brightlinkconsulting.ae</h2>' +
      (items.length ? '<div class="sum"><b>' + done + ' / ' + items.length + '</b> ready</div>' : '') +
      (fields.length ? '<table>' + fields.map(function (f) { return '<tr><td>' + esc(f[0]) + '</td><td><b>' + esc(f[1]) + '</b></td></tr>'; }).join('') + '</table>' : '') +
      '<ul>' + items.map(function (i) { return '<li class="' + (i[1] ? 'y' : 'n') + '"><i>' + (i[1] ? '✓' : '✗') + '</i><span>' + esc(i[0]) + '</span></li>'; }).join('') + '</ul>' +
      '</div><div class="ft"><span>+971 56 655 6645 · info@brightlinkconsulting.ae</span><span>brightlinkconsulting.ae</span></div></div>' +
      '<div class="act"><button onclick="print()">Save as PDF / Print</button><a href="' + esc(wa) + '" target="_blank" rel="noopener">Send to WhatsApp</a></div>' +
      '<script>window.onload=function(){setTimeout(function(){print()},400)}<\/script></body></html>';
    var w = window.open('', '_blank');
    if (!w) { window.print(); return; }
    w.document.open(); w.document.write(html); w.document.close();
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.hpx button, .hpx a');
    if (!b || !/print/i.test(txt(b)) || b.closest('.hpx-send')) return;
    var sec = b.closest('section'); if (!sec) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    printSection(sec);
  }, true);

  // a WhatsApp button inside a checklist section sends what is ticked (✓) and what is still missing (✗)
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('.hpx a[href*="wa.me"], .hpx a[href*="whatsapp"]'); if (!a) return;
    var sec = a.closest('section'); if (!sec) return;
    var cks = [].filter.call(sec.querySelectorAll('input[type=checkbox]'), function (c) { return !c.closest('.bl-policy,.hpx-policy,.hpx-refund,form'); });
    if (cks.length < 2) return;
    var groups = [], cur = null;
    cks.forEach(function (c) {
      var card = c.closest('.fv-card,.hpx-card,fieldset') || sec, h = card === sec ? '' : txt(card.querySelector('h3,h4,legend'));
      if (!cur || cur.card !== card) { cur = { card: card, h: h, it: [] }; groups.push(cur); }
      var l = c.closest('label') || c.parentNode; cur.it.push((c.checked ? '✓ ' : '✗ ') + txt(l));
    });
    var done = cks.filter(function (c) { return c.checked; }).length;
    var msg = ['Hello Brightlink, here is my document checklist from ' + txt(document.querySelector('h1')) + ' (' + done + ' / ' + cks.length + ' ready):'];
    groups.forEach(function (g) { msg.push(''); if (g.h) msg.push('*' + g.h + '*'); msg.push.apply(msg, g.it); });
    msg.push('', '✓ = I have it   ✗ = still missing');
    ev.preventDefault(); ev.stopImmediatePropagation();
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(msg.join('\n')), '_blank', 'noopener');
  }, true);

  function go() { document.querySelectorAll('.hp-root').forEach(function (r) { r.classList.add('hpx'); }); document.querySelectorAll('.hpx').forEach(run); }
  if (document.readyState === 'complete') setTimeout(go, 30); else window.addEventListener('load', function () { setTimeout(go, 30); });
  // a slow page still gets its theme
  setTimeout(go, 2500);
})();
