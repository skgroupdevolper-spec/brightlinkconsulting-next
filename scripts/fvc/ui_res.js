/* ---------------------------------------------------------------- residency calculator (other emirates, Dubai handed to the Dubai models) */
function ResCalc(host, cfgId, initial, opts){
 opts = opts || {};
 const cfg = M.resPages.configs[cfgId], P = M.resPages, R = M.res, Q = RC.questions, PE = RC.people;
 const text = cfg.text;
 const consultMsg = text.consultMessage || ct.messages.family.consult;
 let st, dubaiHost = null;
 function fresh(){
  const pr = cfg.preset(initial || {});
  const route = pr.route || (cfg.routes.length === 1 ? cfg.routes[0].id : undefined);
  const n = pr.cards || 1;
  st = { route, presetRoute: !!pr.route || cfg.routes.length === 1, newborn: !!pr.newborn || cfgId === 'newborn', emirate: undefined, app: pr.app, file: undefined, deposit: undefined, people: [], peopleOk: false, editing: null, date: R.dubaiToday() };
  for (let i = 0; i < n; i++) st.people.push(blank());
 }
 const blank = () => ({ dob: '', age: '', location: undefined, medical: undefined, attest: true });
 const routeDef = () => cfg.routes.find(r => r.id === st.route);
 const category = () => P.routeCategory(routeDef(), st.newborn);
 const catDef = () => category() ? R.CATEGORIES[category()] : null;
 const isNewbornCat = () => { const c = catDef(); return c && c.applicant === 'newborn' && st.app !== 'renewal'; };
 const isPrincipal = () => { const c = catDef(); return c && c.applicant === 'principal'; };
 function order(){
  const q = [];
  if (!st.presetRoute || cfg.routes.length > 1) q.push('route');
  const r = routeDef();
  if (r && r.dubaiOnly) return q;
  q.push('emirate');
  if (st.emirate === 'dubai') return q;
  q.push('app');
  const c = catDef();
  if (c) {
   const priceCat = st.app === 'renewal' && c.renewal !== 'manual_quote' ? R.CATEGORIES[c.renewal] : c;
   if (priceCat.fees.indexOf('sponsor_file') >= 0 || (priceCat.applicant === 'newborn')) q.push('file');
   if (priceCat.fees.indexOf('dependent_deposit') >= 0) q.push('deposit');
  }
  q.push('people');
  return q;
 }
 const answered = k => k === 'route' ? !!st.route : k === 'emirate' ? !!st.emirate : k === 'app' ? !!st.app : k === 'file' ? st.file !== undefined : k === 'deposit' ? st.deposit !== undefined : k === 'people' ? st.peopleOk : false;
 const current = () => st.editing || order().find(k => !answered(k)) || null;
 function input(){
  return { emirate: st.emirate, category: category(), application: st.app, applicationDate: st.date, sponsorFileRequired: st.file, depositRequired: st.deposit,
   applicants: st.people.map(p => ({ dob: p.dob || undefined, age: p.dob ? undefined : (p.age === '' ? undefined : Number(p.age)), location: p.location, medical: p.medical, birthAttestation: p.attest })) };
 }
 const routeText = id => { const o = (text.routes || []).find(o => o.id === id); return o ? o.label : id; };
 const emirateText = id => RC.emirates[id] || id;
 function routeFrom(r){
  if (cfgId === 'golden') return P.goldenRouteFrom(r.id) != null ? P.goldenRouteFrom(r.id) : (r.dubai ? P.dubaiFromAed('golden', r.dubai) : null);
  const cat = P.routeCategory(r, st.newborn); return cat ? P.fromAed(cat, R.CATEGORIES[cat].applicant === 'principal' ? true : undefined) : null;
 }
 function opt(k, id, label, note, extra){ const on = st[k] === id || (k === 'file' && st.file === id) || (k === 'deposit' && st.deposit === id);
  return '<button type="button" class="fvc-opt' + (extra && extra.big ? ' big' : '') + (on ? ' on' : '') + '" data-k="' + k + '" data-id="' + esc(String(id)) + '">' + (extra && extra.icon ? '<span class="fvc-oi">' + ico(extra.icon, 22) + '</span>' : '') + '<span class="fvc-ot"><b>' + esc(label) + (extra && extra.tag ? ' <em class="fvc-tag">' + esc(extra.tag) + '</em>' : '') + '</b>' + (note ? '<small>' + esc(note) + '</small>' : '') + '</span>' + (extra && extra.price ? '<span class="fvc-from">' + esc(RC.steps.from) + ' <b>' + esc(extra.price) + '</b></span>' : '') + '<span class="fvc-ck">' + ico('check', 14) + '</span></button>'; }
 function step(k){
  const sponsorFee = () => { const c = category(); return c ? P.rateAed(c, 'sponsor_file') : null; };
  const depFee = () => { const c = category(); return c ? P.rateAed(c, 'dependent_deposit') : null; };
  if (k === 'route') return { title: text.routeTitle, help: text.routeHelp, body: '<div class="fvc-opts first">' + cfg.routes.map(r => { const f = routeFrom(r); const o = (text.routes || []).find(o => o.id === r.id) || { label: r.id };
   return opt('route', r.id, o.label, o.note, { big: true, icon: r.icon, price: f != null ? P.aedAmount(f).replace(/\.00$/, '') : '' }); }).join('') + '</div>' };
  if (k === 'emirate') return { title: Q.emirate.title, help: Q.emirate.help, body: '<div class="fvc-opts em">' + R.EMIRATES.map(id => { let note = '';
   if (id === 'dubai') { const df = cfg.dubai && routeDef() && routeDef().dubai ? P.dubaiFromAed(cfg.dubai, Object.assign({}, routeDef().dubai, st.newborn && cfg.dubai === 'family' ? { relative: 'newborn' } : {})) : null; note = cfg.dubai ? (df ? fillText(Q.emirate.dubaiFromNote, { amount: aed(df) }) : '') : Q.emirate.dubaiNote; }
   else { const c = catDef(); if (c && c.scope !== 'all_except_dubai' && c.scope !== id) note = RC.steps.quoteTag; else if (category()) { const f = P.fromAed(category(), isPrincipal() ? true : undefined); if (f != null) note = RC.steps.from + ' ' + P.aedAmount(f); } }
   return opt('emirate', id, emirateText(id), note, { icon: 'pin' }); }).join('') + '</div>' };
  if (k === 'app') return { title: Q.app.title, help: Q.app.help, body: '<div class="fvc-opts">' + opt('app', 'new', Q.app.newLabel, Q.app.newNote) + opt('app', 'renewal', Q.app.renewLabel, isPrincipal() ? Q.app.principalRenewNote : Q.app.renewNote) + '</div>' };
  if (k === 'file') { const nb = isNewbornCat(); const q = nb ? Q.fileNewborn : Q.file; const f = sponsorFee();
   return { title: q.title, help: q.help, body: '<div class="fvc-opts">' + opt('file', 'false', q.existsLabel, q.existsNote) + opt('file', 'true', q.requiredLabel, nb ? q.requiredNote : fillText(q.requiredNote, { amount: f != null ? P.aedAmount(f) : '' })) + '</div>' }; }
  if (k === 'deposit') { const q = st.app === 'renewal' ? Q.depositRenewal : Q.deposit; const f = depFee();
   return { title: q.title, help: q.help, body: '<div class="fvc-opts">' + opt('deposit', 'true', q.yesLabel, fillText(q.yesNote, { amount: f != null ? P.aedAmount(f) : '' })) + opt('deposit', 'false', q.noLabel, q.noNote) + '</div>' }; }
  if (k === 'people') return peopleStep();
 }
 function peopleStep(){
  const nb = isNewbornCat(), pr = isPrincipal(), renewal = st.app === 'renewal';
  const title = pr ? PE.principalTitle : nb ? PE.newbornTitle : PE.title, help = pr ? PE.principalHelp : nb ? PE.newbornHelp : PE.help;
  const attFee = nb ? P.rateAed(category(), 'birth_attestation') : null;
  const cards = st.people.map((p, i) => {
   const name = pr ? PE.principal : nb ? fillText(PE.baby, { n: i + 1 }) : fillText(PE.applicant, { n: i + 1 });
   const age = p.dob ? R.completedAge(p.dob, st.date) : (p.age === '' ? null : Number(p.age));
   const seg = (field, val, label) => '<button type="button" class="fvc-seg' + (p[field] === val ? ' on' : '') + '" data-pf="' + field + '" data-pi="' + i + '" data-v="' + val + '">' + esc(label) + '</button>';
   let h = '<div class="fvc-pc"><div class="fvc-pch"><b>' + esc(name) + '</b>' + (!pr && st.people.length > 1 ? '<button type="button" class="fvc-rm" data-rm="' + i + '">' + ico('x', 14) + esc(PE.remove) + '</button>' : '') + '</div>';
   if (!nb) h += '<div class="fvc-row"><label><small>' + esc(PE.dob) + '</small><input type="date" data-pin="dob" data-pi="' + i + '" value="' + esc(p.dob) + '" max="' + st.date + '"></label><span class="fvc-or">' + esc(PE.orAge) + '</span><label class="age"><small>' + esc(PE.agePlaceholder) + '</small><input type="number" inputmode="numeric" min="0" max="120" data-pin="age" data-pi="' + i + '" value="' + esc(p.age) + '" placeholder="' + esc(PE.agePlaceholder) + '"' + (p.dob ? ' disabled' : '') + '></label></div>' + (age != null ? '<p class="fvc-ageis">' + esc(fillText(PE.ageIs, { age })) + '</p>' : '');
   if (!renewal) h += '<div class="fvc-row"><small>' + esc(nb ? PE.born : pr ? PE.whereSelf : PE.where) + '</small><div class="fvc-segs">' + seg('location', 'inside', nb ? PE.bornInside : PE.inside) + seg('location', 'outside', nb ? PE.bornOutside : PE.outside) + '</div></div>';
   if (nb) h += '<div class="fvc-row"><small>' + esc(fillText(PE.attestation, { amount: attFee != null ? P.aedAmount(attFee) : '' })) + '</small><div class="fvc-segs">' + seg('attest', true, PE.attestationNeeded) + seg('attest', false, PE.attestationDone) + '</div></div>';
   if (!nb) h += '<div class="fvc-row"><small>' + esc(PE.medical) + '</small>' + (age == null ? '<span class="fvc-muted">' + esc(PE.medicalNeedsAge) + '</span>' : age < 18 ? '<span class="fvc-muted">' + esc(PE.medicalUnder18) + '</span>' : '<div class="fvc-segs">' + seg('medical', 'normal', PE.medicalNormal + ' · ' + P.aedAmount(P.rateAed(category() && st.app === 'renewal' ? (catDef().renewal !== 'manual_quote' ? catDef().renewal : category()) : category(), 'medical_normal') || 0)) + seg('medical', 'vip', PE.medicalVip + ' · ' + P.aedAmount(P.rateAed(category() && st.app === 'renewal' ? (catDef().renewal !== 'manual_quote' ? catDef().renewal : category()) : category(), 'medical_vip') || 0)) + '</div>') + '</div>';
   return h + '</div>';
  }).join('');
  const r = P.runEstimate(input()); let miss = '';
  if (r.status === 'incomplete') { const who = r.applicant != null ? (pr ? PE.principal : nb ? fillText(PE.baby, { n: r.applicant + 1 }) : fillText(PE.applicant, { n: r.applicant + 1 })) : ''; miss = PE.missing[r.reason] ? fillText(PE.missing[r.reason], { who }) : ''; }
  const body = cards + (!pr && st.people.length < 12 ? '<button type="button" class="fvc-add" data-act="add">' + ico('plus', 15) + esc(nb ? PE.addBaby : PE.add) + '</button>' : '') + '<label class="fvc-date"><small>' + esc(PE.appDate) + '</small><input type="date" data-pin="date" value="' + st.date + '"><em>' + esc(PE.appDateHelp) + '</em></label>' + (miss ? '<p class="fvc-miss">' + esc(miss) + '</p>' : '') + '<button type="button" class="fvc-go" data-act="people"' + (r.status === 'incomplete' ? ' disabled' : '') + '>' + esc(PE.continue) + '</button>';
  return { title, help, body };
 }
 function answerText(k){
  if (k === 'route') return routeText(st.route);
  if (k === 'emirate') return emirateText(st.emirate);
  if (k === 'app') return st.app === 'renewal' ? Q.app.renewLabel : Q.app.newLabel;
  if (k === 'file') { const q = isNewbornCat() ? Q.fileNewborn : Q.file; return st.file ? q.requiredLabel : q.existsLabel; }
  if (k === 'deposit') { const q = st.app === 'renewal' ? Q.depositRenewal : Q.deposit; return st.deposit ? q.yesLabel : q.noLabel; }
  if (k === 'people') return st.people.length === 1 ? RC.steps.oneApplicant : fillText(RC.steps.peopleCount, { n: st.people.length });
 }
 const titleOf = k => k === 'route' ? text.routeTitle : k === 'people' ? peopleStep().title : (k === 'file' ? (isNewbornCat() ? Q.fileNewborn : Q.file).title : k === 'deposit' ? (st.app === 'renewal' ? Q.depositRenewal : Q.deposit).title : Q[k].title);
 function quoteHTML(reason){ const q = RC.quotes[reason] || RC.quotes.unknown_category;
  const msg = [RC.whatsapp.intro, RC.whatsapp.category + ': ' + (category() ? RC.categories[category()] : routeText(st.route)), st.emirate ? RC.whatsapp.emirate + ': ' + emirateText(st.emirate) : '', RC.whatsapp.quote + ': ' + RC.whatsapp.quoteValue].filter(Boolean).join('\n');
  return '<div class="fvc-quote"><span class="fvc-oi">' + ico('wa', 22) + '</span><h4>' + esc(q.title) + '</h4><p>' + esc(q.text) + '</p><a class="fvc-wa" target="_blank" rel="noopener" href="' + esc(waLink(msg)) + '">' + ico('wa') + '<span>' + esc(RC.quotes.button) + '</span></a></div>';
 }
 const L = RC.lines, RR = RC.result;
 function resultHTML(r){
  const years = R.CATEGORIES[r.priceCategory].validityYears;
  const chips = [emirateText(r.emirate), RC.categories[r.category], fillText(RR.years, { years }), r.application === 'renewal' ? RR.renewal : RR.newApp];
  const nb = R.CATEGORIES[r.priceCategory].applicant === 'newborn', pr = isPrincipal();
  const apps = r.applicants.map((ap, i) => { const name = pr ? PE.principal : nb ? fillText(PE.baby, { n: i + 1 }) : fillText(PE.applicant, { n: i + 1 });
   const meta = [ap.age != null ? fillText(RR.age, { age: ap.age }) : RC.bands[ap.ageBand], ap.location === 'inside' ? RR.inside : ap.location === 'outside' ? RR.outside : ''].filter(Boolean).join(' · ');
   return '<div class="fvc-g"><div class="fvc-gh"><b>' + esc(name) + '</b><span>' + esc(meta) + '</span></div>' + ap.lines.map(l => '<div class="fvc-l"><span>' + esc(L[l.code]) + '</span><b>' + esc(R.aedFils(l.fils)) + '</b></div>').join('') + '<div class="fvc-l sub"><span>' + esc(RR.subtotal) + '</span><b>' + esc(R.aedFils(ap.subtotalFils)) + '</b></div></div>'; }).join('');
  const sponsor = r.sponsorFileCharged ? '<div class="fvc-g"><div class="fvc-gh"><b>' + esc(RR.sponsorTitle) + '</b></div><div class="fvc-l"><span>' + esc(L.sponsor_file) + '</span><b>' + esc(R.aedFils(r.sponsorFileFils)) + '</b></div></div>' : '';
  const dep = r.depositFils > 0 ? '<div class="fvc-g dep"><div class="fvc-gh"><b>' + esc(RR.depositTitle) + '</b></div><div class="fvc-l"><span>' + esc(fillText(RR.depositLine, { n: r.applicants.filter(a => a.depositFils > 0).length, amount: R.aedFils(r.applicants.find(a => a.depositFils > 0).depositFils) })) + '</span><b>' + esc(R.aedFils(r.depositFils)) + '</b></div></div>' : '';
  const notes = r.flags.map(f => RC.notes[f]).filter(Boolean);
  return '<div class="fvc-res"><div class="fvc-rh"><span class="fvc-kick">' + esc(RR.label) + '</span><h4>' + esc(RC.categories[r.category]) + '</h4><div class="fvc-chips">' + chips.map(s => '<span>' + esc(s) + '</span>').join('') + '</div></div>' + sponsor + apps + '<div class="fvc-tot"><span>' + esc(RR.government) + '</span><b>' + esc(R.aedFils(r.governmentFils)) + '</b></div>' + dep + (r.depositFils > 0 ? '<div class="fvc-l known"><span>' + esc(RR.known) + '</span><b>' + esc(R.aedFils(r.knownBeforeQuotesFils)) + '</b></div>' : '') + '<div class="fvc-pend"><b>' + esc(RR.pendingTitle) + '</b><div class="fvc-l"><span>' + esc(RR.insurance) + '</span><em>' + esc(RR.insuranceValue) + '</em></div><div class="fvc-l"><span>' + esc(RR.service) + '</span><em>' + esc(RR.serviceValue) + '</em></div></div>' + '<ul class="fvc-notes">' + notes.concat(RR.wording).map(n => '<li>' + esc(n) + '</li>').join('') + '</ul><p class="fvc-src">' + esc(fillText(RR.source, { date: fee('residencySheetDate') || FVDATA.fees.residency.residencySheetDate })) + '</p>' + actionsHTML(waMsg(r)).replace(esc(SC.sendQuote), esc(RR.whatsappButton)) + '</div>';
 }
 function waMsg(r){
  const W = RC.whatsapp, nb = R.CATEGORIES[r.priceCategory].applicant === 'newborn';
  const Lm = [W.intro, W.emirate + ': ' + emirateText(r.emirate), W.category + ': ' + RC.categories[r.category], W.application + ': ' + (r.application === 'renewal' ? RR.renewal : RR.newApp), W.people + ': ' + r.applicants.length, W.date + ': ' + st.date];
  r.applicants.forEach((ap, i) => { const bits = [ap.age != null ? fillText(RR.age, { age: ap.age }) : RC.bands[ap.ageBand]]; if (ap.location !== 'not_applicable') bits.push(ap.location === 'inside' ? RR.inside : RR.outside);
   if (!nb) bits.push(ap.medical === 'not_required' ? W.noMedical : fillText(W.medical, { choice: ap.medical === 'vip' ? PE.medicalVip : PE.medicalNormal }));
   else bits.push(fillText(W.attestation, { choice: ap.birthAttestation ? W.attestationYes : W.attestationNo }));
   Lm.push(fillText(W.applicant, { n: i + 1 }) + ': ' + bits.join(', ')); });
  const cat = R.CATEGORIES[r.priceCategory];
  Lm.push(W.sponsorFile + ': ' + (cat.fees.indexOf('sponsor_file') >= 0 ? (r.sponsorFileCharged ? W.fileRequired : W.fileExists) : nb ? (st.file ? W.fileReview : W.fileExists) : W.notAsked));
  Lm.push(W.deposit + ': ' + (cat.fees.indexOf('dependent_deposit') >= 0 ? (r.depositFils > 0 ? fillText(W.depositYes, { amount: R.aedFils(r.depositFils) }) : W.depositNo) : W.notAsked));
  Lm.push(W.estimate + ': ' + R.aedFils(r.governmentFils), '', W.ending);
  return Lm.join('\n');
 }
 function render(){
  if (dubaiHost) return;
  const ord = order(), cur = current();
  const r = cur ? null : P.runEstimate(input());
  const stepN = cur ? ord.indexOf(cur) + 1 : ord.length, done = ord.filter(k => answered(k) && k !== cur).length;
  let h = '<div class="fvc-head"><div><span class="fvc-badge"><i></i>' + esc(text.badge || RC.steps.live) + '</span><h3>' + esc(text.title) + '</h3></div><span class="fvc-stepof">' + esc(fillText(RC.steps.stepOf, { n: stepN, total: ord.length })) + '</span></div><div class="fvc-bar"><i style="width:' + Math.round((cur ? done : ord.length) / ord.length * 100) + '%"></i></div>';
  const ans = ord.filter(k => k !== cur && answered(k) && !(k === 'route' && st.presetRoute && cfg.routes.length === 1));
  if (ans.length) h += '<div class="fvc-ans">' + ans.map(k => '<button type="button" class="fvc-chip" data-edit="' + k + '" title="' + esc(RC.steps.changeAnswer) + '"><small>' + esc(titleOf(k)) + '</small><b>' + esc(answerText(k)) + '</b>' + ico('edit', 13) + '</button>').join('') + '</div>';
  const rd = routeDef();
  if (cur) { const s = step(cur); h += '<div class="fvc-q" data-key="' + cur + '"><h4>' + esc(s.title) + '</h4>' + (s.help ? '<p>' + esc(s.help) + '</p>' : '') + s.body + (ord.indexOf(cur) > 0 ? '<button type="button" class="fvc-back" data-act="back">' + ico('back', 14) + esc(RC.steps.back) + '</button>' : '') + '</div>'; }
  else if (rd && rd.dubaiOnly) { return toDubai(); }
  else if (st.emirate === 'dubai') { if (cfg.dubai && rd && rd.dubai) return toDubai(); h += quoteHTML('dubai'); }
  else if (r.status === 'quote') h += quoteHTML(r.reason);
  else if (r.status === 'ok') h += resultHTML(r);
  h += '<div class="fvc-foot"><span>' + esc(text.footer || '') + '</span>' + (text.consultText ? '<span>' + esc(text.consultText) + ' <a target="_blank" rel="noopener" href="' + esc(waLink(consultMsg)) + '">' + esc(text.consultLink) + '</a></span>' : '') + '</div>';
  host.innerHTML = h;
 }
 function toDubai(){
  const rd = routeDef(); const detail = Object.assign({}, rd.dubai || {});
  if (cfg.dubai === 'family') { if (st.newborn) detail.relative = 'newborn'; const pr = cfg.preset(initial || {}); if (initial && initial.relative) detail.relative = initial.relative; if (st.app) detail.app = st.app === 'renewal' ? 'renew' : 'new'; }
  host.innerHTML = '<div class="fvc-dxb"><button type="button" class="fvc-back" data-act="leave">' + ico('back', 14) + esc(rd.dubaiOnly ? text.routeTitle : Q.emirate.title) + '</button><div class="fvc-dxbh"></div></div>';
  dubaiHost = host.querySelector('.fvc-dxbh');
  StepCalc(dubaiHost, M.dubai[cfg.dubai], detail, opts);
 }
 host.addEventListener('click', ev => {
  const t = ev.target.closest('button'); if (!t || !host.contains(t)) return;
  if (dubaiHost) { if (t.dataset.act === 'leave') { dubaiHost = null; if (routeDef() && routeDef().dubaiOnly) st.route = undefined; else st.emirate = undefined; st.editing = null; render(); } return; }
  if (t.dataset.k) { const k = t.dataset.k, v = t.dataset.id;
   if (k === 'route') { if (st.route !== v) { st.emirate = undefined; st.file = undefined; st.deposit = undefined; st.peopleOk = false; } st.route = v; st.presetRoute = false; }
   else if (k === 'emirate') { st.emirate = v; }
   else if (k === 'app') { if (st.app !== v) { st.file = undefined; st.deposit = undefined; st.peopleOk = false; } st.app = v; if (isPrincipal()) st.people = st.people.slice(0, 1); }
   else if (k === 'file') st.file = v === 'true';
   else if (k === 'deposit') st.deposit = v === 'true';
   st.editing = null; render(); scroll(); return; }
  if (t.dataset.pf) { const p = st.people[+t.dataset.pi]; const f = t.dataset.pf; p[f] = f === 'attest' ? t.dataset.v === 'true' : t.dataset.v; st.peopleOk = false; render(); return; }
  if (t.dataset.rm) { st.people.splice(+t.dataset.rm, 1); render(); return; }
  if (t.dataset.edit) { st.editing = t.dataset.edit; if (st.editing === 'people') st.peopleOk = false; render(); return; }
  const act = t.dataset.act;
  if (act === 'add') { st.people.push(blank()); render(); }
  else if (act === 'people') { st.peopleOk = true; st.editing = null; render(); scroll(); }
  else if (act === 'back') { const ord = order(), i = ord.indexOf(current()); st.editing = i > 0 ? ord[i - 1] : null; if (st.editing === 'people') st.peopleOk = false; render(); }
  else if (act === 'restart') { fresh(); render(); scroll(); }
  else if (act === 'pdf' || act === 'share' || act === 'copy') { const r = P.runEstimate(input()); if (r.status !== 'ok') return; const msg = waMsg(r);
   if (act === 'copy') copyText(msg, t); else if (act === 'share') shareText(RC.categories[r.category], msg, t);
   else { const nb = R.CATEGORIES[r.priceCategory].applicant === 'newborn';
    const groups = (r.sponsorFileCharged ? [{ title: RR.sponsorTitle, count: 1, lines: [{ name: L.sponsor_file, text: R.aedFils(r.sponsorFileFils) }] }] : []).concat(r.applicants.map((ap, i) => ({ title: (isPrincipal() ? PE.principal : nb ? fillText(PE.baby, { n: i + 1 }) : fillText(PE.applicant, { n: i + 1 })) + (ap.age != null ? ' (' + fillText(RR.age, { age: ap.age }) + ')' : ''), count: 1, lines: ap.lines.map(l => ({ name: L[l.code], text: R.aedFils(l.fils) })) })));
    printReceipt({ title: RC.categories[r.category] + ' · ' + emirateText(r.emirate), summary: [fillText(RR.years, { years: R.CATEGORIES[r.priceCategory].validityYears }), r.application === 'renewal' ? RR.renewal : RR.newApp], groups, totalLabel: RR.government, totalText: R.aedFils(r.governmentFils), extra: r.depositFils > 0 ? '<p>' + esc(RR.depositTitle) + ': ' + esc(R.aedFils(r.depositFils)) + '</p>' : '', notes: r.flags.map(f => RC.notes[f]).filter(Boolean).concat(RR.wording), notIncluded: [RR.insurance + ': ' + RR.insuranceValue, RR.service + ': ' + RR.serviceValue], notIncludedTitle: RR.pendingTitle }); } }
 });
 host.addEventListener('change', ev => { const t = ev.target; if (!t.dataset || !t.dataset.pin) return;
  if (t.dataset.pin === 'date') st.date = t.value || R.dubaiToday();
  else { const p = st.people[+t.dataset.pi]; p[t.dataset.pin] = t.value; if (t.dataset.pin === 'dob' && t.value) p.age = ''; }
  st.peopleOk = false; render(); });
 function scroll(){ if (opts.noScroll) return; const r = host.getBoundingClientRect(); if (r.top < 0) host.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
 fresh(); render();
 return {};
}
