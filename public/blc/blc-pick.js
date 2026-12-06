/* Situation picker for single-topic service pages: choose your case, see the steps, what to prepare and what to watch out for. */
(function () {
  var d = document, p = location.pathname.toLowerCase();
  if (!d.body.classList.contains('blc-content') || d.querySelector('.pk-sit')) return;
  var WA = 'https://wa.me/971566556645?text=';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var SETS = [
    { m: /liquidation/, k: 'Where are you now?', h: 'Close your company <em>the clean way</em>', lead: 'Pick your situation. We show the route, what to prepare and what to settle first, so nothing comes back later.', c: [
      { t: 'Company is active, I want to close it', s: ['Board or shareholder resolution to liquidate', 'Appoint a licensed liquidator', 'Publish the liquidation notice', 'Settle debts and cancel visas', 'Final accounts and deregistration'], k: ['Trade licence and memorandum', 'Shareholder resolution', 'Bank statements and latest accounts'], w: 'Cancel employee visas and close tax registrations before the licence is cancelled.' },
      { t: 'Licence already expired', s: ['Check fines on the licence', 'Renew or settle as the authority requires', 'Start the liquidation route', 'Cancel visas and the establishment card'], k: ['Old licence copy', 'Owner passport', 'List of employees and visas'], w: 'Fines can keep growing while the licence is expired. Act early.' },
      { t: 'I have left the UAE', s: ['Sign a power of attorney abroad', 'Attest it for UAE use', 'We act on your behalf', 'Liquidation and deregistration'], k: ['Attested power of attorney', 'Passport copy', 'Company documents'], w: 'Unpaid bank or tax items can lead to travel issues later. Close them properly.' },
      { t: 'I want to move to another zone or mainland', s: ['Check if a transfer is possible', 'Set up the new licence', 'Move contracts, visas and bank', 'Close the old entity'], k: ['Current licence and memorandum', 'Shareholder resolution', 'Lease of the new office'], w: 'Some authorities allow migration without closing first. Ask us before you start.' }] },
    { m: /amendment/, k: 'What do you want to change?', h: 'Change your licence <em>without starting over</em>', lead: 'Most changes are an amendment, not a new licence. Pick yours to see the steps and papers.', c: [
      { t: 'Add or change business activities', s: ['Check the activity code and approvals', 'Initial approval from the authority', 'Pay fees and update the licence'], k: ['Current licence', 'Activity list', 'External approval where needed'], w: 'Some activities need ministry approval, which adds time.' },
      { t: 'Change company or trade name', s: ['Reserve the new name', 'Amend the memorandum', 'Issue the updated licence'], k: ['Name reservation', 'Shareholder resolution', 'Updated memorandum'], w: 'Update your bank, visas and contracts after the name changes.' },
      { t: 'Add or remove a shareholder', s: ['Agree the share transfer', 'Sign before a notary or the authority', 'Amend the memorandum and licence'], k: ['Share transfer agreement', 'Passports of all partners', 'Resolution'], w: 'Bank signatories and visas linked to old partners need updating.' },
      { t: 'Change the manager', s: ['Resolution appointing the new manager', 'Update the licence', 'Update bank signatories'], k: ['Resolution', 'New manager passport and visa', 'Current licence'], w: 'The manager often holds the labour signature; update it with MOHRE.' },
      { t: 'Change office address', s: ['Sign the new lease', 'Register the lease (Ejari where needed)', 'Update the licence address'], k: ['New tenancy contract', 'Current licence'], w: 'Your office size can affect your visa quota.' }] },
    { m: /office-space|virtual-office/, k: 'What kind of office do you need?', h: 'Find the <em>right office</em> for your licence', lead: 'Your office affects your cost, your visa quota and how banks see you. Pick what you need.', c: [
      { t: 'Flexi-desk or virtual office', s: ['Choose a licensed business centre', 'Sign the flexi-desk agreement', 'Use the address for your licence'], k: ['Licence application or licence', 'Passport copy'], w: 'Low cost, but usually a smaller visa quota.' },
      { t: 'Serviced or shared office', s: ['Pick a centre and desk count', 'Sign the service agreement', 'Register the lease where required'], k: ['Licence', 'Passport and visa copy'], w: 'Good middle option: real address, meeting rooms, flexible terms.' },
      { t: 'Private physical office', s: ['Find a commercial unit', 'Sign and register the lease', 'Fit out and connect utilities'], k: ['Licence', 'Owner documents', 'Security deposit'], w: 'Highest cost, but supports more visas and is the most trusted by banks.' },
      { t: 'Warehouse or industrial unit', s: ['Check zoning for your activity', 'Sign the lease', 'Get civil defence and other approvals'], k: ['Licence', 'Activity details', 'Layout plan'], w: 'Industrial activities need extra approvals before you operate.' }] },
    { m: /trademark/, k: 'What do you want to protect?', h: 'Protect your brand <em>before someone else does</em>', lead: 'Pick what you are registering. We check it is free, file it and follow it to the certificate.', c: [
      { t: 'A brand name', s: ['Search for similar marks', 'Choose the right classes', 'File with the Ministry of Economy', 'Publication and opposition period', 'Registration certificate'], k: ['The name as you will use it', 'Owner licence or passport', 'List of goods or services'], w: 'Register in every class you sell in; one class does not cover everything.' },
      { t: 'A logo', s: ['Prepare a clear logo file', 'Search for similar marks', 'File and follow the examination', 'Registration certificate'], k: ['Logo in high quality', 'Owner licence or passport'], w: 'Registering the name and the logo separately gives stronger protection.' },
      { t: 'Name and logo together', s: ['Search both', 'File as a combined mark or two marks', 'Follow both to registration'], k: ['Name and logo files', 'Owner documents', 'Goods or services list'], w: 'Ask us which is better for your budget: one combined mark or two.' },
      { t: 'Renew an existing trademark', s: ['Check the expiry date', 'File the renewal', 'Receive the renewed certificate'], k: ['Current certificate', 'Owner documents'], w: 'Renew before expiry; late renewal costs more and risks losing the mark.' }] }
  ];
  var S = SETS.filter(function (x) { return x.m.test(p); })[0]; if (!S) return;
  var sec = d.createElement('section'); sec.className = 'pk-sit bk-sec';
  sec.innerHTML = '<div class="blc-wrap"><div class="bk-head"><span class="sv-k">' + esc(S.k) + '</span><h2>' + S.h + '</h2><p>' + esc(S.lead) + '</p></div><div class="bk-grid"><div class="bk-ps pr-ps" role="tablist">' +
    S.c.map(function (x, i) { return '<button type="button" role="tab" data-i="' + i + '"><i>' + String(i + 1).padStart(2, '0') + '</i>' + esc(x.t) + '</button>'; }).join('') + '</div><div class="bk-res" aria-live="polite"></div></div></div>';
  function show(i) {
    var x = S.c[i];
    [].forEach.call(sec.querySelectorAll('.pr-ps button'), function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); });
    sec.querySelector('.bk-res').innerHTML = '<small>Your route</small><h3>' + esc(x.t) + '</h3><ol class="pr-steps">' + x.s.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol><p class="bk-trade"><b>Prepare:</b> ' + x.k.map(esc).join(' · ') + '</p><p class="pk-warn"><b>Watch out:</b> ' + esc(x.w) + '</p>' +
      '<a class="bk-go" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, ' + S.k.replace('?', '') + ': ' + x.t + '. Can you help and send a quote?') + '">Handle this for me <span>→</span></a><p class="bk-note">Steps differ by authority. Your advisor confirms them for your company.</p>';
  }
  sec.addEventListener('click', function (e) { var b = e.target.closest('.pr-ps button'); if (b) show(+b.getAttribute('data-i')); });
  show(0);
  var at = d.querySelector('.sv-exp') || d.querySelector('.sv-need') || d.querySelector('.kt-band') || d.querySelector('.tc-inline-sec') || (d.querySelector('h1') && d.querySelector('h1').closest('section'));
  if (at) at.parentNode.insertBefore(sec, at.nextSibling);
})();
