/* Services hub FAQ: the questions are written into the page; this switches the answer shown in the reader. */
(function () {
  var d = document, WA = 'https://wa.me/971566556645?text=';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  d.addEventListener('click', function (e) {
    var q = e.target.closest && e.target.closest('.kt-svcfaq .kt-fq'); if (!q) return;
    var w = q.closest('.kt-faq'), r = w.querySelector('.kt-fr'), qs = [].slice.call(w.querySelectorAll('.kt-fq')), i = +q.getAttribute('data-i');
    qs.forEach(function (b, j) { b.classList.toggle('on', j === i); });
    var Q = q.getAttribute('data-q'), A = q.getAttribute('data-a');
    r.innerHTML = '<span class="kt-fbig">0' + (i + 1) + '</span><small>Question ' + (i + 1) + ' of ' + qs.length + '</small><h3>' + esc(Q) + '</h3><i class="kt-fbar"></i><div class="kt-fa"><p>' + esc(A) + '</p></div><p class="kt-fmore">Still unsure? <a target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, a question: ' + Q) + '">Ask an advisor on WhatsApp</a></p>';
    r.classList.remove('kt-pop'); void r.offsetWidth; r.classList.add('kt-pop');
  });
})();
