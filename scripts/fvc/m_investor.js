// port of lib/calc/investor.ts
M.investor = (function(){
const c = T('investor-visa.json').calculator, L = c.lines;
const icons = { partner: 'bizcase', family: 'hand' };
const med = vip => vip ? { name: L.medicalVip, amount: fee('medicalVip') } : { name: L.medicalStandard, amount: fee('medicalStandard') };
function partnerLines(o){ o = o || {}; const l = [];
 if (o.newCompany) l.push({ name: L.establishmentCard, amount: fee('investorEstablishmentCard') });
 l.push({ name: L.entryPermit, amount: fee('investorMainEntryPermit') });
 if (o.inside) l.push({ name: L.changeStatus, amount: fee('investorChangeStatus') });
 l.push(med(!!o.vip), { name: L.stamping, amount: fee('investorMainStamping') }, { name: L.emiratesId, amount: fee('investorEmiratesId') });
 return l; }
function memberLines(adult, o){ o = o || {};
 return [o.inside ? { name: L.entryInside, amount: fee('investorEntryInside') } : { name: L.entryOutside, amount: fee('investorEntryOutside') }].concat(o.inside ? [{ name: L.changeStatus, amount: fee('investorChangeStatus') }] : [], adult ? [med(!!o.vip)] : [], [{ name: L.familyStamping, amount: fee('investorStamping') }, { name: L.emiratesId, amount: fee('investorEmiratesId') }]); }
const lineTotal = l => l.reduce((s, x) => s + x.amount, 0);
const investorFrom = id => id === 'family' ? lineTotal(memberLines(true)) : lineTotal(partnerLines());
const visaLabel = id => { const o = c.questions.visa.options.find(o => o.id === id); return o ? o.label : ct.titles.investorFallback; };
function order(a){ const q = ['visa'];
 if (a.visa === 'family') q.push('hasFile', 'people', 'loc'); else { q.push('card', 'loc', 'family'); if (a.family === 'yes') q.push('people'); }
 if (a.visa !== 'family' || a.adults > 0) q.push('medical'); return q; }
const isAnswered = (a, key) => key === 'people' ? a.adults + a.children > 0 : a[key] !== undefined;
return {
 text: c, firstKey: 'visa', firstIcon: id => icons[id] || 'bizcase', fromPrice: investorFrom,
 fromSuffix: id => id === 'family' ? ct.fromSuffix.perAdult : '',
 start: i => ({ adults: 0, children: 0, visa: i && i.visa }), order, isAnswered,
 question(key, a){
  if (key === 'people') return a.visa === 'family' ? { title: c.dependentPeopleTitle, help: c.dependentPeopleHelp, opts: [] } : { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] };
  const opts = q.options.map(o => Object.assign({}, o));
  return { title: q.title, help: q.help, opts: key === 'medical' ? withMedicalFees(opts, fee('medicalStandard'), fee('medicalVip')) : opts };
 },
 people: ct.people.dependants,
 choose(prev, key, id){ const next = Object.assign({}, prev, { [key]: id });
  if (key === 'visa' && prev.visa !== id) Object.assign(next, { card: undefined, hasFile: undefined, loc: undefined, family: undefined, medical: undefined, adults: 0, children: 0 });
  if (key === 'family' && id === 'no') Object.assign(next, { adults: 0, children: 0 });
  return next; },
 estimate(a){
  if (order(a).some(k => !isAnswered(a, k))) return null;
  const vip = a.medical === 'vip', inside = a.loc === 'inside', main = a.visa !== 'family', newCompany = main && a.card === 'no';
  const withFamily = main ? a.family === 'yes' : true, adults = withFamily ? a.adults : 0, children = withFamily ? a.children : 0;
  const groups = [];
  if (main) groups.push({ title: c.groups.partner, lines: partnerLines({ vip, inside, newCompany }), count: 1 });
  const hasFamilyFile = (main && withFamily) || (!main && a.hasFile === 'no');
  if (hasFamilyFile) groups.push({ title: c.groups.familyFile, lines: [{ name: L.familyFile, amount: fee('familyFile') }], count: 1 });
  if (adults > 0) groups.push({ title: c.groups.adult, lines: memberLines(true, { vip, inside }), count: adults });
  if (children > 0) groups.push({ title: c.groups.child, lines: memberLines(false, { inside }), count: children });
  const who = whoText(adults, children);
  const summary = [fillText(ct.summary.visa, { label: visaLabel(a.visa) })];
  if (main) { summary.push(newCompany ? ct.summary.newCompany : ct.summary.companyCard); summary.push(withFamily ? fillText(ct.summary.withFamily, { who }) : ct.summary.alone); }
  else summary.push(fillText(ct.summary.joining, { who }));
  summary.push(inside ? ct.summary.inside : ct.summary.outside);
  if (main || adults > 0) summary.push(fillText(ct.summary.medical, { label: vip ? ct.summary.medicalVip : ct.summary.medicalStandard }));
  const notes = [];
  if (main) notes.push(c.notes.partner); if (newCompany) notes.push(c.notes.card); if (inside) notes.push(c.notes.inside);
  if (hasFamilyFile) notes.push(c.notes.familyFile);
  if (adults + children > 0) notes.push(c.notes.deposit.replace('{deposit}', aed(fee('investorDeposit'))));
  notes.push(c.notes.general);
  return { title: main ? c.resultTitles.partner : c.resultTitles.family, summary, groups, total: sumGroups(groups), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.investor
};
})();
