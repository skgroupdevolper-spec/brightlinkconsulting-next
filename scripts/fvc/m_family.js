// port of lib/family-fees.ts (Dubai family visa)
M.familyFees = (function(){
const n = fee;
const pair = k => ({ gov: n(k), amer: n(k + 'Amer') || n(k) });
const F = {
 medNormal: pair('medicalStandard'), medVip: pair('medicalVip'),
 familyFile: pair('familyFile'), familyFileGolden: pair('familyFileGolden'),
 emp: { entryInside: pair('employeeEntryInside'), entryOutside: pair('employeeEntryOutside'), changeStatus: pair('employeeChangeStatus'), stamp: pair('employeeStamping'), eid: pair('employeeEmiratesId') },
 inv: { entryInside: n('investorEntryInside'), entryOutside: n('investorEntryOutside'), changeStatus: n('investorChangeStatus'), stamp: n('investorStamping'), eid: n('investorEmiratesId') },
 golden: { immigration: n('goldenImmigration'), eid: n('goldenEmiratesId') },
 retirement: { immigration: n('retirementImmigration'), eid: n('retirementEmiratesId') },
 newborn: { bcArabic: n('newbornBirthCertArabic'), bcEnglish: n('newbornBirthCertEnglish'), bcDelivery: n('newbornBirthCertDelivery'), mofa: n('newbornMofa'), mofaDelivery: n('newbornMofaDelivery'), goldenStamp: n('newbornGoldenStamping') }
};
const fromPrices = {
 spouse: F.familyFile.gov + F.emp.entryOutside.gov + F.medNormal.gov + F.emp.eid.gov + F.emp.stamp.gov,
 child: F.emp.entryOutside.gov + F.emp.eid.gov + F.emp.stamp.gov,
 parents: F.familyFile.gov + 2 * (F.emp.entryOutside.gov + F.medNormal.gov + F.emp.eid.gov + F.emp.stamp.gov),
 newborn: F.newborn.bcArabic + F.newborn.bcEnglish + F.newborn.bcDelivery + F.newborn.mofa + F.newborn.mofaDelivery + F.emp.eid.gov + F.emp.stamp.gov
};
const sponsorLabel = ct.sponsorLabels;
function questionOrder(a){
 if (a.relative === 'newborn') return ['relative','sponsor','nbEnglish'];
 const q = ['relative','sponsor','app'];
 const twoYear = a.sponsor === 'employee' || a.sponsor === 'investor';
 if (a.app !== 'renew' && twoYear) q.push('loc');
 if (a.app !== 'renew') q.push('hasFile');
 q.push('people');
 if (a.adults > 0) q.push('medical');
 return q;
}
function isAnswered(a, key){ if (key === 'people') return a.adults + a.children > 0; return a[key] !== undefined; }
function estimate(a){
 if (questionOrder(a).some(k => !isAnswered(a, k))) return null;
 const DC = T('family-visa.json').dubaiCalculator;
 if (a.relative === 'newborn') {
  const nb = F.newborn, golden = a.sponsor === 'golden';
  const stamp = golden ? nb.goldenStamp : F.emp.stamp.gov;
  const eid = golden ? F.golden.eid : F.emp.eid.gov;
  const bc = [{ name: ct.lines.birthCertArabic, amount: nb.bcArabic }];
  if (a.nbEnglish === 'yes') bc.push({ name: ct.lines.birthCertEnglish, amount: nb.bcEnglish });
  bc.push({ name: ct.lines.birthCertDelivery, amount: nb.bcDelivery });
  const groups = [
   { title: ct.groups.birthCertificate, lines: bc, count: 1 },
   { title: ct.groups.mofa, lines: [{ name: ct.lines.mofa, amount: nb.mofa }, { name: ct.lines.mofaDelivery, amount: nb.mofaDelivery }], count: 1 },
   { title: ct.groups.residency, lines: [{ name: golden ? ct.lines.emiratesId10 : ct.lines.emiratesId2, amount: eid }, { name: golden ? ct.lines.visaStampingGolden : ct.lines.visaStamping, amount: stamp }], count: 1 }
  ];
  return { title: ct.titles.newborn, summary: [fillText(ct.summary.sponsor, { label: sponsorLabel[a.sponsor] }), fillText(ct.summary.birthCertificate, { label: a.nbEnglish === 'yes' ? ct.summary.birthCertificateBoth : ct.summary.birthCertificateArabic })], groups, total: sumGroups(groups), amerTotal: null, notes: [DC.notes.newborn] };
 }
 const renew = a.app === 'renew';
 const med = a.medical === 'vip' ? { name: ct.lines.medicalVip, amount: F.medVip.gov, amer: F.medVip.amer } : { name: ct.lines.medicalStandard, amount: F.medNormal.gov, amer: F.medNormal.amer };
 const perPerson = adult => {
  const l = [];
  switch (a.sponsor) {
  case 'employee': { const e = F.emp;
   if (!renew) { if (a.loc === 'inside') { l.push({ name: ct.lines.entryInside, amount: e.entryInside.gov, amer: e.entryInside.amer }); l.push({ name: ct.lines.changeOfStatus, amount: e.changeStatus.gov, amer: e.changeStatus.amer }); } else l.push({ name: ct.lines.entryOutside, amount: e.entryOutside.gov, amer: e.entryOutside.amer }); }
   if (adult) l.push(med);
   l.push({ name: ct.lines.emiratesId2, amount: e.eid.gov, amer: e.eid.amer });
   l.push({ name: ct.lines.visaStamping, amount: e.stamp.gov, amer: e.stamp.amer });
   return l; }
  case 'investor': { const v = F.inv;
   if (!renew) { if (a.loc === 'inside') { l.push({ name: ct.lines.entryInside, amount: v.entryInside }); l.push({ name: ct.lines.changeOfStatus, amount: v.changeStatus }); } else l.push({ name: ct.lines.entryOutside, amount: v.entryOutside }); }
   if (adult) l.push(med);
   l.push({ name: ct.lines.emiratesId2, amount: v.eid });
   l.push({ name: ct.lines.visaStampingFamily, amount: v.stamp });
   return l; }
  case 'golden':
   l.push({ name: ct.lines.immigrationVisa, amount: F.golden.immigration }); if (adult) l.push(med); l.push({ name: ct.lines.emiratesId10, amount: F.golden.eid }); return l;
  default:
   l.push({ name: ct.lines.immigrationFees, amount: F.retirement.immigration }); if (adult) l.push(med); l.push({ name: ct.lines.emiratesId5, amount: F.retirement.eid }); return l;
  }
 };
 const groups = [];
 if (!renew && a.hasFile === 'no') { const golden = a.sponsor === 'golden'; const ff = golden ? F.familyFileGolden : F.familyFile;
  groups.push({ title: ct.groups.familyFile, lines: [{ name: golden ? ct.lines.familyFileGolden : ct.lines.familyFile, amount: ff.gov, amer: ff.amer }], count: 1 }); }
 if (a.adults > 0) groups.push({ title: ct.groups.adult, lines: perPerson(true), count: a.adults });
 if (a.children > 0) groups.push({ title: ct.groups.childUnder18, lines: perPerson(false), count: a.children });
 const who = whoText(a.adults, a.children);
 const summary = [fillText(ct.summary.sponsor, { label: sponsorLabel[a.sponsor] }), renew ? ct.summary.renewal : ct.summary.newVisa, who];
 if (a.adults > 0) summary.push(fillText(ct.summary.medical, { label: a.medical === 'vip' ? ct.summary.medicalVip : ct.summary.medicalStandard }));
 if (!renew && a.loc) summary.push(a.loc === 'inside' ? ct.summary.inside : ct.summary.outside);
 const tips = DC.notes, notes = [];
 if (renew) notes.push(tips.renewal); else { if (a.loc === 'inside') notes.push(tips.inside); if (a.hasFile === 'no') notes.push(tips.familyFile); }
 if (a.adults > 0 && a.children > 0) notes.push(tips.medical);
 notes.push(tips.general);
 if (a.sponsor === 'investor') notes.push(DC.notes.investor.replace('{deposit}', n('investorDeposit').toLocaleString('en-US')));
 if (a.relative === 'parents') notes.push(DC.notes.parents);
 const amerOk = a.sponsor === 'employee';
 const amerTotal = amerOk ? groups.reduce((t, g) => t + g.lines.reduce((s, l) => s + (l.amer != null ? l.amer : l.amount), 0) * g.count, 0) : null;
 return { title: a.sponsor === 'employee' ? ct.titles.familyEmployee : ct.titles.family, summary, groups, total: sumGroups(groups), amerTotal, notes };
}
return { F, fromPrices, sponsorLabel, questionOrder, isAnswered, estimate };
})();
