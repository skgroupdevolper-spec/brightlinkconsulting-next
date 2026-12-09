// port of lib/calc/employment.ts
M.employment = (function(){
const c = T('employment-visa.json').calculator, L = c.lines;
const icons = { newVisa: 'userplus', renewal: 'redo', permit: 'badge', parttime: 'clock3', cancel: 'userminus' };
const offerKey = { unskilled: 'employmentOfferUnskilled', ug: 'employmentOfferGraduate', pg: 'employmentOfferPostgrad', phd: 'employmentOfferPhd' };
const labourKey = { cat1: 'employmentLabourCat1', cat2: 'employmentLabourCat2', cat3: 'employmentLabourCat3' };
const renewalKey = (cat, skill) => 'employmentRenewal' + (cat === 'cat3' ? 'Cat3' : 'Cat2') + (skill === 'unskilled' ? 'Unskilled' : 'Skilled');
const optionFee = { education: id => fee(offerKey[id] || ''), category: id => fee(labourKey[id] || ''), salary: id => fee(id === 'high' ? 'employmentIloeHigh' : 'employmentIloeLow'), where: id => fee(id === 'outside' ? 'employmentCancelOutside' : 'employmentCancelInside') };
const round = n => Math.round(n * 100) / 100;
const isService = v => ['newVisa', 'renewal', 'permit', 'parttime', 'cancel'].indexOf(v) >= 0;
const medicalLine = a => a.medical === 'vip' ? { name: L.medicalVip, amount: fee('medicalVipAmer') } : { name: L.medicalStandard, amount: fee('medicalStandardAmer') };
const iloeLine = a => ({ name: L.iloe, amount: fee(a.salary === 'high' ? 'employmentIloeHigh' : 'employmentIloeLow') });
function groupsOf(a){
 const g = (title, lines) => ({ title, lines, count: 1 });
 switch (a.service) {
 case 'newVisa': { const inside = a.loc === 'inside';
  const imm = inside ? [{ name: L.entryInside, amount: fee('employmentEntryInside') }, { name: L.changeStatus, amount: fee('employmentChangeStatus') }] : [{ name: L.entryOutside, amount: fee('employmentEntryOutside') }];
  imm.push({ name: L.stamping, amount: fee('employmentStamping') });
  return [g(c.groups.labour, [{ name: L.offer, amount: fee(offerKey[String(a.education)] || 'employmentOfferUnskilled') }, { name: L.labourInsurance, amount: fee('employmentLabourInsurance') }, { name: L.labourFee, amount: fee(labourKey[String(a.category)] || 'employmentLabourCat1') }, { name: L.tawjeeh, amount: fee('employmentTawjeeh') }]), g(c.groups.immigration, imm), g(c.groups.health, [medicalLine(a), { name: L.emiratesId, amount: fee('employmentEmiratesId') }, iloeLine(a)])]; }
 case 'renewal':
  return [g(c.groups.labour, [{ name: L.renewalTyping, amount: fee('employmentRenewalTyping') }, { name: L.renewalPayment, amount: fee(renewalKey(a.renewCat, a.skill)) }, { name: L.labourInsurance, amount: fee('employmentLabourInsurance') }]), g(c.groups.immigration, [{ name: L.stamping, amount: fee('employmentStamping') }]), g(c.groups.health, [medicalLine(a), { name: L.emiratesId, amount: fee('employmentEmiratesId') }, iloeLine(a)])];
 case 'permit': case 'parttime': { const part = a.service === 'parttime';
  return [g(c.groups.labour, [part ? { name: L.partTimePermit, amount: fee('employmentPartTimePermit') } : { name: L.workPermit, amount: fee('employmentWorkPermit') }, { name: L.submission, amount: fee('employmentSubmission') }, { name: L.labourInsurance, amount: fee('employmentLabourInsurance') }, { name: L.labourFee, amount: fee(part ? 'employmentLabourPartTime' : 'employmentLabourWorkPermit') }])]; }
 case 'cancel':
  return [g(c.groups.labour, [{ name: L.labourCancel, amount: fee('employmentLabourCancel') }, { name: L.cancelSubmission, amount: fee('employmentCancelSubmission') }]), g(c.groups.immigration, [a.where === 'outside' ? { name: L.cancelOutside, amount: fee('employmentCancelOutside') } : { name: L.cancelInside, amount: fee('employmentCancelInside') }])];
 default: return [];
 }
}
const total = a => round(sumGroups(groupsOf(a)));
function from(service){ const lowest = { newVisa: { service, education: 'unskilled', category: 'cat1', loc: 'outside' }, renewal: { service, renewCat: 'cat2', skill: 'skilled' }, cancel: { service, where: 'inside' } }; return total(Object.assign({ adults: 0, children: 0 }, lowest[service] || { service })); }
function order(a){ switch (a.service) {
 case 'newVisa': return ['service', 'education', 'category', 'loc', 'medical', 'salary'];
 case 'renewal': return ['service', 'renewCat', 'skill', 'medical', 'salary'];
 case 'permit': return ['service', 'holder'];
 case 'cancel': return ['service', 'where'];
 default: return ['service']; } }
const isAnswered = (a, key) => a[key] !== undefined;
const label = (key, id) => { const q = c.questions[key]; const o = q && q.options.find(o => o.id === id); return o ? o.label : ''; };
const model = {
 text: c, firstKey: 'service', firstIcon: id => icons[id] || 'bizcase', fromPrice: from,
 start(i){ const a = { adults: 0, children: 0 }; if (i && isService(i.service)) { a.service = i.service; order(a).slice(1).forEach(k => { if (i[k] !== undefined) a[k] = i[k]; }); } return a; },
 order, isAnswered,
 question(key){ const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] }; const pr = optionFee[key];
  const opts = q.options.map(o => Object.assign({}, o, { note: pr ? aed(pr(o.id)) + ' · ' + o.note : o.note }));
  return { title: q.title, help: q.help, opts: key === 'medical' ? withMedicalFees(opts, fee('medicalStandardAmer'), fee('medicalVipAmer')) : opts }; },
 people: { adults: '', children: '' },
 choose(prev, key, id){ if (key === 'service' && prev.service !== id) return { adults: 0, children: 0, service: id }; return Object.assign({}, prev, { [key]: id }); },
 estimate(a){
  if (!isService(a.service) || order(a).some(k => !isAnswered(a, k))) return null;
  const s = c.summary, summary = [];
  if (a.service === 'newVisa') summary.push(s.education + ': ' + label('education', a.education), s.category + ': ' + label('category', a.category), a.loc === 'inside' ? s.inside : s.outside);
  if (a.service === 'renewal') summary.push(s.category + ': ' + label('renewCat', a.renewCat), s.skill + ': ' + label('skill', a.skill));
  if (a.service === 'newVisa' || a.service === 'renewal') summary.push(s.medical + ': ' + label('medical', a.medical), s.salary + ': ' + label('salary', a.salary));
  if (a.service === 'permit') summary.push(s.holder + ': ' + label('holder', a.holder));
  if (a.service === 'cancel') summary.push(a.where === 'outside' ? s.whereOutside : s.whereInside);
  const groups = groupsOf(a);
  return { title: c.resultTitles[a.service], summary, groups, total: round(sumGroups(groups)), amerTotal: null, notes: [c.notes[a.service], c.notes.general] };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.employment
};
return model;
})();

// port of lib/calc/emiratesid.ts
M.emiratesid = (function(){
const c = T('emirates-id.json').calculator;
const icons = { residence: 'parents', investor: 'trend', retirement: 'clock', golden: 'landmark' };
const cardKey = { residence: 'employeeEmiratesId', investor: 'investorEmiratesId', retirement: 'retirementEmiratesId', golden: 'goldenEmiratesId' };
const cardName = { residence: c.lines.card2, investor: c.lines.card2, retirement: c.lines.card5, golden: c.lines.card10 };
const bandDays = { ok: 0, d45: 45, d60: 60, d80: Infinity };
const isHolder = v => v in cardKey;
function lateFine(days){ const over = Math.max(0, days - fee('emiratesIdGraceDays')); return Math.min(fee('emiratesIdLateFineCap'), over * fee('emiratesIdLateFinePerDay')); }
const bandFine = band => lateFine(bandDays[String(band)] || 0);
function eidLines(a){ if (!isHolder(a.holder)) return []; const lines = [{ name: cardName[a.holder], amount: fee(cardKey[a.holder]) }]; if (a.service === 'renew' && bandFine(a.late) > 0) lines.push({ name: c.lines.fine, amount: bandFine(a.late) }); return lines; }
const cards = a => a.adults + a.children;
const order = a => !isHolder(a.holder) ? ['holder'] : a.service === 'renew' ? ['holder', 'service', 'late', 'people'] : ['holder', 'service', 'people'];
const isAnswered = (a, key) => key === 'people' ? cards(a) > 0 : a[key] !== undefined;
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
return {
 text: c, firstKey: 'holder', firstIcon: id => icons[id] || 'badge', fromPrice: id => isHolder(id) ? fee(cardKey[id]) : 0,
 start(i){ const a = { adults: 1, children: 0 }; if (i && isHolder(i.holder)) { a.holder = i.holder; if (i.service === 'new' || i.service === 'renew') a.service = i.service; if (a.service === 'renew' && i.late && i.late in bandDays) a.late = i.late; } return a; },
 order, isAnswered,
 peopleConfirmed: () => false,
 question(key){ if (key === 'people') return { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] };
  const opts = key === 'holder' ? q.options.map(o => Object.assign({}, o, { note: aed(fee(cardKey[o.id])) + ' · ' + o.note })) : q.options;
  return { title: q.title, help: q.help, opts }; },
 people: { adults: c.peopleAdults, children: c.peopleChildren },
 choose(prev, key, id){ if (key === 'holder' && prev.holder !== id) return { adults: prev.adults, children: prev.children, holder: id }; const next = Object.assign({}, prev, { [key]: id }); if (key === 'service' && id === 'new') delete next.late; return next; },
 estimate(a){
  if (!isHolder(a.holder) || order(a).some(k => !isAnswered(a, k))) return null;
  const n = cards(a), groups = [{ title: c.groupTitle, lines: eidLines(a), count: n }];
  const summary = [a.service === 'renew' ? c.summary.renew : c.summary.new, label('holder', a.holder), c.summary.cards.replace('{n}', String(n))];
  if (a.service === 'renew') summary.push(c.summary.late.replace('{label}', label('late', a.late)));
  const total = sumGroups(groups);
  const amerTotal = a.holder === 'residence' ? total + (fee('employeeEmiratesIdAmer') - fee('employeeEmiratesId')) * n : null;
  return { title: c.resultTitles[a.holder], summary, groups, total, amerTotal, notes: a.holder === 'residence' ? [c.notes.general, c.notes.amer] : [c.notes.general] };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.emiratesid
};
})();
