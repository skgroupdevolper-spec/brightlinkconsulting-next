/* Service page layout v2: every service page follows one section order
   hero > stats > authorities > tools > who it's for > risk (3D clock) > process > quote > full guide (collapsible) > FAQ > reviews > CTA.
   Runs last, after the other page scripts have added their sections. */
(function () {
  var d = document, b = d.body, p = location.pathname.toLowerCase().replace(/^\/[a-z]{2}(?=\/)/, '');
  /* numbered cards hold only a heading; the list and notes that follow belong inside the card */
  [].forEach.call(d.querySelectorAll('.blc-card'), function (c) {
    if (!c.querySelector(':scope > .blc-card-n') || c.parentElement.matches('.blc-steps-grid,.blc-cards,.blc-cards-s,[class*="grid"]')) return;
    c.classList.add('v2-ncard');
    var n = c.nextElementSibling;
    while (n && !n.matches('.blc-card,h2,h3,h4,section,.blc-cards,.blc-cols,.blc-cta,.kt-steps') && /^(UL|OL|P|BLOCKQUOTE|DIV)$/.test(n.tagName) && !(n.tagName === 'DIV' && !n.matches('.blc-table,.blc-quote,.blc-note'))) { var nx = n.nextElementSibling; c.appendChild(n); n = nx; }
  });
  function mkWheel(g) {
      g.classList.remove('bx-cycle'); g.classList.add('bx', 'bx-wheel', 'bx-in');
      var cs = [].slice.call(g.children), n = cs.length, on = -1, hold = 0;
      var dots = d.createElement('div'); dots.className = 'wh-dots'; dots.innerHTML = '<button type="button" class="wh-p" aria-label="Previous">←</button>' + cs.map(function (c, i) { return '<i>' + (i + 1) + '</i>'; }).join('') + '<button type="button" class="wh-n" aria-label="Next">→</button>'; g.parentNode.insertBefore(dots, g.nextSibling);
      var di = [].slice.call(dots.querySelectorAll('i'));
      function set(k) { k = (k + n) % n; if (k === on) return; on = k; cs.forEach(function (c, i) { var o = i - on; if (o > n / 2) o -= n; if (o < -n / 2) o += n; c.style.setProperty('--o', o); c.style.setProperty('--ao', Math.abs(o)); c.classList.toggle('wh-on', o === 0); c.classList.toggle('wh-far', Math.abs(o) > 1); }); di.forEach(function (x, i) { x.classList.toggle('on', i === on); x.classList.toggle('done', i < on); }); }
      di.forEach(function (x, i) { x.onclick = function () { set(i); hold = Date.now(); }; });
      cs.forEach(function (c, i) { c.addEventListener('click', function (e) { if (!c.classList.contains('wh-on') && !e.target.closest('a')) { e.preventDefault(); set(i); hold = Date.now(); } }); });
      dots.querySelector('.wh-p').onclick = function () { set(on - 1); hold = Date.now(); };
      dots.querySelector('.wh-n').onclick = function () { set(on + 1); hold = Date.now(); };
      var wq = 0, wup = function () { wq = 0; if (Date.now() - hold < 4000) return; var r = g.getBoundingClientRect(), vh = innerHeight, pr = Math.max(0, Math.min(1, (vh * .8 - r.top) / (vh * .8 + r.height * .2))); set(Math.min(n - 1, Math.floor(pr * n))); };
      addEventListener('scroll', function () { if (!wq) wq = requestAnimationFrame(wup); }, { passive: true }); set(0); wup();
  }

  /* a real tree: trunk grows on scroll, branches carry the boxes, leaves sway */
  function mkRealTree(g) {
    var cs = [].slice.call(g.children), n = cs.length;
    var w = d.createElement('div'); w.className = 'rtree';
    w.innerHTML = '<span class="rt-trunk" aria-hidden="true"></span><span class="rt-root" aria-hidden="true"></span><span class="rt-crown" aria-hidden="true"></span>';
    g.parentNode.insertBefore(w, g);
    cs.forEach(function (c, i) { c.removeAttribute('data-bx'); c.className = c.className.replace(/\bv2-(rv|fly|in-v)\b|\bfl-\w\b/g, ''); c.classList.add('rt-box', i % 2 ? 'rt-r' : 'rt-l'); c.insertAdjacentHTML('afterbegin', '<i class="rt-leaf" aria-hidden="true"></i><i class="rt-br" aria-hidden="true"></i>'); w.appendChild(c); });
    g.remove();
    if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('rt-on'); o.unobserve(e.target); } }); }, { threshold: .25 }); cs.forEach(function (c) { o.observe(c); }); } else cs.forEach(function (c) { c.classList.add('rt-on'); });
    var q = 0; function up() { q = 0; var r = w.getBoundingClientRect(); w.style.setProperty('--grow', Math.max(0, Math.min(1, (innerHeight * .9 - r.top) / Math.max(1, r.height))).toFixed(3)); }
    addEventListener('scroll', function () { if (!q) q = requestAnimationFrame(up); }, { passive: true }); up();
  }
  /* two wheels: they roll as you scroll and each wheel carries the next box */
  function mkBike(g) {
    var cs = [].slice.call(g.children), n = cs.length;
    var spokes = ''; for (var k = 0; k < 12; k++) spokes += '<line x1="50" y1="50" x2="' + (50 + 44 * Math.cos(k * Math.PI / 6)).toFixed(1) + '" y2="' + (50 + 44 * Math.sin(k * Math.PI / 6)).toFixed(1) + '"/>';
    var wheel = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" class="wb-tyre"/><circle cx="50" cy="50" r="40" class="wb-rim"/>' + spokes + '<circle cx="50" cy="50" r="7" class="wb-hub"/></svg>';
    var w = d.createElement('div'); w.className = 'bike';
    w.innerHTML = '<div class="bk-row"><div class="bk-slot bk-a"><div class="bk-card"></div><div class="bk-wh">' + wheel + '</div></div><div class="bk-chain"><i></i></div><div class="bk-slot bk-b"><div class="bk-card"></div><div class="bk-wh">' + wheel + '</div></div></div><div class="bk-road"></div><div class="bk-nav"><button type="button" class="bk-p" aria-label="Previous">←</button><span class="bk-c"></span><button type="button" class="bk-n" aria-label="Next">→</button></div>';
    g.parentNode.insertBefore(w, g); g.style.display = 'none';
    var A = w.querySelector('.bk-a .bk-card'), B = w.querySelector('.bk-b .bk-card'), whs = w.querySelectorAll('.bk-wh svg'), at = -1, hold = 0;
    function show(i) { i = Math.max(0, Math.min(n - 1, i)); if (i === at) return; var fw = i > at; at = i; [[A, cs[i]], [B, cs[i + 1]]].forEach(function (x) { var el = x[0]; el.classList.remove('bk-in', 'bk-back'); void el.offsetWidth; el.innerHTML = x[1] ? x[1].innerHTML : '<div class="bk-done"><b>✓</b><span>That is everything</span></div>'; el.classList.add(fw ? 'bk-in' : 'bk-back'); }); w.querySelector('.bk-c').textContent = (i + 1) + (i + 1 < n ? ' & ' + (i + 2) : '') + ' / ' + n; }
    function roll() { var r = w.getBoundingClientRect(), pr = Math.max(0, Math.min(1, (innerHeight * .8 - r.top) / (innerHeight * .8 + r.height * .2))); [].forEach.call(whs, function (s2) { s2.style.transform = 'rotate(' + (pr * 720) + 'deg)'; }); if (Date.now() - hold > 3000) show(Math.min(n - 1, Math.floor(pr * n))); }
    var q = 0; addEventListener('scroll', function () { if (!q) q = requestAnimationFrame(function () { q = 0; roll(); }); }, { passive: true });
    w.querySelector('.bk-p').onclick = function () { hold = Date.now(); show(at - 1); };
    w.querySelector('.bk-n').onclick = function () { hold = Date.now(); show(at + 1); };
    show(0); roll();
  }
  /* heavy card groups (long lists side by side) become a tree: nodes on top, the chosen card opens wide below */
  var tswN = 0;
  [].slice.call(d.querySelectorAll('.blc-cols, .blc-cards, .blc-cards-s')).forEach(function (g) {
    var kids = [].slice.call(g.children).filter(function (c) { return c.nodeType === 1; });
    if (kids.length < 2 || kids.length > 6 || g.closest('.v2-who,.rv-sec,.blc-dir,.tsw,.blc-ctasec')) return;
    var heavy = kids.filter(function (c) { return c.textContent.length > 260 || c.querySelectorAll('li').length >= 3 || c.querySelector('.blc-doccheck,form,table'); }).length;
    if (heavy < Math.ceil(kids.length / 2)) return;
    var heads = kids.map(function (c) { var h = c.querySelector('h2,h3,h4,h5,strong'); return h; });
    if (heads.filter(Boolean).length < kids.length) return;
    tswN++;
    var w = d.createElement('div'); w.className = 'tsw tsw-' + (tswN % 2 ? 'tree' : 'orbit');
    w.innerHTML = '<div class="tsw-nodes" role="tablist"></div><div class="tsw-panel"></div><div class="tsw-nav"><button type="button" class="tsw-p" aria-label="Previous">←</button><span class="tsw-bar"><i></i></span><button type="button" class="tsw-n" aria-label="Next">→</button></div>';
    var nodes = w.querySelector('.tsw-nodes'), panel = w.querySelector('.tsw-panel'), bs = [];
    kids.forEach(function (c, i) {
      var h = heads[i], icn = c.querySelector('.blc-card-ic,.blc-ic,svg');
      var bt = d.createElement('button'); bt.type = 'button'; bt.setAttribute('role', 'tab');
      bt.innerHTML = '<span class="tsw-i">' + (icn ? (icn.tagName === 'svg' ? icn.outerHTML : icn.innerHTML) : (i + 1)) + '</span><b>' + esc(h.textContent.replace(/\s+/g, ' ').trim()) + '</b>';
      nodes.appendChild(bt); bs.push(bt);
      c.classList.add('tsw-card'); if (h.parentNode) h.classList.add('tsw-h'); panel.appendChild(c);
    });
    g.parentNode.replaceChild(w, g);
    var cur = 0, hold = false, seen = false, t = null;
    function open(i) { cur = (i + kids.length) % kids.length; kids.forEach(function (c, j) { c.hidden = j !== cur; }); bs.forEach(function (x, j) { x.classList.toggle('on', j === cur); x.classList.toggle('done', j < cur); }); var c = kids[cur]; c.classList.remove('tsw-in'); void c.offsetWidth; c.classList.add('tsw-in'); w.style.setProperty('--tp', ((cur + 1) / kids.length * 100) + '%'); }
    bs.forEach(function (x, i) { x.addEventListener('click', function () { open(i); hold = true; }); });
    w.querySelector('.tsw-p').onclick = function () { open(cur - 1); hold = true; };
    w.querySelector('.tsw-n').onclick = function () { open(cur + 1); hold = true; };
    w.addEventListener('mouseenter', function () { hold = true; }); w.addEventListener('focusin', function () { hold = true; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, { threshold: .4 }).observe(w);
    t = setInterval(function () { if (seen && !hold && !w.querySelector('input:checked')) open(cur + 1); }, 6000);
    open(0);
  });

  /* card grids rotate through five looks: card, wire, tree, cycle, leaf */
  var bxh = 0; for (var q0 = 0; q0 < location.pathname.length; q0++) bxh = (bxh * 31 + location.pathname.charCodeAt(q0)) >>> 0;
  var BX = ['bx-tree', 'bx-cycle', 'bx-wheel', 'bx-leaf'], bxi = bxh % BX.length;
  function bxFits(k, n) { return k === 'bx-tree' ? n >= 3 && n <= 8 : k === 'bx-cycle' ? n >= 2 && n <= 10 : k === 'bx-wheel' ? n >= 3 && n <= 12 && innerWidth > 900 : true; }
  var BXG = [].slice.call(d.querySelectorAll('.blc-cards, .blc-cards-s')).concat([].filter.call(d.querySelectorAll('.blc-cols'), function (g) {
    var kids = [].filter.call(g.children, function (c) { return c.nodeType === 1; });
    if (kids.length < 2 || g.matches('.ask-strip') || kids.some(function (c) { return c.querySelector('table,form,iframe,.blc-doccheck'); })) return false;
    if (kids.length === 2 && g.querySelector('img')) return false;
    return kids.every(function (c) { return c.querySelector('h3,h4,h5,strong,a') || c.textContent.length > 80; });
  }));
  BXG.forEach(function (g) {
    if (!g.parentNode || g.closest('.v2-who,.blc-dir,.rv-sec,.tsw,.gtree,.rtree,.bike,.blc-ctasec') || g.children.length < 2 || g.matches('.blc-deck,.blc-stack,.blc-pcards,.blc-cards-s') || g.querySelector(':scope > .blc-colphoto, .blc-post-grid') || g.closest('.blc-post-grid')) return;
    var n = g.children.length, k = BX[bxi % BX.length], t = 0;
    var long = [].some.call(g.children, function (c) { return c.textContent.length > 600; });
    // mostly the real tree; very long groups use the leaf look
    if (long || n > 10) k = 'bx-leaf'; else k = 'bx-tree';
    g.classList.add('bx', k); var gc = getComputedStyle(g).gridTemplateColumns; if (!gc || gc === 'none' || gc.split(' ').length < 2) g.classList.add('bx-col');
    if (k === 'bx-cycle') { [].forEach.call(g.children, function (c, i) { c.setAttribute('data-bx', (i < 9 ? '0' : '') + (i + 1)); }); mkBike(g); }
    else if (k === 'bx-tree') mkRealTree(g);
    else if (k === 'bx-wheel') mkWheel(g);
  });
  if ('IntersectionObserver' in window) { var bxo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var gc2 = getComputedStyle(e.target).gridTemplateColumns; if (!e.target.classList.contains('bx-wheel')) e.target.classList.toggle('bx-col', !gc2 || gc2 === 'none' || gc2.split(' ').length < 2); e.target.classList.add('bx-in'); bxo.unobserve(e.target); } }); }, { threshold: .2 }); [].forEach.call(d.querySelectorAll('.bx'), function (g) { bxo.observe(g); }); }
  else [].forEach.call(d.querySelectorAll('.bx'), function (g) { g.classList.add('bx-in'); });
  if (!b.classList.contains('has-sh')) return;
  var hero = d.querySelector('.sh-hero'), page = hero && hero.parentElement;
  var HPK = page && page.querySelector('.hp-root[data-keep],.hpx[data-keep]'), KEEP = HPK ? ' ' + HPK.getAttribute('data-keep') + ' ' : '';
  if (!page || page.querySelector('.v2-stats') || (page.querySelector('.hp-root') && !HPK)) return;
  var WA = 'https://wa.me/971566556645?text=';
  /* every page gets its own look: 6 styles, chosen per page so neighbours differ */
  var FIX = { '/services/trade-license-renewal/': 1, '/golden-visa/abu-dhabi-golden-visa/': 3 };
  var hsh = 0; for (var q = 0; q < p.length; q++) hsh = (hsh * 31 + p.charCodeAt(q)) >>> 0;
  var V = FIX[p] != null ? FIX[p] : hsh % 6;
  b.classList.add('v2s-' + V);
  if (p === '/golden-visa/property-golden-visa/') b.classList.add('hero-photo', 'hero-gold');
  if (p === '/golden-visa/dubai-golden-visa/') b.classList.add('pg-dubai');
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ic(path, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 22) + '" height="' + (s || 22) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>'; }
  var WAP = '<path fill="currentColor" stroke="none" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.34z"/><path fill="currentColor" stroke="none" d="M12.04 2C6.5 2 2 6.48 2 12c0 1.76.46 3.47 1.34 4.98L2 22l5.16-1.35A10.02 10.02 0 0 0 12.04 22C17.57 22 22 17.52 22 12S17.57 2 12.04 2zm0 18.3c-1.5 0-2.97-.4-4.25-1.16l-.3-.18-3.06.8.82-2.98-.2-.31A8.26 8.26 0 0 1 3.76 12c0-4.57 3.72-8.28 8.28-8.28 4.57 0 8.26 3.71 8.26 8.28 0 4.57-3.7 8.3-8.26 8.3z"/>';
  function waic(s) { return '<svg class="wa-logo" viewBox="0 0 24 24" width="' + (s || 22) + '" height="' + (s || 22) + '" aria-hidden="true">' + WAP + '</svg>'; }
  var BL_ICON = '/wp-content/uploads/2026/09/cropped-brightlink-consulting-web-icon-192x192.png', BL_LOGO = '/wp-content/uploads/2026/09/cropped-cropped-Brightlink-consulting-logo-main-1-768x193.png';
  function sec(cls, inner) { var s = d.createElement('section'); s.className = 'v2 ' + cls; s.innerHTML = '<div class="v2-in">' + inner + '</div>'; return s; }
  var cr = d.querySelector('.sh-hero .blc-crumbs > :last-child'), title = ((cr && cr.textContent.trim().length > 3 ? cr : d.querySelector('.sh-h1')) || {}).textContent || 'this service'; title = title.replace(/\s+/g, ' ').trim();
  var kind = /golden|visa|emirates|medical|labor|employment/.test(p) ? 'visa' : /tax|vat|audit|account|aml|trc|bookkeep|reconcil|financial-statement/.test(p) ? 'tax' : /attest|mofa|mea-|notary|translation|poa|legaliz/.test(p) ? 'doc' : 'biz';
  var I = { star: 'm12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z', chat: 'M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 21l2.2-5.3A8.4 8.4 0 1 1 21 11.5Z', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2', shield: 'M12 2 4 6v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6zM9 12l2 2 4-4', rocket: 'M13 2 4 14h7l-1 8 9-12h-7z', biz: 'M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6', user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', fam: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8', globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18', doc: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8ZM14 3v5h5', cap: 'M22 10 12 5 2 10l10 5 10-5ZM6 12v5c3 2 9 2 12 0v-5', alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z', bank: 'M3 10 12 4l9 6M5 10v8m4-8v8m6-8v8m4-8v8M3 21h18', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4' };

  /* service-specific wording: every service family gets its own words in the shared sections */
  var CK = /dld|trustee|mortgage-registration|property-valuation|gift-hiba|title-deed/.test(p) ? 'dld' : /golden/.test(p) ? 'golden' : /family|dependent|marriage-and-birth|newborn/.test(p) ? 'family' : /emirates-id|medical/.test(p) ? 'eid'
    : /domestic-worker|employment-visa|labor|labour|job-seeker|iloe|involuntary/.test(p) ? 'work' : /visa|residen|sponsor/.test(p) ? 'visa'
    : /bank/.test(p) ? 'bank' : /trademark|intellectual/.test(p) ? 'tm' : /liquidation/.test(p) ? 'liq' : /vat/.test(p) ? 'vat'
    : /corporate-tax|tax-residency|trc|tax-and|fta-tax|regulations-legal/.test(p) ? 'ctax' : /audit|accounting|aml|ubo/.test(p) ? 'acc'
    : /attest|mofa|mea-|legaliz/.test(p) ? 'att' : /notary|translation|poa|moa-/.test(p) ? 'legal'
    : /pro-|document-clearance|government-liaison|ejari|office|amendment|renewal/.test(p) ? 'pro' : /business-setup|company|formation|mainland|free-zone|freezone|offshore|licen|setup|industrial|structures|ownership|unified/.test(p) ? 'setup' : '';
  var CT = {
    golden: { vsh: ['Why Golden Visa files get delayed', 'Most delays come from a missing proof or a mismatch between documents.'],
      vs: [['Property value or title deed does not meet the route', 'Bank letter or NOC missing for a mortgaged unit', 'Medical and biometrics booked late', 'Family added later at extra cost'], ['Route checked against your documents first', 'Title deed, valuation and NOCs lined up', 'Medical and Emirates ID booked for you', 'Spouse and children added in the same file']],
      risk: ['Why it pays to start now', ['Your current visa may expire while the file waits.', 'Missing proofs reset the review and add weeks.', 'Family members cannot be sponsored until you are approved.']], rk: ['Expiry', 'Re-review', 'Family'],
      ask: 'Please share your passport, photo and title deed or salary proof. Your fixed price is ready.', files: ['passport.pdf', 'title-deed.pdf'], up: 'Please upload your title deed or salary certificate.' },
    family: { vsh: ['Why family visas get sent back', 'Most returns come from certificates and tenancy details.'],
      vs: [['Marriage or birth certificate not attested', 'Salary or tenancy does not meet the rule', 'Names differ between passports and certificates', 'Medical for adults missed'], ['Certificates attested before filing', 'Salary and Ejari checked first', 'Names matched on every document', 'Medical and Emirates ID booked for each person']],
      risk: ['Why timing matters for your family', ['Entry permits expire if the family does not enter in time.', 'Overstay fines are charged for each person, every day.', 'School admissions often need a valid residence visa.']], rk: ['Entry permit', 'Overstay', 'School'],
      ask: 'Please share passports, photos and the attested marriage or birth certificate. Your fixed price is ready.', files: ['passports.pdf', 'marriage-cert.pdf'], up: 'Please upload the attested marriage or birth certificate.' },
    eid: { vsh: ['Why typing applications get returned', 'Small typing mistakes are the most common reason.'],
      vs: [['Spelling differs from the passport', 'Wrong application type selected', 'Photo rejected by the system', 'Medical centre visit missed'], ['Typed exactly as in your passport', 'Correct application chosen first', 'Photo checked before upload', 'Medical and biometrics slots booked']],
      risk: ['Why you should not leave it late', ['Your Emirates ID and visa must match and stay valid.', 'Late renewals can carry daily fines.', 'Banks and employers ask for a valid Emirates ID.']], rk: ['Fines', 'Mismatch', 'Banking'],
      ask: 'Please share your passport, visa page and a photo. Your fixed price is ready.', files: ['passport.pdf', 'photo.jpg'], up: 'Please upload a clear photo with a white background.' },
    work: { vsh: ['Why work visas get stuck', 'Most delays come from the company file or the contract.'],
      vs: [['Company quota or establishment card expired', 'Job title does not match the qualification', 'Contract details typed wrong', 'Medical and Emirates ID missed'], ['Company file checked before applying', 'Job title matched to the degree', 'Contract reviewed before signing', 'Medical, Emirates ID and stamping booked']],
      risk: ['Why timing matters for work permits', ['Working without a valid permit can lead to fines.', 'Entry permits expire if the employee does not arrive in time.', 'Overstay fines build up after cancellation.']], rk: ['Permit', 'Entry', 'Overstay'],
      ask: 'Please share the passport, photo and the signed offer letter. Your fixed price is ready.', files: ['passport.pdf', 'offer-letter.pdf'], up: 'Please upload the signed offer letter.' },
    visa: { vsh: ['Why visa files get sent back', 'Most returns come from photos, names and missing steps.'],
      vs: [['Photo or passport does not meet the specs', 'Names spelled differently on documents', 'Medical or biometrics missed', 'Overstay fines while you wait'], ['Photos and passports checked first', 'Names matched across every document', 'Appointments booked for you', 'Status followed until the visa is issued']],
      risk: ['Why timing matters', ['Overstay fines are charged for every day.', 'An expired visa can block travel and new applications.', 'Family visas linked to yours stop with it.']], rk: ['Overstay', 'Travel', 'Family'],
      ask: 'Just your passport copy and photo. Your fixed price is ready.', files: ['passport.pdf', 'photo.jpg'], up: (CT ? CT.up : 'Please upload a clear copy of your passport.') },
    setup: { vsh: ['Why company setups get delayed', 'Most delays come from the activity, the name or the office.'],
      vs: [['Activity does not cover what you will sell', 'Trade name rejected', 'Office or Ejari does not match the licence', 'Visa quota smaller than you need'], ['Activities matched to your business plan', 'Trade name checked before filing', 'Office and Ejari sorted with the licence', 'Visa quota planned from day one']],
      risk: ['What it costs to wait', ['You cannot invoice or sign contracts without a licence.', 'Bank accounts and visas wait for the licence.', 'Good office deals and names can go to someone else.']], rk: ['No invoicing', 'No bank', 'Lost name'],
      ask: 'Please share passport copies of the owners and your preferred trade names. Your fixed price is ready.', files: ['passports.pdf', 'trade-names.docx'], up: 'Please upload passport copies of all shareholders.' },
    bank: { who: [['New companies', 'Your licence is ready and you need a corporate account to start trading.', I.rocket], ['Owners living abroad', 'You run the company from outside the UAE and need a bank that accepts that.', I.globe],
        ['Freelancers & SMEs', 'You want an account with low running costs that suits a small business.', I.biz], ['UAE residents', 'You need a personal account for your salary, rent and daily payments.', I.user]], vsh: ['Why bank applications get declined', 'Banks look closely at your story and your papers.'],
      vs: [['Business activity not clearly explained', 'Source of funds not documented', 'Company documents out of date', 'Applying to a bank that does not fit'], ['Short business profile prepared for the bank', 'Source of funds papers in order', 'Licence and MOA checked first', 'Matched to banks that suit your activity']],
      risk: ['Why an account should not wait', ['Clients and suppliers need a UAE account to pay you.', 'Some licences and visas are harder to keep without one.', 'Each decline makes the next application slower.']], rk: ['No payments', 'Compliance', 'Declines'],
      ask: 'Please share your trade licence, MOA and a short note on your business. Your fixed price is ready.', files: ['trade-licence.pdf', 'moa.pdf'], up: 'Please upload a short business profile.' },
    pro: { vsh: ['Why government files bounce back', 'Most returns come from an expired document or a missing signature.'],
      vs: [['Expired document in the file', 'Wrong form or service selected', 'Signature or stamp missing', 'Several office visits for one task'], ['Every document checked for expiry', 'Right service chosen first', 'Signatures and stamps arranged', 'We do the visits for you']],
      risk: ['What happens when renewals slip', ['Government fines start after the due date.', 'An expired licence can block visas and banking.', 'Tenancy, Ejari and permits fall out of step.']], rk: ['Fines', 'Blocked', 'Out of step'],
      ask: 'Please share your trade licence and the documents for this task. Your fixed price is ready.', files: ['trade-licence.pdf', 'ejari.pdf'], up: 'Please upload your current trade licence.' },
    tm: { vsh: ['Why trademark filings get objections', 'Most objections come from similar marks and the wrong class.'],
      vs: [['Mark too close to an existing one', 'Wrong class for your goods or services', 'Owner details differ from the licence', 'Publication period not followed'], ['Search done before filing', 'Classes chosen to match what you sell', 'Owner details matched to your documents', 'Every stage followed to registration']],
      risk: ['Why protect your brand now', ['Someone else can file your name first.', 'Rebranding later costs far more than filing now.', 'Marketplaces and partners often ask for a registered mark.']], rk: ['Copied', 'Rebrand', 'Partners'],
      ask: 'Please share your logo, brand name and trade licence. Your fixed price is ready.', files: ['logo.png', 'trade-licence.pdf'], up: 'Please upload your logo in high quality.' },
    liq: { vsh: ['Why closing a company takes longer than expected', 'Most delays come from open visas, bank accounts and liabilities.'],
      vs: [['Employee visas still active', 'Bank account and debts not closed', 'Notice period not published', 'Fines keep growing on the licence'], ['Visas cancelled in the right order', 'Bank and creditors settled', 'Notices and clearances handled', 'Licence closed cleanly']],
      risk: ['What happens if you just walk away', ['Fines keep adding up on an open licence.', 'Owners can face travel bans for unpaid liabilities.', 'You may not be able to open a new company later.']], rk: ['Fines', 'Travel ban', 'Blocked'],
      ask: 'Please share your trade licence, MOA and a list of active visas. Your fixed price is ready.', files: ['trade-licence.pdf', 'visa-list.xlsx'], up: 'Please upload a list of active employee visas.' },
    vat: { vsh: ['Why VAT returns get questioned', 'Most issues come from records, not from the tax itself.'],
      vs: [['Invoices missing VAT details', 'Input VAT claimed without proof', 'Return filed after the deadline', 'Questions from the FTA unanswered'], ['Invoices checked for VAT rules', 'Input VAT backed by records', 'Returns filed before the deadline', 'FTA questions answered for you']],
      risk: ['The cost of a missed VAT deadline', ['Late registration and late filing carry penalties.', 'Unpaid VAT keeps adding penalties.', 'Late filers are more likely to be reviewed.']], rk: ['Penalty', 'Interest', 'Review'],
      ask: 'Please share your sales and purchase invoices for the period. Your fixed price is ready.', files: ['sales.xlsx', 'purchases.xlsx'], up: 'Please upload your sales and purchase records.' },
    ctax: { vsh: ['Why corporate tax files go wrong', 'Most issues come from timing and from missing records.'],
      vs: [['Registration made after the deadline', 'Free zone income not separated', 'Return figures not matched to accounts', 'Questions from the FTA unanswered'], ['Registered on time', 'Qualifying income checked', 'Return matched to your accounts', 'FTA questions answered for you']],
      risk: ['The cost of missing a tax deadline', ['Late registration and late filing carry penalties.', 'Unpaid tax keeps adding penalties each month.', 'Late filers are more likely to be audited.']], rk: ['Penalty', 'Interest', 'Audit'],
      ask: 'Please share your trade licence and latest financial statements. Your fixed price is ready.', files: ['trade-licence.pdf', 'financials.pdf'], up: 'Please upload your latest financial statements.' },
    acc: { vsh: ['Why books and audits get delayed', 'Most delays come from missing records and late reconciliations.'],
      vs: [['Bank statements not reconciled', 'Receipts and invoices missing', 'Year-end closed in a rush', 'Auditor questions pile up'], ['Monthly bank reconciliations', 'Every receipt filed and matched', 'Year-end closed on a plan', 'Auditor questions answered by us']],
      risk: ['What happens when records slip', ['Free zones and banks can ask for audited accounts.', 'Tax returns depend on clean books.', 'Fixing a year of records costs more than keeping them.']], rk: ['Renewal', 'Tax', 'Rework'],
      ask: 'Please share your bank statements and sales invoices for the period. Your fixed price is ready.', files: ['bank-statements.pdf', 'invoices.zip'], up: 'Please upload this month’s bank statement.' },
    att: { vsh: ['Why attestation gets refused', 'Most refusals come from the order of stamps.'],
      vs: [['Wrong attestation order', 'Missing home-country stamp', 'Name mismatch on certificates', 'Paying the fees twice'], ['Correct order, step by step', 'Every stamp checked before submission', 'Names matched before filing', 'Done once, at one price']],
      risk: ['Why getting it right first time matters', ['A refused document means starting again.', 'Job offers and university places can lapse while you wait.', 'Repeat attestation means paying the fees twice.']], rk: ['Refused', 'Delay', 'Fees twice'],
      ask: 'Please share a clear copy of the certificate and your passport. Your fixed price is ready.', files: ['certificate.pdf', 'passport.pdf'], up: 'Please upload a clear copy of the certificate.' },
    dld: { who: [['Buyers & sellers', 'You are buying or selling property in Dubai and need the transfer registered.', I.biz], ['Families', 'You want to gift a property to close family through a Hiba transfer.', I.fam],
        ['Owners with a mortgage', 'Your bank is financing the purchase, or the loan is paid off and needs releasing.', I.bank], ['Owners living abroad', 'You cannot attend in person and will sign through a power of attorney.', I.globe]], vsh: ['Why property transfers get stuck', 'Most stops at the trustee office come from a missing NOC, an unpaid fee or a detail that does not match.'],
      vs: [['Developer or bank NOC not ready on the day', 'Mortgage not cleared before the transfer', 'Names or unit details differ between documents', 'Missed appointment slot at the trustee office'], ['NOCs requested and checked in advance', 'Bank clearance lined up with the transfer date', 'Every detail matched to the title deed', 'Appointment booked and attended with you']],
      risk: ['What happens if the transfer slips?', ['A missed or failed appointment means booking a new slot.', 'The sale or mortgage offer can lapse while you wait.', 'A wrong detail on the deed means correcting it at the DLD again.']], rk: ['New slot', 'Offer lapses', 'Re-filing'],
      ask: 'Please share the title deed, both passports and the sale agreement. Your fixed price is ready.', files: ['title-deed.pdf', 'sale-agreement.pdf'], up: 'Please upload the title deed and the sale agreement.' },
    legal: { vsh: ['Why legal documents get returned', 'Most returns come from wording, translation and signatures.'],
      vs: [['Translation not by a sworn translator', 'Names and details typed differently', 'Signatory not present or not authorised', 'Wrong format for the court or notary'], ['Sworn legal translation', 'Details matched to your IDs', 'Signing arranged with the notary', 'Format checked for where it will be used']],
      risk: ['Why it should be right the first time', ['A returned document delays your case or transfer.', 'Courts and banks may not accept a wrong format.', 'Redoing it means paying fees again.']], rk: ['Returned', 'Delay', 'Fees again'],
      ask: 'Please share the document and the IDs of everyone signing. Your fixed price is ready.', files: ['document.pdf', 'ids.pdf'], up: 'Please upload the IDs of everyone who will sign.' }
  }[CK];
  /* 1. stats bar (real figures only) */
  var stats = sec('v2-stats', [['4.8', 'Google rating', I.star], ['7', 'Emirates covered', I.globe], ['13+ yrs', 'In the UAE', I.clock], ['DET', 'Licensed consultancy', I.shield]].map(function (x) { return '<div><i>' + ic(x[2]) + '</i><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join(''));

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
  if (CT && CT.who) WHO = CT.who;
  var who = sec('v2-who', '<div class="v2-head"><p class="v2-k">Who it’s for</p><h2>Is this service <em>right for you?</em></h2><p>If one of these sounds like you, we can take it from here.</p></div><div class="v2-who-g">' +
    WHO.map(function (w, i) { return '<article><span class="v2-n">0' + (i + 1) + '</span><i>' + ic(w[2], 24) + '</i><h3>' + esc(w[0]) + '</h3><p>' + esc(w[1]) + '</p><a target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, about ' + title + ': ' + w[0] + '. Can you help?') + '">This is me →</a></article>'; }).join('') + '</div>');

  if (V === 4) [].forEach.call(who.querySelectorAll('.v2-who-g article'), function (a) {
    var bk = d.createElement('div'); bk.className = 'wb'; [a.querySelector('p'), a.querySelector('a')].forEach(function (n) { bk.appendChild(n); });
    var fr = d.createElement('div'); fr.className = 'wf'; [].slice.call(a.childNodes).forEach(function (n) { fr.appendChild(n); }); fr.insertAdjacentHTML('beforeend', '<small>Tap to see more ↻</small>');
    a.appendChild(fr); a.appendChild(bk); a.tabIndex = 0; a.addEventListener('click', function (e) { if (!e.target.closest('a')) a.classList.toggle('flip'); });
  });
  if (V === 0 && innerWidth > 1000) { d.body.appendChild(who); who.style.position = 'absolute'; who.style.visibility = 'hidden'; mkWheel(who.querySelector('.v2-who-g')); who.style.position = ''; who.style.visibility = ''; who.remove(); }
  /* 4. risk section with a ticking 3D watch */
  var RISK = {
    biz: ['What happens if you wait?', ['Government fines start to build up after expiry.', 'Bank, visa and tenancy services can be blocked.', 'Clients, contracts and tenders can be lost.']],
    visa: ['Why timing matters', ['Overstay fines are charged for every day.', 'An expired visa can block travel and new applications.', 'Family visas linked to yours stop with it.']],
    tax: ['The cost of missing a deadline', ['Late registration and late filing carry penalties.', 'Unpaid tax keeps adding penalties each month.', 'Late filers are more likely to be audited.']],
    doc: ['Why getting it right first time matters', ['A rejected document means starting again.', 'Job offers and university places can lapse while you wait.', 'Repeat attestation means paying the fees twice.']]
  }[kind];
  var RK = { biz: ['Fines', 'Blocked', 'Lost deals'], visa: ['Overstay', 'Travel ban', 'Family'], tax: ['Penalty', 'Interest', 'Audit'], doc: ['Rejected', 'Delay', 'Fees twice'] }[kind];
  if (CT) { RISK = CT.risk; RK = CT.rk; }
  var now = new Date(), MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][now.getMonth()];
  var VIS = [null,
    /* 1: 3D card stack that fans out on scroll */
    '<div class="v2-vis v2-stack" aria-hidden="true">' + RK.map(function (r, i) { return '<div class="sk sk' + i + '"><i>' + ic([I.alert, I.lock, I.clock][i], 22) + '</i><b>' + esc(r) + '</b><span>Risk 0' + (i + 1) + '</span></div>'; }).join('') + '</div>',
    /* 2: gauge needle swings to red */
    '<div class="v2-vis v2-gauge" aria-hidden="true"><svg viewBox="0 0 220 130"><defs><linearGradient id="gg" x1="0" x2="1"><stop offset="0" stop-color="#22c55e"/><stop offset=".5" stop-color="#f5a524"/><stop offset="1" stop-color="#EB2433"/></linearGradient></defs><path d="M20 115a90 90 0 0 1 180 0" fill="none" stroke="#eee3e5" stroke-width="18" stroke-linecap="round"/><path class="gg-arc" d="M20 115a90 90 0 0 1 180 0" fill="none" stroke="url(#gg)" stroke-width="18" stroke-linecap="round" pathLength="100"/></svg><div class="gg-n"><b></b></div><span class="gg-l">Risk level</span><div class="gg-tags">' + RK.map(function (r) { return '<em>' + esc(r) + '</em>'; }).join('') + '</div></div>',
    /* 3: 3D flip calendar */
    '<div class="v2-vis v2-cal" aria-hidden="true"><div class="cal"><div class="cal-t">' + MON + '</div><div class="cal-d"><b>' + now.getDate() + '</b><div class="cal-f"><b>' + now.getDate() + '</b></div></div><div class="cal-r"><span></span><span></span></div></div><div class="cal-tags">' + RK.map(function (r, i) { return '<em class="c' + i + '">' + ic(I.alert, 14) + esc(r) + '</em>'; }).join('') + '</div></div>',
    /* 4: countdown ring */
    '<div class="v2-vis v2-ring" aria-hidden="true"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="86" fill="none" stroke="#f1e3e5" stroke-width="12"/><circle class="rg" cx="100" cy="100" r="86" fill="none" stroke="#EB2433" stroke-width="12" stroke-linecap="round" pathLength="100" transform="rotate(-90 100 100)"/></svg><div class="rg-c"><b>30</b><span>days left</span></div><div class="rg-dots">' + RK.map(function (r, i) { return '<em class="d' + i + '">' + esc(r) + '</em>'; }).join('') + '</div></div>',
    /* 5: rotating 3D cube */
    '<div class="v2-vis v2-cube" aria-hidden="true"><div class="cb">' + RK.concat(['Act now', 'Stay safe', 'Brightlink']).map(function (r, i) { return '<div class="f f' + i + '">' + ic([I.alert, I.lock, I.clock, I.rocket, I.shield, I.star][i], 26) + '<b>' + esc(r) + '</b></div>'; }).join('') + '</div><div class="cb-sh"></div></div>',
    /* 6: hourglass, sand runs as you scroll */
    '<div class="v2-vis v2-hg" aria-hidden="true"><div class="hg"><i class="hg-cap"></i><div class="hg-gl"><span class="hg-t"></span><span class="hg-s"></span><span class="hg-b"></span></div><i class="hg-cap hg-cb"></i><i class="hg-p hg-p1"></i><i class="hg-p hg-p2"></i></div><div class="vx-tags">' + RK.map(function (r, i) { return '<em style="--i:' + i + '">' + ic(I.clock, 14) + esc(r) + '</em>'; }).join('') + '</div></div>',
    /* 7: traffic light turns from green to red */
    '<div class="v2-vis v2-tl" aria-hidden="true"><div class="tlx"><i class="tlx-r"></i><i class="tlx-a"></i><i class="tlx-g"></i></div><ul class="tlx-l"><li><b class="c0"></b>' + esc(RK[0]) + '</li><li><b class="c1"></b>' + esc(RK[1]) + '</li><li><b class="c2"></b>' + esc(RK[2]) + '</li></ul></div>',
    /* 8: costs that rise month after month */
    '<div class="v2-vis v2-bars" aria-hidden="true"><div class="bx-card"><p><b>Cost of waiting</b><span>' + esc(RK[0]) + '</span></p><div class="bx-ch">' + [18, 32, 48, 70, 96].map(function (h, i) { return '<i style="--h:' + h + ';--i:' + i + '"><u>M' + (i + 1) + '</u></i>'; }).join('') + '<svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M4 52 26 44 48 34 70 20 96 4" pathLength="100"/></svg></div><div class="vx-tags">' + RK.map(function (r) { return '<em>' + esc(r) + '</em>'; }).join('') + '</div></div></div>',
    /* 9: dominoes fall one after another */
    '<div class="v2-vis v2-dom" aria-hidden="true"><div class="dm">' + ['Delay'].concat(RK).concat(['Restart']).map(function (r, i) { return '<i style="--i:' + i + '"><b>' + esc(r) + '</b></i>'; }).join('') + '</div><div class="dm-floor"></div></div>',
    /* 10: padlock that snaps shut */
    '<div class="v2-vis v2-lock" aria-hidden="true"><div class="lk"><span class="lk-sh"></span><div class="lk-b"><i class="lk-k"></i><b>' + esc(RK[1]) + '</b></div></div><div class="vx-tags">' + RK.map(function (r) { return '<em>' + ic(I.lock, 14) + esc(r) + '</em>'; }).join('') + '</div></div>',
    /* 11: application with a rejected stamp */
    '<div class="v2-vis v2-rej" aria-hidden="true"><div class="rj"><div class="rj-p rj-p2"></div><div class="rj-p"><b>Application</b><i></i><i></i><i class="s"></i><i></i><i class="s"></i><span class="rj-st">Rejected</span></div></div><div class="vx-tags">' + RK.map(function (r) { return '<em>' + ic(I.alert, 14) + esc(r) + '</em>'; }).join('') + '</div></div>'][(V + Math.floor(hsh / 6)) % 12];
  var ticks = ''; for (var t = 0; t < 60; t++) ticks += '<i style="transform:rotate(' + t * 6 + 'deg)"' + (t % 5 ? '' : ' class="h"') + '></i>';
  var risk = sec('v2-risk', '<div class="v2-watch" aria-hidden="true"><div class="v2-wf">' + ticks + '<b class="wh"></b><b class="wm"></b><b class="ws"></b><em></em><span class="v2-wl">ACT IN TIME</span></div><span class="v2-tag t1">' + ic(I.alert, 14) + 'Deadline</span><span class="v2-tag t2">' + ic(I.clock, 14) + 'Ticking</span><span class="v2-tag t3">' + ic(I.lock, 14) + 'Blocked</span></div>' +
    '<div class="v2-rt"><p class="v2-k">The wake-up call</p><h2>' + esc(RISK[0]) + '</h2><ul>' + RISK[1].map(function (r) { return '<li><i>' + ic(I.alert, 18) + '</i>' + esc(r) + '</li>'; }).join('') + '</ul><a class="v2-btn" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, I need help with ' + title + ' before a deadline.') + '">Sort it out now <span>→</span></a></div>');
  function tick() { var n = new Date(), s = n.getSeconds(), m = n.getMinutes(), h = n.getHours() % 12; var f = risk.querySelector('.v2-wf'); f.querySelector('.ws').style.transform = 'rotate(' + s * 6 + 'deg)'; f.querySelector('.wm').style.transform = 'rotate(' + (m * 6 + s * .1) + 'deg)'; f.querySelector('.wh').style.transform = 'rotate(' + (h * 30 + m * .5) + 'deg)'; }
  if (VIS) { var ow = risk.querySelector('.v2-watch'); ow.insertAdjacentHTML('afterend', VIS); ow.remove(); }
  else { tick(); setInterval(tick, 1000); }
  risk.addEventListener('mousemove', function (e) { var w = risk.querySelector('.v2-watch,.v2-vis'), r = w.getBoundingClientRect(); w.style.setProperty('--rx', ((e.clientY - r.top) / r.height - .5) * -5 + 'deg'); w.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 6 + 'deg'); });

  /* 4b. without us vs with us: rejected and approved stamps */
  var VS = {
    biz: [['Wrong activity picked for the licence', 'Tenancy contract does not match', 'Missing shareholder documents', 'Fines building up after expiry'], ['Right activity chosen first time', 'Ejari and documents checked before filing', 'Every form filed in one go', 'Renewal dates tracked for you']],
    visa: [['Photo or passport does not meet specs', 'Names spelled differently on documents', 'Medical or biometrics missed', 'Overstay fines while you wait'], ['Photos and passports checked first', 'Names matched across every document', 'Appointments booked for you', 'Status followed until the visa is stamped']],
    tax: [['Late registration penalty', 'Wrong figures in the return', 'Missed deadline for filing', 'Questions from the tax authority'], ['Registered on time', 'Figures reviewed before filing', 'Deadlines in your calendar', 'Replies to the authority handled']],
    doc: [['Wrong attestation order', 'Missing home-country stamp', 'Name mismatch on certificates', 'Paying the fees twice'], ['Correct order, step by step', 'Every stamp checked before submission', 'Names matched before filing', 'Done once, at one price']]
  }[kind];
  if (CT) VS = CT.vs;
  var VSH = CT ? CT.vsh : ['Why files get sent back', 'Most rejections come from small details. Here is the difference.'];
  var vs = sec('v2-vs', '<div class="v2-head"><p class="v2-k">' + esc(VSH[0]) + '</p><h2>Doing it alone vs <em>with Brightlink</em></h2><p>' + esc(VSH[1]) + '</p></div><div class="vs-g"><div class="vs-c vs-bad"><p class="vs-h">On your own</p><ul>' + VS[0].map(function (x) { return '<li><i>✕</i>' + esc(x) + '</li>'; }).join('') + '</ul><div class="vs-stamp">SENT BACK<small>★ TRY AGAIN ★</small></div></div><span class="vs-mid">VS</span><div class="vs-c vs-good"><p class="vs-h">With Brightlink</p><ul>' + VS[1].map(function (x) { return '<li><i>✓</i>' + esc(x) + '</li>'; }).join('') + '</ul><div class="vs-stamp">APPROVED<small>★ FIRST TIME ★</small></div></div></div>');
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { vs.classList.add('vs-in'); o.disconnect(); } }, { threshold: .35 }).observe(vs); else vs.classList.add('vs-in');

  /* 5. how it works with us: five live screens (apply, WhatsApp, documents, payment, PDF) */
  var jt = title.length > 34 ? title.slice(0, 32).replace(/\s\S*$/, '') + '…' : title;
  var JS = [
    ['Apply online', 'Fill one short form. Takes about two minutes.', I.doc],
    ['Chat on WhatsApp', 'Your own advisor confirms what you need and the fixed price.', 'WA'],
    ['Share documents', 'Send photos or PDFs on WhatsApp. We check every page.', I.shield],
    ['Pay by secure link', 'Pay only the agreed amount through a secure payment link.', I.lock],
    ['Get your PDF', 'Approved documents arrive on WhatsApp and email as PDF.', I.star]];
  var SCR = [
    '<div class="jx-win"><div class="jx-bar"><i></i><i></i><i></i><span>brightlinkconsulting.ae/apply</span></div><div class="jx-form"><b class="jx-h">Start your application</b><label>Service<span class="jx-in t1">' + esc(jt) + '</span></label><label>Full name<span class="jx-in t2">Your name</span></label><label>WhatsApp number<span class="jx-in t3">+971 5x xxx xxxx</span></label><span class="jx-go">Submit application →</span><em class="jx-ok">' + ic('M20 6 9 17l-5-5', 14) + 'Application received</em></div></div>',
    '<div class="jx-phone"><div class="jx-wa-h"><span class="jx-av"><img src="' + BL_ICON + '" alt="" width="34" height="34" style="width:34px!important;height:34px!important;max-width:34px!important"></span><div><b>Brightlink Support</b><small>online</small></div></div><div class="jx-wa-b"><span class="jx-day">Today</span><p class="in m1">Hi! Thanks for choosing Brightlink for <strong>' + esc(jt) + '</strong>. Your advisor is on it.<small>10:32</small></p><p class="out m2">Great, what do you need from me?<small>10:33 ✓✓</small></p><p class="in m3">' + esc(CT ? CT.ask : 'Just your passport copy and photo. Your fixed price is ready.') + '<small>10:33</small></p><p class="jx-typing m4"><i></i><i></i><i></i></p></div></div>',
    '<div class="jx-phone"><div class="jx-wa-h"><span class="jx-av"><img src="' + BL_ICON + '" alt="" width="34" height="34" style="width:34px!important;height:34px!important;max-width:34px!important"></span><div><b>Brightlink Support</b><small>online</small></div></div><div class="jx-wa-b"><p class="out jx-file m1">' + ic(I.doc, 18) + '<span>' + (CT ? CT.files[0] : 'passport.pdf') + '<small>1 file · 420 KB</small></span><small>10:40 ✓✓</small></p><p class="out jx-file m2">' + ic(I.doc, 18) + '<span>' + (CT ? CT.files[1] : 'photo.jpg') + '<small>1 file · 180 KB</small></span><small>10:41 ✓✓</small></p><p class="in m3">✅ All received and checked. Nothing missing.<small>10:45</small></p></div></div>',
    '<div class="jx-pay"><div class="jx-pay-h">' + ic(I.lock, 16) + 'Secure payment</div><div class="jx-pay-r"><span>Service</span><b>' + esc(jt) + '</b></div><div class="jx-pay-r"><span>Amount</span><b>As agreed in your quote</b></div><div class="jx-card"><i></i><span>•••• •••• •••• 4242</span></div><span class="jx-paybtn">Pay securely</span><div class="jx-paid">' + ic('M20 6 9 17l-5-5', 22) + 'Paid · receipt sent</div></div>',
    '<div class="jx-pdf"><div class="jx-doc"><div class="jx-doc-h"><b>PDF</b><span>' + esc(jt) + '</span></div><i></i><i></i><i class="s"></i><i></i><i class="s"></i><div class="jx-seal">APPROVED</div></div><div class="jx-dl">' + ic('M12 3v12m0 0 5-5m-5 5-5-5M5 21h14', 18) + '<span>Sent to your WhatsApp &amp; email</span></div></div>'];
  var journey = sec('v2-jr', '<div class="v2-head"><p class="v2-k">How it works with us</p><h2>How to <em>apply online</em></h2><p>Five simple steps from your phone. No office visit needed.</p></div><div class="jr-g"><ol class="jr-steps">' +
    JS.map(function (j, i) { return '<li><button type="button"><span class="jr-n' + (j[2] === 'WA' ? ' jr-wa' : '') + '">' + (j[2] === 'WA' ? waic(18) : ic(j[2], 18)) + '</span><span class="jr-t"><b>' + esc(j[0]) + '</b><small>' + esc(j[1]) + '</small></span><span class="jr-p"><i></i></span></button></li>'; }).join('') +
    '</ol><div class="jr-stage">' + SCR.map(function (x, i) { return '<div class="jr-scr s' + i + '">' + x + '</div>'; }).join('') + '<span class="jr-note">Example screens · your details stay private</span></div></div>');
  (function () {
    var bs = [].slice.call(journey.querySelectorAll('.jr-steps button')), sc = [].slice.call(journey.querySelectorAll('.jr-scr')), cur = -1, t = null, hold = false, seen = false;
    function show(i) { if (i === cur) return; cur = i; bs.forEach(function (x, j) { x.parentNode.classList.toggle('on', j === i); x.parentNode.classList.toggle('done', j < i); }); sc.forEach(function (x, j) { x.classList.toggle('on', j === i); x.classList.toggle('prev', j < i); x.classList.remove('play'); }); void sc[i].offsetWidth; sc[i].classList.add('play'); }
    bs.forEach(function (x, i) { x.addEventListener('click', function () { show(i); clearInterval(t); t = setInterval(step, 5200); }); });
    function step() { if (!hold && seen) show((cur + 1) % bs.length); }
    journey.addEventListener('mouseenter', function () { hold = true; journey.classList.add('hold'); }); journey.addEventListener('mouseleave', function () { hold = false; journey.classList.remove('hold'); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; journey.classList.toggle('run', seen); }, { threshold: .3 }).observe(journey); else seen = true;
    show(0); t = setInterval(step, 5200);
  })();

  /* 6. client dashboard: the same statuses as our portal, moving live */
  var FL = kind === 'visa' ? [['Submitted', 'Application received', 'Day 1'], ['Under Review', 'Advisor checking your file', 'Day 1'], ['Documents Required', 'Waiting for one document', 'Day 2'], ['Processing', 'Filed with the authority', 'Day 2–4'], ['Initial Approval', 'Entry permit issued', 'Day 4–6'], ['Medical & Biometrics', 'Appointment booked', 'Day 6–8'], ['Approved', 'Visa approved', 'Day 8–10'], ['Completed', 'PDF sent to you', 'Day 10']]
    : [['Submitted', 'Application received', 'Day 1'], ['Under Review', 'Advisor checking your file', 'Day 1'], ['Documents Required', 'Waiting for one document', 'Day 2'], ['Processing', 'Filed with the authority', 'Day 2–4'], ['Initial Approval', 'Authority accepted the file', 'Day 4–5'], ['Approved', 'Approval issued', 'Day 5–6'], ['Completed', 'PDF sent to you', 'Day 6']];
  var dash = sec('v2-dash', '<div class="db-txt"><div class="v2-head"><p class="v2-k">Your client dashboard</p><h2>Track every step <em>live</em></h2><p>After you apply you get your own dashboard. Status, documents, invoices and chat in one place, on any phone.</p></div><ul class="db-pts">' +
    [['Live status', 'See exactly where your file is, day by day.', I.clock], ['Documents', 'Upload once, we tell you when each one is checked.', I.doc], ['Invoices', 'Pay by secure link and keep every receipt.', I.bank], ['Chat', 'Message your advisor on WhatsApp from the same screen.', 'WA']].map(function (x) { return '<li><i' + (x[2] === 'WA' ? ' class="db-wa"' : '') + '>' + (x[2] === 'WA' ? waic(18) : ic(x[2], 18)) + '</i><span><b>' + x[0] + '</b>' + x[1] + '</span></li>'; }).join('') +
    '</ul></div><div class="db-vid"><div class="db-scale"><div class="db-win"><div class="db-top"><img class="db-word" src="/wp-content/uploads/2026/09/cropped-cropped-Brightlink-consulting-logo-main-1-768x193.png" alt="Brightlink" height="24" style="height:24px!important;width:auto!important;max-width:160px!important;flex:none"><b>Client dashboard</b><span class="db-live"><i></i>Updating</span></div><div class="db-in"><nav class="db-nav">' +
    [['Applications', I.doc], ['Quotes', I.chat], ['Invoices', I.bank], ['Files', I.lock], ['Messages', I.chat]].map(function (x, i) { return '<span' + (i ? '' : ' class="on"') + '>' + ic(x[1], 16) + '<em>' + x[0] + '</em></span>'; }).join('') + '</nav>' +
    '<div class="db-main"><div class="db-app"><div class="db-app-h"><div><small>Application · BL-' + (2400 + (hsh % 500)) + '</small><b>' + esc(jt) + '</b></div><span class="db-badge">Submitted</span></div><div class="db-prog"><i></i></div><div class="db-pc"><span>Progress</span><b>10%</b></div></div>' +
    '<div class="db-cols"><div class="db-tl"><p class="db-k">Live processing timeline<span><i></i>Updating</span></p><ol>' + FL.map(function (f, i) { return '<li><span class="db-dot"></span><div><b>' + esc(f[0]) + '<em></em></b><small>' + esc(f[2]) + ' · ' + esc(f[1]) + '</small></div></li>'; }).join('') + '</ol></div>' +
    '<div class="db-side"><div class="db-card db-inv"><p class="db-k">Invoice</p><div class="db-row"><span>INV-' + (1100 + (hsh % 300)) + '</span><em class="db-st">Awaiting payment</em></div><span class="db-pay">Pay securely</span></div>' +
    '<div class="db-card db-files"><p class="db-k">Files</p><div class="db-f">' + ic(I.doc, 16) + '<span>passport.pdf</span><em>Checked</em></div><div class="db-f db-out">' + ic(I.doc, 16) + '<span>Approval.pdf</span><em>' + ic('M12 3v12m0 0 5-5m-5 5-5-5M5 21h14', 14) + 'Download</em></div></div>' +
    '<div class="db-card db-msg"><p class="db-k">Messages</p><p class="db-bub">Your file is with the authority now. Next update tomorrow.</p></div></div></div></div></div></div></div><div class="db-ctl"><span class="db-play">▶</span><span class="db-time"><i></i></span><em>Live preview</em></div></div>');
  (function () {
    var lis = [].slice.call(dash.querySelectorAll('.db-tl li')), n = lis.length, k = 0, seen = false, PC = kind === 'visa' ? [10, 25, 30, 50, 65, 80, 95, 100] : [10, 25, 30, 50, 70, 90, 100];
    var badge = dash.querySelector('.db-badge'), bar = dash.querySelector('.db-prog i'), pc = dash.querySelector('.db-pc b'), st = dash.querySelector('.db-st'), inv = dash.querySelector('.db-inv'), out = dash.querySelector('.db-out'), bub = dash.querySelector('.db-bub');
    var MSG = ['We received your application. An advisor is on it.', 'Checking your documents now.', (CT ? CT.up : 'Please upload a clear copy of your passport.'), 'Your file is with the authority now. Next update tomorrow.', 'Good news: first approval received.', kind === 'visa' ? 'Medical test and biometrics are booked.' : 'Almost there. Final approval expected soon.', 'Approved! Preparing your documents.', 'Done. Your PDF is ready to download.'];
    // texts this preview writes while it plays: in the page's language (the site's translations)
    function trx(t) { var m = window.__blMap, l = window.__blLook; return (m && l && l(m, t)) || t; }
    function set(i) {
      lis.forEach(function (l, j) { l.className = j < i ? 'done' : j === i ? (FL[i][0] === 'Documents Required' ? 'wait' : 'on') : ''; var e = l.querySelector('em'); if (!e) { var hb = l.querySelector('b'); if (!hb) return; e = document.createElement('em'); hb.appendChild(e); } var et = trx(j < i ? 'Done' : j === i ? (FL[i][0] === 'Documents Required' ? 'Waiting' : i === n - 1 ? 'Done' : 'In progress') : 'Pending'); if (e.textContent !== et) e.textContent = et; });
      badge.textContent = trx(FL[i][0]); badge.setAttribute('data-s', i === n - 1 ? 'ok' : FL[i][0] === 'Documents Required' ? 'wait' : 'run');
      bar.style.width = PC[i] + '%'; pc.textContent = PC[i] + '%';
      var paid = i >= 3; st.textContent = trx(paid ? 'Paid' : 'Awaiting payment'); inv.classList.toggle('paid', paid);
      out.classList.toggle('show', i === n - 1);
      bub.classList.remove('pop'); void bub.offsetWidth; bub.textContent = trx(MSG[Math.min(i, MSG.length - 1)]); bub.classList.add('pop');
    }
    set(0);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, { threshold: .3 }).observe(dash); else seen = true;
    setInterval(function () { if (!seen) return; k = (k + 1) % (n + 2); set(Math.min(k, n - 1)); }, 2200);
  })();

  /* client pages (html_port.py): the client's sections stay as they are; the kept shared sections go under the hero
     (in the order asked for), and "How to apply online" with the client dashboard follow the client's sections */
  if (HPK) {
    var hsec = HPK.closest('.hp-sec,.hpx-sec') || HPK, at = hero;
    [['risk', risk], ['vs', vs], ['need', d.querySelector('.sv-need')], ['plan', d.querySelector('.pl-sec')], ['zones', d.querySelector('.fz-sec')]].forEach(function (x) {
      if (!x[1]) return;
      if (KEEP.indexOf(' ' + x[0] + ' ') < 0) { if (x[1].parentNode) x[1].remove(); return; }
      at.parentNode.insertBefore(x[1], at.nextSibling); at = x[1];
    });
    /* other page tools (tax checker, task finder...) are not part of these pages */
    var keepEls = [hero, hsec, journey, dash, risk, vs, d.querySelector('.sv-need'), d.querySelector('.pl-sec'), d.querySelector('.fz-sec')];
    var MARK = hsec.classList.contains('hpx-mark'); /* a guide kept in full: only drop added tools, never its chapters */
    for (var nx = hero.nextElementSibling; nx && nx !== hsec;) { var nn = nx.nextElementSibling; if (keepEls.indexOf(nx) < 0 && !(MARK && /(^|\s)(blc-sec|blc-chap|hp-sec|kp-sec)(\s|$)/.test(nx.className))) nx.remove(); nx = nn; }
    var tailAt = hsec;
    [['jr', journey], ['dash', dash]].forEach(function (x) { if (KEEP.indexOf(' ' + x[0] + ' ') > -1) { tailAt.parentNode.insertBefore(x[1], tailAt.nextSibling); tailAt = x[1]; } });
    b.classList.add('v2-on', 'v2-hp'); d.documentElement.classList.remove('v2-wait');
    return;
  }

  /* numbered step grids become the same scroll timeline */
  [].forEach.call(page.querySelectorAll('.blc-vsteps'), function (vs) {
    var steps = [].filter.call(vs.children, function (c) { return c.classList.contains('blc-vstep'); }); if (steps.length < 3) return;
    var ol = d.createElement('ol'); ol.className = 'tl-list';
    steps.forEach(function (st, i) { var body = st.querySelector('.blc-vstep-b') || st; var li = d.createElement('li'); li.className = 'tl-item'; li.innerHTML = '<span class="tl-n">' + (i + 1) + '</span><div class="tl-b"></div>'; [].slice.call(body.childNodes).forEach(function (n) { li.lastChild.appendChild(n); }); ol.appendChild(li); });
    [].forEach.call(ol.querySelectorAll('*'), function (x) { x.classList.remove('blc-anim'); x.removeAttribute('style'); });
    vs.parentNode.replaceChild(ol, vs);
  });
  /* route pages: the guide gives every route its own topic, so the route switcher steps aside
     (otherwise a route opened from the guide stays hidden) and each route picture moves under its own title */
  [].forEach.call(d.querySelectorAll('.rt-bar'), function (bar) {
    var w = bar.parentNode; bar.remove();
    [].forEach.call(w.children, function (e) { if (e.hidden && (e.classList.contains('rt-on') || e.matches('.rt-fig,.rt-title,.blc-anchor') || e.closest('.blc-wrap') === w)) e.hidden = false; e.classList.remove('rt-on'); });
    [].forEach.call(w.querySelectorAll(':scope > figure.rt-fig'), function (fg) { var h = fg.nextElementSibling; if (h && h.classList.contains('rt-title')) h.parentNode.insertBefore(fg, h.nextSibling); });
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
    if (c === hero || c.matches('.tc-inline-sec,.kp-sec,.hp-sec')) return;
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
  guide = guide.filter(function (g) { var tx = (g.textContent || '').replace(/\s+/g, ' ').trim(), h = g.querySelector('h2,h3'), ht = h ? h.textContent.trim() : ''; if ((!ht && !(tx.length > 60 && g.querySelector('.blc-card,li,.blc-stat,.blc-cards'))) || (ht && tx.length - ht.length < 40 && !g.querySelector('img,form,iframe,table,input,select,canvas,video,.gtree,.kt-calc,[class*=calc]'))) { g.remove(); return false; } return true; });
  var seenT = {};
  guide = guide.filter(function (g) { var h = g.querySelector('h2,h3'), t = h ? h.textContent : ''; var key = t.toLowerCase().replace(/[^a-z0-9]+/g, ''); if (key && seenT[key]) { var keep = guide[seenT[key] - 1]; if (keep) { var w = keep.querySelector('.blc-flow') || keep.querySelector('.blc-wrap') || keep; [].slice.call((g.querySelector('.blc-flow') || g.querySelector('.blc-wrap') || g).children).forEach(function (n) { if (n !== h) w.appendChild(n); }); } g.remove(); return false; } if (key) seenT[key] = guide.indexOf(g) + 1; if (/let brightlink|services today|contact (brightlink|us)|need help|apply (now|today)|why choose (brightlink|us)|^\s*complete guide|get started|start (your|today)/i.test(t) && (g.textContent || '').replace(/\s+/g, ' ').length < 700) { g.remove(); return false; } return true; });
  if (guide.length) {
    gbox = sec('v2-guide', '<div class="v2-head"><div class="v2g-scene v2g-book" aria-hidden="true"><div class="bk"><i class="bk-l"></i><i class="bk-r"></i><i class="bk-pg p2"></i><i class="bk-pg p1"></i><i class="bk-cv"><b class="f"></b><b class="k"></b></i><i class="bk-sp"></i></div></div><p class="v2-k">Complete guide</p><h2>Everything about <em>' + esc(title) + '</em></h2><p>Scroll through every topic, or jump straight to one from the list.</p></div><div class="v2-gt"><div class="v2-gl" role="tablist"></div><div class="v2-gp"></div></div>');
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
      btns.forEach(function (x, j) { x.classList.toggle('on', j === i); x.classList.toggle('done', j < i); x.setAttribute('aria-selected', j === i); });
      curG = i;
      /* every chapter is on the page, one after another; the rail scrolls to a chapter and follows your reading */
      if (scroll && guide[i]) scrollTo({ top: guide[i].getBoundingClientRect().top + scrollY - 110, behavior: 'smooth' });
    }
    guide.forEach(function (g, j) { g.hidden = false; [].forEach.call(g.querySelectorAll('.blc-anim'), function (x) { x.classList.add('blc-in'); }); var nb = d.createElement('span'); nb.className = 'v2-pnum'; nb.textContent = (j < 9 ? '0' : '') + (j + 1); g.insertBefore(nb, g.firstChild); });
    /* (no Next / Previous bar under each chapter: all chapters are shown) */
    var spyQ = 0; addEventListener('scroll', function () { if (spyQ) return; spyQ = requestAnimationFrame(function () { spyQ = 0;
      var lim = innerHeight * .35, at = 0; for (var k = 0; k < guide.length; k++) { if (guide[k].getBoundingClientRect().top < lim) at = k; else break; }
      if (at !== curG) { curG = at; btns.forEach(function (x, m) { x.classList.toggle('on', m === at); x.classList.toggle('done', m < at); x.setAttribute('aria-selected', m === at); }); }
    }); }, { passive: true });
    gbox.classList.add('v2-gscroll', 'v2-gpage');
    var gsq = 0; addEventListener('scroll', function () { if (gsq) return; gsq = requestAnimationFrame(function () { gsq = 0; if (!gbox.classList.contains('v2-gscroll')) return; var r0 = gp.getBoundingClientRect(); gbox.style.setProperty('--gp', ((curG + 1) / guide.length).toFixed(3)); if (gbox.classList.contains('v2-gpage')) return; var k = 0; guide.forEach(function (g, j) { if (g.getBoundingClientRect().top < innerHeight * .5) k = j; }); if (k !== curG) show(k); var r = gp.getBoundingClientRect(); gbox.style.setProperty('--gp', Math.max(0, Math.min(1, (innerHeight * .45 - r.top) / Math.max(1, r.height))).toFixed(3)); }); }, { passive: true });
    show(0);
    /* tree and cycle modes: click a node (or use the arrows) to open a topic */
    var GM = 'scroll'; gbox.classList.add('gx-' + (Math.floor(hsh / 11) % 5)); if (GM === 'cycle' && (guide.length < 3 || guide.length > 10)) GM = 'tree';
    if (GM !== 'scroll' && guide.length > 1) {
      gbox.classList.remove('v2-gscroll'); gbox.classList.add('v2-g' + GM);
      var nG = guide.length, curM = 0;
      var nav = d.createElement('div'); nav.className = 'gm-nav'; nav.innerHTML = '<button type="button" class="gm-p" aria-label="Previous topic">←</button><span class="gm-c"></span><button type="button" class="gm-n" aria-label="Next topic">→</button>';
      if (GM === 'cycle') {
        var wl = d.createElement('div'); wl.className = 'gm-wheel'; wl.innerHTML = '<div class="gm-ring"></div><div class="gm-hub"><b></b><small>topics</small></div>';
        var ring = wl.querySelector('.gm-ring');
        btns.forEach(function (bt, i) { var a = i * 360 / nG; bt.style.setProperty('--a', a + 'deg'); ring.appendChild(bt); });
        gl.appendChild(wl); wl.querySelector('.gm-hub b').textContent = nG;
      } else {
        var tr = d.createElement('div'); tr.className = 'gm-tree'; tr.innerHTML = '<div class="gm-root"><i>' + ic(I.doc, 20) + '</i><b>' + esc(title) + '</b></div><div class="gm-br"></div>';
        var br = tr.querySelector('.gm-br'); btns.forEach(function (bt) { br.appendChild(bt); }); gl.appendChild(tr);
      }
      gl.appendChild(nav);
      var openM = function (i) {
        curM = (i + nG) % nG;
        guide.forEach(function (g, j) { g.hidden = j !== curM; });
        btns.forEach(function (x, j) { x.classList.toggle('on', j === curM); x.classList.toggle('done', j < curM); });
        var pn = guide[curM]; pn.classList.remove('v2-pin'); void pn.offsetWidth; pn.classList.add('v2-pin');
        nav.querySelector('.gm-c').textContent = (curM + 1) + ' / ' + nG;
        if (GM === 'cycle') ring.style.setProperty('--rot', (-curM * 360 / nG) + 'deg');
      };
      var gbk = d.createElement('div'); gbk.className = 'gm-back'; gbk.innerHTML = '<button type="button" class="gm-bk">← All topics</button><b class="gm-bt"></b><span class="gm-bn"><button type="button" class="gm-bp" aria-label="Previous topic">←</button><button type="button" class="gm-bx" aria-label="Next topic">→</button></span>'; gp.insertBefore(gbk, gp.firstChild);
      var closeT = function () { gbox.classList.remove('gm-open'); scrollTo({ top: gl.getBoundingClientRect().top + scrollY - 110, behavior: 'smooth' }); };
      var openT = function (i) { openM(i); gbox.classList.add('gm-open'); gbk.querySelector('.gm-bt').textContent = (curM + 1) + ' / ' + nG + ' · ' + btns[curM].textContent.replace(/^\s*\d+\s*/, '').replace(/[→›]\s*$/, '').trim(); scrollTo({ top: gp.getBoundingClientRect().top + scrollY - 100, behavior: 'smooth' }); };
      gbk.querySelector('.gm-bk').onclick = closeT; gbk.querySelector('.gm-bp').onclick = function () { openT(curM - 1); }; gbk.querySelector('.gm-bx').onclick = function () { openT(curM + 1); };
      btns.forEach(function (bt, i) { bt.onclick = function (e) { e.stopImmediatePropagation(); openT(i); }; });
      nav.querySelector('.gm-p').onclick = function () { openM(curM - 1); };
      nav.querySelector('.gm-n').onclick = function () { openM(curM + 1); };
      show = function (i) { openM(i); };
      openM(0);
      // reading on: when the open topic ends, the next one opens below it, one by one
      var shownTo = 0, rq = 0, lastRv = 0;
      var baseOpen = openM; openM = function (i) { baseOpen(i); shownTo = curM; };
      addEventListener('scroll', function () {
        if (rq) return; rq = requestAnimationFrame(function () {
          rq = 0; if (shownTo >= nG - 1 || Date.now() - lastRv < 650) { setTimeout(function () { dispatchEvent(new Event('scroll')); }, 700); return; }
          var last = guide[shownTo]; if (!last || last.hidden) return;
          var r = last.getBoundingClientRect(), gr = gbox.getBoundingClientRect(); if (!r.height || r.bottom > innerHeight * 0.92 || gr.bottom < -innerHeight * 0.5 || gr.top > innerHeight) return;
          lastRv = Date.now(); shownTo++; var nx = guide[shownTo]; nx.hidden = false; nx.classList.remove('v2-pin'); void nx.offsetWidth; nx.classList.add('v2-pin', 'v2-next');
          btns.forEach(function (x, j) { x.classList.toggle('on', j === shownTo); x.classList.toggle('done', j < shownTo); });
          nav.querySelector('.gm-c').textContent = (shownTo + 1) + ' / ' + nG;
        });
      }, { passive: true });
    }
    /* scroll guides: the topic list turns into a wheel; it rotates as you read and the topic in front changes */
    if (gbox.classList.contains('v2-gscroll') && btns.length >= 3) (function () {
      gbox.classList.add('gw-on'); gl.style.setProperty('--gn', btns.length);
      var FLY = {
        plane: '<path d="M12 2c.9 0 1.5 1.1 1.5 2.6V9l7.5 4.4v2l-7.5-2.3v4.6l2.2 1.7V21L12 20l-3.7 1v-1.6l2.2-1.7v-4.6L3 15.4v-2L10.5 9V4.6C10.5 3.1 11.1 2 12 2z"/>',
        rocket: '<path d="M12 1.8c2.9 2.2 4.3 5.6 4.3 9.4v4.3l2.2 2.4v2.4l-3.6-1.5h-5.8l-3.6 1.5v-2.4l2.2-2.4v-4.3c0-3.8 1.4-7.2 4.3-9.4z"/><circle cx="12" cy="9.5" r="1.9" fill="#fff"/><path class="fl" d="M10.3 19.6h3.4L12 23.2z"/>',
        car: '<path d="M8.2 3.5h7.6c1.3 0 2.3 1 2.4 2.3l.6 12.6c.1 1.4-1 2.6-2.4 2.6H7.6c-1.4 0-2.5-1.2-2.4-2.6l.6-12.6c.1-1.3 1.1-2.3 2.4-2.3z"/><path d="M8.6 7.6h6.8l-.8 3.2H9.4zM9.2 15.4h5.6l.7 2.4H8.5z" fill="#fff" opacity=".9"/><rect x="3.6" y="6" width="1.6" height="3.4" rx=".8"/><rect x="18.8" y="6" width="1.6" height="3.4" rx=".8"/><rect x="3.6" y="14.5" width="1.6" height="3.4" rx=".8"/><rect x="18.8" y="14.5" width="1.6" height="3.4" rx=".8"/>',
        paper: '<path d="M12 1.5l8.5 19.5-8.5-4.2L3.5 21z"/><path d="M12 1.5v15.3" stroke="#fff" stroke-width="1.1" fill="none" opacity=".8"/>',
        heli: '<rect x="1.5" y="7.6" width="21" height="1.4" rx=".7"/><ellipse cx="12" cy="11.5" rx="4" ry="5.2"/><rect x="11.2" y="15.5" width="1.6" height="7" rx=".8"/><rect x="9" y="21" width="6" height="1.4" rx=".7"/><circle cx="12" cy="8.3" r="1.3" fill="#fff"/>',
        boat: '<path d="M12 1.8c2.6 2.6 4 6.2 4 10.4v8.2c0 1-.8 1.8-1.8 1.8H9.8c-1 0-1.8-.8-1.8-1.8v-8.2c0-4.2 1.4-7.8 4-10.4z"/><rect x="10" y="10" width="4" height="5" rx="1" fill="#fff" opacity=".9"/>'
      };
      var path = location.pathname, ks = /golden-visa/.test(path) ? ['plane', 'paper', 'heli', 'plane'] : /business-setup|company|licen/.test(path) ? ['rocket', 'car', 'plane', 'rocket'] : ['car', 'paper', 'boat', 'rocket', 'heli', 'plane'];
      /* about half the pages keep the turning wheel; the others get a vehicle that flies between topics */
      var kind = (hsh >>> 4) % 2 === 0 ? 'wheel' : ks[(hsh >>> 6) % ks.length];
      gbox.classList.add('gwk-' + kind);
      var wd = d.createElement('div'); wd.setAttribute('aria-hidden', 'true');
      if (kind === 'wheel') {
        var tk = ''; for (var t = 0; t < 36; t++) tk += '<line x1="100" y1="' + (t % 3 ? 10 : 4) + '" x2="100" y2="20" transform="rotate(' + t * 10 + ' 100 100)"/>';
        var sp = ''; for (var t2 = 0; t2 < 8; t2++) sp += '<line class="sp" x1="100" y1="100" x2="100" y2="34" transform="rotate(' + t2 * 45 + ' 100 100)"/>';
        wd.className = 'gw-wheel';
        wd.innerHTML = '<svg viewBox="0 0 200 200"><circle class="rim" cx="100" cy="100" r="92"/><circle class="in" cx="100" cy="100" r="66"/>' + tk + sp + '<circle class="hub" cx="100" cy="100" r="16"/></svg><span class="gw-veh"></span>';
      } else {
        wd.className = 'gw-wheel gw-fly';
        wd.innerHTML = '<span class="gw-trk"></span><span class="gw-veh"><svg viewBox="0 0 24 24">' + FLY[kind] + '</svg><i class="gw-trail"></i></span>';
      }
      var cnt = d.createElement('div'); cnt.className = 'gw-count'; cnt.setAttribute('aria-hidden', 'true');
      var nv = d.createElement('div'); nv.className = 'gw-nav';
      nv.innerHTML = '<button type="button" class="gw-prev" aria-label="Previous topic"><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg></button><button type="button" class="gw-next" aria-label="Next topic"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>';
      gl.insertBefore(wd, gl.firstChild); gl.appendChild(cnt); gl.appendChild(nv);
      var veh = wd.querySelector('.gw-veh');
      function cur() { var a = 0; btns.forEach(function (x, j) { if (x.classList.contains('on')) a = j; }); return a; }
      nv.addEventListener('click', function (e) {
        var bt = e.target.closest('button'); if (!bt) return; e.preventDefault(); e.stopPropagation();
        var a = cur() + (bt.classList.contains('gw-next') ? 1 : -1); if (a < 0 || a >= btns.length) return;
        btns[a].click();
      });
      var la = -1;
      function upd() {
        var a = cur();
        nv.querySelector('.gw-prev').disabled = a === 0; nv.querySelector('.gw-next').disabled = a === btns.length - 1;
        if (a === la) return;
        var dir = la < 0 ? 0 : (a > la ? 1 : -1); la = a;
        gl.style.setProperty('--a', a);
        btns.forEach(function (x, j) { var o = j - a; x.style.setProperty('--o', o); x.style.setProperty('--ao', Math.abs(o)); x.setAttribute('data-far', Math.abs(o) > 2 ? '1' : '0'); x.classList.remove('gw-knock'); });
        cnt.innerHTML = '<b>' + String(a + 1).padStart(2, '0') + '</b><span>/ ' + String(btns.length).padStart(2, '0') + '</span>';
        if (dir) {
          /* the vehicle comes from the topic it left and lands on the new one, then taps it */
          veh.classList.remove('go'); veh.style.setProperty('--from', (-dir * 74) + 'px'); veh.style.setProperty('--rot', dir > 0 ? '180deg' : '0deg');
          void veh.offsetWidth; veh.classList.add('go');
          var btn = btns[a]; setTimeout(function () { btn.classList.add('gw-knock'); setTimeout(function () { btn.classList.remove('gw-knock'); }, 420); }, 380);
        }
      }
      /* while reading, the vehicle drifts a little with the scroll and points the way you are going */
      var ly = scrollY, rt = 0;
      addEventListener('scroll', function () {
        var dy = scrollY - ly; ly = scrollY; if (!dy) return;
        veh.style.setProperty('--bob', Math.max(-10, Math.min(10, dy * .35)) + 'px');
        var gr = gbox.getBoundingClientRect(); if (gr.top < innerHeight && gr.bottom > 0) gl.style.setProperty('--sp', ((scrollY * .12) % 360).toFixed(1) + 'deg');
        if (!veh.classList.contains('go')) veh.style.setProperty('--rot', dy > 0 ? '180deg' : '0deg');
        clearTimeout(rt); rt = setTimeout(function () { veh.style.setProperty('--bob', '0px'); }, 260);
      }, { passive: true });
      veh.addEventListener('animationend', function () { veh.classList.remove('go'); });
      new MutationObserver(upd).observe(gl, { subtree: true, attributes: true, attributeFilter: ['class'] }); upd();
    })();
    d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.tc a'); if (!a) return; var tgt = d.getElementById(a.getAttribute('href').slice(1)); if (!tgt) return; guide.forEach(function (g, j) { if (g.contains(tgt)) show(j); }); }, true);
  }
  var G = gbox ? [gbox] : [];
  var MID = [
    [tools, [who, risk], [vs], process, [journey, dash], quote, G],
    [[who], tools, [journey, dash], process, [risk, vs], quote, G],
    [[risk, vs], tools, [who], [journey, dash], process, G, quote],
    [tools, process, [journey, dash], [who, risk, vs], G, quote],
    [[who, risk], [vs], [journey, dash], tools, process, quote, G],
    [process, [journey, dash], tools, [vs], [risk, who], quote, G]][V];
  var TOP = V === 2 ? [stats] : V === 5 ? [auth, stats] : [stats, auth];
  var mid = [].concat.apply([], MID); if (V === 2) mid.splice(2, 0, auth);
  /* older content sections get the same centred heading treatment */
  kids.forEach(function (c) {
    if (!c.matches || !c.matches('section.blc-sec') || c.matches('.blc-ctasec') || c.closest('.v2-guide')) return;
    var f = c.querySelector('.blc-flow') || c.querySelector('.blc-wrap'); if (!f) return;
    var first = f.firstElementChild; while (first && !/^H[1-4]$/.test(first.tagName) && first.textContent.trim() === '') first = first.nextElementSibling;
    if (!first || !/^H[2-4]$/.test(first.tagName)) return;
    c.classList.add('v2-old'); first.classList.add('v2-oh');
    var nx = first.nextElementSibling; if (nx && nx.tagName === 'P' && nx.textContent.length < 400) nx.classList.add('v2-op');
    [].forEach.call(f.querySelectorAll(':scope > h4, :scope > h5, :scope > p > strong:only-child'), function (h) { if (h.textContent.trim().length < 60 && /:\s*$|^step\s*\d/i.test(h.textContent.trim())) (h.tagName === 'STRONG' ? h.parentNode : h).classList.add('v2-sub'); });
  });
  var order = [hero].concat(kids.filter(function (c) { return c.matches && c.matches('.tc-inline-sec,.kp-sec,.hp-sec'); }), TOP, mid, faq, reviews, cta, tail);
  order.forEach(function (n) { page.appendChild(n); });
  b.classList.add('v2-on'); d.documentElement.classList.remove('v2-wait');
  (function () {
  /* 3D objects: visa card, passport, flower */
  function obj3d(t) {
    if (t === 'card') return '<div class="o3 o3-card" aria-hidden="true"><div class="o3-in"><div class="o3-f"><span class="o3-chip"></span><b>UAE RESIDENCE</b><i>VISA · 10 YEARS</i><em></em><small>BRIGHTLINK</small></div><div class="o3-b"><span></span><span></span><span></span></div></div></div>';
    if (t === 'book') return '<div class="o3 o3-book" aria-hidden="true"><div class="o3-in"><div class="o3-cv"><span class="o3-emb"></span><b>PASSPORT</b></div><div class="o3-pg"><i></i><i></i><i></i><em>✓</em></div><div class="o3-sp"></div></div></div>';
    if (t === 'tower') return '<div class="o3 o3-tower" aria-hidden="true"><div class="o3-in"><i class="t1"></i><i class="t2"></i><i class="t3"></i><i class="t4"></i><b></b><em>DUBAI</em></div></div>';
    if (t === 'house') return '<div class="o3 o3-house" aria-hidden="true"><div class="o3-in"><i class="hw hw1"></i><i class="hw hw2"></i><i class="hr"></i><i class="hd"></i><i class="hwin"></i><b class="hkey">AED</b></div></div>';
    if (t === 'coins') return '<div class="o3 o3-coins" aria-hidden="true"><div class="o3-in">' + [0, 1, 2, 3, 4].map(function (k) { return '<i style="--k:' + k + '"></i>'; }).join('') + '<b>AED</b></div></div>';
    if (t === 'globe') return '<div class="o3 o3-globe" aria-hidden="true"><div class="o3-in"><b></b>' + [0, 1, 2, 3, 4, 5].map(function (k) { return '<i style="--r:' + (k * 30) + 'deg"></i>'; }).join('') + '<u></u><u class="u2"></u><em>✈</em></div></div>';
    if (t === 'shield') return '<div class="o3 o3-shield" aria-hidden="true"><div class="o3-in"><i class="sd sd1"></i><i class="sd sd2"></i><i class="sd sd3"></i><b>✓</b></div></div>';
    if (t === 'case') return '<div class="o3 o3-case" aria-hidden="true"><div class="o3-in"><i class="cs-h"></i><i class="cs-b"></i><i class="cs-l"></i><i class="cs-c c1"></i><i class="cs-c c2"></i><em>BRIGHTLINK</em></div></div>';
    if (t === 'stamp') return '<div class="o3 o3-stamp" aria-hidden="true"><div class="o3-in"><i class="st-pp"></i><b class="st-ink">APPROVED</b><i class="st-k"></i><i class="st-n"></i><i class="st-bs"></i></div></div>';
    if (t === 'key') return '<div class="o3 o3-key" aria-hidden="true"><div class="o3-in"><i class="ky-r"></i><i class="ky-s"></i><i class="ky-t t1"></i><i class="ky-t t2"></i><b>LICENCE</b></div></div>';
    if (t === 'calc') return '<div class="o3 o3-calc" aria-hidden="true"><div class="o3-in"><div class="cl"><span class="cl-s">AED 0.00</span><div class="cl-k">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (k) { return '<i' + (k === 11 ? ' class="eq"' : '') + '></i>'; }).join('') + '</div></div></div></div>';
    if (t === 'scale') return '<div class="o3 o3-scale" aria-hidden="true"><div class="o3-in"><i class="sc-p"></i><i class="sc-base"></i><div class="sc-bm"><span class="sc-pan l"></span><span class="sc-pan r"></span></div><b></b></div></div>';
    return '<div class="o3 o3-flower" aria-hidden="true"><div class="o3-in">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return '<i style="--r:' + (k * 45) + 'deg"></i>'; }).join('') + '<b></b></div></div>';
  }
  /* pick objects by what the page is about, so pages differ */
  var PT = (title + ' ' + p).toLowerCase(), O3 = [];
  if (/propert|real estate|off-plan|mortgag|apartment|villa|resale|inherit/.test(PT)) O3.push('house');
  if (/family|dependent|spouse|child|parent|sponsor/.test(PT)) O3.push('flower');
  if (/attest|document|translat|notar|certificate|passport|degree|mofa|mea/.test(PT)) O3.push('book');
  if (/visa|golden|residen|permit|emirates id|green/.test(PT)) O3.push('card');
  if (/licen|company|business|setup|formation|liquidat|amend|trade|free zone|mainland|office/.test(PT)) O3.push('house');
  if (/tax|vat|audit|account|book-?keep|payroll|excise|financ|cost|fee|price/.test(PT)) O3.push('calc');
  if (/legal|law|poa|power of attorney|notar|court|contract|liquidat|dispute|aml|complian/.test(PT)) O3.push('scale');
  if (/attest|legaliz|mofa|mea|apostille|approv|certific|stamp/.test(PT)) O3.push('stamp');
  if (/licen|renew|setup|formation|trade|start/.test(PT)) O3.push('key');
  if (/company|business|office|investor|partner|bank|corporate|employ|job|manager/.test(PT)) O3.push('case');
  if (/visa|golden|travel|abroad|global|international|nomad|tourist|entry|translat/.test(PT)) O3.push('globe');
  if (/insur|protect|secur|safe|aml|complian|health|medical/.test(PT)) O3.push('shield');
  if (/dubai/.test(PT)) O3.unshift('tower');
  // unique per page: the same topic still starts with a different object
  O3 = O3.filter(function (k, i) { return O3.indexOf(k) === i; });
  var ALL3 = ['globe', 'shield', 'case', 'stamp', 'key', 'calc', 'scale', 'card', 'book', 'flower', 'house'];
  for (var a3 = 0; O3.length < 5; a3++) { var k3 = ALL3[(hsh + a3 * 3) % ALL3.length]; if (O3.indexOf(k3) < 0) O3.push(k3); }
  if (O3[0] !== 'tower') { var sh3 = hsh % O3.length; O3 = O3.slice(sh3).concat(O3.slice(0, sh3)); }
  var o3i = 0;
  [].forEach.call(d.querySelectorAll('.bl-page > section.v2-old, .bl-page > section.blc-sec'), function (sx) {
    if (sx.querySelector('.o3,.kt-faq,.v2-split,.tsw,.bx-wheel') || sx.closest('.v2-guide') || sx.matches('.blc-ctasec')) return;
    var h = sx.querySelector('.blc-wrap > h2, .blc-flow > h2'); if (!h || sx.offsetHeight < 300) return;
    sx.classList.add('has-o3'); h.insertAdjacentHTML('beforebegin', obj3d(O3[o3i++ % O3.length]));
  });
  if ('IntersectionObserver' in window) { var fbo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('bloom'); fbo.unobserve(e.target); } }); }, { threshold: .4 }); setTimeout(function () { [].forEach.call(d.querySelectorAll('.o3-flower'), function (f) { fbo.observe(f); }); }, 0); }
  [].forEach.call(d.querySelectorAll('.blc-wrap:has(>.kt-faq)'), function (w) { if (!w.querySelector('.o3')) { w.classList.add('faq-o3'); w.insertAdjacentHTML('afterbegin', obj3d(O3[(o3i + 1) % O3.length])); } });
  /* line drawings behind sections that draw themselves as you scroll; each page style has its own set */
  var DR = [
    '<path d="M0 60 H260 L300 30 H700"/><path d="M640 18 L700 30 L640 42"/>',
    '<path d="M0 50 C160 10 300 90 460 50 S620 20 700 40"/>',
    '<path d="M0 40 H220 V70 H480 V30 H700"/><path d="M660 20 L700 30 L660 40"/>',
    '<path d="M0 70 L140 50 L260 60 L380 30 L520 44 L700 14"/><path d="M660 10 L700 14 L672 40"/>',
    '<path d="M0 30 H700"/><path d="M0 60 H520"/><path d="M660 18 L700 30 L660 42"/>',
    '<path d="M0 64 Q175 20 350 52 T700 30"/>'];
  var drw = DR[V], dq2 = 0, drs = [];
  /* measure every section first, then add the drawings: one layout pass instead of one per section */
  var secsAll = [].slice.call(d.querySelectorAll('.bl-page > section')), hts = secsAll.map(function (sx) { return sx.offsetHeight; });
  secsAll.forEach(function (sx, k) {
    if (sx.matches('.sh-hero,.v2-stats,.v2-auth,.blc-ctasec,.v2-dash,.v2-jr') || hts[k] < 320 || (k + V) % 2) return;
    sx.classList.add('has-draw'); sx.insertAdjacentHTML('afterbegin', '<svg class="bg-draw" viewBox="0 0 700 90" preserveAspectRatio="none" aria-hidden="true">' + drw + '</svg>');
    drs.push(sx);
  });
  [].forEach.call(d.querySelectorAll('.bg-draw *'), function (e) { e.setAttribute('pathLength', '100'); });
  function dru() { dq2 = 0; var vh = innerHeight; drs.forEach(function (sx) { var r = sx.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; sx.style.setProperty('--dp', Math.max(0, Math.min(1, (vh - r.top) / (vh * .9))).toFixed(3)); }); }
  addEventListener('scroll', function () { if (!dq2) dq2 = requestAnimationFrame(dru); }, { passive: true }); requestAnimationFrame(function () { dru(); });
  /* drifting leaves and petals in a few sections */
  var LF = ['🍃', '🌸', '🍂', '🌿'];
  [].forEach.call(d.querySelectorAll('.bl-page > section'), function (sx, k) {
    if (true || sx.matches('.sh-hero,.v2-stats,.v2-auth,.blc-ctasec') || sx.offsetHeight < 260) return;
    var f = d.createElement('div'); f.className = 'lf-fall'; f.setAttribute('aria-hidden', 'true');
    for (var q = 0; q < 6; q++) f.insertAdjacentHTML('beforeend', '<i class="lf' + ((q + k) % 3) + '" style="--x:' + (8 + q * 16 + (hsh % 7)) + '%;--t:' + (9 + (q * 3) % 7) + 's;--dl:' + (q * 1.7).toFixed(1) + 's"></i>');
    sx.classList.add('has-lf'); sx.insertBefore(f, sx.firstChild);
  });
  /* plain lists in topics become a wired tree with current running along it */
  /* "Step 1: … / Step 2: …" paragraphs with lists become an animated numbered path */
  [].forEach.call(d.querySelectorAll('.blc-flow, .blc-edit-b, .blc-wrap'), function (f) {
    var kids = [].slice.call(f.children), steps = [], cur = null;
    kids.forEach(function (c) {
      var t = (c.textContent || '').trim(), m = /^step\s*(\d+)\s*[:.\-–]\s*(.+)$/i.exec(t);
      if (m && /^(P|H3|H4|H5)$/.test(c.tagName) && t.length < 90) { cur = { n: m[1], t: m[2], el: c, body: [] }; steps.push(cur); }
      else if (cur && /^(UL|OL|P)$/.test(c.tagName) && !/^step\s*\d/i.test(t)) cur.body.push(c);
      else cur = null;
    });
    if (steps.length < 3) return;
    var box = d.createElement('ol'); box.className = 'stp-path';
    steps.forEach(function (st) {
      var li = d.createElement('li');
      li.innerHTML = '<span class="stp-n"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle class="stp-r" cx="22" cy="22" r="19" pathLength="100"/></svg><b>' + st.n + '</b></span><div class="stp-c"><h4>' + esc(st.t) + '</h4></div>';
      var c = li.querySelector('.stp-c'); st.body.forEach(function (b2) { b2.classList.remove('leaf-list', 'wire-tree'); c.appendChild(b2); });
      box.appendChild(li);
    });
    f.insertBefore(box, steps[0].el); steps.forEach(function (st) { st.el.remove(); });
    var lis = [].slice.call(box.children), sq = 0;
    function su() { sq = 0; var mk = innerHeight * .6; lis.forEach(function (li) { var r = li.getBoundingClientRect(), k = Math.max(0, Math.min(1, (mk - r.top) / Math.max(60, r.height))); li.style.setProperty('--sp', (k * 100).toFixed(1)); li.classList.toggle('on', k > 0 && k < 1); li.classList.toggle('done', k >= 1); }); var br = box.getBoundingClientRect(); box.style.setProperty('--bp', Math.max(0, Math.min(1, (mk - br.top) / br.height)).toFixed(3)); }
    addEventListener('scroll', function () { if (!sq) sq = requestAnimationFrame(su); }, { passive: true }); su();
  });
  /* numbers pop and count up as they scroll into view */
  if ('IntersectionObserver' in window) {
    var nio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; var el = e.target; nio.unobserve(el); el.classList.add('num-in'); var b2 = el.querySelector('b') || el, t0 = (b2.textContent || '').trim(), n0 = parseInt(t0, 10); if (!isNaN(n0) && n0 > 1 && n0 < 100 && /^\d+$/.test(t0)) { var k = 0, pad = t0.length; var iv = setInterval(function () { k++; b2.textContent = String(k).padStart(pad, '0'); if (k >= n0) clearInterval(iv); }, Math.max(30, 400 / n0)); } }); }, { threshold: .6 });
    [].forEach.call(d.querySelectorAll('.kt-tab i, .tl-n, .stp-n, .ph-c, .jr-n, .leaf-list>li, .blc-card-n, .wh-dots i'), function (el, i) { el.style.setProperty('--ni', (i % 6) * 70 + 'ms'); nio.observe(el); });
  }
  var lsi = 0;
  [].forEach.call(d.querySelectorAll('.v2-pane ul, .tsw-card > ul, .v2-old .blc-flow > ul'), function (u) {
    if (u.parentNode.closest('li') || u.closest('.stp-path') || u.children.length < 2 || u.closest('.kt-faq,.v2-gl,.gm-br,.blc-doccheck,.v2-pager,.lb-grid,.lb-note') || u.matches('.dc-list') || u.querySelector('input')) return;
    u.classList.add(u.children.length > 9 ? 'leaf-list' : ['wire-tree', 'leaf-list'][lsi++ % 2]);
  });
  if ('IntersectionObserver' in window) { var llo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('ls-in'); llo.unobserve(e.target); } }); }, { threshold: .15 }); [].forEach.call(d.querySelectorAll('.wire-tree,.leaf-list'), function (u) { llo.observe(u); }); }
  /* leaves drift with the scroll too */
  /* (the leaves no longer drift with the scroll: moving a page-wide value every frame made scrolling heavy) */
  /* "still have questions" rows always end with clear, animated buttons */
  [].forEach.call(d.querySelectorAll('h2,h3,h4,h5,p,strong,b'), function (el) {
    var t = (el.textContent || '').trim(); if (t.length > 60 || !/still have (any )?questions|any questions\?|need help\?/i.test(t)) return;
    var box = el.closest('.ask-strip,.blc-cols,.blc-col,.blc-card') || el.parentNode; if (box.closest('.ask-strip')) box = box.closest('.ask-strip');
    if (box.querySelector('.ask-btns')) return;
    [].forEach.call(box.querySelectorAll('.blc-btns,a.blc-btn'), function (x) { x.remove(); });
    box.classList.add('ask-strip', 'ask-x');
    box.insertAdjacentHTML('beforeend', '<div class="ask-btns"><a class="ask-wa" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, I have a question about ' + title + '.') + '"><i>' + waic(16) + '</i>Ask on WhatsApp</a><a class="ask-call" href="tel:+971566556645"><i>' + ic('M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z', 16) + '</i>Call +971 56 655 6645</a><a class="ask-mail ask-apply" href="/portal/apply?service=' + encodeURIComponent((location.pathname.match(/([^\/]+)\/?$/) || [])[1] || '') + '"><i>' + ic('M5 12h14M13 6l6 6-6 6', 16) + '</i>Apply now</a></div>');
    if (!box.querySelector('.ask-ph')) (el.closest('.blc-col') || el.parentNode).insertAdjacentHTML('afterbegin', '<img class="ask-ph" src="/blc/img/' + (/golden/i.test(location.pathname) ? 'p-goldenvisa' : 'p-support') + '.webp" alt="" width="160" height="180" loading="lazy">');
  });

  })();

  /* "On this page" rail rebuilt from the final section order: rings fill as each section is read */
  var RAIL = [];
  (function () {
    var rail = d.querySelector('nav.tc'); if (!rail) return;
    var skip = '.sh-hero,.v2-stats,.v2-auth,.tc-inline-sec,.blc-cta-s,.blc-dir';
    order.forEach(function (sx) {
      if (!sx || !sx.matches || sx.matches(skip)) return;
      var h = sx.querySelector('.v2-head h2') || [].filter.call(sx.querySelectorAll('h2,h3'), function (x) { return !x.closest('[hidden],.v2-pane,.rv-card'); })[0];
      var t = h ? h.textContent : sx.matches('.rv-sec') ? 'Client reviews' : ''; t = t.replace(/\s+/g, ' ').replace(/[:：]\s*$/, '').trim(); if (!t) return;
      if (t.length > 46) t = t.slice(0, 44).replace(/\s\S*$/, '') + '…';
      if (!sx.id) sx.id = 'p-' + (RAIL.length + 1); RAIL.push({ s: sx, t: t });
    });
    if (RAIL.length < 3) return;
    /* the list follows the order of the sections on the page */
    RAIL.sort(function (a, b) { return a.s.compareDocumentPosition(b.s) & 4 ? -1 : 1; });
    rail.innerHTML = '<span class="tc-k">On this page</span><ol class="rr">' + RAIL.map(function (r, i) { return '<li><a href="#' + r.s.id + '"><i><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="rr-f" cx="18" cy="18" r="15" pathLength="100"/></svg><b>' + (i < 9 ? '0' : '') + (i + 1) + '</b></i><span>' + esc(r.t) + '</span></a><em class="rr-l"></em></li>'; }).join('') + '</ol>';
    rail.classList.add('v2-rail');
    var lis = [].slice.call(rail.querySelectorAll('li'));
    function upd() {
      /* ticks go strictly in order: every section above the one you are reading is done, the current one fills its ring, the rest wait */
      var vh = innerHeight, mid = vh * .5, cur = -1, qs = RAIL.map(function (r) { return r.s.getBoundingClientRect(); });
      qs.forEach(function (q, i) { if (q.height && q.top < mid) cur = i; });
      if (cur >= 0 && qs[cur].bottom < mid && cur === qs.length - 1) cur = qs.length; /* read past the last one */
      lis.forEach(function (li, i) {
        var pr = i < cur ? 1 : i > cur ? 0 : Math.max(0, Math.min(1, (mid - qs[i].top) / Math.max(1, qs[i].height)));
        var v = (pr * 100).toFixed(1); if (li.__rp !== v) { li.__rp = v; li.style.setProperty('--rp', v); }
        li.classList.toggle('done', i < cur); li.classList.toggle('on', i === cur);
      });
      /* the rail steps aside over the footer and at the very top, so it never covers the logo or text */
      var ft = d.querySelector('footer'); rail.classList.toggle('rr-hide', !!(ft && ft.getBoundingClientRect().top < vh * .92) || scrollY < vh * .4);
    }
    var rq = 0; addEventListener('scroll', function () { if (!rq) rq = requestAnimationFrame(function () { rq = 0; upd(); }); }, { passive: true }); requestAnimationFrame(function () { upd(); });
    rail.addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a) return; e.preventDefault(); e.stopPropagation(); var t = d.getElementById(a.getAttribute('href').slice(1)); if (t) scrollTo({ top: t.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' }); }, true);
  })();

  /* sticky split: heading stays on the left while the numbered steps scroll on the right */
  [].forEach.call(page.querySelectorAll('.tl-list:not(.tl-zig)'), function (tl) {
    var f = tl.parentNode, sx = tl.closest('section'); if (!sx || sx.closest('.v2-guide') || !f) return;
    var h = [].filter.call(f.children, function (x) { return /^H[23]$/.test(x.tagName); })[0]; if (!h || h.compareDocumentPosition(tl) & 2) return;
    var sp = d.createElement('div'); sp.className = 'v2-split'; var L = d.createElement('div'); L.className = 'v2-sl'; var R = d.createElement('div'); R.className = 'v2-sr';
    f.insertBefore(sp, h); var n = h, lc = 0; while (n && n !== tl) { var nx = n.nextSibling; if (n === h || (n.nodeType === 1 && n.tagName === 'P' && lc < 2 && R.childNodes.length === 0) || (n.nodeType !== 1 && R.childNodes.length === 0)) { if (n.nodeType === 1 && n !== h) lc++; L.appendChild(n); } else R.appendChild(n); n = nx; }
    R.appendChild(tl); while (sp.nextSibling) R.appendChild(sp.nextSibling);
    L.insertAdjacentHTML('beforeend', '<div class="v2-slm"><b class="v2-sln">01</b><span>of ' + tl.querySelectorAll('.tl-item').length + ' steps</span><a class="v2-btn" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, I have a question about ' + title + '.') + '">Ask an advisor <span>→</span></a></div>');
    sp.appendChild(L); sp.appendChild(R); sx.classList.add('v2-hasplit');
  });

  /* scroll motion: cards rise in with a 3D tilt */
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var REV = '.jr-steps li,.v2-who-g article,.v2-rt li,.v2-stats .v2-in>div,.sh-tiles>div,.tl-item,.rt-cond li,.bk-ps button,.gv-ps button,.pk-card,.sv-qs li,.kt-step,.blc-card,.blc-step,.v2-gl button,.rv-card,.rv-side,.blc-accs>*,.sv-tool .sv-opts>*,.sv-need-g>*,.blc-dir a,.blc-pcards>*,.v2-risk .v2-rk,.blc-cols>.blc-col,.v2-pane table';
  if (!RM && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { var bt = es.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; }); bt.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; }); var per = new Map(); bt.forEach(function (el) { var p = el.parentNode, k = per.get(p) || 0; per.set(p, k + 1); el.style.setProperty('--d', Math.min(k, 6) * 45 + 'ms'); el.classList.add('v2-in-v'); io.unobserve(el); }); }, { rootMargin: '0px 0px 18% 0px' });
    [].forEach.call(page.querySelectorAll(REV), function (el, i) {
      var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) return;
      if (r.height > innerHeight * .55 || el.matches('.kt-fl,.kt-fp')) return;
      var sib = el.parentNode ? [].indexOf.call(el.parentNode.children, el) : i;
      el.classList.add('v2-rv', 'v2-fly', [['fl-l', 'fl-u', 'fl-r', 'fl-f'][sib % 4], 'fl-f', 'fl-z', sib % 2 ? 'fl-r' : 'fl-l', 'fl-u', 'fl-s'][V]); el.style.setProperty('--d', (sib % 4) * 45 + 'ms'); io.observe(el);
    });
  }

  /* process timelines take a different form per page style */
  var PM = ['vert', 'phase', 'cards', 'zig', 'phase', 'cards'][V];
  function stTitle(it, i) { var h = it.querySelector('h3,h4,h5,strong'); var t = h ? h.textContent : (it.textContent || ''); t = t.replace(/\s+/g, ' ').replace(/^(step\s*\d+[:.\-–]?\s*)/i, '').trim(); if (!h) t = t.split(' ').slice(0, 5).join(' '); return t.length > 48 ? t.slice(0, 46).replace(/\s\S*$/, '') + '…' : t; }
  function autoRun(root, n, show) {
    var cur = 0, timer = null, hold = false, seen = false;
    function next() { if (!hold && seen) show((cur + 1) % n); }
    function arm() { clearInterval(timer); timer = setInterval(next, 4800); }
    root.addEventListener('mouseenter', function () { hold = true; root.classList.add('hold'); });
    root.addEventListener('mouseleave', function () { hold = false; root.classList.remove('hold'); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; root.classList.toggle('run', seen); }, { threshold: .35 }).observe(root);
    arm(); return function (i) { cur = i; arm(); };
  }
  [].slice.call(page.querySelectorAll('.tl-list')).forEach(function (tl) {
    var items = [].slice.call(tl.children).filter(function (c) { return c.classList.contains('tl-item'); }), n = items.length;
    if (n < 3) return;
    // live timeline (road or metro) when the kit offers it
    if (window.blcReal && n <= 10 && !tl.closest('.rtl')) {
      var dat = items.map(function (it, i) { var b0 = (it.querySelector('.tl-b') || it).cloneNode(true); var h = b0.querySelector('h3,h4,h5'); if (h) h.remove(); [].forEach.call(b0.querySelectorAll('.tl-n'), function (x) { x.remove(); }); return { t: stTitle(it, i), h: b0.innerHTML }; });
      window.blcReal(tl, dat, ['road', 'metro'][(hsh >> 3) % 2]); return;
    }
    if (PM === 'zig') { tl.classList.add('tl-zig'); return; }
    if (PM === 'vert') return;
    var titles = items.map(stTitle), bodies = items.map(function (it) { var b0 = it.querySelector('.tl-b') || it; var h = b0.querySelector('h3,h4,h5'); if (h && h.parentNode === b0) h.remove(); return b0; });
    var box = d.createElement('div');
    if (PM === 'phase') {
      box.className = 'tl-ph';
      box.innerHTML = '<div class="ph-rail"><div class="ph-track"><div class="ph-line"><i></i></div>' + titles.map(function (t, i) { return '<button type="button" class="ph-dot"><span class="ph-c"><em>' + (i + 1) + '</em></span><b>' + esc(t) + '</b></button>'; }).join('') + '</div></div>' +
        '<div class="ph-card"><div class="ph-hd"><span class="ph-k"></span><span class="ph-big"></span></div><h3 class="ph-t"></h3><div class="ph-b"></div><div class="ph-ft"><button type="button" class="ph-p" aria-label="Previous step">←</button><div class="ph-prog"><i></i></div><button type="button" class="ph-n" aria-label="Next step">→</button></div></div>';
      var dots = [].slice.call(box.querySelectorAll('.ph-dot')), card = box.querySelector('.ph-card'), pb = box.querySelector('.ph-b'), go;
      var showP = function (i) {
        dots.forEach(function (x, j) { x.classList.toggle('on', j === i); x.classList.toggle('done', j < i); });
        box.querySelector('.ph-line i').style.width = (n > 1 ? i / (n - 1) * 100 : 0) + '%';
        box.querySelector('.ph-k').textContent = 'Step ' + (i + 1) + ' of ' + n; box.querySelector('.ph-big').textContent = (i < 9 ? '0' : '') + (i + 1);
        box.querySelector('.ph-t').textContent = titles[i];
        pb.innerHTML = ''; [].slice.call(bodies[i].childNodes).forEach(function (c) { pb.appendChild(c.cloneNode(true)); }); [].forEach.call(pb.querySelectorAll('*'), function (x) { x.classList.remove('blc-anim', 'm3', 'm3-in', 'v2-rv', 'v2-fly', 'mw-h', 'blc-in'); x.removeAttribute('style'); });
        card.classList.remove('ph-in'); void card.offsetWidth; card.classList.add('ph-in');
        var rail = box.querySelector('.ph-rail'), dt = dots[i]; if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: dt.offsetLeft - rail.clientWidth / 2 + dt.offsetWidth / 2, behavior: 'smooth' });
        go && go(i);
      };
      dots.forEach(function (x, i) { x.addEventListener('click', function () { showP(i); }); });
      box.querySelector('.ph-p').addEventListener('click', function () { var i = dots.findIndex(function (x) { return x.classList.contains('on'); }); showP((i - 1 + n) % n); });
      box.querySelector('.ph-n').addEventListener('click', function () { var i = dots.findIndex(function (x) { return x.classList.contains('on'); }); showP((i + 1) % n); });
      tl.parentNode.replaceChild(box, tl); go = autoRun(box, n, showP); showP(0);
    } else {
      box.className = 'tl-cards';
      box.innerHTML = '<div class="tc-line"><i></i><b></b></div><div class="tc-row">' + items.map(function (it, i) {
        var txt = (bodies[i].textContent || '').replace(/\s+/g, ' ').trim();
        return '<article class="tc-card" tabindex="0"><span class="tc-ghost">' + (i < 9 ? '0' : '') + (i + 1) + '</span><div class="tc-top"><i>' + ic([I.chat, I.doc, I.biz, I.shield, I.clock, I.rocket, I.star, I.lock][i % 8], 20) + '</i><small>Step ' + (i < 9 ? '0' : '') + (i + 1) + '</small></div><h3>' + esc(titles[i]) + '</h3><p>' + esc(txt.length > 170 ? txt.slice(0, 166).replace(/\s\S*$/, '') + '…' : txt) + '</p><span class="tc-chip">' + ic(I.shield, 13) + (i === n - 1 ? 'Done and handed over' : 'Handled by your advisor') + '</span><span class="tc-bar"></span></article>';
      }).join('') + '</div><p class="tc-hint">Hover a step to focus it · moves on by itself</p>';
      var cards = [].slice.call(box.querySelectorAll('.tc-card')), row = box.querySelector('.tc-row'), goC;
      var showC = function (i) {
        cards.forEach(function (c, j) { c.classList.toggle('on', j === i); c.classList.toggle('done', j < i); });
        var c = cards[i], rr = row.getBoundingClientRect(), cr = c.getBoundingClientRect();
        if (row.scrollWidth > row.clientWidth + 4) row.scrollTo({ left: c.offsetLeft - row.clientWidth / 2 + c.offsetWidth / 2, behavior: 'smooth' });
        setTimeout(function () { var rr2 = box.getBoundingClientRect(), cr2 = c.getBoundingClientRect(), x = cr2.left - rr2.left + cr2.width / 2; box.querySelector('.tc-line i').style.width = x + 'px'; box.querySelector('.tc-line b').style.left = x + 'px'; }, row.scrollWidth > row.clientWidth + 4 ? 420 : 0);
        goC && goC(i);
      };
      cards.forEach(function (c, i) { c.addEventListener('mouseenter', function () { showC(i); }); c.addEventListener('click', function () { showC(i); }); c.addEventListener('focus', function () { showC(i); }); });
      row.addEventListener('scroll', function () { var c = cards.filter(function (x) { return x.classList.contains('on'); })[0]; if (!c) return; var rr2 = box.getBoundingClientRect(), cr2 = c.getBoundingClientRect(), x = Math.max(0, Math.min(rr2.width, cr2.left - rr2.left + cr2.width / 2)); box.querySelector('.tc-line i').style.width = x + 'px'; box.querySelector('.tc-line b').style.left = x + 'px'; }, { passive: true });
      tl.parentNode.replaceChild(box, tl); goC = autoRun(box, n, showC); showC(0);
      addEventListener('resize', function () { var i = cards.findIndex(function (x) { return x.classList.contains('on'); }); if (i > -1) showC(i); });
    }
  });

  /* timelines: the line fills as you scroll, passed steps turn into ticks */
  var tls = [].slice.call(page.querySelectorAll('.tl-list'));
  tls.forEach(function (tl) { if (!tl.querySelector('.tl-fill')) { var f = d.createElement('span'); f.className = 'tl-fill'; tl.appendChild(f); } });
  function tlUpd() {
    tls.forEach(function (tl) {
      if (!tl.offsetParent) return;
      var r = tl.getBoundingClientRect(), mark = innerHeight * 0.55, items = [].slice.call(tl.querySelectorAll('.tl-item'));
      var p = Math.max(0, Math.min(1, (mark - r.top) / Math.max(1, r.height)));
      tl.querySelector('.tl-fill').style.transform = 'scaleY(' + p + ')';
      items.forEach(function (it, ix) { var q = it.querySelector('.tl-n').getBoundingClientRect(), c = q.top + q.height / 2, ib = it.getBoundingClientRect(); it.classList.toggle('done', c < mark - 60); it.classList.toggle('on', c >= mark - 60 && c < mark + 80); it.style.setProperty('--tp', Math.max(0, Math.min(1, (mark - ib.top) / Math.max(1, ib.height))) * 100 + '%'); });
    });
  }
  /* the big "01 of N steps" counter beside a process follows whatever step widget sits next to it (list, road, metro, tabs, phases) */
  var splits = [].slice.call(page.querySelectorAll('.v2-split'));
  function slmUpd() {
    splits.forEach(function (sp) {
      var sn = sp.querySelector('.v2-sln'), R = sp.querySelector('.v2-sr'); if (!sn || !R) return;
      var sets = [['.rtl-card', 'now'], ['.ph-dot', 'on'], ['.kt-tab', 'on'], ['.tl-item', 'on']], k = -1, n = 0;
      for (var s = 0; s < sets.length && k < 0; s++) {
        var it = [].filter.call(R.querySelectorAll(sets[s][0]), function (x) { return x.offsetParent; }); if (!it.length) continue;
        n = it.length; it.forEach(function (x, i) { if (x.classList.contains(sets[s][1])) k = i; });
        if (k < 0 && sets[s][0] === '.tl-item') it.forEach(function (x, i) { if (x.classList.contains('done')) k = i; });
        if (k < 0) { var r = R.getBoundingClientRect(); k = r.bottom < innerHeight * .5 ? n - 1 : 0; }
      }
      if (k < 0) return;
      var txt = (k < 9 ? '0' : '') + (k + 1); if (sn.textContent !== txt) { sn.textContent = txt; sn.classList.remove('v2-tick'); void sn.offsetWidth; sn.classList.add('v2-tick'); }
      var lab = sn.nextElementSibling; if (lab && n && lab.tagName === 'SPAN' && /\d+/.test(lab.textContent)) lab.textContent = lab.textContent.replace(/\d+/, n);
    });
  }
  var tq = 0; addEventListener('scroll', function () { if (!tq) tq = requestAnimationFrame(function () { tq = 0; tlUpd(); slmUpd(); }); }, { passive: true });
  [].forEach.call(page.querySelectorAll('.v2-sr'), function (R) { R.addEventListener('click', function () { setTimeout(slmUpd, 60); }); });
  setTimeout(slmUpd, 400);
  addEventListener('resize', tlUpd); requestAnimationFrame(tlUpd);

  if (!RM) {
    /* quote form floats in 3D with the mouse */
    var form = hero.querySelector('.sh-form');
    if (form && matchMedia('(pointer: fine)').matches) {
      hero.addEventListener('mousemove', function (e) { var r = form.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; form.style.transform = 'perspective(1100px) rotateY(' + (x * 2.5).toFixed(2) + 'deg) rotateX(' + (-y * 2).toFixed(2) + 'deg)'; });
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
    /* quote form: spinning round stamp and a tilted badge */
    var fm = hero.querySelector('.sh-form');
    if (fm && !fm.querySelector('.sh-stamp')) {
      var STX = 'FREE QUOTE ✦ NO FEE ✦ ';
      fm.insertAdjacentHTML('beforeend', '<div class="sh-stamp" aria-hidden="true"><svg viewBox="0 0 100 100"><defs><path id="stp' + V + '" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0"/></defs><text><textPath href="#stp' + V + '" textLength="236" lengthAdjust="spacingAndGlyphs">' + STX + STX + '</textPath></text></svg><i>' + ic(I.shield, 18) + '</i></div>');
    }
    /* hero: floating 3D shapes that drift with mouse and scroll */
    if (!hero.querySelector('.sh-3d')) {
      var fl = document.createElement('div'); fl.className = 'sh-3d'; fl.setAttribute('aria-hidden', 'true');
      fl.innerHTML = '<i class="f-ring"></i><i class="f-cube"><b></b><b></b><b></b><b></b><b></b><b></b></i><i class="f-disc"></i><i class="f-dot"></i>';
      hero.insertBefore(fl, hero.firstChild);
      hero.addEventListener('mousemove', function (e) { var r = hero.getBoundingClientRect(); fl.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); fl.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
    }
    /* buttons: magnetic pull and light that follows the pointer */
    if (false) [].forEach.call(page.querySelectorAll('.sh-b1,.sh-b2,.v2-btn,.sh-next'), function (b) {
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; b.style.setProperty('--gx', x + 'px'); b.style.setProperty('--gy', y + 'px'); b.style.translate = ((x / r.width - .5) * 3).toFixed(1) + 'px ' + ((y / r.height - .5) * 2).toFixed(1) + 'px'; });
      b.addEventListener('mouseleave', function () { b.style.translate = ''; });
    });
    /* scroll depth: sections tip back in 3D as they enter and leave the screen */
    var dep = [].slice.call(page.querySelectorAll('.v2-stats>div,.v2-who-g article,.tl-item,.pk-card,.sh-tiles>div,.rv-card,.blc-ctasec>*'));
    dep.forEach(function (d) { d.classList.add('v2-dp'); });
    function depUpd() { var vh = innerHeight, w = []; dep.forEach(function (d) { var r = d.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return; var k = ((r.top + r.height / 2) / vh - .5) * 2; k = Math.max(-1, Math.min(1, k)).toFixed(2); if (d.__dk !== k) w.push([d, k]); }); w.forEach(function (x) { x[0].__dk = x[1]; x[0].style.setProperty('--dk', x[1]); }); }
    var dq = 0; addEventListener('scroll', function () { if (!dq) dq = requestAnimationFrame(function () { dq = 0; depUpd(); }); }, { passive: true }); requestAnimationFrame(function () { depUpd(); });
    /* safety: anything that should have flown in but was missed shows once it is on screen */
    var flyLeft = [].slice.call(page.querySelectorAll('.v2-fly:not(.v2-in-v)'));
    /* colour on scroll: the section in view lights up, page tint follows scroll progress */
    var secs = [].slice.call(page.children).filter(function (c) { return c.tagName === 'SECTION' && !c.matches('.sh-hero'); });
    secs.forEach(function (c) { c.classList.add('v2-glow'); });
    var lastSp = '';
    function litUpd() {
      /* read everything first, then write: no forced re-layout inside the loop */
      var vh = innerHeight, de = d.documentElement, sh = de.scrollHeight, sy = scrollY;
      var rr = risk.getBoundingClientRect();
      var lit = secs.map(function (c) { var r = c.getBoundingClientRect(); return r.top < vh * .6 && r.bottom > vh * .4; });
      var show = []; if (flyLeft.length) flyLeft = flyLeft.filter(function (e) { if (e.classList.contains('v2-in-v')) return false; var r = e.getBoundingClientRect(); if (r.height && r.top < vh * .95 && r.bottom > 0) { show.push(e); return false; } return true; });
      var sp = Math.min(1, sy / Math.max(1, sh - vh)).toFixed(2); if (sp !== lastSp) { lastSp = sp; var pb = d.querySelector('.blc-progress,#blc-progress'); if (pb) pb.style.setProperty('--sp', sp); }
      var kk = Math.max(0, Math.min(1, (vh - rr.top) / (vh * .9)));
      if (rr.bottom > -100 && rr.top < vh + 100) { risk.style.setProperty('--k', kk.toFixed(3)); var gb = risk.querySelector('.gg-n b'); if (gb) gb.textContent = Math.round(kk * 92) + '%'; var rb = risk.querySelector('.rg-c b'); if (rb) { var dl = Math.max(1, Math.round(30 * (1 - kk))); if (rb.textContent != dl) { rb.textContent = dl; var rs = rb.nextElementSibling; if (rs && /^days? left$/i.test(rs.textContent.trim())) rs.textContent = dl === 1 ? 'day left' : 'days left'; } } }
      secs.forEach(function (c, i) { if (lit[i] !== c.classList.contains('v2-lit')) c.classList.toggle('v2-lit', lit[i]); });
      show.forEach(function (e) { e.classList.add('v2-in-v'); });
    }
    var lq = 0; addEventListener('scroll', function () { if (!lq) lq = requestAnimationFrame(function () { lq = 0; litUpd(); }); }, { passive: true }); requestAnimationFrame(function () { litUpd(); });
    /* sections tip back into the page as they scroll away */
    var back = [].slice.call(page.children).filter(function (c) { return c.tagName === 'SECTION' && !c.matches('.sh-hero,.v2-stats,.v2-auth,.tc-inline-sec') && !c.querySelector('.kt-scroll.on,.v2-split'); });
    function backUpd() { var vh = innerHeight; var bs = back.map(function (c) { return c.getBoundingClientRect().bottom; }); back.forEach(function (c, i) { var bt = bs[i]; if (bt > vh * .55 || bt < -40) { if (c.style.transform) { c.style.transform = ''; c.style.opacity = ''; } return; } var k = Math.min(1, 1 - bt / (vh * .55)); c.style.transformOrigin = '50% 100%'; c.style.transform = 'perspective(1600px) rotateX(' + (k * 4).toFixed(2) + 'deg) scale(' + (1 - k * .03).toFixed(3) + ')'; c.style.opacity = (1 - k * .55).toFixed(3); }); }
    if (innerWidth > 900) { var bq = 0; addEventListener('scroll', function () { if (!bq) bq = requestAnimationFrame(function () { bq = 0; backUpd(); }); }, { passive: true }); }
    /* card grids: a line joins the cards and draws itself when it comes into view */
    if ('IntersectionObserver' in window) { var lo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('lk-in'); lo.unobserve(e.target); } }); }, { threshold: .3 });
      [].forEach.call(page.querySelectorAll('.v2-who-g,.pk-grid,.db-pts,.v2-rt ul'), function (g) { if (g.children.length > 1) { g.classList.add('v2-link'); lo.observe(g); } }); }
    /* light glare follows the pointer on cards */
    if (matchMedia('(pointer: fine)').matches) [].forEach.call(page.querySelectorAll('.v2-who-g article,.pk-card,.tl-body,.v2-stats>div,.blc-card,.v2-pane ul.blc-list>li,.rv-card'), function (c) {
      c.classList.add('v2-glr');
      c.addEventListener('mousemove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--lx', (e.clientX - r.left) + 'px'); c.style.setProperty('--ly', (e.clientY - r.top) + 'px'); });
    });
    /* hero tiles and who-cards follow the mouse slightly */
    [].forEach.call(page.querySelectorAll('.v2-who-g article,.sh-tiles>div,.pk-card,.v2-stats>div,.tl-body'), function (c) {
      c.addEventListener('mousemove', function (e) { var r = c.getBoundingClientRect(); c.style.transform = 'perspective(800px) rotateX(' + (((e.clientY - r.top) / r.height - .5) * -3).toFixed(2) + 'deg) rotateY(' + (((e.clientX - r.left) / r.width - .5) * 4).toFixed(2) + 'deg) translateY(-3px)'; });
      c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });
  }
})();
/* a map squeezed into a tall narrow strip reads badly: remove it and let the office details take the space */
(function () {
  function fixMaps() {
    [].forEach.call(document.querySelectorAll('.of-map'), function (m) {
      var r = m.getBoundingClientRect(); if (!r.width && !r.height) return;
      if (r.width < 300 || r.width < r.height * 0.8) { var g = m.closest('.of-grid'); if (g) g.classList.add('of-nomap'); m.remove(); }
    });
  }
  if (document.readyState === 'complete') setTimeout(fixMaps, 400); else addEventListener('load', function () { setTimeout(fixMaps, 400); });
  var t = 0; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fixMaps, 300); });
  // a topic opened later can reveal a map: check again on clicks
  document.addEventListener('click', function () { setTimeout(fixMaps, 600); }, true);
})();
/* images never stretch past their own size (no blur), and stay a calm size */
(function () {
  function fit(im) {
    if (!im.naturalWidth || im.closest('.o3,header,[class*=logo],.v2-auth,.sh-hero,.rv-sec,.bx-wheel,.bk-card')) return;
    var w = im.getBoundingClientRect().width;
    if (w > im.naturalWidth * 1.15) { im.style.maxWidth = Math.round(im.naturalWidth * 1.1) + 'px'; im.style.marginLeft = 'auto'; im.style.marginRight = 'auto'; im.classList.add('img-fit'); }
  }
  function all() { [].forEach.call(document.querySelectorAll('.bl-page img'), function (im) { if (im.complete) fit(im); else im.addEventListener('load', function () { fit(im); }, { once: true }); }); }
  if (document.readyState === 'complete') setTimeout(all, 300); else addEventListener('load', function () { setTimeout(all, 300); });
  document.addEventListener('click', function () { setTimeout(all, 500); }, true);
})();
/* journey steps: each page gets its own live line (plain, metro, road with a car, or a glowing flight path) */
(function () {
  var p = location.pathname, h = 0; for (var q = 0; q < p.length; q++) h = (h * 31 + p.charCodeAt(q)) >>> 0;
  var K = (h >>> 5) % 4;
  if (K === 0) return;
  var V = {
    1: '<svg viewBox="0 0 24 44" aria-hidden="true"><rect x="2" y="2" width="20" height="40" rx="10" fill="#141012"/><rect x="6" y="8" width="12" height="7" rx="2" fill="#d9ecff"/><rect x="6" y="18" width="12" height="7" rx="2" fill="#d9ecff"/><rect x="6" y="28" width="12" height="7" rx="2" fill="#d9ecff"/><rect x="9" y="38" width="6" height="2" rx="1" fill="#EB2433"/></svg>',
    2: '<svg viewBox="0 0 32 60" aria-hidden="true"><rect x="3" y="4" width="26" height="52" rx="9" fill="#EB2433"/><rect x="7" y="14" width="18" height="10" rx="3" fill="#d9ecff"/><rect x="7" y="36" width="18" height="8" rx="3" fill="#ffd0d4"/><rect x="0" y="12" width="4" height="10" rx="2" fill="#141012"/><rect x="28" y="12" width="4" height="10" rx="2" fill="#141012"/><rect x="0" y="40" width="4" height="10" rx="2" fill="#141012"/><rect x="28" y="40" width="4" height="10" rx="2" fill="#141012"/><rect x="8" y="53" width="5" height="3" rx="1.5" fill="#ffd36b"/><rect x="19" y="53" width="5" height="3" rx="1.5" fill="#ffd36b"/></svg>',
    3: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#EB2433" d="M21.4 13.6 14 9.2V3.8a2 2 0 0 0-4 0v5.4l-7.4 4.4a1 1 0 0 0-.5.9v.9a.5.5 0 0 0 .7.5L10 13.6v4.6l-2.2 1.6a.6.6 0 0 0-.3.5v.6a.4.4 0 0 0 .5.4L12 20.2l4 1.1a.4.4 0 0 0 .5-.4v-.6a.6.6 0 0 0-.3-.5L14 18.2v-4.6l7.2 2.3a.5.5 0 0 0 .7-.5v-.9a1 1 0 0 0-.5-.9Z" transform="rotate(180 12 12)"/></svg>'
  }[K];
  function setup() {
    [].forEach.call(document.querySelectorAll('.jr-steps'), function (ol) {
      if (ol.querySelector('.jr-line')) return;
      ol.classList.add('jr-live', 'jr-k' + K);
      var line = document.createElement('span'); line.className = 'jr-line'; line.setAttribute('aria-hidden', 'true');
      var veh = document.createElement('span'); veh.className = 'jr-veh'; veh.setAttribute('aria-hidden', 'true'); veh.innerHTML = V;
      ol.insertBefore(line, ol.firstChild); ol.appendChild(veh);
      function place() {
        var lis = [].slice.call(ol.querySelectorAll(':scope > li')); if (!lis.length) return;
        var a = 0; lis.forEach(function (l, i) { if (l.classList.contains('on')) a = i; });
        var o = ol.getBoundingClientRect(); if (!o.height) return;
        var c = function (l) { var n = l.querySelector('.jr-n') || l, r = n.getBoundingClientRect(); return [r.top - o.top, r.bottom - o.top]; };
        var y = a < lis.length - 1 ? (c(lis[a])[1] + c(lis[a + 1])[0]) / 2 : c(lis[a])[1] + 22;
        veh.style.top = y.toFixed(1) + 'px';
        line.style.setProperty('--done', Math.max(0, y - 28).toFixed(1) + 'px');
      }
      new MutationObserver(place).observe(ol, { subtree: true, attributes: true, attributeFilter: ['class'] });
      addEventListener('resize', place); place(); setTimeout(place, 800);
    });
  }
  if (document.readyState === 'complete') setTimeout(setup, 200); else addEventListener('load', function () { setTimeout(setup, 200); });
})();
/* leaf boxes: each box drifts like a leaf as you scroll (left to right, a little sway), with a small leaf on its corner */
(function () {
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEAF = '<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 12C10 1 26-1 38 12 26 25 10 23 2 12Z"/><path class="v" d="M4 12h30"/></svg>';
  function setup() {
    var gs = [].slice.call(document.querySelectorAll('.bx-leaf'));
    gs.forEach(function (g) {
      if (g.dataset.lf) return; g.dataset.lf = '1';
      [].forEach.call(g.children, function (c, i) { if (c.nodeType !== 1 || c.querySelector(':scope > .lf-ic')) return; c.style.setProperty('--li', i); var s = document.createElement('span'); s.className = 'lf-ic'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = LEAF; c.appendChild(s); });
    });
    if (RM || !gs.length) return;
    var q = 0;
    function up() {
      q = 0; var vh = innerHeight;
      gs.forEach(function (g) { var r = g.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; var p = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height))); g.style.setProperty('--lp', p.toFixed(3)); });
    }
    addEventListener('scroll', function () { if (!q) q = requestAnimationFrame(up); }, { passive: true }); up();
  }
  if (document.readyState === 'complete') setTimeout(setup, 300); else addEventListener('load', function () { setTimeout(setup, 300); });
  document.addEventListener('click', function () { setTimeout(setup, 500); }, true);
})();
/* services page: every service hangs on one tree (left and right branches), the trunk grows as you scroll; the filter stays on top */
(function () {
  var d = document, grid = d.querySelector('.blc-v-services .blc-dgrid');
  if (!grid || grid.dataset.tree) return; grid.dataset.tree = '1';
  var tabs = d.querySelector('.blc-v-services .blc-dtabs');
  var head = d.createElement('div'); head.className = 'svt-top'; head.setAttribute('aria-hidden', 'false');
  head.innerHTML = '<div class="svt-crown" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="svt-title"><small>Brightlink</small><b>Our Services</b><span class="svt-n"></span></div>';
  grid.parentNode.insertBefore(head, grid);
  grid.classList.add('svt');
  var trunk = d.createElement('span'); trunk.className = 'svt-trunk'; trunk.setAttribute('aria-hidden', 'true'); trunk.innerHTML = '<i></i>';
  grid.insertBefore(trunk, grid.firstChild);
  var foot = d.createElement('div'); foot.className = 'svt-roots'; foot.setAttribute('aria-hidden', 'true');
  foot.innerHTML = '<svg viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M100 0C100 20 70 30 30 52M100 0c0 22 30 32 70 52M100 0c0 26-8 40-22 58M100 0c0 26 8 40 22 58"/></svg>';
  grid.parentNode.insertBefore(foot, grid.nextSibling);
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('svt-on'); io.unobserve(e.target); } }); }, { threshold: .15 }) : null;
  function lay() {
    gAt = 0;
    var cards = [].filter.call(grid.querySelectorAll(':scope > .blc-dcard'), function (c) { return c.classList.contains('svt-hid') || (c.offsetParent !== null && getComputedStyle(c).display !== 'none'); });
    // phones: the first 12 services, then "Show all" (no endless page)
    var phone = innerWidth <= 760, cap = phone && !grid.dataset.all && !(d.querySelector('.blc-v-services input') || {}).value ? 12 : 1e9;
    cards.forEach(function (c, i) { c.classList.toggle('svt-hid', i >= cap); });
    var more = grid.parentNode.querySelector('.svt-more');
    if (!more) { more = d.createElement('button'); more.type = 'button'; more.className = 'svt-more'; grid.parentNode.insertBefore(more, grid.nextSibling); more.addEventListener('click', function () { grid.dataset.all = '1'; lay(); }); }
    more.hidden = cards.length <= cap; more.textContent = 'Show all ' + cards.length + ' services';
    cards = cards.filter(function (c) { return !c.classList.contains('svt-hid'); });
    cards.forEach(function (c, i) {
      c.classList.toggle('svt-l', i % 2 === 0); c.classList.toggle('svt-r', i % 2 === 1);
      if (!c.querySelector(':scope > .svt-br')) c.insertAdjacentHTML('afterbegin', '<span class="svt-br" aria-hidden="true"></span><span class="svt-lf" aria-hidden="true"></span>');
      if (io && !c.classList.contains('svt-on')) io.observe(c); else if (!io) c.classList.add('svt-on');
    });
    head.querySelector('.svt-n').textContent = (more.hidden ? cards.length : more.textContent.replace(/\D+/g, '')) + ' services';
    grow();
  }
  var q = 0;
  // where the list sits on the page is measured now and then (load, resize, list changes), not on every scroll frame
  var gTop = 0, gH = 0, gAt = 0;
  function measure() { var r = grid.getBoundingClientRect(); gTop = r.top + scrollY; gH = r.height; gAt = Date.now(); }
  function grow() { q = 0; if (!gAt || Date.now() - gAt > 1500) measure(); if (!gH) return; var v = Math.max(0, Math.min(1, (innerHeight * .8 - (gTop - scrollY)) / gH)).toFixed(2); if (v !== grow.v) { grow.v = v; trunk.style.setProperty('--grow', v); } }
  // the line only grows while the list is on screen (no measuring on every scroll frame elsewhere on the page)
  var near = true; if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { near = es[0].isIntersecting; if (near) grow(); }, { rootMargin: '200px 0px' }).observe(grid);
  addEventListener('scroll', function () { if (near && !q) q = requestAnimationFrame(grow); }, { passive: true });
  addEventListener('resize', lay);
  // laid out again only when the set of shown cards changes (filters, search, more cards), not on every style change of the
  // scroll-in animations (that re-measured all the cards many times while scrolling)
  var shownKey = '';
  function keyNow() { var k = ''; for (var c = grid.firstElementChild; c; c = c.nextElementSibling) if (c.classList.contains('blc-dcard')) k += (c.hidden || c.style.display === 'none' || c.classList.contains('svt-hid') ? '0' : '1'); return k; }
  new MutationObserver(function (ms) { if (!ms.some(function (m) { return m.target !== trunk && !trunk.contains(m.target) && (m.type === 'childList' || m.target.parentNode === grid); })) return; var k = keyNow(); if (k === shownKey && !ms.some(function (m) { return m.type === 'childList'; })) return; shownKey = k; clearTimeout(lay.t); lay.t = setTimeout(lay, 60); }).observe(grid, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'hidden'] });
  d.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.blc-dtabs button')) { delete grid.dataset.all; setTimeout(lay, 80); } });
  d.addEventListener('input', function () { setTimeout(lay, 80); });
  if (tabs) tabs.classList.add('svt-tabs');
  lay(); setTimeout(lay, 600);
})();
/* safety: anything on screen that has not been revealed yet is revealed */
(function () {
  function check() {
    var vh = innerHeight;
    [].forEach.call(document.querySelectorAll('.v2-rv:not(.v2-in-v)'), function (e) {
      var r = e.getBoundingClientRect(); if (!r.width && !r.height) return;
      if (r.top < vh - 20 && r.bottom > 20) e.classList.add('v2-in-v');
    });
  }
  var t = 0; addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(check, 700); }, { passive: true });
  document.addEventListener('click', function () { setTimeout(check, 900); }, true);
  setTimeout(check, 2500); setInterval(check, 3000);
})();
/* icons: on a red or dark card the tile turns white with a red icon; on a light card the tile is light with a red icon */
(function () {
  function lum(c) { var m = c.match(/[\d.]+/g); if (!m) return null; var a = m[3] !== undefined ? +m[3] : 1; if (a < .5) return null; var f = function (x) { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(+m[0]) + .7152 * f(+m[1]) + .0722 * f(+m[2]); }
  function bgOf(e) { var x = e; while (x && x !== document.documentElement) { var s = getComputedStyle(x), l = lum(s.backgroundColor); if (l !== null) return l; var bi = s.backgroundImage; if (bi && /gradient/.test(bi)) { var ms = bi.match(/rgba?\([^)]*\)/g); if (ms) { var ls = ms.map(lum).filter(function (v) { return v !== null; }); if (ls.length) return ls.reduce(function (a, b) { return a + b; }, 0) / ls.length; } } x = x.parentElement; } return 1; }
  function run() {
    [].forEach.call(document.querySelectorAll('.blc-card-ic,.blc-ictile'), function (t) {
      var l = bgOf(t.parentElement);
      t.classList.toggle('ic-dark', l < 0.3); t.classList.toggle('ic-light', l >= 0.3);
    });
  }
  if (document.readyState === 'complete') setTimeout(run, 600); else addEventListener('load', function () { setTimeout(run, 600); });
  document.addEventListener('click', function () { setTimeout(run, 700); }, true);
  setInterval(run, 4000);
})();
/* v241 reveal safety: anything still hidden once on screen is shown */
(function () {
  function sweep() {
    var vh = window.innerHeight || 800;
    [].forEach.call(document.querySelectorAll('.blc-anim:not(.blc-in)'), function (e) {
      var r = e.getBoundingClientRect();
      if (r.height && r.top < vh * 0.92 && r.bottom > 0) e.classList.add('blc-in');
    });
  }
  var t; window.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(sweep, 250); }, { passive: true });
  setInterval(sweep, 700); window.addEventListener('load', sweep);
})();

/* stacked short headings with a button under them become one compact strip */
(function () {
function wsRun() {
  [].forEach.call(document.querySelectorAll('h3.blc-subhead'), function (h) {
    if (h.closest('.ws-bar') || (h.previousElementSibling && h.previousElementSibling.matches('h3.blc-subhead'))) return;
    var grp = [h], n = h.nextElementSibling; while (n && n.matches('h3.blc-subhead')) { grp.push(n); n = n.nextElementSibling; }
    if (grp.length < 2 && !(n && n.matches('.blc-btns'))) return;
    var bar = document.createElement('div'); bar.className = 'ws-bar';
    var ul = document.createElement('ul'); ul.className = 'ws-chips';
    grp.forEach(function (x) { var li = document.createElement('li'); li.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg><span></span>'; li.querySelector('span').textContent = x.textContent.trim(); ul.appendChild(li); });
    h.parentNode.insertBefore(bar, h); bar.appendChild(ul);
    if (n && n.matches('.blc-btns')) n.remove();
    grp.forEach(function (x) { x.remove(); }); bar.remove();
  });
}
if (document.readyState === 'complete') setTimeout(wsRun, 1200); else addEventListener('load', function () { setTimeout(wsRun, 1200); });
})();
/* dark text on a dark box turns white (headings, bold text, list text) */
(function () {
  function rgb(c) { var m = (c || '').match(/[\d.]+/g); if (!m) return null; return { r: +m[0], g: +m[1], b: +m[2], a: m[3] === undefined ? 1 : +m[3] }; }
  function L(o) { return (0.2126 * o.r + 0.7152 * o.g + 0.0722 * o.b) / 255; }
  function bg(e) {
    for (var x = e; x && x !== document.documentElement; x = x.parentElement) {
      var s = getComputedStyle(x), c = rgb(s.backgroundColor);
      if (c && c.a > .55) return L(c);
      if (/gradient/.test(s.backgroundImage)) { var ms = s.backgroundImage.match(/rgba?\([^)]*\)/g); if (ms) { var v = ms.map(rgb).filter(function (o) { return o && o.a > .55; }); if (v.length) return v.reduce(function (a, o) { return a + L(o); }, 0) / v.length; } }
    }
    return 1;
  }
  function run() {
    var tw = [];
    [].forEach.call(document.querySelectorAll('.bl-page h1,.bl-page h2,.bl-page h3,.bl-page h4,.bl-page strong,.bl-page b,.bl-page p,.bl-page li'), function (e) {
      if (e.__txc) return; e.__txc = 1;
      if (!e.offsetParent || e.closest('.tx-on-dark') && e.closest('.tx-on-dark') !== e) return;
      if (e.closest('.pn-card,.wt-box,.sh-calc,.bl-ddm,.blc-side,.blc-article,.rc-card')) return; /* light boxes: never flip to white */
      var c = rgb(getComputedStyle(e).color); if (!c) return;
      if (L(c) < .3 && bg(e) < .2) tw.push(e);
    });
    tw.forEach(function (e) { e.classList.add('tx-on-dark'); });
  }
  /* runs a few times while the page settles, then only for new content: never a repeating full-page check */
  if (document.readyState === 'complete') setTimeout(run, 900); else addEventListener('load', function () { setTimeout(run, 900); });
  setTimeout(run, 4000);
  var rq = 0; new MutationObserver(function (ms) { if (rq) return; if (!ms.some(function (m) { return m.addedNodes.length; })) return; rq = setTimeout(function () { rq = 0; run(); }, 1500); }).observe(document.querySelector('.bl-page') || document.body, { childList: true, subtree: true });
})();

/* a card heading followed by its own lists becomes one box (heading + points together) */
(function () {
  function run() {
    [].forEach.call(document.querySelectorAll('.blc-sec .blc-wrap > .blc-card, .v2-pane .blc-wrap > .blc-card, .v2-pane .blc-flow > .blc-card, .blc-sec .blc-flow > .blc-card'), function (c) {
      if (c.closest('.grp-box') || c.parentElement.matches('.blc-cards,.blc-cols')) return;
      var take = [], n = c.nextElementSibling;
      while (n && (n.matches('ul.blc-list,ol') || (n.tagName === 'P' && n.textContent.trim().length < 140 && !n.querySelector('a.blc-btn,img')))) { take.push(n); n = n.nextElementSibling; }
      if (!take.some(function (x) { return x.matches('ul,ol'); })) return;
      var g = document.createElement('div'); g.className = 'grp-box';
      c.parentNode.insertBefore(g, c); g.appendChild(c); take.forEach(function (x) { g.appendChild(x); });
    });
  }
  if (document.readyState === 'complete') setTimeout(run, 400); else addEventListener('load', function () { setTimeout(run, 400); });
})();
/* sections take turns: white, then light red, so each section is easy to tell apart */
(function () {
  function rgb(c) { var m = (c || '').match(/[\d.]+/g); return m ? { r: +m[0], g: +m[1], b: +m[2], a: m[3] === undefined ? 1 : +m[3] } : null; }
  function run() {
    var page = document.querySelector('.bl-page'); if (!page) return;
    var secs = [].filter.call(page.querySelectorAll('section'), function (s) { return !s.parentElement.closest('section') && s.offsetHeight > 120; });
    var k = 0;
    secs.forEach(function (s, i) {
      if (i === 0) return;
      var st = getComputedStyle(s), c = rgb(st.backgroundColor), tc = rgb(st.color), h2 = s.querySelector('h2'), hc = h2 ? rgb(getComputedStyle(h2).color) : null;
      var lightText = function (x) { return x && x.r > 200 && x.g > 200 && x.b > 200; };
      var lightBg = (!c || c.a < .2 || (c.r > 240 && c.g > 232 && c.b > 232)) && !/url\(|gradient/.test(st.backgroundImage) && !lightText(tc) && !lightText(hc);
      if (!lightBg || s.matches('.v2-stats,.blc-ctasec,[class*=cta],.nt-sec')) { k = 0; return; }
      s.classList.toggle('sec-tint', k % 2 === 1); s.classList.add('sec-alt'); k++;
    });
  }
  if (document.readyState === 'complete') setTimeout(run, 900); else addEventListener('load', function () { setTimeout(run, 900); });
})();
/* illustrated scenes: three small animated pictures of how we work (our own drawings) */
(function () {
  var page = document.querySelector('.bl-page'); if (!page || !document.body.className.match(/\bpv-\d+/)) return;
  var stats = page.querySelector('section.v2-stats'); if (!stats || page.querySelector('.sc-strip')) return;
  var p = location.pathname, h = 0; for (var i = 0; i < p.length; i++) h = (h * 33 + p.charCodeAt(i)) >>> 0;
  var S = {
    ride: { t: 'Your file keeps moving', d: 'We follow every office and step for you, so you never wait in a queue.',
      svg: '<svg viewBox="0 0 320 190"><g class="sc-lines"><rect x="22" y="78" width="38" height="5" rx="2.5"/><rect x="70" y="78" width="18" height="5" rx="2.5"/><rect x="34" y="98" width="30" height="5" rx="2.5"/><rect x="14" y="118" width="40" height="5" rx="2.5"/><rect x="62" y="118" width="14" height="5" rx="2.5"/></g><ellipse cx="190" cy="160" rx="110" ry="9" class="sh"/><g class="sc-bob"><rect x="104" y="72" width="40" height="38" rx="8" class="box"/><rect x="115" y="80" width="18" height="23" rx="3" fill="#fff"/><rect x="118" y="85" width="12" height="2.6" rx="1.3" class="ln"/><rect x="118" y="90" width="9" height="2.6" rx="1.3" class="ln"/><circle cx="124" cy="98" r="2.6" class="dot"/><path d="M138 122h92l20-50" class="frame"/><rect x="140" y="102" width="62" height="20" rx="8" class="body"/><rect x="146" y="94" width="40" height="9" rx="4.5" class="seat"/><g transform="translate(-6 20)"><path d="M172 72l14 4 2 22" class="leg" fill="none"/><path d="M170 64l40 -6l40 -12" class="arm"/><rect x="164" y="50" width="20" height="26" rx="7" class="torso"/><circle cx="176" cy="40" r="11" class="skin"/><path d="M165 40a11 11 0 0 1 22 0z" class="helm"/><rect x="183" y="37" width="8" height="3" rx="1.5" class="helm"/></g><path d="M246 66l14-4" class="bar"/><circle cx="252" cy="70" r="4" class="lamp"/></g><g class="whl" style="transform-origin:122px 138px"><circle cx="122" cy="138" r="20" class="tyre"/><circle cx="122" cy="138" r="10" class="rim"/><path d="M122 128v20M112 138h20" class="spk"/></g><g class="whl" style="transform-origin:250px 138px"><circle cx="250" cy="138" r="20" class="tyre"/><circle cx="250" cy="138" r="10" class="rim"/><path d="M250 128v20M240 138h20" class="spk"/></g><g class="sc-road"><rect x="0" y="174" width="26" height="3" rx="1.5"/><rect x="60" y="174" width="26" height="3" rx="1.5"/><rect x="120" y="174" width="26" height="3" rx="1.5"/><rect x="180" y="174" width="26" height="3" rx="1.5"/><rect x="240" y="174" width="26" height="3" rx="1.5"/><rect x="300" y="174" width="26" height="3" rx="1.5"/></g></svg>' },
    call: { t: 'Talk to your advisor online', d: 'A video call or a WhatsApp chat — no office visit needed.',
      svg: '<svg viewBox="0 0 320 190"><ellipse cx="170" cy="168" rx="120" ry="8" class="sh"/><rect x="96" y="28" width="168" height="112" rx="12" class="lap"/><rect x="106" y="38" width="148" height="92" rx="7" class="scr"/><rect x="114" y="46" width="88" height="76" rx="6" class="vid"/><circle cx="120" cy="52" r="3" class="rec"/><circle cx="158" cy="74" r="13" class="skin"/><path d="M145 70a13 13 0 0 1 26 0c-4-5-22-5-26 0z" class="hair"/><path d="M136 122c0-16 10-24 22-24s22 8 22 24z" class="suit"/><path d="M154 99l4 10 4-10" fill="#fff"/><rect x="208" y="90" width="38" height="32" rx="5" class="vid2"/><circle cx="227" cy="102" r="6" class="skin"/><path d="M216 122c0-8 5-12 11-12s11 4 11 12z" class="you"/><path d="M84 140h192l8 10H76z" class="base"/><g class="sc-bub b1"><rect x="214" y="48" width="36" height="16" rx="8" class="bub"/><circle cx="224" cy="56" r="2"/><circle cx="232" cy="56" r="2"/><circle cx="240" cy="56" r="2"/></g><g class="sc-bub b2"><rect x="208" y="68" width="30" height="14" rx="7" class="bub2"/></g><g class="sc-doc"><rect x="44" y="70" width="56" height="74" rx="7" class="paper" transform="rotate(-8 72 107)"/><g transform="rotate(-8 72 107)"><rect x="54" y="82" width="30" height="5" rx="2.5" class="ink"/><rect x="54" y="93" width="36" height="3" rx="1.5" class="ln"/><rect x="54" y="101" width="32" height="3" rx="1.5" class="ln"/><circle cx="82" cy="128" r="10" class="seal"/><path d="M77 128l4 4 7-8" class="tick"/></g></g></svg>' },
    stamp: { t: 'Approved and sent to you', d: 'You receive your final documents as soon as they are issued.',
      svg: '<svg viewBox="0 0 320 190"><ellipse cx="160" cy="168" rx="110" ry="8" class="sh"/><rect x="96" y="44" width="128" height="112" rx="10" class="pass"/><rect x="104" y="52" width="112" height="96" rx="6" fill="#fff" opacity=".96"/><rect x="114" y="62" width="34" height="42" rx="5" class="ph"/><circle cx="131" cy="78" r="8" class="skin"/><path d="M119 104c0-9 6-13 12-13s12 4 12 13z" class="you"/><rect x="156" y="66" width="48" height="5" rx="2.5" class="ink"/><rect x="156" y="78" width="40" height="3" rx="1.5" class="ln"/><rect x="156" y="86" width="44" height="3" rx="1.5" class="ln"/><rect x="156" y="94" width="30" height="3" rx="1.5" class="ln"/><g class="sc-mark"><rect x="150" y="112" width="58" height="24" rx="5" class="mark" transform="rotate(-10 179 124)"/><text x="179" y="128" text-anchor="middle" transform="rotate(-10 179 124)" class="mtx">APPROVED</text></g><g class="sc-stamp"><rect x="166" y="0" width="26" height="30" rx="6" class="hand"/><rect x="158" y="30" width="42" height="12" rx="4" class="stb"/></g></svg>' },
    shop: { t: 'Your licence, ready to trade', d: 'From name check to licence in hand — we prepare and file it for you.',
      svg: '<svg viewBox="0 0 320 190"><ellipse cx="160" cy="168" rx="120" ry="8" class="sh"/><rect x="80" y="70" width="140" height="92" rx="6" class="wall"/><path d="M72 52h156l8 24H64z" class="awn"/><path d="M90 52l-6 24M116 52l-4 24M142 52l-2 24M168 52v24M194 52l2 24M220 52l4 24" class="stripe"/><rect x="96" y="96" width="44" height="66" rx="4" class="door"/><circle cx="132" cy="130" r="2.5" fill="#fff"/><rect x="152" y="96" width="54" height="40" rx="4" class="win"/><rect x="108" y="28" width="84" height="18" rx="9" class="sign"/><rect x="122" y="35" width="56" height="4" rx="2" fill="#fff"/><g class="sc-lic"><rect x="222" y="92" width="70" height="46" rx="7" class="lic"/><rect x="231" y="101" width="22" height="22" rx="4" class="ph"/><rect x="259" y="103" width="26" height="4" rx="2" class="ink"/><rect x="259" y="112" width="22" height="3" rx="1.5" class="ln"/><circle cx="277" cy="126" r="7" class="seal"/><path d="M273.5 126l2.5 2.5 4.5-5" class="tick"/></g></svg>' }
  };
  var third = /golden-visa|visa|residen|family|spouse/.test(p) ? 'stamp' : /business|company|licen|setup|formation|free-zone|mainland/.test(p) ? 'shop' : '';
  if (!third) return; /* only on visa and business service pages */
  /* only where the page has no process of its own: one clear "how it works" timeline, never two */
  if (page.querySelector('.tl-list,.kt-steps,.rtl,.blc-steps,.blc-vsteps,.v2-split,.tl-ph,.ph-rail,.v2-jr')) return;
  var order = ['call', 'ride', third]; /* step by step: talk to us, we move the file, you receive it */
  var sec = document.createElement('section'); sec.className = 'sc-strip sc-k' + (h % 3);
  sec.innerHTML = '<div class="sc-head"><p class="v2-k">How it works</p><h2>Three steps, <em>start to finish</em></h2></div><div class="sc-in"><span class="sc-line" aria-hidden="true"><i></i></span>' + order.map(function (k, i) { var x = S[k]; return '<article class="sc-card sc-' + k + '" style="--d:' + (i * 260) + 'ms"><span class="sc-stepn">Step ' + (i + 1) + '</span><div class="sc-pic" aria-hidden="true">' + x.svg + '</div><h3>' + x.t + '</h3><p>' + x.d + '</p></article>'; }).join('') + '</div>';
  stats.parentNode.insertBefore(sec, stats.nextSibling);
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('sc-play', e.isIntersecting); if (e.isIntersecting) e.target.classList.add('sc-seen'); }); }, { threshold: .25 }); io.observe(sec); } else sec.classList.add('sc-play', 'sc-seen');
})();
/* no doubles: only the first "start now" box stays, and the old quote form hides when the hero calculator is on the page */
(function () {
  function run() {
    var ctas = [].slice.call(document.querySelectorAll('.bl-page section.blc-ctasec'));
    ctas.slice(1).forEach(function (s) { s.hidden = true; s.classList.add('dup-hidden'); });
    if (document.querySelector('.sh-calc')) [].forEach.call(document.querySelectorAll('.bl-page section.sv-quote'), function (s) { s.hidden = true; s.classList.add('dup-hidden'); });
  }
  if (document.readyState === 'complete') setTimeout(run, 300); else addEventListener('load', function () { setTimeout(run, 300); });
})();

/* a section that holds only a heading (no text, list, picture or tool under it) is not shown: no empty titles */
(function () {
  var d = document;
  function sweep() {
    [].forEach.call(d.querySelectorAll('.bl-page section'), function (s) {
      if (s.__ec || s.closest('.hx-hero,#home,.blc-hero,.hx') || s.matches('.hx,.blc-hero,.hx-hero,.rv-sec,.pr-home,[data-keep]')) return;
      if (s.querySelector('img,svg image,canvas,video,iframe,form,input,select,table,[data-3d],.kt-calc,.sh-calc,.gtree,.v2-wheel,.rv-sec')) return;
      var all = (s.innerText || '').replace(/\s+/g, ' ').trim(), hs = [].map.call(s.querySelectorAll('h1,h2,h3,h4,.blc-kicker,.blc-feel'), function (h) { return (h.innerText || '').trim(); }).join(' ');
      if (all.length - hs.length < 15 && all.length < 160 && s.offsetHeight) { s.__ec = 1; s.classList.add('dup-hidden'); }
    });
  }
  if (d.readyState === 'complete') setTimeout(sweep, 1200); else addEventListener('load', function () { setTimeout(sweep, 1200); });
})();

/* content pictures: very wide ones (banners, text graphics) and tall ones keep their own shape, so nothing in them is cut */
(function () {
  var d = document;
  function shape(i) {
    var f = i.closest('.blc-fig'); if (!f || !i.naturalWidth) return;
    var r = i.naturalWidth / i.naturalHeight;
    f.classList.toggle('fig-nat', r > 1.95); f.classList.toggle('fig-tall', r < 0.85);
  }
  function scan() { [].forEach.call(d.querySelectorAll('.blc-fig img'), function (i) { if (i.complete) shape(i); else if (!i.__sh) { i.__sh = 1; i.addEventListener('load', function () { shape(i); }); } }); }
  scan(); addEventListener('load', scan); setTimeout(scan, 2500);
})();
