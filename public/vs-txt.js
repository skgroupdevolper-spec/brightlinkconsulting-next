/* Brightlink — texts changed in Admin → Pages → Visual editor that the page's own scripts write in the browser
   (tools, cards, checks, shared service sections). window.__vsTx = { "original text": "new text" } for this
   page and language; every matching text is replaced, also when a script writes it again later. */
(function () {
  'use strict';
  if (window.__vsTxOn) return;
  window.__vsTxOn = true;
  var MAP = window.__vsTx || {};
  var orig = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  var busy = false, done = [];
  function fix(n) {
    if (n.nodeType !== 3) return;
    var p = n.parentNode;
    if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/i.test(p.nodeName)) return;
    var v = n.nodeValue, k = norm(v);
    if (!k) return;
    var to = MAP[k];
    if (to === undefined || to === k) return;
    if (orig && !orig.has(n)) { orig.set(n, k); done.push(n); }
    var lead = /^\s*/.exec(v)[0], tail = /\s*$/.exec(v)[0];
    busy = true;
    n.nodeValue = lead + to + tail;
    busy = false;
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) return fix(root);
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(fix);
    // button and field words
    if (root.querySelectorAll) [].forEach.call(root.querySelectorAll('[placeholder],[aria-label],[title]'), function (el) {
      ['placeholder', 'aria-label', 'title'].forEach(function (a) { var v = el.getAttribute(a); if (v && MAP[norm(v)] !== undefined && MAP[norm(v)] !== norm(v)) el.setAttribute(a, MAP[norm(v)]); });
    });
  }
  function any() { for (var k in MAP) return true; return false; }
  function start() {
    walk(document.body);
    if (!('MutationObserver' in window)) return;
    new MutationObserver(function (ms) {
      if (busy || !any()) return;
      ms.forEach(function (m) {
        if (m.type === 'characterData') fix(m.target);
        else for (var i = 0; i < m.addedNodes.length; i++) walk(m.addedNodes[i]);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  /** the text a node had before it was changed here (the visual editor saves changes by it) */
  window.__vsTxOrig = function (n) { return (orig && orig.get(n)) || norm(n.nodeValue); };
  /** the visual editor: a change shows at once */
  window.__vsTxPut = function (from, to) {
    if (to && to !== from) MAP[from] = to; else delete MAP[from];
    // texts already changed on the page show the new words (or their original again)
    busy = true;
    done.forEach(function (n) {
      if (!orig || orig.get(n) !== from) return;
      var v = n.nodeValue, lead = /^\s*/.exec(v)[0], tail = /\s*$/.exec(v)[0];
      n.nodeValue = lead + (MAP[from] || from) + tail;
    });
    busy = false;
    walk(document.body);
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
