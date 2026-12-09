// port of lib/calc/tasheel.ts
M.tasheel = (function(){
const c = T('tasheel-services.json').calculator, L = c.lines;
const icons = { hire: 'userplus', renew: 'redo', permit: 'badge', parttime: 'clock3', cancel: 'userminus' };
const offerKey = { unskilled: 'employmentOfferUnskilled', ug: 'employmentOfferGraduate', pg: 'employmentOfferPostgrad', phd: 'employmentOfferPhd' };
const labourKey = { cat1: 'employmentLabourCat1', cat2: 'employmentLabourCat2', cat3: 'employmentLabourCat3' };
const renewalKey = (cat, skill) => 'employmentRenewal' + (cat === 'cat3' ? 'Cat3' : 'Cat2') + (skill === 'unskilled' ? 'Unskilled' : 'Skilled');
const optionFee = { education: id => fee(offerKey[id] || ''), category: id => fee(labourKey[id] || '') };
const round = n => Math.round(n * 100) / 100;
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] != null ? v[k] : '');
const isTx = v => ['hire', 'renew', 'permit', 'parttime', 'cancel'].indexOf(v) >= 0;
function lines(a){ switch (a.transaction) {
 case 'hire': return [{ name: L.offer, amount: fee(offerKey[String(a.education)] || 'employmentOfferUnskilled') }, { name: L.labourInsurance, amount: fee('employmentLabourInsurance') }, { name: L.labourFee, amount: fee(labourKey[String(a.category)] || 'employmentLabourCat1') }];
 case 'renew': return [{ name: L.renewalTyping, amount: fee('employmentRenewalTyping') }, { name: L.renewalPayment, amount: fee(renewalKey(a.renewCat, a.skill)) }, { name: L.labourInsurance, amount: fee('employmentLabourInsurance') }];
 case 'permit': case 'parttime': { const part = a.transaction === 'parttime';
  return [part ? { name: L.partTimePermit, amount: fee('employmentPartTimePermit') } : { name: L.workPermit, amount: fee('employmentWorkPermit') }, { name: L.submission, amount: fee('employmentSubmission') }, { name: L.labourInsurance, amount: fee('employmentLabourInsurance') }, { name: L.labourFee, amount: fee(part ? 'employmentLabourPartTime' : 'employmentLabourWorkPermit') }]; }
 case 'cancel': return [{ name: L.labourCancel, amount: fee('employmentLabourCancel') }, { name: L.cancelSubmission, amount: fee('employmentCancelSubmission') }];
 default: return []; } }
const groupsFor = a => [{ title: c.group, lines: lines(a), count: 1 }];
const from = transaction => round(sumGroups(groupsFor({ adults: 0, children: 0, transaction, education: 'unskilled', category: 'cat1', renewCat: 'cat2', skill: 'skilled' })));
const order = a => a.transaction === 'hire' ? ['transaction', 'education', 'category'] : a.transaction === 'renew' ? ['transaction', 'renewCat', 'skill'] : ['transaction'];
const isAnswered = (a, key) => a[key] !== undefined;
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
return {
 text: c, firstKey: 'transaction', firstIcon: id => icons[id] || 'bizcase', fromPrice: from, fromSuffix: () => ct.fromSuffix.perEmployee,
 start(i){ const a = { adults: 0, children: 0 }; if (i && isTx(i.transaction)) { a.transaction = i.transaction; order(a).slice(1).forEach(k => { if (i[k] !== undefined) a[k] = i[k]; }); } return a; },
 order, isAnswered,
 question(key){ const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] }; const pr = optionFee[key];
  return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o, { note: pr ? aed(pr(o.id)) + ' · ' + o.note : o.note })) }; },
 people: { adults: '', children: '' },
 choose(prev, key, id){ if (key === 'transaction' && prev.transaction !== id) return { adults: 0, children: 0, transaction: id }; return Object.assign({}, prev, { [key]: id }); },
 estimate(a){
  if (!isTx(a.transaction) || order(a).some(k => !isAnswered(a, k))) return null;
  const s = c.summary, summary = [];
  if (a.transaction === 'hire') summary.push(s.education + ': ' + label('education', a.education), s.category + ': ' + label('category', a.category));
  if (a.transaction === 'renew') summary.push(s.category + ': ' + label('renewCat', a.renewCat), s.skill + ': ' + label('skill', a.skill));
  const groups = groupsFor(a);
  return { title: c.resultTitles[a.transaction], summary, groups, total: round(sumGroups(groups)), amerTotal: null, notes: [fill(c.notes[a.transaction], { fine: fee('tasheelLateRenewalFine').toLocaleString('en-US') }), c.notes.general] };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.tasheel
};
})();

// port of lib/calc/driving.ts
M.driving = (function(){
const c = T('driving-licence.json').calculator;
const drivingLines = () => [{ name: c.lines.file, amount: fee('drivingFileOpening') }, { name: c.lines.handbook, amount: fee('drivingHandbook') }, { name: c.lines.licence, amount: fee('drivingLicenceIssue') }, { name: c.lines.innovation, amount: fee('drivingInnovationFee') }];
const drivingTotal = () => drivingLines().reduce((s, l) => s + l.amount, 0);
const KEYS = ['route', 'language', 'vehicle', 'age'];
const order = a => a.route === 'new' ? ['route', 'vehicle', 'age'] : ['route', 'language', 'age'];
const valid = (key, v) => c.questions[key].options.some(o => o.id === v);
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
const isAnswered = (a, key) => a[key] !== undefined;
return {
 text: c, firstKey: 'route', firstIcon: id => id === 'new' ? 'grad' : 'swap', fromPrice: () => drivingTotal(),
 start(i){ const a = { adults: 1, children: 0 }; KEYS.forEach(k => { if (i && valid(k, i[k])) a[k] = i[k]; }); return a; },
 order, isAnswered,
 question(key){ if (KEYS.indexOf(key) < 0) return { title: '', help: '', opts: [] }; const q = c.questions[key]; return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o)) }; },
 people: { adults: '', children: '' },
 choose(prev, key, id){ const next = Object.assign({}, prev, { [key]: id }); if (key === 'route' && prev.route !== id) { delete next.language; delete next.vehicle; } return next; },
 estimate(a){
  const keys = order(a); if (keys.some(k => !isAnswered(a, k))) return null;
  const isNew = a.route === 'new', groups = [{ title: c.groupTitle, lines: drivingLines(), count: 1 }];
  const notes = [c.notes.general];
  if (!isNew && a.language === 'other') notes.push(c.notes.translation);
  if (isNew) notes.push(c.notes.school);
  if (isNew && a.age === 'under21' && (a.vehicle === 'bus' || a.vehicle === 'heavy')) notes.push(c.notes.age);
  if (!isNew) notes.push(a.age === 'under21' ? c.notes.under21 : c.notes.over21);
  return { title: isNew ? c.resultTitle.new : c.resultTitle.convert, summary: keys.map(k => c.summary[k].replace('{label}', label(k, a[k]))), groups, total: sumGroups(groups), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.driving
};
})();
