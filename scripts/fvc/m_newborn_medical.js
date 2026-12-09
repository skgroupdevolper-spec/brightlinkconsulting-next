// port of lib/calc/newborn.ts
M.newborn = (function(){
const c = T('newborn-visa.json').dubaiCalculator;
const icons = { employee: 'briefcase', investor: 'trend', golden: 'crown' };
const ORDER = ['sponsor', 'nbEnglish'];
const feeEstimate = (sponsor, english) => M.familyFees.estimate({ relative: 'newborn', sponsor, nbEnglish: english ? 'yes' : 'no', adults: 0, children: 0 });
const newbornTotal = (sponsor, english) => { const e = feeEstimate(sponsor, !!english); return e ? e.total : 0; };
M.newbornTotal = newbornTotal;
const isSponsor = v => v === 'employee' || v === 'investor' || v === 'golden';
const sponsorLabel = id => { const o = c.questions.sponsor.options.find(o => o.id === id); return o ? o.label : id; };
const model = {
 text: c, firstKey: 'sponsor', firstIcon: id => icons[id] || 'briefcase',
 fromPrice: id => isSponsor(id) ? newbornTotal(id) : 0,
 start: i => ({ adults: 0, children: 0, sponsor: i && isSponsor(i.sponsor) ? i.sponsor : undefined }),
 order: () => ORDER, isAnswered: (a, key) => a[key] !== undefined,
 question(key){ const q = c.questions[key]; if (!q) return { title: c.peopleTitle, help: c.peopleHelp, opts: [] }; return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o)) }; },
 people: { adults: '', children: '' },
 choose: (prev, key, id) => Object.assign({}, prev, { [key]: id }),
 estimate(a){
  if (!isSponsor(a.sponsor) || a.nbEnglish === undefined) return null;
  const english = a.nbEnglish === 'yes'; const est = feeEstimate(a.sponsor, english); if (!est) return null;
  const notes = [c.notes.passport, c.notes.deadline]; if (a.sponsor === 'golden') notes.push(c.notes.golden); notes.push(c.notes.general);
  return Object.assign({}, est, { title: c.resultTitle, summary: [fillText(ct.summary.sponsor, { label: sponsorLabel(a.sponsor) }), english ? c.summaryEnglish : c.summaryArabic], notes });
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.newborn
};
return model;
})();
M.dubai = { family: M.family, golden: M.golden, newborn: M.newborn };

// port of lib/calc/medical.ts
M.medical = (function(){
const c = T('medical-fitness-test.json').calculator;
const medicalFee = (vip, amer) => fee('medical' + (vip ? 'Vip' : 'Standard') + (amer ? 'Amer' : ''));
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] != null ? v[k] : '');
const ORDER = ['speed', 'channel', 'people'];
const model = {
 text: c, firstKey: 'speed', firstIcon: id => id === 'vip' ? 'zap' : 'steth',
 fromPrice: id => medicalFee(id === 'vip'), fromSuffix: () => ct.fromSuffix.perAdult,
 start: i => { i = i || {}; return { adults: Number(i.adults || 0), children: Number(i.children || 0), speed: i.speed === 'vip' || i.speed === 'standard' ? i.speed : undefined, channel: i.channel === 'amer' || i.channel === 'online' ? i.channel : undefined }; },
 order: () => ORDER,
 isAnswered: (a, key) => key === 'people' ? a.adults + a.children > 0 : a[key] !== undefined,
 question(key){ if (key === 'people') return { title: c.peopleTitle, help: c.peopleHelp, opts: [] }; const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] }; return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o)) }; },
 people: { adults: c.peopleAdults, children: c.peopleChildren },
 choose: (prev, key, id) => Object.assign({}, prev, { [key]: id }),
 estimate(a){
  if (ORDER.some(k => !model.isAnswered(a, k))) return null;
  const vip = a.speed === 'vip', amer = a.channel === 'amer';
  const line = { name: vip ? c.lineVip : c.lineStandard, amount: medicalFee(vip, amer), amer: medicalFee(vip, true) };
  const groups = [];
  if (a.adults > 0) groups.push({ title: c.adultGroup, lines: [line], count: a.adults });
  if (a.children > 0) groups.push({ title: c.childGroup, lines: [{ name: c.childLine, amount: 0 }], count: a.children });
  const total = medicalFee(vip, amer) * a.adults;
  const people = whoText(a.adults, a.children);
  const notes = [c.notes.dubai, c.notes.validity]; if (a.children > 0) notes.unshift(c.notes.children); notes.push(c.notes.general);
  return { title: c.resultTitle, summary: [fill(c.summarySpeed, { speed: label('speed', a.speed) }), fill(c.summaryChannel, { channel: label('channel', a.channel) }), fill(c.summaryPeople, { people })], groups, total, amerTotal: amer || a.adults === 0 ? null : medicalFee(vip, true) * a.adults, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.medical
};
return model;
})();
