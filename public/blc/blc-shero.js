/* Service page hero, rebuilt in one layout for every service page:
   left  - rating pill, title, highlights, intro, four feature tiles
   right - three-step quote form that sends the details to an advisor on WhatsApp (nothing is stored on the site) */
(function () {
  var d = document, b = d.body, p = location.pathname.toLowerCase().replace(/^\/[a-z]{2}(?=\/)/, '');
  if (!b.classList.contains('blc-content') || !(/^\/(services|business-setup|golden-visa)\/[^/]+\/$/.test(p) || /^\/(golden-visa-(for|uae-for|through|with|uae-through)-[^/]+|uae-golden-visa-(for|through|off-plan)[^/]*|uae-cultural-creative-visa|uae-family-visa-sponsorship|outstanding-student-golden-visa|renewal-of-golden-visa-uae|resale-property-golden-visa-dubai|hotel-apartments-golden-visa-uae)\/$/.test(p))) return;
  var h1 = d.querySelector('h1'), hero = h1 && h1.closest('section');
  if (!hero || hero.classList.contains('sh-hero')) return;
  var WA = 'https://wa.me/971566556645?text=';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var title = h1.textContent.replace(/\s+/g, ' ').trim();
  var crumbs = hero.querySelector('.blc-crumbs');
  var lead = '';
  [].some.call(hero.querySelectorAll('.blc-hero-lead p, p'), function (x) { if (x.querySelector('a,button') || x.closest('.blc-crumbs')) return false; var t = x.textContent.replace(/\s+/g, ' ').trim(); if (t.length > 40) { lead = t; return true; } return false; });
  if (lead.length > 260) lead = lead.slice(0, 250).replace(/\s\S*$/, '') + '…';
  var kind = /golden|visa|emirates|medical|labor|employment/.test(p) ? 'visa' : /tax|vat|audit|account|aml|trc/.test(p) ? 'tax' : /attest|mofa|mea-|notary|translation|poa|legaliz/.test(p) ? 'doc' : 'biz';
  var HL = { visa: ['Fast-track processing', 'Family included'], tax: ['FTA compliant', 'Deadline protection'], doc: ['Accepted by UAE authorities', 'Pickup & delivery'], biz: ['Same-day start', '100% ownership options'] }[kind];
  var TILES = {
    visa: [['Eligibility checked first', 'M9 12l2 2 4-4M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z'], ['Medical & biometrics booked', 'M8 2v4M16 2v4M3 10h18M5 4h14v17H5z'], ['Government fees at cost', 'M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'], ['Updates on WhatsApp', 'M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 21l2.2-5.3A8.4 8.4 0 1 1 21 11.5Z']],
    tax: [['FTA registered experts', 'M9 12l2 2 4-4M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z'], ['Every deadline tracked', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2'], ['Fixed written quote', 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8ZM14 3v5h5'], ['One advisor end to end', 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z']],
    doc: [['Home country to MOFA', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18'], ['Documents checked first', 'M9 12l2 2 4-4M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z'], ['Pickup & delivery', 'M3 7h11v10H3zM14 10h4l3 3v4h-7'], ['Status on WhatsApp', 'M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 21l2.2-5.3A8.4 8.4 0 1 1 21 11.5Z']],
    biz: [['Same-day processing', 'M13 2 4 14h7l-1 8 9-12h-7z'], ['Zero hidden fees', 'M12 2 4 6v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6z'], ['Mainland & free zone', 'M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6'], ['Government compliant', 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8ZM9 14l2 2 4-4']]
  }[kind];
  var EM = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Other'];
  var TIME = ['As soon as possible', 'Within a month', 'Just exploring'];
  var ic = function (path) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>'; };
  var words = title.split(' '), last = words.length > 2 ? words.splice(-2).join(' ') : '';
  var h1html = esc(words.join(' ')) + (last ? ' <em>' + esc(last) + '</em>' : '');

  var form = '<div class="sh-form"><div class="sh-fh"><small>Start your request</small><b>Your <em>free price</em> in minutes</b></div>' +
    '<ol class="sh-steps"><li class="on"><i>1</i>Your need</li><li><i>2</i>Contact</li><li><i>3</i>Send</li></ol>' +
    '<div class="sh-pane" data-s="0"><label><span>Service</span><input class="sh-svc" value="' + esc(title) + '"></label>' +
    '<label><span>Emirate</span><select class="sh-em">' + EM.map(function (x) { return '<option' + (p.indexOf(x.toLowerCase().replace(/ /g, '-')) > -1 ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label>' +
    '<label><span>When do you need it?</span><select class="sh-when">' + TIME.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></label></div>' +
    '<div class="sh-pane" data-s="1" hidden><label><span>Your name *</span><input class="sh-name" autocomplete="name" placeholder="Full name"></label>' +
    '<label><span>WhatsApp / phone *</span><input class="sh-ph" type="tel" autocomplete="tel" placeholder="+971 5x xxx xxxx"></label>' +
    '<label><span>Anything we should know?</span><textarea class="sh-note" rows="2" placeholder="Optional"></textarea></label></div>' +
    '<div class="sh-pane" data-s="2" hidden><div class="sh-sum"></div><p class="sh-small">This opens WhatsApp with your details. Nothing is saved on this website.</p></div>' +
    '<p class="sh-err" hidden>Please add your name and number.</p>' +
    '<div class="sh-nav"><button type="button" class="sh-back" hidden>Back</button><button type="button" class="sh-next">Next <span>→</span></button><a class="sh-send" hidden target="_blank" rel="noopener" href="#">Send on WhatsApp <span>→</span></a></div>' +
    '<p class="sh-trust"><span>★ 4.8 Google rating</span><span>Reply within the hour on working days</span></p></div>';

  var html = '<div class="sh-in"><div class="sh-l">' + (crumbs ? crumbs.outerHTML : '') +
    '<div class="sh-pills"><span class="sh-pill sh-live"><b></b>Open Mon–Sat · 9am–6pm</span><span class="sh-pill"><i>★★★★★</i>4.8 · 45 Google reviews</span><span class="sh-pill">DET licensed · 13+ years</span></div>' +
    '<h1 class="sh-h1">' + h1html + '</h1>' +
    '<p class="sh-hl">' + HL.map(function (x, i) { return '<span>' + ic(i ? 'M12 2 4 6v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6z' : 'M13 2 4 14h7l-1 8 9-12h-7z') + esc(x) + '</span>'; }).join('') + '</p>' +
    (lead ? '<p class="sh-lead">' + esc(lead) + '</p>' : '') +
    '<div class="sh-tiles">' + TILES.map(function (t) { var wa = /whatsapp/i.test(t[0]); return '<div' + (wa ? ' class="sh-t-wa"' : '') + '><i>' + (wa ? '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.34z"/><path fill="currentColor" d="M12.04 2C6.5 2 2 6.48 2 12c0 1.76.46 3.47 1.34 4.98L2 22l5.16-1.35A10.02 10.02 0 0 0 12.04 22C17.57 22 22 17.52 22 12S17.57 2 12.04 2zm0 18.3c-1.5 0-2.97-.4-4.25-1.16l-.3-.18-3.06.8.82-2.98-.2-.31A8.26 8.26 0 0 1 3.76 12c0-4.57 3.72-8.28 8.28-8.28 4.57 0 8.26 3.71 8.26 8.28 0 4.57-3.7 8.3-8.26 8.3z"/></svg>' : ic(t[1])) + '</i><b>' + esc(t[0]) + '</b></div>'; }).join('') + '</div>' +
    '<div class="sh-cta"><a class="sh-b1" href="/portal/apply?service=' + encodeURIComponent(title) + '">Apply now <span>→</span></a><a class="sh-b2" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, I need help with ' + title + '.') + '">Talk to an advisor</a></div>' +
    '</div><div class="sh-r">' + form + '</div></div>';
  hero.removeAttribute('style'); hero.className = 'sh-hero blc-hero';
  hero.innerHTML = html;

  var step = 0, panes = hero.querySelectorAll('.sh-pane'), dots = hero.querySelectorAll('.sh-steps li');
  function val(c) { var e = hero.querySelector(c); return e ? e.value.trim() : ''; }
  function go(n) {
    if (n === 2 && (!val('.sh-name') || val('.sh-ph').replace(/\D/g, '').length < 7)) { hero.querySelector('.sh-err').hidden = false; return; }
    hero.querySelector('.sh-err').hidden = true; step = n;
    [].forEach.call(panes, function (x, i) { x.hidden = i !== n; });
    [].forEach.call(dots, function (x, i) { x.classList.toggle('on', i <= n); });
    hero.querySelector('.sh-back').hidden = n === 0; hero.querySelector('.sh-next').hidden = n === 2; hero.querySelector('.sh-send').hidden = n !== 2;
    if (n === 2) {
      var rows = [['Service', val('.sh-svc')], ['Emirate', val('.sh-em')], ['Timing', val('.sh-when')], ['Name', val('.sh-name')], ['Phone', val('.sh-ph')]].concat(val('.sh-note') ? [['Note', val('.sh-note')]] : []);
      hero.querySelector('.sh-sum').innerHTML = rows.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('');
      hero.querySelector('.sh-send').href = WA + encodeURIComponent('Hi Brightlink, I would like a quote.\n' + rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n'));
    }
  }
  hero.addEventListener('click', function (e) { if (e.target.closest('.sh-next')) go(step + 1); if (e.target.closest('.sh-back')) go(step - 1); });
  b.classList.add('has-sh');
})();
