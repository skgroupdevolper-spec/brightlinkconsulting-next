/* Contact page: live Dubai office clock — analog face, digital time, open/closed and a countdown to the next change. Hours: Mon–Sat 9:00–18:00 (Dubai).
   The clock itself is written into the page; this only moves the hands (on whichever copy is on screen). */
(function () {
  var d = document;
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function dubai() { var n = new Date(); return new Date(n.getTime() + n.getTimezoneOffset() * 60000 + 4 * 3600000); }
  function dur(m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + 'h ' : '') + r + 'm'; }
  function set(c, sel, fn) { var el = c.querySelector(sel); if (el) fn(el); }
  function tick() {
    var c = d.querySelector('.ck-card'); if (!c) return;
    var t = dubai(), h = t.getHours(), m = t.getMinutes(), s = t.getSeconds(), wd = t.getDay(), now = h * 60 + m;
    set(c, '.ck-sc', function (e) { e.style.transform = 'rotate(' + s * 6 + 'deg)'; });
    set(c, '.ck-mn', function (e) { e.style.transform = 'rotate(' + (m * 6 + s * .1) + 'deg)'; });
    set(c, '.ck-hr', function (e) { e.style.transform = 'rotate(' + ((h % 12) * 30 + m * .5) + 'deg)'; });
    set(c, '.ck-time', function (e) { e.textContent = t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' }); });
    set(c, '.ck-day', function (e) { e.textContent = DAYS[wd] + ', ' + t.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + ' · GST (UTC+4)'; });
    var open = wd !== 0 && now >= 540 && now < 1080, txt, next, w = '0%';
    c.classList.add('ck-live'); c.classList.toggle('is-open', open);
    if (open) { txt = 'Open now'; next = 'Closes in ' + dur(1080 - now) + ' · walk in or call'; w = ((now - 540) / 540 * 100).toFixed(1) + '%'; }
    else {
      var add, dd = wd; if (now >= 1080 || wd === 0) { add = 1440 - now; dd = (wd + 1) % 7; if (dd === 0) add += 1440; add += 540; } else add = 540 - now;
      txt = 'Closed now'; next = 'Opens in ' + dur(add) + ' · WhatsApp us anytime';
    }
    set(c, '.ck-st', function (e) { e.textContent = txt; });
    set(c, '.ck-next', function (e) { e.textContent = next; });
    set(c, '.ck-bar b', function (e) { e.style.width = w; });
  }
  tick(); setInterval(tick, 1000);
})();
