/* ---------------------------------------------------------------- residency calculator (other emirates; Dubai handed to the Dubai models) */
function ResCalc(host, cfgId, initial, opts){
 opts = opts || {};
 const cfg = M.resPages.configs[cfgId], P = M.resPages, R = M.res, Q = RC.questions, PE = RC.people, L = RC.lines, RR = RC.result;
 const text = cfg.text, consultMsg = text.consultMessage || ct.messages.family.consult;
 const LICON = { entry_permit: 'plane', change_status: 'swap', medical_normal: 'steth', medical_vip: 'steth', emirates_id: 'idcard', issue_residence: 'landmark', sponsor_file: 'folder', dependent_deposit: 'wallet', birth_attestation: 'stamp', property_valuation: 'home' };
 let st, inDubai = false;
 const blank = () => ({ dob: '', age: '', location: undefined, medical: 'normal', attest: true });
 function fresh(){
  const pr = cfg.preset(initial || {});
  const single = cfg.routes.length === 1;
  st = { route: pr.route || (single ? cfg.routes[0].id : undefined), newborn: !!pr.newborn || cfgId === 'newborn', emirate: undefined, app: pr.app, file: undefined, deposit: undefined, people: [], peopleOk: false, editing: null, date: R.dubaiToday() };
  for (let i = 0; i < (pr.cards || 1); i++) st.people.push(blank());
  inDubai = false;
 }
 const routeDef = () => cfg.routes.find(r => r.id === st.route);
 const category = () => P.routeCategory(routeDef(), st.newborn);
 const catDef = () => category() ? R.CATEGORIES[category()] : null;
 const priceCat = () => { const c = catDef(); if (!c) return null; return st.app === 'renewal' && c.renewal !== 'manual_quote' ? c.renewal : category(); };
 const isNewbornCat = () => { const c = priceCat(); return c && R.CATEGORIES[c].applicant === 'newborn'; };
 const isPrincipal = () => { const c = catDef(); return c && c.applicant === 'principal'; };
 function order(){
  const q = [];
  if (cfg.routes.length > 1) q.push('route');
  const r = routeDef(); if (r && r.dubaiOnly) return q;
  q.push('emirate'); if (st.emirate === 'dubai') return q;
  q.push('app');
  const pc = priceCat();
  if (pc && st.app) { const d = R.CATEGORIES[pc]; if (d.fees.indexOf('sponsor_file') >= 0 || d.applicant === 'newborn') q.push('file'); if (d.fees.indexOf('dependent_deposit') >= 0) q.push('deposit'); }
  q.push('people');
  return q;
 }
 const answered = k => k === 'route' ? !!st.route : k === 'emirate' ? !!st.emirate : k === 'app' ? !!st.app : k === 'file' ? st.file !== undefined : k === 'deposit' ? st.deposit !== undefined : k === 'people' ? st.peopleOk : false;
 const current = () => st.editing || order().find(k => !answered(k)) || null;
 const input = () => ({ emirate: st.emirate, category: category(), application: st.app, applicationDate: st.date, sponsorFileRequired: st.file, depositRequired: st.deposit,
  applicants: st.people.map(p => ({ dob: p.dob || undefined, age: p.dob ? undefined : (p.age === '' ? undefined : Number(p.age)), location: p.location, medical: p.medical, birthAttestation: p.attest })) });
 const routeText = id => { const o = (text.routes || []).find(o => o.id === id); return o ? o.label : id; };
 const emirateText = id => RC.emirates[id] || id;
 const fmtA = a => a == null ? '' : P.aedAmount(a).replace(/\.00$/, '');
 function routeFrom(r){
  /* as on familyvisauae: a priced route shows its lowest other-emirates estimate; a Dubai-only route shows its Dubai price */
  const cat = P.routeCategory(r, st.newborn);
  if (cat) return P.fromAed(cat);
  if (r.dubai && cfg.dubai) return P.dubaiFromAed(cfg.dubai, r.dubai);
  return null;
 }
 const titleOf = k => k === 'route' ? text.routeTitle : k === 'people' ? (isPrincipal() ? PE.principalTitle : isNewbornCat() ? PE.newbornTitle : PE.title) : k === 'file' ? (isNewbornCat() ? Q.fileNewborn : Q.file).title : k === 'deposit' ? (st.app === 'renewal' ? Q.depositRenewal : Q.deposit).title : Q[k].title;
 function answerText(k){
  if (k === 'route') return routeText(st.route);
  if (k === 'emirate') return emirateText(st.emirate);
  if (k === 'app') return st.app === 'renewal' ? Q.app.renewLabel : Q.app.newLabel;
  if (k === 'file') { const q = isNewbornCat() ? Q.fileNewborn : Q.file; return st.file ? q.requiredLabel : q.existsLabel; }
  if (k === 'deposit') { const q = st.app === 'renewal' ? Q.depositRenewal : Q.deposit; return st.deposit ? q.yesLabel : q.noLabel; }
  if (k === 'people') return st.people.length === 1 ? RC.steps.oneApplicant : fillText(RC.steps.peopleCount, { n: st.people.length });
 }
 function stepBody(k){
  const card = (id, label, note, on) => optCard(k, { id: String(id), label, note }, on);
  if (k === 'route') return '<div class="fvc-rows">' + cfg.routes.map(r => { const o = (text.routes || []).find(o => o.id === r.id) || { id: r.id, label: r.id }; const f = routeFrom(r); return optRow('route', o, st.route === r.id, f != null ? fmtA(f) : '', r.icon); }).join('') + '</div>';
  if (k === 'emirate') return '<div class="fvc-opts g2">' + R.EMIRATES.map(id => { let note = '';
   if (id === 'dubai') { if (cfg.dubai && routeDef() && routeDef().dubai) { const det = Object.assign({}, routeDef().dubai); if (cfg.dubai === 'family' && st.newborn) det.relative = 'newborn'; else if (cfg.dubai === 'family' && initial && initial.relative) det.relative = initial.relative; const df = P.dubaiFromAed(cfg.dubai, det); note = df ? fillText(Q.emirate.dubaiFromNote, { amount: aed(df) }) : ''; } else note = Q.emirate.dubaiNote; }
   else { const c = catDef(); if (c && c.scope !== 'all_except_dubai' && c.scope !== id) note = RC.steps.quoteTag; }
   return card(id, emirateText(id), note, st.emirate === id); }).join('') + '</div>';
  if (k === 'app') return '<div class="fvc-opts">' + card('new', Q.app.newLabel, Q.app.newNote, st.app === 'new') + card('renewal', Q.app.renewLabel, isPrincipal() ? Q.app.principalRenewNote : Q.app.renewNote, st.app === 'renewal') + '</div>';
  if (k === 'file') { const nb = isNewbornCat(), q = nb ? Q.fileNewborn : Q.file, f = P.rateAed(priceCat(), 'sponsor_file');
   return '<div class="fvc-opts">' + card('false', q.existsLabel, q.existsNote, st.file === false) + card('true', q.requiredLabel, nb ? q.requiredNote : fillText(q.requiredNote, { amount: f != null ? P.aedAmount(f) : '' }), st.file === true) + '</div>'; }
  if (k === 'deposit') { const q = st.app === 'renewal' ? Q.depositRenewal : Q.deposit, f = P.rateAed(priceCat(), 'dependent_deposit');
   return '<div class="fvc-opts">' + card('true', q.yesLabel, fillText(q.yesNote, { amount: f != null ? fmtA(f) : '' }), st.deposit === true) + card('false', q.noLabel, q.noNote, st.deposit === false) + '</div>'; }
  if (k === 'people') return peopleBody();
 }
 function peopleBody(){
  const nb = isNewbornCat(), pr = isPrincipal(), renewal = st.app === 'renewal', pc = priceCat();
  const attFee = nb ? P.rateAed(pc, 'birth_attestation') : null;
  let h = '<div class="fvc-date"><label><small>' + esc(PE.appDate) + '</small><input type="date" data-pin="date" value="' + st.date + '"></label><em>' + esc(PE.appDateHelp) + '</em></div>';
  h += st.people.map((p, i) => {
   const name = pr ? PE.principal : nb ? fillText(PE.baby, { n: i + 1 }) : fillText(PE.applicant, { n: i + 1 });
   const age = p.dob ? R.completedAge(p.dob, st.date) : (p.age === '' ? null : Number(p.age));
   const seg = (field, val, label) => '<button type="button" class="fvc-seg' + (p[field] === val ? ' on' : '') + '" data-pf="' + field + '" data-pi="' + i + '" data-v="' + val + '">' + (p[field] === val ? ico('check', 13) : '') + esc(label) + '</button>';
   let c = '<div class="fvc-pc"><div class="fvc-pch"><b>' + esc(name) + '</b>' + (!pr && st.people.length > 1 ? '<button type="button" class="fvc-rm" data-rm="' + i + '">' + ico('x', 13) + esc(PE.remove) + '</button>' : '') + '</div>';
   if (!nb) c += '<div class="fvc-dob"><label><small>' + esc(PE.dob) + '</small><input type="date" data-pin="dob" data-pi="' + i + '" value="' + esc(p.dob) + '" max="' + st.date + '"></label><label class="age"><small>' + esc(PE.orAge) + '</small><input type="number" inputmode="numeric" min="0" max="120" data-pin="age" data-pi="' + i + '" value="' + esc(p.age) + '" placeholder="' + esc(PE.agePlaceholder) + '"' + (p.dob ? ' disabled' : '') + '></label></div>' + (p.dob && age != null ? '<p class="fvc-ageis">' + esc(fillText(PE.ageIs, { age })) + '</p>' : '');
   if (!renewal) c += '<div class="fvc-fld"><small>' + esc(nb ? PE.born : pr ? PE.whereSelf : PE.where) + '</small><div class="fvc-segs">' + seg('location', 'inside', nb ? PE.bornInside : PE.inside) + seg('location', 'outside', nb ? PE.bornOutside : PE.outside) + '</div></div>';
   if (nb) c += '<div class="fvc-fld"><small>' + esc(fillText(PE.attestation, { amount: attFee != null ? fmtA(attFee) : '' })) + '</small><div class="fvc-segs">' + seg('attest', true, PE.attestationNeeded) + seg('attest', false, PE.attestationDone) + '</div></div>';
   if (!nb) c += '<div class="fvc-fld"><small>' + esc(PE.medical) + '</small>' + (age == null ? '<span class="fvc-muted">' + esc(PE.medicalNeedsAge) + '</span>' : age < 18 ? '<span class="fvc-muted">' + esc(PE.medicalUnder18) + '</span>' : '<div class="fvc-segs">' + seg('medical', 'normal', PE.medicalNormal + ' · ' + P.aedAmount(P.rateAed(pc, 'medical_normal') || 0)) + seg('medical', 'vip', PE.medicalVip + ' · ' + P.aedAmount(P.rateAed(pc, 'medical_vip') || 0)) + '</div>') + '</div>';
   return c + '</div>';
  }).join('');
  const r = P.runEstimate(input()); let miss = '';
  if (r.status === 'incomplete') { const who = r.applicant != null ? (pr ? PE.principal : nb ? fillText(PE.baby, { n: r.applicant + 1 }) : fillText(PE.applicant, { n: r.applicant + 1 })) : ''; miss = PE.missing[r.reason] ? fillText(PE.missing[r.reason], { who }) : ''; }
  h += (!pr && st.people.length < 12 ? '<button type="button" class="fvc-add" data-act="add">' + ico('plus', 15) + esc(nb ? PE.addBaby : PE.add) + '</button>' : '') + (miss ? '<p class="fvc-miss">' + esc(miss) + '</p>' : '') + '<button type="button" class="fvc-go" data-act="people"' + (r.status === 'incomplete' ? ' disabled' : '') + '><span>' + esc(PE.continue) + '</span>' + ico('arrow', 16) + '</button>';
  return h;
 }
 function quoteHTML(reason){ const q = RC.quotes[reason] || RC.quotes.unknown_category;
  const msg = [RC.whatsapp.intro, RC.whatsapp.category + ': ' + (category() ? RC.categories[category()] : routeText(st.route)), st.emirate ? RC.whatsapp.emirate + ': ' + emirateText(st.emirate) : '', RC.whatsapp.quote + ': ' + RC.whatsapp.quoteValue].filter(Boolean).join('\n');
  return '<div class="fvc-quote"><span class="fvc-oi">' + ico('wa', 22) + '</span><h4>' + esc(q.title) + '</h4><p>' + esc(q.text) + '</p><a class="fvc-wa" target="_blank" rel="noopener" href="' + esc(waLink(msg)) + '">' + ico('wa', 18) + '<span>' + esc(RC.quotes.button) + '</span></a><div class="fvc-acts2"><button type="button" class="fvc-b ed" data-act="edit">' + ico('edit', 15) + '<span>' + esc(RC.result.edit) + '</span></button><button type="button" class="fvc-b" data-act="restart">' + ico('redo', 15) + '<span>' + esc(RC.result.restart) + '</span></button></div></div>';
 }
 const appName = (i, nb) => isPrincipal() ? PE.principal : nb ? fillText(PE.baby, { n: i + 1 }) : fillText(PE.applicant, { n: i + 1 });
 function resultHTML(r){
  const years = R.CATEGORIES[r.priceCategory].validityYears, nb = R.CATEGORIES[r.priceCategory].applicant === 'newborn';
  const line = (code, fils) => '<div class="fvc-l"><span>' + ico(LICON[code] || 'check', 15) + esc(L[code]) + '</span><b class="notranslate">' + esc(R.aedFils(fils)) + '</b></div>';
  let t = '<div class="fvc-tbl">';
  r.applicants.forEach((ap, i) => { const meta = [ap.age != null ? fillText(RR.age, { age: ap.age }) : RC.bands[ap.ageBand], ap.location === 'inside' ? RR.inside : ap.location === 'outside' ? RR.outside : ''].filter(Boolean).join(' · ');
   t += '<div class="fvc-gh"><b>' + esc(appName(i, nb)) + '</b><span>' + esc(meta) + '</span></div>' + ap.lines.map(l => line(l.code, l.fils)).join('') + (r.applicants.length > 1 ? '<div class="fvc-l sub"><span>' + esc(RR.subtotal) + '</span><b class="notranslate">' + esc(R.aedFils(ap.subtotalFils)) + '</b></div>' : ''); });
  if (r.sponsorFileCharged) t += '<div class="fvc-gh"><b>' + esc(RR.sponsorTitle) + '</b></div>' + line('sponsor_file', r.sponsorFileFils);
  t += '<div class="fvc-tot"><span>' + esc(RR.government) + '</span><b class="notranslate">' + esc(R.aedFils(r.governmentFils)) + '</b></div></div>';
  if (r.depositFils > 0) { const per = r.applicants.find(a => a.depositFils > 0).depositFils;
   t += '<div class="fvc-box"><span class="fvc-bh">' + esc(RR.depositTitle) + '</span><div class="fvc-l"><span>' + ico('wallet', 15) + esc(fillText(RR.depositLine, { n: r.applicants.filter(a => a.depositFils > 0).length, amount: R.aedFils(per) })) + '</span><b class="notranslate">' + esc(R.aedFils(r.depositFils)) + '</b></div><div class="fvc-l known"><span>' + esc(RR.known) + '</span><b class="notranslate">' + esc(R.aedFils(r.knownBeforeQuotesFils)) + '</b></div></div>'; }
  t += '<div class="fvc-box"><span class="fvc-bh">' + esc(RR.pendingTitle) + '</span><div class="fvc-l"><span>' + esc(RR.insurance) + '</span><em>' + esc(RR.insuranceValue) + '</em></div><div class="fvc-l"><span>' + esc(RR.service) + '</span><em>' + esc(RR.serviceValue) + '</em></div></div>';
  const notes = r.flags.map(f => RC.notes[f]).filter(Boolean).concat(RR.wording);
  return '<div class="fvc-res"><span class="fvc-stepn">' + esc(RR.label) + '</span><h4>' + esc(RC.categories[r.category]) + '</h4><p class="fvc-sub">' + [emirateText(r.emirate), r.application === 'renewal' ? RR.renewal : RR.newApp, fillText(RR.years, { years })].map(esc).join(' · ') + '</p>' + t + notesBox(notes) + '<p class="fvc-src">' + esc(fillText(RR.source, { date: FVDATA.fees.residency.residencySheetDate })) + '</p>' + resActs(waMsg(r), RR.whatsappButton) + '</div>';
 }
 function waMsg(r){
  const W = RC.whatsapp, nb = R.CATEGORIES[r.priceCategory].applicant === 'newborn', cat = R.CATEGORIES[r.priceCategory];
  const Lm = [W.intro, W.emirate + ': ' + emirateText(r.emirate), W.category + ': ' + RC.categories[r.category], W.application + ': ' + (r.application === 'renewal' ? RR.renewal : RR.newApp), W.people + ': ' + r.applicants.length, W.date + ': ' + st.date];
  r.applicants.forEach((ap, i) => { const bits = [ap.age != null ? fillText(RR.age, { age: ap.age }) : RC.bands[ap.ageBand]]; if (ap.location !== 'not_applicable') bits.push(ap.location === 'inside' ? RR.inside : RR.outside);
   bits.push(nb ? fillText(W.attestation, { choice: ap.birthAttestation ? W.attestationYes : W.attestationNo }) : ap.medical === 'not_required' ? W.noMedical : fillText(W.medical, { choice: ap.medical === 'vip' ? PE.medicalVip : PE.medicalNormal }));
   Lm.push(fillText(W.applicant, { n: i + 1 }) + ': ' + bits.join(', ')); });
  Lm.push(W.sponsorFile + ': ' + (cat.fees.indexOf('sponsor_file') >= 0 ? (r.sponsorFileCharged ? W.fileRequired : W.fileExists) : nb ? (st.file ? W.fileReview : W.fileExists) : W.notAsked));
  Lm.push(W.deposit + ': ' + (cat.fees.indexOf('dependent_deposit') >= 0 ? (r.depositFils > 0 ? fillText(W.depositYes, { amount: R.aedFils(r.depositFils) }) : W.depositNo) : W.notAsked));
  Lm.push(W.estimate + ': ' + R.aedFils(r.governmentFils), '', W.ending);
  return Lm.join('\n');
 }
 let wasDone = false, touched = false;
 function render(){
  const ord = order(), cur = current(), rd = routeDef();
  if (!cur && ((rd && rd.dubaiOnly) || (st.emirate === 'dubai' && cfg.dubai && rd && rd.dubai))) return toDubai();
  inDubai = false;
  const r = cur ? null : P.runEstimate(input());
  const done = ord.filter(k => answered(k) && k !== cur).length;
  const chips = ord.filter(k => k !== cur && answered(k)).map(k => ({ k, t: answerText(k) }));
  let body;
  if (cur) body = stepHead(ord.indexOf(cur) + 1, ord.length, { title: titleOf(cur), help: cur === 'route' ? text.routeHelp : cur === 'people' ? (isPrincipal() ? PE.principalHelp : isNewbornCat() ? PE.newbornHelp : PE.help) : cur === 'file' ? (isNewbornCat() ? Q.fileNewborn : Q.file).help : cur === 'deposit' ? (st.app === 'renewal' ? Q.depositRenewal : Q.deposit).help : Q[cur].help }) + stepBody(cur);
  else if (st.emirate === 'dubai') body = quoteHTML('dubai');
  else if (r.status === 'quote') body = quoteHTML(r.reason);
  else body = resultHTML(r);
  host.innerHTML = frameHTML({ title: text.title, badge: text.badge || RC.steps.live, close: opts.onClose, pct: Math.round((cur ? done : ord.length) / ord.length * 100), chips, body, back: cur && ord.indexOf(cur) > 0 ? 1 : 0, consultText: text.consultText, consultLink: text.consultLink, consultMsg });
  if (!cur && !wasDone && touched) resultModal({ title: text.title, badge: text.badge || RC.steps.live, body, consultText: text.consultText, consultLink: text.consultLink, consultMsg, handler: onRes });
  wasDone = !cur;
 }
 function toDubai(){
  inDubai = true;
  const rd = routeDef(), detail = Object.assign({}, rd.dubai || {});
  if (cfg.dubai === 'family') { if (st.newborn) detail.relative = 'newborn'; else if (initial && initial.relative) detail.relative = initial.relative; if (st.app) detail.app = st.app === 'renewal' ? 'renew' : 'new'; }
  const pre = []; if (cfg.routes.length > 1) pre.push({ k: 'route', t: routeText(st.route), pre: 1 }); if (!rd.dubaiOnly) pre.push({ k: 'emirate', t: emirateText('dubai'), pre: 1 });
  StepCalc(host, M.dubai[cfg.dubai], detail, Object.assign({}, opts, { preChips: pre, onLeave: k => { if (k === 'route' || rd.dubaiOnly) { st.route = cfg.routes.length > 1 ? undefined : st.route; st.emirate = undefined; } else st.emirate = undefined; st.editing = null; host.replaceWith(host = host.cloneNode(false)); bind(); render(); } }));
 }
 function bind(){
 host.addEventListener('click', onRes); bindTail();
 }
 function onRes(ev){
  if (inDubai) return;
  const t = ev.target.closest('button'); if (!t) return;
  const inModal = FVC_MODAL && FVC_MODAL.contains(t);
  if (!inModal && !host.contains(t)) return;
  touched = true;
  if (inModal && (t.dataset.act === 'edit' || t.dataset.act === 'restart')) closeResultModal();
  if (t.dataset.k) { const k = t.dataset.k, v = t.dataset.id;
   if (k === 'route') { if (st.route !== v) { st.emirate = undefined; st.file = undefined; st.deposit = undefined; st.peopleOk = false; } st.route = v; }
   else if (k === 'emirate') st.emirate = v;
   else if (k === 'app') { if (st.app !== v) { st.file = undefined; st.deposit = undefined; st.peopleOk = false; } st.app = v; if (isPrincipal()) st.people = st.people.slice(0, 1); }
   else if (k === 'file') st.file = v === 'true';
   else if (k === 'deposit') st.deposit = v === 'true';
   st.editing = null; render(); top(); return; }
  if (t.dataset.pf) { const p = st.people[+t.dataset.pi], f = t.dataset.pf; p[f] = f === 'attest' ? t.dataset.v === 'true' : t.dataset.v; st.peopleOk = false; render(); return; }
  if (t.dataset.rm) { st.people.splice(+t.dataset.rm, 1); render(); return; }
  if (t.dataset.edit) { st.editing = t.dataset.edit; if (st.editing === 'people') st.peopleOk = false; render(); top(); return; }
  const act = t.dataset.act;
  if (act === 'close') opts.onClose();
  else if (act === 'add') { st.people.push(blank()); render(); }
  else if (act === 'people') { st.peopleOk = true; st.editing = null; render(); top(); }
  else if (act === 'back') { const ord = order(), i = ord.indexOf(current()); st.editing = i > 0 ? ord[i - 1] : null; if (st.editing === 'people') st.peopleOk = false; render(); }
  else if (act === 'edit') { const ord = order(); st.editing = ord[ord.length - 1]; if (st.editing === 'people') st.peopleOk = false; render(); }
  else if (act === 'restart') { fresh(); render(); top(); }
  else if (act === 'pdf' || act === 'share' || act === 'copy') { const r = P.runEstimate(input()); if (r.status !== 'ok') return; const msg = waMsg(r);
   if (act === 'copy') copyText(msg, t); else if (act === 'share') shareText(RC.categories[r.category], msg, t);
   else { const nb = R.CATEGORIES[r.priceCategory].applicant === 'newborn';
    const groups = r.applicants.map((ap, i) => ({ title: appName(i, nb) + (ap.age != null ? ' (' + fillText(RR.age, { age: ap.age }) + ')' : ''), count: 1, lines: ap.lines.map(l => ({ name: L[l.code], text: R.aedFils(l.fils) })) })).concat(r.sponsorFileCharged ? [{ title: RR.sponsorTitle, count: 1, lines: [{ name: L.sponsor_file, text: R.aedFils(r.sponsorFileFils) }] }] : []);
    printReceipt({ title: RC.categories[r.category] + ' · ' + emirateText(r.emirate), summary: [fillText(RR.years, { years: R.CATEGORIES[r.priceCategory].validityYears }), r.application === 'renewal' ? RR.renewal : RR.newApp], groups, totalLabel: RR.government, totalText: R.aedFils(r.governmentFils), extra: r.depositFils > 0 ? '<p>' + esc(RR.depositTitle) + ': ' + esc(R.aedFils(r.depositFils)) + '</p>' : '', notes: r.flags.map(f => RC.notes[f]).filter(Boolean).concat(RR.wording), notIncluded: [RR.insurance + ': ' + RR.insuranceValue, RR.service + ': ' + RR.serviceValue], notIncludedTitle: RR.pendingTitle }); } }
 }
 function bindTail(){
 let tmr;
 host.addEventListener('input', ev => { if (inDubai) return; const t = ev.target; if (!t.dataset || t.dataset.pin !== 'age') return;
  st.people[+t.dataset.pi].age = t.value; st.peopleOk = false;
  clearTimeout(tmr); tmr = setTimeout(() => { const i = t.dataset.pi, pos = t.value.length; render(); const n = host.querySelector('input[data-pin="age"][data-pi="' + i + '"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } }, 350); });
 host.addEventListener('change', ev => { if (inDubai) return; const t = ev.target; if (!t.dataset || !t.dataset.pin || t.dataset.pin === 'age') return;
  if (t.dataset.pin === 'date') st.date = t.value || R.dubaiToday();
  else { const p = st.people[+t.dataset.pi]; p.dob = t.value; if (t.value) p.age = ''; }
  st.peopleOk = false; render(); });
 }
 function top(){ const b = host.querySelector('.fvc-body'); if (b) b.scrollTop = 0; if (opts.noScroll) return; const rr = host.getBoundingClientRect(); if (rr.top < 0) host.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
 fresh(); bind(); render();
 return {};
}
