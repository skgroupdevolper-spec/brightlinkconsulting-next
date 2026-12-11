/* Every form in the page content: a light hint inside each empty box (taken from its label, gone as soon as you type). */
(function () {
  var d = document;
  function run() {
    var P = d.querySelector('.bl-page') || d.querySelector('main');
    if (!P) return;
  /* form boxes get a light hint inside (it disappears as soon as you type), taken from the field's label */
    function hints() {
      [].forEach.call(P.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=number]):not([type=date]):not([type=range]):not([type=hidden]):not([placeholder]),textarea:not([placeholder])'), function (f) {
        var l = f.closest('label') || (f.id && P.querySelector('label[for="' + f.id + '"]'));
        var t = l ? [].map.call(l.childNodes, function (n) { return n.nodeType === 3 ? n.textContent : (n.tagName && !/INPUT|SELECT|TEXTAREA/.test(n.tagName) ? n.textContent : ''); }).join(' ').replace(/\s+/g, ' ').replace(/[*:]/g, '').trim() : (f.name || '');
        var k = (t + ' ' + (f.name || '') + ' ' + f.type).toLowerCase(), h;
        if (f.type === 'email' || /e-?mail/.test(k)) h = 'name@company.com';
        else if (f.type === 'tel' || /phone|whatsapp|mobile/.test(k)) h = '+971 50 000 0000';
        else if (/full name|^name|your name|\bname\b/.test(k) && !/company|trade|business|file/.test(k)) h = 'Your full name';
        else if (/company|business name|organi[sz]ation/.test(k)) h = 'Company name';
        else if (/search/.test(k)) h = 'Type to search…';
        else if (f.tagName === 'TEXTAREA') h = 'Tell us briefly what you need…';
        else if (t) h = 'Enter ' + t.charAt(0).toLowerCase() + t.slice(1);
        if (h) f.setAttribute('placeholder', h.slice(0, 60));
      });
    }
    hints(); new MutationObserver(function () { hints(); }).observe(P, { childList: true, subtree: true });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', run); else run();
})();
