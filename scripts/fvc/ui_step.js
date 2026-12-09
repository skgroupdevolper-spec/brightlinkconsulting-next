/* ---------------------------------------------------------------- step calculator (CalcModel) */
function StepCalc(host, model, initial, opts){
 opts = opts || {};
 let a = model.start(initial || {}), peopleOk = false, editing = null, amerOpen = false;
 const c = model.text;
 const answered = k => model.isAnswered(a, k) && (k !== 'people' || peopleOk || (model.peopleConfirmed && model.peopleConfirmed(a)));
 const optLabel = (k, id) => { const q = model.question(k, a); const o = q.opts.find(o => o.id === id); return o ? o.label : id; };
 const answerText = k => k === 'people' ? whoText(a.adults, a.children) : optLabel(k, a[k]);
 const current = () => editing || model.order(a).find(k => !answered(k)) || null;
 function peopleHTML(){
  const row = (key, label, sub) => '<div class="fvc-cnt"><span><b>' + esc(label) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span><div class="fvc-stp"><button type="button" data-pc="' + key + '" data-d="-1" aria-label="' + esc(fillText(UI.fewer, { label })) + '"' + (a[key] <= 0 ? ' disabled' : '') + '>' + ico('minus', 16) + '</button><output>' + a[key] + '</output><button type="button" data-pc="' + key + '" data-d="1" aria-label="' + esc(fillText(UI.more, { label })) + '">' + ico('plus', 16) + '</button></div></div>';
  return '<div class="fvc-people">' + row('adults', UI.adults, model.people.adults) + (model.people.children && model.people.children !== 'Not used' ? row('children', UI.children, model.people.children) : '') + '</div><button type="button" class="fvc-go" data-act="people"' + (a.adults + a.children > 0 ? '' : ' disabled') + '><span>' + esc(UI.continue) + '</span>' + ico('arrow', 16) + '</button>';
 }
 function waMsg(e){
  const L = [model.messages.intro, '', e.title].concat(e.summary.map(s => '• ' + s), ['']);
  e.groups.forEach(g => { L.push(g.title + (g.count > 1 ? ' × ' + g.count : '')); g.lines.forEach(l => L.push('  - ' + l.name + ': ' + aed(l.amount))); });
  L.push('', (c.totalLabel || 'Total') + ': ' + aed(e.total), '', UI.messageEnding);
  return L.join('\n');
 }
 function resultHTML(e){
  const groups = '<div class="fvc-tbl">' + e.groups.map(g => { const per = g.lines.reduce((s, l) => s + l.amount, 0);
   return '<div class="fvc-gh"><b>' + esc(g.title) + '</b>' + (g.count > 1 ? '<span>× ' + g.count + '</span>' : '') + '</div>' + g.lines.map(l => '<div class="fvc-l"><span>' + esc(l.name) + '</span><b class="notranslate">' + esc(aed(l.amount)) + '</b></div>').join('') + (g.count > 1 ? '<div class="fvc-l sub"><span>' + g.count + ' × ' + esc(aed(per)) + '</span><b class="notranslate">' + esc(aed(per * g.count)) + '</b></div>' : ''); }).join('') + '<div class="fvc-tot"><span>' + esc(c.totalLabel || 'Total') + '</span><b class="notranslate">' + esc(aed(e.total)) + '</b></div></div>';
  let amer = '';
  if (e.amerTotal != null && e.amerTotal > e.total) amer = '<div class="fvc-box fvc-amer"><button type="button" data-act="amer">' + esc(amerOpen ? UI.amerHide : UI.amerShow) + ico('chev', 14) + '</button>' + (amerOpen ? '<div class="fvc-l"><span>' + esc(UI.amerOnline) + '</span><b class="notranslate">' + esc(aed(e.total)) + '</b></div><div class="fvc-l"><span>' + esc(UI.amerCentre) + '</span><b class="notranslate">' + esc(aed(e.amerTotal)) + '</b></div><p>' + esc(fillText(UI.amerSaving, { amount: aed(e.amerTotal - e.total) })) + '</p>' : '') + '</div>';
  const ni = model.notIncluded(a);
  return '<div class="fvc-res"><span class="fvc-stepn">' + esc(c.resultLabel || SC.live) + '</span><h4>' + esc(e.title) + '</h4><p class="fvc-sub">' + e.summary.map(esc).join(' · ') + '</p>' + groups + amer + (ni && ni.length ? '<div class="fvc-box"><span class="fvc-bh">' + esc(c.notIncludedTitle) + '</span><ul class="fvc-ni">' + ni.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul></div>' : '') + notesBox(e.notes) + resActs(waMsg(e), c.whatsappButton || SC.sendQuote) + '</div>';
 }
 let wasDone = false, touched = false;
 function render(){
  const ord = model.order(a), cur = current(), e = cur ? null : model.estimate(a);
  const done = ord.filter(k => answered(k) && k !== cur).length, total = ord.length;
  const chips = (opts.preChips || []).concat(ord.filter(k => k !== cur && answered(k)).map(k => ({ k, t: answerText(k) })));
  let body = '';
  if (cur) {
   const q = model.question(cur, a);
   body = stepHead(ord.indexOf(cur) + 1, total, q);
   if (cur === 'people') body += peopleHTML();
   else if (cur === model.firstKey) body += '<div class="fvc-rows">' + q.opts.map(o => { const p = model.fromPrice(o.id); return optRow(cur, Object.assign({}, o, { suffix: model.fromSuffix ? model.fromSuffix(o.id) : '' }), a[cur] === o.id, p ? aed(p) : '', model.firstIcon(o.id)); }).join('') + '</div>';
   else body += '<div class="fvc-opts' + (q.opts.length > 2 ? ' g3' : '') + '">' + q.opts.map(o => optCard(cur, o, a[cur] === o.id)).join('') + '</div>';
  } else if (e) body = resultHTML(e);
  host.innerHTML = frameHTML({ title: c.title, badge: c.badge || UI.live, close: opts.onClose, pct: Math.round((cur ? done : total) / total * 100), chips, body, back: cur && (ord.indexOf(cur) > 0 || editing || opts.onLeave) ? 1 : 0, consultText: c.consultText, consultLink: c.consultLink, consultMsg: model.messages.consult });
  if (opts.onChange) opts.onChange(e);
  if (e && !wasDone && touched) resultModal({ title: c.title, badge: c.badge || UI.live, body: resultHTML(e), consultText: c.consultText, consultLink: c.consultLink, consultMsg: model.messages.consult, handler: onClick });
  wasDone = !!e;
 }
 function onClick(ev){
  const t = ev.target.closest('button'); if (!t) return;
  const inModal = FVC_MODAL && FVC_MODAL.contains(t);
  if (!inModal && !host.contains(t)) return;
  touched = true;
  if (inModal && ['edit', 'restart', 'amer'].indexOf(t.dataset.act) >= 0 && t.dataset.act !== 'amer') closeResultModal();
  if (t.dataset.pre) { opts.onLeave(t.dataset.pre); return; }
  if (t.dataset.k) { a = model.choose(a, t.dataset.k, t.dataset.id); editing = null; render(); top(); return; }
  if (t.dataset.pc) { const k = t.dataset.pc; a = Object.assign({}, a, { [k]: Math.max(0, Math.min(20, a[k] + Number(t.dataset.d))) }); render(); return; }
  if (t.dataset.edit) { editing = t.dataset.edit; if (editing === 'people') peopleOk = false; render(); top(); return; }
  const act = t.dataset.act;
  if (act === 'close') opts.onClose();
  else if (act === 'people') { peopleOk = true; editing = null; render(); top(); }
  else if (act === 'back') { const ord = model.order(a), i = ord.indexOf(current()); if (i <= 0 && !editing && opts.onLeave) { opts.onLeave(); return; } editing = i > 0 ? ord[i - 1] : null; if (editing === 'people') peopleOk = false; render(); }
  else if (act === 'edit') { const ord = model.order(a); editing = ord[ord.length - 1]; if (editing === 'people') peopleOk = false; render(); }
  else if (act === 'amer') { amerOpen = !amerOpen; render(); if (inModal) { const e2 = model.estimate(a); if (e2) resultModal({ title: c.title, badge: c.badge || UI.live, body: resultHTML(e2), consultText: c.consultText, consultLink: c.consultLink, consultMsg: model.messages.consult, handler: onClick }); } }
  else if (act === 'restart') { a = model.start(initial || {}); peopleOk = false; editing = null; amerOpen = false; render(); top(); }
  else if (act === 'pdf' || act === 'share' || act === 'copy') {
   const e = model.estimate(a); if (!e) return;
   if (act === 'copy') copyText(waMsg(e), t);
   else if (act === 'share') shareText(e.title, waMsg(e), t);
   else printReceipt({ title: e.title, summary: e.summary, groups: e.groups.map(g => ({ title: g.title, count: g.count, lines: g.lines.map(l => ({ name: l.name, text: aed(l.amount) })) })), totalLabel: c.totalLabel || 'Total', totalText: aed(e.total), notes: e.notes, notIncluded: model.notIncluded(a), notIncludedTitle: c.notIncludedTitle });
  }
}
 host.addEventListener('click', onClick);
 function top(){ const b = host.querySelector('.fvc-body'); if (b) b.scrollTop = 0; if (opts.noScroll) return; const r = host.getBoundingClientRect(); if (r.top < 0) host.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
 render();
 return { reset(i){ initial = i || initial; a = model.start(initial || {}); peopleOk = false; editing = null; render(); } };
}
