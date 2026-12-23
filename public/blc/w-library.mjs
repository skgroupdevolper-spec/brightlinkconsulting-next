/* Brightlink — Service Library.
   Computers: the 3D bookshelf. Its engine (about 1.2 MB) is fetched in quiet time after the page has loaded,
   so the shelf is ready before it is reached and scrolling never waits for it.
   Phones and tablets: the book covers only, as plain links — nothing to download, nothing that holds the scroll. */
(function () {
  var BOOKS = [
    ['I', 'Golden Visa', 'Residency', '10-year UAE residency, done right.', '#C4121F', '#F4D29A', '/golden-visa/'],
    ['II', 'Business Setup', 'Company formation', 'Mainland, free zone & offshore.', '#141012', '#EB2433', '/business-setup/'],
    ['III', 'Family Visas', 'Sponsorship', 'Spouse, children, parents and newborns.', '#E8B4B8', '#7d0f18', '/uae-family-visa-sponsorship/'],
    ['IV', 'PRO & Amer', 'Government services', 'Paperwork without the queues.', '#C4121F', '#FFD9A0', '/services/'],
    ['V', 'Tax & VAT', 'Compliance', 'VAT, corporate tax and UBO — on time.', '#1B2F6B', '#F4D29A', '/mandatory-corporate-tax-registration-in-the-uae/'],
    ['VI', 'Bank Accounts', 'Banking', 'Corporate and personal, with KYC ready.', '#E9413F', '#FFFFFF', '/services/corporate-bank-account-opening-uae/'],
    ['VII', 'Attestation & Legal', 'Documents', 'Attestation, translation, POA and wills.', '#14532D', '#F7C9CE', '/services/embassy-and-mofa-attestation-uae/'],
    ['VIII', 'Global Visas', 'Travel', 'From Dubai to anywhere in the world.', '#F2EBE3', '#C4121F', '/services/'],
  ];
  var small = window.matchMedia('(max-width: 900px), (pointer: coarse) and (max-width: 1100px)').matches;
  var CSS =
    '.libc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;padding:6px 2px 4px}' +
    '@media (min-width:600px){.libc{grid-template-columns:repeat(4,minmax(0,1fr))}}' +
    '.libc a{position:relative;aspect-ratio:2/3;display:flex;flex-direction:column;justify-content:space-between;gap:6px;padding:16px 12px 14px 20px;border-radius:5px 12px 12px 5px;' +
    'background:linear-gradient(140deg,var(--c),color-mix(in srgb,var(--c) 72%,#000));color:var(--f);text-decoration:none;overflow:hidden;' +
    'box-shadow:inset 7px 0 0 rgba(0,0,0,.22),inset 8px 0 0 rgba(255,255,255,.08),0 10px 24px rgba(0,0,0,.32);transition:transform .2s ease}' +
    '.libc a:active{transform:scale(.97)}' +
    '.libc a::after{content:"";position:absolute;inset:8px 8px 8px 15px;border:1px solid color-mix(in srgb,var(--f) 55%,transparent);border-radius:3px 8px 8px 3px;pointer-events:none}' +
    '.libc .r{font:700 12px/1 Georgia,serif;letter-spacing:.18em;opacity:.85}' +
    '.libc .k{display:block;font-size:10px;line-height:1.3;font-weight:700;letter-spacing:.14em;text-transform:uppercase;opacity:.8}' +
    '.libc b{display:block;font-size:clamp(17px,5vw,22px);line-height:1.1;font-weight:800;margin-top:4px}' +
    '.libc em{font-style:normal;font-size:11.5px;line-height:1.35;opacity:.85}' +
    '.libc .g{font-size:11.5px;font-weight:700;opacity:.95}';
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function lang() { var m = location.pathname.match(/^\/([a-z]{2})(?:\/|$)/); return m && m[1] !== 'en' ? '/' + m[1] : ''; }
  function covers(host) {
    if (!document.getElementById('libc-css')) { var st = document.createElement('style'); st.id = 'libc-css'; st.textContent = CSS; document.head.appendChild(st); }
    host.style.height = 'auto';
    var p = lang();
    host.innerHTML = '<div class="libc">' + BOOKS.map(function (b) {
      return '<a href="' + esc(p + b[6]) + '" style="--c:' + b[4] + ';--f:' + b[5] + '"><span class="r">' + b[0] + '</span>' +
        '<span><span class="k">' + esc(b[2]) + '</span><b>' + esc(b[1]) + '</b></span><em>' + esc(b[3]) + '</em><span class="g">Read →</span></a>';
    }).join('') + '</div>';
    return function () {};
  }
  window.__mount3d = window.__mount3d || {};
  if (small) {
    window.__mount3d.shelf = covers;
  } else {
    var mod = null;
    var load = function () { return mod || (mod = import('./w-library-3d.mjs?v=1')); };
    // fetch the engine while the visitor reads the top of the page, not when the shelf arrives
    var early = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 1500); })(function () { load().catch(function () { mod = null; }); }, { timeout: 4000 }); };
    if (document.readyState === 'complete') early(); else addEventListener('load', early);
    window.__mount3d.shelf = function (host) {
      var dispose = null, gone = false;
      load().then(function (m) { if (!gone) dispose = m.mountShelf(host); }).catch(function (e) { console.error(e); });
      return function () { gone = true; try { if (dispose) dispose(); } catch (e) { /* nothing to undo */ } };
    };
  }
  if (window.__scan3d) window.__scan3d();
})();
