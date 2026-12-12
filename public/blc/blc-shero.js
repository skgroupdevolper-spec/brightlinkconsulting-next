/* Service page hero, rebuilt in one layout for every service page:
   left  - rating pill, title, highlights, intro, four feature tiles
   right - three-step quote form that sends the details to an advisor on WhatsApp (nothing is stored on the site) */
(function () {
  var d = document, b = d.body, p = location.pathname.toLowerCase().replace(/^\/[a-z]{2}(?=\/)/, '');
  if (!b.classList.contains('blc-content') || !(/^\/(services|business-setup|golden-visa)\/[^/]+\/$/.test(p) || /^\/(golden-visa-(for|uae-for|through|with|uae-through)-[^/]+|uae-golden-visa-(for|through|off-plan)[^/]*|uae-cultural-creative-visa|golden-residency-uae|check-uae-golden-visa-eligibility-online|gift-hiba-transfer-dubai|uae-family-visa-sponsorship|outstanding-student-golden-visa|renewal-of-golden-visa-uae|resale-property-golden-visa-dubai|hotel-apartments-golden-visa-uae)\/$/.test(p))) return;
  var h1 = d.querySelector('h1'), hero = h1 && h1.closest('section');
  if (!hero || hero.classList.contains('sh-hero')) return;
  var WA = 'https://wa.me/971566556645?text=';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var title = h1.textContent.replace(/\s+/g, ' ').trim();
  var crumbs = hero.querySelector('.blc-crumbs');
  var lead = '';
  [].some.call(hero.querySelectorAll('.blc-hero-lead p, p'), function (x) { if (x.querySelector('a,button') || x.closest('.blc-crumbs')) return false; var t = x.textContent.replace(/\s+/g, ' ').trim(); if (t.length > 40) { lead = t; return true; } return false; });
  if (lead.length > 260) lead = lead.slice(0, 250).replace(/\s\S*$/, '') + '…';
  var kind = /golden|visa|emirates|medical|labor|employment/.test(p) ? 'visa' : /tax|vat|audit|account|aml|trc|bookkeep|reconcil|financial-statement/.test(p) ? 'tax' : /attest|mofa|mea-|notary|translation|poa|legaliz/.test(p) ? 'doc' : 'biz';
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

  /* cost calculator: pick the option that fits, then your contact details, then send on WhatsApp.
     Prices are only shown when this page's own fee table has them; otherwise the option asks for a fixed quote. */
  var CK = /amer-transaction/.test(p) ? 'visa' : /degree-equivalency/.test(p) ? 'att' : /difc-wills|wills/.test(p) ? 'wills' : /esr-guidance|tax-residency|trc-uae/.test(p) ? 'ctax'
    : /establishment-card/.test(p) ? 'estc' : /government-approvals/.test(p) ? 'pro' : /hr-payroll|payroll/.test(p) ? 'hr' : /media-marketing|website-design|marketing/.test(p) ? 'mkt'
    : /police-clearance/.test(p) ? 'pcc' : /remote-notari/.test(p) ? 'legal' : /tax-refund/.test(p) ? 'vat' : /local-sponsor/.test(p) ? 'setup'
    : /virtual-office|office-space/.test(p) ? 'office' : /ejari/.test(p) ? 'ejari'
    : /saudi/.test(p) ? 'saudi' : /tourist|transit|visit-visa|dubai-visa-types|types-of-visas/.test(p) ? 'tour' : /gift|hiba/.test(p) ? 'gift' : /golden/.test(p) ? 'golden' : /family|dependent|marriage-and-birth|newborn/.test(p) ? 'family' : /emirates-id|medical/.test(p) ? 'eid'
    : /domestic-worker|employment-visa|labor|labour|job-seeker|iloe|involuntary/.test(p) ? 'work' : /visa|residen|sponsor/.test(p) ? 'visa'
    : /bank-reconciliation|bookkeeping|financial-statements/.test(p) ? 'acc' : /bank/.test(p) ? 'bank' : /trademark/.test(p) ? 'tm' : /intellectual|patent|copyright/.test(p) ? 'ip' : /liquidation/.test(p) ? 'liq' : /vat/.test(p) ? 'vat'
    : /corporate-tax|tax-residency|trc|tax-and|fta-tax|regulations-legal/.test(p) ? 'ctax' : /audit|accounting|aml|ubo/.test(p) ? 'acc'
    : /attest|mofa|mea-|legaliz/.test(p) ? 'att' : /notary|translation|poa|moa-/.test(p) ? 'legal'
    : /pro-|document-clearance|government-liaison|ejari|office|amendment|renewal/.test(p) ? 'pro' : 'setup';
  var OPT = {
    golden: [['Property owner', 'Ready or off-plan property'], ['Company owner or investor', 'Your UAE company or investment'], ['Skilled professional', 'Salary and degree route'], ['Talent or creative', 'Nominated by an authority'], ['Family of a holder', 'Spouse, children or parents']],
    wills: [['Full will', 'All your UAE assets'], ['Property will', 'Real estate only'], ['Guardianship will', 'For your children'], ['Business owners will', 'Company shares']],
    estc: [['New establishment card', 'For a new company'], ['Card renewal', 'Renew before expiry'], ['Card amendment', 'Update company details'], ['Card cancellation', 'Close the file']],
    hr: [['Payroll and WPS', 'Monthly salary runs'], ['Employee onboarding', 'Contracts, permits and visas'], ['HR administration', 'Records and policies'], ['End of service', 'Gratuity and cancellation']],
    mkt: [['Website design', 'New website or redesign'], ['Digital marketing', 'SEO, ads and social media'], ['Brand and content', 'Logo, copy and media'], ['Not sure yet', 'Tell us your goal']],
    pcc: [['UAE police clearance', 'Good conduct certificate'], ['Home country certificate', 'Issued in your own country'], ['Attestation of the certificate', 'MOFA and embassy'], ['Not sure', 'Tell us what it is for']],
    office: [['Virtual office', 'Business address and mail'], ['Flexi desk', 'Shared desk with Ejari'], ['Serviced office', 'Private furnished office'], ['Not sure yet', 'We help you choose']],
    ejari: [['New Ejari', 'Register a tenancy'], ['Ejari renewal', 'Renew the registration'], ['Ejari cancellation', 'End a tenancy'], ['Commercial Ejari', 'For a trade licence']],
    saudi: [['1-year multiple entry eVisa', 'Many trips in one year'], ['90-day visit visa', 'One trip or a short season'], ['GCC resident eVisa', 'For UAE and GCC residents'], ['Not sure which visa', 'We check the right route for you']],
    tour: [['30-day tourist visa', 'Single or multiple entry'], ['60-day tourist visa', 'Single or multiple entry'], ['48 or 96-hour transit visa', 'For a stopover in the UAE'], ['Tourist visa extension', 'Stay longer without leaving']],
    family: [['Spouse', 'Husband or wife'], ['Children', 'Sons and daughters'], ['Parents', 'Mother or father'], ['Newborn', 'Baby born in the UAE']],
    eid: [['New Emirates ID', 'With a new residence visa'], ['Emirates ID renewal', 'Renew with your visa'], ['Medical fitness test', 'Booked at an approved centre'], ['Lost or damaged card', 'Replacement card']],
    work: [['New employment visa', 'Work permit, medical and EID'], ['Visa renewal', 'Renew before expiry'], ['Visa cancellation', 'Cancel and close the file'], ['Domestic worker visa', 'For your household staff']],
    visa: [['New visa', 'Entry permit to residence'], ['Visa renewal', 'Renew before expiry'], ['Change of status', 'Switch without leaving the UAE'], ['Visa cancellation', 'Cancel and close the file']],
    bank: [['Corporate account', 'For your UAE company'], ['Personal account', 'For UAE residents'], ['Account for a new company', 'Opened with your setup']],
    ip: [['Copyright registration', 'Books, software, art, content'], ['Patent application', 'Technical inventions'], ['Prior art search', 'Check before you file'], ['Ownership or portfolio review', 'Several works or rights']],
    tm: [['Trademark search', 'Check before you file'], ['Registration — one class', 'Most common for one product'], ['Registration — several classes', 'Goods and services'], ['Objection or renewal', 'Existing mark']],
    liq: [['Mainland company closure', 'Liquidation and deregistration'], ['Free zone company closure', 'Close with the free zone'], ['Offshore company closure', 'Close an offshore entity']],
    vat: [['VAT registration', 'New registration with the FTA'], ['VAT return filing', 'Quarterly or monthly'], ['VAT deregistration', 'Close your VAT number'], ['VAT refund', 'Claim back eligible VAT']],
    ctax: [['Corporate tax registration', 'Register with the FTA'], ['Corporate tax return', 'Annual filing'], ['Tax residency certificate', 'For treaty benefits'], ['Tax advice', 'Talk to an advisor']],
    acc: [['Bookkeeping', 'Monthly records'], ['Audit support', 'Year-end audit'], ['AML compliance', 'Policies and screening'], ['UBO filing', 'Beneficial owner register']],
    att: [['Educational certificate', 'Degree or diploma'], ['Marriage or birth certificate', 'Personal documents'], ['Commercial document', 'Invoices, COO, POA'], ['Not sure', 'We tell you the right route']],
    legal: [['Legal translation', 'Arabic and other languages'], ['Power of attorney', 'Drafted and notarised'], ['Notary service', 'Signing and attestation'], ['MOA or agreement typing', 'Company documents']],
    pro: [['Trade licence renewal', 'Keep your licence active'], ['Licence amendment', 'Activity, name or partners'], ['Visa and labour work', 'For your staff'], ['Other government task', 'Tell us what you need']],
    gift: [['Gift to spouse', 'Husband or wife'], ['Gift to children', 'Sons and daughters'], ['Gift to parents', 'Mother or father'], ['Gift to siblings', 'Brothers and sisters']],
    setup: [['Mainland company', 'Trade anywhere in the UAE'], ['Free zone company', 'Full ownership, fast setup'], ['Offshore company', 'Holding and asset structures'], ['Not sure yet', 'We help you choose']]
  }[CK];
  var OIC = ['M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6', 'M20 7H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1ZM16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2', 'M12 2 4 6v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6zM9 12l2 2 4-4', 'm12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z', 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8', 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8ZM14 3v5h5', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2'];
  /* options with prices from this page's own fee table, when it has one */
  (function () {
    var best = null;
    [].forEach.call(d.querySelectorAll('.bl-page table'), function (t) {
      if (best) return;
      var trs = [].slice.call(t.querySelectorAll('tr')); if (trs.length < 3) return;
      var hdr = [].map.call(trs[0].children, function (c) { return c.textContent.toLowerCase(); });
      var head = hdr.join(' ') + ' ' + ((t.closest('section') || d).querySelector('h2') || {}).textContent;
      if (!/cost|fee|price|aed|charge|amount/i.test(head)) return;
      var col = -1; hdr.forEach(function (h, i) { if (i && col < 0 && /total|^\s*(from|price|cost|you pay|amount)\b|from\b.*applicant/.test(h)) col = i; });
      if (col < 0) col = hdr.length - 1;
      var rows = trs.slice(1).map(function (r) {
        var c = r.querySelectorAll('td'); if (c.length < 2 || !c[col]) return null;
        var m = c[col].textContent.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/); if (!m) return null;
        var v = parseFloat(m[1]); if (!(v > 50 && v < 5e6)) return null;
        var lab = c[0].textContent.replace(/\s+/g, ' ').trim(); if (!lab || lab.length > 60) return null;
        var sub = c.length > 2 && col !== 1 ? c[1].textContent.replace(/\s+/g, ' ').trim() : '', full = sub;
        if (sub.length > 54) sub = sub.slice(0, 52).replace(/\s\S*$/, '') + '…';
        return [lab, sub, v, full];
      }).filter(Boolean);
      if (rows.length >= 2) best = rows.slice(0, 7);
    });
    if (best) OPT = best;
  })();
  /* when there is no fee table, use a starting price written on this page ("from AED 5,750"), never an invented one */
  var PAGE_FROM = 0;
  if (!OPT.some(function (o) { return o[2]; })) {
    var txt = (d.querySelector('.bl-page') || d.body).textContent.replace(/\s+/g, ' ');
    var re = /(?:from|starting(?: at| from)?|only)\s*(?:AED|Dhs?\.?)\s*([\d,]{3,9})/gi, mm, lows = [];
    while ((mm = re.exec(txt))) { var v = parseFloat(mm[1].replace(/,/g, '')); if (v >= 100 && v < 2e6) lows.push(v); }
    if (lows.length) PAGE_FROM = Math.min.apply(null, lows);
  }
  var priced = OPT.some(function (o) { return o[2]; }) || PAGE_FROM > 0;
  var short = { wills: 'DIFC will', estc: 'Establishment card', hr: 'HR & payroll', mkt: 'Website & marketing', pcc: 'Police clearance', office: 'Office space', ejari: 'Ejari', saudi: 'Saudi visa', tour: 'UAE tourist visa', golden: 'Golden Visa', family: 'Family visa', eid: 'Emirates ID & medical', work: 'Work visa', visa: 'Visa', bank: 'Bank account', tm: 'Trademark', ip: 'Copyright & patent', liq: 'Company closure', vat: 'VAT', ctax: 'Tax', acc: 'Accounting', att: 'Attestation', legal: 'Legal documents', pro: 'PRO services', setup: 'Company setup', gift: 'Gift / Hiba transfer' }[CK];
  /* step 2 differs by service */
  var PEOPLE = /golden|family|visa|eid|work|saudi|tour|wills|pcc/.test(CK), ITEMS = /att|legal|tm|ip/.test(CK);
  var perUnit = (function () { var t = (d.querySelector('.bl-page table tr') || {}).textContent || ''; return /applicant|per person|each|per document|per class/i.test(t); })();
  var S2 = PEOPLE ? { t: 'Who is applying?', s: 'Add everyone who needs a visa in this application.', c: [['adults', 'Adults', 'Main applicant and adult family', 1, 1, 8], ['kids', 'Children', 'Under 18', 0, 0, 8]] }
    : ITEMS ? { t: CK === 'tm' ? 'How many classes?' : CK === 'ip' ? 'How many works or inventions?' : 'How many documents?', s: CK === 'tm' ? 'Each class covers a group of goods or services.' : CK === 'ip' ? 'Each work or invention is filed as its own application.' : 'Count every certificate or page that needs the service.', c: [['qty', CK === 'tm' ? 'Classes' : CK === 'ip' ? 'Works' : 'Documents', CK === 'tm' ? 'Goods or services groups' : 'Certificates or papers', 1, 1, 12]] }
    : CK === 'gift' ? { t: 'Tell us about the property', s: 'So your advisor can confirm the fees in writing.', c: [['props', 'Properties', 'Units being transferred', 1, 1, 10], ['owners', 'Recipients', 'People receiving the gift', 1, 1, 8]] }
    : CK === 'setup' ? { t: 'Tell us about your company', s: 'This shapes your licence, office and visa quota.', c: [['visas', 'Visas needed', 'For you and your staff', 1, 0, 12], ['partners', 'Shareholders', 'Owners of the company', 1, 1, 10]] }
    : { t: 'Tell us about your company', s: 'So your advisor can fix the price in writing.', c: [['size', 'Employees', 'People on your payroll', 1, 0, 200]] };
  var EX = {
    wills: ['Mirror will for spouse', 'Remote signing', 'Translation of documents', 'Will review later'],
    estc: ['Immigration file opening', 'E-signature card', 'Document typing', 'Delivery'],
    hr: ['WPS set-up', 'Labour contracts', 'Health insurance', 'Gratuity calculation'],
    mkt: ['Hosting and domain', 'SEO set-up', 'Social media pages', 'Content writing'],
    pcc: ['Fingerprinting', 'Legal translation', 'Courier', 'Express handling'],
    office: ['Ejari tenancy', 'Mail handling', 'Meeting room hours', 'Telephone answering'],
    ejari: ['Tenancy contract typing', 'DEWA connection', 'Document check', 'Express handling'],
    saudi: ['Document and photo check', 'Travel insurance', 'Umrah guidance', 'Express handling'],
    tour: ['Express processing', 'Travel insurance', 'Hotel and flight documents', 'Visa change or extension later'],
    golden: ['Medical fitness test', 'Emirates ID & biometrics', 'Visa stamping', 'Health insurance', 'Document attestation'],
    family: ['Entry permit', 'Medical fitness test', 'Emirates ID & biometrics', 'Visa stamping', 'Health insurance'],
    visa: ['Entry permit', 'Medical fitness test', 'Emirates ID & biometrics', 'Visa stamping', 'Health insurance'],
    work: ['Work permit', 'Entry permit', 'Medical fitness test', 'Emirates ID & biometrics', 'Visa stamping'],
    eid: ['Medical fitness test', 'Emirates ID typing', 'Biometrics appointment', 'Card delivery'],
    gift: ['Property valuation', 'Bank NOC (if mortgaged)', 'Trustee office appointment', 'Legal translation', 'New title deed'],
    setup: ['Trade name & initial approval', 'Office or Ejari', 'Investor visa', 'Bank account opening', 'Corporate tax registration'],
    bank: ['Business profile for the bank', 'Account opening', 'Online banking set-up'],
    tm: ['Trademark search', 'Filing', 'Publication', 'Registration certificate'],
    ip: ['Eligibility review', 'Ownership documents', 'Ministry filing', 'Certificate handover'],
    att: ['Home-country attestation', 'Embassy attestation', 'MOFA attestation', 'Legal translation', 'Courier'],
    legal: ['Legal translation', 'Notary appointment', 'Courier'],
    pro: ['Government typing', 'Document collection', 'Ministry submissions', 'Courier'],
    liq: ['Liquidator appointment', 'Visa cancellations', 'Bank account closure', 'Deregistration'],
    vat: ['Records review', 'FTA filing', 'Reconciliation'],
    ctax: ['Records review', 'FTA filing', 'Free zone income check'],
    acc: ['Monthly bookkeeping', 'Bank reconciliation', 'Year-end accounts', 'Audit support']
  }[CK] || [];
  var S3 = { em: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'RAK', 'Fujairah', 'UAQ'], sp: [['Standard', 'Normal processing'], ['Urgent', 'We prioritise your file']] };
  var defEm = S3.em.filter(function (x) { return p.indexOf(x.toLowerCase().replace(/ /g, '-')) > -1 || (x === 'RAK' && /ras-al-khaimah|rak/.test(p)); })[0] || 'Dubai';
  var calc = '<div class="sh-calc"><div class="sh-ch"><span class="sh-ci">' + ic('M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM8 6h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h2M14 19h2') + '</span><b>' + esc(short) + ' cost calculator</b><span class="sh-cb"><i></i>' + (priced ? 'Fees from this page' : 'Fixed written quote') + '</span></div>' +
    '<ol class="sc-tabs"><li class="on"><i>1</i>Option</li><li><i>2</i>' + (PEOPLE ? 'People' : ITEMS ? 'Quantity' : 'Company') + '</li><li><i>3</i>Services</li><li><i>4</i>Details</li></ol>' +
    '<div class="sh-cbody">' +
    /* step 1 */
    '<div class="sc-step" data-k="0"><h3>Which option fits you?</h3><p class="sh-cs">' + (priced ? 'Pick your route to see the starting fee.' : 'Pick what you need — your advisor fixes one written price.') + '</p>' +
    '<div class="sh-opts">' + OPT.map(function (o, i) { var pr = o[2] || PAGE_FROM; return '<button type="button" class="sh-opt" data-i="' + i + '"><i>' + ic(OIC[i % OIC.length]) + '</i><span><b>' + esc(o[0]) + '</b>' + (o[1] ? '<small>' + esc(o[1]) + '</small>' : '') + '</span><em>' + (pr ? '<small>From</small>AED ' + Math.round(pr).toLocaleString('en-US') : '<small>Price</small>Fixed quote') + '</em><u>' + ic('m9 6 6 6-6 6') + '</u></button>'; }).join('') + '</div></div>' +
    /* step 2 */
    '<div class="sc-step" data-k="1" hidden><h3>' + esc(S2.t) + '</h3><p class="sh-cs">' + esc(S2.s) + '</p><div class="sc-qtys">' +
    S2.c.map(function (c) { return '<div class="sc-qty" data-c="' + c[0] + '" data-min="' + c[4] + '" data-max="' + c[5] + '"><span><b>' + esc(c[1]) + '</b><small>' + esc(c[2]) + '</small></span><div class="sc-pm"><button type="button" class="sc-m" aria-label="Fewer">−</button><output>' + c[3] + '</output><button type="button" class="sc-p" aria-label="More">+</button></div></div>'; }).join('') + '</div></div>' +
    /* step 3: what the service covers */
    '<div class="sc-step" data-k="2" hidden><h3>What should we handle?</h3><p class="sh-cs">Steps in the government fee are included. Add the extras you want.</p><div class="sc-exs">' +
    EX.map(function (x) { var opt = /insurance|attestation|courier|delivery|bank account|tax registration|translation|online banking|audit support/i.test(x); return '<label class="sc-ex' + (opt ? ' sc-opt' : '') + '"><input type="checkbox"' + (opt ? '' : ' checked') + ' value="' + esc(x) + '"><i></i><span>' + esc(x) + (opt ? '<small>Optional</small>' : '') + '</span><em></em></label>'; }).join('') + '</div></div>' +
    /* step 4 */
    '<div class="sc-step" data-k="3" hidden><h3>Where and how fast?</h3><p class="sh-cs">Choose the emirate and how quickly you need it.</p>' +
    '<p class="sc-lab">Emirate</p><div class="sc-chips sc-em">' + S3.em.map(function (x) { return '<button type="button"' + (x === defEm ? ' class="on"' : '') + '>' + x + '</button>'; }).join('') + '</div>' +
    '<p class="sc-lab">Timing</p><div class="sc-sp">' + S3.sp.map(function (x, i) { return '<button type="button"' + (i ? '' : ' class="on"') + '><b>' + x[0] + '</b><small>' + x[1] + '</small></button>'; }).join('') + '</div></div>' +
    '<div class="sc-nav" hidden><button type="button" class="sc-back">← Back</button><button type="button" class="sc-next">Next →</button></div>' +
    '</div><a class="sh-cfoot" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, I am not sure which option fits for ' + title + '.') + '"><span>Not sure which fits?</span><b>Get a free consultation →</b></a></div>';
  var form = '<div class="sh-form sh-hascalc">' + calc + '</div>';

  var html = '<div class="sh-in"><div class="sh-l">' + (crumbs ? crumbs.outerHTML : '') +
    '<div class="sh-pills"><span class="sh-pill sh-live"><b></b>Open Mon–Sat · 9am–6pm</span><span class="sh-pill has-g"><svg class="g-ico" viewBox="0 0 48 48" width="16" height="16" aria-hidden="true"><path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2.1 5-4.4 6.6v5.5h7.1c4.2-3.9 6.6-9.6 6.6-16.1z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7A22 22 0 0 0 24 46z"/><path fill="#FBBC05" d="M11.8 28.2a13 13 0 0 1 0-8.4v-5.7H4.5a22 22 0 0 0 0 19.8z"/><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3A22 22 0 0 0 4.5 14.1l7.3 5.7c1.7-5.2 6.5-9 12.2-9z"/></svg><i>★★★★★</i>4.8 · 45 Google reviews</span><span class="sh-pill">DET licensed · 13+ years</span></div>' +
    '<h1 class="sh-h1">' + h1html + '</h1>' +
    '<p class="sh-hl">' + HL.map(function (x, i) { return '<span>' + ic(i ? 'M12 2 4 6v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6z' : 'M13 2 4 14h7l-1 8 9-12h-7z') + esc(x) + '</span>'; }).join('') + '</p>' +
    (lead ? '<p class="sh-lead">' + esc(lead) + '</p>' : '') +
    '<div class="sh-tiles">' + TILES.map(function (t) { var wa = /whatsapp/i.test(t[0]); return '<div' + (wa ? ' class="sh-t-wa"' : '') + '><i>' + (wa ? '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.34z"/><path fill="currentColor" d="M12.04 2C6.5 2 2 6.48 2 12c0 1.76.46 3.47 1.34 4.98L2 22l5.16-1.35A10.02 10.02 0 0 0 12.04 22C17.57 22 22 17.52 22 12S17.57 2 12.04 2zm0 18.3c-1.5 0-2.97-.4-4.25-1.16l-.3-.18-3.06.8.82-2.98-.2-.31A8.26 8.26 0 0 1 3.76 12c0-4.57 3.72-8.28 8.28-8.28 4.57 0 8.26 3.71 8.26 8.28 0 4.57-3.7 8.3-8.26 8.3z"/></svg>' : ic(t[1])) + '</i><b>' + esc(t[0]) + '</b></div>'; }).join('') + '</div>' +
    '<div class="sh-cta"><a class="sh-b1" href="/portal/apply?service=' + encodeURIComponent(title) + '">Apply now <span>→</span></a><a class="sh-b2" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, I need help with ' + title + '.') + '">Talk to an advisor</a></div>' +
    '</div><div class="sh-r">' + form + '</div></div>';
  hero.removeAttribute('style'); hero.className = 'sh-hero blc-hero';
  hero.innerHTML = html;

  /* calculator steps and the result window */
  var K = 0, PICK = null, steps = hero.querySelectorAll('.sc-step'), tabs = hero.querySelectorAll('.sc-tabs li'), nav = hero.querySelector('.sc-nav');
  function show(n) {
    K = n; [].forEach.call(steps, function (x, i) { x.hidden = i !== n; if (i === n) { x.classList.remove('sc-in'); void x.offsetWidth; x.classList.add('sc-in'); } });
    [].forEach.call(tabs, function (x, i) { x.classList.toggle('on', i <= n); x.classList.toggle('cur', i === n); });
    nav.hidden = n === 0; var scn = hero.querySelector('.sc-next'); if (scn) scn.textContent = n === 3 ? 'See my price →' : 'Next →';
    if (n === 2) marks();
  }
  /* fee lines written in the chosen row, e.g. "Immigration & Visa AED 2,710 · Medical AED 285" */
  function parts() { var t = (PICK && PICK[3]) || '', out = []; t.split(/\s*[·|;]\s*|,\s(?=[A-Z])/).forEach(function (seg) { var m = seg.match(/^(.*?)\s*(?:AED|Dhs?\.?)\s*([\d,]+(?:\.\d+)?)/i); if (m && m[1].trim()) out.push([m[1].trim().replace(/[:\-–]+$/, ''), parseFloat(m[2].replace(/,/g, ''))]); }); return out; }
  function inFee(x) { var w = x.toLowerCase().split(/[\s&]+/)[0]; return parts().filter(function (q) { return q[0].toLowerCase().indexOf(w) > -1 || (w === 'medical' && /medical/i.test(q[0])) || (w === 'emirates' && /emirates id|eid/i.test(q[0])) || (w === 'visa' && /visa|immigration/i.test(q[0])); })[0]; }
  function marks() { [].forEach.call(hero.querySelectorAll('.sc-ex'), function (l) { var inp = l.querySelector('input'), f = inFee(inp.value); l.querySelector('em').textContent = f ? 'Included' : ''; l.classList.toggle('inc', !!f); if (f) { inp.checked = true; inp.disabled = true; } else inp.disabled = false; }); }
  function cnt(k) { var e = hero.querySelector('.sc-qty[data-c="' + k + '"] output'); return e ? +e.textContent : 0; }
  function chosen(sel) { var e = hero.querySelector(sel + ' .on'); return e ? e.textContent.replace(/(Normal processing|We prioritise your file)/, '').trim() : ''; }
  function fmt(v) { return 'AED ' + Math.round(v).toLocaleString('en-US'); }
  function result() {
    var base = PICK[2] || PAGE_FROM, lines = [], total = 0, people = PEOPLE ? cnt('adults') + cnt('kids') : 1, qty = ITEMS ? cnt('qty') : 1;
    var dep = 0; OPT.forEach(function (o) { if (o !== PICK && o[2] && /dependent|family|spouse|child/i.test(o[0])) dep = dep || o[2]; });
    if (base && PEOPLE && perUnit) {
      total = base; lines.push([PICK[0] + ' (main applicant)', fmt(base)]); parts().forEach(function (q) { if (parts().length > 1) lines.push(['  · ' + q[0], fmt(q[1])]); }); var _pd = 1;
      if (people > 1) { var each = dep || base; total += each * (people - 1); lines.push(['Family members × ' + (people - 1), fmt(each * (people - 1))]); }
    } else if (base) {
      var mult = (ITEMS && perUnit) ? qty : 1; total = base * mult; lines.push([PICK[0] + (mult > 1 ? ' × ' + mult : ''), fmt(total)]);
    } else lines.push(['Your option', PICK[0]]);
    var pp = (typeof _pd !== 'undefined') ? [] : parts(); if (pp.length > 1) pp.forEach(function (q) { lines.push(['  · ' + q[0], fmt(q[1])]); });
    var picked = [].map.call(hero.querySelectorAll('.sc-ex input:checked'), function (x) { return x.value; });
    if (picked.length) lines.push(['Services handled', picked.join(', ')]);
    var notInc = picked.filter(function (x) { return !inFee(x); });
    if (PEOPLE) lines.push(['People in this application', cnt('adults') + ' adult' + (cnt('adults') > 1 ? 's' : '') + (cnt('kids') ? ', ' + cnt('kids') + ' child' + (cnt('kids') > 1 ? 'ren' : '') : '')]);
    if (ITEMS) lines.push([CK === 'tm' ? 'Classes' : CK === 'ip' ? 'Works' : 'Documents', String(qty)]);
    if (!PEOPLE && !ITEMS) S2.c.forEach(function (c) { lines.push([c[1], String(cnt(c[0]))]); });
    lines.push(['Emirate', chosen('.sc-em')], ['Timing', chosen('.sc-sp')]);
    if (notInc.length && base) lines.push(['Not in the government fee', notInc.join(', ') + ' — quoted in writing']);
    lines.push(['Brightlink service fee', 'Fixed in writing']);
    var note = base ? (PICK[2] ? 'Government fees from the table on this page' + (mult > 1 && !perUnit ? '' : '') + '. Your advisor confirms the final figure before you pay.' : 'Starting price shown on this page. Your advisor confirms the final figure before you pay.') : 'Your advisor sends one fixed, written price before you pay anything.';
    var q = '?service=' + encodeURIComponent((p.match(/([^\/]+)\/?$/) || [])[1] || title) + '&option=' + encodeURIComponent(PICK[0]) + '&emirate=' + encodeURIComponent(chosen('.sc-em')) + '&timing=' + encodeURIComponent(chosen('.sc-sp')) + (PEOPLE ? '&adults=' + cnt('adults') + '&children=' + cnt('kids') : '') + (ITEMS ? '&qty=' + qty : '') + (picked.length ? '&services=' + encodeURIComponent(picked.join(', ')) : '') + (total ? '&estimate=' + Math.round(total) : '');
    var msg = 'Hi Brightlink, my estimate for ' + title + ':\n' + lines.map(function (l) { return l[0] + ': ' + l[1]; }).join('\n') + (total ? '\nEstimated total: ' + fmt(total) : '');
    var m = d.createElement('div'); m.className = 'sc-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Your estimate');
    m.innerHTML = '<div class="sc-back-d"></div><div class="sc-card"><button type="button" class="sc-x" aria-label="Close">✕</button>' +
      '<div class="sc-top"><span class="sc-ok">' + ic('M20 6 9 17l-5-5') + '</span><small>Your estimate · ' + esc(short) + '</small><div class="sc-total">' + (total ? '<span>AED</span><b data-to="' + Math.round(total) + '">0</b>' : '<b class="sc-fq">Fixed written quote</b>') + '</div>' + (total && !PICK[2] ? '<em>Starting from</em>' : total ? '<em>Estimated total</em>' : '') + '</div>' +
      '<ul class="sc-lines">' + lines.map(function (l, i) { return '<li style="--i:' + i + '"><span>' + esc(l[0]) + '</span><b>' + esc(l[1]) + '</b></li>'; }).join('') + '</ul>' +
      '<p class="sc-note">' + esc(note) + '</p>' +
      '<div class="sc-acts"><a class="sc-apply" href="/portal/apply' + q + '">Apply now <span>→</span></a><a class="sc-wa" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(msg) + '">Send on WhatsApp</a></div>' +
      '<button type="button" class="sc-again">Start again</button></div>';
    d.body.appendChild(m); d.documentElement.classList.add('sc-lock');
    requestAnimationFrame(function () { m.classList.add('on'); });
    var tb = m.querySelector('[data-to]');
    if (tb) { var to = +tb.getAttribute('data-to'), t0 = performance.now(); (function tick(t) { var k = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 3); tb.textContent = Math.round(to * e).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(tick); })(t0); }
    function close() { m.classList.remove('on'); d.documentElement.classList.remove('sc-lock'); setTimeout(function () { m.remove(); }, 320); d.removeEventListener('keydown', esc1); }
    function esc1(e) { if (e.key === 'Escape') close(); }
    d.addEventListener('keydown', esc1);
    m.addEventListener('click', function (e) {
      if (e.target.closest('.sc-x') || e.target.classList.contains('sc-back-d')) close();
      if (e.target.closest('.sc-again')) { close(); show(0); }
    });
    m.querySelector('.sc-apply').focus({ preventScroll: true });
  }
  hero.addEventListener('click', function (e) {
    var o = e.target.closest('.sh-opt'); if (o) { PICK = OPT[+o.getAttribute('data-i')]; show(1); return; }
    var pm = e.target.closest('.sc-m,.sc-p');
    if (pm) { var c = pm.closest('.sc-qty'), out = c.querySelector('output'), v = +out.textContent + (pm.classList.contains('sc-p') ? 1 : -1); v = Math.max(+c.getAttribute('data-min'), Math.min(+c.getAttribute('data-max'), v)); out.textContent = v; out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump'); return; }
    var ch = e.target.closest('.sc-chips button,.sc-sp button'); if (ch) { [].forEach.call(ch.parentElement.children, function (x) { x.classList.toggle('on', x === ch); }); return; }
    if (e.target.closest('.sc-back')) { show(Math.max(0, K - 1)); return; }
    if (e.target.closest('.sc-next')) { if (K < 3) show(K + 1); else result(); return; }
    var tb = e.target.closest('.sc-tabs li'); if (tb) { var n = [].indexOf.call(tabs, tb); if (n < K || (n > 0 && PICK && n <= K)) show(n); }
  });
  b.classList.add('has-sh');
})();
