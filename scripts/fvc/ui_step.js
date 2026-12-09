/* ---------------------------------------------------------------- step calculator (CalcModel) */
function StepCalc(host, model, initial, opts){
 opts = opts || {};
 let a = model.start(initial || {}), peopleOk = false, editing = null, amerOpen = false;
 const c = model.text;
 const answered = k => model.isAnswered(a, k) && (k !== 'people' || peopleOk || (model.peopleConfirmed && model.peopleConfirmed(a)));
 const optLabel = (k, id) => { const q = model.question(k, a); const o = q.opts.find(o => o.id === id); return o ? o.label : id; };
 const answerText = k => k === 'people' ? whoText(a.adults, a.children) : optLabel(k, a[k]);
 function current(){ if (editing) return editing; return model.order(a).find(k => !answered(k)) || null; }
 function card(k, o, first){
  const on = a[k] === o.id;
  let price = '';
  if (first) { const p = model.fromPrice(o.id); if (p) price = '<span class="fvc-from">' + esc(UI.from) + ' <b>' + esc(aed(p)) + '</b>' + (model.fromSuffix && model.fromSuffix(o.id) ? ' <small>' + esc(model.fromSuffix(o.id)) + '</small>' : '') + '</span>'; }
  return '<button type="button" class="fvc-opt' + (first ? ' big' : '') + (on ? ' on' : '') + '" data-k="' + k + '" data-id="' + esc(o.id) + '">' + (first ? '<span class="fvc-oi">' + ico(model.firstIcon(o.id), 22) + '</span>' : '') + '<span class="fvc-ot"><b>' + esc(o.label) + (o.tag ? ' <em class="fvc-tag">' + esc(o.tag) + '</em>' : '') + '</b>' + (o.note ? '<small>' + esc(o.note) + '</small>' : '') + '</span>' + price + '<span class="fvc-ck">' + ico('check', 14) + '</span></button>';
 }
 function peopleHTML(q){
  const row = (key, label, sub) => '<div class="fvc-cnt"><span><b>' + esc(label) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span><div class="fvc-stp"><button type="button" data-pc="' + key + '" data-d="-1" aria-label="' + esc(fillText(UI.fewer, { label })) + '"' + (a[key] <= 0 ? ' disabled' : '') + '>' + ico('minus', 16) + '</button><output>' + a[key] + '</output><button type="button" data-pc="' + key + '" data-d="1" aria-label="' + esc(fillText(UI.more, { label })) + '">' + ico('plus', 16) + '</button></div></div>';
  return '<div class="fvc-people">' + row('adults', UI.adults, model.people.adults) + (model.people.children && model.people.children !== 'Not used' ? row('children', UI.children, model.people.children) : '') + '</div><button type="button" class="fvc-go" data-act="people"' + (a.adults + a.children > 0 ? '' : ' disabled') + '>' + esc(UI.continue) + '</button>';
 }
 function resultHTML(e){
  const groups = e.groups.map(g => '<div class="fvc-g"><div class="fvc-gh"><b>' + esc(g.title) + '</b>' + (g.count > 1 ? '<span>× ' + g.count + '</span>' : '') + '</div>' + g.lines.map(l => '<div class="fvc-l"><span>' + esc(l.name) + '</span><b>' + esc(aed(l.amount)) + '</b></div>').join('') + (g.count > 1 ? '<div class="fvc-l sub"><span>' + g.count + ' × ' + esc(aed(g.lines.reduce((s, l) => s + l.amount, 0))) + '</span><b>' + esc(aed(g.lines.reduce((s, l) => s + l.amount, 0) * g.count)) + '</b></div>' : '') + '</div>').join('');
  let amer = '';
  if (e.amerTotal != null && e.amerTotal > e.total) amer = '<div class="fvc-amer' + (amerOpen ? ' open' : '') + '"><button type="button" data-act="amer">' + esc(amerOpen ? UI.amerHide : UI.amerShow) + '</button>' + (amerOpen ? '<div class="fvc-l"><span>' + esc(UI.amerOnline) + '</span><b>' + esc(aed(e.total)) + '</b></div><div class="fvc-l"><span>' + esc(UI.amerCentre) + '</span><b>' + esc(aed(e.amerTotal)) + '</b></div><p>' + esc(fillText(UI.amerSaving, { amount: aed(e.amerTotal - e.total) })) + '</p>' : '') + '</div>';
  const ni = model.notIncluded(a);
  return '<div class="fvc-res"><div class="fvc-rh"><span class="fvc-kick">' + esc(c.resultLabel || SC.live) + '</span><h4>' + esc(e.title) + '</h4><div class="fvc-chips">' + e.summary.map(s => '<span>' + esc(s) + '</span>').join('') + '</div></div>' + groups + '<div class="fvc-tot"><span>' + esc(c.totalLabel || 'Total') + '</span><b>' + esc(aed(e.total)) + '</b></div>' + amer + (e.notes.length ? '<ul class="fvc-notes">' + e.notes.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul>' : '') + (ni && ni.length ? '<div class="fvc-ni"><b>' + esc(c.notIncludedTitle) + '</b><ul>' + ni.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul></div>' : '') + actionsHTML(waMsg(e)) + '</div>';
 }
 function waMsg(e){
  const L = [model.messages.intro, '', e.title].concat(e.summary.map(s => '• ' + s), ['']);
  e.groups.forEach(g => { L.push(g.title + (g.count > 1 ? ' × ' + g.count : '')); g.lines.forEach(l => L.push('  - ' + l.name + ': ' + aed(l.amount))); });
  L.push('', (c.totalLabel || 'Total') + ': ' + aed(e.total), '', UI.messageEnding);
  return L.join('\n');
 }
 function render(){
  const ord = model.order(a), cur = current(), e = cur ? null : model.estimate(a);
  const done = ord.filter(k => answered(k) && k !== cur).length, total = ord.length;
  const stepN = cur ? ord.indexOf(cur) + 1 : total;
  let h = '<div class="fvc-head"><div><span class="fvc-badge"><i></i>' + esc(c.badge || UI.live) + '</span><h3>' + esc(c.title) + '</h3></div><span class="fvc-stepof">' + esc(fillText(UI.stepOf, { n: stepN, total })) + '</span></div><div class="fvc-bar"><i style="width:' + Math.round((cur ? done : total) / total * 100) + '%"></i></div>';
  const ans = ord.filter(k => k !== cur && answered(k) && (!cur || ord.indexOf(k) < ord.indexOf(cur) || !editing));
  if (ans.length) h += '<div class="fvc-ans" aria-label="' + esc(UI.answersAria) + '">' + ans.map(k => '<button type="button" class="fvc-chip" data-edit="' + k + '" title="' + esc(UI.changeAnswer) + '"><small>' + esc(model.question(k, a).title) + '</small><b>' + esc(answerText(k)) + '</b>' + ico('edit', 13) + '</button>').join('') + '</div>';
  if (cur) {
   const q = model.question(cur, a);
   h += '<div class="fvc-q" data-key="' + cur + '"><h4>' + esc(q.title) + '</h4>' + (q.help ? '<p>' + esc(q.help) + '</p>' : '') + (cur === 'people' ? peopleHTML(q) : '<div class="fvc-opts' + (cur === model.firstKey ? ' first' : '') + '">' + q.opts.map(o => card(cur, o, cur === model.firstKey)).join('') + '</div>') + (ord.indexOf(cur) > 0 || editing ? '<button type="button" class="fvc-back" data-act="back">' + ico('back', 14) + esc(UI.back) + '</button>' : '') + '</div>';
  } else if (e) h += resultHTML(e);
  h += '<div class="fvc-foot"><span>' + esc(c.footer || '') + '</span>' + (c.consultText ? '<span>' + esc(c.consultText) + ' <a target="_blank" rel="noopener" href="' + esc(waLink(model.messages.consult)) + '">' + esc(c.consultLink) + '</a></span>' : '') + '</div>';
  host.innerHTML = h;
  if (opts.onChange) opts.onChange(e);
 }
 host.addEventListener('click', ev => {
  const t = ev.target.closest('button'); if (!t || !host.contains(t)) return;
  if (t.dataset.k) { a = model.choose(a, t.dataset.k, t.dataset.id); if (t.dataset.k === model.firstKey && !(model.peopleConfirmed && model.peopleConfirmed(a))) peopleOk = false; editing = null; render(); scrollIn(); return; }
  if (t.dataset.pc) { const k = t.dataset.pc; a = Object.assign({}, a, { [k]: Math.max(0, Math.min(20, a[k] + Number(t.dataset.d))) }); render(); return; }
  if (t.dataset.edit) { editing = t.dataset.edit; if (editing === 'people') peopleOk = false; render(); return; }
  const act = t.dataset.act;
  if (act === 'people') { peopleOk = true; editing = null; render(); scrollIn(); }
  else if (act === 'back') { const ord = model.order(a), cur = current(); const i = ord.indexOf(cur); editing = i > 0 ? ord[i - 1] : null; if (editing === 'people') peopleOk = false; render(); }
  else if (act === 'amer') { amerOpen = !amerOpen; render(); }
  else if (act === 'restart') { a = model.start(initial || {}); peopleOk = false; editing = null; amerOpen = false; render(); scrollIn(); }
  else if (act === 'pdf' || act === 'share' || act === 'copy') {
   const e = model.estimate(a); if (!e) return;
   if (act === 'copy') copyText(waMsg(e), t);
   else if (act === 'share') shareText(e.title, waMsg(e), t);
   else printReceipt({ title: e.title, summary: e.summary, groups: e.groups.map(g => ({ title: g.title, count: g.count, lines: g.lines.map(l => ({ name: l.name, text: aed(l.amount) })) })), totalLabel: c.totalLabel || 'Total', totalText: aed(e.total), notes: e.notes, notIncluded: model.notIncluded(a), notIncludedTitle: c.notIncludedTitle });
  }
 });
 function scrollIn(){ if (opts.noScroll) return; const r = host.getBoundingClientRect(); if (r.top < 0) host.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
 render();
 return { reset(i){ initial = i || initial; a = model.start(initial || {}); peopleOk = false; editing = null; render(); } };
}
