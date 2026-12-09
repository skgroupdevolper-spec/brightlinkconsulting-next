// port of lib/calc/dld.ts
M.dld = (function(){
const c = T('dld-trustee-services.json').calculator;
const icons = { sale: 'swap', gift: 'gift', mortgage: 'landmark', release: 'unlock' };
const isType = v => v in icons;
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] != null ? v[k] : ''));
const round = n => Math.round(n * 100) / 100;
const pct = (key, base) => round(base * fee(key) / 100);
const trusteeFee = price => fee(price < fee('dldTrusteeThreshold') ? 'dldTrusteeFeeLow' : 'dldTrusteeFee');
function saleLines(price){ const t = trusteeFee(price);
 return [{ name: fill(c.lines.transfer, { percent: fee('dldTransferPercent') }), amount: pct('dldTransferPercent', price) }, { name: c.lines.trustee, amount: t }, { name: fill(c.lines.vat, { percent: fee('dldVatPercent') }), amount: round(t * fee('dldVatPercent') / 100) }, { name: c.lines.titleDeed, amount: fee('dldTitleDeed') }]; }
const giftFee = price => Math.max(fee('dldGiftMinimum'), pct('dldGiftPercent', price));
const mortgageLines = loan => [{ name: fill(c.lines.mortgage, { percent: fee('dldMortgagePercent') }), amount: pct('dldMortgagePercent', loan) }, { name: c.lines.mortgageAdmin, amount: fee('dldMortgageAdmin') }];
const lowest = key => Math.min.apply(null, c.questions[key].options.map(o => Number(o.id)));
const total = l => l.reduce((s, x) => s + x.amount, 0);
function fromPrice(id){ if (id === 'sale') return total(saleLines(lowest('price'))); if (id === 'gift') return giftFee(lowest('price')); if (id === 'mortgage') return total(mortgageLines(lowest('loan'))); if (id === 'release') return fee('dldMortgageRelease'); return 0; }
function order(a){ if (a.type === 'sale') return a.finance === 'loan' ? ['type', 'price', 'finance', 'loan'] : ['type', 'price', 'finance']; if (a.type === 'gift') return ['type', 'price']; if (a.type === 'mortgage') return ['type', 'loan']; return ['type']; }
const isAnswered = (a, key) => a[key] !== undefined;
const optLabel = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
return {
 text: c, firstKey: 'type', firstIcon: id => icons[id] || 'landmark', fromPrice,
 start: i => ({ adults: 0, children: 0, type: i && isType(i.type) ? i.type : undefined }), order, isAnswered,
 question(key, a){ const q = c.questions[key]; if (!q) return { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  if (key === 'price' && a.type === 'sale') return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o, { note: fillText(ct.optionNotes.dldSale, { amount: aed(total(saleLines(Number(o.id)))) }) + (o.note ? ' · ' + o.note : '') })) };
  if (key === 'price' && a.type === 'gift') return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o, { note: fillText(ct.optionNotes.dldGift, { amount: aed(giftFee(Number(o.id))) }) })) };
  if (key === 'loan') return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o, { note: fillText(ct.optionNotes.dldMortgage, { amount: aed(total(mortgageLines(Number(o.id)))) }) })) };
  return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o)) }; },
 people: { adults: '', children: '' },
 choose(prev, key, id){ if (key === 'type' && prev.type !== id) return { adults: 0, children: 0, type: id }; const next = Object.assign({}, prev, { [key]: id }); if (key === 'finance' && id === 'cash') delete next.loan; return next; },
 estimate(a){
  if (!isType(a.type) || order(a).some(k => !isAnswered(a, k))) return null;
  const price = Number(a.price || 0), loan = Number(a.loan || 0), groups = [], summary = [];
  if (a.type === 'sale') { groups.push({ title: c.groups.transfer, lines: saleLines(price), count: 1 }); summary.push(fill(c.summary.price, { value: optLabel('price', a.price) }));
   if (a.finance === 'loan') { groups.push({ title: c.groups.mortgage, lines: mortgageLines(loan), count: 1 }); summary.push(fill(c.summary.loan, { value: optLabel('loan', a.loan) })); } else summary.push(c.summary.cash); }
  else if (a.type === 'gift') { groups.push({ title: c.groups.transfer, lines: [{ name: fill(c.lines.gift, { percent: fee('dldGiftPercent') }), amount: giftFee(price) }], count: 1 }); summary.push(fill(c.summary.price, { value: optLabel('price', a.price) })); }
  else if (a.type === 'mortgage') { groups.push({ title: c.groups.mortgage, lines: mortgageLines(loan), count: 1 }); summary.push(fill(c.summary.loan, { value: optLabel('loan', a.loan) })); }
  else groups.push({ title: c.groups.transfer, lines: [{ name: c.lines.release, amount: fee('dldMortgageRelease') }], count: 1 });
  const notes = [c.notes[a.type]]; if (a.type === 'sale' && a.finance === 'loan') notes.push(c.notes.mortgage); notes.push(c.notes.general);
  return { title: c.resultTitles[a.type], summary, groups, total: round(sumGroups(groups)), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.dld
};
})();
