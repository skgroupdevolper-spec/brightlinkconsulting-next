/* Every form and every "send" button on the site: a checkbox with our policies right before the button.
   Nothing is sent until the box is ticked. Forms that already carry such a box are left as they are. */
(function () {
  var TXT = 'I agree to the <a href="/privacy-policy/" target="_blank">Privacy Policy</a>, the <a href="/terms-and-conditions/" target="_blank">Terms &amp; Conditions</a> and the <a href="/refund-policy/" target="_blank">Refund Policy</a>, and I am happy to be contacted on WhatsApp, phone or email.';
  var SEND = /whatsapp|send|submit|enquir|request|quote|subscribe|book|apply|continue|get (my|a|the|free)|talk to|call me|register|sign up|join|become a/i;
  function txt(e) { return (e && e.textContent || '').replace(/\s+/g, ' ').trim(); }
  function make() {
    var l = document.createElement('label'); l.className = 'bl-policy';
    l.innerHTML = '<input type="checkbox" class="bl-policy-in"> <span>' + TXT + '</span>';
    return l;
  }
  function needs(box, ev) {
    var cb = box.querySelector('.bl-policy-in,.hpx-policy input') || (box.__blpOut && box.__blpOut.querySelector('.bl-policy-in'));
    if (!cb || cb.checked) return false;
    ev.preventDefault(); ev.stopImmediatePropagation();
    var l = cb.closest('label'); l.classList.remove('bl-need'); void l.offsetWidth; l.classList.add('bl-need');
    try { l.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
    return true;
  }
  function skipForm(f) {
    return f.closest('header,nav,footer,.bl-foot,.ft,.mm,.bl-ddm,.lg-pop,[role=search],.bl-chat,#chatPanel,.chat-input,.bl-toc') || f.matches('[role=search],.search,[action*=search]') ||
      !f.querySelector('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,select') ||
      (f.querySelectorAll('input:not([type=hidden])').length === 1 && f.querySelector('input[type=search]')) ||
      // a reference-number lookup (track / check status) asks for no personal details: no consent box
      (/track|status|reference/i.test((f.getAttribute('aria-label') || '') + ' ' + txt(f.querySelector('button,input[type=submit]'))) &&
        !f.querySelector('input[type=email],input[type=tel],input[name*=name],input[name*=mail],input[name*=phone],textarea'));
  }
  function hasPolicy(c) { return c.querySelector('.bl-policy,.hpx-policy') || [].some.call(c.querySelectorAll('input[type=checkbox]'), function (x) { return /privacy|policy|terms|refund/i.test(txt(x.closest('label') || x.parentNode)); }); }
  function forms() {
    document.querySelectorAll('form').forEach(function (f) {
      if (skipForm(f)) return;
      // pages that draw their forms again after loading remove the box: put it back (a few times at most)
      if (!f.querySelector('.bl-policy') && !f.__blpOut && (f.__blpN || 0) < 6 && !hasPolicy(f)) {
        f.__blpN = (f.__blpN || 0) + 1;
        var STEPB = /^(continue|next|back|previous)\b/i;
        var btn = f.querySelector('button[type=submit],input[type=submit],button:not([type])') || [].filter.call(f.querySelectorAll('button,input[type=submit],a.btn,a.bl-btn'), function (b) { return (b.type !== 'button' || SEND.test(txt(b) || b.value)) && !STEPB.test(txt(b)); }).pop() || f.querySelector('button');
        var l = make();
        // a form laid out as one row (field + button in a pill): the box goes underneath it, so the field keeps its width
        var fcs = getComputedStyle(f);
        // a box already sits under this form (the page drew the form again, or a translated page): use it, never a second one
        var near = f.nextElementSibling && f.nextElementSibling.classList.contains('bl-policy') ? f.nextElementSibling : null;
        if (near) { f.__blpOut = near; }
        else if (/flex/.test(fcs.display) && fcs.flexDirection.indexOf('row') === 0 && fcs.flexWrap === 'nowrap' && f.parentNode) { l.classList.add('bl-policy-under'); f.parentNode.insertBefore(l, f.nextSibling); f.__blpOut = l; }
        else if (btn) { var host = btn; while (host.parentNode && host.parentNode !== f && host.parentNode.children.length === 1) host = host.parentNode; host.parentNode.insertBefore(l, host); }
        else f.appendChild(l);
      }
      if (!f.__blpL) { f.__blpL = 1; f.addEventListener('submit', function (ev) { needs(f, ev); }, true); }
      f.querySelectorAll('button,a.btn,a.bl-btn,a[href*="wa.me"],a[href^="#"]').forEach(function (b) { if (b.tagName === 'BUTTON' && b.type === 'button' && /^(continue|next|back|previous)\b/i.test(txt(b))) return; if (!b.__blpL && SEND.test(txt(b))) { b.__blpL = 1; b.addEventListener('click', function (ev) { needs(f, ev); }, true); } });
    });
  }
  // send buttons of the quote calculators (hero calculator, visa fee calculator, apply box): the box goes right before them
  var AREAS = '.sh-calc,.sc-modal,.fvc,.fvc-res,.v2-jr,.wc-panel,.bl-apply,.ap-box,[role=dialog]';
  function sendButtons() {
    document.querySelectorAll(AREAS).forEach(function (a) {
      [].forEach.call(a.querySelectorAll('button,a'), function (b) {
        var t = txt(b);
        if (b.__blp || b.closest('form') || !b.offsetParent || t.length > 40) return;
        // only the real "send" buttons, never the option rows, chips or tabs of a calculator
        if (/opt|row|chip|tab|stp|edit|back|nav-|-x\b/i.test(b.className + ' ' + (b.parentElement && b.parentElement.className)) || b.hasAttribute('data-k') || b.hasAttribute('data-i')) return;
        if (!/whatsapp|^send\b|\bsend (my|me|to|on|the|this|request|details|enquiry)|^submit|^request (a|my|your|the)/i.test(t) || /back|edit|change|reset|close|free check|consultation|chat|ask/i.test(t)) return;
        b.__blp = 1;
        // a row of several buttons: the box goes above the whole row, full width
        var host = b, wrap = b.parentNode;
        if ([].filter.call(wrap.children, function (x) { return /^(A|BUTTON)$/.test(x.tagName); }).length > 1) { host = wrap; wrap = wrap.parentNode; }
        if (!(host.previousElementSibling && host.previousElementSibling.classList.contains('bl-policy'))) wrap.insertBefore(make(), host);
        b.addEventListener('click', function (ev) { needs(wrap, ev); }, true);
      });
    });
  }
  // calculators keep their own send buttons without a box: only real forms get it
  function dedupe() { document.querySelectorAll('.bl-policy + .bl-policy').forEach(function (x) { x.remove(); }); }
  function all() { try { forms(); dedupe(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  addEventListener('load', all);
  // calculators and forms drawn later (steps, pop-ups) get the box too
  var t = 0;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(all, 120); }).observe(document.documentElement, { childList: true, subtree: true });
})();
