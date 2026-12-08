/* Page tools built from each page's own fee tables and lists (no figures are typed in here):
   1. family cost calculator   – from a "Participant | … | Total" table (Golden Visa pages)
   2. cost estimator           – from "Item | Cost" tables (guides and service pages), with Normal / VIP when the table has both
   3. eligibility check        – from the "Property Eligibility" section
   4. document checklist       – the "Documents Checklist" cards become tickable, with a WhatsApp list */
(function () {
  'use strict';
  var d = document, WA = '971566556645';
  var ICON = {
    calc: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M8 7h8M8 11.5h.01M12 11.5h.01M16 11.5h.01M8 15.5h.01M12 15.5h.01M16 15.5h.01M8 19h.01M12 19h4"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.5.5c-.2.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.2Z"/></svg>',
    arr: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ok: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
    doc: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5"/></svg>'
  };
  var clean = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var aed = function (n) { return 'AED ' + Math.round(n).toLocaleString('en-US'); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var title = function () { var h = d.querySelector('h1'); return clean(h ? h.textContent : d.title.split('|')[0]); };
  var slug = function () { var p = location.pathname.replace(/^\/[a-z]{2}(?:-[a-z]{2})?\//i, '/').split('/').filter(Boolean); return p[p.length - 1] || 'consultation'; };
  var waHref = function (msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); };
  var applyHref = function (total, note) { return '/portal/apply?service=' + encodeURIComponent(slug()) + (total ? '&estimate=' + Math.round(total) : '') + (note ? '&note=' + encodeURIComponent(note.slice(0, 300)) : ''); };

  /* "AED 5,333" → {v:5333}; "5,020 per activity" → {v:5020, per:'activity'}; "Varies (5,000–15,000)" → {lo,hi}; words → {q:1} */
  function money(txt) {
    var t = clean(txt), low = t.toLowerCase();
    if (!t || /^(—|-|–|n\/a)$/.test(t)) return { v: 0, none: 1 };
    if (/not required|included|free of charge|^free$|no fee/.test(low)) return { v: 0, none: 1 };
    var nums = (t.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(function (x) { return parseFloat(x.replace(/,/g, '')); }).filter(function (x) { return x >= 10; });
    var per = (low.match(/\bper\s+([a-z ]+?)(?:[).,;]|$)/) || [])[1];
    if (/%/.test(t) && nums.length < 1) return { q: 1, raw: t };
    if (!nums.length) return { q: 1, raw: t };
    if (nums.length >= 2 && /[–-]|to\b|from/.test(t)) return { lo: Math.min(nums[0], nums[1]), hi: Math.max(nums[0], nums[1]), per: per, raw: t };
    return { v: nums[0], per: per, raw: t, from: /from|starting|approx|~|\+/.test(low) };
  }

  function shell(kind, icon, head, sub) {
    var w = d.createElement('div');
    w.className = 'wt-box wt-' + kind; w.setAttribute('data-keep', '1');
    w.innerHTML = '<div class="wt-top"><span class="wt-ic">' + icon + '</span><div><p class="wt-k">' + head[0] + '</p><h4>' + head[1] + '</h4>' + (sub ? '<p class="wt-sub">' + sub + '</p>' : '') + '</div></div><div class="wt-body"></div>';
    return w;
  }
  function counter(label, sub, val, max) {
    return '<div class="wt-cnt" data-max="' + (max || 10) + '"><span><b>' + esc(label) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span><span class="wt-st"><button type="button" class="wt-m" aria-label="One less">−</button><output>' + val + '</output><button type="button" class="wt-p" aria-label="One more">+</button></span></div>';
  }
  function wireCounters(root, on) {
    root.querySelectorAll('.wt-cnt:not(.wt-fixed)').forEach(function (c) {
      var o = c.querySelector('output'), max = +c.getAttribute('data-max') || 10, min = +(c.getAttribute('data-min') || 0);
      c.querySelector('.wt-m').onclick = function () { o.textContent = Math.max(min, +o.textContent - 1); on(); };
      c.querySelector('.wt-p').onclick = function () { o.textContent = Math.min(max, +o.textContent + 1); on(); };
    });
  }
  function actions(total, msg, note) {
    return '<div class="wt-acts"><a class="wt-btn wt-apply" href="' + applyHref(total, note) + '">Apply now ' + ICON.arr + '</a><a class="wt-btn wt-wa" target="_blank" rel="noopener" href="' + waHref(msg) + '">' + ICON.wa + ' Send to WhatsApp</a><button type="button" class="wt-btn wt-copy">Copy estimate</button></div>';
  }
  function wireCopy(root, msg) {
    var b = root.querySelector('.wt-copy'); if (!b) return;
    b.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(msg) : Promise.reject()).then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Select and copy the text'; }); };
  }
  function after(table, box) {
    var at = table.closest('.blc-table') || table;
    if (at.nextElementSibling && at.nextElementSibling.classList.contains('wt-box')) return;
    at.parentNode.insertBefore(box, at.nextSibling);
  }

  /* 1. family calculator from "Participant | … | Total" */
  function family(table) {
    var rows = [].slice.call(table.querySelectorAll('tr')); if (rows.length < 2) return;
    var head = [].map.call(rows[0].children, function (c) { return clean(c.textContent); });
    var cols = head.map(function (h, i) { return i && !/^total/i.test(h) ? i : -1; }).filter(function (i) { return i > 0; });
    var people = rows.slice(1).map(function (r) {
      var c = r.children, items = [];
      cols.forEach(function (i) { if (!c[i]) return; var m = money(c[i].textContent); if (m.v) items.push([head[i], m.v]); else if (m.q) items.push([head[i], null, m.raw]); });
      return { name: clean((c[0].querySelector('strong,b') || c[0]).textContent).replace(/\s*[−–-]\s*\d+\s*\+\s*$/, ''), items: items, sum: items.reduce(function (a, x) { return a + (x[1] || 0); }, 0) };
    }).filter(function (p) { return p.items.length; });
    if (!people.length) return;
    var note = (function () { var n = (table.closest('.blc-table') || table).nextElementSibling; return n && n.tagName === 'P' ? clean(n.textContent) : ''; })();
    var box = shell('fam', ICON.calc, ['Cost calculator', 'Work out the total for your family'], 'Figures from the fee table above. Add the people applying with you.');
    var body = box.querySelector('.wt-body');
    body.innerHTML = '<div class="wt-grid"><div class="wt-in">' + people.map(function (p, i) {
      return i === 0 ? '<div class="wt-cnt wt-fixed"><span><b>' + esc(p.name) + '</b><small>Always included</small></span><span class="wt-st"><output>1</output></span></div>' : counter(p.name, aed(p.sum) + ' each', 0, 12);
    }).join('') + '</div><div class="wt-out"></div></div>';
    var out = body.querySelector('.wt-out');
    function draw() {
      var n = [1].concat([].map.call(body.querySelectorAll('.wt-in .wt-cnt:not(.wt-fixed) output'), function (o) { return +o.textContent; }));
      var total = 0, lines = [], txt = [];
      people.forEach(function (p, i) {
        if (!n[i]) return; total += p.sum * n[i];
        lines.push('<div class="wt-pc"><div class="wt-h"><span>' + esc(p.name) + (n[i] > 1 ? ' × ' + n[i] : '') + '</span><b>' + aed(p.sum * n[i]) + '</b></div>' + p.items.map(function (x) { return '<div class="wt-ln"><span>' + esc(x[0]) + '</span><em></em><b>' + (x[1] ? Math.round(x[1]).toLocaleString('en-US') : esc(x[2])) + '</b></div>'; }).join('') + '</div>');
        txt.push(p.name + (n[i] > 1 ? ' x ' + n[i] : '') + ': ' + aed(p.sum * n[i]));
      });
      var ppl = n.reduce(function (a, x) { return a + x; }, 0);
      var msg = 'Hello Brightlink, my estimate for ' + title() + ':\n' + txt.join('\n') + '\nEstimated total: ' + aed(total) + ' for ' + ppl + (ppl > 1 ? ' people' : ' person') + '\nPlease confirm the final quote.';
      out.innerHTML = lines.join('') + '<div class="wt-total"><small>Estimated total for ' + ppl + (ppl > 1 ? ' people' : ' person') + '</small><div class="wt-t">' + aed(total) + '</div></div>' + (note ? '<p class="wt-note">' + esc(note) + '</p>' : '') + '<p class="wt-note">An estimate from the fee table on this page. Government fees can change; we confirm the final amount in writing before you pay.</p>' + actions(total, msg, txt.join(', '));
      wireCopy(out, msg);
    }
    wireCounters(body, draw); draw(); after(table, box);
  }

  /* 2. estimator from "Item | Cost" (optionally "Normal | VIP") */
  function items(table) {
    var rows = [].slice.call(table.querySelectorAll('tr')); if (rows.length < 3) return;
    var head = [].map.call(rows[0].children, function (c) { return clean(c.textContent); });
    var pkg = head.length === 3 && /normal/i.test(head[1]) && /vip/i.test(head[2]);
    var list = rows.slice(1).map(function (r) {
      var c = r.children, name = clean(c[0] && (c[0].querySelector('strong,b') || c[0]).textContent).replace(/\s*[−–-]\s*\d+\s*\+\s*$/, '');
      if (!name || /^total|grand total|total estimated/i.test(name)) return null;
      return { name: name, a: money(c[1] && c[1].textContent), b: pkg ? money(c[2] && c[2].textContent) : null };
    }).filter(Boolean);
    var priced = list.filter(function (x) { return x.a.v || x.a.lo || (x.b && (x.b.v || x.b.lo)); });
    if (priced.length < 2) return;
    var box = shell('est', ICON.calc, ['Cost calculator', pkg ? 'Build your package estimate' : 'Build your cost estimate'], 'Tick what you need. Figures come from the table above.');
    var body = box.querySelector('.wt-body');
    body.innerHTML = (pkg ? '<div class="wt-seg" role="group"><button type="button" class="on" data-k="a">' + esc(head[1].replace(/\(AED\)/i, '').trim()) + '</button><button type="button" data-k="b">' + esc(head[2].replace(/\(AED\)/i, '').trim()) + '</button></div>' : '') +
      '<div class="wt-grid"><div class="wt-in">' + list.map(function (x, i) {
        var m = x.a, per = m.per || (x.b && x.b.per);
        return '<label class="wt-chk' + (m.q && !(x.b && !x.b.q) ? ' wt-q' : '') + '"><input type="checkbox" data-i="' + i + '" checked><span class="wt-box2">' + ICON.ok + '</span><span><b>' + esc(x.name) + '</b><small class="wt-pv" data-i="' + i + '"></small></span>' + (per ? '<span class="wt-st wt-sm" data-i="' + i + '" title="Number of ' + esc(per) + 's"><button type="button" class="wt-m" aria-label="One less">−</button><output>1</output><button type="button" class="wt-p" aria-label="One more">+</button></span>' : '') + '</label>';
      }).join('') + '</div><div class="wt-out"></div></div>';
    var k = 'a', out = body.querySelector('.wt-out');
    body.querySelectorAll('.wt-seg button').forEach(function (b) { b.onclick = function () { body.querySelectorAll('.wt-seg button').forEach(function (x) { x.classList.toggle('on', x === b); }); k = b.getAttribute('data-k'); draw(); }; });
    body.querySelectorAll('.wt-st.wt-sm').forEach(function (s) {
      var o = s.querySelector('output');
      s.querySelector('.wt-m').onclick = function (e) { e.preventDefault(); o.textContent = Math.max(1, +o.textContent - 1); draw(); };
      s.querySelector('.wt-p').onclick = function (e) { e.preventDefault(); o.textContent = Math.min(20, +o.textContent + 1); draw(); };
    });
    body.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.onchange = draw; });
    function draw() {
      var lo = 0, hi = 0, q = [], ln = [], txt = [], from = false;
      list.forEach(function (x, i) {
        var m = k === 'b' && x.b ? x.b : x.a, pv = body.querySelector('.wt-pv[data-i="' + i + '"]');
        pv.textContent = m.v ? aed(m.v) + (m.per ? ' per ' + m.per : '') : m.lo ? aed(m.lo) + ' – ' + Math.round(m.hi).toLocaleString('en-US') + (m.per ? ' per ' + m.per : '') : m.none ? 'Not charged' : (m.raw || 'Quoted on request');
        if (!body.querySelector('input[data-i="' + i + '"]').checked) return;
        var st = body.querySelector('.wt-st[data-i="' + i + '"] output'), n = st ? +st.textContent : 1;
        if (m.v) { lo += m.v * n; hi += m.v * n; if (m.from) from = true; ln.push([x.name + (n > 1 ? ' × ' + n : ''), aed(m.v * n)]); txt.push(x.name + (n > 1 ? ' x ' + n : '') + ': ' + aed(m.v * n)); }
        else if (m.lo) { lo += m.lo * n; hi += m.hi * n; ln.push([x.name + (n > 1 ? ' × ' + n : ''), aed(m.lo * n) + ' – ' + Math.round(m.hi * n).toLocaleString('en-US')]); txt.push(x.name + ': ' + aed(m.lo * n) + ' – ' + aed(m.hi * n)); }
        else if (m.q) { q.push(x.name); }
      });
      var range = hi > lo, tot = range ? aed(lo) + ' – ' + Math.round(hi).toLocaleString('en-US') : aed(lo);
      var msg = 'Hello Brightlink, my estimate for ' + title() + (k === 'b' ? ' (' + head[2] + ')' : pkg ? ' (' + head[1] + ')' : '') + ':\n' + txt.join('\n') + (q.length ? '\nTo be quoted: ' + q.join(', ') : '') + '\nEstimated total: ' + tot + '\nPlease send me a full quote.';
      out.innerHTML = '<div class="wt-pc">' + (ln.length ? ln.map(function (l) { return '<div class="wt-ln"><span>' + esc(l[0]) + '</span><em></em><b>' + l[1] + '</b></div>'; }).join('') : '<p class="wt-note">Tick at least one item.</p>') + (q.length ? '<div class="wt-ln wt-lq"><span>' + esc(q.join(', ')) + '</span><em></em><b>Quoted separately</b></div>' : '') + '</div>' +
        '<div class="wt-total"><small>' + (from ? 'Estimated total, starting from' : 'Estimated total') + '</small><div class="wt-t">' + tot + '</div></div><p class="wt-note">An estimate built from the table on this page. Final fees depend on your case; we confirm everything in writing before you pay.</p>' + actions(lo, msg, ln.map(function (l) { return l[0]; }).join(', '));
      wireCopy(out, msg);
    }
    draw(); after(table, box);
  }

  /* 3. eligibility check from the "Property Eligibility" section */
  function eligibility(h) {
    var sec = h.closest('section') || h.parentNode; if (!sec || sec.querySelector('.wt-elig')) return;
    var tx = clean(sec.textContent), m = tx.match(/AED\s?([\d.,]+)\s?(million|m\b)/i), min = m ? parseFloat(m[1].replace(/,/g, '')) * 1e6 : 0;
    if (!min) return;
    var spouse = /spouse|married/i.test(tx), mort = /mortgag/i.test(tx), off = /off-?plan/i.test(tx), multi = /multiple|combine/i.test(tx);
    var box = shell('elig', ICON.shield, ['Eligibility check', 'Does your property qualify?'], 'A first check in a few seconds. Nothing is saved.');
    var body = box.querySelector('.wt-body');
    body.innerHTML = '<form class="wt-form"><label class="wt-f"><span>Total property value (AED)' + (multi ? ', all properties together' : '') + '</span><input inputmode="numeric" name="v" placeholder="' + Math.round(min).toLocaleString('en-US') + '" required></label>' +
      '<label class="wt-f"><span>Who owns it?</span><select name="o"><option value="me">Only me</option>' + (spouse ? '<option value="sp">Me and my spouse</option>' : '') + '<option value="ot">Me and someone else</option></select></label>' +
      (mort ? '<label class="wt-f"><span>Is it mortgaged?</span><select name="m"><option value="0">No</option><option value="1">Yes</option></select></label>' : '') +
      (off ? '<label class="wt-f"><span>Ready or off-plan?</span><select name="p"><option value="0">Ready (title deed)</option><option value="1">Off-plan (Oqood)</option></select></label>' : '') +
      '<button class="wt-btn wt-apply" type="submit">Check my eligibility ' + ICON.arr + '</button></form><div class="wt-res" aria-live="polite"></div>';
    var f = body.querySelector('form'), res = body.querySelector('.wt-res');
    f.v.addEventListener('input', function () { var n = f.v.value.replace(/[^\d]/g, ''); f.v.value = n ? (+n).toLocaleString('en-US') : ''; });
    f.onsubmit = function (e) {
      e.preventDefault();
      var v = +f.v.value.replace(/[^\d]/g, ''), o = f.o.value, mg = f.m && f.m.value === '1', op = f.p && f.p.value === '1';
      var good = v >= min && o !== 'ot', need = [];
      if (op) need.push('Statement of Account (SOA) from the developer');
      if (mg) need.push('NOC from your bank');
      if (o === 'sp') need.push('Attested marriage certificate');
      var head = v >= min ? (o === 'ot' ? 'Joint ownership needs a review' : 'Your property looks eligible') : 'Below the AED ' + (min / 1e6) + ' million benchmark';
      var text = v >= min ? (o === 'ot' ? 'Shared ownership with someone other than your spouse is checked case by case. Send us the title deed and we will confirm.' : 'Your stated value meets the AED ' + (min / 1e6) + ' million benchmark. Ownership and documents are still verified by the authorities.') : (multi ? 'You can combine eligible properties to reach the benchmark, or we can check another Golden Visa route for you.' : 'We can check another Golden Visa route for you.');
      var msg = 'Hello Brightlink, eligibility check for ' + title() + ':\nProperty value: AED ' + v.toLocaleString('en-US') + '\nOwnership: ' + f.o.options[f.o.selectedIndex].text + (f.m ? '\nMortgaged: ' + (mg ? 'Yes' : 'No') : '') + (f.p ? '\nType: ' + (op ? 'Off-plan' : 'Ready') : '') + '\nResult: ' + head;
      res.className = 'wt-res ' + (good ? 'ok' : 'warn');
      res.innerHTML = '<h5>' + esc(head) + '</h5><p>' + esc(text) + '</p>' + (need.length ? '<p class="wt-need"><b>You will also need:</b> ' + esc(need.join(', ')) + '</p>' : '') + '<p class="wt-note">A first screening, not a decision. The authorities decide eligibility.</p><div class="wt-acts"><a class="wt-btn wt-apply" href="' + applyHref(0, head) + '">Apply now ' + ICON.arr + '</a><a class="wt-btn wt-wa" target="_blank" rel="noopener" href="' + waHref(msg) + '">' + ICON.wa + ' Continue on WhatsApp</a></div>';
    };
    var wrap = sec.querySelector('.blc-wrap') || sec; wrap.appendChild(box);
  }

  /* 4. tickable document checklist */
  function checklist(h) {
    var sec = h.closest('section') || h.parentNode, grid = sec && sec.querySelector('.blc-steps-grid,.blc-cards');
    if (!grid || grid.classList.contains('wt-docs')) return;
    var cards = [].slice.call(grid.children).filter(function (c) { return c.querySelector('h3,h4,b,strong'); });
    if (cards.length < 2) return;
    grid.classList.add('wt-docs');
    var names = cards.map(function (c) { return clean((c.querySelector('h3,h4,b,strong') || c).textContent); });
    var bar = d.createElement('div'); bar.className = 'wt-dbar'; bar.setAttribute('data-keep', '1');
    bar.innerHTML = '<span class="wt-dc">' + ICON.doc + ' <b>0</b> of ' + cards.length + ' ready</span><span class="wt-dp"><i></i></span><a class="wt-btn wt-wa" target="_blank" rel="noopener" href="#">' + ICON.wa + ' Send my list</a>';
    grid.parentNode.insertBefore(bar, grid);
    var hint = d.createElement('p'); hint.className = 'wt-note wt-dhint'; hint.textContent = 'Tap each document you already have. We reply with what is missing.'; grid.parentNode.insertBefore(hint, grid);
    function upd() {
      var got = cards.map(function (c) { return c.classList.contains('wt-got'); }), n = got.filter(Boolean).length;
      bar.querySelector('b').textContent = n; bar.querySelector('.wt-dp i').style.width = (n / cards.length * 100) + '%';
      bar.querySelector('a').href = waHref('Hello Brightlink, I need help with: ' + title() + '\n\nDocuments I have:\n' + (names.filter(function (_, i) { return got[i]; }).map(function (x) { return '✅ ' + x; }).join('\n') || '–') + '\n\nStill missing:\n' + (names.filter(function (_, i) { return !got[i]; }).map(function (x) { return '▫️ ' + x; }).join('\n') || '–'));
    }
    cards.forEach(function (c) {
      c.classList.add('wt-dcard'); c.setAttribute('role', 'checkbox'); c.setAttribute('aria-checked', 'false'); c.tabIndex = 0;
      var t = d.createElement('span'); t.className = 'wt-tick'; t.innerHTML = ICON.ok; c.appendChild(t);
      var tg = function () { c.classList.toggle('wt-got'); c.setAttribute('aria-checked', c.classList.contains('wt-got')); upd(); };
      c.addEventListener('click', tg); c.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tg(); } });
    });
    upd();
  }

  function run() {
    var page = d.querySelector('.bl-page') || d.body;
    page.querySelectorAll('table').forEach(function (t) {
      if (t.closest('.wt-box') || t.getAttribute('data-wt')) return;
      var hr = t.querySelector('tr'); if (!hr) return;
      var head = [].map.call(hr.children, function (c) { return clean(c.textContent); });
      t.setAttribute('data-wt', '1');
      if (/^participant|^applicant/i.test(head[0]) && head.length >= 4 && /total/i.test(head[head.length - 1])) return family(t);
      if (head.length === 2 && /^(service|item|cost item|component|expense|fee component|service item|service \/ fee type|fee type)$/i.test(head[0]) && /cost|amount|fee|aed|range/i.test(head[1])) return items(t);
      if (head.length === 3 && /^service/i.test(head[0]) && /normal/i.test(head[1]) && /vip/i.test(head[2])) return items(t);
    });
    page.querySelectorAll('h2,h3').forEach(function (h) {
      var t = clean(h.textContent);
      if (/^property eligibility$/i.test(t)) eligibility(h);
      else if (/^documents? checklist$/i.test(t)) checklist(h);
    });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { setTimeout(run, 50); }); else setTimeout(run, 50);
})();
