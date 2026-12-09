// port of lib/calc/residency.ts (other-emirates engine, fils arithmetic)
M.res = (function(){
const DEPENDENT = ['sponsor_file','entry_permit','change_status','medical_normal','medical_vip','emirates_id','issue_residence'];
const NEWBORN = ['birth_attestation','emirates_id','issue_residence'];
const PRINCIPAL = ['entry_permit','change_status','medical_normal','medical_vip','emirates_id','issue_residence'];
const CATEGORIES = {
 family_golden: { prefix: 'fg', applicant: 'dependent', scope: 'all_except_dubai', validityYears: 10, renewal: 'family_golden', fees: DEPENDENT },
 newborn_golden: { prefix: 'nbg', applicant: 'newborn', scope: 'all_except_dubai', validityYears: 10, renewal: 'family_golden', fees: NEWBORN },
 family_employment: { prefix: 'fe', applicant: 'dependent', scope: 'all_except_dubai', validityYears: 2, renewal: 'family_employment', fees: DEPENDENT },
 newborn_employment: { prefix: 'nbe', applicant: 'newborn', scope: 'all_except_dubai', validityYears: 2, renewal: 'family_employment', fees: NEWBORN },
 family_freezone_investor: { prefix: 'ffz', applicant: 'dependent', scope: 'all_except_dubai', validityYears: 2, renewal: 'family_freezone_investor', fees: DEPENDENT.concat('dependent_deposit') },
 newborn_freezone_investor: { prefix: 'nbfz', applicant: 'newborn', scope: 'all_except_dubai', validityYears: 2, renewal: 'family_freezone_investor', fees: NEWBORN.concat('dependent_deposit') },
 rak_property_golden: { prefix: 'rakpg', applicant: 'principal', scope: 'ras_al_khaimah', validityYears: 10, renewal: 'manual_quote', fees: PRINCIPAL },
 ad_property_golden: { prefix: 'adpg', applicant: 'principal', scope: 'abu_dhabi', validityYears: 10, renewal: 'manual_quote', fees: PRINCIPAL.concat('property_valuation') }
};
const EMIRATES = ['abu_dhabi','dubai','sharjah','ajman','umm_al_quwain','ras_al_khaimah','fujairah'];
const isCategory = v => typeof v === 'string' && v in CATEGORIES;
const isEmirate = v => EMIRATES.indexOf(v) >= 0;
const pascal = code => code.replace(/(^|_)([a-z])/g, (_, __, c) => c.toUpperCase());
const feeKey = (category, code) => CATEGORIES[category].prefix + pascal(code);
function feeFils(rates, category, code){ const v = rates[feeKey(category, code)]; if (v === undefined || v === '' || v === null) return null; const n = Number(v); return isFinite(n) ? Math.round(n * 100) : null; }
const aedFils = f => 'AED ' + (f / 100).toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function dubaiToday(now){ return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now || new Date()); }
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const parts = s => { const m = DATE.exec(s || ''); if (!m) return null; const y = +m[1], mo = +m[2], d = +m[3]; if (mo < 1 || mo > 12 || d < 1 || d > 31) return null; return { y, mo, d }; };
function completedAge(dob, onDate){ const b = parts(dob), o = parts(onDate); if (!b || !o) return null; let age = o.y - b.y; if (o.mo < b.mo || (o.mo === b.mo && o.d < b.d)) age -= 1; return age >= 0 ? age : null; }
const MAX_APPLICANTS = 12;
function estimate(rates, input){
 const category = input.category, emirate = input.emirate, application = input.application;
 if (!isCategory(category)) return { status: 'quote', reason: 'unknown_category' };
 const cat = CATEGORIES[category];
 if (!emirate) return { status: 'incomplete', reason: 'emirate' };
 if (emirate === 'dubai') return { status: 'quote', reason: 'dubai' };
 if (!isEmirate(emirate)) return { status: 'quote', reason: 'emirate_scope' };
 if (cat.scope !== 'all_except_dubai' && cat.scope !== emirate) return { status: 'quote', reason: 'emirate_scope' };
 if (application !== 'new' && application !== 'renewal') return { status: 'incomplete', reason: 'application' };
 const renewal = application === 'renewal';
 if (renewal && cat.renewal === 'manual_quote') return { status: 'quote', reason: 'principal_renewal' };
 const priceCategory = renewal ? cat.renewal : category;
 const price = CATEGORIES[priceCategory];
 const newborn = price.applicant === 'newborn';
 const flags = [];
 if (renewal) flags.push('renewal');
 if (renewal && cat.applicant === 'newborn') flags.push('newborn_renewal_routed');
 const applicants = input.applicants || [];
 if (applicants.length === 0 || applicants.length > MAX_APPLICANTS) return { status: 'incomplete', reason: 'no_applicants' };
 if (cat.applicant === 'principal' && applicants.length !== 1) return { status: 'incomplete', reason: 'principal_count' };
 if (newborn && applicants.some(a => a.location === 'outside')) return { status: 'quote', reason: 'newborn_outside' };
 const hasSponsorFile = price.fees.indexOf('sponsor_file') >= 0;
 if ((hasSponsorFile || newborn) && input.sponsorFileRequired === undefined) return { status: 'incomplete', reason: 'sponsor_file' };
 const hasDeposit = price.fees.indexOf('dependent_deposit') >= 0;
 if (hasDeposit && input.depositRequired === undefined) return { status: 'incomplete', reason: 'deposit' };
 const need = code => feeFils(rates, priceCategory, code);
 const out = [];
 for (let i = 0; i < applicants.length; i++) {
  const a = applicants[i]; let age = null;
  if (!newborn) {
   if (a.dob) { if (!input.applicationDate || !parts(input.applicationDate)) return { status: 'incomplete', reason: 'application_date', applicant: i }; age = completedAge(a.dob, input.applicationDate); }
   else if (typeof a.age === 'number' && Number.isInteger(a.age) && a.age >= 0 && a.age < 130) age = a.age;
   if (age === null) return { status: 'incomplete', reason: 'age', applicant: i };
  }
  if (!renewal && !newborn && a.location !== 'inside' && a.location !== 'outside') return { status: 'incomplete', reason: 'location', applicant: i };
  const adult = age !== null && age >= 18;
  if (adult && a.medical !== 'normal' && a.medical !== 'vip') return { status: 'incomplete', reason: 'medical', applicant: i };
  const codes = [];
  if (!renewal && !newborn) { codes.push('entry_permit'); if (a.location === 'inside') codes.push('change_status'); }
  if (adult) codes.push(a.medical === 'vip' ? 'medical_vip' : 'medical_normal');
  const attest = newborn ? a.birthAttestation !== false : null;
  if (attest) codes.push('birth_attestation');
  codes.push('emirates_id', 'issue_residence');
  if (!renewal && price.fees.indexOf('property_valuation') >= 0) codes.push('property_valuation');
  const lines = [];
  for (const code of codes) { if (price.fees.indexOf(code) < 0) continue; const f = need(code); if (f === null) return { status: 'quote', reason: 'missing_rate' }; lines.push({ code, fils: f }); }
  let depositFils = 0;
  if (hasDeposit && input.depositRequired) { const d = need('dependent_deposit'); if (d === null) return { status: 'quote', reason: 'missing_rate' }; depositFils = d; }
  out.push({ age, ageBand: newborn ? 'newborn' : adult ? '18_plus' : 'under_18', location: renewal ? 'not_applicable' : newborn ? 'inside' : a.location, medical: adult ? a.medical : 'not_required', birthAttestation: attest, lines, subtotalFils: lines.reduce((s, l) => s + l.fils, 0), depositFils });
 }
 let sponsorFileFils = 0;
 const sponsorFileCharged = hasSponsorFile && input.sponsorFileRequired === true;
 if (sponsorFileCharged) { const f = need('sponsor_file'); if (f === null) return { status: 'quote', reason: 'missing_rate' }; sponsorFileFils = f; }
 if (newborn && input.sponsorFileRequired) flags.push('newborn_file_review');
 if (newborn) flags.push('newborn_biometrics');
 const depositFils = out.reduce((s, a) => s + a.depositFils, 0);
 if (depositFils > 0) { flags.push('deposit_refund'); if (renewal) flags.push('renewal_deposit'); }
 if (cat.applicant === 'principal') flags.push('principal_eligibility');
 if (!renewal && price.fees.indexOf('property_valuation') >= 0) flags.push('valuation');
 const governmentFils = out.reduce((s, a) => s + a.subtotalFils, 0) + sponsorFileFils;
 return { status: 'ok', emirate, category, priceCategory, application, applicants: out, sponsorFileFils, sponsorFileCharged, governmentFils, depositFils, knownBeforeQuotesFils: governmentFils + depositFils, flags };
}
function fromFils(rates, category, adult){
 const cat = CATEGORIES[category]; if (adult === undefined) adult = cat.applicant === 'principal';
 const emirate = cat.scope === 'all_except_dubai' ? 'sharjah' : cat.scope;
 const r = estimate(rates, { emirate, category, application: 'new', applicationDate: '2026-01-01', sponsorFileRequired: false, depositRequired: false, applicants: [cat.applicant === 'newborn' ? { location: 'inside' } : { age: adult ? 30 : 5, location: 'outside', medical: 'normal' }] });
 return r.status === 'ok' ? r.governmentFils : null;
}
return { CATEGORIES, EMIRATES, isCategory, isEmirate, feeKey, feeFils, aedFils, dubaiToday, completedAge, estimate, fromFils };
})();
