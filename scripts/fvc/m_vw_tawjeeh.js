// port of lib/calc/virtualwork.ts
M.virtualwork = (function(){
const c = T('virtual-work-visa.json').calculator;
const addFils = xs => xs.reduce((s, x) => s + Math.round(x * 100), 0) / 100;
function vwLines(route, loc, vip){
 if (route === 'gdrfa') { const l = [{ name: c.lines.entry, amount: fee(loc === 'inside' ? 'vwGdrfaEntryInside' : 'vwGdrfaEntryOutside') }];
  if (loc === 'inside') l.push({ name: c.lines.changeStatus, amount: fee('vwGdrfaChangeStatus') });
  l.push({ name: c.lines.medicalStandard, amount: fee('vwGdrfaMedical') }, { name: c.lines.emiratesId, amount: fee('vwGdrfaEmiratesId') }, { name: c.lines.residenceGdrfa, amount: fee('vwGdrfaResidence') });
  return l; }
 const l = [{ name: c.lines.entry, amount: fee('vwIcpEntry') }];
 if (loc === 'inside') l.push({ name: c.lines.changeStatus, amount: fee('vwIcpChangeStatus') });
 l.push(vip ? { name: c.lines.medicalVip, amount: fee('vwIcpMedicalVip') } : { name: c.lines.medicalNormal, amount: fee('vwIcpMedicalNormal') }, { name: c.lines.emiratesId, amount: fee('vwIcpEmiratesId') }, { name: c.lines.residenceIcp, amount: fee('vwIcpResidence') });
 return l;
}
const vwTotal = (route, loc, vip) => addFils(vwLines(route, loc, vip).map(l => l.amount));
const aed2 = n => Number.isInteger(n) ? aed(n) : fillText(ct.currency, { amount: n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) });
const isRoute = v => v === 'gdrfa' || v === 'icp', isLoc = v => v === 'outside' || v === 'inside';
const order = a => a.route === 'icp' ? ['route', 'emirate', 'loc', 'medical'] : ['route', 'loc'];
const isAnswered = (a, key) => a[key] !== undefined;
const emirateName = id => { const o = c.questions.emirate.options.find(o => o.id === id); return o ? o.label : ''; };
return {
 text: c, firstKey: 'route', firstIcon: id => id === 'icp' ? 'landmark' : 'building2',
 fromPrice: id => vwTotal(isRoute(id) ? id : 'gdrfa', 'outside'),
 start: i => ({ adults: 0, children: 0, route: i && isRoute(i.route) ? i.route : undefined, loc: i && isLoc(i.loc) ? i.loc : undefined }),
 order, isAnswered,
 question(key, a){ const q = c.questions[key]; if (!q) return { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  let opts = q.options.map(o => Object.assign({}, o));
  if (key === 'medical') opts = opts.map(o => Object.assign({}, o, { note: aed2(fee(o.id === 'vip' ? 'vwIcpMedicalVip' : 'vwIcpMedicalNormal')) + ' · ' + o.note }));
  if (key === 'loc' && isRoute(a.route)) opts = opts.map(o => isLoc(o.id) ? Object.assign({}, o, { note: aed2(vwTotal(a.route, o.id)) + ' · ' + o.note }) : o);
  return { title: q.title, help: q.help, opts }; },
 people: ct.people.virtualwork,
 choose(prev, key, id){ const next = Object.assign({}, prev, { [key]: id }); if (key === 'route' && id !== 'icp') { next.emirate = undefined; next.medical = undefined; } return next; },
 estimate(a){
  if (order(a).some(k => !isAnswered(a, k)) || !isRoute(a.route) || !isLoc(a.loc)) return null;
  const route = a.route, vip = route === 'icp' && a.medical === 'vip', lines = vwLines(route, a.loc, vip);
  const summary = [route === 'icp' ? c.summary.icp.replace('{emirate}', emirateName(a.emirate)) : c.summary.gdrfa, c.summary[a.loc]];
  if (route === 'icp') summary.push(c.summary.medical.replace('{type}', vip ? 'VIP' : 'normal'));
  return { title: c.resultTitle, summary, groups: [{ title: c.groups[route], lines, count: 1 }], total: addFils(lines.map(l => l.amount)), amerTotal: null, notes: [c.notes[a.loc], route === 'icp' ? c.notes.icpMedical : c.notes.gdrfaMedical, c.notes.general] };
 },
 notIncluded: a => a.route === 'icp' ? c.notIncludedIcp : c.notIncluded,
 messages: ct.messages.virtualwork
};
})();

// port of lib/calc/tawjeeh.ts
M.tawjeeh = (function(){
const c = T('tawjeeh-services.json').calculator;
const tawjeehFee = () => fee('employmentTawjeeh');
const ORDER = ['reason', 'format', 'workers'];
const valid = (key, v) => c.questions[key].options.some(o => o.id === v);
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
const isAnswered = (a, key) => a[key] !== undefined;
return {
 text: c, firstKey: 'reason', firstIcon: id => id === 'transfer' ? 'redo' : id === 'company' ? 'building2' : 'userplus',
 fromPrice: () => tawjeehFee(), fromSuffix: () => ct.fromSuffix.perWorker,
 start(i){ const a = { adults: 1, children: 0 }; ORDER.forEach(k => { if (i && valid(k, i[k])) a[k] = i[k]; }); return a; },
 order: () => ORDER, isAnswered,
 question(key){ if (ORDER.indexOf(key) < 0) return { title: '', help: '', opts: [] }; const q = c.questions[key]; return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o)) }; },
 people: { adults: '', children: '' },
 choose: (prev, key, id) => Object.assign({}, prev, { [key]: id }),
 estimate(a){
  if (ORDER.some(k => !isAnswered(a, k))) return null;
  const n = Math.max(1, Number(a.workers) || 1);
  const groups = [{ title: c.groupTitle, lines: [{ name: c.line, amount: tawjeehFee() }], count: n }];
  const notes = [c.notes.general]; if (a.format === 'group' || n >= 5) notes.push(c.notes.group); if (a.reason === 'company') notes.push(c.notes.company);
  return { title: c.resultTitle, summary: [c.summary.reason.replace('{label}', label('reason', a.reason)), c.summary.format.replace('{label}', label('format', a.format)), c.summary.workers.replace('{n}', String(n))], groups, total: sumGroups(groups), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.tawjeeh
};
})();
