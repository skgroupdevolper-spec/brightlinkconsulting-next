/* Brightlink service kit: every page becomes interactive, built only from the page's own content.
   1 hero "find your path" check · 2 process stepper · 3 FAQ reader · 4 sub-topics as tabs · 5 apply buttons on option boxes */
(function () {
  var d = document, b = d.body;
  if (!b || !b.classList.contains('blc-content') || !b.classList.contains('pv')) return;
  if (d.getElementById('rf-reg') || d.getElementById('nb-cards') || d.getElementById('tr-cards') || d.getElementById('ap-grid') || d.getElementById('pi-grid') || d.getElementById('st-grid') || d.getElementById('vg-c') || d.getElementById('dl-go') || d.getElementById('lw-topics') || d.querySelector('.hp-root,.hpx')) return; /* referral page has its own flow */
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var path = location.pathname.replace(/^\/[a-z]{2}(?=\/)/, '');
  var slug = path.replace(/\/+$/, '').split('/').pop() || 'general';
  var title = ((d.querySelector('.blc-hero h1') || {}).textContent || d.title).replace(/\s+/g, ' ').trim();
  var isPost = !!d.querySelector('.blc-post-s, .blc-with-side, .blc-post-meta');
  var WA = 'https://wa.me/971566556645?text=';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(e) { return (e && e.textContent || '').replace(/\s+/g, ' ').trim(); }
  var I = {
    job: 'M4 7h16v12H4zM9 7V5h6v2M4 12h16', biz: 'M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6', fam: 'M7 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3 20v-4a4 4 0 0 1 8 0v4M13 20v-4a4 4 0 0 1 8 0v4',
    star: 'm12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z', laptop: 'M4 6h16v10H4zM2 19h20', map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
    globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z', doc: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5',
    tax: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6', bank: 'M3 10 12 4l9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18', help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6M12 17h.01',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2', bolt: 'M13 2 4 14h7l-1 8 9-12h-7z', cal: 'M4 5h16v16H4zM4 10h16M9 3v4M15 3v4', check: 'M20 6 9 17l-5-5',
    arrow: 'M5 12h14M13 6l6 6-6 6', back: 'M19 12H5M11 18l-6-6 6-6', wa: 'M3 21l1.6-4.6A8.5 8.5 0 1 1 8 20z'
  };
  var WA_LOGO = '<path fill="currentColor" stroke="none" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.34z"/><path fill="currentColor" stroke="none" d="M12.04 2C6.5 2 2 6.48 2 12c0 1.76.46 3.47 1.34 4.98L2 22l5.16-1.35A10.02 10.02 0 0 0 12.04 22C17.57 22 22 17.52 22 12S17.57 2 12.04 2zm0 18.3c-1.5 0-2.97-.4-4.25-1.16l-.3-.18-3.06.8.82-2.98-.2-.31A8.26 8.26 0 0 1 3.76 12c0-4.57 3.72-8.28 8.28-8.28 4.57 0 8.26 3.71 8.26 8.28 0 4.57-3.7 8.3-8.26 8.3z"/>';
  function ic(k, s) { if (k === 'wa') return '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" aria-hidden="true">' + WA_LOGO + '</svg>'; return '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + I[k] + '"/></svg>'; }

  /* ---------- 1. hero: find your path ---------- */
  var KINDS = [
    { re: /golden|residen|visa|famil|depend|spouse|newborn|employ|freelan|nomad|student|investor-visa|retire|entry-permit|emirates-id|medical/, label: 'Check my visa route', q: 'What best describes you?', opts: [
      ['job', 'I have a UAE job offer', 'Employment residence visa'], ['biz', 'I own or am starting a company', 'Investor / partner visa'], ['fam', 'I want to sponsor my family', 'Family residence visa'],
      ['star', 'I own property or want the Golden Visa', 'Golden Visa (5 or 10 years)'], ['laptop', 'I work for myself or remotely', 'Freelance or remote work visa']] },
    { re: /business|company|licen|mainland|free-?zone|offshore|setup|formation|trade|branch|llc|ecommerce|e-trader/, label: 'Plan my company', q: 'Where do you want to set up?', opts: [
      ['map', 'Mainland — trade anywhere in the UAE', 'Mainland company'], ['bolt', 'Free zone — 100% ownership, fast setup', 'Free zone company'], ['globe', 'Offshore — hold assets or trade abroad', 'Offshore company'], ['help', 'Not sure yet — help me choose', 'Free consultation']] },
    { re: /bank/, label: 'Open my account', q: 'Which account do you need?', opts: [
      ['biz', 'A new company account', 'Corporate account — new company'], ['bank', 'My company is already running', 'Corporate account — existing company'], ['job', 'A personal account', 'Personal account']] },
    { re: /attest|legal|translat|notar|mofa|embassy|power-of|will|certificate|apostille|mea/, label: 'Check my documents', q: 'Which documents do you have?', opts: [
      ['doc', 'Personal — birth, marriage, police', 'Personal document attestation'], ['star', 'Educational — degree, diploma, transcript', 'Educational attestation'], ['biz', 'Commercial — company and trade papers', 'Commercial attestation'], ['globe', 'Translation or power of attorney', 'Legal translation & POA']] },
    { re: /tax|vat|accounting|bookkeep|audit|bookkeep|ubo|compliance|excise|esr/, label: 'Check my tax needs', q: 'What do you need help with?', opts: [
      ['tax', 'VAT registration or returns', 'VAT services'], ['doc', 'Corporate tax registration or filing', 'Corporate tax'], ['clock', 'A deadline, penalty or FTA letter', 'Penalty & FTA review'], ['bank', 'Bookkeeping and accounts', 'Accounting support']] },
  ];
  var kind = null;
  for (var k = 0; k < KINDS.length; k++) if (KINDS[k].re.test(path)) { kind = KINDS[k]; break; }
  if (!kind) kind = { label: 'Find my next step', q: 'What do you need today?', opts: [['star', 'Golden Visa or residency', 'Residency & visas'], ['biz', 'Start a company', 'Business setup'], ['tax', 'Tax, VAT or accounts', 'Tax & accounting'], ['doc', 'Documents & attestation', 'Documents & legal']] };
  var WHEN = [['bolt', 'This week'], ['cal', 'This month'], ['clock', 'Just planning']];
  var nSteps = d.querySelectorAll('.blc-step').length, nDocs = d.querySelectorAll('.blc-doccheck input[type=checkbox]').length, nFaq = d.querySelectorAll('.blc-acc').length;
  var hero = d.querySelector('.blc-hero');
  if (hero && !isPost && !hero.querySelector('.kt-find') && !/^\/(our-team|about-us|contact-us|careers|faqs?|glossary|sitemap|privacy|terms)/.test(path)) {
    var box = d.createElement('div'); box.className = 'kt-find'; box.setAttribute('aria-live', 'polite');
    var pick = {};
    function head(stepTxt) { return '<div class="kt-find-top"><span class="kt-find-ic">' + ic('check', 16) + '</span><b>' + esc(kind.label) + '</b><small>' + stepTxt + '</small></div>'; }
    function s1() {
      box.innerHTML = head('Free · 30 seconds') + '<div class="kt-find-b"><p class="kt-q"><span>Step 1 of 2</span>' + esc(kind.q) + '</p><div class="kt-opts">' +
        kind.opts.map(function (o, i) { return '<button type="button" class="kt-opt" data-i="' + i + '"><i>' + ic(o[0]) + '</i><span><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></span><em>' + ic('arrow', 16) + '</em></button>'; }).join('') + '</div></div>';
    }
    function s2() {
      var o = kind.opts[pick.i];
      box.innerHTML = head('Step 2 of 2') + '<div class="kt-find-b"><div class="kt-sel"><i>' + ic(o[0]) + '</i><span><small>Selected</small><b>' + esc(o[1]) + '</b></span><button type="button" class="kt-back">' + ic('back', 14) + ' Change</button></div><p class="kt-q"><span>Step 2 of 2</span>When do you need it?</p><div class="kt-when">' +
        WHEN.map(function (w, i) { return '<button type="button" class="kt-w" data-w="' + i + '">' + ic(w[0], 18) + '<b>' + w[1] + '</b></button>'; }).join('') + '</div></div>';
    }
    function s3() {
      var o = kind.opts[pick.i], w = WHEN[pick.w][1];
      var msg = 'Hi Brightlink, I need help with ' + o[2] + ' (' + o[1].toLowerCase() + '). Timing: ' + w.toLowerCase() + '. Page: ' + title;
      var rows = [['Your route', o[2]], ['Timing', w]];
      if (nDocs) rows.push(['Documents', 'Checklist on this page — tick what you have']);
      rows.push(['Next step', w === 'This week' ? 'Priority call with an advisor today' : 'Free call to confirm your route and quote']);
      box.innerHTML = head('Your result') + '<div class="kt-find-b"><div class="kt-sel"><i>' + ic(o[0]) + '</i><span><small>Selected</small><b>' + esc(o[1]) + '</b></span><button type="button" class="kt-back">' + ic('back', 14) + ' Change</button></div>' +
        '<div class="kt-res"><i>' + ic('check', 18) + '</i><span><small>Good news</small><b>We handle this — start to finish</b></span></div><dl class="kt-rows">' +
        rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
        '<div class="kt-cta"><a class="kt-go" href="/portal/apply?service=' + encodeURIComponent(slug) + '">Apply now ' + ic('arrow', 16) + '</a><a class="kt-wa" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(msg) + '">' + ic('wa', 16) + ' WhatsApp</a></div></div>';
    }
    box.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.classList.contains('kt-opt')) { pick.i = +t.getAttribute('data-i'); s2(); }
      else if (t.classList.contains('kt-w')) { pick.w = +t.getAttribute('data-w'); s3(); }
      else if (t.classList.contains('kt-back')) { pick = {}; s1(); }
      box.classList.remove('kt-pop'); void box.offsetWidth; box.classList.add('kt-pop');
    });
    s1();
    var photo = hero.querySelector('.hx-photo');
    var full = /\bpv-(1|6|9)\b/.test(b.className), centred = /\bpv-(2|5)\b/.test(b.className);
    var band = d.createElement('section'); band.className = 'kt-band';
    band.innerHTML = '<div class="kt-band-in"><div class="kt-band-t"><p class="kt-band-k">Free · no sign-up</p><h2>Not sure where to start?</h2><p>Answer two quick questions and see your route, what happens next and how to apply — in under a minute.</p><ul><li>' + ic('check', 16) + 'Real advisors, not a bot</li><li>' + ic('check', 16) + 'Reply on WhatsApp within one working day</li><li>' + ic('check', 16) + 'One clear price before you start</li></ul></div></div>';
    band.querySelector('.kt-band-in').appendChild(box);
    var after = hero.closest('section') || hero; after.parentNode.insertBefore(band, after.nextSibling);
  }

  /* ---------- 1b. route tree: "Required Documents" + "Procedure" of a route grow as one tree
     (trunk in the middle, documents on the left branches, steps on the right branches) ---------- */
  (function () {
    if (!/\/golden-visa\/dubai-golden-visa\/$/.test(path)) return;
    function nextGrid(h) { var n = h && h.nextElementSibling; return n && n.classList.contains('blc-steps-grid') ? n : null; }
    function items(g) { return [].filter.call(g.children, function (c) { return c.nodeType === 1 && txt(c); }).map(function (c) { var h = c.querySelector('h3,h4,h5,strong'), p = c.querySelector('p'); var t = txt(h) || txt(c); return { t: t, p: p && txt(p) !== t ? txt(p) : '' }; }); }
    var LEAF = '<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 12C10 1 26-1 38 12 26 25 10 23 2 12Z"/><path d="M4 12h30" class="gt-vein"/></svg>';
    var gtN = 0;
    [].forEach.call(d.querySelectorAll('h3.blc-subhead'), function (ph) {
      if (!/^(procedure|process|application process|steps)$/i.test(txt(ph))) return;
      var pg = nextGrid(ph); if (!pg) return;
      var steps = items(pg); if (steps.length < 3) return;
      // the documents list of the same route, if it sits right before
      var dh = null, dEls = [], docs = [], prev = ph.previousElementSibling, walk = [];
      while (prev) {
        if (prev.tagName === 'H3' && /document/i.test(txt(prev))) { dh = prev; break; }
        if (/^(H2|H3|FIGURE|UL)$/.test(prev.tagName) || prev.classList.contains('rt-bar')) break;
        walk.unshift(prev); prev = prev.previousElementSibling;
      }
      if (dh) {
        dEls = walk;
        walk.forEach(function (e) {
          if (/^H[4-6]$/.test(e.tagName)) docs.push({ g: txt(e) });
          else if (e.matches('.blc-steps-grid,.blc-cards,.blc-cards-s,[class*="grid"]')) docs = docs.concat(items(e));
        });
        if (!docs.filter(function (x) { return !x.g; }).length) { dh = null; dEls = []; docs = []; }
      }
      // route name: the nearest route title above
      var route = '', k = (dh || ph).previousElementSibling;
      while (k && !route) { if (k.tagName === 'H3' && !/document|procedure/i.test(txt(k))) route = txt(k); if (k.tagName === 'H2') break; k = k.previousElementSibling; }
      gtN++;
      var tree = d.createElement('div'); tree.className = 'gtree' + (docs.length ? '' : ' gt-one') + ' gt-s' + (gtN % 3);
      var col = function (list, cls, num) {
        var n = 0;
        return list.map(function (x) {
          if (x.g) return '<p class="gt-g">' + esc(x.g) + '</p>';
          var i = n++;
          return '<div class="gt-it ' + cls + '" style="--i:' + i + '"><span class="gt-br" aria-hidden="true"></span><span class="gt-lf" aria-hidden="true">' + LEAF + '</span>' +
            '<div class="gt-box">' + (num ? '<em class="gt-n">' + (i + 1) + '</em>' : '<em class="gt-ic">' + ic('doc', 18) + '</em>') + '<div><b>' + esc(x.t) + '</b>' + (x.p ? '<p>' + esc(x.p) + '</p>' : '') + '</div></div></div>';
        }).join('');
      };
      tree.innerHTML = '<div class="gt-crown" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' +
        '<div class="gt-top"><small>' + (route ? esc(route) + ' route' : 'Your route') + '</small><b>From papers to your Golden Visa</b></div>' +
        '<div class="gt-body"><span class="gt-trunk" aria-hidden="true"><i></i></span>' +
        (docs.length ? '<div class="gt-col gt-docs"><p class="gt-h"><span>' + ic('doc', 16) + '</span>What you bring · ' + docs.filter(function (x) { return !x.g; }).length + '</p>' + col(docs, 'gt-l', false) + '</div>' : '') +
        '<div class="gt-col gt-steps"><p class="gt-h"><span>' + ic('check', 16) + '</span>What happens · ' + steps.length + ' steps</p>' + col(steps, 'gt-r', true) + '</div></div>' +
        '<div class="gt-ground" aria-hidden="true"><span class="gt-roots"><svg viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M100 0C100 20 70 30 30 52M100 0c0 22 30 32 70 52M100 0c0 26-8 40-22 58M100 0c0 26 8 40 22 58"/></svg></span></div>' +
        '<div class="gt-end"><span>' + ic('star', 18) + '</span>10-year Golden Visa &amp; Emirates ID in hand</div>';
      var anchor = dh || ph;
      anchor.parentNode.insertBefore(tree, anchor);
      [dh, ph, pg].concat(dEls).forEach(function (e) { if (e) e.remove(); });
      var its = tree.querySelectorAll('.gt-it');
      if ('IntersectionObserver' in window) {
        var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('gt-on'); o.unobserve(e.target); } }); }, { threshold: .2 });
        [].forEach.call(its, function (x) { o.observe(x); });
      } else [].forEach.call(its, function (x) { x.classList.add('gt-on'); });
      var q = 0; function up() { q = 0; var r = tree.getBoundingClientRect(); if (!r.height) return; tree.style.setProperty('--grow', Math.max(0, Math.min(1, (innerHeight * .85 - r.top) / r.height)).toFixed(3)); }
      addEventListener('scroll', function () { if (!q) q = requestAnimationFrame(up); }, { passive: true }); addEventListener('resize', up); up();
    });
  })();

  /* real timelines: the steps sit along a road (a car drives as you scroll) or a metro line (a train moves station to station) */
  function mkReal(g, data, kind) {
    var n = data.length;
    var CAR = '<svg viewBox="0 0 64 32" aria-hidden="true"><path class="cb" d="M6 22v-6l6-2 8-8h20l10 8 8 2v6z"/><path class="cw" d="M22 8h8v7H16zM34 8h6l7 7H34z"/><g class="whl" style="transform-origin:18px 23px"><circle class="tr" cx="18" cy="23" r="6"/><path class="sk" d="M18 18v10M13 23h10"/><circle class="hb" cx="18" cy="23" r="1.8"/></g><g class="whl" style="transform-origin:48px 23px"><circle class="tr" cx="48" cy="23" r="6"/><path class="sk" d="M48 18v10M43 23h10"/><circle class="hb" cx="48" cy="23" r="1.8"/></g><rect class="hl" x="56" y="16" width="5" height="3" rx="1.5"/></svg>';
    var TRAIN = '<svg viewBox="0 0 72 28" aria-hidden="true"><rect class="cb" x="2" y="3" width="66" height="20" rx="10"/><rect class="cw" x="10" y="7" width="10" height="8" rx="2"/><rect class="cw" x="24" y="7" width="10" height="8" rx="2"/><rect class="cw" x="38" y="7" width="10" height="8" rx="2"/><path class="cw" d="M52 7h7a6 6 0 0 1 5 5v3H52z"/><rect class="hl" x="8" y="18" width="56" height="2" rx="1"/></svg>';
    var w = d.createElement('div'); w.className = 'rtl rtl-' + kind; w.style.setProperty('--n', n);
    var h = '<div class="rtl-g">';
    h += '<div class="rtl-track" aria-hidden="true" style="grid-column:1 / span ' + n + '"><span class="rtl-lane"></span><span class="rtl-done"></span><span class="rtl-veh">' + (kind === 'road' ? CAR : TRAIN) + '</span>' + (kind === 'road' ? '<span class="rtl-flag">' + ic('check', 14) + '</span>' : '') + '</div>';
    data.forEach(function (st, i) {
      var up = kind === 'road' && i % 2 === 0;
      h += '<span class="rtl-pin" style="--i:' + i + ';grid-column:' + (i + 1) + '"><i>' + (i + 1) + '</i></span>' +
        '<div class="rtl-card' + (up ? ' rtl-up' : '') + '" style="--i:' + i + ';grid-column:' + (i + 1) + '"><b>' + esc(st.t) + '</b><div class="rtl-t">' + st.h + '</div></div>';
    });
    h += '</div>';
    w.innerHTML = h;
    g.parentNode.insertBefore(w, g); g.classList.add('kt-hidden'); g.style.setProperty('display', 'none', 'important');
    var pins = w.querySelectorAll('.rtl-pin'), cards = w.querySelectorAll('.rtl-card'), q = 0;
    // the vehicle glides to where the reader is: it eases in and out, wheels turn with the distance, and it leans a little with speed
    var cur = 0, tgt = 0, run = false, rot = 0, veh = w.querySelector('.rtl-veh'), whl = w.querySelectorAll('.whl'), RMv = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function drive() {
      var d = tgt - cur, step = RMv ? d : d * 0.085;
      if (Math.abs(d) < 0.0004) { cur = tgt; run = false; } else cur += step;
      w.style.setProperty('--p', cur.toFixed(4));
      var len = (w.classList.contains('rtl-v') || innerWidth <= 860 ? w.offsetHeight : w.offsetWidth) || 800;
      rot += step * len / 19 * 57.3;
      [].forEach.call(whl, function (g) { g.style.transform = 'rotate(' + rot.toFixed(1) + 'deg)'; });
      var lean = Math.max(-6, Math.min(6, step * 900));
      veh.style.setProperty('--lean', (-lean).toFixed(2) + 'deg');
      veh.classList.toggle('moving', run);
      if (run) requestAnimationFrame(drive); else veh.style.setProperty('--lean', '0deg');
    }
    function up() {
      q = 0; var r = w.getBoundingClientRect(); if (!r.height) return;
      w.classList.toggle('rtl-v', innerWidth > 860 && r.width / n < 200);
      var vert = innerWidth <= 860 || w.classList.contains('rtl-v'), vh = innerHeight;
      /* vertical layout: each pin rides inside its own card, so a tall card can never run under the next one */
      if (w.__vert !== vert) { w.__vert = vert; w.classList.toggle('rtl-stack', vert);
        [].forEach.call(pins, function (x, i) { var c = cards[i]; if (vert) c.insertBefore(x, c.firstChild); else c.parentNode.insertBefore(x, c); }); }
      var p = vert ? (vh * .7 - r.top) / Math.max(1, r.height) : (vh * .85 - r.top) / (vh * .55);
      p = Math.max(0, Math.min(1, p)); tgt = p; if (!run) { run = true; requestAnimationFrame(drive); }
      var at = p * (n - 1) + .35;
      [].forEach.call(pins, function (x, i) { x.classList.toggle('on', i <= at); });
      [].forEach.call(cards, function (x, i) { x.classList.toggle('on', i <= at + .4); x.classList.toggle('now', i === Math.min(n - 1, Math.floor(at))); });
      w.classList.toggle('rtl-end', p > .98);
    }
    addEventListener('scroll', function () { if (!q) q = requestAnimationFrame(up); }, { passive: true }); addEventListener('resize', up); up();
  }

  window.blcReal = mkReal;
  /* ---------- 2. process: an interactive stepper ---------- */
  [].forEach.call(d.querySelectorAll('.blc-steps-grid'), function (g) {
    var steps = [].filter.call(g.children, function (c) { return c.classList.contains('blc-step'); });
    if (steps.length < 3 || steps.length > 10) return;
    var prev = g.previousElementSibling, lab = '';
    for (var k = 0; prev && k < 4; k++, prev = prev.previousElementSibling) { if (/^(H2|H3|H4|H5|H6)$/.test(prev.tagName) || prev.querySelector && prev.querySelector('h2,h3')) { lab = txt(prev); break; } }
    if (/document|require|need|checklist|paper/i.test(lab)) return;
    var data = steps.map(function (s) { var h = s.querySelector('h3,h4'); var body = s.cloneNode(true); [].forEach.call(body.querySelectorAll('.blc-card-n,h3,h4,.blc-card-ic,.m3-glare'), function (x) { x.remove(); }); [].forEach.call(body.querySelectorAll('*'), function (x) { x.classList.remove('blc-anim', 'blc-in', 'm3', 'm3-in'); }); return { t: txt(h), h: body.innerHTML }; });
    // some pages: a real timeline instead of the stepper (a road with a car, or a metro line with a train)
    var ph = 0; for (var q1 = 0; q1 < path.length; q1++) ph = (ph * 31 + path.charCodeAt(q1)) >>> 0;
    var RT = ['road', 'metro'][(ph >> 2) % 2];
    if (data.length <= 10) { mkReal(g, data, RT); return; }
    var w = d.createElement('div'); w.className = 'kt-steps' + (data.length > 5 ? ' kt-steps-v' : '');
    w.innerHTML = '<div class="kt-tabs" role="tablist">' + data.map(function (s, i) { return '<button type="button" role="tab" class="kt-tab" data-i="' + i + '"><i>' + (i + 1) + '</i><span><small>Step ' + (i + 1) + '</small>' + esc(s.t) + '</span></button>'; }).join('') +
      '<span class="kt-line"><b></b></span></div><div class="kt-panel" role="tabpanel"></div>';
    g.parentNode.insertBefore(w, g); g.classList.add('kt-hidden'); g.style.setProperty('display', 'none', 'important');
    var tabs = [].slice.call(w.querySelectorAll('.kt-tab')), pan = w.querySelector('.kt-panel'), line = w.querySelector('.kt-line b'), cur = -1;
    function show(i) {
      if (i === cur) return; cur = i;
      tabs.forEach(function (t, j) { t.classList.toggle('on', j === i); t.classList.toggle('done', j < i); t.setAttribute('aria-selected', j === i); });
      var p = data.length > 1 ? i / (data.length - 1) : 1; line.style.transform = w.classList.contains('kt-steps-v') && innerWidth > 860 ? 'scaleY(' + p + ')' : 'scaleX(' + p + ')';
      var last = i === data.length - 1;
      pan.innerHTML = '<div class="kt-pn"><span>' + String(i + 1).padStart(2, '0') + '</span></div><div class="kt-pb"><small>Step ' + (i + 1) + ' of ' + data.length + '</small><h3>' + esc(data[i].t) + '</h3><div class="kt-pt">' + data[i].h + '</div>' +
        '<div class="kt-pc">' + (i > 0 ? '<button type="button" class="kt-prev">' + ic('back', 16) + ' Back</button>' : '') +
        (last ? '<a class="kt-go" href="/portal/apply?service=' + encodeURIComponent(slug) + '">Start now ' + ic('arrow', 16) + '</a>' : '<button type="button" class="kt-next">Next: ' + esc(data[i + 1].t) + ' ' + ic('arrow', 16) + '</button>') + '</div></div>';
      pan.classList.remove('kt-pop'); void pan.offsetWidth; pan.classList.add('kt-pop');
    }
    // long processes on desktop: the steps stay in view and change by themselves while the reader scrolls
    var outer = null, total = 0, RMq = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (w.classList.contains('kt-steps-v')) {
      outer = d.createElement('div'); outer.className = 'kt-scroll'; w.parentNode.insertBefore(outer, w); outer.appendChild(w);
      var sz = function () {
        if (innerWidth > 860 && !RMq) { outer.classList.add('on'); outer.style.height = ''; total = (data.length - 1) * Math.max(130, innerHeight * 0.18); outer.style.height = (w.offsetHeight + total) + 'px'; }
        else { outer.classList.remove('on'); outer.style.height = ''; total = 0; }
      };
      var follow = function () {
        if (!total) return; var r = outer.getBoundingClientRect(), p = Math.min(1, Math.max(0, (110 - r.top) / total));
        show(Math.min(data.length - 1, Math.floor(p * data.length)));
      };
      var go = function (i) { if (!total) return show(i); scrollTo({ top: outer.getBoundingClientRect().top + scrollY - 110 + (i + 0.5) / data.length * total, behavior: 'smooth' }); };
      var tk = 0; addEventListener('scroll', function () { if (!tk) tk = requestAnimationFrame(function () { tk = 0; follow(); }); }, { passive: true });
      addEventListener('resize', function () { sz(); follow(); });
    }
    w.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      var to = t.classList.contains('kt-tab') ? +t.getAttribute('data-i') : t.classList.contains('kt-next') ? cur + 1 : t.classList.contains('kt-prev') ? cur - 1 : -1;
      if (to < 0) return; if (outer && total) go(to); else show(to);
    });
    show(0);
    if (outer) { sz(); follow(); }
  });

  /* ---------- 3a. FAQs written as heading + answer become the same question list, so every page uses one FAQ design ---------- */
  [].forEach.call(d.querySelectorAll('h2'), function (h2) {
    if (!/faq|frequently asked|common questions|questions\s*(&|and)\s*answers/i.test(txt(h2))) return;
    var nx = h2.nextElementSibling, groups = [], cur = null, stop = null;
    while (nx) {
      if (nx.tagName === 'H2' || nx.matches('.blc-accs,.kt-faq,.blc-btns')) { stop = nx; break; }
      if (/^H[3-5]$/.test(nx.tagName)) { cur = { q: nx, a: [] }; groups.push(cur); }
      else if (cur) cur.a.push(nx);
      nx = nx.nextElementSibling;
    }
    groups = groups.filter(function (g) { return g.a.length && txt(g.q).length > 5; });
    if (groups.length < 2) {
      // questions written as <p><strong>Question?</strong><br>Answer</p>
      groups = []; var n2 = h2.nextElementSibling;
      while (n2 && n2.tagName !== 'H2') {
        var st = n2.tagName === 'P' && n2.firstElementChild && n2.firstElementChild.matches('strong,b') ? n2.firstElementChild : null;
        if (st && /\?\s*$/.test(txt(st))) { var q = d.createElement('span'); q.textContent = txt(st); st.remove(); var br = n2.firstElementChild; if (br && br.tagName === 'BR') br.remove(); groups.push({ q: q, a: [n2] }); }
        else if (groups.length && n2.tagName !== 'H2') groups[groups.length - 1].a.push(n2);
        n2 = n2.nextElementSibling; if (n2 && n2.matches && n2.matches('.blc-btns,.blc-accs,.kt-faq')) break;
      }
      groups = groups.filter(function (g) { return txt(g.a[0]).length > 1; });
    }
    if (groups.length < 2 || h2.parentNode.querySelector(':scope > .blc-accs')) return;
    var acc = d.createElement('div'); acc.className = 'blc-accs';
    groups.forEach(function (g) {
      var det = d.createElement('details'); det.className = 'blc-acc';
      var sm = d.createElement('summary'); sm.textContent = txt(g.q); det.appendChild(sm);
      var bd = d.createElement('div'); bd.className = 'blc-acc-b'; g.a.forEach(function (e) { bd.appendChild(e); }); det.appendChild(bd);
      acc.appendChild(det); g.q.remove();
    });
    h2.parentNode.insertBefore(acc, stop && stop.parentNode === h2.parentNode ? stop : null);
  });

  /* ---------- 3. FAQ: questions on the left, the answer large on the right ---------- */
  [].forEach.call(d.querySelectorAll('.blc-accs'), function (a) {
    var items = [].filter.call(a.children, function (c) { return c.matches('details.blc-acc'); });
    if (items.length < 2) return;
    var data = items.map(function (it) { return { q: txt(it.querySelector('summary')), a: (it.querySelector('.blc-acc-b') || it).innerHTML }; });
    var w = d.createElement('div'); w.className = 'kt-faq';
    w.innerHTML = '<div class="kt-fl"><p class="kt-fh"><span></span>' + data.length + ' questions</p>' + data.map(function (x, i) { return '<button type="button" class="kt-fq" data-i="' + i + '"><i>' + (i + 1) + '</i>' + esc(x.q) + '</button>'; }).join('') + '</div><div class="kt-fr" aria-live="polite"></div>';
    a.parentNode.insertBefore(w, a); a.classList.add('kt-desk-hide');
    var mq = matchMedia('(min-width: 900px)'); var sync = function () { if (mq.matches) a.style.setProperty('display', 'none', 'important'); else a.style.removeProperty('display'); }; sync(); mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync);
    var qs = [].slice.call(w.querySelectorAll('.kt-fq')), r = w.querySelector('.kt-fr');
    function show(i) {
      qs.forEach(function (q, j) { q.classList.toggle('on', j === i); });
      r.innerHTML = '<span class="kt-fbig">' + (i + 1) + '</span><small>Question ' + (i + 1) + ' of ' + data.length + '</small><h3>' + esc(data[i].q) + '</h3><i class="kt-fbar"></i><div class="kt-fa">' + data[i].a + '</div>' +
        '<p class="kt-fmore">Still unsure? <a target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, a question about ' + title + ': ' + data[i].q) + '">Ask an advisor on WhatsApp</a></p>';
      r.classList.remove('kt-pop'); void r.offsetWidth; r.classList.add('kt-pop');
    }
    w.addEventListener('click', function (e) { var q = e.target.closest('.kt-fq'); if (q) show(+q.getAttribute('data-i')); });
    show(0);
  });

  /* ---------- 4. long parts with several sub-topics become tabs ---------- */
  [].forEach.call(d.querySelectorAll('.blc-sec:not(.blc-ctasec) .blc-flow, .blc-sec:not(.blc-ctasec) > .blc-wrap, .blc-chap'), function (f) {
    if (f.closest('.kt-topics,.blc-hero') || f.querySelector(':scope > .kt-topics')) return;
    var kids = [].slice.call(f.children), groups = [], g = null;
    kids.forEach(function (c) {
      if (c.tagName === 'H3') { g = { h: c, body: [] }; groups.push(g); }
      else if (g) { if (/^(P|UL|OL|BLOCKQUOTE)$/.test(c.tagName)) g.body.push(c); else g = null; }
    });
    groups = groups.filter(function (x) { return x.body.length && txt(x.h).length < 90; });
    if (groups.length < 3 || groups.length > 9) return;
    var first = groups[0].h, last = groups[groups.length - 1];
    var lastEl = last.body[last.body.length - 1];
    var inside = []; var on = false;
    kids.forEach(function (c) { if (c === first) on = true; if (on) inside.push(c); if (c === lastEl) on = false; });
    if (inside.some(function (c) { return c.tagName !== 'H3' && !/^(P|UL|OL|BLOCKQUOTE)$/.test(c.tagName); })) return;
    var icons = ['star', 'doc', 'check', 'bolt', 'map', 'clock', 'globe', 'biz', 'fam'];
    var w = d.createElement('div'); w.className = 'kt-topics';
    w.innerHTML = '<div class="kt-tl" role="tablist">' + groups.map(function (x, i) { return '<button type="button" role="tab" class="kt-tt" data-i="' + i + '"><i>' + ic(icons[i % icons.length], 18) + '</i><span>' + esc(txt(x.h)) + '</span></button>'; }).join('') + '</div><div class="kt-tp" role="tabpanel"></div>';
    f.insertBefore(w, first);
    var store = groups.map(function (x) { var div = d.createElement('div'); x.body.forEach(function (n) { div.appendChild(n); }); x.h.remove(); return { t: txt(x.h), el: div }; });
    var tt = [].slice.call(w.querySelectorAll('.kt-tt')), tp = w.querySelector('.kt-tp');
    function show(i) {
      tt.forEach(function (t, j) { t.classList.toggle('on', j === i); t.setAttribute('aria-selected', j === i); });
      tp.innerHTML = '<div class="kt-tph"><i>' + ic(icons[i % icons.length], 22) + '</i><h3>' + esc(store[i].t) + '</h3></div>'; tp.appendChild(store[i].el);
      tp.classList.remove('kt-pop'); void tp.offsetWidth; tp.classList.add('kt-pop');
    }
    w.addEventListener('click', function (e) { var t = e.target.closest('.kt-tt'); if (t) show(+t.getAttribute('data-i')); });
    show(0);
  });

  /* ---------- 7. document checklist: a readiness ring and a clear next step ---------- */
  [].forEach.call(d.querySelectorAll('.blc-doccheck'), function (box) {
    if (box.querySelector('.kt-ready')) return;
    var ins = [].slice.call(box.querySelectorAll('input[type=checkbox]')); if (!ins.length) return;
    var r = d.createElement('div'); r.className = 'kt-ready';
    r.innerHTML = '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" class="kt-r0"/><circle cx="22" cy="22" r="19" class="kt-r1"/></svg><b class="kt-rp">0%</b><span class="kt-rm"></span>';
    var head = box.querySelector('.dc-head'); head.parentNode.insertBefore(r, head.nextSibling);
    var ring = r.querySelector('.kt-r1'), C = 2 * Math.PI * 19; ring.style.strokeDasharray = C;
    function upd() {
      var n = ins.filter(function (i) { return i.checked; }).length, p = Math.round(n / ins.length * 100);
      ring.style.strokeDashoffset = C * (1 - p / 100); r.querySelector('.kt-rp').textContent = p + '%';
      var miss = ins.filter(function (i) { return !i.checked; }).map(function (i) { return txt(i.closest('label')); });
      r.querySelector('.kt-rm').innerHTML = p === 100 ? '<b>You are ready to apply.</b> We can start today.' : p >= 60 ? '<b>Almost there.</b> Still needed: ' + esc(miss.slice(0, 2).join(', ')) + (miss.length > 2 ? ' +' + (miss.length - 2) + ' more' : '') : n ? '<b>Good start.</b> ' + miss.length + ' items left — we help you get each one.' : '<b>Tick what you have.</b> We tell you exactly what is missing.';
      r.classList.toggle('is-done', p === 100);
    }
    box.addEventListener('change', upd); upd();
  });

  /* ---------- 8. option sections: pick one, see what it means for you ---------- */
  [].forEach.call(d.querySelectorAll('.blc-sec'), function (s) {
    var h2 = s.querySelector('h2'); if (!h2 || /^why/i.test(txt(h2)) || !/type|option|categor|which|choose|route|structure|kinds|forms? of|compar/i.test(txt(h2))) return;
    var grid = s.querySelector('.blc-cards:not(.blc-deck):not(.blc-stack):not(.blc-steps-grid)'), cards, data;
    var titleOf = function (c) { var h = c.querySelector('h3,h4,h5'); if (h) return h; var p = c.querySelector('p'); return p && p.querySelector('strong,b') && txt(p) === txt(p.querySelector('strong,b')) && txt(p).length < 90 ? p : null; };
    if (grid && !grid.closest('.kt-choose')) { cards = [].filter.call(grid.children, function (c) { return c.classList.contains('blc-card') && c.querySelector('h3,h4'); }); if (cards.length !== grid.children.length) cards = []; }
    if (!cards || cards.length < 3) { grid = s.querySelector('.blc-cols'); if (!grid || grid.closest('.kt-choose')) return; cards = [].filter.call(grid.children, function (c) { return c.classList.contains('blc-col') && titleOf(c); }); if (cards.length !== grid.children.length) return; }
    if (cards.length < 3 || cards.length > 8) return;
    var icons = ['biz', 'star', 'map', 'globe', 'fam', 'job', 'laptop', 'doc'];
    data = cards.map(function (c) { var h = titleOf(c); var img = c.querySelector('img'); var body = c.cloneNode(true); var hh = titleOf(body); if (hh) hh.remove(); [].forEach.call(body.querySelectorAll('.blc-card-ic,.blc-card-n,.m3-glare,.kt-apply,svg,figure'), function (x) { x.remove(); }); [].forEach.call(body.querySelectorAll('*'), function (x) { x.classList.remove('blc-anim', 'blc-in', 'm3', 'm3-in', 'bl-rv'); x.removeAttribute('style'); }); return { t: txt(h).replace(/^\d+[.)]\s*/, ''), h: body.innerHTML.trim(), img: img ? img.getAttribute('src') : '' }; });
    var w = d.createElement('div'); w.className = 'kt-choose';
    w.innerHTML = '<div class="kt-cl" role="tablist">' + data.map(function (x, i) { return '<button type="button" role="tab" class="kt-co" data-i="' + i + '"><i>' + ic(icons[i % icons.length], 20) + '</i><span>' + esc(x.t) + '</span></button>'; }).join('') + '</div><div class="kt-cp" role="tabpanel"></div>';
    grid.parentNode.insertBefore(w, grid); grid.classList.add('kt-hidden'); grid.style.setProperty('display', 'none', 'important');
    var bs = [].slice.call(w.querySelectorAll('.kt-co')), p = w.querySelector('.kt-cp');
    function show(i) {
      bs.forEach(function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); });
      var x = data[i];
      p.innerHTML = '<div class="kt-cph"><i>' + ic(icons[i % icons.length], 26) + '</i><div><small>Option ' + (i + 1) + ' of ' + data.length + '</small><h3>' + esc(x.t) + '</h3></div></div><div class="kt-cpw">' + (x.img ? '<img class="kt-cpi" src="' + x.img + '" alt="" loading="lazy">' : '') + '<div class="kt-cpt">' + x.h + '</div></div>' +
        '<div class="kt-cpf"><span>' + ic('check', 16) + ' Not sure this one fits? An advisor confirms it free.</span><div><a class="kt-wa" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, is "' + x.t + '" right for me? (' + title + ')') + '">' + ic('wa', 16) + ' Ask</a><a class="kt-go" href="/portal/apply?service=' + encodeURIComponent(x.t) + '">Choose ' + esc(x.t.length > 26 ? 'this' : x.t) + ' ' + ic('arrow', 16) + '</a></div></div>';
      p.classList.remove('kt-pop'); void p.offsetWidth; p.classList.add('kt-pop');
    }
    w.addEventListener('click', function (e) { var b = e.target.closest('.kt-co'); if (b) show(+b.getAttribute('data-i')); });
    show(0);
  });
  /* ---------- 9. guides: reading progress, and a clear next step at the end ---------- */
  (function () {
    var art = d.querySelector('.blc-article'); if (!art) return;
    var bar = d.createElement('div'); bar.className = 'kt-read'; bar.innerHTML = '<b></b>'; b.appendChild(bar);
    var bi = bar.firstChild, tk = 0;
    function prog() { tk = 0; var r = art.getBoundingClientRect(), tot = r.height - innerHeight * 0.6; var p = tot > 0 ? Math.min(1, Math.max(0, -r.top / tot)) : 1; bi.style.transform = 'scaleX(' + p.toFixed(3) + ')'; bar.classList.toggle('on', r.top < 0 && r.bottom > 0); }
    addEventListener('scroll', function () { if (!tk) tk = requestAnimationFrame(prog); }, { passive: true }); prog();
    var T = [
      [/golden|retire|property-visa|investor|outstanding|talent|scientist|creative|athlete/, 'Golden Visa', '/golden-visa/', '/golden-visa-cost-calculator/', 'Golden Visa cost calculator'],
      [/family|dependent|spouse|child|parent|newborn|sponsor/, 'Family visa sponsorship', '/uae-family-visa-sponsorship/', '/golden-visa-cost-calculator/', 'Visa cost calculator'],
      [/tax|vat|account|audit|bookkeep/, 'Tax & VAT services', '/services/tax-and-vat-consultancy/', '', ''],
      [/attest|mofa|embassy|translat|notar|power-of-attorney|poa/, 'Attestation & legal documents', '/services/embassy-and-mofa-attestation-uae/', '', ''],
      [/bank/, 'Corporate bank account opening', '/services/corporate-bank-account-opening-uae/', '', ''],
      [/business|company|licen|free-?zone|mainland|offshore|setup|trade|startup|start-a|e-?commerce|logistic/, 'Company setup', '/business-setup/', '/business-setup-cost-calculator-dubai/', 'Company setup planner']
    ];
    var hit = null; for (var i = 0; i < T.length; i++) if (T[i][0].test(path)) { hit = T[i]; break; }
    if (!hit) hit = [null, 'Visas & business setup', '/services/', '', ''];
    var box = d.createElement('aside'); box.className = 'kt-next';
    box.innerHTML = '<div><p class="kt-nk">Ready to act on this guide?</p><h3>' + esc(hit[1]) + ', handled for you</h3><p>Tell us your situation — an advisor replies with your route, the documents and one clear price.</p></div>' +
      '<div class="kt-nb"><a class="kt-go" href="/portal/apply?service=' + encodeURIComponent(hit[1]) + '">Apply now ' + ic('arrow', 16) + '</a>' +
      '<a class="kt-wa" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, I read your guide "' + title + '" and need help.') + '">' + ic('wa', 16) + ' Ask on WhatsApp</a>' +
      '<a class="kt-nl" href="' + hit[2] + '">' + esc(/services$/.test(hit[1]) ? hit[1] + ' →' : hit[1] + ' service →') + '</a>' + (hit[3] ? '<a class="kt-nl" href="' + hit[3] + '">' + esc(hit[4]) + ' →</a>' : '') + '</div>';
    art.appendChild(box);
  })();
  /* ---------- 10. stat cards count up when they appear ---------- */
  (function () {
    var ns = [].slice.call(d.querySelectorAll('.st-n')); if (!ns.length || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (!en.isIntersecting) return; io.unobserve(en.target); var el = en.target, raw = el.getAttribute('data-n'), m = raw.match(/[\d.,]+/); if (!m || RM) return;
      var end = parseFloat(m[0].replace(/,/g, '')), dec = (m[0].split('.')[1] || '').length, t0 = performance.now();
      (function step(t) { var p = Math.min(1, (t - t0) / 900), v = end * (1 - Math.pow(1 - p, 3)); el.textContent = raw.replace(m[0], dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')); if (p < 1) requestAnimationFrame(step); else el.textContent = raw; })(t0); }); }, { threshold: .4 });
    ns.forEach(function (n) { io.observe(n); });
  })();
  /* ---------- 5. option boxes: an "Apply for ..." button on each ---------- */
  [].forEach.call(d.querySelectorAll('.blc-sec'), function (s) {
    var h2 = s.querySelector('h2'); if (!h2 || !/type|option|categor|which|choose|route|package|kinds|services we|our services|licen[cs]e/i.test(txt(h2))) return;
    [].forEach.call(s.querySelectorAll('.blc-cards > .blc-card:not(.blc-step)'), function (c) {
      if (c.querySelector('.kt-apply') || c.closest('.blc-deck,.blc-stack')) return;
      var h = c.querySelector('h3,h4'); if (!h) return; var n = txt(h); if (n.length > 60) return;
      var a = d.createElement('a'); a.className = 'kt-apply'; a.href = '/portal/apply?service=' + encodeURIComponent(n); a.innerHTML = 'Apply for ' + esc(n.replace(/^\d+[.)]\s*/, '')) + ' ' + ic('arrow', 15);
      c.appendChild(a); c.classList.add('kt-has-apply');
    });
  });
  /* ---------- 6. fee tables become an estimate builder (the page's own numbers only) ---------- */
  [].forEach.call(d.querySelectorAll('.blc-sec table'), function (t, ti) {
    var rows = [].slice.call(t.querySelectorAll('tr')).filter(function (r) { return r.querySelector('td') && !r.classList.contains('t-head'); });
    if (rows.length < 3) return;
    var head = txt(t.querySelector('tr')).toLowerCase() + ' ' + txt((t.closest('.blc-sec') || d).querySelector('h2'));
    if (!/cost|fee|price|aed|charge|amount|budget/.test(head)) return;
    var hdr = [].map.call((t.querySelector('tr') || d.createElement('tr')).children, function (c) { return txt(c).toLowerCase(); });
    var totalCol = -1; hdr.forEach(function (h, i) { if (i && /total/.test(h)) totalCol = i; });
    if (totalCol < 0) hdr.forEach(function (h, i) { if (i && totalCol < 0 && /^(from|price|cost|you pay|amount)\b|\bfrom\b.*applicant|starting/.test(h)) totalCol = i; });
    if (totalCol < 0 && hdr.length > 2) { var lc = hdr.length - 1, okc = rows.filter(function (r) { var c = r.querySelectorAll('td')[lc]; return c && /^\s*(aed\s*)?[\d,]+(\.\d+)?\s*(aed)?\s*$/i.test(txt(c)); }).length; if (okc >= rows.length * .7) totalCol = lc; }
    function nums(r) {
      var cells = [].slice.call(r.querySelectorAll('td')); var best = null;
      var pool = totalCol > 0 && cells[totalCol] ? [cells[totalCol]] : cells.slice(1);
      pool.forEach(function (c) { var s = txt(c).replace(/aed/ig, ''); if (/%|per cent|month|year/i.test(s) && !/^\s*[\d,.]+\s*[–-]\s*[\d,.]+\s*$/.test(s)) return; var m = s.match(/[\d][\d,]*(?:\.\d+)?/g); if (!m || best) return; var v = m.slice(0, 2).map(function (x) { return parseFloat(x.replace(/,/g, '')); }).filter(function (v) { return v >= 0 && v < 5e6; }); if (v.length) best = [v[0], v[1] || v[0]]; });
      return best;
    }
    var data = rows.map(function (r) { return { r: r, v: nums(r), n: txt(r.querySelector('td')) }; }).filter(function (x) { return x.v; });
    if (data.length < 3) return;
    t.classList.add('kt-costt');
    /* rules: family/dependant rows are add-ons with a count; route rows are one choice (radio) when the table compares routes */
    var hdr0 = txt(rows[0].closest('table').querySelector('tr')).toLowerCase();
    data.forEach(function (x) { x.add = /dependent|dependant|family member|spouse|child|each additional|per (?:person|member)|add-on|optional|extra/i.test(x.n); });
    var EXCL = data.some(function (x) { return x.add; }) || /route|type|category|package|option|plan|licen[cs]e|zone|jurisdiction|visa/.test(hdr0);
    var gname = 'ktg' + Math.random().toString(36).slice(2, 7);
    data.forEach(function (x, i) {
      var td = x.r.querySelector('td'); var lab = d.createElement('label'); lab.className = 'kt-ck' + (x.add ? ' kt-add' : '');
      if (x.add) lab.innerHTML = '<input type="checkbox" data-i="' + i + '" disabled><span></span>';
      else lab.innerHTML = '<input type="' + (EXCL ? 'radio' : 'checkbox') + '" name="' + gname + '" data-i="' + i + '"><span></span>';
      td.insertBefore(lab, td.firstChild);
      if (x.add) { var q = d.createElement('span'); q.className = 'kt-q'; q.innerHTML = '<button type="button" class="kt-qm" aria-label="Fewer">−</button><output>1</output><button type="button" class="kt-qp" aria-label="More">+</button>'; td.appendChild(q); x.r.classList.add('kt-addrow'); }
    });
    t.addEventListener('click', function (e) {
      var b = e.target.closest('.kt-qm,.kt-qp'); if (!b) return; e.preventDefault();
      var o = b.parentNode.querySelector('output'), v = Math.max(1, Math.min(9, +o.textContent + (b.classList.contains('kt-qp') ? 1 : -1))); o.textContent = v; upd();
    });
    var bar = d.createElement('div'); bar.className = 'kt-total';
    bar.innerHTML = '<div><small>Your estimate · tick what applies</small><b class="kt-sum"></b><em>From the figures on this page. Your advisor confirms the final quote.</em></div><div class="kt-tb"><a class="kt-wa" target="_blank" rel="noopener" href="#">' + ic('wa', 16) + ' Send me this estimate</a><a class="kt-go" href="/portal/apply?service=' + encodeURIComponent(slug) + '">Apply ' + ic('arrow', 16) + '</a></div>';
    var holder = t.closest('.blc-table') || t; holder.parentNode.insertBefore(bar, holder.nextSibling);
    var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
    function upd() {
      var lo = 0, hi = 0, picked = [];
      var main = data.some(function (x) { return !x.add && x.r.querySelector('input').checked; });
      data.forEach(function (x, i) {
        var inp = x.r.querySelector('input');
        if (x.add) { inp.disabled = EXCL && !main; if (inp.disabled) inp.checked = false; x.r.classList.toggle('kt-lock', inp.disabled); }
        var on = inp.checked, n = x.add ? +(x.r.querySelector('.kt-q output') || { textContent: 1 }).textContent : 1;
        x.r.classList.toggle('kt-off', !on); x.r.classList.toggle('kt-on', on);
        if (on) { lo += x.v[0] * n; hi += x.v[1] * n; picked.push(x.n + (n > 1 ? ' × ' + n : '')); }
      });
      bar.querySelector('.kt-sum').textContent = picked.length ? 'AED ' + fmt(lo) + (hi > lo ? ' – ' + fmt(hi) : '') : (EXCL ? 'Choose your route above' : 'Tick a row above');
      bar.classList.toggle('kt-empty', !picked.length);
      bar.querySelector('.kt-wa').href = WA + encodeURIComponent('Hi Brightlink, please confirm my estimate for ' + title + ': ' + picked.join(', ') + ' — about AED ' + fmt(lo) + (hi > lo ? ' to ' + fmt(hi) : '') + '.');
      bar.classList.remove('kt-pop'); void bar.offsetWidth; bar.classList.add('kt-pop');
    }
    t.addEventListener('change', upd); upd();
  });

  /* ---------- route switcher: long pages with one block per route (picture + title + documents + steps) show one route at a time ---------- */
  [].forEach.call(d.querySelectorAll('.blc-sec > .blc-wrap'), function (w) {
    var kids = [].slice.call(w.children), starts = [];
    kids.forEach(function (c, i) { if (c.tagName === 'FIGURE' && kids[i + 1] && kids[i + 1].tagName === 'H3') starts.push(i); });
    if (starts.length < 3) return;
    var groups = starts.map(function (st, gi) {
      var a = st; if (kids[a - 1] && kids[a - 1].classList.contains('blc-anchor')) a--;
      var end = gi + 1 < starts.length ? starts[gi + 1] : kids.length;
      if (gi + 1 < starts.length && kids[end - 1] && kids[end - 1].classList.contains('blc-anchor')) end--;
      return { name: txt(kids[st + 1]), els: kids.slice(a, end), fig: kids[st], h: kids[st + 1] };
    });
    var icon = function (n) { return /propert|real estate|invest/i.test(n) ? 'biz' : /company|business|owner/i.test(n) ? 'job' : /manager|executive|professional/i.test(n) ? 'laptop' : /deposit|bank|fund/i.test(n) ? 'bank' : /famil|depend/i.test(n) ? 'fam' : /creative|talent|artist/i.test(n) ? 'star' : /student|graduate/i.test(n) ? 'doc' : 'check'; };
    var bar = d.createElement('div'); bar.className = 'rt-bar';
    bar.innerHTML = '<p class="rt-k">Choose your route</p><div class="rt-tabs" role="tablist">' + groups.map(function (g, i) { return '<button type="button" role="tab" class="rt-tab" data-i="' + i + '"><i>' + ic(icon(g.name), 20) + '</i><span>' + esc(g.name) + '</span></button>'; }).join('') + '</div>';
    w.insertBefore(bar, groups[0].els[0]);
    groups.forEach(function (g) { g.fig.classList.add('rt-fig'); g.h.classList.add('rt-title'); });
    // each route's conditions become a self-check: tick what is true for you
    groups.forEach(function (g) {
      var list = null; g.els.forEach(function (e) { if (!list && e.tagName === 'UL' && e.classList.contains('blc-check')) list = e; });
      if (!list) return;
      var items = [].slice.call(list.children);
      list.classList.add('rt-cond');
      items.forEach(function (li) { var lab = d.createElement('label'); lab.innerHTML = '<input type="checkbox"><span class="rt-box"></span><span class="rt-t">' + li.innerHTML + '</span>'; li.innerHTML = ''; li.appendChild(lab); });
      var out = d.createElement('div'); out.className = 'rt-meter';
      list.parentNode.insertBefore(out, list.nextSibling);
      function upd() {
        var n = list.querySelectorAll('input:checked').length, all = items.length;
        out.innerHTML = '<div class="rt-mt"><b>' + n + ' of ' + all + '</b> apply to you<i><u style="width:' + (n / all * 100) + '%"></u></i></div>' +
          (n ? '<a target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, I checked the ' + g.name + ' Golden Visa route. ' + n + ' of ' + all + ' conditions apply to me. Am I eligible?') + '">Check my eligibility with an advisor →</a>' : '<span>Tick what is true for you.</span>');
      }
      list.addEventListener('change', upd); upd();
    });
    var cur = -1;
    function pick(i, scroll) {
      if (i === cur) return; cur = i;
      groups.forEach(function (g, j) { g.els.forEach(function (e) { e.hidden = j !== i; e.classList.toggle('rt-on', j === i); }); });
      [].forEach.call(bar.querySelectorAll('.rt-tab'), function (t, j) { t.classList.toggle('on', j === i); t.setAttribute('aria-selected', j === i); });
      dispatchEvent(new Event('resize'));
      if (scroll) scrollTo({ top: bar.getBoundingClientRect().top + scrollY - 100, behavior: 'smooth' });
    }
    bar.addEventListener('click', function (e) { var t = e.target.closest('.rt-tab'); if (t) pick(+t.getAttribute('data-i'), true); });
    // links on the page that point at a route (e.g. "6 ways to qualify" cards) open that route
    groups.forEach(function (g, i) { g.els.forEach(function (e) { if (e.classList.contains('blc-anchor') && e.id) { [].forEach.call(d.querySelectorAll('a[href="#' + e.id + '"]'), function (a) { a.addEventListener('click', function () { pick(i, false); }); }); } }); });
    var hashI = -1; groups.forEach(function (g, i) { g.els.forEach(function (e) { if (e.id && '#' + e.id === location.hash) hashI = i; }); });
    pick(hashI > -1 ? hashI : 0, false);
  });

  /* ---------- packages: "X Package / starting from / AED … / list" blocks become one price comparison ---------- */
  (function () {
    var heads = [].filter.call(d.querySelectorAll('.blc-sec h2'), function (h) { return /package\s*$/i.test(txt(h)) && !/packages\s*$/i.test(txt(h)); });
    var packs = [];
    heads.forEach(function (h) {
      var els = [h], n = h.nextElementSibling, price = '', list = null, btn = null, note = '';
      while (n && n.tagName !== 'H2') {
        els.push(n);
        var t = txt(n);
        if (!price && /AED\s*[\d,]+/i.test(t) && t.length < 40) price = t.match(/AED\s*[\d,]+/i)[0];
        if (!list && n.matches('ul')) list = n;
        if (!btn && n.matches('.blc-btns')) btn = n.querySelector('a');
        if (/T&C|terms/i.test(t) && t.length < 30) note = t;
        n = n.nextElementSibling;
      }
      if (price && list) packs.push({ h: h, els: els, name: txt(h).replace(/\s*package\s*$/i, ''), price: price, items: [].map.call(list.children, txt), href: btn ? btn.getAttribute('href') : '/contact-us/', note: note });
    });
    if (packs.length < 2) return;
    var base = packs[0].items;
    var mid = packs.length === 3 ? 1 : -1;
    var grid = d.createElement('div'); grid.className = 'pk-grid';
    grid.innerHTML = packs.map(function (p, i) {
      var seen = {}, items = p.items.filter(function (x) { var k = x.toLowerCase(); if (seen[k]) return false; seen[k] = 1; return true; });
      return '<article class="pk-card' + (i === mid ? ' pk-hot' : '') + '">' + (i === mid ? '<span class="pk-tag">Most chosen</span>' : '') +
        '<h3>' + esc(p.name) + '</h3><p class="pk-from">starting from</p><p class="pk-price">' + esc(p.price.replace(/AED\s*/i, '')) + '<small> AED</small></p>' +
        '<ul>' + items.map(function (x) { var extra = i > 0 && base.map(function (b) { return b.toLowerCase(); }).indexOf(x.toLowerCase()) < 0; return '<li' + (extra ? ' class="pk-plus"' : '') + '>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<a class="pk-go" href="' + esc(p.href) + '">Choose ' + esc(p.name) + '</a>' +
        '<a class="pk-wa" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, I am interested in the ' + p.name + ' package (from ' + p.price + ') on ' + title + '. What is included for my activity?') + '">Ask about this package</a></article>';
    }).join('') + '<p class="pk-note">' + esc(packs[0].note || '*Terms apply') + ' · Prices start from the figure shown and depend on your activity, visas and office. Government fees are charged at cost.</p>';
    var first = packs[0].h;
    first.parentNode.insertBefore(grid, first);
    packs.forEach(function (p) { p.els.forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); }); });
    // sections left empty after moving the packages
    [].forEach.call(d.querySelectorAll('.blc-sec'), function (sec) { var w = sec.querySelector('.blc-wrap'); if (w && !w.querySelector('h2,h3,p,ul,.pk-grid,img,table')) sec.parentNode.removeChild(sec); });
  })();

  /* ---------- "1) Step title" headings with a paragraph each become a numbered timeline ---------- */
  [].forEach.call(d.querySelectorAll('.blc-wrap, .blc-flow'), function (w) {
    var kids = [].slice.call(w.children), run = [];
    function flush() {
      if (run.length >= 3) {
        var tl = d.createElement('ol'); tl.className = 'tl-list';
        run.forEach(function (r, i) {
          var li = d.createElement('li'); li.className = 'tl-item';
          li.innerHTML = '<span class="tl-n">' + (i + 1) + '</span><div class="tl-b"><h4>' + esc(txt(r.h).replace(/^\s*(step\s*)?\d+\s*[).:\-–]\s*/i, '')) + '</h4></div>';
          r.body.forEach(function (b) { li.querySelector('.tl-b').appendChild(b); });
          tl.appendChild(li);
        });
        run[0].h.parentNode.insertBefore(tl, run[0].h);
        run.forEach(function (r) { r.h.parentNode.removeChild(r.h); });
      }
      run = [];
    }
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (/^H[3-5]$/.test(k.tagName) && /^\s*(step\s*)?\d+\s*[).:\-–]\s+\S/i.test(txt(k))) {
        var body = [], j = i + 1;
        while (kids[j] && !/^H[1-5]$/.test(kids[j].tagName) && !kids[j].matches('.blc-btns, .blc-cols, .blc-cards, section')) { body.push(kids[j]); j++; }
        run.push({ h: k, body: body }); i = j - 1;
      } else flush();
    }
    flush();
  });

  /* photo link cards: mark grids of 3+ so they lay out as a clean 3-column grid */
  [].forEach.call(d.querySelectorAll('.blc-cols'), function (g) {
    var k = [].filter.call(g.children, function (c) { return c.classList.contains('blc-colphoto'); });
    if (k.length >= 3 && k.length === g.children.length) { g.classList.add('blc-pcards'); g.removeAttribute('style'); k.forEach(function (c) { c.removeAttribute('style'); }); }
  });

  /* "Still have questions? + button" rows become one tidy help strip */
  [].forEach.call(d.querySelectorAll('.blc-cols-2'), function (g) {
    var c = g.children; if (c.length !== 2) return;
    if (/still have|any questions|need help/i.test(txt(c[0])) && txt(c[0]).length < 60 && c[1].querySelector('.blc-btn')) { g.classList.add('ask-strip'); g.removeAttribute('style'); [].forEach.call(c, function (x) { x.removeAttribute('style'); }); }
  });
})();