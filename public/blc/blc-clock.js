/* Contact page: live Dubai office clock — analog face, digital time, open/closed and a countdown to the next change. Hours: Mon–Sat 9:00–18:00 (Dubai). */
(function () {
  var d = document; if (!d.querySelector('.om3') || d.querySelector('.ck-card')) return;
  var c = d.createElement('div'); c.className = 'ck-card';
  var ticks = ''; for (var i = 0; i < 60; i++) ticks += '<i style="transform:rotate(' + i * 6 + 'deg)" class="' + (i % 5 ? '' : 'ck-h') + '"></i>';
  c.innerHTML = '<div class="ck-face" aria-hidden="true">' + ticks + '<span class="ck-12">12</span><span class="ck-3">3</span><span class="ck-6">6</span><span class="ck-9">9</span><b class="ck-hr"></b><b class="ck-mn"></b><b class="ck-sc"></b><em></em></div>' +
    '<div class="ck-info"><span class="ck-k">Dubai office · live</span><b class="ck-time"></b><span class="ck-day"></span><span class="ck-st"></span><div class="ck-bar"><b></b></div><span class="ck-next"></span></div>';
  function place() { var map = d.querySelector('.om3'); if (map && !c.isConnected) map.parentNode.insertBefore(c, map); }
  place();
  function keepIn(el, place) { var n = 0, t = setInterval(function () { if (!el.isConnected) place(); if (++n > 40) clearInterval(t); }, 400); if (window.MutationObserver) { var mo = new MutationObserver(function () { if (!el.isConnected) place(); }); mo.observe(document.body, { childList: true, subtree: true }); setTimeout(function () { mo.disconnect(); }, 20000); } }
  keepIn(c, place);
  var hr = c.querySelector('.ck-hr'), mn = c.querySelector('.ck-mn'), sc = c.querySelector('.ck-sc');
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function dubai() { var n = new Date(); return new Date(n.getTime() + n.getTimezoneOffset() * 60000 + 4 * 3600000); }
  function dur(m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + 'h ' : '') + r + 'm'; }
  function tick() {
    var t = dubai(), h = t.getHours(), m = t.getMinutes(), s = t.getSeconds(), wd = t.getDay(), now = h * 60 + m;
    sc.style.transform = 'rotate(' + s * 6 + 'deg)'; mn.style.transform = 'rotate(' + (m * 6 + s * .1) + 'deg)'; hr.style.transform = 'rotate(' + ((h % 12) * 30 + m * .5) + 'deg)';
    c.querySelector('.ck-time').textContent = t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' });
    c.querySelector('.ck-day').textContent = DAYS[wd] + ', ' + t.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + ' · GST (UTC+4)';
    var open = wd !== 0 && now >= 540 && now < 1080, st = c.querySelector('.ck-st'), nx = c.querySelector('.ck-next'), bar = c.querySelector('.ck-bar b');
    c.classList.toggle('is-open', open);
    if (open) { st.textContent = 'Open now'; nx.textContent = 'Closes in ' + dur(1080 - now) + ' · walk in or call'; bar.style.width = ((now - 540) / 540 * 100).toFixed(1) + '%'; }
    else {
      var add = 0, dd = wd; if (now >= 1080 || wd === 0) { add = 1440 - now; dd = (wd + 1) % 7; if (dd === 0) { add += 1440; } add += 540; } else add = 540 - now;
      st.textContent = 'Closed now'; nx.textContent = 'Opens in ' + dur(add) + ' · WhatsApp us anytime'; bar.style.width = '0%';
    }
  }
  tick(); setInterval(tick, 1000);
})();
