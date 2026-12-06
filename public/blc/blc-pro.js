/* PRO, visa and attestation pages: "What do you need done?" task finder and a "Will it be rejected?" document check. */
(function () {
  var d = document, p = location.pathname.toLowerCase().replace(/^\/[a-z]{2}(?=\/)/, '');
  if (!d.body.classList.contains('blc-content') || !/^\/services\//.test(p) || d.querySelector('.pr-sec')) return;
  var isPro = /pro-|labor|emirates-id|medical|visa-renewal|visa-services|legaliz|attestation|mofa|mea-|notary|translation|poa/.test(p);
  var isVisa = /visa|emirates-id|medical|labor|employment/.test(p);
  if (!isPro && !isVisa) return;
  var WA = 'https://wa.me/971566556645?text=';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var T = [
    { t: 'New residence visa', a: 'GDRFA / ICP', s: ['Entry permit', 'Medical fitness test', 'Emirates ID biometrics', 'Visa stamping or e-visa'], k: ['Passport copy', 'Photo, white background', 'Sponsor documents', 'Medical certificate'] },
    { t: 'Visa renewal', a: 'GDRFA / ICP', s: ['Medical test (where needed)', 'Renewal application', 'Emirates ID renewal'], k: ['Passport with 6+ months validity', 'Current visa and Emirates ID', 'Tenancy or sponsor documents'] },
    { t: 'Visa cancellation', a: 'GDRFA / ICP and MOHRE', s: ['Cancel work permit (if employed)', 'Cancel residence visa', 'Grace period starts'], k: ['Passport and visa copy', 'Signed cancellation form', 'Clearance of fines'] },
    { t: 'Work permit / labour card', a: 'MOHRE', s: ['Quota and offer letter', 'Work permit approval', 'Contract signing'], k: ['Trade licence and establishment card', 'Employee passport and photo', 'Qualification certificates (some jobs)'] },
    { t: 'Emirates ID', a: 'ICP', s: ['Application typing', 'Biometrics appointment', 'Card delivery'], k: ['Passport and visa', 'Photo', 'Old Emirates ID (renewal)'] },
    { t: 'Establishment card', a: 'GDRFA / ICP', s: ['Application with licence', 'Approval', 'Card issued'], k: ['Trade licence', 'Memorandum of association', 'Owner passport and visa'] },
    { t: 'Document attestation', a: 'Home country, UAE embassy, MOFA', s: ['Home-country attestation', 'UAE embassy attestation', 'MOFA attestation in the UAE', 'Legal translation (if needed)'], k: ['Original document', 'Passport copy', 'Authorisation letter'] }
  ];
  var R = [
    ['Passport is valid for at least 6 more months', 'Renew the passport first; most applications need 6 months validity.'],
    ['Photo is recent, on a white background', 'Old or off-spec photos are a top reason for returns.'],
    ['Names are spelled the same on every document', 'A single letter difference between passport and certificate causes rejection.'],
    ['Certificates are attested (home country and MOFA)', 'Degree, marriage and birth certificates usually need full attestation.'],
    ['No unpaid fines or overstay on your file', 'Open fines block new applications until they are cleared.'],
    ['Sponsor documents are current (licence, tenancy, salary)', 'An expired licence or tenancy stops family and employee visas.']
  ];
  var sec = d.createElement('section'); sec.className = 'pr-sec bk-sec';
  var html = '<div class="blc-wrap">';
  if (isPro) html += '<div class="bk-head"><span class="sv-k">Task finder</span><h2>What do you need <em>done?</em></h2><p>Pick the job. We show who handles it, the steps and what to bring, then take it off your hands.</p></div>' +
    '<div class="bk-grid"><div class="bk-ps pr-ps" role="tablist">' + T.map(function (x, i) { return '<button type="button" role="tab" data-i="' + i + '"><i>' + String(i + 1).padStart(2, '0') + '</i>' + esc(x.t) + '</button>'; }).join('') + '</div><div class="bk-res pr-res" aria-live="polite"></div></div>';
  if (isVisa || /attest|mofa|mea-/.test(p)) html += '<div class="bk-ready pr-ready"><div class="bk-rl"><span class="sv-k">Rejection check</span><h3>Will your application go through?</h3><p>Tick what is true. These six points cause most returned and rejected applications.</p><div class="bk-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="bk-r0"/><circle cx="60" cy="60" r="52" class="bk-r1"/></svg><b>0%</b><small>ready</small></div></div>' +
    '<div class="bk-rr"><ul class="bk-list">' + R.map(function (r, i) { return '<li><label><input type="checkbox" data-i="' + i + '"><span class="rt-box"></span><span>' + esc(r[0]) + '</span></label></li>'; }).join('') + '</ul><div class="bk-tips" aria-live="polite"></div></div></div>';
  sec.innerHTML = html + '</div>';
  function show(i) {
    var x = T[i];
    [].forEach.call(sec.querySelectorAll('.pr-ps button'), function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); });
    sec.querySelector('.pr-res').innerHTML = '<small>Handled by</small><h3>' + esc(x.a) + '</h3><ol class="pr-steps">' + x.s.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol><p class="bk-trade"><b>Bring:</b> ' + x.k.map(esc).join(' · ') + '</p>' +
      '<a class="bk-go" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, I need help with: ' + x.t + '. What does it cost and how long does it take?') + '">Do it for me <span>→</span></a><p class="bk-note">Steps can differ by emirate and case. Your PRO confirms the exact list.</p>';
  }
  function ready() {
    var box = [].slice.call(sec.querySelectorAll('.bk-list input')); if (!box.length) return;
    var n = box.filter(function (b) { return b.checked; }).length, pct = Math.round(n / box.length * 100);
    sec.querySelector('.bk-ring b').textContent = pct + '%';
    sec.querySelector('.bk-r1').style.strokeDashoffset = 327 - 327 * pct / 100;
    var miss = box.filter(function (b) { return !b.checked; }).map(function (b) { return R[+b.getAttribute('data-i')][1]; });
    sec.querySelector('.bk-tips').innerHTML = miss.length ? '<b>Fix these first</b><ul>' + miss.slice(0, 3).map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '<b class="bk-ok">Your file looks ready.</b><a target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, my documents are ready. Please start my application.') + '">Start my application →</a>';
  }
  sec.addEventListener('click', function (e) { var b = e.target.closest('.pr-ps button'); if (b) show(+b.getAttribute('data-i')); });
  sec.addEventListener('change', ready);
  if (isPro) show(/attest|mofa|mea-|notary|translation|legaliz|poa/.test(p) ? 6 : /emirates-id/.test(p) ? 4 : /cancel/.test(p) ? 2 : /labor|employment/.test(p) ? 3 : 0);
  ready();
  var at = d.querySelector('.sv-exp') || d.querySelector('.sv-need') || d.querySelector('.kt-band') || d.querySelector('.tc-inline-sec') || (d.querySelector('h1') && d.querySelector('h1').closest('section'));
  if (at) at.parentNode.insertBefore(sec, at.nextSibling);
})();
