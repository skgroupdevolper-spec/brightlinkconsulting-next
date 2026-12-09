// port of lib/calc/golden.ts (Dubai Golden Visa)
M.golden = (function(){
const c = T('golden-visa.json').dubaiCalculator;
const icons = { property: 'building2', company: 'bizcase', salary: 'badge', deposit: 'piggy', family: 'heart' };
const F = { dld: () => fee('goldenDldAdmin'), immigration: () => fee('goldenImmigration'), eid: () => fee('goldenEmiratesId'), file: () => fee('familyFileGolden'), med: vip => fee(vip ? 'medicalVip' : 'medicalStandard') };
function goldenFrom(route){ const base = F.immigration() + F.eid() + F.med(false); return route === 'property' ? base + F.dld() : base; }
const routeLabel = id => { const o = c.questions.route.options.find(o => o.id === id); return o ? o.label : ct.titles.goldenFallback; };
const model = {
 text: c, firstKey: 'route', firstIcon: id => icons[id] || 'badge', fromPrice: goldenFrom,
 fromSuffix: id => id === 'family' ? ct.fromSuffix.perAdult : '',
 start(i){ i = i || {}; const a = { adults: Number(i.adults || 0), children: Number(i.children || 0), route: i.route };
  if (i.route && i.route !== 'family' && i.adults !== undefined) a.family = a.adults + a.children > 0 ? 'yes' : 'no';
  if (i.medical) a.medical = i.medical; return a; },
 order(a){ const q = ['route']; if (a.route === 'family') q.push('hasFile', 'people'); else { q.push('family'); if (a.family === 'yes') q.push('people'); }
  if (a.route !== 'family' || a.adults > 0) q.push('medical'); return q; },
 isAnswered: (a, key) => key === 'people' ? a.adults + a.children > 0 : a[key] !== undefined,
 question(key, a){
  if (key === 'people') return a.route === 'family' ? { title: c.familyPeopleTitle, help: c.familyPeopleHelp, opts: [] } : { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] };
  const opts = q.options.map(o => Object.assign({}, o));
  return { title: q.title, help: q.help, opts: key === 'medical' ? withMedicalFees(opts, fee('medicalStandard'), fee('medicalVip')) : opts };
 },
 people: ct.people.golden,
 choose(prev, key, id){ const next = Object.assign({}, prev, { [key]: id });
  if (key === 'route' && prev.route !== id) Object.assign(next, { family: undefined, hasFile: undefined, medical: undefined, adults: 0, children: 0 });
  if (key === 'family' && id === 'no') Object.assign(next, { adults: 0, children: 0 });
  return next; },
 estimate(a){
  if (model.order(a).some(k => !model.isAnswered(a, k))) return null;
  const vip = a.medical === 'vip';
  const med = { name: vip ? ct.lines.medicalVip : ct.lines.medicalStandard, amount: F.med(vip) };
  const main = a.route !== 'family';
  const withFamily = main ? a.family === 'yes' : true;
  const adults = withFamily ? a.adults : 0, children = withFamily ? a.children : 0;
  const groups = [];
  if (main) { const lines = []; if (a.route === 'property') lines.push({ name: ct.lines.dldHold, amount: F.dld() });
   lines.push({ name: ct.lines.immigrationVisa10, amount: F.immigration() }, med, { name: ct.lines.emiratesId10, amount: F.eid() });
   groups.push({ title: ct.groups.mainApplicant, lines, count: 1 }); }
  if ((main && withFamily) || (!main && a.hasFile === 'no')) groups.push({ title: ct.groups.familyFile, lines: [{ name: ct.lines.familyFileGolden, amount: F.file() }], count: 1 });
  const dependant = adult => [{ name: ct.lines.immigrationVisa10, amount: F.immigration() }].concat(adult ? [med] : [], [{ name: ct.lines.emiratesId10, amount: F.eid() }]);
  if (adults > 0) groups.push({ title: ct.groups.adultFamily, lines: dependant(true), count: adults });
  if (children > 0) groups.push({ title: ct.groups.child, lines: dependant(false), count: children });
  const who = whoText(adults, children);
  const summary = [fillText(ct.summary.route, { label: routeLabel(a.route) })];
  if (main) summary.push(withFamily ? fillText(ct.summary.withFamily, { who }) : ct.summary.alone); else summary.push(fillText(ct.summary.joining, { who }));
  summary.push(fillText(ct.summary.medical, { label: vip ? ct.summary.medicalVip : ct.summary.medicalStandard }));
  const notes = [];
  if (a.route === 'property') notes.push(c.notes.property);
  if (groups.some(g => g.title === ct.groups.familyFile)) notes.push(c.notes.familyFile);
  if (children > 0) notes.push(c.notes.children);
  notes.push(c.notes.general);
  return { title: fillText(ct.titles.golden, { route: routeLabel(a.route).toLowerCase() }), summary, groups, total: sumGroups(groups), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.golden
};
model.goldenFrom = goldenFrom;
return model;
})();
