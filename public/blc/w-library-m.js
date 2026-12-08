/* Service library on phones: readable volumes that open in place (no 3D download). Generated from w-library.mjs by the build. */
(function () {
  if (window.innerWidth > 760) return;
  const SERVICES = [
  { id: 'golden', roman: 'I', title: 'Golden Visa', kicker: 'Residency', note: '10-year UAE residency, done right.',
    deck: 'Eligibility review, category advice, document verification and VIP processing for the 10-year Golden Visa, the 5-year Retirement visa and the 2-year Property Investor visa.',
    includes: ['Free eligibility assessment', 'Property, investor & talent routes', 'Medical & Emirates ID booking', 'Family sponsorship'],
    steps: ['Eligibility check', 'Documents verified', 'Submitted to GDRFA / ICP', 'Visa & Emirates ID'],
    docs: ['Passport & photo', 'Title deed or investment proof', 'Salary certificate (skilled route)', 'Health insurance'],
    color: '#C4121F', foil: '#F4D29A', bg1: '#2a0b0f', bg2: '#5c0910', w: 1.04, h: 1.58, d: 0.27, motif: 'crown' },
  { id: 'setup', roman: 'II', title: 'Business Setup', kicker: 'Company formation', note: 'Mainland, free zone & offshore — from AED 5,500.',
    deck: 'Trade licence, legal structure and registration across all seven emirates — with visas and bank account handled by the same advisor.',
    includes: ['Mainland, free zone & offshore', 'Trade licence & MOA', 'Establishment card', 'Investor visas'],
    steps: ['Free consultation', 'Activity & jurisdiction', 'Licence issued', 'Visas & bank account'],
    docs: ['Passport copies', 'Proposed trade names', 'Activity list', 'Proof of address'],
    color: '#141012', foil: '#EB2433', bg1: '#141012', bg2: '#33282B', w: 1.1, h: 1.48, d: 0.3, motif: 'tower' },
  { id: 'family', roman: 'III', title: 'Family Visas', kicker: 'Sponsorship', note: 'Spouse, children, parents and newborns.',
    deck: 'Residence visas for your loved ones — entry permit, medical, Emirates ID and stamping, coordinated end to end.',
    includes: ['Spouse & children', 'Parents', 'Newborn visas', 'Domestic worker visas'],
    steps: ['Eligibility & salary check', 'Entry permit', 'Medical & biometrics', 'Visa stamped'],
    docs: ['Sponsor passport & visa', 'Attested marriage / birth certificates', 'Tenancy contract', 'Salary certificate'],
    color: '#E8B4B8', foil: '#7d0f18', bg1: '#3b1418', bg2: '#8D0C16', w: 0.96, h: 1.52, d: 0.24, motif: 'family' },
  { id: 'pro', roman: 'IV', title: 'PRO & Amer', kicker: 'Government services', note: 'Paperwork without the queues.',
    deck: 'Our PRO team prepares, submits and follows up every government transaction so you never wait at a counter.',
    includes: ['Amer & typing services', 'Labour & immigration', 'Renewals & cancellations', 'Status tracking'],
    steps: ['Requirement review', 'Typing & submission', 'Follow-up', 'Delivered to you'],
    docs: ['Passport & visa copies', 'Emirates ID', 'Trade licence (company)', 'Authority-specific forms'],
    color: '#C4121F', foil: '#FFD9A0', bg1: '#2b0a0d', bg2: '#6b0c15', w: 1.0, h: 1.62, d: 0.26, motif: 'stamp' },
  { id: 'tax', roman: 'V', title: 'Tax & VAT', kicker: 'Compliance', note: 'VAT, corporate tax and UBO — on time.',
    deck: 'VAT registration and returns, corporate tax registration, UBO filing and tax residency certificates, prepared by specialists.',
    includes: ['VAT registration & returns', 'Corporate tax (9% above AED 375K)', 'UBO filing', 'Tax residency certificate'],
    steps: ['Review your books', 'Register with FTA', 'File on schedule', 'Stay compliant'],
    docs: ['Trade licence', 'Financial statements', 'Bank statements', 'Shareholder IDs'],
    color: '#1B2F6B', foil: '#F4D29A', bg1: '#161113', bg2: '#3d3236', w: 0.98, h: 1.46, d: 0.29, motif: 'percent' },
  { id: 'bank', roman: 'VI', title: 'Bank Accounts', kicker: 'Banking', note: 'Corporate and personal, with KYC ready.',
    deck: 'We prepare your company profile, compliance documents and KYC so your corporate or personal account opens smoothly.',
    includes: ['Corporate accounts', 'Personal accounts', 'KYC & compliance pack', 'Bank introductions'],
    steps: ['Profile prepared', 'Documents compiled', 'Bank meeting', 'Account opened'],
    docs: ['Trade licence & MOA', 'Passport & Emirates ID', 'Business plan', 'Proof of address'],
    color: '#E9413F', foil: '#FFFFFF', bg1: '#3a0a10', bg2: '#C4121F', w: 1.06, h: 1.56, d: 0.25, motif: 'bank' },
  { id: 'legal', roman: 'VII', title: 'Attestation & Legal', kicker: 'Documents', note: 'Attestation, translation, POA and wills.',
    deck: 'MOFA and embassy attestation, certified legal translation, power of attorney, notarisation, and will preparation and registration.',
    includes: ['MOFA & embassy attestation', 'Certified translation', 'Power of attorney', 'Wills & notary'],
    steps: ['Document review', 'Attest / translate', 'Notarise', 'Courier back'],
    docs: ['Original documents', 'Passport copy', 'Purpose of use', 'Translation language'],
    color: '#14532D', foil: '#F7C9CE', bg1: '#1e1719', bg2: '#4a3f43', w: 0.94, h: 1.5, d: 0.23, motif: 'scroll' },
  { id: 'global', roman: 'VIII', title: 'Global Visas', kicker: 'Travel', note: 'From Dubai to anywhere in the world.',
    deck: 'Tourist, visit and business visas for Schengen, the UK, the USA, Canada, Australia and more — documents, appointments and follow-up.',
    includes: ['Schengen & UK', 'USA & Canada', 'Australia & Asia', 'Appointments & follow-up'],
    steps: ['Choose destination', 'Documents checked', 'Appointment booked', 'Visa collected'],
    docs: ['Passport (6+ months)', 'Bank statements', 'Travel itinerary', 'Employment letter'],
    color: '#F2EBE3', foil: '#C4121F', bg1: '#3a1418', bg2: '#C4121F', w: 1.08, h: 1.64, d: 0.27, motif: 'globe' }
];
  function mountShelfMobile(host) {
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  host.classList.add('lib-m-host');
  host.innerHTML = '<div class="lib-m">' + SERVICES.map((s, i) => `
    <article class="lib-m-book" style="--c:${s.color};--f:${s.foil}">
      <button type="button" class="lib-m-spine" aria-expanded="false">
        <span class="lib-m-roman">${s.roman}</span>
        <span class="lib-m-t"><small>${esc(s.kicker)}</small><b>${esc(s.title)}</b><em>${esc(s.note)}</em></span>
        <i aria-hidden="true">▾</i>
      </button>
      <div class="lib-m-body">
        <p>${esc(s.deck)}</p>
        <h4>What is included</h4><ul>${s.includes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <h4>How it works</h4><ol>${s.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
        ${s.docs ? `<h4>Documents you need</h4><ul>${s.docs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        <div class="lib-m-cta"><a class="lib-m-apply" href="/portal/apply?service=${encodeURIComponent(s.title)}">Apply now →</a><a class="lib-m-wa" target="_blank" rel="noopener" href="https://wa.me/971566556645?text=${encodeURIComponent('Hi Brightlink, I have a question about ' + s.title + '.')}">WhatsApp</a></div>
      </div>
    </article>`).join('') + '</div>';
  host.addEventListener('click', (e) => {
    const b = e.target.closest('.lib-m-spine'); if (!b) return;
    const book = b.parentElement, open = !book.classList.contains('open');
    host.querySelectorAll('.lib-m-book.open').forEach((x) => { if (x !== book) { x.classList.remove('open'); x.querySelector('.lib-m-spine').setAttribute('aria-expanded', 'false'); } });
    book.classList.toggle('open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) setTimeout(() => book.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);
  });
  return () => {};
}


  window.__mount3d = window.__mount3d || {};
  window.__mount3d.shelf = mountShelfMobile;
  if (window.__scan3d) window.__scan3d();
})();
