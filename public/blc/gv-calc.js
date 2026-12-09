/* Golden Visa cost calculator: route, eligibility check, family, medical, AED / USD, per-person breakdown,
   WhatsApp, apply and print. Government figures as published on brightlink.ae (checked 7 Oct 2026). */
(function () {
  'use strict';
  var box = document.getElementById('gvc');
  if (!box) return;

  var F = {
    dld: 5284,          // DLD and admin fees (property route)
    imm: 2710,          // immigration and visa (10-year)
    eid: 1185,          // Emirates ID (10 years)
    med: 320,           // medical fitness, normal
    medVip: 750,        // medical fitness, VIP
    famFile: 283,       // family file opening, one-off
    usd: 3.6725         // AED per USD (fixed peg)
  };
  var ROUTES = [
    { id: 'property', t: 'Property investor', s: 'Own property worth AED 2 million or more', ic: '🏠' },
    { id: 'salary', t: 'Skilled professional', s: 'Monthly salary of AED 30,000 or more', ic: '💼' },
    { id: 'investor', t: 'Investor or entrepreneur', s: 'Investment of AED 2 million or more, or an approved project', ic: '📈' },
    { id: 'talent', t: 'Creative or special talent', s: 'Artists, athletes, scientists, innovators', ic: '🎨' },
    { id: 'student', t: 'Outstanding student', s: 'Top students and graduates', ic: '🎓' },
    { id: 'frontline', t: 'Frontline or humanitarian', s: 'Frontline heroes and humanitarian workers', ic: '🤝' }
  ];
  var st = { route: 'property', value: 2000000, salary: 30000, inside: true, vip: false, spouse: 0, kids: 0, adultKids: 0, parents: 0, firstFile: true, cur: 'AED' };

  var fmt = function (aed) {
    var v = st.cur === 'USD' ? aed / F.usd : aed;
    return (st.cur === 'USD' ? 'USD ' : 'AED ') + Math.round(v).toLocaleString('en-US');
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function people() {
    var med = st.vip ? F.medVip : F.med, medL = st.vip ? 'Medical fitness (VIP)' : 'Medical fitness';
    var main = [{ l: 'Immigration and visa (10 years)', a: F.imm }, { l: 'Emirates ID (10 years)', a: F.eid }, { l: medL, a: med }];
    if (st.route === 'property') main.unshift({ l: 'DLD and admin fees', a: F.dld });
    var out = [{ who: 'You (main applicant)', lines: main }];
    var adult = [{ l: 'Immigration and visa (10 years)', a: F.imm }, { l: 'Emirates ID (10 years)', a: F.eid }, { l: medL, a: med }];
    var child = [{ l: 'Immigration and visa (10 years)', a: F.imm }, { l: 'Emirates ID (10 years)', a: F.eid }];
    for (var i = 0; i < st.spouse; i++) out.push({ who: 'Spouse', lines: adult });
    for (i = 0; i < st.kids; i++) out.push({ who: 'Child under 18 ' + (st.kids > 1 ? '#' + (i + 1) : ''), lines: child });
    for (i = 0; i < st.adultKids; i++) out.push({ who: 'Child 18 or over ' + (st.adultKids > 1 ? '#' + (i + 1) : ''), lines: adult });
    for (i = 0; i < st.parents; i++) out.push({ who: 'Parent ' + (st.parents > 1 ? '#' + (i + 1) : ''), lines: adult });
    if (out.length > 1 && st.firstFile) out.push({ who: 'Family file', lines: [{ l: 'Family file opening (one-off)', a: F.famFile }] });
    out.forEach(function (p) { p.total = p.lines.reduce(function (s, x) { return s + x.a; }, 0); });
    return out;
  }

  function check() {
    if (st.route === 'property') {
      var v = st.value;
      if (v >= 2000000) return { ok: true, t: 'Eligible for the 10-year Golden Visa', d: 'Your property meets the AED 2 million minimum. Off-plan and mortgaged property can also qualify, subject to developer and bank letters.' };
      if (v >= 1000000) return { ok: false, t: 'Below AED 2 million', d: 'Not enough for the 10-year route. If you are 55 or over, the 5-year retirement visa (property from AED 1 million) may suit you. A 2-year property investor visa is another option.' };
      if (v >= 750000) return { ok: false, t: 'Below AED 2 million', d: 'This value does not reach the Golden Visa. A 2-year property investor visa may be possible. Ask us which route fits.' };
      return { ok: false, t: 'Below the property thresholds', d: 'Property under AED 750,000 does not qualify on its own. Talk to us about other routes.' };
    }
    if (st.route === 'salary') {
      return st.salary >= 30000
        ? { ok: true, t: 'Salary meets the AED 30,000 minimum', d: 'You also need a valid employment contract and, in most cases, an attested degree. We check the full list with you.' }
        : { ok: false, t: 'Salary below AED 30,000', d: 'The professional route needs a monthly salary of AED 30,000 or more. Other routes may still fit, ask us.' };
    }
    return { ok: null, t: 'Eligibility checked by your advisor', d: 'This route depends on approvals or recommendations. Government fees below are the same as for other Golden Visa routes.' };
  }

  function ui() {
    var ps = people(), total = ps.reduce(function (s, p) { return s + p.total; }, 0), c = check();
    var cats = { dld: 0, imm: 0, eid: 0, med: 0, other: 0 };
    ps.forEach(function (p) { p.lines.forEach(function (x) {
      if (/DLD/.test(x.l)) cats.dld += x.a; else if (/Immigration/.test(x.l)) cats.imm += x.a; else if (/Emirates ID/.test(x.l)) cats.eid += x.a; else if (/Medical/.test(x.l)) cats.med += x.a; else cats.other += x.a;
    }); });
    var bar = [['imm', 'Immigration & visa', '#EB2433'], ['eid', 'Emirates ID', '#ff7a85'], ['dld', 'DLD & admin', '#C4121F'], ['med', 'Medical', '#ffb3ba'], ['other', 'Family file', '#f3d0d4']]
      .filter(function (b) { return cats[b[0]] > 0; });
    var stepper = function (k, label, hint) {
      return '<div class="gv-step"><div><b>' + label + '</b><small>' + hint + '</small></div><div class="gv-num"><button type="button" data-dec="' + k + '" aria-label="Fewer">−</button><output>' + st[k] + '</output><button type="button" data-inc="' + k + '" aria-label="More">+</button></div></div>';
    };
    box.innerHTML =
      '<div class="gv-grid">' +
      '<div class="gv-in">' +
      '<div class="gv-q"><span class="gv-n">1</span><b>Your route</b></div>' +
      '<div class="gv-routes">' + ROUTES.map(function (r) { return '<button type="button" class="gv-route' + (st.route === r.id ? ' on' : '') + '" data-route="' + r.id + '"><i>' + r.ic + '</i><b>' + r.t + '</b><small>' + r.s + '</small></button>'; }).join('') + '</div>' +
      (st.route === 'property' ? '<div class="gv-q"><span class="gv-n">2</span><b>Property value</b><output class="gv-big">' + fmt(st.value) + '</output></div><input class="gv-range" type="range" min="500000" max="10000000" step="50000" value="' + st.value + '" data-k="value" aria-label="Property value"><div class="gv-ticks"><span>AED 0.5M</span><span>AED 2M</span><span>AED 10M</span></div>' : '') +
      (st.route === 'salary' ? '<div class="gv-q"><span class="gv-n">2</span><b>Monthly salary</b><output class="gv-big">' + fmt(st.salary) + '</output></div><input class="gv-range" type="range" min="10000" max="100000" step="1000" value="' + st.salary + '" data-k="salary" aria-label="Monthly salary"><div class="gv-ticks"><span>AED 10k</span><span>AED 30k</span><span>AED 100k</span></div>' : '') +
      '<div class="gv-check ' + (c.ok === true ? 'ok' : c.ok === false ? 'no' : 'mid') + '"><i>' + (c.ok === true ? '✓' : c.ok === false ? '!' : 'i') + '</i><div><b>' + c.t + '</b><p>' + c.d + '</p></div></div>' +
      '<div class="gv-q"><span class="gv-n">' + (st.route === 'property' || st.route === 'salary' ? 3 : 2) + '</span><b>Family joining you</b></div>' +
      stepper('spouse', 'Spouse', 'Medical test needed') + stepper('kids', 'Children under 18', 'No medical test') + stepper('adultKids', 'Children 18 or over', 'Medical test needed') + stepper('parents', 'Parents', 'Medical test needed') +
      '<div class="gv-q"><span class="gv-n">' + (st.route === 'property' || st.route === 'salary' ? 4 : 3) + '</span><b>Options</b></div>' +
      '<div class="gv-opts">' +
      '<label class="gv-tog"><input type="checkbox" data-t="inside"' + (st.inside ? ' checked' : '') + '><span></span>I am inside the UAE</label>' +
      '<label class="gv-tog"><input type="checkbox" data-t="vip"' + (st.vip ? ' checked' : '') + '><span></span>VIP medical (faster)</label>' +
      (st.spouse + st.kids + st.adultKids + st.parents > 0 ? '<label class="gv-tog"><input type="checkbox" data-t="firstFile"' + (st.firstFile ? ' checked' : '') + '><span></span>First family file</label>' : '') +
      '<div class="gv-cur" role="group" aria-label="Currency"><button type="button" data-cur="AED" class="' + (st.cur === 'AED' ? 'on' : '') + '">AED</button><button type="button" data-cur="USD" class="' + (st.cur === 'USD' ? 'on' : '') + '">USD</button></div>' +
      '</div></div>' +
      '<aside class="gv-out">' +
      '<small class="gv-k">Estimated government fees</small><div class="gv-total" data-v="' + total + '">' + fmt(total) + '</div>' +
      '<small class="gv-sub">' + ps.filter(function (p) { return p.who !== 'Family file'; }).length + ' ' + (ps.length > 1 ? 'people' : 'person') + ' · 10-year residency</small>' +
      '<div class="gv-bar">' + bar.map(function (b) { return '<i style="width:' + (cats[b[0]] / total * 100).toFixed(2) + '%;background:' + b[2] + '" title="' + b[1] + '"></i>'; }).join('') + '</div>' +
      '<ul class="gv-leg">' + bar.map(function (b) { return '<li><i style="background:' + b[2] + '"></i>' + b[1] + '<b>' + fmt(cats[b[0]]) + '</b></li>'; }).join('') + '</ul>' +
      '<div class="gv-people">' + ps.map(function (p) { return '<details><summary><span>' + esc(p.who) + '</span><b>' + fmt(p.total) + '</b></summary><ul>' + p.lines.map(function (x) { return '<li><span>' + x.l + '</span><b>' + fmt(x.a) + '</b></li>'; }).join('') + '</ul></details>'; }).join('') + '</div>' +
      '<div class="gv-acts"><a class="gv-apply" href="/portal/apply?service=golden-visa">Apply with this plan</a><a class="gv-wa" target="_blank" rel="noopener" href="' + waLink(ps, total) + '">Send on WhatsApp</a><button type="button" class="gv-print">Download PDF</button></div>' +
      '<p class="gv-note">Government fees as published, last checked 7 October 2026. Fees can change. Brightlink\'s service fee is quoted separately, and your advisor confirms the final amount before you pay.</p>' +
      '</aside></div>';
  }

  function waLink(ps, total) {
    var r = ROUTES.filter(function (x) { return x.id === st.route; })[0];
    var msg = 'Hello Brightlink, I used the Golden Visa calculator.\nRoute: ' + r.t +
      (st.route === 'property' ? '\nProperty value: ' + fmt(st.value) : '') + (st.route === 'salary' ? '\nSalary: ' + fmt(st.salary) + ' a month' : '') +
      '\nFamily: ' + [st.spouse && st.spouse + ' spouse', st.kids && st.kids + ' child(ren) under 18', st.adultKids && st.adultKids + ' child(ren) 18+', st.parents && st.parents + ' parent(s)'].filter(Boolean).join(', ') +
      (st.spouse + st.kids + st.adultKids + st.parents ? '' : 'just me') +
      '\n' + (st.inside ? 'Inside the UAE' : 'Outside the UAE') + (st.vip ? ', VIP medical' : '') +
      '\nEstimated government fees: ' + fmt(total) + '\n\nCan you confirm the full cost?';
    return 'https://wa.me/971566556645?text=' + encodeURIComponent(msg);
  }

  function count() {
    var el = box.querySelector('.gv-total'); if (!el) return;
    var to = +el.getAttribute('data-v'), from = +(box.getAttribute('data-last') || to), t0 = performance.now();
    box.setAttribute('data-last', to);
    if (from === to) return;
    (function step(t) {
      var k = Math.min(1, (t - t0) / 500), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  function render() { ui(); count(); }

  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.route) st.route = b.dataset.route;
    else if (b.dataset.inc) st[b.dataset.inc] = Math.min(8, st[b.dataset.inc] + 1);
    else if (b.dataset.dec) st[b.dataset.dec] = Math.max(0, st[b.dataset.dec] - 1);
    else if (b.dataset.cur) st.cur = b.dataset.cur;
    else if (b.classList.contains('gv-print')) {
      var ps = people(), total = ps.reduce(function (s, p) { return s + p.total; }, 0), r = ROUTES.filter(function (x) { return x.id === st.route; })[0];
      if (!window.BLReceipt) { window.print(); return; }
      window.BLReceipt({ title: 'UAE Golden Visa: ' + r.t, lead: 'Estimated government fees for your Golden Visa plan.',
        summary: [r.t].concat(st.route === 'property' ? ['Property value ' + fmt(st.value)] : []).concat(st.route === 'salary' ? ['Salary ' + fmt(st.salary) + ' a month'] : [])
          .concat([ps.filter(function (p) { return p.who !== 'Family file'; }).length + ' person(s)', st.inside ? 'Inside the UAE' : 'Outside the UAE']).concat(st.vip ? ['VIP medical'] : []),
        groups: ps.map(function (p) { return { title: p.who, total: fmt(p.total), lines: p.lines.map(function (x) { return { name: x.l, text: fmt(x.a) }; }) }; }),
        totalLabel: 'Estimated government fees', totalText: fmt(total),
        notes: ['Government fees as published, last checked 7 October 2026.', 'Your advisor confirms your eligibility and the final amount before you pay.'] });
      return;
    }
    else return;
    render();
  });
  box.addEventListener('input', function (e) {
    var k = e.target.dataset.k; if (!k) return;
    st[k] = +e.target.value;
    // keep the slider while dragging: update the parts that change
    var out = e.target.previousElementSibling && e.target.previousElementSibling.querySelector('.gv-big');
    if (out) out.textContent = fmt(st[k]);
    clearTimeout(box._t); box._t = setTimeout(function () { var y = e.target.getBoundingClientRect().top; render(); var r = box.querySelector('.gv-range'); if (r) { r.focus({ preventScroll: true }); window.scrollBy(0, r.getBoundingClientRect().top - y); } }, 160);
  });
  box.addEventListener('change', function (e) { var k = e.target.dataset.t; if (!k) return; st[k] = e.target.checked; render(); });
  render();
})();
