/* Company setup planner: pick where, which free zone, how many visas and the office — see a live cost range.
   Every figure comes from Brightlink's own published guides (cheapest free zones, mainland setup costs). The advisor confirms the final quote. */
(function () {
  var d = document, b = d.body; if (!b) return;
  var path = location.pathname.replace(/^\/[a-z]{2}(?=\/)/, '');
  var calcPage = /business-setup-cost-calculator|cost-calculator2/.test(path);
  if (!calcPage && !/business-setup|company-formation|free-zone|freezone|mainland|start-a-business|company-setup/.test(path)) return;
  if (d.querySelector('.pl-sec')) return;
  var WA = 'https://wa.me/971566556645?text=';
  var ZONES = [
    { id: 'ifza', n: 'IFZA', f: 'International Free Zone Authority', lo: 8900, v: 6, why: 'Low-cost multi-activity licences, no NOC required' },
    { id: 'spc', n: 'SPC Free Zone', f: 'Sharjah Publishing City', lo: 9000, v: 20, why: 'Dual licence option, quick setup, wide range of activities' },
    { id: 'shams', n: 'Shams', f: 'Sharjah Media City', lo: 11500, v: 6, why: 'Media & creative focus, very fast setup' },
    { id: 'dsouth', n: 'Dubai South', f: 'Dubai South Free Zone', lo: 12000, v: 3, why: 'Logistics hub near Expo City — e-commerce & aviation' },
    { id: 'meydan', n: 'Meydan', f: 'Meydan Free Zone', lo: 12500, v: 6, why: 'Premium Dubai address, no office requirement' }
  ];
  var VISA = [3500, 5000];
  var MAIN = { lic: [12000, 20000], moa: [1500, 2500], office: [15000, 15000] };
  var st = { where: 'fz', zone: 'ifza', visas: 1, office: 'flexi', bank: false };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var sec = d.createElement('section'); sec.className = 'pl-sec'; sec.id = 'setup-planner';
  sec.innerHTML = '<div class="pl-in"><div class="pl-head"><p class="pl-k">Company setup planner</p><h2>What will your company <em>really</em> cost?</h2><p>Choose where you set up, how many visas you need and your office. The total updates as you go — from the figures in our own guides.</p></div>' +
    '<div class="pl-grid"><div class="pl-ctrl">' +
    '<div class="pl-q"><span class="pl-n">1</span><b>Where do you want to set up?</b><div class="pl-seg" data-k="where"><button type="button" data-v="fz">Free zone<small>100% ownership · fast</small></button><button type="button" data-v="ml">Dubai mainland<small>Trade anywhere in the UAE</small></button></div></div>' +
    '<div class="pl-q pl-zq"><span class="pl-n">2</span><b>Pick a free zone</b><div class="pl-zones">' + ZONES.map(function (z) { return '<button type="button" class="pl-z" data-z="' + z.id + '"><span><b>' + esc(z.n) + '</b><small>' + esc(z.f) + '</small></span><em>from AED ' + fmt(z.lo) + '</em><i>' + esc(z.why) + '</i><u>0–' + z.v + ' visas</u></button>'; }).join('') + '</div></div>' +
    '<div class="pl-q"><span class="pl-n pl-n3">3</span><b>How many residence visas?</b><div class="pl-step"><button type="button" class="pl-minus" aria-label="Fewer visas">−</button><output class="pl-vn">1</output><button type="button" class="pl-plus" aria-label="More visas">+</button><small class="pl-vmax"></small></div></div>' +
    '<div class="pl-q pl-oq"><span class="pl-n pl-n4">4</span><b>Office</b><div class="pl-seg" data-k="office"><button type="button" data-v="flexi">Flexi-desk<small>Included in most packages</small></button><button type="button" data-v="own">Physical office<small>Priced separately</small></button></div></div>' +
    '<label class="pl-bank"><input type="checkbox"> <span></span>Add help opening a business bank account</label>' +
    '</div><aside class="pl-sum" aria-live="polite"></aside></div></div>';
  function total() {
    var rows = [], lo = 0, hi = 0, z = ZONES.filter(function (x) { return x.id === st.zone; })[0];
    if (st.where === 'fz') { rows.push([z.n + ' licence package', z.lo, z.lo, 'starting price']); }
    else { rows.push(['Mainland trade licence', MAIN.lic[0], MAIN.lic[1]]); rows.push(['MOA drafting & notary', MAIN.moa[0], MAIN.moa[1]]); rows.push(['Office lease (Ejari), yearly', MAIN.office[0], MAIN.office[1], 'from']); }
    if (st.visas) rows.push([st.visas + ' residence visa' + (st.visas > 1 ? 's' : ''), VISA[0] * st.visas, VISA[1] * st.visas]);
    rows.forEach(function (r) { lo += r[1]; hi += r[2]; });
    return { rows: rows, lo: lo, hi: hi, z: z };
  }
  var sum = sec.querySelector('.pl-sum'), vn = sec.querySelector('.pl-vn'), vmax = sec.querySelector('.pl-vmax');
  function draw() {
    [].forEach.call(sec.querySelectorAll('.pl-seg'), function (g) { [].forEach.call(g.children, function (x) { x.classList.toggle('on', x.getAttribute('data-v') === st[g.getAttribute('data-k')]); }); });
    [].forEach.call(sec.querySelectorAll('.pl-z'), function (x) { x.classList.toggle('on', x.getAttribute('data-z') === st.zone); });
    sec.classList.toggle('is-ml', st.where === 'ml');
    var t = total(), max = st.where === 'fz' ? t.z.v : 20; if (st.visas > max) { st.visas = max; t = total(); }
    vn.textContent = st.visas; vmax.textContent = st.where === 'fz' ? t.z.n + ' allows 0–' + max : 'Depends on office size';
    var msg = 'Hi Brightlink, my setup estimate: ' + (st.where === 'fz' ? t.z.n + ' free zone' : 'Dubai mainland') + ', ' + st.visas + ' visa(s), ' + (st.office === 'own' ? 'physical office' : 'flexi-desk') + (st.bank ? ', bank account help' : '') + '. About AED ' + fmt(t.lo) + (t.hi > t.lo ? '–' + fmt(t.hi) : '') + '. Please confirm.';
    sum.innerHTML = '<p class="pl-sk">Your estimate</p><b class="pl-tot">AED ' + fmt(t.lo) + (t.hi > t.lo ? '<small> – ' + fmt(t.hi) + '</small>' : '') + '</b>' +
      '<ul>' + t.rows.map(function (r) { return '<li><span>' + esc(r[0]) + '</span><b>' + (r[3] ? r[3] + ' ' : '') + fmt(r[1]) + (r[2] > r[1] ? '–' + fmt(r[2]) : '') + '</b></li>'; }).join('') +
      (st.office === 'own' && st.where === 'fz' ? '<li><span>Physical office</span><b>quoted separately</b></li>' : '') + (st.bank ? '<li><span>Bank account help</span><b>quoted with your file</b></li>' : '') + '</ul>' +
      '<p class="pl-note">Figures from our published guides. Government fees change — your advisor confirms one fixed quote before you pay anything.</p>' +
      '<a class="pl-go" href="/portal/apply?service=' + encodeURIComponent(st.where === 'fz' ? 'Free Zone Company Setup' : 'Mainland Company Setup') + '">Start my company →</a><a class="pl-wa" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(msg) + '">Send this estimate on WhatsApp</a>';
    sum.classList.remove('pl-pop'); void sum.offsetWidth; sum.classList.add('pl-pop');
  }
  sec.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    var g = t.closest('.pl-seg'); if (g) st[g.getAttribute('data-k')] = t.getAttribute('data-v');
    if (t.classList.contains('pl-z')) st.zone = t.getAttribute('data-z');
    if (t.classList.contains('pl-plus')) st.visas = Math.min(20, st.visas + 1);
    if (t.classList.contains('pl-minus')) st.visas = Math.max(0, st.visas - 1);
    draw();
  });
  sec.querySelector('.pl-bank input').addEventListener('change', function (e) { st.bank = e.target.checked; draw(); });
  draw();
  // place: right under the hero (replacing the general quick check on these pages)
  var hero = d.querySelector('.blc-hero, .bl-page > section'), band = d.querySelector('.kt-band');
  if (band) band.replaceWith(sec);
  else if (hero) { var h = hero.closest('section') || hero; h.parentNode.insertBefore(sec, h.nextSibling); }
  else return;
})();
