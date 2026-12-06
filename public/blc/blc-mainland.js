/* Mainland pages: "Find your structure & licence" — pick who is starting the company, search the activity, see the fitting legal form and licence type.
   Plain facts only; the advisor confirms the exact activity code and approvals. */
(function () {
  var d = document, p = location.pathname.toLowerCase().replace(/^\/[a-z]{2}(?=\/)/, '');
  if (!/mainland/.test(p) || /vs-free-zone/.test(p) || !d.body.classList.contains('blc-content') || d.querySelector('.ml-sec')) return;

  var WA = 'https://wa.me/971566556645?text=';
  var S = {
    llc: { n: 'Limited Liability Company (LLC)', tag: 'Most chosen', best: 'Trading, e-commerce, services and most growing businesses', f: ['1 to 50 shareholders', 'Liability limited to your share in the company', '100% foreign ownership for most activities', 'Can sponsor visas for owners and staff'] },
    sole: { n: 'Sole Establishment', tag: 'Solo founder', best: 'One owner running a commercial or professional business', f: ['One owner, full control', 'Owner is personally liable for debts', 'Simple to set up and run', 'Can sponsor visas once the office is in place'] },
    civil: { n: 'Civil Company', tag: 'Professional partners', best: 'Consultants, engineers, designers and other licensed professionals in partnership', f: ['Two or more professional partners', 'Partners share liability', 'Professional activities only', '100% foreign ownership'] },
    branch: { n: 'Branch of a Foreign Company', tag: 'Parent abroad', best: 'An existing company abroad that wants a UAE presence', f: ['Owned 100% by the parent company', 'Same activities as the parent', 'The parent is liable for the branch', 'Needs a local service agent'] },
    rep: { n: 'Representative Office', tag: 'Market testing', best: 'Promoting a foreign parent before you start trading here', f: ['Marketing and liaison only', 'Cannot trade or issue invoices', 'Low running cost', 'Easy to upgrade to a branch or LLC later'] }
  };
  var WHO = [
    { k: 'me', t: 'Just me', s: ['llc', 'sole'] },
    { k: 'partners', t: 'Me and partners', s: ['llc', 'civil'] },
    { k: 'pros', t: 'Professionals in practice', s: ['civil', 'sole', 'llc'] },
    { k: 'parent', t: 'A company I own abroad', s: ['branch', 'rep', 'llc'] }
  ];
  // typical licence type per activity (C commercial, P professional, I industrial); x = extra approval usually needed
  var A = [
    ['General trading', 'C'], ['E-commerce / online store', 'C'], ['Import & export', 'C'], ['Restaurant or café', 'C', 1], ['Retail shop', 'C'], ['Real estate brokerage', 'C', 1],
    ['Car rental', 'C', 1], ['Travel & tourism agency', 'C', 1], ['Building materials trading', 'C'], ['Electronics trading', 'C'], ['Foodstuff trading', 'C', 1], ['Perfumes & cosmetics trading', 'C'],
    ['Management consultancy', 'P'], ['IT services & software', 'P'], ['Marketing & advertising', 'P'], ['Graphic & web design', 'P'], ['Accounting & bookkeeping', 'P', 1], ['Engineering consultancy', 'P', 1],
    ['Legal translation', 'P'], ['Training & coaching', 'P', 1], ['Photography & video', 'P'], ['Event management', 'P'], ['Interior design', 'P'], ['Beauty salon', 'P', 1],
    ['Medical clinic', 'P', 1], ['Cleaning services', 'P'], ['Recruitment services', 'P', 1], ['Freelance consulting', 'P'],
    ['Furniture manufacturing', 'I'], ['Food production', 'I', 1], ['Printing & packaging', 'I'], ['Garment manufacturing', 'I'], ['Metal fabrication', 'I'], ['Cosmetics manufacturing', 'I', 1]
  ];
  var L = { C: ['Commercial licence', 'For buying, selling and trading goods or running a shop.'], P: ['Professional licence', 'For services, skills and know-how.'], I: ['Industrial licence', 'For making, assembling or processing products.'] };

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var city = /ajman/.test(p) ? 'Ajman' : /abu-dhabi/.test(p) ? 'Abu Dhabi' : /sharjah/.test(p) ? 'Sharjah' : 'Dubai';
  var st = { who: 'me', act: null };

  var sec = d.createElement('section');
  sec.className = 'ml-sec';
  sec.innerHTML = '<div class="ml-in"><div class="ml-head"><p class="pl-k">Structure &amp; licence finder</p><h2>Which mainland company <em>fits you?</em></h2>' +
    '<p class="ml-lead">Two quick answers. We show the legal form and the licence type most ' + esc(city) + ' founders in your position choose.</p></div>' +
    '<div class="ml-grid"><div class="ml-ask"><div class="ml-q"><b><i>1</i>Who is starting the company?</b><div class="ml-who" role="radiogroup">' +
    WHO.map(function (w) { return '<button type="button" role="radio" data-k="' + w.k + '">' + esc(w.t) + '</button>'; }).join('') + '</div></div>' +
    '<div class="ml-q"><b><i>2</i>What will the business do?</b><label class="ml-search"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="Search an activity, e.g. trading, IT, café" aria-label="Search a business activity"></label>' +
    '<div class="ml-acts"></div></div></div><div class="ml-out" aria-live="polite"></div></div></div>';

  function acts(q) {
    q = (q || '').toLowerCase().trim();
    var list = A.filter(function (a) { return !q || a[0].toLowerCase().indexOf(q) > -1; }).slice(0, q ? 12 : 10);
    sec.querySelector('.ml-acts').innerHTML = list.length ? list.map(function (a) { return '<button type="button" class="' + (st.act && st.act[0] === a[0] ? 'on' : '') + '" data-a="' + esc(a[0]) + '">' + esc(a[0]) + '<small>' + L[a[1]][0].split(' ')[0] + '</small></button>'; }).join('')
      : '<p class="ml-none">Not in our quick list. <a target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, which mainland licence covers: ' + q) + '">Ask us which licence covers it</a></p>';
  }
  function out() {
    var w = WHO.filter(function (x) { return x.k === st.who; })[0], top = S[w.s[0]], alt = w.s.slice(1).map(function (k) { return S[k]; });
    if (st.act && st.act[1] === 'P' && st.who === 'partners') { top = S.civil; alt = [S.llc]; }
    if (st.act && st.act[1] !== 'P' && top === S.civil) { top = S.llc; alt = [S.sole]; }
    var lic = st.act ? L[st.act[1]] : null;
    var msg = 'Hi Brightlink, I want a ' + city + ' mainland company. Starting: ' + w.t + '. ' + (st.act ? 'Activity: ' + st.act[0] + '. ' : '') + 'Suggested: ' + top.n + '. Can you confirm and send a quote?';
    sec.querySelector('.ml-out').innerHTML =
      '<div class="ml-card"><span class="ml-tag">' + esc(top.tag) + '</span><small>Best fit for you</small><h3>' + esc(top.n) + '</h3><p>' + esc(top.best) + '</p><ul>' +
      top.f.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
      (lic ? '<div class="ml-lic"><b>' + esc(lic[0]) + '</b><span>' + esc(lic[1]) + (st.act[2] ? ' This activity usually needs an extra approval, which we arrange.' : '') + '</span></div>' : '<div class="ml-lic ml-lic0"><span>Pick an activity to see the licence type.</span></div>') +
      '<a class="ml-go" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(msg) + '">Confirm this with an advisor <span>→</span></a></div>' +
      '<div class="ml-alt"><small>Also worth comparing</small>' + alt.map(function (a) { return '<div><b>' + esc(a.n) + '</b><span>' + esc(a.best) + '</span></div>'; }).join('') + '</div>' +
      '<p class="ml-note">A guide, not a legal opinion. Your advisor checks the exact activity code and any approvals with the economic department.</p>';
    [].forEach.call(sec.querySelectorAll('.ml-who button'), function (b) { var on = b.getAttribute('data-k') === st.who; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  }
  sec.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-k')) { st.who = b.getAttribute('data-k'); out(); }
    if (b.hasAttribute('data-a')) { var n = b.getAttribute('data-a'); st.act = A.filter(function (a) { return a[0] === n; })[0]; acts(sec.querySelector('.ml-search input').value); out(); }
  });
  sec.querySelector('.ml-search input').addEventListener('input', function () { acts(this.value); });
  acts(''); out();

  // place it before the section about structures / steps, otherwise after the planner or the hero
  var hs = [].slice.call(d.querySelectorAll('main h2, .blc-sec h2'));
  var tgt = hs.filter(function (h) { return /structure|legal form/i.test(h.textContent); })[0] || hs.filter(function (h) { return /step|process|how to/i.test(h.textContent); })[0];
  var at = tgt && (tgt.closest('section') || tgt);
  if (at && at.parentNode) at.parentNode.insertBefore(sec, at);
  else { var pl = d.querySelector('.pl-sec, .kt-band'); if (pl) pl.parentNode.insertBefore(sec, pl.nextSibling); else return; }
})();
