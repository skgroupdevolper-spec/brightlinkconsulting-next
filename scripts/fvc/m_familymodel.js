M.family = (function(){
const c = T('family-visa.json').dubaiCalculator;
const FF = M.familyFees;
const preset = r => r === 'spouse' ? { adults: 1, children: 0 } : r === 'child' ? { adults: 0, children: 1 } : r === 'parents' ? { adults: 2, children: 0 } : { adults: 0, children: 0 };
return {
 text: c, firstKey: 'relative', firstIcon: id => ({ spouse: 'spouse', child: 'child', parents: 'parents', newborn: 'newborn' })[id],
 fromPrice: id => FF.fromPrices[id],
 start: i => Object.assign(preset(i && i.relative), { relative: i && i.relative, sponsor: i && i.sponsor, app: i && i.app }),
 order: a => FF.questionOrder(a), isAnswered: (a, k) => FF.isAnswered(a, k),
 peopleConfirmed: a => a.relative === 'spouse',
 question(key, a){
  const qs = c.questions;
  const q = key === 'sponsor' && a.relative === 'newborn' ? qs.newbornSponsor : qs[key];
  if (!q) return { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  let opts = q.options.map(o => Object.assign({}, o));
  if (key === 'sponsor' && a.relative !== 'newborn' && opts[0]) opts[0].tag = ct.mostCommon;
  if (key === 'medical') opts = withMedicalFees(opts, fee('medicalStandard'), fee('medicalVip'));
  return { title: q.title, help: q.help, opts };
 },
 people: ct.people.family,
 choose(prev, key, id){
  const next = Object.assign({}, prev, { [key]: id });
  if (key === 'relative' && prev.relative === undefined) Object.assign(next, preset(id));
  else if (key === 'relative' && prev.relative !== id) Object.assign(next, preset(id), { sponsor: undefined, app: undefined, loc: undefined, hasFile: undefined, medical: undefined, nbEnglish: undefined });
  if (key === 'app' && id === 'renew') Object.assign(next, { loc: undefined, hasFile: undefined });
  if (key === 'sponsor' && (id === 'golden' || id === 'retirement')) next.loc = undefined;
  return next;
 },
 estimate: a => FF.estimate(a),
 notIncluded: a => a.relative === 'newborn' ? c.newbornNotIncluded : c.notIncluded,
 messages: ct.messages.family
};
})();
