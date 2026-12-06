/* VAT pages: 5% VAT calculator (add / remove VAT) and a return estimator (VAT on sales minus VAT on purchases) with the filing deadline. */
(function () {
  var d = document, p = location.pathname.toLowerCase().replace(/^\/[a-z]{2}(?=\/)/, '');
  if (!/(^|[-\/])vat([-\/]|$)/.test(p) || !d.body.classList.contains('blc-content') || d.querySelector('.vt-sec')) return;
  var WA = 'https://wa.me/971566556645?text=';
  function fmt(n) { return (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function num(v) { return +String(v).replace(/[^\d.]/g, '') || 0; }
  var sec = d.createElement('section'); sec.className = 'vt-sec ct-sec';
  sec.innerHTML = '<div class="blc-wrap"><div class="bk-head"><span class="sv-k">VAT tools</span><h2>Work out your <em>VAT in seconds</em></h2><p>UAE VAT is 5% on most goods and services. Add it to a price, take it out of a total, or estimate what your next return will ask you to pay.</p></div>' +
    '<div class="vt-tabs sv-opts" role="tablist"><button type="button" class="on" data-t="calc">Add or remove VAT</button><button type="button" data-t="ret">Estimate my return</button></div>' +
    '<div class="ct-grid vt-calc"><div class="ct-in"><label><span>Amount (AED)</span><input inputmode="decimal" class="vt-amt" value="1,000"></label><div class="ct-fz"><span>This amount is</span><div class="sv-opts"><button type="button" class="on" data-m="ex">Before VAT</button><button type="button" data-m="in">Including VAT</button></div></div></div><div class="ct-out vt-o1" aria-live="polite"></div></div>' +
    '<div class="ct-grid vt-ret" hidden><div class="ct-in"><label><span>Sales this period, before VAT (AED)</span><input inputmode="decimal" class="vt-sales" value="250,000"></label><label><span>Purchases this period, before VAT (AED)</span><input inputmode="decimal" class="vt-buy" value="120,000"></label><label><span>Tax period ends on</span><input type="date" class="vt-end"></label></div><div class="ct-out vt-o2" aria-live="polite"></div></div>' +
    '<p class="ct-note">Estimates only. Zero-rated and exempt supplies, blocked input VAT and imports change the figures. Your advisor prepares the actual return.</p></div>';
  var mode = 'ex', end = sec.querySelector('.vt-end');
  var t = new Date(); end.value = new Date(t.getFullYear(), Math.floor(t.getMonth() / 3) * 3 + 3, 0).toISOString().slice(0, 10);
  function calc() {
    var a = num(sec.querySelector('.vt-amt').value), net = mode === 'ex' ? a : a / 1.05, vat = net * 0.05, gross = net + vat;
    sec.querySelector('.vt-o1').innerHTML = '<small>VAT at 5%</small><b class="ct-big">AED ' + fmt(vat) + '</b><div class="ct-rows"><div><span>Before VAT</span><b>AED ' + fmt(net) + '</b></div><div><span>Total with VAT</span><b>AED ' + fmt(gross) + '</b></div></div>' +
      '<p>' + (mode === 'ex' ? 'Add AED ' + fmt(vat) + ' to your price. Show both figures on a tax invoice.' : 'AED ' + fmt(vat) + ' of this total is VAT, which you pass on to the FTA in your return.') + '</p>';
  }
  function ret() {
    var out = num(sec.querySelector('.vt-sales').value) * 0.05, inp = num(sec.querySelector('.vt-buy').value) * 0.05, net = out - inp, due = '';
    if (end.value) { var e = new Date(end.value + 'T00:00:00'); due = new Date(e.getFullYear(), e.getMonth(), e.getDate() + 28).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
    sec.querySelector('.vt-o2').innerHTML = '<small>' + (net >= 0 ? 'VAT to pay' : 'VAT you can reclaim') + '</small><b class="ct-big">AED ' + fmt(Math.abs(net)) + '</b>' +
      '<div class="ct-rows"><div><span>VAT on your sales</span><b>AED ' + fmt(out) + '</b></div><div><span>VAT on your purchases</span><b>AED ' + fmt(inp) + '</b></div>' + (due ? '<div><span>File and pay by</span><b>' + due + '</b><small>28 days after the tax period ends.</small></div>' : '') + '<div class="no"><span>Late filing</span><b>Penalties apply</b><small>Late returns and late payment both carry fines.</small></div></div>' +
      '<a class="bk-go" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Brightlink, VAT return estimate: sales AED ' + fmt(out / 0.05) + ', purchases AED ' + fmt(inp / 0.05) + ', period ending ' + end.value + '. Can you file it for me?') + '">Let us file this return <span>→</span></a>';
  }
  sec.addEventListener('input', function (e) { if (e.target.matches('.vt-amt,.vt-sales,.vt-buy')) { var v = e.target.value.replace(/[^\d.]/g, ''), parts = v.split('.'); e.target.value = (parts[0] ? (+parts[0]).toLocaleString('en-US') : '') + (parts.length > 1 ? '.' + parts[1].slice(0, 2) : ''); } calc(); ret(); });
  sec.addEventListener('change', ret);
  sec.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-m')) { mode = b.getAttribute('data-m'); [].forEach.call(b.parentNode.children, function (x) { x.classList.toggle('on', x === b); }); calc(); }
    if (b.hasAttribute('data-t')) { [].forEach.call(b.parentNode.children, function (x) { x.classList.toggle('on', x === b); }); var r = b.getAttribute('data-t') === 'ret'; sec.querySelector('.vt-calc').hidden = r; sec.querySelector('.vt-ret').hidden = !r; }
  });
  calc(); ret();
  var at = d.querySelector('.sv-need') || d.querySelector('.kt-band') || d.querySelector('.tc-inline-sec') || (d.querySelector('h1') && d.querySelector('h1').closest('section'));
  if (at) at.parentNode.insertBefore(sec, at.nextSibling);
})();
