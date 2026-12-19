/* Brightlink referral partner dashboard (v2).
   Runs on /referral/dashboard/: when the partner is signed in, it replaces the old dashboard with a full
   workspace — overview, referrals, new referral, agreement, documents, rewards, profile and support.
   Uses the same /api/referral endpoints; nothing here can move money. */
(function () {
  'use strict';
  var d = document, W = window;
  var WA = 'https://wa.me/971566556645';
  var SERVICES = ['UAE Golden Visa', 'Family & Dependent Visas', 'Property Investor & Retirement Visas', 'Tourist & Visit Visas', 'Company Formation (Mainland)', 'Free Zone Company Setup', 'Offshore Company', 'Trade Licence Renewal', 'Corporate Tax & VAT', 'PRO & Document Services', 'Bank Account Opening', 'Attestation & Translation', 'Other'];
  var EMIRATES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'];
  var RS = { none: 'Not eligible yet', pending: 'Estimated', eligible: 'Under review', approved: 'Approved', paid: 'Paid' };
  var ST = { pending: 'Under review', active: 'Active partner', suspended: 'Paused' };
  var DOCS = ['Passport', 'Emirates ID (front)', 'Emirates ID (back)', 'Residence visa', 'National ID', 'Trade licence', 'Certificate of incorporation', 'Memorandum of association', 'VAT certificate', 'Power of attorney', 'Other'];
  var esc = function (t) { var x = d.createElement('div'); x.textContent = t == null ? '' : String(t); return x.innerHTML; };
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var api = function (body) {
    return fetch('/api/referral', { method: body ? 'POST' : 'GET', credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.ok === false) throw new Error(j.error || 'Something went wrong. Please try again.'); return j; }); });
  };
  var dt = function (s) { return s ? new Date(s).toLocaleDateString('en-GB', { timeZone: 'Asia/Dubai', day: '2-digit', month: 'short', year: 'numeric' }) : '—'; };
  var I = function (p) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; };
  var IC = {
    ov: '<path d="M3 12l9-8 9 8M5 10v10h14V10"/>', rl: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', nw: '<path d="M12 5v14M5 12h14"/>',
    ag: '<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2Z"/><path d="M9 14l2 2 4-4"/>',
    dc: '<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>', rw: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
    pf: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', sp: '<path d="M21 12a9 9 0 1 1-4-7.5L21 3v6h-6"/>', out: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>', wa: '<path d="M3 21l1.6-4.8A8.5 8.5 0 1 1 8 20.4z"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    dl: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', back: '<path d="M19 12H5M11 18l-6-6 6-6"/>', share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'
  };
  var PAGES = [['ov', 'Overview'], ['rl', 'My referrals'], ['nw', 'Submit referral'], ['ag', 'Agreement'], ['dc', 'Documents'], ['rw', 'Rewards & payments'], ['pf', 'Profile & security'], ['sp', 'Support']];
  var HOME = (location.pathname.match(/^\/([a-z]{2}(-[a-z]+)?)\/referral/i) || [0, ''])[1]; HOME = HOME ? '/' + HOME + '/' : '/';
  var D = null, page = 'ov', range = '365', root = null;
  var cur = function (n) { var c = (D && D.programme && D.programme.currency) || 'AED'; return c + ' ' + (Math.round((n || 0) * 100) / 100).toLocaleString('en-AE'); };

  function start() {
    api().then(function (j) {
      if (!j.signedIn) return; // the existing login form stays
      D = j; build();
    }).catch(function () { /* keep the old page */ });
  }

  function build() {
    var old = $('#dashboard') || $('.rd-sec');
    root = d.createElement('div');
    root.className = 'r2';
    root.innerHTML =
      '<aside class="r2-side"><div class="r2-brand"><img src="/blc/img/bl-mark.png" alt="" width="34" height="34" onerror="this.remove()"><div><b>Partner portal</b><small>Brightlink Consulting</small></div></div>' +
      '<a class="r2-back" href="' + HOME + '">' + I(IC.back) + '<span>Back to website</span></a>' +
      '<div class="r2-me"><span class="r2-av"></span><div><b class="r2-name"></b><small class="r2-code"></small></div></div><nav>' +
      PAGES.map(function (p) { return '<button type="button" data-p="' + p[0] + '">' + I(IC[p[0]]) + '<span>' + p[1] + '</span><i></i></button>'; }).join('') +
      '</nav><button type="button" class="r2-out">' + I(IC.out) + '<span>Log out</span></button></aside>' +
      '<div class="r2-scrim"></div><div class="r2-main"><header class="r2-top"><button type="button" class="r2-mob" aria-label="Menu">' + I(IC.menu) + '</button><div><small>Partner portal</small><b class="r2-title"></b></div>' +
      '<div class="r2-acts"><a class="r2-btn r2-tback" href="' + HOME + '" aria-label="Back to website">' + I(IC.back) + '<span>Website</span></a><span class="r2-status"></span><button type="button" class="r2-btn r2-red" data-go="nw">' + I(IC.nw) + '<span>Submit referral</span></button></div></header>' +
      '<div class="r2-body"></div></div><div class="r2-drawer" hidden></div><div class="r2-toast" role="status" aria-live="polite"></div>';
    if (old) { old.parentNode.insertBefore(root, old); old.hidden = true; old.style.display = 'none'; } else d.body.appendChild(root);
    d.documentElement.classList.add('r2-on');
    root.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-p],[data-go]');
      if (b && root.contains(b)) { show(b.getAttribute('data-p') || b.getAttribute('data-go')); }
    });
    $('.r2-mob', root).onclick = function () { root.classList.toggle('menu'); };
    $('.r2-scrim', root).onclick = function () { root.classList.remove('menu'); };
    $('.r2-out', root).onclick = function () { api({ action: 'logout' }).finally(function () { location.reload(); }); };
    var h = (location.hash || '').slice(1); show(PAGES.some(function (p) { return p[0] === h; }) ? h : 'ov');
  }

  function refresh() { return api().then(function (j) { if (j.signedIn) { D = j; show(page); } }); }
  function toast(t) { var x = $('.r2-toast', root); x.textContent = t; x.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { x.classList.remove('on'); }, 2600); }
  function copy(t, what) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(what + ' copied'); }, function () { W.prompt('Copy:', t); }); }

  function actions() {
    var p = D.partner, a = [];
    if (p.status === 'pending') a.push(['Your account is under review', 'Our partnership team will contact you to confirm your terms. You can already submit referrals.', 'sp']);
    if (!(D.docs || []).length) a.push(['Upload your documents', 'Passport and ID are needed before your agreement can be prepared.', 'dc']);
    if (!D.agreement || D.agreement.status !== 'signed') a.push(['Referral agreement', D.agreement && D.agreement.status === 'sent' ? 'Your agreement has been sent — please review and sign it.' : 'Your written agreement is prepared after review.', 'ag']);
    if (!D.payoutMethod && (D.programme || {}).model !== 'partner-rate') a.push(['Add where we pay your rewards', 'Add a bank account in your own name so approved rewards can be paid.', 'rw']);
    return a;
  }

  function show(p) {
    page = p; root.classList.remove('menu');
    $$('.r2-side [data-p]', root).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-p') === p); });
    var pr = D.partner;
    $('.r2-name', root).textContent = pr.name; $('.r2-code', root).textContent = 'Code ' + pr.code;
    var av = $('.r2-av', root); av.innerHTML = D.logo ? '<img src="' + esc(D.logo) + '" alt="">' : esc((pr.name || 'P').split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase());
    var stt = $('.r2-status', root); stt.textContent = ST[pr.status] || pr.status; stt.className = 'r2-status ' + pr.status;
    var na = actions().length, badge = $('.r2-side [data-p=ov] i', root); badge.textContent = na || ''; badge.hidden = !na;
    $('.r2-title', root).textContent = (PAGES.filter(function (x) { return x[0] === p; })[0] || [0, ''])[1];
    var b = $('.r2-body', root);
    b.innerHTML = ({ ov: ov, rl: rl, nw: nw, ag: ag, dc: dc, rw: rw, pf: pf, sp: sp }[p] || ov)();
    if (history.replaceState) history.replaceState(null, '', '#' + p);
    ({ ov: bindOv, rl: bindRl, nw: bindNw, dc: bindDc, rw: bindRw, pf: bindPf }[p] || function () {})(b);
    W.scrollTo({ top: Math.max(0, root.getBoundingClientRect().top + W.scrollY), behavior: 'smooth' });
  }

  function inRange(r) { if (range === 'all') return true; return Date.now() - Date.parse(r.createdAt) < Number(range) * 86400000; }
  function pill(r) { return '<span class="r2-pill ' + esc(r.stageKey) + '">' + esc(r.stage) + '</span>'; }
  function rwd(r) { return r.reward && r.rewardStatus !== 'none' ? '<b>' + cur(r.reward) + '</b><small>' + esc(RS[r.rewardStatus] || r.rewardStatus) + '</small>' : '<small>' + RS.none + '</small>'; }

  /* ---------- overview ---------- */
  function ov() {
    var rows = (D.referrals || []).filter(inRange), done = rows.filter(function (r) { return r.stageKey === 'ok'; }).length;
    var elig = rows.length, conv = elig ? Math.round(done / elig * 100) + '%' : '—';
    var paid = rows.filter(function (r) { return r.rewardStatus === 'paid'; }).reduce(function (t, r) { return t + r.reward; }, 0);
    var pend = rows.filter(function (r) { return ['pending', 'eligible', 'approved'].indexOf(r.rewardStatus) >= 0; }).reduce(function (t, r) { return t + r.reward; }, 0);
    var months = []; for (var i = 11; i >= 0; i--) { var m = new Date(); m.setDate(1); m.setMonth(m.getMonth() - i); months.push({ k: m.toISOString().slice(0, 7), l: m.toLocaleDateString('en-GB', { month: 'short' }), a: 0, b: 0 }); }
    (D.referrals || []).forEach(function (r) { var x = months.filter(function (m) { return m.k === String(r.createdAt).slice(0, 7); })[0]; if (x) { x.a++; if (r.stageKey === 'ok') x.b++; } });
    var mx = Math.max.apply(null, months.map(function (m) { return m.a; }).concat([1]));
    var acts = actions();
    var link = WA + '?text=' + encodeURIComponent('Hello Brightlink, I was referred by partner code ' + D.partner.code + '.');
    return '<div class="r2-hero"><div><small>Welcome back</small><h2>' + esc(D.partner.name.split(' ')[0]) + ', thank you for your referrals.</h2><p>Follow every client you introduce, from first contact to completion.</p></div>' +
      '<div class="r2-codebox"><small>Your partner code</small><b>' + esc(D.partner.code) + '</b><div><button type="button" class="r2-btn" data-copy="code">' + I(IC.copy) + 'Copy code</button><button type="button" class="r2-btn" data-copy="link">' + I(IC.wa) + 'Copy WhatsApp link</button>' + (navigator.share ? '<button type="button" class="r2-btn" data-copy="share">' + I(IC.share) + 'Share</button>' : '') + '</div></div></div>' +
      '<div class="r2-bar"><label>Period <select class="r2-range"><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="365">Last 12 months</option><option value="all">All time</option></select></label></div>' +
      '<div class="r2-kpis">' + kpi('Referrals submitted', elig, 'in the selected period') + kpi('Successful', done, 'completed applications') + kpi('Conversion', conv, 'successful ÷ submitted') + kpi('Rewards paid', cur(paid), 'paid to you', 'gold') + kpi('Pending rewards', cur(pend), 'estimated, under review or approved', 'gold') + '</div>' +
      '<div class="r2-grid"><div class="r2-card"><div class="r2-ch"><h3>Monthly referrals</h3><small>Submitted and successful, by month of submission</small></div><div class="r2-chart">' +
      months.map(function (m) { return '<div><span style="height:' + (m.a ? Math.max(3, m.a / mx * 100) : 0) + '%" title="' + m.a + ' submitted"></span><span class="ok" style="height:' + (m.b ? Math.max(3, m.b / mx * 100) : 0) + '%" title="' + m.b + ' successful"></span><em>' + m.l + '</em></div>'; }).join('') +
      '</div>' + ((D.referrals || []).length ? '' : '<p class="r2-mu r2-chart0">Your chart fills in as you submit referrals.</p>') + '<div class="r2-leg"><span><i></i>Submitted</span><span><i class="ok"></i>Successful</span></div></div>' +
      '<div class="r2-card"><div class="r2-ch"><h3>Pending actions</h3><small>' + (acts.length ? acts.length + ' to do' : 'All done') + '</small></div>' +
      (acts.length ? acts.map(function (a) { return '<button type="button" class="r2-todo" data-go="' + a[2] + '"><b>' + esc(a[0]) + '</b><small>' + esc(a[1]) + '</small></button>'; }).join('') : '<p class="r2-mu">Nothing needs your attention right now.</p>') +
      '<div class="r2-adv"><b>Your partner manager</b><small>Brightlink partnership team</small><a class="r2-btn" href="' + WA + '?text=' + encodeURIComponent('Hello, I am partner ' + D.partner.code + '.') + '" target="_blank" rel="noopener">' + I(IC.wa) + 'WhatsApp</a></div></div></div>' +
      '<div class="r2-card"><div class="r2-ch"><h3>Recent referrals</h3><button type="button" class="r2-link" data-go="rl">View all</button></div>' + table((D.referrals || []).slice(0, 5)) + '</div>' +
      '<input type="hidden" class="r2-wlink" value="' + esc(link) + '">';
  }
  function kpi(t, v, s, c) { return '<div class="r2-kpi ' + (c || '') + '"><small>' + t + '</small><b>' + v + '</b><span>' + s + '</span></div>'; }
  function bindOv(b) {
    var sel = $('.r2-range', b); sel.value = range; sel.onchange = function () { range = sel.value; show('ov'); };
    $$('[data-copy]', b).forEach(function (x) { x.onclick = function () { var k = x.getAttribute('data-copy'); if (k === 'code') copy(D.partner.code, 'Code'); else if (k === 'share') navigator.share({ title: 'Brightlink Consulting', text: 'Contact Brightlink Consulting on WhatsApp and mention my partner code ' + D.partner.code + '.', url: $('.r2-wlink', b).value }).catch(function () {}); else copy($('.r2-wlink', b).value, 'Link'); }; });
    bindRows(b);
  }

  /* ---------- referrals ---------- */
  function table(rows) {
    if (!rows.length) return '<p class="r2-empty">No referrals yet. <button type="button" class="r2-link" data-go="nw">Submit your first client</button></p>';
    return '<div class="r2-tw"><table><thead><tr><th>Reference</th><th>Client</th><th>Service</th><th>Status</th><th>Reward</th><th>Submitted</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr data-id="' + esc(r.id) + '" tabindex="0"><td><b>' + esc(r.ref) + '</b></td><td>' + esc(r.client) + '</td><td>' + esc(r.service) + '</td><td>' + pill(r) + '</td><td>' + rwd(r) + '</td><td>' + dt(r.createdAt) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  var F = { q: '', st: 'all', rs: 'all', sv: 'all' };
  function rl() {
    var svs = []; (D.referrals || []).forEach(function (r) { if (svs.indexOf(r.service) < 0) svs.push(r.service); });
    return '<div class="r2-card"><div class="r2-tools"><input class="r2-in r2-q" placeholder="Search reference, client or service" value="' + esc(F.q) + '">' +
      sel('st', [['all', 'Every status'], ['new', 'New enquiry'], ['run', 'In progress'], ['ok', 'Completed'], ['off', 'Closed']]) +
      sel('rs', [['all', 'Every reward state']].concat(Object.keys(RS).map(function (k) { return [k, RS[k]]; }))) +
      sel('sv', [['all', 'Every service']].concat(svs.map(function (s) { return [s, s]; }))) +
      '<button type="button" class="r2-btn r2-csv">' + I(IC.dl) + 'Export CSV</button></div><div class="r2-list"></div></div>' +
      '<div class="r2-card r2-life"><h3>How a referral moves</h3><ol><li><b>New enquiry</b>We received the client and an advisor will contact them.</li><li><b>In progress</b>Consultation, quote and application are under way.</li><li><b>Completed</b>At least one service is completed — the reward becomes eligible.</li><li><b>Closed</b>The client did not go ahead or was not eligible.</li></ol></div>';
  }
  function sel(k, opts) { return '<select class="r2-in" data-f="' + k + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (F[k] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }
  function filtered() {
    var t = F.q.toLowerCase();
    return (D.referrals || []).filter(function (r) { return (F.st === 'all' || r.stageKey === F.st) && (F.rs === 'all' || r.rewardStatus === F.rs) && (F.sv === 'all' || r.service === F.sv) && (!t || (r.ref + ' ' + r.client + ' ' + r.service).toLowerCase().indexOf(t) >= 0); });
  }
  function bindRl(b) {
    var draw = function () { $('.r2-list', b).innerHTML = table(filtered()); bindRows(b); };
    $('.r2-q', b).oninput = function (e) { F.q = e.target.value; draw(); };
    $$('select[data-f]', b).forEach(function (s) { s.onchange = function () { F[s.getAttribute('data-f')] = s.value; draw(); }; });
    $('.r2-csv', b).onclick = function () {
      var rows = [['Reference', 'Client', 'Service', 'Status', 'Reward', 'Reward state', 'Submitted']].concat(filtered().map(function (r) { return [r.ref, r.client, r.service, r.stage, r.reward || '', RS[r.rewardStatus] || '', String(r.createdAt).slice(0, 10)]; }));
      var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
      var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = 'brightlink-referrals-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click();
    };
    draw();
  }
  function bindRows(b) { $$('tr[data-id]', b).forEach(function (tr) { tr.onclick = tr.onkeydown = function (e) { if (e.type === 'keydown' && e.key !== 'Enter') return; drawer(tr.getAttribute('data-id')); }; }); }
  function drawer(id) {
    var r = (D.referrals || []).filter(function (x) { return x.id === id; })[0]; if (!r) return;
    var order = ['new', 'run', 'ok'], at = r.stageKey === 'off' ? -1 : order.indexOf(r.stageKey);
    var steps = [['Referral received', 'Saved with your partner code.'], ['In progress', 'An advisor is working with the client.'], ['Completed', 'At least one service is completed.']];
    var dw = $('.r2-drawer', root);
    dw.innerHTML = '<div class="r2-dwin"><button type="button" class="r2-x" aria-label="Close">' + I(IC.x) + '</button><small>Referral</small><h3>' + esc(r.ref) + '</h3>' +
      '<ul class="r2-kv"><li><span>Client</span><b>' + esc(r.client) + '</b></li><li><span>Service</span><b>' + esc(r.service) + '</b></li><li><span>Submitted</span><b>' + dt(r.createdAt) + '</b></li><li><span>Status</span>' + pill(r) + '</li><li><span>Reward</span><b>' + (r.reward ? cur(r.reward) : '—') + ' · ' + esc(RS[r.rewardStatus] || '') + '</b></li>' + (r.paidRef ? '<li><span>Payment reference</span><b>' + esc(r.paidRef) + '</b></li>' : '') + '</ul>' +
      '<h4>Timeline</h4><ol class="r2-tl">' + (r.stageKey === 'off' ? '<li class="done"><b>Referral received</b></li><li class="off"><b>Closed</b><small>The client did not go ahead or was not eligible.</small></li>' : steps.map(function (s, i) { return '<li class="' + (i < at ? 'done' : i === at ? 'on' : '') + '"><b>' + s[0] + '</b><small>' + s[1] + '</small></li>'; }).join('')) + '</ol>' +
      '<p class="r2-mu">Client details, documents and amounts paid by the client stay private. Questions or a disagreement about this referral?</p><a class="r2-btn" target="_blank" rel="noopener" href="' + WA + '?text=' + encodeURIComponent('Hello, I have a question about referral ' + r.ref + ' (partner ' + D.partner.code + ').') + '">' + I(IC.wa) + 'Ask about this referral</a></div>';
    dw.hidden = false; $('.r2-x', dw).focus();
    d.onkeydown = function (e) { if (e.key === 'Escape') dw.hidden = true; };
    dw.onclick = function (e) { if (e.target === dw || e.target.closest('.r2-x')) dw.hidden = true; };
  }

  /* ---------- new referral ---------- */
  function nw() {
    var svs = ((D.programme || {}).services || []).map(function (s) { return s.name; }).filter(Boolean); if (!svs.length) svs = SERVICES;
    return '<form class="r2-card r2-form" novalidate><div class="r2-ch"><h3>Submit a client referral</h3><small>One short form. The client is contacted by an advisor.</small></div><div class="r2-g2">' +
      f('Client full name *', '<input name="cname" autocomplete="off" required>') + f('Client WhatsApp mobile *', '<input name="cphone" type="tel" placeholder="+971 5x xxx xxxx" required>') +
      f('Client email', '<input name="cemail" type="email">') + f('Nationality *', '<input name="cnat" required>') +
      f('Where is the client? *', '<select name="where"><option value="in">Inside the UAE</option><option value="out">Outside the UAE</option></select>') +
      f('Emirate *', '<select name="emirate">' + EMIRATES.map(function (e) { return '<option>' + e + '</option>'; }).join('') + '</select>', 'r2-em') +
      f('Country *', '<input name="country">', 'r2-co" hidden="') +
      f('Urgency', '<select name="urgency"><option>Normal</option><option>Within a week</option><option>Urgent</option></select>') + '</div>' +
      '<fieldset class="r2-svcs"><legend>Services needed *</legend>' + svs.map(function (s) { return '<label><input type="checkbox" name="svc" value="' + esc(s) + '"><span>' + esc(s) + '</span></label>'; }).join('') + '</fieldset>' +
      f('Notes for our team', '<textarea name="req" rows="3" placeholder="Family members, timeline, budget…"></textarea>') +
      '<label class="r2-chk"><input type="checkbox" name="ok"><span>I confirm the client authorised me to share these details with Brightlink so the team can contact them about the requested services.</span></label>' +
      '<label class="r2-chk"><input type="checkbox" name="terms"><span>I agree to the <a href="/referral/" target="_blank">Referral Programme Terms</a> and acknowledge the <a href="/privacy-policy/" target="_blank">Privacy Policy</a>.</span></label>' +
      '<p class="r2-err" role="alert" hidden></p><button type="submit" class="r2-btn r2-red">Submit referral</button></form>';
  }
  function f(l, inner, cls) { return '<label class="r2-f ' + (cls || '') + '"><span>' + l + '</span>' + inner + '</label>'; }
  function bindNw(b) {
    var fm = $('form', b), where = $('[name=where]', fm);
    where.onchange = function () { var o = where.value === 'out'; $('.r2-em', fm).hidden = o; $('.r2-co', fm).hidden = !o; };
    var keep = sessionStorage.getItem('r2-draft'); if (keep) try { var k = JSON.parse(keep); Object.keys(k).forEach(function (n) { var x = $('[name=' + n + ']', fm); if (x && x.type !== 'checkbox') x.value = k[n]; }); where.onchange(); } catch (e) {}
    fm.oninput = function () { var o = {}; ['cname', 'cphone', 'cemail', 'cnat', 'where', 'emirate', 'country', 'urgency', 'req'].forEach(function (n) { o[n] = $('[name=' + n + ']', fm).value; }); try { sessionStorage.setItem('r2-draft', JSON.stringify(o)); } catch (e) {} };
    fm.onsubmit = function (e) {
      e.preventDefault();
      var v = function (n) { return ($('[name=' + n + ']', fm).value || '').trim(); }, er = $('.r2-err', fm), say = function (t) { er.textContent = t; er.hidden = !t; };
      var svcs = $$('[name=svc]:checked', fm).map(function (x) { return x.value; });
      if (!v('cname') || v('cphone').replace(/\D/g, '').length < 8 || !v('cnat')) return say('Please fill in the client name, WhatsApp number and nationality.');
      if (v('cemail') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('cemail'))) return say('Please check the client email address.');
      if (where.value === 'out' && !v('country')) return say('Please enter the client\u2019s country.');
      if (!svcs.length) return say('Please choose at least one service.');
      if (!$('[name=ok]', fm).checked || !$('[name=terms]', fm).checked) return say('Please tick both confirmations.');
      say(''); var btn = $('button[type=submit]', fm); btn.disabled = true; btn.textContent = 'Submitting…';
      api({ action: 'refer', ok: true, terms: true, cname: v('cname'), cphone: v('cphone'), cemail: v('cemail'), cnat: v('cnat'), cloc: where.value === 'in' ? 'Inside UAE · ' + v('emirate') : 'Outside UAE · ' + v('country'), csvc: svcs.join(', ').slice(0, 120), urgency: v('urgency'), req: v('req') })
        .then(function () {
          try { sessionStorage.removeItem('r2-draft'); } catch (x) {}
          return refresh().then(function () {
            var r = (D.referrals || [])[0];
            $('.r2-body', root).innerHTML = '<div class="r2-card r2-done"><h3>Thank you — referral received</h3><p>Reference <b>' + esc(r ? r.ref : '') + '</b>. An advisor will contact your client. You can follow every step in “My referrals”.</p><div class="r2-row"><button type="button" class="r2-btn r2-red" data-go="rl">Track referral</button><button type="button" class="r2-btn" data-go="nw">Submit another</button></div></div>';
          });
        })
        .catch(function (x) { say(x.message); btn.disabled = false; btn.textContent = 'Submit referral'; });
    };
  }

  /* ---------- agreement ---------- */
  function ag() {
    var a = D.agreement, p = D.partner, st = p.status === 'active' ? 5 : a ? ({ draft: 3, sent: 3, signed: 4 }[a.status] || 2) : p.status === 'pending' ? 1 : 0;
    var steps = ['Registered', 'Under review', 'Partner contacted', 'Agreement sent', 'Agreement signed', 'Active partner'];
    var pg = D.programme || {};
    return '<div class="r2-card"><div class="r2-ch"><h3>Referral agreement</h3><small>' + (a ? (a.template || '') + ' agreement · ' + (a.ref ? esc(a.ref) + ' · ' : '') + ({ draft: 'Being prepared', sent: 'Sent to you', signed: 'Signed' + (a.signedAt ? ' on ' + dt(a.signedAt) : '') }[a.status] || '') : 'Prepared after your documents are reviewed') + '</small></div>' +
      '<ol class="r2-steps">' + steps.map(function (s, i) { return '<li class="' + (i < st ? 'done' : i === st ? 'on' : '') + '"><span>' + (i + 1) + '</span>' + s + '</li>'; }).join('') + '</ol>' +
      (a && a.note ? '<p class="r2-note">' + esc(a.note) + '</p>' : '') +
      '<h4>Your terms</h4><p class="r2-mu">' + esc(pg.terms || 'Your written agreement sets out how rewards are calculated, when they become eligible and how they are paid.') + (pg.settleDays ? ' Settlement: ' + esc(pg.settleDays) + ' business days.' : '') + (pg.minPayout ? ' Minimum payout: ' + cur(pg.minPayout) + '.' : '') + '</p>' +
      '<div class="r2-row"><a class="r2-btn r2-red" target="_blank" rel="noopener" href="' + WA + '?text=' + encodeURIComponent('Hello, I am partner ' + p.code + '. ' + (a && a.status === 'sent' ? 'I would like to sign my referral agreement.' : a && a.status === 'signed' ? 'Please send me a copy of my signed referral agreement.' : 'I would like to know the status of my referral agreement.')) + '">' + I(IC.wa) + (a && a.status === 'sent' ? 'Sign my agreement' : a && a.status === 'signed' ? 'Request a copy' : 'Ask about my agreement') + '</a></div></div>';
  }

  /* ---------- documents ---------- */
  function dc() {
    var docs = D.docs || [];
    return '<div class="r2-card"><div class="r2-ch"><h3>Your documents</h3><small>Needed to verify you and prepare your agreement</small></div>' +
      (docs.length ? '<div class="r2-tw"><table><thead><tr><th>Document</th><th>File</th><th>Uploaded</th><th>Status</th></tr></thead><tbody>' + docs.map(function (x) { return '<tr><td><b>' + esc(x.label) + '</b></td><td>' + esc(x.name) + '</td><td>' + dt(x.at) + '</td><td><span class="r2-pill run">Received</span></td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="r2-empty">No documents yet.</p>') +
      '<form class="r2-up" novalidate><h4>Upload a document</h4><div class="r2-g2">' + f('Document type', '<select name="label">' + DOCS.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select>') + f('File (PDF, JPG or PNG, max 15 MB)', '<input type="file" name="file" accept=".pdf,.jpg,.jpeg,.png">') + '</div>' +
      '<p class="r2-mu">UAE residents: passport, Emirates ID (front and back) and residence visa. Overseas: passport and national ID. Companies: trade licence and the signatory\u2019s passport.</p><p class="r2-err" role="alert" hidden></p><button type="submit" class="r2-btn r2-red">Upload</button></form></div>';
  }
  function bindDc(b) {
    var fm = $('form', b);
    fm.onsubmit = function (e) {
      e.preventDefault(); var fi = $('[name=file]', fm), er = $('.r2-err', fm), say = function (t) { er.textContent = t; er.hidden = !t; };
      if (!fi.files.length) return say('Please choose a file.'); if (fi.files[0].size > 15 * 1024 * 1024) return say('The file must be 15 MB or smaller.');
      var fd = new FormData(); fd.append($('[name=label]', fm).value, fi.files[0]); var btn = $('button', fm); btn.disabled = true; btn.textContent = 'Uploading…';
      fetch('/api/referral/docs', { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) { return r.json().then(function (j) { if (!r.ok || j.ok === false) throw new Error(j.error || 'Upload failed'); }); })
        .then(function () { toast('Document uploaded'); return refresh(); }).catch(function (x) { say(x.message); btn.disabled = false; btn.textContent = 'Upload'; });
    };
  }

  /* ---------- rewards ---------- */
  function rw() {
    var pg = D.programme || {}, mo = D.money || {}, k = D.kpis || {}, pr = pg.model === 'partner-rate', pm = D.payoutMethod || {};
    return '<div class="r2-kpis">' + kpi('Paid to you', cur(mo.paidOut), 'all time', 'gold') + kpi('Pending rewards', cur(k.pending), 'estimated, under review or approved', 'gold') + (pr ? kpi('Due from you', cur(mo.balanceDue), 'partner-rate referrals') + kpi('Paid by you', cur(mo.paidIn), 'all time') : '') + '</div>' +
      '<div class="r2-grid"><div class="r2-card"><div class="r2-ch"><h3>' + (pr ? 'Your partner price per service' : 'Your reward per service') + '</h3><small>Agreed rates</small></div>' +
      ((pg.services || []).length ? '<div class="r2-tw"><table><thead><tr><th>Service</th>' + (pg.showPrices ? '<th>Client pays</th>' : '') + '<th>Amount</th></tr></thead><tbody>' + pg.services.map(function (s) { return '<tr><td>' + esc(s.name) + '</td>' + (pg.showPrices ? '<td>' + (s.price ? cur(s.price) : '–') + '</td>' : '') + '<td><b>' + (s.amount ? cur(s.amount) : 'As agreed') + '</b></td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="r2-mu">Your rates are set out in your agreement.</p>') + '</div>' +
      '<form class="r2-card r2-pay" novalidate><div class="r2-ch"><h3>Where we pay your rewards</h3><small>Checked by our team before any payment</small></div>' +
      '<div class="r2-seg"><label><input type="radio" name="kind" value="bank"' + (pm.kind !== 'wallet' ? ' checked' : '') + '><span>Bank account</span></label><label><input type="radio" name="kind" value="wallet"' + (pm.kind === 'wallet' ? ' checked' : '') + '><span>Wallet / other</span></label></div>' +
      '<div class="r2-g2 r2-bank">' + f('Account holder name *', '<input name="accountName" value="' + esc(pm.accountName || '') + '">') + f('Bank', '<input name="bank" value="' + esc(pm.bank || '') + '">') + f('IBAN *', '<input name="iban" autocomplete="off" value="' + esc(pm.iban || '') + '">') + f('SWIFT / BIC', '<input name="swift" value="' + esc(pm.swift || '') + '">') + '</div>' +
      f('Wallet or account details *', '<input name="wallet" value="' + esc(pm.wallet || '') + '">', 'r2-wal') +
      '<p class="r2-mu">Use an account in your own name. A change is confirmed with you before the next payment. Never send card numbers or passwords.</p><p class="r2-err" role="alert" hidden></p><button type="submit" class="r2-btn r2-red">Save payout details</button></form></div>' +
      '<div class="r2-card"><div class="r2-ch"><h3>Statement</h3><small>Every payment, newest first</small></div>' +
      ((D.ledger || []).length ? '<div class="r2-tw"><table><thead><tr><th>Date</th><th>Type</th><th>Amount</th><th>Method · reference</th></tr></thead><tbody>' + D.ledger.map(function (x) { return '<tr><td>' + esc(x.date) + '</td><td>' + (x.kind === 'payout' ? 'Paid to you' : 'Paid by you') + '</td><td><b>' + cur(x.amount) + '</b></td><td>' + esc(x.method) + ' · ' + esc(x.ref) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="r2-empty">No payments yet.</p>') + '</div>';
  }
  function bindRw(b) {
    var fm = $('.r2-pay', b), kind = function () { var w = $('[name=kind]:checked', fm).value === 'wallet'; $('.r2-bank', fm).hidden = w; $('.r2-wal', fm).hidden = !w; };
    $$('[name=kind]', fm).forEach(function (x) { x.onchange = kind; }); kind();
    fm.onsubmit = function (e) {
      e.preventDefault(); var er = $('.r2-err', fm), btn = $('button[type=submit]', fm), o = { action: 'payout', kind: $('[name=kind]:checked', fm).value };
      ['accountName', 'bank', 'iban', 'swift', 'wallet'].forEach(function (n) { o[n] = $('[name=' + n + ']', fm).value; });
      btn.disabled = true; api(o).then(function () { toast('Saved — our team will verify the account'); return refresh(); }).catch(function (x) { er.textContent = x.message; er.hidden = false; btn.disabled = false; });
    };
  }

  /* ---------- profile ---------- */
  function pf() {
    var p = D.partner;
    return '<div class="r2-grid"><form class="r2-card r2-prof" novalidate><div class="r2-ch"><h3>Profile</h3><small>Partner since ' + dt(p.createdAt) + '</small></div>' +
      '<ul class="r2-kv"><li><span>Partner code</span><b>' + esc(p.code) + '</b></li><li><span>Partner type</span><b>' + esc(p.type) + (p.company ? ' · ' + esc(p.company) : '') + '</b></li><li><span>Email</span><b>' + esc(p.email) + '</b></li><li><span>Status</span><b>' + esc(ST[p.status] || p.status) + '</b></li></ul><div class="r2-g2">' +
      f('Full name', '<input name="name" value="' + esc(p.name) + '">') + f('Mobile / WhatsApp', '<input name="phone" type="tel" value="' + esc(p.phone) + '">') +
      (p.type === 'Company' ? f('Company', '<input name="company" value="' + esc(p.company) + '">') : '') + f('City', '<input name="city" value="' + esc(p.city) + '">') +
      f('Preferred contact', '<select name="comm">' + ['WhatsApp', 'Email', 'Phone'].map(function (x) { return '<option' + (p.comm === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>') + '</div>' +
      '<h4>Change password</h4><div class="r2-g2">' + f('Current password', '<input name="password" type="password" autocomplete="current-password">') + f('New password (8+ characters)', '<input name="newPassword" type="password" autocomplete="new-password">') + '</div>' +
      '<p class="r2-err" role="alert" hidden></p><button type="submit" class="r2-btn r2-red">Save profile</button></form>' +
      '<form class="r2-card r2-logo" novalidate><div class="r2-ch"><h3>Your logo</h3><small>Optional · shown beside your name</small></div><div class="r2-lbox">' + (D.logo ? '<img src="' + esc(D.logo) + '" alt="Your logo">' : '<span>No logo yet</span>') + '</div>' +
      f('Logo image (PNG, JPG or WEBP, max 2 MB)', '<input type="file" name="logo" accept=".png,.jpg,.jpeg,.webp">') + '<p class="r2-err" role="alert" hidden></p><div class="r2-row"><button type="submit" class="r2-btn r2-red">Upload logo</button>' + (D.logo ? '<button type="button" class="r2-btn r2-lx">Remove</button>' : '') + '</div></form></div>';
  }
  function bindPf(b) {
    var fm = $('.r2-prof', b);
    fm.onsubmit = function (e) {
      e.preventDefault(); var er = $('.r2-err', fm), btn = $('button[type=submit]', fm), o = { action: 'profile' };
      ['name', 'phone', 'company', 'city', 'comm', 'password', 'newPassword'].forEach(function (n) { var x = $('[name=' + n + ']', fm); if (x) o[n] = x.value; });
      btn.disabled = true; api(o).then(function () { toast('Profile saved'); return refresh(); }).catch(function (x) { er.textContent = x.message; er.hidden = false; btn.disabled = false; });
    };
    var lf = $('.r2-logo', b);
    lf.onsubmit = function (e) {
      e.preventDefault(); var fi = $('[name=logo]', lf), er = $('.r2-err', lf);
      if (!fi.files.length || fi.files[0].size > 2 * 1024 * 1024) { er.textContent = 'Please choose an image of 2 MB or less.'; er.hidden = false; return; }
      var fd = new FormData(); fd.append('logo', fi.files[0]);
      fetch('/api/referral/logo', { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error('Upload failed'); toast('Logo saved'); return refresh(); }).catch(function (x) { er.textContent = x.message; er.hidden = false; });
    };
    var lx = $('.r2-lx', lf); if (lx) lx.onclick = function () { fetch('/api/referral/logo', { method: 'DELETE', credentials: 'same-origin' }).then(refresh); };
  }

  /* ---------- support ---------- */
  function sp() {
    var c = D.partner.code;
    return '<div class="r2-grid"><div class="r2-card"><div class="r2-ch"><h3>Talk to the partnership team</h3><small>Replies on WhatsApp or email</small></div><p class="r2-mu">Questions about a referral, your agreement or a reward — we reply on WhatsApp.</p><div class="r2-row">' +
      '<a class="r2-btn r2-red" target="_blank" rel="noopener" href="' + WA + '?text=' + encodeURIComponent('Hello, I am partner ' + c + '. I need help with my partner account.') + '">' + I(IC.wa) + 'WhatsApp the team</a>' +
      '<a class="r2-btn" href="mailto:info@brightlinkconsulting.ae?subject=' + encodeURIComponent('Partner ' + c) + '">Email</a></div></div>' +
      '<div class="r2-card"><div class="r2-ch"><h3>Report a problem with a referral</h3><small>Ownership or reward disagreement</small></div><p class="r2-mu">Tell us the referral reference and what is wrong. Rewards linked to a disputed referral are held until it is reviewed.</p>' +
      '<a class="r2-btn" target="_blank" rel="noopener" href="' + WA + '?text=' + encodeURIComponent('Hello, I am partner ' + c + '. I would like to raise a dispute about referral REF-') + '">Raise a dispute</a></div></div>';
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();
