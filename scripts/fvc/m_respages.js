// port of lib/calc/residency-pages.ts
M.resPages = (function(){
const R = M.res;
const rates = FEES_FLAT;
const runEstimate = input => R.estimate(rates, input);
const relativePreset = r => r === 'spouse' || r === 'child' ? { cards: 1 } : r === 'parents' ? { cards: 2 } : r === 'newborn' ? { newborn: true } : {};
const appPreset = app => app === 'renew' || app === 'renewal' ? 'renewal' : app === 'new' ? 'new' : undefined;
const configs = {
 family: { text: T('family-visa.json').calculator, dubai: 'family', routes: [
  { id: 'employment', icon: 'briefcase', category: 'family_employment', newborn: 'newborn_employment', dubai: { sponsor: 'employee' } },
  { id: 'freezone', icon: 'trend', category: 'family_freezone_investor', newborn: 'newborn_freezone_investor', dubai: { sponsor: 'investor' } } ],
  preset: i => Object.assign(relativePreset(i && i.relative), { app: appPreset(i && i.app) }) },
 golden: { text: T('golden-visa.json').calculator, dubai: 'golden', routes: [
  { id: 'family', icon: 'heart', category: 'family_golden', dubai: { route: 'family' } },
  { id: 'property', icon: 'building2', category: null, dubai: { route: 'property' }, dubaiOnly: true },
  { id: 'rak', icon: 'building', category: 'rak_property_golden' },
  { id: 'abudhabi', icon: 'landmark', category: 'ad_property_golden' },
  { id: 'company', icon: 'bizcase', category: null, dubai: { route: 'company' }, dubaiOnly: true },
  { id: 'salary', icon: 'badge', category: null, dubai: { route: 'salary' }, dubaiOnly: true },
  { id: 'deposit', icon: 'piggy', category: null, dubai: { route: 'deposit' }, dubaiOnly: true } ],
  preset: i => { const r = i && i.route; return { route: ['family','rak','abudhabi','company','salary','deposit'].indexOf(r) >= 0 ? r : undefined }; } },
 rakgolden: { text: T('rak-golden-visa.json').calculator, routes: [
  { id: 'principal', icon: 'crown', category: 'rak_property_golden' },
  { id: 'family', icon: 'heart', category: 'family_golden' } ],
  preset: i => ({ route: i && (i.route === 'property' || i.route === 'principal') ? 'principal' : i && i.route === 'family' ? 'family' : undefined }) },
 adgolden: { text: T('abu-dhabi-golden-visa.json').calculator, routes: [
  { id: 'principal', icon: 'building', category: 'ad_property_golden' },
  { id: 'family', icon: 'heart', category: 'family_golden' } ],
  preset: i => ({ route: i && (i.route === 'principal' || i.route === 'family') ? i.route : undefined }) },
 newborn: { text: T('newborn-visa.json').calculator, dubai: 'newborn', routes: [
  { id: 'employee', icon: 'briefcase', category: 'newborn_employment', dubai: { sponsor: 'employee' } },
  { id: 'investor', icon: 'trend', category: 'newborn_freezone_investor', dubai: { sponsor: 'investor' } },
  { id: 'golden', icon: 'crown', category: 'newborn_golden', dubai: { sponsor: 'golden' } } ],
  preset: i => ({ route: i && (i.sponsor || i.route) }) },
 familygolden: { text: T('residency-calculator.json').familyGolden, dubai: 'golden', routes: [
  { id: 'family', icon: 'badge', category: 'family_golden', dubai: { route: 'family' } } ],
  preset: () => ({ route: 'family' }) }
};
const routeCategory = (r, newborn) => !r ? null : newborn && r.newborn ? r.newborn : r.category;
const aedOf = f => f === null ? null : f / 100;
const fromAed = (category, adult) => aedOf(R.fromFils(rates, category, adult));
const familyFrom = { spouse: fromAed('family_employment', true) || 0, child: fromAed('family_employment', false) || 0, parents: 2 * (fromAed('family_employment', true) || 0), newborn: fromAed('newborn_employment') || 0 };
function dubaiFromAed(model, detail){
 const m = M.dubai[model];
 if (model === 'family') { const rel = detail.relative; if (rel) return m.fromPrice(rel); const d = M.familyFees.fromPrices; return Math.min(d.spouse, d.child, d.parents); }
 if (model === 'golden') return detail.route ? m.fromPrice(detail.route) : null;
 return detail.sponsor ? M.newbornTotal(detail.sponsor) : null;
}
function goldenRouteFrom(route){
 if (route === 'family') return fromAed('family_golden', true);
 if (route === 'property') { const v = [fromAed('rak_property_golden'), fromAed('ad_property_golden')].filter(n => n !== null); return v.length ? Math.min.apply(null, v) : null; }
 return null;
}
const rateAed = (category, code) => aedOf(R.feeFils(rates, category, code));
const aedAmount = a => R.aedFils(Math.round(a * 100));
return { rates, runEstimate, configs, routeCategory, fromAed, familyFrom, dubaiFromAed, goldenRouteFrom, rateAed, aedAmount };
})();
