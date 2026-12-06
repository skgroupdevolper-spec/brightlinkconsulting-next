/* Corporate tax pages: tax estimator (0% up to AED 375,000, 9% above), Small Business Relief check, and the return deadline from your year end. */
(function () {
  var d = document, p = location.pathname.toLowerCase().replace(/^\/[a-z]{2}(?=\/)/, '');
  if (!/corporate-tax|tax-and-vat|regulations-legal-compliance/.test(p) || !d.body.classList.contains('blc-content') || d.querySelector('.ct-sec')) return;
  var WA = 'https://wa.me/971566556645?text=';
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function num(v) { return +String(v).replace(/[^\d.]/g, '') || 0; }
  var sec = d.createElement('section'); sec.className = 'ct-sec';
  sec.innerHTML = '<div class="blc-wrap"><div class="bk-head"><span class="sv-k">Corporate tax estimator</span><h2>How much corporate tax <em>will you pay?</em></h2><p>Enter your yearly figures. We apply the UAE rates: 0% on the first AED 375,000 of taxable profit and 9% above it, and check Small Business Relief.</p></div>' +
    '<div class="ct-grid"><div class="ct-in">' +
    '<label><span>Yearly revenue (AED)</span><input inputmode="numeric" class="ct-rev" value="1,200,000"></label>' +
    '<label><span>Yearly expenses (AED)</span><input inputmode="numeric" class="ct-exp" value="700,000"></label>' +
    '<label><span>Financial year ends on</span><input type="date" class="ct-fye"></label>' +
    '<div class="ct-fz"><span>Company type</span><div class="sv-opts"><button type="button" class="on" data-v="ml">Mainland</button><button type="button" data-v="fz">Free zone</button></div></div>' +
    '</div><div class="ct-out" aria-live="polite"></div></div>' +
    '<p class="ct-note">An estimate only. Adjustments such as non-deductible expenses, exempt income, losses carried forward or group relief change the figure. Your advisor works out the exact amount.</p></div>';
  var zone = 'ml';
  var fye = sec.querySelector('.ct-fye'); fye.value = new Date().getFullYear() + '-12-31';
  function upd() {
    var rev = num(sec.querySelector('.ct-rev').value), exp = num(sec.querySelector('.ct-exp').value), prof = Math.max(0, rev - exp);
    var tax = Math.max(0, prof - 375000) * 0.09, sbr = rev <= 3000000;
    var due = '';
    if (fye.value) { var e = new Date(fye.value + 'T00:00:00'); var dd = new Date(e.getFullYear(), e.getMonth() + 10, 0); due = dd.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
    var main = zone === 'fz'
      ? '<small>Free zone company</small><b class="ct-big">0% <span>or</span> 9%</b><p>Qualifying income of a Qualifying Free Zone Person is taxed at 0%. Other income is taxed like a mainland company: about <b>AED ' + fmt(tax) + '</b> on these figures. The 0% rate needs audited accounts and real activity in the zone.</p>'
      : '<small>Estimated corporate tax</small><b class="ct-big">AED ' + fmt(tax) + '</b><p>Taxable profit about AED ' + fmt(prof) + '. The first AED 375,000 is at 0%' + (prof > 375000 ? ', and AED ' + fmt(prof - 375000) + ' at 9%.' : ', so no tax is due on these figures. You still need to register and file a return.') + (sbr && tax > 0 ? ' If you elect Small Business Relief, the tax for the period is AED 0.' : '') + '</p>';
    sec.querySelector('.ct-out').innerHTML = main +
      '<div class="ct-rows"><div class="' + (sbr ? 'ok' : 'no') + '"><span>Small Business Relief</span><b>' + (sbr ? 'Possibly eligible' : 'Not eligible') + '</b><small>' + (sbr ? 'Revenue of AED 3 million or less: you can elect to be treated as having no taxable income, for tax periods ending by 31 December 2026.' : 'Revenue above AED 3 million.') + '</small></div>' +
      (due ? '<div><span>Return and payment due</span><b>' + due + '</b><small>Nine months after your financial year ends.</small></div>' : '') + '</div>' +
      '<a class="bk-go" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, corporate tax estimate: revenue AED ' + fmt(rev) + ', expenses AED ' + fmt(exp) + ', ' + (zone === 'fz' ? 'free zone' : 'mainland') + ' company, year end ' + fye.value + '. Can you check my registration and return?') + '">Check this with a tax advisor <span>→</span></a>';
  }
  sec.addEventListener('input', function (e) { if (e.target.matches('.ct-rev,.ct-exp')) { var c = e.target.value.replace(/[^\d]/g, ''); e.target.value = c ? (+c).toLocaleString('en-US') : ''; } upd(); });
  sec.addEventListener('change', upd);
  sec.addEventListener('click', function (e) { var b = e.target.closest('.ct-fz button'); if (!b) return; zone = b.getAttribute('data-v'); [].forEach.call(b.parentNode.children, function (x) { x.classList.toggle('on', x === b); }); upd(); });
  upd();
  var at = d.querySelector('.sv-need') || d.querySelector('.kt-band') || d.querySelector('.tc-inline-sec') || (d.querySelector('h1') && d.querySelector('h1').closest('section'));
  if (at) at.parentNode.insertBefore(sec, at.nextSibling);
})();
