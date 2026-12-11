/* Free zone explorer: filter by emirate and by what you do, see each zone's fit, starting price and visas, then act.
   Facts come from Brightlink's own pages (free zone list, cheapest free zones guide, JAFZA guide). Unknown prices say "on request". */
(function () {
  var d = document; if (!d.body) return;
  var path = location.pathname.replace(/^\/[a-z]{2}(?=\/)/, '');
  if (!/free-?zone|freezone/.test(path) || d.querySelector('.fz-sec')) return;
  var HPK = d.querySelector('.hp-root,.hpx'); if (HPK && !/\bzones\b/.test(HPK.getAttribute('data-keep') || '')) return;
  var WA = 'https://wa.me/971566556645?text=';
  var Z = [
    { n: 'IFZA', f: 'International Free Zone Authority', e: 'Dubai', p: 8900, v: '0–6', t: ['consulting', 'trading', 'ecommerce', 'tech'], best: 'Low-cost multi-activity licences, no NOC required' },
    { n: 'Meydan', f: 'Meydan Free Zone', e: 'Dubai', p: 12500, v: '0–6', t: ['consulting', 'ecommerce', 'trading'], best: 'Premium Dubai address, flexible packages, no office requirement' },
    { n: 'Dubai South', f: 'Dubai South Free Zone', e: 'Dubai', p: 12000, v: '0–3', t: ['logistics', 'ecommerce', 'aviation'], best: 'Logistics hub near Expo City — e-commerce and aviation' },
    { n: 'JAFZA', f: 'Jebel Ali Free Zone', e: 'Dubai', p: 5500, pl: 'Trade licence from', v: 'by package', t: ['manufacturing', 'logistics', 'trading'], best: 'Manufacturing, logistics, warehousing, trading and supply chain' },
    { n: 'DMCC', f: 'Dubai Multi Commodities Centre', e: 'Dubai', t: ['trading', 'consulting'], best: 'Commodities, trading, professional services and general business' },
    { n: 'DAFZA', f: 'Dubai Airport Freezone', e: 'Dubai', t: ['aviation', 'logistics', 'tech', 'trading'], best: 'Aviation, logistics, technology, import-export and international trade' },
    { n: 'Dubai Internet City', f: 'DIC', e: 'Dubai', t: ['tech'], best: 'IT, software, digital and innovation-led companies' },
    { n: 'Dubai Media City', f: 'DMC', e: 'Dubai', t: ['media'], best: 'Media, advertising, communications, publishing and creative businesses' },
    { n: 'ADGM', f: 'Abu Dhabi Global Market', e: 'Abu Dhabi', t: ['finance', 'consulting'], best: 'Financial services, investment firms, fintech and professional services' },
    { n: 'SPC Free Zone', f: 'Sharjah Publishing City', e: 'Sharjah', p: 9000, v: '0–20', t: ['media', 'consulting', 'trading', 'ecommerce'], best: 'Dual licence option, quick setup, wide range of activities' },
    { n: 'Shams', f: 'Sharjah Media City', e: 'Sharjah', p: 11500, v: '0–6', t: ['media', 'consulting', 'ecommerce'], best: 'Media, creative, consultancy and e-commerce — very fast setup' },
    { n: 'Ajman Free Zone', f: 'AFZ', e: 'Ajman', t: ['trading', 'consulting', 'ecommerce'], best: 'SMEs, start-ups, trading, professional services and e-commerce' },
    { n: 'RAKEZ', f: 'Ras Al Khaimah Economic Zone', e: 'Ras Al Khaimah', t: ['manufacturing', 'trading', 'consulting'], best: 'Industrial, manufacturing, trading, consultancy and services' },
    { n: 'Fujairah Free Zone', f: 'FFZ', e: 'Fujairah', t: ['logistics', 'trading'], best: 'Shipping, logistics, trading and warehousing on the east coast' }
  ];
  var EM = ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah'];
  var ACT = [['all', 'Anything'], ['consulting', 'Consulting & services'], ['trading', 'Trading'], ['ecommerce', 'E-commerce'], ['tech', 'Tech & software'], ['media', 'Media & creative'], ['logistics', 'Logistics'], ['manufacturing', 'Manufacturing'], ['finance', 'Finance'], ['aviation', 'Aviation']];
  var st = { e: 'all', a: 'all', z: 'IFZA' };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var PIN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  var sec = d.createElement('section'); sec.className = 'fz-sec';
  sec.innerHTML = '<div class="fz-in"><div class="fz-head"><p class="fz-k">Free zone explorer</p><h2>Find the free zone that <em>fits your business</em></h2><p>Pick an emirate and what you do. We show the zones that suit you, with starting prices from our own guides.</p></div>' +
    '<div class="fz-route" role="tablist" aria-label="Emirate"><button type="button" data-e="all" class="fz-e"><i><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg></i><b>All UAE</b><small>' + Z.length + ' zones</small></button>' +
    EM.map(function (e) { var n = Z.filter(function (z) { return z.e === e; }).length; return '<button type="button" class="fz-e" data-e="' + e + '"><i>' + PIN + '</i><b>' + e + '</b><small>' + n + ' zone' + (n > 1 ? 's' : '') + '</small></button>'; }).join('') + '<span class="fz-line" aria-hidden="true"></span></div>' +
    '<div class="fz-acts"><span>What do you do?</span>' + ACT.map(function (a) { return '<button type="button" class="fz-a" data-a="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div>' +
    '<div class="fz-grid"><div class="fz-list" role="listbox"></div><aside class="fz-card" aria-live="polite"></aside></div></div>';
  var list = sec.querySelector('.fz-list'), card = sec.querySelector('.fz-card');
  function shown() { return Z.filter(function (z) { return (st.e === 'all' || z.e === st.e) && (st.a === 'all' || z.t.indexOf(st.a) >= 0); }); }
  function draw() {
    [].forEach.call(sec.querySelectorAll('.fz-e'), function (b) { b.classList.toggle('on', b.getAttribute('data-e') === st.e); });
    [].forEach.call(sec.querySelectorAll('.fz-a'), function (b) { b.classList.toggle('on', b.getAttribute('data-a') === st.a); });
    var s = shown();
    if (!s.some(function (z) { return z.n === st.z; })) st.z = s.length ? s[0].n : null;
    list.innerHTML = s.length ? s.map(function (z) { return '<button type="button" class="fz-z' + (z.n === st.z ? ' on' : '') + '" data-z="' + esc(z.n) + '"><span><b>' + esc(z.n) + '</b><small>' + esc(z.e) + '</small></span><em>' + (z.p ? 'from ' + fmt(z.p) : 'on request') + '</em></button>'; }).join('')
      : '<p class="fz-none">No zone in this emirate matches that activity. Try “Anything”, or ask us — we will find the closest fit.</p>';
    var z = Z.filter(function (x) { return x.n === st.z; })[0];
    if (!z) { card.innerHTML = '<div class="fz-empty">Choose an emirate or activity to see a zone.</div>'; return; }
    var msg = 'Hi Brightlink, I am interested in a ' + z.n + ' (' + z.e + ') free zone company' + (st.a !== 'all' ? ' for ' + ACT.filter(function (a) { return a[0] === st.a; })[0][1].toLowerCase() : '') + '. Please send me a quote.';
    card.innerHTML = '<div class="fz-ch"><i>' + PIN + '</i><div><small>' + esc(z.e) + '</small><h3>' + esc(z.n) + '</h3><p>' + esc(z.f) + '</p></div></div>' +
      '<div class="fz-stats"><div><small>' + (z.pl || 'Packages from') + '</small><b>' + (z.p ? 'AED ' + fmt(z.p) : 'On request') + '</b></div><div><small>Visas</small><b>' + (z.v || 'By package') + '</b></div></div>' +
      '<div class="fz-best"><small>Best for</small><p>' + esc(z.best) + '</p></div>' +
      '<div class="fz-tags">' + z.t.map(function (t) { var a = ACT.filter(function (x) { return x[0] === t; })[0]; return a ? '<span>' + a[1] + '</span>' : ''; }).join('') + '</div>' +
      '<p class="fz-note">' + (z.p ? 'Starting price from our published guide; your advisor confirms one fixed quote.' : 'Prices depend on the package — ask us for a current quote.') + '</p>' +
      '<a class="fz-go" href="/portal/apply?service=' + encodeURIComponent(z.n + ' free zone company') + '">Start my ' + esc(z.n) + ' company →</a>' +
      '<a class="fz-wa" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(msg) + '">Get a ' + esc(z.n) + ' quote on WhatsApp</a>' +
      (d.querySelector('.pl-sec') ? '<a class="fz-pl" href="#setup-planner">Estimate my full cost →</a>' : '<a class="fz-pl" href="/business-setup-cost-calculator-dubai/">Estimate my full cost →</a>');
    card.classList.remove('fz-pop'); void card.offsetWidth; card.classList.add('fz-pop');
  }
  sec.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('fz-e')) st.e = b.getAttribute('data-e');
    else if (b.classList.contains('fz-a')) st.a = b.getAttribute('data-a');
    else if (b.classList.contains('fz-z')) st.z = b.getAttribute('data-z');
    else return; draw();
  });
  draw();
  // place: instead of the empty "free zones across the UAE" tab block; otherwise after the planner, or after the hero
  var target = [].slice.call(d.querySelectorAll('.blc-sec')).filter(function (s) { var h = s.querySelector('h2'); return h && /free zones across the uae|list of .*free zones/i.test(h.textContent); });
  var empty = target.filter(function (s) { return s.querySelectorAll('.blc-tab-t').length && s.textContent.replace(/\s+/g, ' ').length < 700; })[0];
  if (empty) { empty.replaceWith(sec); return; }
  var after = d.querySelector('.pl-sec') || d.querySelector('.kt-band') || d.querySelector('.blc-hero');
  if (after) { var h = after.closest('section') || after; h.parentNode.insertBefore(sec, h.nextSibling); }
})();
