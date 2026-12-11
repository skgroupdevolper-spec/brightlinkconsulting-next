/* Service pages toolkit: "Do you need this?" check, expiry checker for renewals, and a quote builder that sends the details on WhatsApp.
   No invented prices: every tool ends with a real advisor confirming the exact quote. */
(function () {
  var d = document, p = location.pathname.toLowerCase().replace(/^\/[a-z]{2}(?=\/)/, ''), b = d.body;
  var HPK = d.querySelector('.hp-root,.hpx'), ONLYNEED = !!HPK && /\bneed\b/.test(HPK.getAttribute('data-keep') || '');
  if (!b.classList.contains('blc-content') || !/^\/(services|business-setup|golden-visa)\//.test(p) || (HPK && !ONLYNEED) || d.querySelector('.sv-tool')) return;
  var WA = 'https://wa.me/971566556645?text=';
  var h1 = d.querySelector('h1'), title = h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : 'this service';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 1. "Do you need this?" ---------- */
  var NEED = [
    { m: /corporate-tax|tax-and-vat|regulations-legal-compliance/, t: 'Do you need to register for corporate tax?', q: [
      ['Is your company licensed in the UAE (mainland or free zone)?', 1],
      ['Is the company still active (not liquidated)?', 1],
      ['Are you a natural person doing business with turnover above AED 1 million a year?', 0]],
      ok: 'Yes, you need to register. Every UAE company has to register for corporate tax, even when no tax is due, and late registration carries a fine.',
      no: 'You may not need to register right now. Ask us to check your exact situation before the next deadline.' },
    { m: /vat-/, t: 'Do you need to register for VAT?', q: [
      ['Did your taxable sales or imports in the last 12 months pass AED 375,000?', 1],
      ['Do you expect them to pass AED 375,000 in the next 30 days?', 1],
      ['Are your sales or expenses above AED 187,500 (voluntary registration)?', 0]],
      ok: 'VAT registration is mandatory for you. Register within 30 days of passing the threshold to avoid the late registration penalty.',
      mid: 'You can register voluntarily. It lets you recover VAT on your costs, but you then file returns every period.',
      no: 'You do not need VAT registration yet. Keep an eye on your rolling 12-month sales.' },
    { m: /audit|accounting/, t: 'Do you need audited accounts?', q: [
      ['Is your company in a free zone that asks for audited accounts at renewal?', 1],
      ['Do you claim the free zone 0% corporate tax rate?', 1],
      ['Is your yearly revenue above AED 50 million?', 1]],
      ok: 'You need audited financial statements. Start the audit two to three months before your deadline.',
      no: 'An audit may not be compulsory for you, but clean books are still required for corporate tax.' },
    { m: /free-zone|freezone/, t: 'Is a free zone right for your business?', q: [
      ['Will most of your customers be outside the UAE or online?', 1],
      ['Do you want 100% ownership with a quick, low-cost start?', 1],
      ['Do you need to sell directly to shops, homes or government in the UAE?', 0]],
      ok: 'A free zone suits you: full ownership, fast setup and simple running costs. Use the explorer below to compare zones.',
      mid: 'A free zone can work, but selling directly inside the UAE needs a distributor or a mainland licence. Ask us which route costs less for you.',
      no: 'A mainland licence may suit you better, as it lets you trade anywhere in the UAE. Compare both with an advisor.' },
    { m: /aml|ubo|beneficial/, t: 'Do AML rules apply to your business?', q: [
      ['Do you work in real estate brokerage?', 1],
      ['Do you trade gold, precious metals or stones?', 1],
      ['Do you provide accounting or company services to clients?', 1]],
      ok: 'AML duties apply to you: goAML registration, a written policy, customer checks and record keeping.',
      no: 'Full AML duties may not apply, but every company must keep an up-to-date UBO register.' }
  ];
  var need = NEED.filter(function (n) { return n.m.test(p); })[0];

  /* ---------- 2. expiry checker (renewals) ---------- */
  var EXP = /renew|cancellation|emirates-id/.test(p) ? (/licen/.test(p) ? 'trade licence' : /emirates-id/.test(p) ? 'Emirates ID' : 'residence visa') : '';

  /* ---------- 3. quote builder options ---------- */
  var Q = [
    { m: /attestation|mofa|mea|notary|legaliz|translation|poa/, f: [['Documents', ['1', '2–3', '4–6', '7+']], ['Issued in', ['UAE', 'India', 'Pakistan', 'UK / Europe', 'Other country']], ['Timing', ['Standard', 'Urgent']]] },
    { m: /visa|emirates-id|medical|labor|employment|sponsor/, f: [['Who for', ['Myself', 'Family', 'Employee', 'Domestic worker']], ['People', ['1', '2', '3–5', '6+']], ['Inside the UAE now?', ['Yes', 'No']]] },
    { m: /tax|vat|fta|audit|account|aml|ubo|trc/, f: [['Company type', ['Mainland', 'Free zone', 'Offshore']], ['Yearly revenue', ['Under AED 375k', 'AED 375k–3m', 'AED 3m–50m', 'Above AED 50m']], ['Books up to date?', ['Yes', 'Partly', 'No']]] },
    { m: /licen|setup|formation|company|liquidation|office|bank|trademark|intellectual|mainland|free-zone|offshore/, f: [['Company type', ['Mainland', 'Free zone', 'Offshore', 'Not sure']], ['Emirate', ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Other']], ['Timing', ['This month', 'Next 3 months', 'Just exploring']]] }
  ];
  var qb = Q.filter(function (x) { return x.m.test(p); })[0] || { f: [['Timing', ['This week', 'This month', 'Just exploring']], ['Contact by', ['WhatsApp', 'Phone call', 'Email']]] };

  function after(el, node) { el.parentNode.insertBefore(node, el.nextSibling); }
  var secs = [].filter.call(d.querySelectorAll('main section, .bl-page > section, section.blc-sec'), function (s) { return !s.closest('.blc-hero') && s.offsetParent !== null && !s.matches('.blc-ctasec'); });
  var heroSec = h1 && h1.closest('section');

  /* build: need check */
  if (need) {
    var nq = d.createElement('section'); nq.className = 'sv-tool sv-need';
    nq.innerHTML = '<div class="blc-wrap"><div class="sv-card"><div class="sv-l"><span class="sv-k">30-second check</span><h2>' + esc(need.t) + '</h2><p>Answer three quick questions. You get a clear answer, and you can send it to an advisor.</p></div>' +
      '<div class="sv-r"><ol class="sv-qs">' + need.q.map(function (q, i) { return '<li><span>' + esc(q[0]) + '</span><div class="sv-yn" data-i="' + i + '"><button type="button" data-v="1">Yes</button><button type="button" data-v="0">No</button></div></li>'; }).join('') + '</ol><div class="sv-out" aria-live="polite"></div></div></div></div>';
    var ans = {};
    nq.addEventListener('click', function (e) {
      var bt = e.target.closest('.sv-yn button'); if (!bt) return;
      var g = bt.parentNode; ans[g.getAttribute('data-i')] = +bt.getAttribute('data-v');
      [].forEach.call(g.children, function (x) { x.classList.toggle('on', x === bt); });
      if (Object.keys(ans).length < need.q.length) return;
      var strong = need.q.some(function (q, i) { return q[1] && ans[i]; }), soft = need.q.some(function (q, i) { return !q[1] && ans[i]; });
      var key = need.m.source.indexOf('free-zone') > -1 ? (ans[2] ? (strong ? 'mid' : 'no') : (strong ? 'ok' : 'mid')) : strong ? 'ok' : soft && need.mid ? 'mid' : soft ? 'ok' : 'no';
      var msg = 'Hi Brightlink, I did the check "' + need.t + '". ' + need.q.map(function (q, i) { return q[0] + ' ' + (ans[i] ? 'Yes' : 'No'); }).join('; ') + '. Can you confirm?';
      nq.querySelector('.sv-out').innerHTML = '<div class="sv-res sv-' + key + '"><b>' + (need.m.source.indexOf('free-zone') > -1 ? (key === 'ok' ? 'Free zone fits you' : key === 'mid' ? 'Possible, with a catch' : 'Look at mainland') : key === 'ok' ? 'You need it' : key === 'mid' ? 'Optional for you' : 'Probably not yet') + '</b><p>' + esc(need[key]) + '</p><a target="_blank" rel="noopener" href="' + WA + encodeURIComponent(msg) + '">Confirm with an advisor →</a></div>';
    });
    if (heroSec) after(d.querySelector('.tc-inline-sec') && d.querySelector('.tc-inline-sec').previousElementSibling === heroSec ? d.querySelector('.tc-inline-sec') : heroSec, nq);
  }

  if (ONLYNEED) return;
  /* build: expiry checker */
  if (EXP) {
    var ex = d.createElement('section'); ex.className = 'sv-tool sv-exp';
    ex.innerHTML = '<div class="blc-wrap"><div class="sv-card"><div class="sv-l"><span class="sv-k">Expiry checker</span><h2>When does your ' + esc(EXP) + ' expire?</h2><p>Pick the expiry date. We show how many days you have, what to do now, and you can save a reminder to your calendar.</p></div>' +
      '<div class="sv-r"><label class="sv-date"><span>Expiry date</span><input type="date"></label><div class="sv-out" aria-live="polite"><p class="sv-hint">Choose a date to see your status.</p></div></div></div></div>';
    var inp = ex.querySelector('input');
    inp.addEventListener('change', function () {
      if (!inp.value) return;
      var t = new Date(inp.value + 'T00:00:00'), now = new Date(); now.setHours(0, 0, 0, 0);
      var days = Math.round((t - now) / 864e5), st = days < 0 ? 'late' : days <= 30 ? 'soon' : days <= 90 ? 'plan' : 'ok';
      var txt = { late: 'Expired ' + (-days) + ' day' + (days === -1 ? '' : 's') + ' ago. Renew as soon as possible: fines and service blocks can apply after expiry.', soon: days + ' days left. Start the renewal now; papers and approvals take time.', plan: days + ' days left. A good time to collect documents and book any medical or tenancy renewals.', ok: days + ' days left. You are fine for now. Save a reminder for 60 days before.' }[st];
      var pct = Math.max(0, Math.min(100, days / 365 * 100));
      var rem = new Date(t.getTime() - 60 * 864e5), f = function (x) { return x.toISOString().slice(0, 10).replace(/-/g, ''); };
      var ics = 'data:text/calendar;charset=utf-8,' + encodeURIComponent('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Brightlink//Reminder//EN\r\nBEGIN:VEVENT\r\nUID:' + Date.now() + '@brightlinkconsulting.ae\r\nDTSTAMP:' + f(new Date()) + 'T000000Z\r\nDTSTART;VALUE=DATE:' + f(rem) + '\r\nSUMMARY:Renew ' + EXP + ' (expires ' + inp.value + ')\r\nDESCRIPTION:Brightlink can handle the renewal: +971 56 655 6645\r\nEND:VEVENT\r\nEND:VCALENDAR');
      ex.querySelector('.sv-out').innerHTML = '<div class="sv-res sv-' + (st === 'late' ? 'no' : st === 'soon' ? 'mid' : 'ok') + '"><b>' + (st === 'late' ? 'Expired' : st === 'soon' ? 'Renew now' : st === 'plan' ? 'Plan ahead' : 'All good') + '</b><i class="sv-bar"><u style="width:' + pct + '%"></u></i><p>' + esc(txt) + '</p>' +
        '<div class="sv-acts"><a target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, my ' + EXP + ' expires on ' + inp.value + '. Please help me renew it.') + '">Renew with Brightlink →</a><a class="sv-ics" download="brightlink-reminder.ics" href="' + ics + '">Save a reminder</a></div></div>';
    });
    var anchor = d.querySelector('.sv-need') || (d.querySelector('.tc-inline-sec') && d.querySelector('.tc-inline-sec').previousElementSibling === heroSec ? d.querySelector('.tc-inline-sec') : heroSec);
    if (anchor) after(anchor, ex);
  }

  /* build: quote builder, before the FAQ / reviews / final call */
  var qs = d.createElement('section'); qs.className = 'sv-tool sv-quote';
  qs.innerHTML = '<div class="blc-wrap"><div class="sv-card sv-dark"><div class="sv-l"><span class="sv-k">Your exact quote</span><h2>Get a fixed price for ' + esc(title.length > 60 ? 'this service' : title) + '</h2><p>Pick what fits. We send one written price with government fees at cost, usually within the hour on working days.</p><ul class="sv-trust"><li>No hidden charges</li><li>Nothing paid upfront</li><li>One advisor from start to end</li></ul></div>' +
    '<div class="sv-r">' + qb.f.map(function (f, i) { return '<div class="sv-f"><span>' + esc(f[0]) + '</span><div class="sv-opts" data-k="' + esc(f[0]) + '">' + f[1].map(function (o, j) { return '<button type="button"' + (j === 0 ? ' class="on"' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div></div>'; }).join('') +
    '<a class="sv-send" target="_blank" rel="noopener" href="#">Send on WhatsApp <span>→</span></a></div></div></div>';
  function link() {
    var parts = [].map.call(qs.querySelectorAll('.sv-opts'), function (g) { var on = g.querySelector('.on'); return g.getAttribute('data-k') + ': ' + (on ? on.textContent : '-'); });
    qs.querySelector('.sv-send').href = WA + encodeURIComponent('Hi Brightlink, I would like a quote for ' + title + '. ' + parts.join(', ') + '.');
  }
  qs.addEventListener('click', function (e) { var bt = e.target.closest('.sv-opts button'); if (!bt) return; [].forEach.call(bt.parentNode.children, function (x) { x.classList.toggle('on', x === bt); }); link(); });
  link();
  var before = d.querySelector('.kt-faq') && d.querySelector('.kt-faq').closest('section') || d.querySelector('.rv-sec') || d.querySelector('.blc-ctasec');
  if (before && before.parentNode) before.parentNode.insertBefore(qs, before);
})();
