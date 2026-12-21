/* Brightlink — Service Library (3D bookshelf).
   The 3D engine (about 1.2 MB) is fetched only when the shelf comes close to the screen,
   so pages open fast; the shelf itself is in w-library-3d.mjs and looks exactly the same. */
window.__mount3d = window.__mount3d || {};
window.__mount3d.shelf = function (host) {
  var dispose = null, gone = false;
  import('./w-library-3d.mjs?v=1').then(function (m) { if (!gone) dispose = m.mountShelf(host); }).catch(function (e) { console.error(e); });
  return function () { gone = true; try { if (dispose) dispose(); } catch (e) { /* nothing to undo */ } };
};
if (window.__scan3d) window.__scan3d();
