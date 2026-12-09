// port of lib/calc/maid.ts
M.maid = (function(){
const c = T('maid-visa.json').calculator;
const icons = { tadbeer: 'building2', direct: 'hand' };
const fillFees = text => text.replace(/\{(\w+)\}/g, (_, k) => aed(fee(k)));
function maidGroups(route, vip){
 if (route === 'tadbeer') return [{ title: c.groups.tadbeer, lines: [{ name: c.lines.tadbeerPackage, amount: fee('maidTadbeerPackage') }], count: 1 }];
 const lines = [{ name: c.lines.directSponsorship, amount: fee('maidDirectSponsorship') }, vip ? { name: c.lines.medicalVip, amount: fee('medicalVip') } : { name: c.lines.medicalStandard, amount: fee('medicalStandard') }, { name: c.lines.insurance, amount: fee('maidInsuranceYear') * 2 }];
 return [{ title: c.groups.direct, lines, count: 1 }, { title: c.groups.deposit, lines: [{ name: c.lines.deposit, amount: fee('maidDeposit') }], count: 1 }];
}
const maidFrom = route => sumGroups(maidGroups(route === 'direct' ? 'direct' : 'tadbeer'));
const isRoute = v => v === 'tadbeer' || v === 'direct';
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
const order = a => { const q = ['route', 'loc']; if (a.route === 'direct') q.push('medical'); return q; };
const isAnswered = (a, key) => a[key] !== undefined;
return {
 text: c, firstKey: 'route', firstIcon: id => icons[id] || 'hand', fromPrice: maidFrom,
 fromSuffix: id => id === 'direct' ? c.directSuffix : '',
 start: i => ({ adults: 0, children: 0, route: i && isRoute(i.route) ? i.route : undefined, loc: i && i.loc }), order, isAnswered,
 question(key){ if (key === 'people') return { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] };
  const opts = q.options.map(o => Object.assign({}, o));
  return { title: q.title, help: q.help, opts: key === 'medical' ? withMedicalFees(opts, fee('medicalStandard'), fee('medicalVip')) : opts }; },
 people: { adults: '', children: '' },
 choose(prev, key, id){ const next = Object.assign({}, prev, { [key]: id }); if (key === 'route' && id !== 'direct') next.medical = undefined; return next; },
 estimate(a){
  if (order(a).some(k => !isAnswered(a, k)) || !isRoute(a.route)) return null;
  const vip = a.medical === 'vip', groups = maidGroups(a.route, vip), inside = a.loc === 'inside';
  const summary = [c.summary.route + ': ' + label('route', a.route), inside ? c.summary.inside : c.summary.outside];
  if (a.route === 'direct') summary.push(c.summary.medical + ': ' + label('medical', a.medical));
  const notes = [c.notes[a.route]];
  if (a.route === 'direct') notes.push(c.notes.insurance, c.notes.deposit);
  notes.push(inside ? c.notes.inside : c.notes.outside, c.notes.general);
  return { title: c.resultTitles[a.route], summary, groups, total: sumGroups(groups), amerTotal: null, notes: notes.map(fillFees) };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.maid
};
})();

// port of lib/calc/iloe.ts
M.iloe = (function(){
const c = T('iloe-insurance.json').calculator;
const KEYS = ['cat', 'period', 'years', 'fine'];
const iloeMonthly = cat => fee(cat === 'b' ? 'iloeCatBMonthly' : 'iloeCatAMonthly');
const vatRate = () => fee('iloeVatPercent');
const round2 = n => Math.round(n * 100) / 100;
const withVat = n => round2(n * (1 + vatRate() / 100));
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
function iloeGroups(a){
 const months = a.years * 12, monthly = iloeMonthly(a.cat), premium = monthly * months;
 const lines = [{ name: fillText(c.lines.premium, { cat: a.cat.toUpperCase(), months, monthly: aed(monthly) }), amount: premium }, { name: fillText(c.lines.vat, { rate: vatRate() }), amount: round2(premium * vatRate() / 100) }];
 const groups = [{ title: c.groups.premium, lines, count: 1 }];
 const fines = [];
 if (a.fine === 'late' || a.fine === 'both') fines.push({ name: c.lines.late, amount: fee('iloeFineNoSubscription') });
 if (a.fine === 'arrears' || a.fine === 'both') fines.push({ name: c.lines.arrears, amount: fee('iloeFineArrears') });
 if (fines.length) groups.push({ title: c.groups.fines, lines: fines, count: 1 });
 return groups;
}
const order = () => KEYS.slice();
const isAnswered = (a, key) => a[key] !== undefined;
return {
 text: c, firstKey: 'cat', firstIcon: id => id === 'b' ? 'shieldplus' : 'shield', fromPrice: id => iloeMonthly(id),
 fromSuffix: () => ct.fromSuffix.perMonthVat,
 start: i => ({ adults: 0, children: 0, cat: i && i.cat }), order, isAnswered,
 question(key){ const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] };
  const opts = q.options.map(o => Object.assign({}, o));
  if (key === 'fine') return { title: q.title, help: q.help, opts: opts.map(o => { const amt = o.id === 'late' ? fee('iloeFineNoSubscription') : o.id === 'arrears' ? fee('iloeFineArrears') : o.id === 'both' ? fee('iloeFineNoSubscription') + fee('iloeFineArrears') : 0; return amt ? Object.assign({}, o, { note: aed(amt) + ' · ' + (o.note || '') }) : o; }) };
  return { title: q.title, help: q.help, opts }; },
 people: { adults: '', children: '' },
 choose: (prev, key, id) => Object.assign({}, prev, { [key]: id }),
 estimate(a){
  if (order().some(k => !isAnswered(a, k))) return null;
  const cat = a.cat === 'b' ? 'b' : 'a', years = Number(a.years) || 1, per = Number(a.period) || 12;
  const groups = iloeGroups({ cat, years, fine: String(a.fine) });
  const notes = [c.notes[cat]]; if (a.fine !== 'none') notes.push(c.notes.fines); notes.push(c.notes.general);
  return { title: fillText(ct.titles.iloe, { label: label('cat', cat) }), summary: [fillText(c.summary.cat, { cat: cat.toUpperCase() }), fillText(c.summary.period, { period: label('period', a.period).toLowerCase() }), fillText(c.summary.years, { years: label('years', a.years) }), fillText(c.summary.instalment, { amount: aed(withVat(iloeMonthly(cat) * per)) })], groups, total: round2(sumGroups(groups)), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.iloe
};
})();
