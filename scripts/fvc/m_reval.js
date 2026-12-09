// port of lib/calc/revaluation.ts
M.revaluation = (function(){
const c = T('property-revaluation.json').calculator;
const icons = { residential: 'home', commercial: 'building2', land: 'map' };
const feeKey = { residential: 'revaluationResidential', commercial: 'revaluationCommercial', land: 'revaluationLand' };
const isType = v => v in feeKey;
const count = a => Math.max(1, Number(a.count) || 1);
const giftFee = v => Math.round(v * fee('revaluationGiftRate') / 100);
const order = a => { const b = ['type', 'purpose', 'count']; return a.purpose === 'gift' ? b.concat('value') : b; };
const isAnswered = (a, key) => a[key] !== undefined;
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
return {
 text: c, firstKey: 'type', firstIcon: id => icons[id] || 'pin', fromPrice: id => isType(id) ? fee(feeKey[id]) : 0,
 start(i){ const a = { adults: 1, children: 0 }; if (i && isType(i.type)) a.type = i.type; if (i && i.purpose && c.questions.purpose.options.some(o => o.id === i.purpose)) a.purpose = i.purpose; return a; },
 order, isAnswered,
 question(key){ const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] };
  if (key === 'value') return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o, { note: c.lines.gift.replace(' of {value}', '') + ': ' + aed(giftFee(Number(o.id))) })) };
  return { title: q.title, help: q.help, opts: q.options }; },
 people: { adults: '', children: '' },
 choose(prev, key, id){ const next = Object.assign({}, prev, { [key]: id }); if (key === 'purpose' && id !== 'gift') delete next.value; return next; },
 estimate(a){
  if (!isType(a.type) || order(a).some(k => !isAnswered(a, k))) return null;
  const n = count(a);
  const groups = [{ title: c.groupTitle, lines: [{ name: c.lines[a.type], amount: fee(feeKey[a.type]) }, { name: c.lines.knowledge, amount: fee('revaluationKnowledgeFee') }], count: n }];
  const notes = [c.notes.general]; if (a.type !== 'residential') notes.push(c.notes.from);
  if (a.purpose === 'gift') { const v = Number(a.value); groups.push({ title: c.giftGroupTitle, lines: [{ name: c.lines.gift.replace('{value}', aed(v)), amount: giftFee(v) }], count: 1 }); notes.push(c.notes.gift); }
  return { title: c.resultTitles[a.type], summary: [label('type', a.type), c.summary.purpose.replace('{label}', label('purpose', a.purpose)), c.summary.properties.replace('{n}', String(n))], groups, total: sumGroups(groups), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.revaluation
};
})();
