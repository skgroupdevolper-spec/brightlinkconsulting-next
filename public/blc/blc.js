/* Brightlink — small helpers for the finished pages: phone menu, blog filter, reading progress, reveal on scroll */
(function () {
  var d = document;
  // blog: filter the articles by category
  var chips = d.querySelector('.blc-chips');
  if (chips) {
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      [].forEach.call(chips.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); });
      var c = b.getAttribute('data-cat');
      [].forEach.call(d.querySelectorAll('.blc-post-card'), function (card) {
        card.hidden = !!c && (' ' + card.getAttribute('data-cats') + ' ').indexOf(' ' + c + ' ') < 0;
      });
    });
  }
  // reading progress bar at the top
  var bar = d.querySelector('.bl-progbar');
  if (bar) {
    var upd = function () {
      var h = d.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
    };
    addEventListener('scroll', upd, { passive: true });
    upd();
  }
  // things that appear while scrolling (the template's .bl-rv)
  var rv = d.querySelectorAll('.bl-rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in', 'bl-in', 'is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    [].forEach.call(rv, function (el) { io.observe(el); });
  }
  // phone menu (the template's menu button)
  var btn = d.querySelector('header [aria-label*="menu" i], header .bl-burger, header button[aria-expanded]');
  var menu = d.querySelector('.bl-mmenu, .bl-mobile-menu, header .bl-mm');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.style.display = open ? '' : 'none';
      d.documentElement.classList.toggle('blc-menu-open', open);
    });
  }
})();
/* phone menu of the content pages (the main pages use the template's own engine) */
(function () {
  var d = document;
  var panel = d.querySelector('.blc-mpanel');
  if (!panel) return;
  function set(open) {
    panel.hidden = !open;
    d.documentElement.style.overflow = open ? 'hidden' : '';
    [].forEach.call(d.querySelectorAll('header button[aria-label="Open menu"]'), function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var l = b.getAttribute('aria-label') || '';
    if (l === 'Open menu') { e.preventDefault(); set(true); }
    else if (l === 'Close menu' && panel.contains(b)) { e.preventDefault(); set(false); }
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) set(false); });
})();
