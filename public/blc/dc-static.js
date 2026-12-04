/* Pages edited in the admin are shown exactly as saved (without the page engine redrawing them):
   this starts their 3D and moving parts the same way the engine does. */
(function () {
  if (window.__scan3d) return;
  var mounted = [];
  var EAGER = { heroglobe: 1, sand: 1, herofx: 1, lang: 1, brand: 1 };
  window.__scan3d = function () {
    mounted = mounted.filter(function (h) { if (!document.contains(h)) { try { h.__dispose && h.__dispose(); } catch (e) {} return false; } return true; });
    var reg = window.__mount3d || {};
    if (!window.__lazyIO) window.__lazyIO = new IntersectionObserver(function (es) { es.forEach(function (en) { if (!en.isIntersecting) return; var h = en.target; window.__lazyIO.unobserve(h); h.__near = 1; window.__scan3d(); }); }, { rootMargin: '900px 0px' });
    document.querySelectorAll('[data-3d]').forEach(function (h) {
      if (h.getAttribute('data-mounted') === '1') return;
      var t = h.getAttribute('data-3d'), fn = reg[t];
      if (!fn) return;
      if (!EAGER[t] && !h.__near) { if (!h.__obs) { h.__obs = 1; window.__lazyIO.observe(h); } return; }
      h.setAttribute('data-mounted', '1');
      try { h.__dispose = fn(h) || null; } catch (e) { console.error(e); }
      mounted.push(h);
    });
  };
  document.addEventListener('click', function (e) { var f = e.target.closest && e.target.closest('[data-doc]'); if (f && window.__docsGo) window.__docsGo(f.getAttribute('data-doc')); });
  function go() { window.__scan3d(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  addEventListener('load', go);
})();
