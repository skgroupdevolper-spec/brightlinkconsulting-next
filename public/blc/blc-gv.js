/* Golden Visa pages: profile-based eligibility check. Pick a profile, answer its key conditions, get a clear result. General guidance; the authority decides. */
(function () {
  var d = document, p = location.pathname.toLowerCase().replace(/^\/[a-z]{2}(?=\/)/, '');
  if (!/golden-visa|retirement-visa|property-visa|property-investor/.test(p) || !d.body.classList.contains('blc-content') || d.querySelector('.hp-root,.hpx')) return;
  var pre = d.querySelector('.gv-sec'); if (pre && pre.__gv) return;
  var WA = 'https://wa.me/971566556645?text=';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var P = [
    { t: 'Property owner', y: '10 years', ic: 'M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6', q: ['Your UAE property (or properties) is worth AED 2 million or more', 'The property is registered in your name (or jointly with your spouse)', 'If mortgaged, the bank can issue a no-objection letter'] },
    { t: 'Company owner / investor', y: '10 years', ic: 'M4 7h16v12H4zM9 7V5h6v2M4 12h16', q: ['Your capital in a UAE company is AED 2 million or more', 'The company is active with a valid trade licence', 'You can show audited accounts or proof of the investment'] },
    { t: 'Skilled professional', y: '10 years', ic: 'M4 5h16v10H4zM2 19h20', q: ['Your monthly salary is AED 30,000 or more', 'You hold at least a bachelor’s degree (attested)', 'You have a valid UAE employment contract'] },
    { t: 'Retiree (55+)', y: '5 years', ic: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2', q: ['You are 55 or older', 'You have property or savings of AED 1 million, or a steady monthly retirement income', 'You have worked in the UAE or abroad for a long career, or meet the income rule'] },
    { t: 'Bank deposit', y: '10 years', ic: 'M3 10 12 4l9 6M5 10v8m4-8v8m6-8v8m4-8v8M3 21h18', q: ['You can keep AED 2 million in a UAE fixed deposit', 'The deposit is held for the required period', 'The bank can issue the deposit letter for immigration'] },
    { t: 'Creative or talent', y: '10 years', ic: 'm12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z', q: ['You work in culture, arts, media, design or a recognised talent field', 'You can get an endorsement from the relevant culture authority', 'You have proof of achievements, awards or a recognised portfolio'] },
    { t: 'Outstanding student', y: '5–10 years', ic: 'M22 10 12 5 2 10l10 5 10-5ZM6 12v5c3 2 9 2 12 0v-5', q: ['You graduated from a recognised university with high distinction (e.g. GPA 3.5+)', 'Or you are a top-ranked high school student in the UAE', 'Your certificates are attested'] }
  ];
  var sec = pre || d.createElement('section'); sec.__gv = 1; if (!pre) sec.className = 'gv-sec bk-sec';
  if (!pre) sec.innerHTML = '<div class="blc-wrap"><div class="bk-head"><span class="sv-k">Eligibility check</span><h2>Are you eligible for a <em>Golden Visa?</em></h2><p>Pick the profile that fits you and tick what is true. You get an instant answer and the next step.</p></div>' +
    '<div class="gv-ps" role="tablist">' + P.map(function (x, i) { return '<button type="button" role="tab" data-i="' + i + '"><i><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + x.ic + '"/></svg></i><span><b>' + esc(x.t) + '</b><small>' + esc(x.y) + '</small></span></button>'; }).join('') + '</div>' +
    '<div class="gv-body"><ul class="gv-q bk-list"></ul><div class="gv-out" aria-live="polite"></div></div>' +
    '<p class="ct-note">General guidance from published rules. Conditions differ by emirate and change from time to time; the immigration authority makes the final decision.</p></div>';
  var cur = 0;
  function render() {
    var x = P[cur];
    [].forEach.call(sec.querySelectorAll('.gv-ps button'), function (b, j) { b.classList.toggle('on', j === cur); b.setAttribute('aria-selected', j === cur); });
    sec.querySelector('.gv-q').innerHTML = x.q.map(function (q, i) { return '<li><label><input type="checkbox" data-i="' + i + '"><span class="rt-box"></span><span>' + esc(q) + '</span></label></li>'; }).join('');
    out();
  }
  function out() {
    var x = P[cur], n = sec.querySelectorAll('.gv-q input:checked').length, all = x.q.length;
    var st = n === all ? 'ok' : n >= all - 1 ? 'mid' : 'no';
    var head = { ok: 'You look eligible', mid: 'Almost there', no: 'Not yet' }[st];
    var txt = { ok: 'You meet the main conditions for the ' + x.t + ' route (' + x.y + '). We can check your documents and start the application.', mid: 'One condition is missing. Often it can be solved, for example by combining properties or attesting a certificate. Ask us how.', no: 'This route may not fit yet. Another profile could suit you better; try a different one or ask an advisor.' }[st];
    sec.querySelector('.gv-out').innerHTML = '<div class="sv-res sv-' + st + '"><b>' + head + '</b><i class="sv-bar"><u style="width:' + (n / all * 100) + '%"></u></i><p>' + esc(txt) + '</p>' +
      '<a target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, Golden Visa eligibility check: ' + x.t + ' route, ' + n + ' of ' + all + ' conditions met. Can you confirm and tell me the next step?') + '">' + (st === 'ok' ? 'Start my Golden Visa →' : 'Ask an advisor →') + '</a></div>';
  }
  sec.addEventListener('click', function (e) { var b = e.target.closest('.gv-ps button'); if (b) { cur = +b.getAttribute('data-i'); render(); } });
  sec.addEventListener('change', out);
  cur = /retire/.test(p) ? 3 : /property/.test(p) ? 0 : 0; render();
  var at = d.querySelector('.kt-band') || d.querySelector('.tc-inline-sec') || (d.querySelector('h1') && d.querySelector('h1').closest('section'));
  if (at && !pre) at.parentNode.insertBefore(sec, at.nextSibling);
})();
