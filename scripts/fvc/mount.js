/* ---------------------------------------------------------------- where each calculator goes */
(function(){ if (document.querySelector('link[data-fvc]')) return; const me = document.currentScript || document.querySelector('script[src*="/blc/fvc.js"]'); const v = me && /[?&]v=([^&]+)/.exec(me.src); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/blc/fvc.css' + (v ? '?v=' + v[1] : ''); l.setAttribute('data-fvc', ''); document.head.appendChild(l); })();
const PAGE_MAP = [
 [/\/golden-visa\/abu-dhabi-golden-visa\/$/, 'res:adgolden'],
 [/\/golden-visa\/(rak-golden-visa|ras-al-khaimah-property-golden-visa)\/$/, 'res:rakgolden'],
 [/\/golden-visa\/(property-golden-visa|property-visa|five-year-retirement-visa|property-investor-visa)\/$|\/(resale-property-golden-visa-dubai|uae-golden-visa-off-plan[^/]*|hotel-apartments-golden-visa-uae)\/$/, 'property'],
 [/\/(uae-golden-visa-for-dependents|golden-visa-for-dependents[^/]*)\/$/, 'res:familygolden'],
 [/\/golden-visa\/(dubai-golden-visa\/)?$|\/(golden-visa-[^/]+|uae-golden-visa-[^/]+|renewal-of-golden-visa-uae|outstanding-student-golden-visa|uae-cultural-creative-visa|golden-visa-cost-calculator)\/$/, 'res:golden'],
 [/\/services\/(dependent-and-family-visas|marriage-and-birth-certificate-attestation)\/$|\/uae-family-visa-sponsorship\/$/, 'res:family'],
 [/\/services\/medical-fitness-test-uae\/$/, 'medical'],
 [/\/services\/(emirates-id-and-medical-typing)\/$/, 'medical']
];
const CALCS = [
 { id: 'res:family', label: 'Family Visa', note: 'Spouse, children, parents, newborn' },
 { id: 'res:golden', label: 'Golden Visa', note: '10-year residency, all routes' },
 { id: 'property', label: 'Property Visa', note: 'Golden, retirement or 2-year' },
 { id: 'res:newborn', label: 'Newborn Visa', note: 'Baby born in the UAE' },
 { id: 'res:adgolden', label: 'Abu Dhabi Golden Visa', note: 'Property investor or family' },
 { id: 'res:rakgolden', label: 'RAK Golden Visa', note: 'Property investor or family' },
 { id: 'medical', label: 'Medical Fitness Test', note: 'Standard or VIP' }
];
function pathNoLang(){ return location.pathname.toLowerCase().replace(/^\/[a-z]{2}(?=\/)/, ''); }
function pageCalc(){ const p = pathNoLang(); const m = PAGE_MAP.find(x => x[0].test(p)); return m ? m[1] : null; }
function mountCalc(host, id, initial, opts){
 host.innerHTML = ''; host.classList.add('fvc');
 if (id.indexOf('res:') === 0) return ResCalc(host, id.slice(4), initial, opts);
 return StepCalc(host, M[id], initial, opts);
}
function section(){
 const id = pageCalc(); if (!id || document.querySelector('.fvc-sec')) return;
 const hero = document.querySelector('section.sh-hero') || (document.querySelector('h1') && document.querySelector('h1').closest('section'));
 if (!hero) return;
 const res = id.indexOf('res:') === 0, S = RC.section;
 const sec = document.createElement('section'); sec.className = 'fvc-sec'; sec.id = 'cost-calculator';
 const pts = T('home.json').calculator.points;
 sec.innerHTML = '<div class="fvc-wrap"><div class="fvc-side"><span class="fvc-eyebrow">' + esc(res ? S.eyebrow : SC.eyebrow) + '</span><h2>' + esc(res ? S.headingBefore : SC.headingBefore) + '<em>' + esc(res ? S.headingHighlight : SC.headingHighlight) + '</em></h2><p>' + esc(res ? S.text : SC.text) + '</p><ul>' + ['Every government fee shown line by line', 'Prices update for each emirate and option', 'Send it on WhatsApp, save a PDF or share it'].map(t => '<li>' + ico('check', 16) + '<span>' + esc(t) + '</span></li>').join('') + '</ul><p class="fvc-small">' + esc(T('home.json').calculator.note) + '</p></div><div class="fvc-card"></div></div>';
 hero.parentNode.insertBefore(sec, hero.nextSibling);
 mountCalc(sec.querySelector('.fvc-card'), id, {}, {});
}
/* the sticky panel on the right: choose a service, then the same calculator */
function dock(body){
 const pc = pageCalc();
 let h = '<div class="fvc-pick"><span class="fvc-kick">' + esc(SC.eyebrow) + '</span><h4>' + esc(SC.serviceStep) + '</h4><div class="fvc-opts">' + CALCS.map(c => '<button type="button" class="fvc-opt" data-calc="' + c.id + '"><span class="fvc-ot"><b>' + esc(c.label) + '</b><small>' + esc(c.note) + '</small></span><span class="fvc-ck">' + ico('check', 14) + '</span></button>').join('') + '<a class="fvc-opt" href="/business-setup-cost-calculator-dubai/"><span class="fvc-ot"><b>Company Setup</b><small>Licence, visas and add-ons planner</small></span></a></div></div><div class="fvc-dockcalc"></div>';
 body.innerHTML = h;
 const host = body.querySelector('.fvc-dockcalc'), pick = body.querySelector('.fvc-pick');
 function choose(id){ pick.hidden = true; host.hidden = false; host.innerHTML = '<button type="button" class="fvc-back fvc-other">' + ico('back', 14) + esc(SC.serviceStep) + '</button><div class="fvc-dh"></div>'; mountCalc(host.querySelector('.fvc-dh'), id, {}, { noScroll: true }); }
 body.addEventListener('click', ev => { const t = ev.target.closest('[data-calc],.fvc-other'); if (!t) return; if (t.dataset.calc) choose(t.dataset.calc); else { pick.hidden = false; host.hidden = true; } });
 if (pc) choose(pc); else host.hidden = true;
}
window.FVC = { M, StepCalc, ResCalc, mountCalc, dock, pageCalc };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', section); else section();
