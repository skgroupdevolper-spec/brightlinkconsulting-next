/* ---------------------------------------------------------------- where each calculator goes */
(function(){ if (document.querySelector('link[data-fvc]')) return; const me = document.currentScript || document.querySelector('script[src*="/blc/fvc.js"]'); const v = me && /[?&]v=([^&]+)/.exec(me.src); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/blc/fvc.css' + (v ? '?v=' + v[1] : ''); l.setAttribute('data-fvc', ''); document.head.appendChild(l); })();
const PAGE_MAP = [
 [/\/golden-visa\/abu-dhabi-golden-visa\/$/, 'res:adgolden'],
 [/\/golden-visa\/(rak-golden-visa|ras-al-khaimah-property-golden-visa)\/$/, 'res:rakgolden'],
 [/\/golden-visa\/(property-golden-visa|property-visa|five-year-retirement-visa|property-investor-visa)\/$|\/(resale-property-golden-visa-dubai|uae-golden-visa-off-plan[^/]*|hotel-apartments-golden-visa-uae)\/$/, 'property'],
 [/\/(uae-golden-visa-for-dependents|golden-visa-for-dependents[^/]*)\/$/, 'res:familygolden'],
 [/\/golden-visa\/(dubai-golden-visa\/)?$|\/(golden-residency-uae|golden-visa-[^/]+|uae-golden-visa-[^/]+|renewal-of-golden-visa-uae|outstanding-student-golden-visa|uae-cultural-creative-visa|golden-visa-cost-calculator)\/$/, 'res:golden'],
 [/\/services\/(dependent-and-family-visas|marriage-and-birth-certificate-attestation)\/$|\/uae-family-visa-sponsorship\/$/, 'res:family'],
 [/\/services\/investor-and-partner-visa\/$/, 'investor'],
 [/\/services\/domestic-worker-visa-uae\/$/, 'maid'],
 [/\/services\/virtual-work-visa-uae\/$/, 'virtualwork'],
 [/\/services\/(employment-visas|visa-renewal-and-cancellation|job-seeker-visa-uae)\/$/, 'employment'],
 [/\/services\/labor-and-immigration-services\/$/, 'tasheel'],
 [/\/services\/involuntary-loss-of-employment-iloe\/$/, 'iloe'],
 [/\/services\/emirates-id-and-medical-typing\/$/, 'emiratesid'],
 [/\/services\/medical-fitness-test-uae\/$/, 'medical'],
 [/\/services\/vip-medical-emirates-id\/$/, 'medical', { speed: 'vip' }],
 [/\/services\/spouse-visa-uae\/$/, 'res:family', { relative: 'spouse' }],
 [/\/services\/child-visa-uae\/$/, 'res:family', { relative: 'child' }],
 [/\/services\/parent-visa-uae\/$/, 'res:family', { relative: 'parents' }],
 [/\/services\/golden-visa-for-newborns\/$/, 'res:newborn', { sponsor: 'golden' }],
 [/\/services\/newborn-baby-visa-uae\/$/, 'res:newborn'],
 [/\/services\/uae-residence-visa\/$/, 'res:family'],
 [/\/services\/change-of-status-uae\/$/, 'res:family'],
 [/\/services\/dld-trustee-services\/$/, 'dld'],
 [/\/services\/mortgage-registration-release\/$/, 'dld', { type: 'mortgage' }],
 [/\/services\/property-valuation-revaluation\/$|\/property-valuation-golden-visa-uae\/$/, 'revaluation'],
 [/\/gift-hiba-transfer-dubai\/$/, 'dld', { type: 'gift' }],
 [/\/uae-driving-license-with-golden-visa-uae\/$/, 'driving']
];
const CALCS = [
 { id: 'res:family', icon: 'parents', label: 'Family Visa', note: 'Spouse, children, parents, newborn' },
 { id: 'res:golden', icon: 'crown', label: 'Golden Visa', note: '10-year residency, all routes' },
 { id: 'property', icon: 'landmark', label: 'Property Visa', note: 'Golden, retirement or 2-year' },
 { id: 'investor', icon: 'trend', label: 'Investor / Partner Visa', note: 'Dubai mainland company' },
 { id: 'res:newborn', icon: 'newborn', label: 'Newborn Visa', note: 'Baby born in the UAE' },
 { id: 'employment', icon: 'briefcase', label: 'Employment Visa', note: 'New visa, renewal, permit, cancellation' },
 { id: 'maid', icon: 'hand', label: 'Maid Visa', note: 'Tadbeer or direct sponsorship' },
 { id: 'virtualwork', icon: 'building2', label: 'Virtual Work Visa', note: 'Remote work, 1 year' },
 { id: 'emiratesid', icon: 'idcard', label: 'Emirates ID', note: 'New card or renewal' },
 { id: 'medical', icon: 'steth', label: 'Medical Fitness Test', note: 'Standard or VIP' },
 { id: 'iloe', icon: 'shield', label: 'ILOE Insurance', note: 'Premium, VAT and fines' },
 { id: 'tasheel', icon: 'badge', label: 'MOHRE / Tasheel', note: 'Labour transactions' },
 { id: 'tawjeeh', icon: 'userplus', label: 'Tawjeeh', note: 'Worker orientation' },
 { id: 'dld', icon: 'swap', label: 'DLD Transfer Fees', note: 'Sale, gift, mortgage' },
 { id: 'revaluation', icon: 'home', label: 'Property Valuation', note: 'DLD valuation fee' },
 { id: 'driving', icon: 'grad', label: 'Driving Licence', note: 'Convert or first licence' },
 { id: 'res:adgolden', icon: 'landmark', label: 'Abu Dhabi Golden Visa', note: 'Property investor or family' },
 { id: 'res:rakgolden', icon: 'building', label: 'RAK Golden Visa', note: 'Property investor or family' }
];
function pathNoLang(){ return location.pathname.toLowerCase().replace(/^\/[a-z]{2}(?=\/)/, ''); }
function pageCalc(){ const p = pathNoLang(); const m = PAGE_MAP.find(x => x[0].test(p)); return m ? m[1] : null; }
function pageInit(){ const p = pathNoLang(); const m = PAGE_MAP.find(x => x[0].test(p)); return (m && m[2]) || {}; }
function mountCalc(host, id, initial, opts){
 host.innerHTML = ''; host.classList.add('fvc');
 if (id.indexOf('res:') === 0) return ResCalc(host, id.slice(4), initial, opts);
 return StepCalc(host, M[id], initial, opts);
}
/* the hero's calculator becomes the step calculator (same steps, fees and results as familyvisauae) */
function heroCalc(id){
 const old = document.querySelector('.sh-hero .sh-calc');
 if (!old || old.__fvc) return !!(old && old.__fvc);
 const box = document.createElement('div'); box.className = 'fvc-hero'; box.__fvc = 1;
 old.replaceWith(box); box.__fvc = 1;
 const h = document.createElement('div'); box.appendChild(h);
 mountCalc(h, id, pageInit(), { noScroll: true });
 return true;
}
function section(){
 const id = pageCalc(); if (!id) return;
 if (heroCalc(id)) return;
 if (document.querySelector('.sh-hero') === null && !document.querySelector('.fvc-sec')) {
  /* the hero may still be drawing: try again shortly */
  let n = 0; const t = setInterval(() => { if (heroCalc(id) || ++n > 20) { clearInterval(t); if (!document.querySelector('.fvc-hero')) addSection(id); } }, 150);
  return;
 }
 if (document.querySelector('.sh-hero')) { let n = 0; const t = setInterval(() => { if (heroCalc(id) || ++n > 20) { clearInterval(t); if (!document.querySelector('.fvc-hero')) addSection(id); } }, 150); return; }
 addSection(id);
}
function addSection(id){
 if (document.querySelector('.fvc-sec')) return;
 const hero = document.querySelector('section.sh-hero') || (document.querySelector('h1') && document.querySelector('h1').closest('section'));
 if (!hero) return;
 const res = id.indexOf('res:') === 0, S = RC.section;
 const sec = document.createElement('section'); sec.className = 'fvc-sec'; sec.id = 'cost-calculator';
 const pts = T('home.json').calculator.points;
 sec.innerHTML = '<div class="fvc-wrap"><div class="fvc-side"><span class="fvc-eyebrow">' + esc(res ? S.eyebrow : SC.eyebrow) + '</span><h2>' + esc(res ? S.headingBefore : SC.headingBefore) + '<em>' + esc(res ? S.headingHighlight : SC.headingHighlight) + '</em></h2><p>' + esc(res ? S.text : SC.text) + '</p><ul>' + ['Every government fee shown line by line', 'Prices update for each emirate and option', 'Send it on WhatsApp, save a PDF or share it'].map(t => '<li>' + ico('check', 16) + '<span>' + esc(t) + '</span></li>').join('') + '</ul><p class="fvc-small">' + esc(T('home.json').calculator.note) + '</p></div><div class="fvc-card"></div></div>';
 hero.parentNode.insertBefore(sec, hero.nextSibling);
 mountCalc(sec.querySelector('.fvc-card'), id, pageInit(), {});
}
/* the sticky panel on the right: choose a service, then the same calculator */
function dock(body){
 const pc = pageCalc();
 let h = '<div class="fvc-pick"><span class="fvc-stepn">' + esc(SC.eyebrow) + '</span><h4>' + esc(SC.serviceStep) + '</h4><div class="fvc-rows">' + CALCS.map(c => '<button type="button" class="fvc-row1" data-calc="' + c.id + '"><span class="fvc-oi">' + ico(c.icon, 20) + '</span><span class="fvc-ot"><b>' + esc(c.label) + '</b><small>' + esc(c.note) + '</small></span><span class="fvc-chev">' + ico('chev', 16) + '</span></button>').join('') + '<a class="fvc-row1" href="/business-setup-cost-calculator-dubai/"><span class="fvc-oi">' + ico('building2', 20) + '</span><span class="fvc-ot"><b>Company Setup</b><small>Licence, visas and add-ons planner</small></span><span class="fvc-chev">' + ico('chev', 16) + '</span></a></div></div><div class="fvc-dockcalc"></div>';
 body.innerHTML = h;
 const host = body.querySelector('.fvc-dockcalc'), pick = body.querySelector('.fvc-pick');
 function choose(id, init){ pick.hidden = true; host.hidden = false; host.innerHTML = '<button type="button" class="fvc-back fvc-other">' + ico('back', 14) + esc(SC.serviceStep) + '</button><div class="fvc-dh"></div>'; mountCalc(host.querySelector('.fvc-dh'), id, init || {}, { noScroll: true }); }
 body.addEventListener('click', ev => { const t = ev.target.closest('[data-calc],.fvc-other'); if (!t) return; if (t.dataset.calc) choose(t.dataset.calc); else { pick.hidden = false; host.hidden = true; } });
 if (pc) choose(pc, pageInit()); else host.hidden = true;
}
window.FVC = { M, StepCalc, ResCalc, mountCalc, dock, pageCalc };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', section); else section();
