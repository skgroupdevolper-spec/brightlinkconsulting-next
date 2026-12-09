// core helpers (port of lib/calc/types.ts, content/fees, content/calc-text)
const M = {};
const FEES_FLAT = {}; (function(){ for (const g in FVDATA.fees) { const v = FVDATA.fees[g]; if (v && typeof v === 'object') Object.assign(FEES_FLAT, v); } })();
const fee = k => { const v = FEES_FLAT[k]; return typeof v === 'number' ? v : (v && typeof v.amount === 'number' ? v.amount : 0); };
const ct = FVDATA.ct;
const T = name => FVDATA.text[name] || {};
const fillText = (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? vars[k] : m));
const aed = n => fillText(ct.currency, { amount: Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }) });
const sumGroups = groups => groups.reduce((t, g) => t + g.lines.reduce((s, l) => s + l.amount, 0) * g.count, 0);
function withMedicalFees(opts, standard, vip){ return opts.map(o => Object.assign({}, o, { note: aed(o.id === 'vip' ? vip : standard) + ' · ' + (o.note || '') })); }
function whoText(adults, children){
 const p = [];
 if (adults > 0) p.push(fillText(adults === 1 ? ct.who.adult : ct.who.adults, { n: adults }));
 if (children > 0) p.push(fillText(children === 1 ? ct.who.child : ct.who.children, { n: children }));
 return p.join(ct.who.joiner);
}
