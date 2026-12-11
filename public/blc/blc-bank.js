/* Bank account pages: bank-type matcher and an approval readiness check. General guidance only; the advisor confirms the bank and its current terms. */
(function () {
  var d = document, p = location.pathname.toLowerCase().replace(/^\/[a-z]{2}(?=\/)/, '');
  if (!/bank-account/.test(p) || !d.body.classList.contains('blc-content') || d.querySelector('.bk-sec') || d.querySelector('.hp-root,.hpx')) return;
  var WA = 'https://wa.me/971566556645?text=';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var P = [
    { k: 'start', t: 'Startup or freelancer', ic: 'M13 2 4 14h7l-1 8 9-12h-7z', m: 'Digital-first business bank', time: 'Often 1–2 weeks', bal: 'Usually low or none', why: 'Quick online opening and low running costs suit a new, small company.', trade: 'Fewer branches and lower credit limits than large banks.' },
    { k: 'ecom', t: 'E-commerce or online', ic: 'M3 4h2l2.4 11h11L21 7H6M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm9 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z', m: 'Digital bank, plus a payment gateway', time: 'Often 1–3 weeks', bal: 'Usually low', why: 'Online banking and easy links to card payment providers.', trade: 'The bank will ask how money comes in: show your website and supplier contracts.' },
    { k: 'sme', t: 'Trading or SME', ic: 'M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6', m: 'Large local bank', time: 'Often 2–4 weeks', bal: 'Often a set minimum, varies by account', why: 'Trade finance, cheque books, payroll (WPS) and relationship managers.', trade: 'Stricter checks and a minimum balance on many accounts.' },
    { k: 'intl', t: 'Owners living abroad', ic: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9Z', m: 'Bank that accepts non-resident owners', time: 'Often 3–6 weeks', bal: 'Varies; often higher', why: 'Some banks accept owners without a UAE visa, usually with a visit or video meeting.', trade: 'Fewer banks to choose from; expect more questions on source of funds.' },
    { k: 'hold', t: 'Holding or investment', ic: 'M4 20V10m6 10V4m6 16v-8m4 8H2', m: 'Large local or international bank', time: 'Often 3–5 weeks', bal: 'Often higher minimums', why: 'Multi-currency accounts and support for larger, cross-border transfers.', trade: 'Detailed ownership and source-of-wealth documents are needed.' }
  ];
  var R = [
    ['Your trade licence and company documents are ready', 'Finish the licence and memorandum first; banks will not open without them.'],
    ['You have an office address with a lease (Ejari) or flexi-desk contract', 'A real business address is one of the first things a bank checks.'],
    ['The main shareholder has a UAE residence visa or Emirates ID', 'Without UAE residence fewer banks accept you, and opening takes longer.'],
    ['You can show where the starting money comes from', 'Prepare bank statements or a short note on the source of funds.'],
    ['You have a short business plan or first contracts and invoices', 'Expected clients, suppliers and monthly turnover help the compliance team.'],
    ['Your business has a website or online profile', 'A simple website or LinkedIn page makes the business easier to verify.']
  ];
  var sec = d.createElement('section'); sec.className = 'bk-sec';
  sec.innerHTML = '<div class="blc-wrap"><div class="bk-head"><span class="sv-k">Bank matcher</span><h2>Which bank is likely to <em>say yes?</em></h2><p>Pick what describes your company. We show the type of bank that usually fits, how long it tends to take and what to watch for.</p></div>' +
    '<div class="bk-grid"><div class="bk-ps" role="tablist">' + P.map(function (x, i) { return '<button type="button" role="tab" data-i="' + i + '"><i><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + x.ic + '"/></svg></i>' + esc(x.t) + '</button>'; }).join('') + '</div><div class="bk-res" aria-live="polite"></div></div>' +
    '<div class="bk-ready"><div class="bk-rl"><span class="sv-k">Approval readiness</span><h3>Will the bank approve you?</h3><p>Tick what you already have. Most refusals come from missing or unclear documents, so this shows what to fix first.</p><div class="bk-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="bk-r0"/><circle cx="60" cy="60" r="52" class="bk-r1"/></svg><b>0%</b><small>ready</small></div></div>' +
    '<div class="bk-rr"><ul class="bk-list">' + R.map(function (r, i) { return '<li><label><input type="checkbox" data-i="' + i + '"><span class="rt-box"></span><span>' + esc(r[0]) + '</span></label></li>'; }).join('') + '</ul><div class="bk-tips" aria-live="polite"></div></div></div></div>';
  var cur = 0;
  function show(i) {
    cur = i; var x = P[i];
    [].forEach.call(sec.querySelectorAll('.bk-ps button'), function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); });
    sec.querySelector('.bk-res').innerHTML = '<small>Usually the best fit</small><h3>' + esc(x.m) + '</h3><p>' + esc(x.why) + '</p><div class="bk-facts"><div><span>Typical time</span><b>' + esc(x.time) + '</b></div><div><span>Minimum balance</span><b>' + esc(x.bal) + '</b></div></div><p class="bk-trade"><b>Watch for:</b> ' + esc(x.trade) + '</p>' +
      '<a class="bk-go" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, I need a business bank account. My company: ' + x.t + '. Which banks would accept us?') + '">Match me with a bank <span>→</span></a><p class="bk-note">Bank terms change often. Your advisor confirms current requirements before you apply.</p>';
    sec.querySelector('.bk-res').classList.remove('kt-pop'); void sec.offsetWidth; sec.querySelector('.bk-res').classList.add('kt-pop');
  }
  function ready() {
    var box = [].slice.call(sec.querySelectorAll('.bk-list input')), n = box.filter(function (b) { return b.checked; }).length, pct = Math.round(n / box.length * 100);
    sec.querySelector('.bk-ring b').textContent = pct + '%';
    sec.querySelector('.bk-r1').style.strokeDashoffset = 327 - 327 * pct / 100;
    var miss = box.filter(function (b) { return !b.checked; }).map(function (b) { return R[+b.getAttribute('data-i')][1]; });
    sec.querySelector('.bk-tips').innerHTML = miss.length ? '<b>Fix these first</b><ul>' + miss.slice(0, 3).map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '<b class="bk-ok">You look ready to apply.</b><a target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, my documents for a business bank account are ready. Can you submit my application?') + '">Start my bank application →</a>';
  }
  sec.addEventListener('click', function (e) { var b = e.target.closest('.bk-ps button'); if (b) show(+b.getAttribute('data-i')); });
  sec.addEventListener('change', ready);
  show(0); ready();
  var at = d.querySelector('.kt-band') || d.querySelector('.tc-inline-sec') || (d.querySelector('h1') && d.querySelector('h1').closest('section'));
  if (at) at.parentNode.insertBefore(sec, at.nextSibling);
})();
