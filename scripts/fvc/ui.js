// ---------------------------------------------------------------- UI
const WA_NUM = '971566556645';
const UI = T('ui.json').calc, SC = T('ui.json').serviceCalc, RC = T('residency-calculator.json');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const waLink = msg => 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(msg);
const ICP = {
 spouse: 'M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z',
 child: 'M9 12h.01M15 12h.01M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1',
 parents: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
 newborn: 'M12 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM6 22v-5a6 6 0 0 1 12 0v5M9 14h6',
 briefcase: 'M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
 bizcase: 'M12 12h.01M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M22 13a18 18 0 0 1-20 0M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
 trend: 'm22 7-8.5 8.5-5-5L2 17M16 7h6v6',
 heart: 'M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16M7 20l1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9M2 15l6 6M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z',
 hand: 'M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16M7 20l1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9M2 15l6 6',
 building: 'M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18ZM6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M10 6h4M10 10h4M10 14h4M10 18h4',
 building2: 'M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01',
 landmark: 'M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l8 5H4Z',
 badge: 'M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76ZM9 12l2 2 4-4',
 piggy: 'M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5ZM2 9v1c0 1.1.9 2 2 2h1M16 11h.01',
 crown: 'M11.6 3.3a.5.5 0 0 1 .8 0l2.95 5.6a1 1 0 0 0 1.5.3l4.3-3.7a.5.5 0 0 1 .8.5l-2.8 10.3a1 1 0 0 1-1 .7H5.8a1 1 0 0 1-1-.7L2 6a.5.5 0 0 1 .8-.5L7.1 9.2a1 1 0 0 0 1.5-.3ZM5 21h14',
 clock: 'M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5M16 2v4M8 2v4M3 10h5M17.5 17.5 16 16.3V14M22 16a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',
 zap: 'M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z',
 steth: 'M11 2v2M5 2v2M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1M8 15a6 6 0 0 0 12 0v-3M20 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
 pin: 'M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0ZM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
 calc: 'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM8 6h8M16 14v4M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01',
 wa: 'M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 21l2.2-5.3A8.4 8.4 0 1 1 21 11.5Z',
 pdf: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8ZM14 3v5h5M9 13h6M9 17h4',
 share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
 copy: 'M8 8h12v12H8zM4 16V4h12',
 edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
 redo: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
 back: 'M19 12H5M12 19l-7-7 7-7',
 check: 'M20 6 9 17l-5-5',
 plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', x: 'M18 6 6 18M6 6l12 12'
};
const ico = (k, s) => '<svg class="fvc-i" viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (ICP[k] || ICP.calc) + '"/></svg>';

/* the receipt: printable PDF in a new window */
function printReceipt(o){
 const w = window.open('', '_blank'); if (!w) return;
 const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
 const rows = o.groups.map(g => '<tr class="g"><td colspan="2">' + esc(g.title) + (g.count > 1 ? ' × ' + g.count : '') + '</td></tr>' + g.lines.map(l => '<tr><td>' + esc(l.name) + '</td><td>' + esc(l.text) + '</td></tr>').join('')).join('');
 w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(o.title) + ' · Brightlink</title><style>body{font:14px/1.5 system-ui,Segoe UI,Arial,sans-serif;color:#141012;margin:40px auto;max-width:720px;padding:0 24px}header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #EB2433;padding-bottom:14px;margin-bottom:22px}header b{font-size:22px}header small{color:#6b6064}h1{font-size:20px;margin:0 0 6px}.chips{color:#6b6064;margin:0 0 18px}table{width:100%;border-collapse:collapse}td{padding:8px 0;border-bottom:1px solid #eee}td+td{text-align:right;white-space:nowrap}tr.g td{font-weight:700;padding-top:16px;border-bottom:1px solid #ddd}.tot{display:flex;justify-content:space-between;font-size:20px;font-weight:800;margin:18px 0;padding:14px 16px;background:#fdf0f1;border-radius:10px}ul{padding-left:18px;color:#4a4044}h2{font-size:14px;margin:22px 0 6px}footer{margin-top:30px;color:#6b6064;font-size:12px;border-top:1px solid #eee;padding-top:12px}@media print{body{margin:0 auto}}</style></head><body><header><div><b>Brightlink</b><br><small>brightlinkconsulting.ae · +971 56 655 6645</small></div><small>' + esc(date) + '</small></header><h1>' + esc(o.title) + '</h1><p class="chips">' + o.summary.map(esc).join(' · ') + '</p><table>' + rows + '</table><div class="tot"><span>' + esc(o.totalLabel) + '</span><span>' + esc(o.totalText) + '</span></div>' + (o.extra || '') + (o.notes.length ? '<h2>Notes</h2><ul>' + o.notes.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul>' : '') + (o.notIncluded && o.notIncluded.length ? '<h2>' + esc(o.notIncludedTitle) + '</h2><ul>' + o.notIncluded.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul>' : '') + '<footer>Estimate only. Government fees can change; your adviser confirms every amount before anything is paid.</footer><script>onload=function(){setTimeout(function(){print()},300)}<\/script></body></html>');
 w.document.close();
}
function shareText(title, text, btn){
 const url = location.href.split('#')[0];
 if (navigator.share) { navigator.share({ title, text, url }).catch(() => {}); return; }
 const done = () => { if (btn) { const s = btn.querySelector('span'); const o = s.textContent; s.textContent = UI.copied; setTimeout(() => { s.textContent = o; }, 1600); } };
 if (navigator.clipboard) navigator.clipboard.writeText(text + '\n' + url).then(done, done); else done();
}
function copyText(text, btn){
 const done = () => { const s = btn.querySelector('span'); const o = s.textContent; s.textContent = UI.copied; btn.classList.add('on'); setTimeout(() => { s.textContent = o; btn.classList.remove('on'); }, 1600); };
 if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done); else done();
}
const actionsHTML = waText => '<div class="fvc-acts"><a class="fvc-wa" target="_blank" rel="noopener" href="' + esc(waLink(waText)) + '">' + ico('wa') + '<span>' + esc(SC.sendQuote) + '</span></a><div class="fvc-acts2"><button type="button" class="fvc-b" data-act="pdf">' + ico('pdf', 16) + '<span>PDF</span></button><button type="button" class="fvc-b" data-act="share">' + ico('share', 16) + '<span>Share</span></button><button type="button" class="fvc-b" data-act="copy">' + ico('copy', 16) + '<span>' + esc(UI.copy) + '</span></button><button type="button" class="fvc-b" data-act="restart">' + ico('redo', 16) + '<span>' + esc(UI.restart) + '</span></button></div></div>';
