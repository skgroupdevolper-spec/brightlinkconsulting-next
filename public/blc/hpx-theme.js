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

    // coded line icons for boxes (drawn on screen, they draw themselves in and move on hover)
    var SVGI = {
      doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
      globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
      plane: '<path d="M2.5 16.5l19-7.5-3.2-1.8-5.8 2.3-5.5-4.6-2 .8 3.3 5.4-3.6 1.4-2.4-1.6-1.5.6 1.7 3z"/><path d="M3 21h18"/>',
      id: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4M14.5 10h4M14.5 13.5h3"/>',
      building: '<path d="M4 21V5l8-2v18M12 8h8v13M4 21h17"/><path d="M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2"/>',
      coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
      users: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 20c.7-3.4 2.9-5.2 5.5-5.2s4.8 1.8 5.5 5.2"/><circle cx="17" cy="9" r="2.5"/><path d="M15.8 14.2c2.4.2 4 1.9 4.7 4.8"/>',
      chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
      check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.2l2.7 2.7L16.3 9"/>',
      cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h3v3H8z"/>',
      spark: '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>',
      passport: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3.2"/><path d="M8.8 10h6.4M12 6.8c1 1 1 5.4 0 6.4M12 6.8c-1 1-1 5.4 0 6.4M9 17h6"/>',
      stamp: '<path d="M9 3h6l-1 7h-4z"/><path d="M5 14h14v3H5zM7 21h10"/><path d="M10 10h4v4h-4z"/>',
      scale: '<path d="M12 3v18M7 21h10M5 6h14"/><path d="M5 6l-3 6a3 3 0 006 0zM19 6l-3 6a3 3 0 006 0z"/>',
      heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/><path d="M8.5 11h2l1-2 1.5 4 1-2h1.5"/>',
      baby: '<circle cx="12" cy="9" r="5"/><path d="M10 8.5h.01M14 8.5h.01M10.5 11c.9.7 2.1.7 3 0"/><path d="M7 21c.8-3 2.7-4.5 5-4.5s4.2 1.5 5 4.5"/>',
      home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
      key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
      bank: '<path d="M3 10l9-6 9 6z"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18"/>',
      card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
      chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
      calc: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 6h8v3H8zM8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/>',
      briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18M11 12v2h2v-2"/>',
      map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
      pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.5"/>',
      lang: '<path d="M4 5h8M8 3v2M5.5 5c.8 3 2.8 5.3 5.5 6.5M10.5 5c-.8 3.4-3 6.2-6 7.5"/><path d="M13 20l3.5-9 3.5 9M14.2 17h4.6"/>',
      search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
      truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
      bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>',
      lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3M12 14v3"/>',
      refresh: '<path d="M20 11a8 8 0 00-14.3-4.5L4 8M4 4v4h4"/><path d="M4 13a8 8 0 0014.3 4.5L20 16M20 20v-4h-4"/>',
      list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6l1 1 1.5-2M4.5 12l1 1 1.5-2M4.5 18l1 1 1.5-2"/>',
      flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
      star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
      handshake: '<path d="M3 11l4-4 4 2 3-2 7 5"/><path d="M7 7l-4 8 5 4 3-2 3 2 6-5"/><path d="M11 13l2 2M9 15l2 2"/>',
      gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
      graduation: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>',
      medical: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M9 6V4h6v2M12 10v6M9 13h6"/>',
      warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
      upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
      phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
      cart: '<path d="M3 4h2l2.5 11h11L21 7H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="18" cy="19" r="1.5"/>',
      factory: '<path d="M3 21V10l6 4V10l6 4V6h6v15z"/><path d="M7 18h2M12 18h2M17 18h2"/>',
      leaf: '<path d="M5 19C5 10 11 5 20 4c0 9-5 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/>'
    };
    var ICR = [
      ['passport', /passport|nationalit|citizen/], ['id', /emirates id|identity|id card|biometric|fingerprint|photo/], ['baby', /newborn|baby|birth/], ['users', /family|spouse|child|parent|dependent|friend|people|team|staff|employee|maid|worker|sponsor/],
      ['plane', /travel|flight|arriv|tourist|transit|trip|airport|departure|entry/], ['map', /route|journey|itinerar|road|tour|explore/], ['pin', /location|centre|center|area|emirate|dubai|abu dhabi|sharjah|ajman|ras al|address/],
      ['globe', /country|international|world|abroad|overseas|embassy|consulate|gcc|saudi|foreign|global/], ['stamp', /attest|legalis|notar|stamp|seal|apostille|mofa|mea/], ['scale', /legal|law|court|lawyer|dispute|will|probate|inherit|regulat|compliance/],
      ['lang', /translat|language|arabic|english/], ['medical', /medical|health|fitness|hospital|clinic|insurance/], ['heart', /care|wellbeing|life/], ['graduation', /degree|education|school|university|academic|student|diploma|transcript/],
      ['bank', /bank|account|iban|finance/], ['card', /payment|pay|card|charge|invoice/], ['coins', /fee|cost|price|aed|salary|budget|refund|deposit|money|capital/], ['calc', /calculat|estimate|quotation|quote/], ['chart', /tax|vat|audit|account|report|revenue|profit|growth|data|esr|ubo/],
      ['building', /company|business|corporate|mainland|free zone|freezone|entity|llc|branch|establish/], ['briefcase', /work|employ|job|labour|labor|career|professional|freelanc|pro service/], ['factory', /manufactur|industr|production|factory/], ['cart', /trade|trading|retail|e-commerce|shop/],
      ['home', /property|real estate|tenancy|ejari|home|villa|apartment|rent/], ['key', /golden|residen|ownership|owner|landlord/], ['handshake', /partner|agent|referral|sponsor agreement|moa|collaborat/],
      ['doc', /document|certificate|contract|licen|deed|form|record|letter|paper|copy/], ['list', /checklist|requirement|eligib|criteria|what you need|steps|list/], ['search', /check|verify|review|search|find|track|status/],
      ['clock', /time|hour|day|week|duration|deadline|processing|fast|quick|express|stay|valid/], ['cal', /date|renew|year|annual|schedule|appointment|month|extension|expir/], ['refresh', /renew|amend|change|update|transfer|cancel/],
      ['warn', /reject|risk|penalt|fine|overstay|warning|mistake|avoid/], ['lock', /secur|privacy|confidential|protect|safe/], ['shield', /aml|guarantee|cover|approv|permit|allowed/],
      ['chat', /whatsapp|support|consult|advice|contact|question|help|faq|enquir/], ['phone', /call|phone|mobile|app/], ['mail', /email|mail|courier|deliver|dispatch/], ['truck', /logistic|shipping|courier|transport|delivery/],
      ['upload', /upload|submit|send/], ['bulb', /tip|idea|why|benefit|advantage|insight|guide/], ['gear', /process|how it works|setup|service|system|operation/], ['star', /premium|vip|best|popular|recommended/],
      ['sun', /holiday|leisure|visit|weekend/], ['flag', /start|begin|plan|goal|launch/], ['leaf', /sustain|green|environment/], ['check', /ready|done|confirm|complete|success|yes/]
    ];
    // icons for a text, best first
    function iconsFor(t) { t = (t || '').toLowerCase(); var o = []; for (var i = 0; i < ICR.length; i++) if (ICR[i][1].test(t)) o.push(ICR[i][0]); return o; }
    function iconFor(t) { return iconsFor(t)[0] || ''; }
    var SPARE = ['spark', 'bulb', 'star', 'flag', 'gear', 'check', 'list', 'search', 'shield', 'chat', 'leaf', 'sun', 'map', 'key'];
    // pick an icon not used yet in this group: title words first, then the card text, then a spare one
    function iconPick(title, body, usedSet) {
      var c = iconsFor(title).concat(iconsFor(body)).concat(SPARE);
      for (var i = 0; i < c.length; i++) if (!usedSet[c[i]]) { usedSet[c[i]] = 1; return c[i]; }
      return c[0];
    }
    function svgTile(name, cls) {
      var d = document.createElement('span'); d.className = 'hpx-ico ' + (cls || ''); d.setAttribute('aria-hidden', 'true');
      d.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + SVGI[name] + '</svg>';
      return d;
    }
    // figure cards ("24/7", "AED 5,000", "18+"): a large gradient figure that counts up, and an icon
    function statCard(c) {
      var f = c.querySelector('.metric,.big') || c.firstElementChild; if (!f) return;
      c.classList.add('hpx-stat'); f.classList.add('hpx-fig');
      var t = txt(f), m = t.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
      if (m && !/\d\s+\d/.test(t) && t.length < 14) {
        var to = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, done = false;
        if (to > 1 && to < 1e7 && !(/^(19|20)\d\d$/.test(m[2]) && !m[1].trim()) && 'IntersectionObserver' in window) {
          new IntersectionObserver(function (es, o) {
            if (!es[0].isIntersecting || done) return; done = true; o.disconnect();
            var t0 = performance.now();
            (function step(n) { var k = Math.min(1, (n - t0) / 1100), v = to * (1 - Math.pow(1 - k, 3));
              f.textContent = m[1] + (m[2].indexOf(',') >= 0 ? v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec)) + m[3];
              if (k < 1) requestAnimationFrame(step); })(t0);
          }, { threshold: .4 }).observe(c);
        }
      }
      var lab = txt(c).replace(t, '').trim();
      if (!c.querySelector('img,.hpx-ico')) { var gp = c.parentElement || c; gp.__icu = gp.__icu || {}; c.appendChild(svgTile(iconPick(lab, t, gp.__icu), 'hpx-stat-ic')); }
      f.classList.remove('hpx-badge', 'hpx-tag');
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
      var cache = new Map(), cw = [];
      function bgOf(e) {
        var chain = [];
        for (var a = e; a && a !== document.documentElement; a = a.parentElement) {
          if (cache.has(a)) { var v = cache.get(a); chain.forEach(function (x) { cache.set(x, v); }); return v; }
          chain.push(a);
          var c = getComputedStyle(a), res;
          if (/text/.test(c.webkitBackgroundClip || '')) res = 'skip';
          else if (a.tagName === 'CANVAS' || c.display === 'inline') res = undefined; // inline links draw underlines with gradients: not a background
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
        cw.push([e, col]);
      });
      cw.forEach(function (x) { x[0].style.setProperty('color', x[1], 'important'); x[0].style.setProperty('-webkit-text-fill-color', x[1], 'important'); });
    }
    // country lists: a flag, centred name, and a real tap target (asks us on WhatsApp for that passport)
    (function () {
      var FL = {"Albania":"al","Andorra":"ad","Australia":"au","Austria":"at","Azerbaijan":"az","Bahamas":"bs","Barbados":"bb","Belgium":"be","Bosnia and Herzegovina":"ba","Brazil":"br","Brunei":"bn","Bulgaria":"bg","Canada":"ca","China":"cn","Croatia":"hr","Cyprus":"cy","Czech Republic":"cz","Czechia":"cz","Denmark":"dk","Estonia":"ee","Finland":"fi","France":"fr","Georgia":"ge","Germany":"de","Greece":"gr","Grenada":"gd","Guyana":"gy","Hungary":"hu","Iceland":"is","Ireland":"ie","Italy":"it","Japan":"jp","Kazakhstan":"kz","Kosovo":"xk","Kyrgyzstan":"kg","Latvia":"lv","Liechtenstein":"li","Lithuania":"lt","Luxembourg":"lu","Malaysia":"my","Maldives":"mv","Malta":"mt","Mauritius":"mu","Mexico":"mx","Monaco":"mc","Montenegro":"me","Netherlands":"nl","New Zealand":"nz","North Macedonia":"mk","Norway":"no","Panama":"pa","Poland":"pl","Portugal":"pt","Romania":"ro","Russia":"ru","Saint Kitts and Nevis":"kn","San Marino":"sm","Serbia":"rs","Seychelles":"sc","Singapore":"sg","Slovakia":"sk","Slovenia":"si","South Africa":"za","South Korea":"kr","Spain":"es","Sweden":"se","Switzerland":"ch","Tajikistan":"tj","Thailand":"th","Türkiye":"tr","Turkey":"tr","Ukraine":"ua","United Kingdom":"gb","UK":"gb","United States":"us","USA":"us","Uzbekistan":"uz","Hong Kong SAR":"hk","Macau SAR":"mo","Macao":"mo","Republic of Korea":"kr","Korea":"kr","Vatican":"va","Czech":"cz","India":"in","Pakistan":"pk","Bangladesh":"bd","Philippines":"ph","Nepal":"np","Sri Lanka":"lk","Egypt":"eg","Saudi Arabia":"sa","Qatar":"qa","Kuwait":"kw","Oman":"om","Bahrain":"bh","Jordan":"jo","Lebanon":"lb","Nigeria":"ng","Kenya":"ke","Indonesia":"id","Vietnam":"vn","Argentina":"ar","Chile":"cl","Colombia":"co","Peru":"pe","Israel":"il","Hong Kong":"hk","Macau":"mo","Taiwan":"tw","Iran":"ir","Iraq":"iq","Syria":"sy","Yemen":"ye","Morocco":"ma","Tunisia":"tn","Algeria":"dz","Ethiopia":"et","Ghana":"gh","Uganda":"ug","Tanzania":"tz","Afghanistan":"af","Armenia":"am","Belarus":"by","Moldova":"md","Mongolia":"mn","Myanmar":"mm","Cambodia":"kh","Laos":"la","Uruguay":"uy","Paraguay":"py","Bolivia":"bo","Ecuador":"ec","Venezuela":"ve","Costa Rica":"cr","Fiji":"fj","Vatican City":"va","Holy See":"va","Antigua and Barbuda":"ag","Dominica":"dm","Saint Lucia":"lc","Saint Vincent and the Grenadines":"vc","Trinidad and Tobago":"tt","Jamaica":"jm","El Salvador":"sv","Honduras":"hn","Nicaragua":"ni","Guatemala":"gt","Dominican Republic":"do","Cuba":"cu","Haiti":"ht","Belize":"bz","Suriname":"sr","Libya":"ly","Sudan":"sd","Somalia":"so","Zimbabwe":"zw","Zambia":"zm","Namibia":"na","Botswana":"bw","Rwanda":"rw","Cameroon":"cm","Senegal":"sn","United Arab Emirates":"ae","UAE":"ae","Turkmenistan":"tm","Brunei Darussalam":"bn","Solomon Islands":"sb","Tonga":"to","Tuvalu":"tv","Palau":"pw","Samoa":"ws","Nauru":"nr","Kiribati":"ki","Marshall Islands":"mh","Micronesia":"fm","Papua New Guinea":"pg","Vanuatu":"vu","Timor-Leste":"tl","Angola":"ao","Benin":"bj","Bhutan":"bt","Burkina Faso":"bf","Burundi":"bi","Cabo Verde":"cv","Cape Verde":"cv","Central African Republic":"cf","Chad":"td","Comoros":"km","Congo":"cg","Republic of the Congo":"cg","Democratic Republic of the Congo":"cd","DR Congo":"cd","DRC":"cd","Côte d'Ivoire":"ci","Cote d'Ivoire":"ci","Côte d’Ivoire":"ci","Ivory Coast":"ci","Djibouti":"dj","Equatorial Guinea":"gq","Eritrea":"er","Eswatini":"sz","Swaziland":"sz","Gabon":"ga","Gambia":"gm","The Gambia":"gm","Guinea":"gn","Guinea-Bissau":"gw","Lesotho":"ls","Liberia":"lr","Madagascar":"mg","Malawi":"mw","Mali":"ml","Mauritania":"mr","Mozambique":"mz","Niger":"ne","Sao Tome and Principe":"st","São Tomé and Príncipe":"st","Sierra Leone":"sl","South Sudan":"ss","Togo":"tg","North Korea":"kp","Democratic People's Republic of Korea":"kp","Palestine":"ps","East Timor":"tl","Federated States of Micronesia":"fm","Bosnia":"ba","Saint Kitts":"kn","St Kitts and Nevis":"kn","St Lucia":"lc","St Vincent and the Grenadines":"vc","Netherlands Antilles":"nl","Puerto Rico":"pr","Greenland":"gl","Bermuda":"bm","Cayman Islands":"ky","Aruba":"aw","Curaçao":"cw","Taiwan (Chinese Taipei)":"tw","Chinese Taipei":"tw","China (including Hong Kong and Macau)":"cn","Hong Kong (SAR)":"hk","Macao SAR":"mo","Russian Federation":"ru","Republic of Moldova":"md","Syrian Arab Republic":"sy","Lao PDR":"la","Viet Nam":"vn","Iran (Islamic Republic of)":"ir","Kyrgyz Republic":"kg","Slovak Republic":"sk","Czechia (Czech Republic)":"cz","Türkiye (Turkey)":"tr","United States of America":"us","Great Britain":"gb","England":"gb","Kingdom of Saudi Arabia":"sa","KSA":"sa","Burma":"mm","Macedonia":"mk","St. Helena":"sh","Saint Helena":"sh","Wallis & Futuna":"wf","Wallis and Futuna":"wf","Western Sahara":"eh","St. Kitts and Nevis":"kn","St. Lucia":"lc","St. Vincent and the Grenadines":"vc","Faroe Islands":"fo","Gibraltar":"gi","Montserrat":"ms","Anguilla":"ai","British Virgin Islands":"vg","Turks and Caicos Islands":"tc","French Polynesia":"pf","New Caledonia":"nc","Cook Islands":"ck","Niue":"nu","Tokelau":"tk","Pitcairn":"pn","Falkland Islands":"fk","Isle of Man":"im","Jersey":"je","Guernsey":"gg","Réunion":"re","Mayotte":"yt","Guadeloupe":"gp","Martinique":"mq","French Guiana":"gf","Saint Pierre and Miquelon":"pm","Svalbard":"sj","Åland Islands":"ax","Guam":"gu","American Samoa":"as","Northern Mariana Islands":"mp","U.S. Virgin Islands":"vi","Sint Maarten":"sx","Bonaire":"bq","Saint Barthélemy":"bl","Saint Martin":"mf"};
      function iso(t) { t = t.split(/\s*[→›»|]\s*/)[0].replace(/\s*\(.*\)\s*$/, '').replace(/\s+SAR$/, '').trim(); return FL[t]; }
      function nm(c) { var f = c.firstElementChild; var t = f && txt(f) && c.children.length >= 1 && !f.matches('img') ? txt(f) : txt(c); return iso(t) ? t : (iso(txt(c)) ? txt(c) : ''); }
      root.querySelectorAll('.countries, section div, section ul').forEach(function (box) {
        if (box.classList.contains('hpx-flags')) return;
        var kids = [].filter.call(box.children, function (c) { return /^(SPAN|LI|A|BUTTON|DIV|ARTICLE)$/.test(c.tagName) && c.children.length <= 3 && nm(c); });
        if (kids.length < 8 || kids.length < box.children.length * .7) return;
        box.classList.add('hpx-flags'); box.style.removeProperty('grid-template-columns'); box.style.removeProperty('--cols');
        var rich = kids.some(function (c) { return c.querySelector('a,p,button') && c.children.length >= 2; });
        if (rich) {
          // full cards (name, authority, link): keep the card, put the flag beside the name
          box.classList.remove('hpx-flags'); box.classList.add('hpx-flagcards');
          kids.forEach(function (c) { var name = nm(c), code = iso(name), h = c.querySelector('h3,h4,b,strong') || c.firstElementChild;
            if (!code || c.querySelector('img.hpx-fl')) return; var im = document.createElement('img'); im.className = 'hpx-fl'; im.alt = ''; im.loading = 'lazy'; im.width = 28; im.height = 20; im.src = 'https://flagcdn.com/w40/' + code + '.png'; im.onerror = function () { im.remove(); };
            if (h && h !== c) h.insertBefore(im, h.firstChild); else c.insertBefore(im, c.firstChild); });
          return;
        }
        [].forEach.call(box.children, function (c) { if (kids.indexOf(c) >= 0 || c.querySelector('.hpx-fl-n')) return; var tw3 = c.querySelector('.hpx-lk-sub') || c, pr = txt(tw3).split(/\s*[→›»]\s*/); if (pr.length > 1 && pr[0] && !tw3.children.length) { c.classList.add('hpx-flag'); tw3.innerHTML = '<b class="hpx-fl-n"></b><small class="hpx-fl-a"></small>'; tw3.firstChild.textContent = pr[0]; tw3.lastChild.textContent = pr.slice(1).join(' '); } });
        kids.forEach(function (c) {
          var name = nm(c), code = iso(name);
          if (c.children.length && !c.querySelector('.hpx-flt')) { var tw = document.createElement('span'); tw.className = 'hpx-flt'; while (c.firstChild) tw.appendChild(c.firstChild); c.appendChild(tw); }
          c.classList.add('hpx-flag');
          // "United Kingdom → Request guidance": the name in bold, the action small under it
          var tw2 = c.querySelector('.hpx-flt') || c, full = txt(tw2), parts = full.split(/\s*[→›»]\s*/);
          if (parts.length > 1 && parts[0] && !tw2.querySelector('.hpx-fl-n')) { tw2.innerHTML = ''; var bn = document.createElement('b'); bn.className = 'hpx-fl-n'; bn.textContent = parts[0]; var sm = document.createElement('small'); sm.className = 'hpx-fl-a'; sm.textContent = parts.slice(1).join(' '); tw2.appendChild(bn); tw2.appendChild(sm); }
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
    var redW = [];
    root.querySelectorAll('section :is(span,small,p,b,strong,div,em)').forEach(function (e) {
      if (e.closest('a,button,h1,h2,h3,.hpx-btn,.hpx-chip,.hpx-tag,.hpx-badge,.hpx-fig,.hpx-dark,.hpx-dkown,.hpx-net,form,label') || e.children.length > 1) return;
      if (![].some.call(e.childNodes, function (n) { return n.nodeType === 3 && /\S\S/.test(n.textContent); })) return;
      var m = (getComputedStyle(e).color.match(/[\d.]+/g) || []).map(Number);
      if (!(m[0] > 170 && m[1] < 90 && m[2] < 100)) return;
      var t = txt(e);
      if (/^[\d\s\/.,+%-]{1,8}$/.test(t) || /\d+\s*\/\s*\d+/.test(t) || e.matches('.num,[class*=badge],[class*=step],[class*=count],[class*=prog],[class*=pill],[class*=chip]')) return;
      var cbg = getComputedStyle(e).backgroundColor; if (cbg && !/rgba\(0, 0, 0, 0\)|transparent/.test(cbg)) return;
      redW.push([e, t.length <= 48 && !/[.!?]$/.test(t) ? 'hpx-tag' : 'hpx-redtxt']);
    });
    redW.forEach(function (x) { x[0].classList.add(x[1]); });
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
      var h = s.querySelector(':scope > h2, :scope > div > h2, :scope > header > h2, :scope > .wrap > h2'); if (!h) return;
      var nm2 = iconPick(txt(h), txt(s.querySelector(':scope > p')).slice(0, 200), used);
      s.classList.add('hpx-has-ic');
      var badge = svgTile(nm2, 'hpx-secic'); s.appendChild(badge);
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
      // a list you can search or filter stays a list of cards (the page's filter looks for those cards)
      if (sec0 && sec0.querySelector('input[type=search],input[placeholder*=earch],input[id*=earch],[class*=filter] button,select[id*=filter],select[id*=cat]')) return;
      var stepsy = g.classList.contains('steps') || kids.every(function (c) { return /step|stage|journey|timeline|phase/i.test(c.className); }) || /operations|lifecycle|cycle|sequence/i.test(hd) || /process|steps?\b|journey|how (it|we|brightlink)|timeline|from .+ to |stages|workflow|roadmap|checkpoints|coordinat/i.test(hd);
      // a "STEP 01" label above the title, or a bare "01" when the section is a process
      var lab = function (c) { var f = c.firstElementChild; return f && f.children.length === 0 && (/^\s*step\s*0?(\d{1,2})\s*$/i.test(txt(f)) || (stepsy && /^\s*0?\d{1,2}\s*$/.test(txt(f)))) ? f : null; };
      if (isFV && !timed) return;
      if (!/\b(grid|steps|cards|fv-grid|fv-cards)\b/.test(g.className) && !timed && !(stepsy && kids.every(lab))) return;
      // a "From enquiry to delivery" / "journey" section of plain title cards: an ordered process too
      var flow = !timed && /^\s*from .+ to |roadmap|step by step|how it works|how we work|our process/i.test(hd) && kids.length >= 3 && kids.length <= 9 && /\b(grid|steps|cards|fv-grid|fv-cards)\b/.test(g.className) && kids.every(function (c) { return c.querySelector('h3,h4') && !c.querySelector('input,select,button,table,a.btn,img,.price,.amount') && txt(c).length < 260; });
      if (flow) timed = true;
      // choices and categories ("Choose your processing option", "One visa. Multiple journeys", "Official references and next steps") stay cards
      var choiceHd = /^\s*(choose|select|pick|official|regulated|one |two |three |four |five |which )|journeys\b|references|resources|option/i.test(hd);
      var numTitles = kids.some(function (c) { var h = c.querySelector('h3,h4,b,strong'); return h && /^\s*0?\d/.test(txt(h)) || lab(c); });
      if (choiceHd && !numTitles) return;
      // reference lists and category sets never become timelines, even when numbered
      if (/references|resources|links/i.test(hd) || choiceHd && !/steps?\b|process|from .+ to |stages?\b|roadmap|sequence|checkpoints for/i.test(hd)) return;
      if (kids.some(function (c) { return c.querySelector('a[href^="http"]'); }) && !numTitles) return;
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
    root.querySelectorAll('.grid, .cards, .two, .three').forEach(function (g) {
      if (g.querySelector('.fvx-ctr') || g.closest('.fv-dir') || g.classList.contains('fv-cards')) return;
      var kids = [].filter.call(g.children, function (c) { return /^(ARTICLE|DIV|A|LI)$/.test(c.tagName) && !c.matches('.result,.tablewrap,.scroll,form,[hidden]') && !c.querySelector('input,select,textarea,table'); });
      if (kids.length < 2 || kids.length !== g.children.length) return;
      var n = kids.length, cols = n <= 4 ? n : (n % 4 === 0 ? 4 : n % 3 === 0 ? 3 : n === 5 ? 3 : n === 7 ? 4 : 4);
      if (g.closest('.hpx-tl') || g.closest('.hpx-card')) return;
      g.classList.add('hpx-cards');
      g.style.setProperty('--cols', cols);
      // every card starts with a short value: step numbers in order become badges, other values (48h, 1, 0, AED 500) become figures
      var firsts = kids.map(function (c) { var f = c.firstElementChild; return f && !f.children.length && f !== c.querySelector('h3,h4') ? txt(f) : ''; });
      var allShort = firsts.every(function (x) { return x && x.length <= 14 && /^\s*(AED|USD|EUR|\$|€|£|~|<|>|\+)?\s*\d/i.test(x) && !/^\s*0?\d{1,2}\s*[\/.·:–-]\s*\p{L}/u.test(x); });
      var seq = allShort && firsts.every(function (x, i) { return +x.replace(/^0/, '') === i + 1 && /^\s*0?\d{1,2}\s*$/.test(x); });
      var statGrid = allShort && !seq;
      var cardIc = kids.map(function (c) { if (c.firstElementChild && /^\s*\d{1,2}\s*$/.test(c.firstElementChild.textContent)) return ''; var t = txt(c.querySelector('h3,h4,b')); return t && !c.querySelector('svg,img,.flag,.metric,.big,.price,.amount') ? pick(t) : ''; });
      var FALL = ['mm-why-the-uae', 'mm-res-resources', 'mm-pro-services', 'mm-res-eligibility', 'mm-document-clearing', 'mm-res-track'];
      cardIc = cardIc.map(function (x, k) { return x || FALL[k % FALL.length]; });
      var allIc = true;
      kids.forEach(function (c, k) {
        c.classList.add('hpx-card', 'hpx-rv');
        // a typed symbol used as the card icon (▤ ◉ ✚): replaced by a drawn icon below
        [].slice.call(c.children, 0, 2).forEach(function (e) { if (!e.children.length && !/^(A|BUTTON|H\d)$/.test(e.tagName) && /^[^\p{L}\p{N}\s]{1,3}$/u.test(txt(e))) e.remove(); });
        c.style.transitionDelay = (k % 4) * 70 + 'ms';
        if (c.tagName === 'A') return; // the card is the link itself
        var links = c.querySelectorAll('a[href]');
        var onlyLink = links.length === 1 && txt(c).length - txt(links[0]).length < 4 && !(c.querySelector('h3,h4') && !links[0].contains(c.querySelector('h3,h4')));
        if (onlyLink) { c.classList.add('hpx-linkcard'); return; }
        links.forEach(function (a) { if (!a.classList.contains('btn') && !a.classList.contains('cta') && a.closest('p,div,article') === c || (a.parentNode.tagName === 'P' && txt(a.parentNode) === txt(a))) a.classList.add('hpx-chip'); });
        // a number badge for cards that have no icon of their own, in grids of three or more
        // 3D icons only when every card of the row gets one; otherwise all get numbers, so a row looks even
        var fe = c.firstElementChild, numbered = fe && /^\s*\d{1,2}\s*$/.test(fe.textContent) && !fe.children.length;
        if (statGrid) { statCard(c); return; }
        if (!seq && c.querySelector('.metric,.big') || !seq && !g.classList.contains('fv-numbered') && !/^\s*0?\d{1,2}\s*$/.test(txt(fe)) && !/^\s*0?\d{1,2}\s*[.\/)·:–-]?\s*[A-Za-z]/.test(txt(fe)) && /^\s*[\d+.,%]+/.test(txt(fe)) && txt(fe).length < 14 && fe !== c.querySelector('h3,h4')) { statCard(c); return; }
        if (!numbered && !seq && !c.querySelector('img,svg,.hpx-ico') && c.querySelector('h3,h4,b')) { g.__icu = g.__icu || {}; var ik = iconPick(txt(c.querySelector('h3,h4,b')), txt(c).slice(0, 200), g.__icu); c.insertBefore(svgTile(ik, 'hpx-card-ic'), c.firstChild); return; }
        // the card already starts with its own number ("01"): that number becomes the badge
        var first = c.firstElementChild;
        var numIc = function (nb) { if (c.querySelector('img,svg,.hpx-ico') || !c.querySelector('h3,h4,b')) { nb.classList.add('hpx-badge'); return; } g.__icu = g.__icu || {}; var ik = iconPick(txt(c.querySelector('h3,h4,b')), txt(c).slice(0, 200), g.__icu); nb.classList.add('hpx-cnum'); c.classList.add('hpx-hasnum'); c.insertBefore(svgTile(ik, 'hpx-card-ic'), c.firstChild); };
        if (first && /^\s*\d{1,2}\s*$/.test(first.textContent) && !first.children.length) { numIc(first); return; }
        // no extra badge when the card already says its number ("01 / AML programme")
        if (/^\s*0?\d{1,2}\s*[\/.·:–-]/.test(txt(c.querySelector('h3,h4,.eyebrow,.num,small')))) return;
        if (n >= 3 && !c.querySelector('svg,img,.num,.number,.icon,.ico,.symbol,.flag,.metric,.big,.price,.amount') && c.querySelector('h3,h4,b')) {
          var b = document.createElement('span'); b.className = 'hpx-badge'; b.setAttribute('aria-hidden', 'true');
          b.textContent = (k + 1 < 10 ? '0' : '') + (k + 1);
          c.insertBefore(b, c.firstChild); b.className = ''; numIc(b);
        }
      });
      // one row, one look: when some cards of the row got an icon, the cards without one get one too
      var withIc = kids.filter(function (c) { return c.querySelector('.hpx-card-ic,.hpx-stat-ic'); });
      if (withIc.length && withIc.length < kids.length) kids.forEach(function (c) {
        if (c.tagName === 'A' || c.querySelector('.hpx-ico,img') || c.classList.contains('hpx-linkcard')) return;
        var lb = c.querySelector('h3,h4,b,strong,small,.eyebrow') || c.firstElementChild;
        if (!lb) return;
        g.__icu = g.__icu || {};
        c.insertBefore(svgTile(iconPick(txt(lb), txt(c).slice(0, 200), g.__icu), 'hpx-card-ic'), c.firstChild);
      });
    });

    // a label and its field that sit side by side in a grid become one block, so the fields line up
    root.querySelectorAll('form label:not([for])').forEach(function (l) {
      var f = l.nextElementSibling;
      if (l.querySelector('input,select,textarea') || !f || !f.matches('input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea') || l.closest('.hpx-fld')) return;
      var w = document.createElement('div'); w.className = 'hpx-fld'; l.parentNode.insertBefore(w, l); w.appendChild(l); w.appendChild(f);
    });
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
      // long lists of choices (countries, routes): tidy chips that wrap, not a step track
      var countryish = bs.filter(function (b) { return /^[A-Z][a-z]+(?: [A-Z][a-z]+)*$/.test(txt(b)) && txt(b).split(' ').length <= 3; }).length > bs.length * .6 && !/step|stage|checkpoint|phase|process|journey|operation/i.test(txt(g.closest('section') && g.closest('section').querySelector('h2')));
      if (bs.length > 12 || (bs.length > 8 && countryish)) { g.classList.remove('hpx-cards', 'hpx-tl-row'); g.classList.add('hpx-choicegrid'); bs.forEach(function (b) { if (!b.children.length && /^\s*0?\d{1,2}\s*[.·:)–-]\s*/.test(txt(b))) b.textContent = txt(b).replace(/^\s*0?\d{1,2}\s*[.·:)–-]?\s*/, ''); }); return; }
      // filters ("All", "Activities", "Ownership"): bordered filter pills, not a numbered track
      var secS = g.closest('section'), headS = secS ? txt(secS.querySelector('h2')) + ' ' + txt(secS.querySelector('.ey,.eyebrow,.hpx-tag,small')) : '';
      var isSeq = /step|stage|phase|journey|process|workflow|timeline|sequence|roadmap|pathway to|from .+ to |how it works|checkpoint|lifecycle|before you|onboarding|issuance|delivery|submission|مرحل|مراحل|خطوة|خطوات|رحلة|سفر|اسٹیج|قدم|طریقہ کار|کیسے کام|گام|فرآیند|مرحله/i.test(headS) || (secS && [].some.call(secS.querySelectorAll('button'), function (b) { return bs.indexOf(b) < 0 && /^(next|prev|back)/i.test(txt(b)); })) || bs.every(function (b) { return /^\s*0?\d{1,2}\s*$/.test(txt(b)) || !txt(b); });
      if (/^all\b/i.test(txt(bs[0])) || !isSeq) {
        g.classList.remove('hpx-cards'); g.classList.add('hpx-fbar');
        var fon = function (b) { bs.forEach(function (x) { x.classList.toggle('hpx-on', x === b); }); };
        bs.forEach(function (b) { b.addEventListener('click', function () { fon(b); }); });
        fon(bs.filter(function (b) { return b.matches('[aria-pressed=true],[aria-selected=true],.active,.on,.is-active,.selected'); })[0] || bs[0]);
        return;
      }
      g.classList.remove('hpx-cards'); g.classList.add('hpx-stepper'); g.style.setProperty('--n', bs.length);
      var BTN = function () { return [].filter.call(g.children, function (c) { return c.tagName === 'BUTTON'; }); };
      var lbl = bs.map(function (b) { return txt(b).replace(/^\s*0?\d{1,2}\s*[.·:)–-]?\s*/, ''); });
      // steps with only a number: read each step's name from the box it fills ("1 / 6 — Profile review: ..." or its heading)
      if (lbl.every(function (x) { return !x; })) {
        var sx = g.closest('section'), outEl = sx && (sx.querySelector('[id*=title]:not(h2)') || sx.querySelector('aside,output,[aria-live],[id$=out],[id*=detail],.result') || (g.parentElement !== sx && g.parentElement.querySelector('h3,h4') ? g.parentElement : null));
        if (outEl) {
          for (var q = 0; q < bs.length; q++) {
            var bq = BTN()[q]; if (!bq) break; try { bq.click(); } catch (e) {}
            var hh = outEl.matches('h3,h4,[id*=title]') ? outEl : outEl.querySelector('h3,h4,strong,b');
            var t = (hh ? txt(hh) : txt(outEl).replace(/^\s*(stage\s*)?\d+\s*\/\s*\d+\s*/i, '').replace(/^[\s—–:-]+/, '').split(/[:.—–]/)[0]).trim();
            if (t && t.length <= 34) lbl[q] = t;
          }
          try { BTN()[0].click(); } catch (e) {}
        }
      }
      var cur = bs.findIndex(function (b) { return b.matches('[aria-pressed=true],[aria-selected=true],[aria-current],.active,.on,.is-active,.selected,.sel'); });
      if (cur < 0) { var odd = bs.filter(function (b) { return bs.filter(function (x) { return x.className === b.className; }).length === 1; }); cur = odd.length === 1 && bs.length > 2 ? bs.indexOf(odd[0]) : 0; }
      var paint = function () {
        var b2 = BTN();
        b2.forEach(function (x, j) {
          if (x.getAttribute('data-n') !== String(j + 1)) x.setAttribute('data-n', j + 1);
          var want = lbl[j] || ''; if (x.textContent !== want) x.textContent = want;
          if (x.classList.contains('hpx-on') !== (j === cur)) x.classList.toggle('hpx-on', j === cur);
          if (x.classList.contains('hpx-done') !== (j < cur)) x.classList.toggle('hpx-done', j < cur);
        });
        g.style.setProperty('--p', b2.length > 1 ? cur / (b2.length - 1) : 1);
      };
      paint();
      g.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'); if (!b || b.parentNode !== g) return; cur = BTN().indexOf(b); setTimeout(paint, 0); });
      // the page shows its own "Stage 6 / 6" counter: the highlight always follows that counter
      var secC = g.closest('section');
      var syncFromCounter = function () {
        if (!secC) return;
        var w = document.createTreeWalker(secC, NodeFilter.SHOW_TEXT), nd, m;
        while ((nd = w.nextNode())) {
          if (g.contains(nd.parentNode) || nd.parentNode.closest('.hpx-ring,.hpx-meter,.hpx-tag')) continue;
          m = /^\s*(?:stage|step|checkpoint|phase|risk|check|item)?\s*(\d{1,2})\s*(?:\/|of)\s*0?(\d{1,2})\b/i.exec(nd.nodeValue);
          if (m && +m[2] === BTN().length) { var k = +m[1] - 1; if (k !== cur && k >= 0) { cur = k; paint(); } return; }
        }
      };
      if (secC) { var scT; new MutationObserver(function () { clearTimeout(scT); scT = setTimeout(syncFromCounter, 30); }).observe(secC, { childList: true, characterData: true, subtree: true }); setTimeout(syncFromCounter, 50); }
      // the page may redraw its own step buttons: put names, numbers and the highlight back
      new MutationObserver(function () { setTimeout(paint, 0); }).observe(g, { childList: true });
      // "Next" / "Previous" buttons elsewhere in the section move the highlight too
      var sec = g.closest('section');
      if (sec) sec.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('button'); if (!b || g.contains(b)) return;
        var t = txt(b);
        if (/^next/i.test(t) || /^prev|^back/i.test(t)) { cur = Math.max(0, Math.min(BTN().length - 1, cur + (/^next/i.test(t) ? 1 : -1))); setTimeout(paint, 0); }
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
    // step lists built from boxes (.steps > .step): the same scroll timeline
    root.querySelectorAll('section div').forEach(function (g) {
      if (g.closest('form,.hpx-card,.hpx-tl,.hpx-stepper,table,nav') || g.children.length < 3) return;
      var kids = [].slice.call(g.children);
      if (!kids.every(function (k) { return /^(DIV|ARTICLE|LI)$/.test(k.tagName) && /(^|\s)(step|stage|phase|milestone)(\s|$)/.test(k.className) && k.querySelector('h3,h4,strong,b') && !k.querySelector('input,select,button,form'); })) return;
      var ol = document.createElement('ol'); ol.className = 'hpx-steps-from-cards';
      kids.forEach(function (k) { var li = document.createElement('li'); while (k.firstChild) li.appendChild(k.firstChild); var h = li.querySelector(':scope>h3,:scope>h4,:scope>strong,:scope>b'); if (h && h !== li.firstElementChild) li.insertBefore(h, li.firstChild); ol.appendChild(li); });
      g.parentNode.replaceChild(ol, g);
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
      if (f.closest('.hp-tree,#chatPanel,.chat-input')) return; // the chat box: no policy box inside it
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
      if (!/refund|rejection|rejected|payment terms|cancell\w*\s+(policy|terms|and refund|fees?)/i.test(h) || s.querySelector('.hpx-refund') || document.querySelector('.hpx-refund')) return;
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
      // the section already has its own request button: no second WhatsApp bar; the ticks show as a small progress line beside that button
      var own = [].filter.call(s.querySelectorAll('button,a.btn,a.hpx-btn'), function (b) { return !b.closest('form.hpx-formcard,.hpx-tlist,.hpx-stepper,nav') && /request|send|enquir|review|whatsapp|apply|consult|quote|book|submit|continue/i.test(txt(b)) && !/reset|clear|print|previous|next/i.test(txt(b)); })[0];
      if (own) {
        var ck2 = [].filter.call(s.querySelectorAll('input[type=checkbox]'), function (x) { return !x.closest('form.hpx-formcard,.hpx-policy,.bl-policy,.hpx-refund'); });
        if (ck2.length >= 2 && !s.querySelector('.hpx-meter,progress,[role=progressbar],[class*=prog]') && !/\d+\s+of\s+\d+\s+(reviewed|ready|complete|done|checked|selected)/i.test(txt(s))) {
          var mt2 = document.createElement('div'); mt2.className = 'hpx-meter hpx-meter-solo'; mt2.innerHTML = '<span class="hpx-meter-t"></span><span class="hpx-meter-b"><i></i></span>';
          var rowp = own.parentNode; rowp.parentNode.insertBefore(mt2, rowp.matches('section') ? own : rowp);
          var u2 = function () { var n = ck2.filter(function (x) { return x.checked; }).length; mt2.querySelector('.hpx-meter-t').textContent = n + ' of ' + ck2.length + ' ready' + (n === ck2.length ? ' ✓' : ''); mt2.querySelector('i').style.width = (n / ck2.length * 100) + '%'; mt2.classList.toggle('hpx-meter-all', n === ck2.length); };
          ck2.forEach(function (x) { x.addEventListener('change', u2); }); u2(); setTimeout(u2, 600);
        }
        return;
      }
      var boxes = [].filter.call(s.querySelectorAll('input[type=checkbox],input[type=radio],select,input:not([type]),input[type=text],input[type=number],input[type=date],button[aria-pressed],[role=tab]'), function (x) { return !x.closest('form.hpx-formcard,.hpx-policy,details,nav'); });
      if (boxes.length < 2) return;
      // steps or tabs you only click through to read: nothing to send
      if (boxes.every(function (x) { return x.matches('button[aria-pressed],[role=tab]'); })) return;
      // search boxes and filters only: nothing to send
      if (boxes.every(function (x) { return x.matches('input[type=search],select,input[type=text],input:not([type])') && (/search|filter|find|type to/i.test((x.placeholder || '') + ' ' + (x.getAttribute('aria-label') || '') + ' ' + (x.id || '')) || x.tagName === 'SELECT' && /^all\b/i.test((x.options[0] || {}).text || '')); })) return;
      var host = s, kidsWith = [].filter.call(s.children, function (c) { return boxes.some(function (b) { return c.contains(b); }); });
      if (kidsWith.length === 1 && kidsWith[0].tagName !== 'H2') host = kidsWith[0];
      var hcs = getComputedStyle(host); if (host !== s && /flex/.test(hcs.display) && !/column/.test(hcs.flexDirection)) host = host.parentElement || s;
      var bar = document.createElement('div'); bar.className = 'hpx-send' + (host !== s ? ' hpx-send-in' : '');
      bar.innerHTML = '<a class="btn hpx-wa" href="#" role="button">Send this to WhatsApp</a><small>Your choices from this section go to our advisor as a WhatsApp message. Nothing is sent until you press send in WhatsApp.</small>';
      host.appendChild(bar);
      // ticking a box fills the WhatsApp bar: count, progress and a pulse on the button
      var cks = [].filter.call(s.querySelectorAll('input[type=checkbox]'), function (x) { return !x.closest('.hpx-send,form.hpx-formcard,.hpx-policy,.bl-policy,.hpx-refund'); });
      var ownProg = s.querySelector('progress,[role=progressbar],[class*=prog],[class*=meter]:not(.hpx-meter)') || /\d+\s+of\s+\d+\s+(reviewed|ready|complete|done|checked|selected)/i.test(txt(s));
      if (cks.length && !ownProg) {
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

    // light boxes (panels, forms, WhatsApp bar) inside dark sections: dark text inside them
    root.querySelectorAll('.hpx-dark,.hpx-grad-big,.hpx-net,section.dark').forEach(function (d) {
      d.querySelectorAll('.panel,form,.hpx-send,.hpx-formcard,.card,.box,output,aside').forEach(function (b) {
        if (b.closest('.hpx-lightin') && b.closest('.hpx-lightin') !== b) return;
        var bg = getComputedStyle(b).backgroundColor, m = bg.match(/\d+(\.\d+)?/g); if (!m) return;
        var a = m.length > 3 ? +m[3] : 1; if (a < .6) return;
        if (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2] > 205) b.classList.add('hpx-lightin');
      });
    });
    // fields inside dark areas: text colour follows the colour actually behind the text (the field, or the box it sits in)
    var fieldTone = function () {
      root.querySelectorAll('.hpx-dark,.hpx-grad-big,.hpx-grad-box,.hpx-grad,.hpx-net,section.dark').forEach(function (d) {
        d.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea').forEach(function (f) {
          var e = f, m = null, a = 0;
          while (e && e !== document.body) { m = getComputedStyle(e).backgroundColor.match(/\d+(\.\d+)?/g); a = m ? (m.length > 3 ? +m[3] : 1) : 0; if (a >= .5) break; e = e.parentElement; }
          if (!m || a < .5) return;
          var light = 0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2] > 160;
          f.classList.toggle('hpx-inlight', light); f.classList.toggle('hpx-indark', !light);
        });
      });
    };
    fieldTone(); setTimeout(fieldTone, 1500); setTimeout(fieldTone, 4000);
    // buttons and button-links: the text colour always contrasts with what is actually behind it (the button's own fill, or the box it sits in)
    var btnTone = function () {
      var lum = function (m) { return 0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]; };
      var fillOf = function (e) {
        var cs = getComputedStyle(e), m = cs.backgroundColor.match(/[\d.]+/g);
        if (m && (m[3] === undefined || +m[3] >= .6)) return lum(m);
        var g = (cs.backgroundImage.indexOf('gradient') >= 0 && cs.backgroundSize.indexOf('100%') < 0 && !/px/.test(cs.backgroundSize) || cs.backgroundSize === 'auto') ? cs.backgroundImage.match(/rgba?\([^)]*\)/g) : null;
        if (g) { var op = g.map(function (x) { return x.match(/[\d.]+/g); }).filter(function (x) { return x[3] === undefined || +x[3] > .8; }); if (op.length) return op.reduce(function (a, x) { return a + lum(x); }, 0) / op.length; }
        return null;
      };
      root.querySelectorAll('section button, section a.btn, section a.hpx-btn, section a.secondary, section a.hpx-chip, section a.fv-btn').forEach(function (b) {
        if (!b.offsetWidth || !txt(b)) return;
        var bg = null, e = b; while (e && e !== document.body) { bg = fillOf(e); if (bg !== null) break; e = e.parentElement; }
        if (bg === null) bg = 250;
        b.classList.remove('hpx-txt-dark', 'hpx-txt-light');
        var c = getComputedStyle(b), t = (c.webkitTextFillColor && c.webkitTextFillColor !== 'rgba(0, 0, 0, 0)' ? c.webkitTextFillColor : c.color).match(/[\d.]+/g); if (!t) return;
        var tl = lum(t);
        if (Math.abs(bg - tl) < 90) b.classList.add(bg > 150 ? 'hpx-txt-dark' : 'hpx-txt-light');
      });
    };
    setTimeout(btnTone, 300); setTimeout(btnTone, 1800); setTimeout(btnTone, 4200);
    // chips draw their own arrow: drop an arrow already typed in the text, external links get the ↗ one
    root.querySelectorAll('a.hpx-chip').forEach(function (a) {
      var tn = a.lastChild; if (tn && tn.nodeType === 3 && /[↗→›»]\s*$/.test(tn.nodeValue)) tn.nodeValue = tn.nodeValue.replace(/\s*[↗→›»]+\s*$/, '');
      if (/^https?:/.test(a.getAttribute('href') || '') && a.hostname !== location.hostname && !a.target) { a.target = '_blank'; a.rel = 'noopener'; }
    });
    // three or more one-link lines in a row (official sites, related services): a grid of link cards
    root.querySelectorAll('section').forEach(function (sec) {
      var run = [], runs = [];
      [].forEach.call(sec.children, function (c) {
        var a = c.tagName === 'P' && c.children.length === 1 && c.firstElementChild.tagName === 'A' && txt(c) === txt(c.firstElementChild) ? c.firstElementChild : null;
        if (a) run.push(c); else { if (run.length >= 3) runs.push(run); run = []; }
      });
      if (run.length >= 3) runs.push(run);
      runs.forEach(function (r) {
        var g = document.createElement('div'); g.className = 'hpx-lgrid'; r[0].parentNode.insertBefore(g, r[0]);
        var used = {};
        r.forEach(function (p) {
          var a = p.firstElementChild; a.classList.remove('hpx-chip'); a.classList.add('hpx-lcard');
          var ext = /^https?:/.test(a.getAttribute('href') || '') && a.hostname !== location.hostname;
          var t = txt(a); a.textContent = '';
          a.appendChild(svgTile(iconPick(t, t, used), 'hpx-lcard-ic'));
          var w = document.createElement('span'); w.className = 'hpx-lcard-t'; w.innerHTML = '<b></b><small></small>'; w.firstChild.textContent = t; w.lastChild.textContent = ext ? 'Official website' : 'Brightlink service'; a.appendChild(w);
          var ar = document.createElement('span'); ar.className = 'hpx-lcard-ar'; ar.setAttribute('aria-hidden', 'true'); ar.textContent = ext ? '↗' : '→'; a.appendChild(ar);
          if (ext) { a.target = '_blank'; a.rel = 'noopener'; }
          g.appendChild(a); p.remove();
        });
      });
    });
    // very long grids and lists: the first 12, then "Show all"
    root.querySelectorAll('.grid,.cards,.hpx-cards,ul,.countries,.chips,div').forEach(function (g) {
      if (g.closest('nav,form,.hpx-tl,.hp-tree,header,footer,.dk,select') || g.matches('.hpx-flags,.hpx-flagcards') || g.__hxLong) return;
      var kids = [].filter.call(g.children, function (c) { return !c.matches('script,style,[hidden]'); });
      if (kids.length <= 16 || kids.some(function (c) { return c.tagName === 'DETAILS' || c.matches('.bl-more,.hpx-more') || c.querySelector('input,select,textarea,details'); })) return;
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
      // only timelines on screen are worked on; all measuring first, then the writes, and only what changed
      var vis = new Set(tls);
      var tick = function () {
        var vh = innerHeight, wide = innerWidth >= 900, plan = [];
        vis.forEach(function (ol) {
          var r = ol.getBoundingClientRect(), row = wide && ol.classList.contains('hpx-tl-row'), kids = ol.children, n = kids.length;
          var pr = Math.max(0, Math.min(1, (vh * 0.62 - r.top) / Math.max(1, r.height))), on = [];
          for (var k = 0; k < n; k++) on.push(row ? pr > 0 && (k / n) <= pr + 0.02 : kids[k].getBoundingClientRect().top < vh * 0.62);
          if (row) { pr = on.filter(Boolean).length / n; }
          plan.push([ol, on, pr.toFixed(2)]);
        });
        plan.forEach(function (p) {
          var ol = p[0], kids = ol.children;
          p[1].forEach(function (v, k) { if (kids[k].classList.contains('hpx-act') !== v) kids[k].classList.toggle('hpx-act', v); });
          if (ol.__hxp !== p[2]) { ol.__hxp = p[2]; ol.style.setProperty('--hxp', p[2]); }
        });
      };
      if ('IntersectionObserver' in window) {
        vis = new Set();
        var tio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); }); tick(); }, { rootMargin: '200px 0px' });
        tls.forEach(function (ol) { tio.observe(ol); });
      }
      var raf = 0; addEventListener('scroll', function () { if (!raf && vis.size) raf = requestAnimationFrame(function () { raf = 0; tick(); }); }, { passive: true });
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
    var netW = [];
    root.querySelectorAll('.hpx-band div, .hpx-band aside, .hpx-band article').forEach(function (e) {
      if (e.closest('.hpx-dark,.hpx-dkown,form,.hpx-card') || e.offsetWidth < 240 || e.offsetHeight < 90) return;
      var m = (getComputedStyle(e).backgroundColor || '').match(/[\d.]+/g), gi = getComputedStyle(e).backgroundImage;
      var dark = m && (m[3] === undefined || +m[3] > .6) && (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 70;
      if (!dark && /gradient/.test(gi)) { var c = gi.match(/rgba?\([^)]*\)/g) || []; dark = c.length && c.every(function (x) { var n = x.match(/[\d.]+/g); return (0.299 * n[0] + 0.587 * n[1] + 0.114 * n[2]) < 80; }); }
      if (dark) netW.push(e);
    });
    netW.forEach(function (e) { e.classList.add('hpx-net'); });
    // a loose label followed by its field (outside forms too): one block
    root.querySelectorAll('section label:not([for])').forEach(function (l) {
      var f = l.nextElementSibling;
      if (l.closest('form,.hpx-fld,.hpx-field') || l.querySelector('input,select,textarea') || !f || !f.matches('input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea')) return;
      var w = document.createElement('div'); w.className = 'hpx-fld'; l.parentNode.insertBefore(w, l); w.appendChild(l); w.appendChild(f);
    });
    // runs of two or more fields one under another (outside forms): one row of fields that fills the width
    root.querySelectorAll('section div, section aside, section article, section').forEach(function (box) {
      if (box.closest('form,.hpx-frow,.hpx-form2,.hpx-checks,.hpx-inline')) return;
      var isF = function (k) { return k && (k.matches('.hpx-fld,.hpx-field') || (k.tagName === 'LABEL' && k.querySelector('input:not([type=checkbox]):not([type=radio]),select'))) && !k.querySelector('textarea'); };
      var kids = [].slice.call(box.children), i = 0;
      while (i < kids.length) {
        if (!isF(kids[i])) { i++; continue; }
        var run = [kids[i]]; while (isF(kids[i + run.length])) run.push(kids[i + run.length]);
        if (run.length >= 2 && run.length <= 6) { var wr = document.createElement('div'); wr.className = 'hpx-frow'; wr.style.setProperty('--n', Math.min(run.length, 3)); box.insertBefore(wr, run[0]); run.forEach(function (r) { wr.appendChild(r); }); }
        i += run.length;
      }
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
    if ('IntersectionObserver' in window) { var nio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { nio.unobserve(e.target); requestAnimationFrame(function () { net(e.target); }); } }); }, { rootMargin: '200px' }); root.querySelectorAll('section.hpx-dark, section.hpx-dkown, .hpx-net, .hpx-grad-big').forEach(function (b) { nio.observe(b); }); }
    // link cards: loose text under the title becomes a small line, no double arrow, not a chip
    root.querySelectorAll('a.hpx-card').forEach(function (a) {
      a.classList.remove('hpx-chip');
      [].slice.call(a.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && /\S/.test(n.textContent)) { var sp = document.createElement('span'); sp.className = 'hpx-lk-sub'; sp.textContent = n.textContent.replace(/\s*[→›»]\s*$/, '').trim(); a.replaceChild(sp, n); }
      });
      a.querySelectorAll(':scope>span,:scope>small,:scope>p').forEach(function (x) { if (/[→›»]\s*$/.test(x.textContent)) x.textContent = x.textContent.replace(/\s*[→›»]\s*$/, ''); });
    });
    // buttons that sit one under another anywhere in a section: one row
    root.querySelectorAll('section div, section aside, section').forEach(function (c) {
      if (c.closest('form,.hpx-btnrow,.hpx-stepper,.hpx-tlist,.hpx-choicegrid,.hpx-flags,.hpx-send,nav') || c.matches('.hpx-card,.fv-card')) return;
      var isB = function (el) { return el && el.matches('button:not([role=tab]):not(.hpx-tarr):not(.hpx-flag),a.hpx-btn,a.btn,a.secondary') && txt(el).length < 40; };
      var kids = [].slice.call(c.children), i = 0;
      while (i < kids.length) { if (!isB(kids[i])) { i++; continue; } var run = [kids[i]]; while (isB(kids[i + run.length])) run.push(kids[i + run.length]);
        if (run.length >= 2) { var row = document.createElement('div'); row.className = 'hpx-btnrow hpx-btnrow-sec'; c.insertBefore(row, run[0]); run.forEach(function (b) { row.appendChild(b); }); }
        i += run.length; }
    });
    // card buttons sitting one under another: one row at the bottom of the card
    root.querySelectorAll('.hpx-card, .fv-card').forEach(function (c) {
      if (c.matches('a') || c.querySelector('.hpx-btnrow')) return;
      var isB = function (el) { return el && (el.matches('a.hpx-btn,button.hpx-btn,a.btn,a.button,a[class*=btn],a.hpx-chip,a.secondary') || (el.tagName === 'A' && el.parentNode === c && txt(el).length < 30 && /details|more|request|apply|book|start|view|ask|whatsapp/i.test(txt(el)))); };
      var kids = [].filter.call(c.children, isB);
      if (kids.length < 2) return;
      var first = kids[0], run = [first], n = first.nextElementSibling;
      while (n && isB(n)) { run.push(n); n = n.nextElementSibling; }
      if (run.length < 2) return;
      var row = document.createElement('div'); row.className = 'hpx-btnrow'; c.insertBefore(row, first);
      run.forEach(function (b) { row.appendChild(b); });
    });
    // tab bars: slim pill bar with small arrows to step left and right
    root.querySelectorAll('.fv-tabbar, [role=tablist]').forEach(function (tl) {
      if (tl.closest('.fv-dirbar,.hpx-stepper,.hpx-tabs,.w-calc,header,nav') ) return;
      var bs = [].filter.call(tl.children, function (b) { return b.tagName === 'BUTTON' || b.getAttribute('role') === 'tab'; });
      if (bs.length < 2 || bs.length !== tl.children.length) return;
      var wrap = document.createElement('div'); wrap.className = 'hpx-tabs';
      tl.parentNode.insertBefore(wrap, tl);
      var mk = function (t, l) { var b = document.createElement('button'); b.type = 'button'; b.className = 'hpx-tarr'; b.textContent = t; b.setAttribute('aria-label', l); return b; };
      var pv = mk('‹', 'Previous'), nx = mk('›', 'Next');
      wrap.appendChild(pv); wrap.appendChild(tl); wrap.appendChild(nx); tl.classList.add('hpx-tlist');
      var cur = function () { for (var i = 0; i < bs.length; i++) if (bs[i].matches('[aria-selected=true],.active,.on,.is-active,[aria-pressed=true]')) return i; return 0; };
      var sync = function () { var i = cur(); pv.disabled = i === 0; nx.disabled = i === bs.length - 1; var b = bs[i]; tl.scrollTo({ left: b.offsetLeft - tl.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); };
      pv.addEventListener('click', function () { var i = cur(); if (i > 0) { bs[i - 1].click(); setTimeout(sync, 60); } });
      nx.addEventListener('click', function () { var i = cur(); if (i < bs.length - 1) { bs[i + 1].click(); setTimeout(sync, 60); } });
      bs.forEach(function (b) { b.addEventListener('click', function () { setTimeout(sync, 60); }); });
      setTimeout(sync, 100);
    });
    // "1 / 5" counters: a circular progress ring that follows the steps
    root.querySelectorAll('section *').forEach(function (e) {
      if (e.children.length || e.closest('.hpx-ring,button,a,label,.hpx-send,table')) return;
      if (!/^\s*\d{1,2}\s*\/\s*\d{1,2}\s*$/.test(e.textContent)) return;
      var r = document.createElement('span'); r.className = 'hpx-ring'; r.setAttribute('aria-hidden', 'true');
      r.innerHTML = '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="hpx-ring-bg"/><circle cx="22" cy="22" r="19" class="hpx-ring-fg"/></svg><b></b>';
      e.parentNode.insertBefore(r, e); e.classList.add('hpx-ring-src');
      var upd = function () { var m = e.textContent.match(/(\d+)\s*\/\s*(\d+)/); if (!m) return; var a = +m[1], b = +m[2] || 1; r.querySelector('b').textContent = a + '/' + b; r.querySelector('.hpx-ring-fg').style.strokeDashoffset = (119.4 * (1 - a / b)).toFixed(1); r.classList.toggle('hpx-ring-full', a >= b); };
      upd(); new MutationObserver(upd).observe(e, { childList: true, characterData: true, subtree: true });
    });
    // two dark sections in a row: the second one gets the deep-red dark, so each section reads on its own
    var bands = [].slice.call(root.querySelectorAll(':scope>section.hpx-band, :scope section.hpx-band'));
    bands.forEach(function (b, i) { var p = bands[i - 1]; if (p && p.matches('.hpx-dark,.hpx-dkown') && b.matches('.hpx-dark,.hpx-dkown') && !p.classList.contains('hpx-dark2')) b.classList.add('hpx-dark2'); });
    // forms: find the box that directly holds the fields; it becomes two columns, boxes between it and the form become plain blocks
    root.querySelectorAll('form').forEach(function (f) {
      if (f.closest('.w-calc') || f.__f2) return; f.__f2 = 1;
      var isF = function (k) { return k.matches('label,.hpx-fld,.hpx-field') && k.querySelector('input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea'); };
      var hosts = [];
      [f].concat([].slice.call(f.querySelectorAll('div,fieldset'))).forEach(function (c) {
        if (c.matches('.hpx-fld,.hpx-field') || c.closest('.bl-policy,.hpx-policy')) return;
        var n = [].filter.call(c.children, isF).length;
        if (n >= 2) hosts.push(c);
      });
      var fw = [];
      hosts.forEach(function (h) {
        fw.push([h, 'hpx-form2']);
        for (var a = h.parentElement; a && a !== f.parentElement; a = a.parentElement) { if (a === f) { if (h !== f) fw.push([a, 'hpx-form-blk']); break; } var d = getComputedStyle(a).display; if (/grid|flex/.test(d)) fw.push([a, 'hpx-form-blk']); }
        [].forEach.call(h.children, function (k) { if (!isF(k) && !k.matches('input,select')) fw.push([k, 'hpx-wide']); });
      });
      fw.forEach(function (x) { x[0].classList.add(x[1]); });
    });
    // a single field with its "Add" button: one row
    root.querySelectorAll('section label, section .hpx-fld, section .hpx-field').forEach(function (l) {
      var f = l, nb = f.nextElementSibling;
      if (!nb || !nb.matches('button') || !f.querySelector('input:not([type=checkbox]):not([type=radio])') || f.closest('form.hpx-formcard,.hpx-inline')) return;
      if (!/add|search|find|check|go|calculate|apply/i.test(txt(nb))) return;
      var w = document.createElement('div'); w.className = 'hpx-inline'; f.parentNode.insertBefore(w, f); w.appendChild(f); w.appendChild(nb);
    });
    // rejection and refund boxes: what usually causes a rejection and what happens next
    root.querySelectorAll('.hpx-refund').forEach(function (rf) {
      if (rf.querySelector('.hpx-rej') || document.querySelector('.hpx-rej')) return; // once per page
      var d = document.createElement('div'); d.className = 'hpx-rej';
      d.innerHTML = '<div class="hpx-rej-h"><b>Common reasons an application is returned or rejected</b><span>Most can be corrected and resubmitted</span></div>' +
        '<ul class="hpx-rej-l">' + [['doc', 'Missing, unclear or unsigned documents'], ['id', 'Names or numbers that do not match the passport'], ['clock', 'Expired passport, visa or certificate'], ['shield', 'Not eligible for the selected route or category'], ['chat', 'A request from the authority not answered in time']].map(function (x) { return '<li>' + svgTile(x[0], 'hpx-rej-ic').outerHTML + '<span>' + x[1] + '</span></li>'; }).join('') + '</ul>' +
        '<ol class="hpx-rej-f"><li><b>Returned or rejected</b><span>We read the authority’s reason with you</span></li><li><b>Correct</b><span>Fix or replace the document</span></li><li><b>Resubmit or refund</b><span>Resubmit, or a refund under the Refund Policy</span></li></ol>';
      rf.insertBefore(d, rf.firstChild);
    });
    // grids with fewer boxes than columns: the boxes share the full width (no empty half)
    var gfix = [];
    root.querySelectorAll('section div, section ul, section form').forEach(function (g) {
      if (g.closest('.hpx-tl,.hpx-stepper,.hpx-tlist,table,nav,.hpx-flags,.hpx-choicegrid,.hpx-checks')) return;
      var cs = getComputedStyle(g); if (cs.display !== 'grid') return;
      var cols = cs.gridTemplateColumns.split(' ').filter(Boolean).length;
      var kids = [].filter.call(g.children, function (k) { return k.offsetParent !== null && getComputedStyle(k).position !== 'absolute'; });
      var auto = kids.filter(function (k) { var gc = getComputedStyle(k); return gc.gridColumnStart === 'auto' && gc.gridColumnEnd === 'auto' && !k.matches('.hpx-send,.hpx-btnrow,.hpx-meter'); });
      var spanning = kids.length - auto.length, full = kids.filter(function (k) { return !auto.includes(k); }).every(function (k) { return k.matches('.hpx-send,.hpx-btnrow,.hpx-meter') || getComputedStyle(k).gridColumnEnd === '-1'; });
      if (auto.length && cols > auto.length && full) gfix.push([g, auto.length]);
    });
    gfix.forEach(function (x) { x[0].style.setProperty('--gf', x[1]); x[0].classList.add('hpx-gfill'); });
    // two columns side by side: the shorter one stays in view (sticky) while the longer one scrolls
    var stick = function () {
      if (innerWidth < 900) return;
      root.querySelectorAll('section :is(.split,.two,.fv-w,.fv-route,.hpx-split,div)').forEach(function (g) {
        var k = [].filter.call(g.children, function (c) { return c.offsetHeight > 0 && getComputedStyle(c).position !== 'absolute'; });
        if (k.length !== 2 || !/grid|flex/.test(getComputedStyle(g).display)) return;
        var a = k[0].getBoundingClientRect(), b = k[1].getBoundingClientRect();
        if (Math.abs(a.top - b.top) > 30 || a.width < 220 || b.width < 220) return;
        var sh = a.height < b.height ? k[0] : k[1], lg = sh === k[0] ? k[1] : k[0];
        if (lg.offsetHeight - sh.offsetHeight < 80 || sh.offsetHeight > innerHeight - 120) { sh.classList.remove('hpx-stick'); return; }
        sh.classList.add('hpx-stick'); g.classList.add('hpx-stickrow');
      });
    };
    requestAnimationFrame(function () { setTimeout(stick, 300); }); setTimeout(stick, 1800); root.addEventListener('click', function () { setTimeout(stick, 300); });
    root.classList.add('hpx-ready');
    fixContrast(root); var idl = window.requestIdleCallback || function (f) { return setTimeout(f, 1500); }; setTimeout(function () { idl(function () { fixContrast(root); }); }, 1800);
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
    var okCk = function (c) { return !c.closest('.bl-policy,.hpx-policy,.hpx-refund,form,[hidden]') && c.getClientRects().length; };
    // only the checklist this button belongs to (the open tab / its own card), never the hidden tabs
    var box = a.parentElement, cks = [];
    while (box && box !== sec.parentElement) { cks = [].filter.call(box.querySelectorAll('input[type=checkbox]'), okCk); if (cks.length >= 2) break; box = box.parentElement; }
    if (cks.length < 2) return;
    var tab = sec.querySelector('[role=tab][aria-selected=true],.fv-tabbar .on,.fv-tabbar .active');
    var groups = [], cur = null;
    cks.forEach(function (c) {
      var card = c.closest('.fv-card,.hpx-card,fieldset') || sec, h = card === sec ? '' : txt(card.querySelector('h3,h4,legend'));
      if (!cur || cur.card !== card) { cur = { card: card, h: h, it: [] }; groups.push(cur); }
      var l = c.closest('label') || c.parentNode, bt = l.querySelector('b,strong'); cur.it.push((c.checked ? '✓ ' : '✗ ') + (bt ? txt(bt) : txt(l)));
    });
    var done = cks.filter(function (c) { return c.checked; }).length;
    var msg = ['Hello Brightlink, here is my document checklist from ' + txt(document.querySelector('h1')) + (tab ? ' - ' + txt(tab) : '') + ' (' + done + ' / ' + cks.length + ' ready):'];
    groups.forEach(function (g) { msg.push(''); if (g.h) msg.push('*' + g.h + '*'); msg.push.apply(msg, g.it); });
    msg.push('', '✓ = I have it   ✗ = still missing');
    ev.preventDefault(); ev.stopImmediatePropagation();
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(msg.join('\n')), '_blank', 'noopener');
  }, true);

  function go() { var t0 = performance.now(); document.querySelectorAll('.hp-root').forEach(function (r) { r.classList.add('hpx'); }); document.querySelectorAll('.hpx').forEach(run); window.__hxT = (window.__hxT || []).concat([[Math.round(t0), Math.round(performance.now() - t0)]]); }
  // start as soon as the page is parsed (not after every image has loaded), so the old look never shows
  if (document.readyState !== 'loading') setTimeout(go, 0); else document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 0); });
  // a slow page still gets its theme
  setTimeout(go, 2500);
})();
