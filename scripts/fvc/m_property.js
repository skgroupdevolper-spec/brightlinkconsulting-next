// port of lib/calc/property.ts
M.property = (function(){
const c = T('property-visa.json').calculator;
const icons = { golden: 'landmark', retirement: 'clock', investor: 'trend', dependent: 'hand' };
const med = vip => ({ name: vip ? ct.lines.medicalVip : ct.lines.medicalStandard, amount: fee(vip ? 'medicalVip' : 'medicalStandard') });
function mainLines(visa, o){ o = o || {}; const m = med(!!o.vip);
 if (visa === 'golden') return [{ name: ct.lines.dldHold, amount: fee('goldenDldAdmin') }, { name: ct.lines.immigrationVisa10, amount: fee('goldenImmigration') }, m, { name: ct.lines.emiratesId10, amount: fee('goldenEmiratesId') }];
 if (visa === 'retirement') return [{ name: ct.lines.dldHold, amount: fee('retirementDldAdmin') }, { name: ct.lines.immigrationFees5, amount: fee('retirementImmigration') }, m, { name: ct.lines.emiratesId5, amount: fee('retirementEmiratesId') }];
 const l = [{ name: ct.lines.pcc, amount: fee('investorPcc') }, { name: ct.lines.dldBlock, amount: fee('investorDldBlock') }, { name: ct.lines.dldLicence, amount: fee('investorDldLicence') }, { name: ct.lines.establishmentCard, amount: fee('investorEstablishmentCard') }, { name: ct.lines.entryPermit, amount: fee('investorMainEntryPermit') }];
 if (o.inside !== false) l.push({ name: ct.lines.changeOfStatus, amount: fee('investorChangeStatus') });
 l.push(m, { name: ct.lines.visaStamping, amount: fee('investorMainStamping') }, { name: ct.lines.emiratesId2, amount: fee('investorEmiratesId') });
 return l; }
function dependentLines(holder, adult, o){ o = o || {}; const m = adult ? [med(!!o.vip)] : [];
 if (holder === 'golden') return [{ name: ct.lines.immigrationVisa10, amount: fee('goldenImmigration') }].concat(m, [{ name: ct.lines.emiratesId10, amount: fee('goldenEmiratesId') }]);
 if (holder === 'retirement') return [{ name: ct.lines.immigrationFees5, amount: fee('retirementImmigration') }].concat(m, [{ name: ct.lines.emiratesId5, amount: fee('retirementEmiratesId') }]);
 const inside = o.inside !== false;
 return [inside ? { name: ct.lines.entryInside, amount: fee('investorEntryInside') } : { name: ct.lines.entryOutside, amount: fee('investorEntryOutside') }].concat(inside ? [{ name: ct.lines.changeOfStatus, amount: fee('investorChangeStatus') }] : [], m, [{ name: ct.lines.visaStamping, amount: fee('investorStamping') }, { name: ct.lines.emiratesId2, amount: fee('investorEmiratesId') }]); }
const total = l => l.reduce((s, x) => s + x.amount, 0);
const familyFile = h => h === 'golden' ? { name: ct.lines.familyFileGolden, amount: fee('familyFileGolden') } : { name: ct.lines.familyFile, amount: fee('familyFile') };
function propertyFrom(id){ if (id === 'dependent') return Math.min.apply(null, ['golden','retirement','investor'].map(h => total(dependentLines(h, true, { inside: false })))); return total(mainLines(id, { inside: false })); }
const visaLabel = id => { const o = c.questions.visa.options.find(o => o.id === id); return o ? o.label : ct.titles.propertyFallback; };
const isVisa = v => v === 'golden' || v === 'retirement' || v === 'investor';
function order(a){ const q = ['visa'];
 if (a.visa === 'dependent') { q.push('holder', 'hasFile', 'people'); if (a.holder === 'investor') q.push('loc'); }
 else { if (a.visa === 'investor') q.push('loc'); q.push('family'); if (a.family === 'yes') q.push('people'); }
 if (a.visa !== 'dependent' || a.adults > 0) q.push('medical'); return q; }
const isAnswered = (a, key) => key === 'people' ? a.adults + a.children > 0 : a[key] !== undefined;
const model = {
 text: c, firstKey: 'visa', firstIcon: id => icons[id] || 'landmark', fromPrice: propertyFrom,
 fromSuffix: id => id === 'dependent' ? ct.fromSuffix.perAdult : '',
 start: i => ({ adults: 0, children: 0, visa: i && i.visa }), order, isAnswered,
 question(key, a){
  if (key === 'people') return a.visa === 'dependent' ? { title: c.dependentPeopleTitle, help: c.dependentPeopleHelp, opts: [] } : { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] };
  const opts = q.options.map(o => Object.assign({}, o));
  return { title: q.title, help: q.help, opts: key === 'medical' ? withMedicalFees(opts, fee('medicalStandard'), fee('medicalVip')) : opts };
 },
 people: ct.people.dependants,
 choose(prev, key, id){ const next = Object.assign({}, prev, { [key]: id });
  if (key === 'visa' && prev.visa !== id) Object.assign(next, { holder: undefined, hasFile: undefined, loc: undefined, family: undefined, medical: undefined, adults: 0, children: 0 });
  if (key === 'holder' && id !== 'investor') next.loc = undefined;
  if (key === 'family' && id === 'no') Object.assign(next, { adults: 0, children: 0 });
  return next; },
 estimate(a){
  if (order(a).some(k => !isAnswered(a, k))) return null;
  const vip = a.medical === 'vip', inside = a.loc !== 'outside', main = a.visa !== 'dependent';
  const holder = main ? a.visa : a.holder; if (!isVisa(holder)) return null;
  const withFamily = main ? a.family === 'yes' : true;
  const adults = withFamily ? a.adults : 0, children = withFamily ? a.children : 0;
  const groups = [];
  if (main) groups.push({ title: ct.groups.propertyOwner, lines: mainLines(holder, { vip, inside }), count: 1 });
  if ((main && withFamily) || (!main && a.hasFile === 'no')) groups.push({ title: ct.groups.familyFile, lines: [familyFile(holder)], count: 1 });
  if (adults > 0) groups.push({ title: ct.groups.adultFamily, lines: dependentLines(holder, true, { vip, inside }), count: adults });
  if (children > 0) groups.push({ title: ct.groups.child, lines: dependentLines(holder, false, { inside }), count: children });
  const who = whoText(adults, children);
  const summary = [fillText(ct.summary.visa, { label: visaLabel(holder) })];
  summary.push(main ? (withFamily ? fillText(ct.summary.withFamily, { who }) : ct.summary.alone) : fillText(ct.summary.joining, { who }));
  if (holder === 'investor') summary.push(inside ? ct.summary.inside : ct.summary.outside);
  summary.push(fillText(ct.summary.medical, { label: vip ? ct.summary.medicalVip : ct.summary.medicalStandard }));
  const notes = [c.notes[holder]];
  if (holder === 'investor' && inside) notes.push(c.notes.inside);
  if (groups.some(g => g.title === ct.groups.familyFile)) notes.push(c.notes.familyFile);
  notes.push(c.notes.general);
  return { title: main ? visaLabel(holder) : fillText(ct.titles.propertyFamily, { visa: visaLabel(holder) }), summary, groups, total: sumGroups(groups), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.property
};
return model;
})();
