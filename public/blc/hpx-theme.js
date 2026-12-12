/* Brightlink theme for the pages built from the client's HTML (.hpx): marks section bands, card grids,
   timelines, tables, link buttons and forms for hpx-theme.css; adds the policy checkbox to every form and
   sends a form that the page itself does not handle to WhatsApp. */
(function () {
  var WA = '971566556645';
  function txt(e) { return (e && e.textContent || '').replace(/\s+/g, ' ').trim(); }
  function run(root) {
    if (!root || root.__hxDone) return;
    root.__hxDone = 1;
    var secs = [].filter.call(root.children, function (s) { return s.tagName === 'SECTION' && !s.hidden; });
    var lastDark = true, light = 0, isFV = /\bhpx-fv/.test(root.className);
    function isDarkBg(el) {
      if (/\b(fv-dark|dark|dk|bg-dark|is-dark|fv-cta)\b/.test(el.className)) return true;
      var cs = getComputedStyle(el), m = (cs.backgroundColor || '').match(/[\d.]+/g);
      if (m && (m[3] === undefined || +m[3] > .6)) return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 90;
      if (/gradient/.test(cs.backgroundImage)) { var c = cs.backgroundImage.match(/rgba?\([^)]*\)|#[0-9a-f]{3,6}/gi) || []; return c.length && c.every(function (x) { var n = x.match(/[\d.]+/g); return n && (0.299 * n[0] + 0.587 * n[1] + 0.114 * n[2]) < 90; }); }
      // text colour tells it too: a section written in white is a dark one
      var tc = (getComputedStyle(el.querySelector('h2') || el).color || '').match(/[\d.]+/g);
      return tc && (0.299 * tc[0] + 0.587 * tc[1] + 0.114 * tc[2]) > 200;
    }
    var darkFirst = secs.map(isDarkBg);
    secs.forEach(function (s, i) {
      s.classList.add('hpx-band');
      if (darkFirst[i]) { s.classList.add(isFV ? 'hpx-dkown' : 'hpx-dark'); lastDark = true; return; }
      var hasForm = s.querySelector('form,input:not([type=checkbox]):not([type=radio]),select,textarea');
      var hasTable = s.querySelector('table');
      var hasFaq = s.querySelectorAll('details').length > 2;
      var visual = s.querySelector(':scope > .grid > article, :scope > ol, :scope > .grid > .tile, :scope > .cards > *');
      // a dark band for every third plain content section, never two dark ones in a row, never the first
      if (i > 0 && !lastDark && !hasForm && !hasTable && !hasFaq && visual && (i % 3 === 2 || s.classList.contains('dark'))) {
        s.classList.add('hpx-dark'); lastDark = true;
      } else {
        lastDark = false;
        if (light++ % 2) s.classList.add('hpx-warm');
      }
    });

    // a 3D icon for every section, picked from its heading
    var IC = [
      [/faq|question/i, 'mm-res-faqs'], [/refund|payment|cancell|reject/i, 'mm-bank-account'], [/track|status|framework|after.?care|aftercare/i, 'mm-res-track'],
      [/cost|fee|price|planner|budget|calculat|quotation/i, 'mm-res-cost-calc'], [/document|checklist|evidence|paper|photo/i, 'mm-document-clearing'],
      [/eligib|who can|requirement|qualif/i, 'mm-res-eligibility'], [/resource|official|reference|source|guidance|regulat|law/i, 'mm-res-resources'],
      [/glossary|definition|terms/i, 'mm-res-glossary'], [/newborn|baby/i, 'newborn'], [/maid|domestic/i, 'maid'], [/family|dependent|children|spouse|parent/i, 'family'],
      [/golden/i, 'golden-passport'], [/saudi|umrah|hajj|nusuk|ksa/i, 'mm-saudi-1-year-visa'], [/transit/i, 'mm-48-hour-transit'],
      [/passport|identity|emirates id|medical|insurance|health/i, 'id-card'], [/work|employ|labour|staff|hr\b|payroll|workforce|wps/i, 'work-visa'],
      [/vat|tax/i, 'mm-vat-registration'], [/bank/i, 'mm-bank-account'], [/invest/i, 'investor-visa'], [/free.?zone/i, 'mm-free-zone-company'],
      [/office|workspace|premises|desk/i, 'mm-office-setup'], [/translat|legal|court|probate|will|death|legacy/i, 'mm-legal-translation'],
      [/notary|attorney|poa/i, 'mm-power-of-attorney'], [/attest|mofa|embassy|consulate/i, 'mm-mofa-attestation'], [/property|valuation|estate|ejari|tenancy/i, 'mm-property-valuation'],
      [/trademark|brand|media|marketing|website|design/i, 'mm-trademark'], [/licen|renewal|amend/i, 'mm-licence-renewal'],
      [/company|business|setup|structure|mainland|sponsor|ownership|trading|sector/i, 'mm-mainland-company'],
      [/tourist|travel|visit|trip|arrival|stay|air|road|sea|journey/i, 'mm-uae-tourist-visa'], [/type|route|option|choose|compare|package|level/i, 'mm-uae-visa-types'],
      [/why|benefit|advantage|overview/i, 'mm-why-the-uae'], [/plan|contact|enquir|start|apply|ready|next/i, 'mm-pro-services'],
      [/process|step|how|timeline|checkpoint/i, 'mm-res-eligibility']
    ];
    function pick(t) { for (var k = 0; k < IC.length; k++) if (IC[k][0].test(t)) return IC[k][1]; return ''; }
    function img(name, cls) { var m = document.createElement('img'); m.src = '/blc/img/' + name + '.webp'; m.alt = ''; m.className = cls; m.loading = 'lazy'; m.decoding = 'async'; m.width = 96; m.height = 96; m.setAttribute('aria-hidden', 'true'); return m; }
    var used = {};
    secs.forEach(function (s) {
      var h = s.querySelector(':scope > h2'); if (!h) return;
      var name = pick(txt(h)) || 'mm-why-the-uae';
      s.classList.add('hpx-has-ic');
      s.appendChild(img(name, 'hpx-ic3d'));
      s.classList.add('hpx-box-rv');
    });

    // card rows that are really steps ("1 / Evidence", "Step 2", "03 Submit") become a timeline
    root.querySelectorAll('.grid,.steps,.cards,.fv-grid,.fv-cards,div').forEach(function (g) {
      if (g.closest('form,.hpx-tl,ol') || g.classList.contains('hpx-stepper') || !g.parentNode) return;
      var kids = [].filter.call(g.children, function (c) { return /^(ARTICLE|DIV|LI)$/.test(c.tagName); });
      if (kids.length < 3 || kids.length !== g.children.length) return;
      var rx = /^\s*(?:step\s*)?0?(\d{1,2})\s*(?:[\/.)·:–-]|\s)\s*/i;
      // a "STEP 01" label above the title counts too
      // "Day 0", "Days 1 to 3", "Week 2", "Stage 3": a sequence in time
      var timeRx = /^\s*(day|days|week|weeks|month|months|stage|phase)\b/i;
      var timed = kids.every(function (c) { var h = (c.querySelector('h3,h4') || c.querySelector('b:not(.hp-node b),strong')); return h && timeRx.test(txt(h)) && !c.querySelector('input,select,button,table'); });
      var sec0 = g.closest('section'), hd = sec0 ? txt(sec0.querySelector('h2')) : '';
      var stepsy = kids.every(function (c) { return /step|stage|journey|timeline|phase/i.test(c.className); }) || /process|steps?\b|journey|how (it|we|brightlink)|timeline|from .+ to |stages|workflow|roadmap|checkpoints|coordinat/i.test(hd);
      // a "STEP 01" label above the title, or a bare "01" when the section is a process
      var lab = function (c) { var f = c.firstElementChild; return f && f.children.length === 0 && (/^\s*step\s*0?(\d{1,2})\s*$/i.test(txt(f)) || (stepsy && /^\s*0?\d{1,2}\s*$/.test(txt(f)))) ? f : null; };
      if (isFV && !timed) return;
      if (!/\b(grid|steps|cards|fv-grid|fv-cards)\b/.test(g.className) && !timed && !(stepsy && kids.every(lab))) return;
      var ok = timed || kids.every(function (c, i) {
        if (c.querySelector('input,select,button,table')) return false;
        var l = lab(c); if (l) return +/(\d+)/.exec(txt(l))[1] === i + 1;
        var h = (c.querySelector('h3,h4') || c.querySelector('b:not(.hp-node b),strong')); var m = h && rx.exec(txt(h)); return m && +m[1] === i + 1;
      });
      if (!ok) return;
      var ol = document.createElement('ol'); ol.className = 'hpx-steps-from-cards';
      kids.forEach(function (c) {
        var li = document.createElement('li'), l = lab(c), h = (c.querySelector('h3,h4') || c.querySelector('b:not(.hp-node b),strong')), b = document.createElement('b');
        b.textContent = (l || timed) ? txt(h) : txt(h).replace(rx, '');
        li.appendChild(b);
        [].forEach.call(c.childNodes, function (n) { if (n !== h && n !== l && !(n.nodeType === 1 && (n.contains(h) || n.classList.contains('hp-node')))) li.appendChild(n.cloneNode(true)); });
        ol.appendChild(li);
      });
      g.parentNode.replaceChild(ol, g);
    });

    // card grids
    if (!isFV) root.querySelectorAll('.grid, .cards, .two, .three').forEach(function (g) {
      var kids = [].filter.call(g.children, function (c) { return /^(ARTICLE|DIV|A|LI)$/.test(c.tagName) && !c.matches('.result,.tablewrap,.scroll,form,[hidden]') && !c.querySelector('input,select,textarea,table'); });
      if (kids.length < 2 || kids.length !== g.children.length) return;
      var n = kids.length, cols = n <= 4 ? n : (n % 4 === 0 ? 4 : n % 3 === 0 ? 3 : n === 5 ? 3 : n === 7 ? 4 : 4);
      if (g.closest('.hpx-tl') || g.closest('.hpx-card')) return;
      g.classList.add('hpx-cards');
      g.style.setProperty('--cols', cols);
      var cardIc = kids.map(function (c) { if (c.firstElementChild && /^\s*\d{1,2}\s*$/.test(c.firstElementChild.textContent)) return ''; var t = txt(c.querySelector('h3,h4,b')); return t && !c.querySelector('svg,img,.flag,.metric,.big,.price,.amount') ? pick(t) : ''; });
      var allIc = n <= 6 && cardIc.every(Boolean) && new Set(cardIc).size === cardIc.length;
      kids.forEach(function (c, k) {
        c.classList.add('hpx-card', 'hpx-rv');
        c.style.transitionDelay = (k % 4) * 70 + 'ms';
        if (c.tagName === 'A') return; // the card is the link itself
        var links = c.querySelectorAll('a[href]');
        var onlyLink = links.length === 1 && txt(c).length - txt(links[0]).length < 4;
        if (onlyLink) { c.classList.add('hpx-linkcard'); return; }
        links.forEach(function (a) { if (!a.classList.contains('btn') && !a.classList.contains('cta') && a.closest('p,div,article') === c || (a.parentNode.tagName === 'P' && txt(a.parentNode) === txt(a))) a.classList.add('hpx-chip'); });
        // a number badge for cards that have no icon of their own, in grids of three or more
        // 3D icons only when every card of the row gets one; otherwise all get numbers, so a row looks even
        if (allIc && cardIc[k]) { c.insertBefore(img(cardIc[k], 'hpx-card-ic'), c.firstChild); return; }
        // the card already starts with its own number ("01"): that number becomes the badge
        var first = c.firstElementChild;
        if (first && /^\s*\d{1,2}\s*$/.test(first.textContent) && !first.children.length) { first.classList.add('hpx-badge'); return; }
        // no extra badge when the card already says its number ("01 / AML programme")
        if (/^\s*0?\d{1,2}\s*[\/.·:–-]/.test(txt(c.querySelector('h3,h4,.eyebrow,.num,small')))) return;
        if (n >= 3 && !c.querySelector('svg,img,.num,.number,.icon,.ico,.symbol,.flag,.metric,.big,.price,.amount') && c.querySelector('h3,h4,b')) {
          var b = document.createElement('span'); b.className = 'hpx-badge'; b.setAttribute('aria-hidden', 'true');
          b.textContent = (k + 1 < 10 ? '0' : '') + (k + 1);
          c.insertBefore(b, c.firstChild);
        }
      });
    });

    // a label and its field that sit side by side in a grid become one block, so the fields line up
    root.querySelectorAll('label[for]').forEach(function (l) {
      var f = l.nextElementSibling;
      if (!f || !f.matches('input:not([type=checkbox]):not([type=radio]),select,textarea') || l.closest('.hpx-fld')) return;
      var w = document.createElement('div'); w.className = 'hpx-fld';
      l.parentNode.insertBefore(w, l); w.appendChild(l); w.appendChild(f);
      var o = w.nextElementSibling; if (o && o.tagName === 'OUTPUT') w.appendChild(o);
    });
    // a row of tick boxes: a grid of tick cards
    root.querySelectorAll('div,fieldset').forEach(function (g) {
      var ls = [].filter.call(g.children, function (c) { return c.tagName === 'LABEL' && c.querySelector('input[type=checkbox]'); });
      if (ls.length >= 3 && !g.closest('form.hpx-formcard') && !g.classList.contains('hpx-checks')) g.classList.add('hpx-checks');
    });
    // step choosers: a row of three or more buttons that switch what is shown below
    if (!isFV) root.querySelectorAll('div,nav').forEach(function (g) {
      var bs = [].filter.call(g.children, function (c) { return c.tagName === 'BUTTON'; });
      if (bs.length < 3 || bs.length !== g.children.length || g.closest('form,.hpx-send')) return;
      g.classList.remove('hpx-cards'); g.classList.add('hpx-stepper'); g.style.setProperty('--n', bs.length);
      bs.forEach(function (b, k) { b.setAttribute('data-n', k + 1); b.textContent = txt(b).replace(/^\s*0?\d{1,2}\s*[.·:)–-]?\s*/, ''); });
      var on = function (b) { var k = bs.indexOf(b); bs.forEach(function (x, j) { x.classList.toggle('hpx-on', x === b); x.classList.toggle('hpx-done', j < k); }); g.style.setProperty('--p', bs.length > 1 ? k / (bs.length - 1) : 1); };
      bs.forEach(function (b) { b.addEventListener('click', function () { on(b); }); });
      var cur = bs.filter(function (b) { return b.matches('[aria-pressed=true],[aria-selected=true],[aria-current],.active,.on,.is-active,.selected,.sel'); })[0];
      on(cur || bs[0]);
      // "Next" / "Previous" buttons elsewhere in the section move the highlight too
      var sec = g.closest('section');
      if (sec) sec.querySelectorAll('button').forEach(function (b) {
        if (bs.indexOf(b) >= 0) return;
        var t = txt(b);
        if (/^next/i.test(t) || /^prev|^back/i.test(t)) b.addEventListener('click', function () {
          var i = bs.findIndex(function (x) { return x.classList.contains('hpx-on'); });
          i = Math.max(0, Math.min(bs.length - 1, i + (/^next/i.test(t) ? 1 : -1)));
          on(bs[i]);
        });
      });
    });
    // every other plain button: the site's pill style, a light one for reset / print / back
    if (!isFV) root.querySelectorAll('button').forEach(function (b) {
      if (b.closest('.hpx-stepper,form.hpx-formcard,summary,.hp-tree,.hpx-send') || b.hasAttribute('aria-pressed') || !txt(b) || b.classList.contains('btn') || b.classList.contains('cta')) return;
      if (b.parentElement && [].filter.call(b.parentElement.children, function (c) { return c.tagName === 'BUTTON'; }).length >= 3 && !/reset|print|clear|next|prev/i.test(txt(b))) return;
      b.classList.add(/reset|print|clear|previous|back|cancel|remove|close/i.test(txt(b)) ? 'secondary' : 'hpx-btn');
    });

    // timelines: numbered lists of steps
    root.querySelectorAll(isFV ? 'ol.hpx-steps-from-cards' : 'section > ol, section > div > ol, ol.steps, ol.timeline, ol.journey, ol.hpx-steps-from-cards').forEach(function (ol) {
      if (ol.classList.contains('hpx-tl') || ol.closest('form,details,table,nav,.hp-tree')) return;
      var lis = [].filter.call(ol.children, function (l) { return l.tagName === 'LI'; });
      if (lis.length < 3) return;
      ol.classList.add('hpx-tl');
      if (lis.length <= 4) { ol.classList.add('hpx-tl-row'); ol.style.setProperty('--n', lis.length); }
      lis.forEach(function (l) {
        l.classList.add('hpx-rv');
        // "Title — text" in one line: the title becomes a heading
        if (!l.querySelector('b,strong,h3,h4') && l.childNodes.length === 1) {
          var t = txt(l), m = t.match(/^([^.:—–-]{3,60})[:—–-]\s+(.+)$/);
          if (m) l.innerHTML = '<b></b><p></p>', l.firstChild.textContent = m[1], l.lastChild.textContent = m[2];
        }
      });
    });

    // tables in a rounded, lined box
    root.querySelectorAll('table').forEach(function (t) {
      if (t.closest('.hpx-tw')) return;
      var p = t.parentElement;
      if (p && p.children.length === 1 && /tablewrap|scroll|table/.test(p.className)) { p.classList.add('hpx-tw', 'hpx-rv'); return; }
      var w = document.createElement('div'); w.className = 'hpx-tw hpx-rv';
      t.parentNode.insertBefore(w, t); w.appendChild(t);
    });

    // link lists in "related", "resources" and "links" sections become buttons
    secs.forEach(function (s) {
      var h = txt(s.querySelector('h2'));
      if (!/related|resource|links|explore|guidance|reference|official|connected|useful|next step/i.test(h)) return;
      s.querySelectorAll('a[href]').forEach(function (a) {
        if (a.closest('.hpx-linkcard') || a.classList.contains('btn') || a.classList.contains('cta') || a.closest('form,nav')) return;
        a.classList.add('hpx-chip');
      });
    });

    // forms: a card, the policy checkbox, and WhatsApp when the page itself does nothing with the form
    root.querySelectorAll('form').forEach(function (f) {
      if (f.closest('.hp-tree')) return;
      var fields = f.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,select');
      if (!fields.length) return;
      var isContact = f.querySelector('textarea, input[type=email], input[type=tel], input[name*=name i], input[id*=name i]') || /whatsapp|send|enquir|request|submit|contact|book/i.test(txt(f.querySelector('button,[type=submit]')));
      if (!isContact) return;
      f.classList.add('hpx-formcard');
      if (!f.querySelector('.hpx-policy') && !/privacy|policy|terms|consent|agree/i.test(txt(f))) {
        var l = document.createElement('label'); l.className = 'hpx-policy';
        l.innerHTML = '<input type="checkbox" required> <span>I agree to the <a href="/privacy-policy/" target="_blank">Privacy Policy</a>, the <a href="/terms-and-conditions/" target="_blank">Terms</a> and the <a href="/refund-policy/" target="_blank">Refund Policy</a>, and I am happy to be contacted on WhatsApp.</span>';
        var btn = f.querySelector('button:not([type=button]),[type=submit]') || f.querySelector('button');
        if (btn) { var host = btn.parentNode === f ? btn : btn.closest('form > *'); f.insertBefore(l, host); } else f.appendChild(l);
      }
      var pol = f.querySelector('.hpx-policy input,label input[required][type=checkbox]');
      function blocked(ev) {
        if (pol && !pol.checked) {
          ev.preventDefault(); ev.stopImmediatePropagation();
          var box = pol.closest('label'); if (box) { box.classList.remove('hpx-need'); void box.offsetWidth; box.classList.add('hpx-need'); box.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
          return true;
        }
      }
      f.addEventListener('submit', blocked, true);
      // buttons that do not submit (onclick handlers) are held back too until the box is ticked
      f.querySelectorAll('button[type=button],button[onclick],a.btn[onclick]').forEach(function (b) {
        if (/whatsapp|send|enquir|request|submit|continue|book/i.test(txt(b))) b.addEventListener('click', blocked, true);
      });
      // a form with no handler of its own goes to WhatsApp with what the visitor typed
      f.addEventListener('submit', function (ev) {
        setTimeout(function () {}, 0);
        if (ev.defaultPrevented) return;
        ev.preventDefault();
        var parts = [txt(document.querySelector('h1')) + ' enquiry'];
        f.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,select').forEach(function (x) {
          if (!x.value) return;
          var lab = x.labels && x.labels[0] ? txt(x.labels[0]).replace(txt(x), '').slice(0, 40) : (x.placeholder || x.name || '');
          parts.push((lab ? lab + ': ' : '') + x.value);
        });
        f.querySelectorAll('input[type=checkbox]:checked,input[type=radio]:checked').forEach(function (x) {
          if (x.closest('.hpx-policy')) return;
          var lab = x.closest('label'); if (lab) parts.push('✓ ' + txt(lab));
        });
        window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(parts.join('\n')), '_blank', 'noopener');
      });
    });

    // refund / cancellation sections: read-and-agree box with the policy and a button to go ahead
    secs.forEach(function (s) {
      var h = txt(s.querySelector('h2'));
      if (!/refund|cancell|rejection|payment terms/i.test(h) || s.querySelector('.hpx-refund')) return;
      var box = document.createElement('div'); box.className = 'hpx-refund';
      box.innerHTML = '<label class="hpx-policy"><input type="checkbox"> <span>I have read and accept the <a href="/refund-policy/" target="_blank">Refund Policy</a> and the <a href="/terms-and-conditions/" target="_blank">Terms</a>: government fees are not refundable once submitted.</span></label>' +
        '<div class="hpx-refund-b"><a class="secondary" href="/refund-policy/" target="_blank">Read the refund policy</a><a class="btn hpx-go" href="#" aria-disabled="true">Continue on WhatsApp</a></div>';
      s.appendChild(box);
      var cb = box.querySelector('input'), go = box.querySelector('.hpx-go');
      cb.addEventListener('change', function () { go.setAttribute('aria-disabled', cb.checked ? 'false' : 'true'); });
      go.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (!cb.checked) { var l = cb.closest('label'); l.classList.remove('hpx-need'); void l.offsetWidth; l.classList.add('hpx-need'); return; }
        window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(txt(document.querySelector('h1')) + '\nI have read the refund policy and terms and would like to go ahead.'), '_blank', 'noopener');
      });
    });

    // checklists and choosers that only sit on the page get a "Send to WhatsApp" button
    secs.forEach(function (s) {
      if (s.querySelector('a[href*="wa.me"],.hpx-send')) return;
      var boxes = [].filter.call(s.querySelectorAll('input[type=checkbox],input[type=radio],select,input:not([type]),input[type=text],input[type=number],input[type=date],button[aria-pressed],[role=tab]'), function (x) { return !x.closest('form.hpx-formcard,.hpx-policy,details,nav'); });
      if (boxes.length < 2) return;
      var bar = document.createElement('div'); bar.className = 'hpx-send';
      bar.innerHTML = '<a class="btn hpx-wa" href="#" role="button">Send this to WhatsApp</a><small>Your choices from this section go to our advisor as a WhatsApp message. Nothing is sent until you press send in WhatsApp.</small>';
      s.appendChild(bar);
      bar.firstChild.addEventListener('click', function (ev) {
        ev.preventDefault();
        var out = [txt(document.querySelector('h1')), txt(s.querySelector('h2'))];
        s.querySelectorAll('select,input,textarea').forEach(function (x) {
          if (x.closest('.hpx-send,form.hpx-formcard,.hpx-policy')) return;
          var lab = x.closest('label') ? txt(x.closest('label')).replace(x.tagName === 'SELECT' ? txt(x) : '', '').trim() : (x.labels && x.labels[0] ? txt(x.labels[0]) : (x.placeholder || x.id || ''));
          if (x.type === 'checkbox' || x.type === 'radio') { if (x.checked) out.push('✓ ' + (lab || x.value)); return; }
          var val = x.tagName === 'SELECT' ? (x.options[x.selectedIndex] || {}).text : x.value;
          if (val) out.push((lab ? lab.slice(0, 50) + ': ' : '') + val);
        });
        s.querySelectorAll('button[aria-pressed=true],[role=tab][aria-selected=true],.active,.on,.selected').forEach(function (b) { if (!b.closest('.hpx-send') && txt(b).length < 80) out.push('• ' + txt(b)); });
        s.querySelectorAll('.result,output,[aria-live]').forEach(function (r) { var t = txt(r); if (t && t.length < 400) out.push(t); });
        window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(out.filter(Boolean).join('\n')), '_blank', 'noopener');
      });
    });

    // very long grids and lists: the first 12, then "Show all"
    root.querySelectorAll('.grid,.cards,.hpx-cards,ul,.countries,.chips,div').forEach(function (g) {
      if (g.closest('nav,form,.hpx-tl,.hp-tree,header,footer,.dk,select') || g.__hxLong) return;
      var kids = [].filter.call(g.children, function (c) { return !c.matches('script,style,[hidden]'); });
      if (kids.length <= 16 || kids.some(function (c) { return c.querySelector('input,select,textarea,details'); })) return;
      if (kids.some(function (c) { return c.offsetHeight > 400; })) return;
      g.__hxLong = 1;
      kids.slice(12).forEach(function (c) { c.classList.add('hpx-more-h'); });
      var b = document.createElement('button'); b.type = 'button'; b.className = 'secondary hpx-more';
      b.textContent = 'Show all ' + kids.length; b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', function () { var open = g.classList.toggle('hpx-more-open'); b.setAttribute('aria-expanded', open); b.textContent = open ? 'Show fewer' : 'Show all ' + kids.length; });
      g.parentNode.insertBefore(b, g.nextSibling);
    });
    // timelines fill as you scroll: the line grows and each number turns red when it is reached
    var tls = [].slice.call(root.querySelectorAll('ol.hpx-tl'));
    if (tls.length) {
      var tick = function () {
        var vh = innerHeight;
        tls.forEach(function (ol) {
          var r = ol.getBoundingClientRect(), row = ol.classList.contains('hpx-tl-row') && innerWidth >= 900;
          var pr = Math.max(0, Math.min(1, (vh * 0.62 - r.top) / Math.max(1, r.height)));
          [].forEach.call(ol.children, function (li, k) {
            var lr = li.getBoundingClientRect();
            var on = row ? pr > 0 && (k / ol.children.length) <= pr + 0.02 : lr.top < vh * 0.62;
            li.classList.toggle('hpx-act', on);
          });
          if (row) { var n = ol.querySelectorAll('.hpx-act').length; pr = n / ol.children.length; }
          ol.style.setProperty('--hxp', pr.toFixed(3));
        });
      };
      var raf = 0; addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; tick(); }); }, { passive: true });
      addEventListener('resize', tick); tick();
    }
    // numbered boxes light up one after another while they are on screen, then start again
    root.querySelectorAll('.hpx-cards').forEach(function (g) {
      var cards = [].filter.call(g.children, function (c) { return c.querySelector('.hpx-badge'); });
      if (cards.length < 3) return;
      g.classList.add('hpx-cycle');
      var i = -1, tm = 0;
      var step = function () { cards.forEach(function (c) { c.classList.remove('hpx-hot'); }); i = (i + 1) % cards.length; cards[i].classList.add('hpx-hot'); };
      var start = function () { if (!tm) { step(); tm = setInterval(step, 1500); } }, stop = function () { clearInterval(tm); tm = 0; };
      g.addEventListener('mouseenter', stop); g.addEventListener('mouseleave', start);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es[0].isIntersecting ? start() : stop(); }, { threshold: 0.25 }).observe(g); else start();
    });
    root.classList.add('hpx-ready');
    // reveal on scroll
    var els = root.querySelectorAll('.hpx-rv,.hpx-box-rv');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('hpx-in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('hpx-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    els.forEach(function (e) { io.observe(e); });
    // anything still hidden after a while (printing, odd browsers) shows anyway
    setTimeout(function () { els.forEach(function (e) { e.classList.add('hpx-in'); }); }, 6000);
  }
  // Print buttons: a branded page with the checklist (✓ ticked, ✗ not yet) that saves as a PDF, and a WhatsApp button
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function printSection(sec) {
    var title = txt(document.querySelector('h1')), h = txt(sec.querySelector('h2')) || 'Checklist';
    var items = [];
    sec.querySelectorAll('input[type=checkbox]').forEach(function (x) {
      if (x.closest('.hpx-policy,.bl-policy,.hpx-refund')) return;
      var l = x.closest('label') || x.parentNode; var t = txt(l); if (t) items.push([t, x.checked]);
    });
    sec.querySelectorAll('.dk-i').forEach(function (b) { items.push([txt(b), b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true']); });
    var fields = [];
    sec.querySelectorAll('select,input:not([type=checkbox]):not([type=radio]):not([type=hidden]),textarea').forEach(function (x) {
      if (x.closest('.hpx-policy,.bl-policy')) return;
      var v = x.tagName === 'SELECT' ? (x.options[x.selectedIndex] || {}).text : x.value; if (!v) return;
      var l = x.closest('label'); var lab = l ? txt(l).replace(x.tagName === 'SELECT' ? txt(x) : '', '').trim() : (x.labels && x.labels[0] ? txt(x.labels[0]) : (x.placeholder || ''));
      fields.push([lab, v]);
    });
    var done = items.filter(function (i) { return i[1]; }).length;
    var wa = 'https://wa.me/' + WA + '?text=' + encodeURIComponent([title, h].concat(fields.map(function (f) { return f[0] + ': ' + f[1]; })).concat(items.map(function (i) { return (i[1] ? '✓ ' : '✗ ') + i[0]; })).join('\n'));
    var d = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    var html = '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(h + ' · Brightlink') + '</title><style>' +
      '@page{size:A4;margin:16mm}*{box-sizing:border-box}body{margin:0;font:14px/1.55 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#141012;background:#f6f1ef}' +
      '.pg{max-width:800px;margin:24px auto;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 20px 60px -30px rgba(60,10,20,.4)}' +
      '.hd{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:22px 28px;background:#fff;color:#141012}.hd img{height:38px}.hd small{color:#5d5155;font-size:12px;text-align:right}' +
      '.bar{height:4px;background:linear-gradient(90deg,#ff4d5a,#EB2433,#b80f1c)}.bd{padding:26px 28px}.k{color:#EB2433;font-weight:700;font-size:11px;letter-spacing:.16em;text-transform:uppercase}h1{margin:4px 0 2px;font-size:22px}h2{margin:0 0 18px;font-size:16px;color:#5d5155;font-weight:600}' +
      '.sum{display:flex;align-items:center;gap:12px;margin:0 0 18px;padding:12px 16px;border-radius:12px;background:#fff6f7;border:1px solid #f6d9dd}.sum b{font-size:20px;color:#EB2433}' +
      'ul{list-style:none;margin:0;padding:0}li{display:flex;gap:12px;align-items:flex-start;padding:11px 14px;margin:0 0 8px;border:1px solid #efe3e5;border-radius:12px}li i{flex:0 0 24px;height:24px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;color:#fff}li.y i{background:#13a74e}li.n i{background:#EB2433}li.n span{color:#5d5155}' +
      'table{width:100%;border-collapse:collapse;margin:0 0 18px}td{padding:9px 12px;border-bottom:1px solid #efe3e5}td:first-child{color:#5d5155;width:45%}' +
      '.ft{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:16px 28px;background:#faf6f4;font-size:12px;color:#5d5155}.act{display:flex;gap:10px;justify-content:center;margin:18px}.act a,.act button{padding:12px 22px;border-radius:999px;border:0;font:600 14px sans-serif;cursor:pointer;text-decoration:none}.act button{background:#EB2433;color:#fff}.act a{background:#13a74e;color:#fff}' +
      '@media print{body{background:#fff}.pg{margin:0;box-shadow:none;border-radius:0}.act{display:none}}</style></head><body>' +
      '<div class="act"><button onclick="print()">Save as PDF / Print</button><a href="' + esc(wa) + '" target="_blank" rel="noopener">Send to WhatsApp</a></div>' +
      '<div class="pg"><div class="hd"><img src="' + location.origin + '/blc/img/bl-wordmark.png" alt="BRIGHTLINK" style="font:800 22px sans-serif;color:#EB2433"><small>Brightlink Management Consultancy<br>' + esc(d) + '</small></div><div class="bar"></div><div class="bd">' +
      '<div class="k">' + esc(title) + '</div><h1>' + esc(h) + '</h1><h2>Prepared on brightlinkconsulting.ae</h2>' +
      (items.length ? '<div class="sum"><b>' + done + ' / ' + items.length + '</b> ready</div>' : '') +
      (fields.length ? '<table>' + fields.map(function (f) { return '<tr><td>' + esc(f[0]) + '</td><td><b>' + esc(f[1]) + '</b></td></tr>'; }).join('') + '</table>' : '') +
      '<ul>' + items.map(function (i) { return '<li class="' + (i[1] ? 'y' : 'n') + '"><i>' + (i[1] ? '✓' : '✗') + '</i><span>' + esc(i[0]) + '</span></li>'; }).join('') + '</ul>' +
      '</div><div class="ft"><span>+971 56 655 6645 · info@brightlinkconsulting.ae</span><span>brightlinkconsulting.ae</span></div></div>' +
      '<div class="act"><button onclick="print()">Save as PDF / Print</button><a href="' + esc(wa) + '" target="_blank" rel="noopener">Send to WhatsApp</a></div>' +
      '<script>window.onload=function(){setTimeout(function(){print()},400)}<\/script></body></html>';
    var w = window.open('', '_blank');
    if (!w) { window.print(); return; }
    w.document.open(); w.document.write(html); w.document.close();
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.hpx button, .hpx a');
    if (!b || !/print/i.test(txt(b)) || b.closest('.hpx-send')) return;
    var sec = b.closest('section'); if (!sec) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    printSection(sec);
  }, true);

  function go() { document.querySelectorAll('.hp-root').forEach(function (r) { r.classList.add('hpx'); }); document.querySelectorAll('.hpx').forEach(run); }
  if (document.readyState === 'complete') setTimeout(go, 30); else window.addEventListener('load', function () { setTimeout(go, 30); });
  // a slow page still gets its theme
  setTimeout(go, 2500);
})();
