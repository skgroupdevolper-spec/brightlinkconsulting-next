/* Other languages: translate the texts that page scripts add in the browser (tools, checks, quote forms, new sections).
   Texts go to the site's own translation service once; answers are kept in this browser for next time. */
(function () {
  var d = document, lang = (d.documentElement.lang || 'en').toLowerCase().split('-')[0];
  var m = location.pathname.match(/^\/([a-z]{2})(?=\/)/); if (m) lang = m[1];
  if (lang === 'en' || !m) return;
  var ROOTS = '.dk,.ft-g,.fvc,.fvc-sec,.pr-home,.sh-hero,.gtree,.v2,.sv-tool,.bk-sec,.ct-sec,.vt-sec,.pr-sec,.pk-sit,.gv-sec,.ml-sec,.pl-sec,.fz-sec,.kt-band,.kt-faq,.kt-steps,.kt-choose,.kt-total,.kt-ready,.rv-sec,.tc,.tl-list,.rt-bar,.rt-meter,.df-box,.pk-grid,.ck-card,.cw-grid,.kt-next,.ask-strip,.kt-svcfaq,.bl-ck,.hfq,.cfq';
  var KEY = 'blc-i18n-' + lang, cache = {};
  try { cache = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  var done = typeof WeakSet !== 'undefined' ? new WeakSet() : null, outs = {};
  Object.keys(cache).forEach(function (k) { outs[cache[k]] = 1; });
  function letters(s) { return /[A-Za-z]{2}/.test(s); }
  // a heading split by an accent word is translated as one sentence (the accent colour is dropped)
  function flatten() {
    [].forEach.call(d.querySelectorAll(ROOTS), function (root) {
      [].forEach.call(root.querySelectorAll('h1,h2,h3,h4,b,p,small,label span'), function (el) {
        if (el.__flat || !el.querySelector('em,i,mark,strong') || el.querySelector('svg,img,input,button,a,div,br')) return;
        // a label of its own inside the element ("Processing<em>Pending</em>": empty, or written right against the text
        // with no space) is not part of a sentence: joining would glue two words and lose the label
        if ([].some.call(el.querySelectorAll('em,i,mark,strong'), function (x) { var p = x.previousSibling, t = x.textContent; if (!t.trim()) return true; return p && p.nodeType === 3 && /\S$/.test(p.nodeValue) && /^\S/.test(t); })) return;
        el.__flat = 1; el.textContent = el.textContent.replace(/\s+/g, ' ').trim();
      });
    });
  }
  function collect() {
    flatten();
    var nodes = [], attrs = [];
    [].forEach.call(d.querySelectorAll(ROOTS), function (root) {
      var w = d.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|SVG|TEXT)$/i.test(p.nodeName) || p.closest('.notranslate,[translate=no],svg')) return 2; var t = n.nodeValue.trim(); return t.length > 1 && letters(t) && !outs[t] ? 1 : 2; } });
      for (var n; (n = w.nextNode());) if (!done || !done.has(n)) nodes.push(n);
      [].forEach.call(root.querySelectorAll('[placeholder],[aria-label]'), function (el) { ['placeholder', 'aria-label'].forEach(function (a) { var v = el.getAttribute(a); if (v && letters(v) && !outs[v]) attrs.push([el, a, v]); }); });
    });
    return { nodes: nodes, attrs: attrs };
  }
  function apply(c) {
    c.nodes.forEach(function (n) { var t = n.nodeValue.trim(); if (cache[t]) { n.nodeValue = n.nodeValue.replace(t, cache[t]); if (done) done.add(n); } });
    c.attrs.forEach(function (a) { if (cache[a[2]]) a[0].setAttribute(a[1], cache[a[2]]); });
  }
  // texts the page scripts wrote anywhere on the page: the site's own translations first (no request per text)
  if (!window.__blMapReady) window.__blMapReady = new Promise(function (res) { var t = setTimeout(res, 2500); fetch((function () { var pl = d.querySelector('link[rel=preload][href^="/api/site-i18n/"]'); return pl ? pl.getAttribute('href') : '/api/site-i18n/' + lang; })()).then(function (r) { return r.ok ? r.json() : {}; }).then(function (m) { window.__blMap = m || {}; clearTimeout(t); res(); }, function () { clearTimeout(t); res(); }); });
  function look0(m, k) { if (!window.__blLook) applyMap(d.createElement('i')); return window.__blLook(m, k); }
  function applyMap(root) {
    var mp = window.__blMap; if (!mp) return;
    root = root || d.body;
    // a single text written by a script
    if (root.nodeType === 3) { var p0 = root.parentNode; if (!p0 || /^(SCRIPT|STYLE|TEXTAREA|TEMPLATE)$/i.test(p0.nodeName) || (p0.closest && p0.closest('.notranslate,[translate=no],.bl-full-tr'))) return; var k0 = root.nodeValue.replace(/\s+/g, ' ').trim(), t0 = /[A-Za-z]{2}/.test(k0) && look0(mp, k0); if (t0) { root.nodeValue = root.nodeValue.replace(root.nodeValue.trim(), t0); outs[t0] = 1; } return; }
    if (root.nodeType !== 1) return;
    var w = d.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA|TEMPLATE)$/i.test(p.nodeName) || (p.closest && p.closest('.notranslate,[translate=no]'))) return 2; return /[A-Za-z]{2}/.test(n.nodeValue) ? 1 : 2; } });
    var look = window.__blLook || (window.__blLook = function (m, k) { if (!k) return ''; if (m[k]) return m[k]; var x = /^([\s\u2190-\u21ff\u203a\u00bb\u2022\u00b7+\u2013\u2014:#*]*)([\s\S]*?)([\s\u2190-\u21ff\u203a\u00bb\u2022\u00b7+\u2013\u2014:.!?*]*)$/.exec(k); if (x && x[2] && x[2] !== k && m[x[2]]) return x[1] + m[x[2]] + x[3];
      // a lone English article between two links ("…Privacy Policy, the Terms…") has no word in Arabic, Urdu or Persian
      if (/^(ar|ur|fa)/.test(lang) && /^[\s,]*(the|a|an)[\s,]*$/i.test(k)) return k.replace(/\b(the|a|an)\b/i, '').replace(/\s+/g, ' ') || ' ';
      // a number written next to a text by a page script: "1 Discover", "STAGE 5 / 6", "Step 2 of 4"
      var y = /^(\d+[.)]?\s+)(\D[\s\S]*)$/.exec(k); if (y && m[y[2]]) return y[1] + m[y[2]];
      y = /^([\s\S]*?\D)(\s*\d+\s*(?:\/|of)\s*\d+)$/i.exec(k); if (y) { var t0 = m[y[1].trim()] || m[y[1].trim().charAt(0) + y[1].trim().slice(1).toLowerCase()]; if (t0) return t0 + y[2].replace(/\bof\b/i, '/'); }
      // a text with numbers written in ("231 services, one trusted team", "Show all 125 services"): the same text with {n}
      var nums = k.match(/\d[\d,.]*\d|\d/g); if (nums) { var t2 = m[k.replace(/\d[\d,.]*\d|\d/g, '{n}')]; if (t2) { var ni = 0; return t2.replace(/\{n\}/g, function () { return nums[ni++] || ''; }); } }
      return ''; });
    // a heading split into one tag per word: show its whole sentence translated, not the words one by one
    var fulls = [].slice.call(root.querySelectorAll('[data-full]')); if (root.matches && root.matches('[data-full]')) fulls.unshift(root);
    fulls.forEach(function (el) {
      if (el.__blFull || el.classList.contains('bl-full-tr')) return; var t = look(mp, el.getAttribute('data-full')); if (!t) return;
      // the highlighted word of the English heading (coloured, italic, underlined…): the same look on the translation's last word
      var hs = [].filter.call(el.querySelectorAll('span,em,i,mark,strong,b'), function (x) { return /[A-Za-z]/.test(x.textContent) && !x.querySelector('span,em,i,mark,strong,b') && !x.classList.contains('bl-w'); });
      var hx = el.getAttribute('data-hl') === 'end' && hs.length ? hs[hs.length - 1].cloneNode(true) : null;
      el.__blFull = 1; el.classList.add('bl-full-tr'); el.textContent = t;
      var mm = hx && !/^(zh|ja)/.test(lang) && /^([\s\S]*\s)(\S+?)([.,!?\u060c\u061f\u06d4\u3002]*)$/.exec(t);
      if (mm) {
        var tw = d.createTreeWalker(hx, NodeFilter.SHOW_TEXT), tn, first = true;
        while ((tn = tw.nextNode())) { tn.nodeValue = first ? mm[2] : ''; first = false; }
        el.textContent = ''; el.appendChild(d.createTextNode(mm[1])); el.appendChild(hx); if (mm[3]) el.appendChild(d.createTextNode(mm[3]));
      }
    });
    for (var n; (n = w.nextNode());) { if (n.parentNode.closest && n.parentNode.closest('.bl-full-tr')) continue; var k = n.nodeValue.replace(/\s+/g, ' ').trim(), tr = look(mp, k); if (tr) { n.nodeValue = n.nodeValue.replace(n.nodeValue.trim(), tr); outs[tr] = 1; } }
    [].forEach.call(root.querySelectorAll('[placeholder],a[aria-label],button[aria-label],input[aria-label],[title],img[alt]'), function (el) { if (/^(NAV|HEADER|SECTION|ASIDE|MAIN|FOOTER)$/.test(el.tagName) || el.closest('header,.blc-mpanel,.bl-tabbar,.blc-dock')) return; ['placeholder', 'aria-label', 'title', 'alt'].forEach(function (a) { var v = el.getAttribute(a); if (v && mp[v.trim()]) el.setAttribute(a, mp[v.trim()]); }); });
  }
  var busy = false, again = false;
  function run() {
    if (busy) { again = true; return; } busy = true;
    applyMap();
    var c = collect(); apply(c);
    var need = {}; c.nodes.forEach(function (n) { var t = n.nodeValue.trim(); if (!cache[t] && !outs[t]) need[t] = 1; }); c.attrs.forEach(function (a) { if (!cache[a[2]]) need[a[2]] = 1; });
    var list = Object.keys(need).slice(0, 250);
    if (!list.length) { busy = false; if (again) { again = false; run(); } return; }
    fetch('/api/ui-text', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: lang, texts: list }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        (j.texts || []).forEach(function (t, i) { if (t && t !== list[i]) { cache[list[i]] = t; outs[t] = 1; } else outs[list[i]] = 1; });
        try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) {}
        apply(collect());
      })
      .catch(function () {})
      .then(function () { busy = false; if (again) { again = false; setTimeout(run, 50); } });
  }
  var tm = 0; function soon() { clearTimeout(tm); tm = setTimeout(run, 120); }
  // new parts (tools, sliders, cards) are translated in the same moment they are added, before the screen shows them;
  // texts not in the site's translations are asked for a little later (soon). Until the translations have arrived
  // (first visit only: later they come from the browser's store), a new part with English in it waits hidden,
  // at most 3 seconds, so English never flashes up first.
  var held = [], ready = false;
  function release() { held.forEach(function (el) { if (el.__blHold) { el.__blHold = 0; el.style.visibility = el.__blVis || ''; } }); held = []; }
  setTimeout(release, 3000);
  var mo = new MutationObserver(function (recs) {
    if (ready && window.__blMap) {
      recs.forEach(function (r) { if (r.type === 'characterData') applyMap(r.target); else [].forEach.call(r.addedNodes, function (n) { applyMap(n); }); });
      soon(); return;
    }
    if (ready) { soon(); return; }
    recs.forEach(function (r) { [].forEach.call(r.addedNodes, function (n) {
      if (n.nodeType !== 1 || n.__blHold || /^(SCRIPT|STYLE|LINK|META|IFRAME)$/.test(n.nodeName) || (n.closest && n.closest('.notranslate,[translate=no]'))) return;
      if (((n.textContent || '').match(/[A-Za-z]{3,}/g) || []).length < 2) return;
      n.__blHold = 1; n.__blVis = n.style.visibility; n.style.visibility = 'hidden'; held.push(n);
    }); });
  });
  function watch() { if (d.body) mo.observe(d.body, { childList: true, subtree: true, characterData: true }); else d.addEventListener('DOMContentLoaded', watch); }
  watch();
  function start() { ready = true; run(); release(); }
  // no waiting for pictures to load: translation starts as soon as the page is read and its translations have arrived
  function boot() { window.__blMapReady.then(start, start); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})();
