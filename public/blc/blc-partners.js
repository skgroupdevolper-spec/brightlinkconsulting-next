/* "Our partners": logos the team approved in Admin → Referral partners. Hidden while there are none. */
(function () {
  if (!window.fetch) return;
  function run() {
  var box = document.querySelector('[data-bl-partners]');
  if (!box || box.dataset.done) return;
  box.dataset.done = '1';
  fetch('/api/partners', { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : { partners: [] }; }).then(function (d) {
    var list = (d && d.partners) || [];
    if (!list.length) return;
    var row = box.querySelector('.bl-partners-row');
    list.forEach(function (p) {
      if (!/^\/uploads\/|^https:\/\//.test(p.logo || '')) return;
      var el = document.createElement(p.url && /^https?:\/\//.test(p.url) ? 'a' : 'span');
      el.className = 'bl-partner';
      if (el.tagName === 'A') { el.href = p.url; el.target = '_blank'; el.rel = 'noopener nofollow'; }
      var img = document.createElement('img');
      img.src = p.logo; img.alt = p.name || 'Partner'; img.loading = 'lazy'; img.decoding = 'async';
      el.title = p.name || '';
      el.appendChild(img);
      row.appendChild(el);
    });
    if (row.children.length) box.hidden = false;
  }).catch(function () {});
  }
  // the home page draws its sections a moment after loading
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 400); }); else setTimeout(run, 400);
  setTimeout(run, 2000);
})();
