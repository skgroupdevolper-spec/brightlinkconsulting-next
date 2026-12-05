/* Services hub: questions answered, in the same reader as the service pages. */
(function () {
  var d = document, WA = 'https://wa.me/971566556645?text=';
  var path = location.pathname.replace(/^\/[a-z]{2}(?=\/)/, '');
  function keepIn(el, place) { var n = 0, t = setInterval(function () { if (!el.isConnected) place(); if (++n > 40) clearInterval(t); }, 400); if (window.MutationObserver) { var mo = new MutationObserver(function () { if (!el.isConnected) place(); }); mo.observe(document.body, { childList: true, subtree: true }); setTimeout(function () { mo.disconnect(); }, 20000); } }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* ---------- 11. services hub: questions answered, in the same reader as service pages ---------- */
  var svcFaq = function () {
    if (!/^\/services\/?$/.test(path) || d.querySelector('.kt-svcfaq')) return;
    var Q = [
      ['Which services does Brightlink handle?', 'Golden Visas and residence visas, family sponsorship, company setup on the mainland, in free zones and offshore, PRO and Amer work, corporate tax and VAT, bank accounts, attestation, legal translation, power of attorney and wills. Use the directory above to see every service.'],
      ['How do I know what it will cost?', 'Tell us what you need and an advisor sends one itemised quote: government fees at cost, and our service fee stated clearly. Nothing is charged before you agree to it.'],
      ['Do I need to visit the office?', 'Most work starts on WhatsApp or by phone. Some steps, such as medicals and Emirates ID biometrics, need you in person. You are also welcome at our office in Crystal Tower, Business Bay, Monday to Saturday, 9:00 am to 6:00 pm.'],
      ['Which documents should I prepare?', 'It depends on the service. Each service page has a checklist you can tick, and your advisor confirms the exact list for your case before anything is submitted.'],
      ['Can you help with more than one service at once?', 'Yes. Many clients combine a company setup with visas, a bank account and tax registration. One advisor coordinates every step so you are not passed between offices.'],
      ['How do I start?', 'Press Apply now and choose your service, or message us on WhatsApp. An advisor replies with your route, the documents and a fixed price.']
    ];
    var host = d.querySelector('.rv-sec'); if (!host) return;
    var sec = d.createElement('section'); sec.className = 'kt-svcfaq';
    sec.innerHTML = '<div class="kt-svcfaq-in"><p class="pl-k">Questions</p><h2>Before you <em>get started</em></h2><div class="blc-accs">' + Q.map(function (q) { return '<details class="blc-acc"><summary>' + esc(q[0]) + '</summary><div class="blc-acc-b"><p>' + esc(q[1]) + '</p></div></details>'; }).join('') + '</div></div>';
    var place = function () { var h = d.querySelector('.rv-sec'); if (h && !sec.isConnected) h.parentNode.insertBefore(sec, h); }; host.parentNode.insertBefore(sec, host);
    var a = sec.querySelector('.blc-accs'), data = Q.map(function (q) { return { q: q[0], a: '<p>' + esc(q[1]) + '</p>' }; });
    var w = d.createElement('div'); w.className = 'kt-faq';
    w.innerHTML = '<div class="kt-fl"><p class="kt-fh"><span></span>' + data.length + ' questions</p>' + data.map(function (x, i) { return '<button type="button" class="kt-fq" data-i="' + i + '"><i>0' + (i + 1) + '</i>' + esc(x.q) + '</button>'; }).join('') + '</div><div class="kt-fr" aria-live="polite"></div>';
    a.parentNode.insertBefore(w, a);
    var mq = matchMedia('(min-width: 900px)'); var sync = function () { if (mq.matches) a.style.setProperty('display', 'none', 'important'); else a.style.removeProperty('display'); }; sync(); mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync);
    var qs = [].slice.call(w.querySelectorAll('.kt-fq')), r = w.querySelector('.kt-fr');
    function show(i) { qs.forEach(function (q, j) { q.classList.toggle('on', j === i); }); r.innerHTML = '<span class="kt-fbig">0' + (i + 1) + '</span><small>Question ' + (i + 1) + ' of ' + data.length + '</small><h3>' + esc(data[i].q) + '</h3><i class="kt-fbar"></i><div class="kt-fa">' + data[i].a + '</div><p class="kt-fmore">Still unsure? <a target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, a question: ' + data[i].q) + '">Ask an advisor on WhatsApp</a></p>'; r.classList.remove('kt-pop'); void r.offsetWidth; r.classList.add('kt-pop'); }
    w.addEventListener('click', function (e) { var q = e.target.closest('.kt-fq'); if (q) show(+q.getAttribute('data-i')); });
    show(0);
    keepIn(sec, place);
  };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', svcFaq); else setTimeout(svcFaq, 0);
  var tries = 0, rt = setInterval(function () { if (d.querySelector('.kt-svcfaq') || ++tries > 30) return clearInterval(rt); svcFaq(); }, 500);
})();
