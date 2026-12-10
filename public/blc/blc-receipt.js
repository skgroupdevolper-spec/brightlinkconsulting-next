/* Brightlink branded estimate (print / save as PDF): gradient header and footer, clear table. Nothing is sent anywhere. */
window.BLReceipt = function (o) {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var w = window.open('', '_blank'); if (!w) { window.print(); return; }
  var date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  var ref = 'EST-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);
  var logo = location.origin + '/wp-content/uploads/2026/09/cropped-cropped-Brightlink-consulting-logo-main-1-768x193.png';
  var rows = (o.groups || []).map(function (g) {
    return '<tr class="g"><td colspan="2"><span>' + esc(g.title) + '</span>' + (g.sub ? '<em>' + esc(g.sub) + '</em>' : '') + '</td></tr>' +
      g.lines.map(function (l) { return '<tr><td>' + esc(l.name) + '</td><td>' + esc(l.text) + '</td></tr>'; }).join('') +
      (g.total ? '<tr class="st"><td>Subtotal</td><td>' + esc(g.total) + '</td></tr>' : '');
  }).join('');
  var css = '*{box-sizing:border-box}@page{size:A4;margin:0}html,body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'body{font:13.5px/1.55 "Segoe UI",system-ui,Arial,sans-serif;color:#141012;background:#fff}.pg{min-height:100vh;display:flex;flex-direction:column}' +
    '.hd{background:linear-gradient(120deg,#141012 0%,#3a0a10 45%,#C4121F 85%,#EB2433 100%);color:#fff;padding:26px 40px 30px;position:relative;overflow:hidden}' +
    '.hd:after{content:"";position:absolute;right:-60px;top:-80px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.18),transparent 65%)}' +
    '.hd-top{display:flex;justify-content:space-between;align-items:center;gap:20px;position:relative;z-index:1}.lg{background:#fff;border-radius:14px;padding:8px 12px;display:inline-flex}.lg img{height:40px;display:block}' +
    '.meta{text-align:right;font-size:12px;opacity:.9}.meta b{display:block;font-size:13px;letter-spacing:.08em}' +
    '.hd h1{margin:22px 0 4px;font-size:26px;line-height:1.2;letter-spacing:-.01em;position:relative;z-index:1}.hd p{margin:0;opacity:.85;position:relative;z-index:1}' +
    '.bd{padding:28px 40px;flex:1}.chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 20px;padding:0;list-style:none}.chips li{background:#FFF1F2;color:#9E0C17;border:1px solid #f5ccd1;border-radius:999px;padding:5px 12px;font-weight:700;font-size:12px}' +
    'table{width:100%;border-collapse:collapse}td{padding:9px 12px;border-bottom:1px solid #f0e6e8}td+td{text-align:right;white-space:nowrap;font-weight:700}' +
    'tr.g td{background:#FAF5F6;font-weight:800;border-bottom:2px solid #EB2433;padding-top:12px}tr.g em{float:right;font-style:normal;color:#6b6164;font-weight:600}tr.st td{color:#6b6164;font-weight:700;border-bottom:0}' +
    '.tot{display:flex;justify-content:space-between;align-items:center;margin:20px 0;padding:16px 20px;border-radius:14px;color:#fff;background:linear-gradient(120deg,#141012,#9E0C17 70%,#EB2433)}.tot span{font-weight:700;opacity:.9}.tot b{font-size:24px}' +
    'h2{font-size:14px;margin:0 0 8px;color:#9E0C17}ul.n{margin:0;padding-left:18px;color:#4b4245}ul.n li{margin:3px 0}' +
    '.boxes{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:6px}.box{border:1px solid #f0dfe2;border-radius:14px;padding:14px 16px;background:#FFFBFB;break-inside:avoid}.box-x{background:#FAF5F6}' +
    'table{border:1px solid #f0e6e8;border-radius:14px;overflow:hidden;border-collapse:separate;border-spacing:0}tr:last-child td{border-bottom:0}' +
    '@media (max-width:640px){.boxes{grid-template-columns:1fr}.hd,.bd,.ft{padding-left:20px;padding-right:20px}}' +
    '@media print{.pg{min-height:0}.bd{padding:22px 40px}.hd{padding:22px 40px 24px}.ft-g{flex-wrap:nowrap}.boxes{grid-template-columns:1fr 1fr}td{padding:7px 12px}}' +
    '.ft{background:linear-gradient(120deg,#EB2433 0%,#9E0C17 35%,#141012 100%);color:#fff;padding:18px 40px 20px;font-size:12px}.ft-g{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px 24px}.ft b{display:block;font-size:12.5px}.ft span{opacity:.82}' +
    '.ft p{margin:12px 0 0;padding-top:10px;border-top:1px solid rgba(255,255,255,.22);opacity:.8;font-size:11px}' +
    '.bar{position:fixed;bottom:16px;right:16px;display:flex;gap:8px}.bar button{border:0;border-radius:999px;padding:10px 18px;font-weight:800;cursor:pointer;background:#141012;color:#fff}.bar button+button{background:#fff;color:#141012;border:1px solid #ddd}@media print{.bar{display:none}}';
  w.document.write('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(o.title) + ' · Brightlink estimate</title><style>' + css + '</style></head><body><div class="pg">' +
    '<header class="hd"><div class="hd-top"><span class="lg"><img src="' + esc(logo) + '" alt="Brightlink Management Consultancy"></span><div class="meta"><b>COST ESTIMATE</b>' + esc(ref) + '<br>' + esc(date) + '</div></div>' +
    '<h1>' + esc(o.title) + '</h1><p>' + esc(o.lead || 'Estimated government fees, prepared with the Brightlink calculator.') + '</p></header>' +
    '<main class="bd">' + (o.summary && o.summary.length ? '<ul class="chips">' + o.summary.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' : '') +
    '<table>' + rows + '</table><div class="tot"><span>' + esc(o.totalLabel || 'Estimated total') + '</span><b>' + esc(o.totalText) + '</b></div>' +
    (o.extra || '') +
    ((o.notes && o.notes.length) || (o.notIncluded && o.notIncluded.length) ? '<div class="boxes">' +
      (o.notes && o.notes.length ? '<div class="box"><h2>Good to know</h2><ul class="n">' + o.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div>' : '') +
      (o.notIncluded && o.notIncluded.length ? '<div class="box box-x"><h2>' + esc(o.notIncludedTitle || 'Not included in this estimate') + '</h2><ul class="n">' + o.notIncluded.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div>' : '') +
      '</div>' : '') + '</main>' +
    '<footer class="ft"><div class="ft-g"><div><b>Brightlink Management Consultancy L.L.C.</b><span>DET licence 1053387 · Office M08-27, Crystal Tower, Business Bay, Dubai</span></div>' +
    '<div><b>+971 56 655 6645</b><span>info@brightlinkconsulting.ae · brightlinkconsulting.ae</span></div></div>' +
    '<p>Estimate only. Government fees can change. Brightlink\'s service fee is quoted separately, and your advisor confirms every amount before anything is paid. Brightlink is a private consultancy, not a government authority.</p></footer></div>' +
    '<div class="bar"><button onclick="print()">Save as PDF</button><button onclick="close()">Close</button></div>' +
    '<script>onload=function(){setTimeout(function(){print()},500)}<\/script></body></html>');
  w.document.close();
};
