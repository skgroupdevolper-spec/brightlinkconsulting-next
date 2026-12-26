/* Brightlink design template: page engine (morphdom), template rendering and the page component */
(function(global,factory){typeof exports==="object"&&typeof module!=="undefined"?module.exports=factory():typeof define==="function"&&define.amd?define(factory):(global=global||self,global.morphdom=factory())})(this,function(){"use strict";var DOCUMENT_FRAGMENT_NODE=11;function morphAttrs(fromNode,toNode){var toNodeAttrs=toNode.attributes;var attr;var attrName;var attrNamespaceURI;var attrValue;var fromValue;if(toNode.nodeType===DOCUMENT_FRAGMENT_NODE||fromNode.nodeType===DOCUMENT_FRAGMENT_NODE){return}for(var i=toNodeAttrs.length-1;i>=0;i--){attr=toNodeAttrs[i];attrName=attr.name;attrNamespaceURI=attr.namespaceURI;attrValue=attr.value;if(attrNamespaceURI){attrName=attr.localName||attrName;fromValue=fromNode.getAttributeNS(attrNamespaceURI,attrName);if(fromValue!==attrValue){if(attr.prefix==="xmlns"){attrName=attr.name}fromNode.setAttributeNS(attrNamespaceURI,attrName,attrValue)}}else{fromValue=fromNode.getAttribute(attrName);if(fromValue!==attrValue){fromNode.setAttribute(attrName,attrValue)}}}var fromNodeAttrs=fromNode.attributes;for(var d=fromNodeAttrs.length-1;d>=0;d--){attr=fromNodeAttrs[d];attrName=attr.name;attrNamespaceURI=attr.namespaceURI;if(attrNamespaceURI){attrName=attr.localName||attrName;if(!toNode.hasAttributeNS(attrNamespaceURI,attrName)){fromNode.removeAttributeNS(attrNamespaceURI,attrName)}}else{if(!toNode.hasAttribute(attrName)){fromNode.removeAttribute(attrName)}}}}var range;var NS_XHTML="http://www.w3.org/1999/xhtml";var doc=typeof document==="undefined"?undefined:document;var HAS_TEMPLATE_SUPPORT=!!doc&&"content"in doc.createElement("template");var HAS_RANGE_SUPPORT=!!doc&&doc.createRange&&"createContextualFragment"in doc.createRange();function createFragmentFromTemplate(str){var template=doc.createElement("template");template.innerHTML=str;return template.content.childNodes[0]}function createFragmentFromRange(str){if(!range){range=doc.createRange();range.selectNode(doc.body)}var fragment=range.createContextualFragment(str);return fragment.childNodes[0]}function createFragmentFromWrap(str){var fragment=doc.createElement("body");fragment.innerHTML=str;return fragment.childNodes[0]}function toElement(str){str=str.trim();if(HAS_TEMPLATE_SUPPORT){return createFragmentFromTemplate(str)}else if(HAS_RANGE_SUPPORT){return createFragmentFromRange(str)}return createFragmentFromWrap(str)}function compareNodeNames(fromEl,toEl){var fromNodeName=fromEl.nodeName;var toNodeName=toEl.nodeName;var fromCodeStart,toCodeStart;if(fromNodeName===toNodeName){return true}fromCodeStart=fromNodeName.charCodeAt(0);toCodeStart=toNodeName.charCodeAt(0);if(fromCodeStart<=90&&toCodeStart>=97){return fromNodeName===toNodeName.toUpperCase()}else if(toCodeStart<=90&&fromCodeStart>=97){return toNodeName===fromNodeName.toUpperCase()}else{return false}}function createElementNS(name,namespaceURI){return!namespaceURI||namespaceURI===NS_XHTML?doc.createElement(name):doc.createElementNS(namespaceURI,name)}function moveChildren(fromEl,toEl){var curChild=fromEl.firstChild;while(curChild){var nextChild=curChild.nextSibling;toEl.appendChild(curChild);curChild=nextChild}return toEl}function syncBooleanAttrProp(fromEl,toEl,name){if(fromEl[name]!==toEl[name]){fromEl[name]=toEl[name];if(fromEl[name]){fromEl.setAttribute(name,"")}else{fromEl.removeAttribute(name)}}}var specialElHandlers={OPTION:function(fromEl,toEl){var parentNode=fromEl.parentNode;if(parentNode){var parentName=parentNode.nodeName.toUpperCase();if(parentName==="OPTGROUP"){parentNode=parentNode.parentNode;parentName=parentNode&&parentNode.nodeName.toUpperCase()}if(parentName==="SELECT"&&!parentNode.hasAttribute("multiple")){if(fromEl.hasAttribute("selected")&&!toEl.selected){fromEl.setAttribute("selected","selected");fromEl.removeAttribute("selected")}parentNode.selectedIndex=-1}}syncBooleanAttrProp(fromEl,toEl,"selected")},INPUT:function(fromEl,toEl){syncBooleanAttrProp(fromEl,toEl,"checked");syncBooleanAttrProp(fromEl,toEl,"disabled");if(fromEl.value!==toEl.value){fromEl.value=toEl.value}if(!toEl.hasAttribute("value")){fromEl.removeAttribute("value")}},TEXTAREA:function(fromEl,toEl){var newValue=toEl.value;if(fromEl.value!==newValue){fromEl.value=newValue}var firstChild=fromEl.firstChild;if(firstChild){var oldValue=firstChild.nodeValue;if(oldValue==newValue||!newValue&&oldValue==fromEl.placeholder){return}firstChild.nodeValue=newValue}},SELECT:function(fromEl,toEl){if(!toEl.hasAttribute("multiple")){var selectedIndex=-1;var i=0;var curChild=fromEl.firstChild;var optgroup;var nodeName;while(curChild){nodeName=curChild.nodeName&&curChild.nodeName.toUpperCase();if(nodeName==="OPTGROUP"){optgroup=curChild;curChild=optgroup.firstChild;if(!curChild){curChild=optgroup.nextSibling;optgroup=null}}else{if(nodeName==="OPTION"){if(curChild.hasAttribute("selected")){selectedIndex=i;break}i++}curChild=curChild.nextSibling;if(!curChild&&optgroup){curChild=optgroup.nextSibling;optgroup=null}}}fromEl.selectedIndex=selectedIndex}}};var ELEMENT_NODE=1;var DOCUMENT_FRAGMENT_NODE$1=11;var TEXT_NODE=3;var COMMENT_NODE=8;function noop(){}function defaultGetNodeKey(node){if(node){return node.getAttribute&&node.getAttribute("id")||node.id}}function morphdomFactory(morphAttrs){return function morphdom(fromNode,toNode,options){if(!options){options={}}if(typeof toNode==="string"){if(fromNode.nodeName==="#document"||fromNode.nodeName==="HTML"){var toNodeHtml=toNode;toNode=doc.createElement("html");toNode.innerHTML=toNodeHtml}else if(fromNode.nodeName==="BODY"){var toNodeBody=toNode;toNode=doc.createElement("html");toNode.innerHTML=toNodeBody;var bodyElement=toNode.querySelector("body");if(bodyElement){toNode=bodyElement}}else{toNode=toElement(toNode)}}else if(toNode.nodeType===DOCUMENT_FRAGMENT_NODE$1){toNode=toNode.firstElementChild}var getNodeKey=options.getNodeKey||defaultGetNodeKey;var onBeforeNodeAdded=options.onBeforeNodeAdded||noop;var onNodeAdded=options.onNodeAdded||noop;var onBeforeElUpdated=options.onBeforeElUpdated||noop;var onElUpdated=options.onElUpdated||noop;var onBeforeNodeDiscarded=options.onBeforeNodeDiscarded||noop;var onNodeDiscarded=options.onNodeDiscarded||noop;var onBeforeElChildrenUpdated=options.onBeforeElChildrenUpdated||noop;var skipFromChildren=options.skipFromChildren||noop;var addChild=options.addChild||function(parent,child){return parent.appendChild(child)};var childrenOnly=options.childrenOnly===true;var fromNodesLookup=Object.create(null);var keyedRemovalList=[];function addKeyedRemoval(key){keyedRemovalList.push(key)}function walkDiscardedChildNodes(node,skipKeyedNodes){if(node.nodeType===ELEMENT_NODE){var curChild=node.firstChild;while(curChild){var key=undefined;if(skipKeyedNodes&&(key=getNodeKey(curChild))){addKeyedRemoval(key)}else{onNodeDiscarded(curChild);if(curChild.firstChild){walkDiscardedChildNodes(curChild,skipKeyedNodes)}}curChild=curChild.nextSibling}}}function removeNode(node,parentNode,skipKeyedNodes){if(onBeforeNodeDiscarded(node)===false){return}if(parentNode){parentNode.removeChild(node)}onNodeDiscarded(node);walkDiscardedChildNodes(node,skipKeyedNodes)}function indexTree(node){if(node.nodeType===ELEMENT_NODE||node.nodeType===DOCUMENT_FRAGMENT_NODE$1){var curChild=node.firstChild;while(curChild){var key=getNodeKey(curChild);if(key){fromNodesLookup[key]=curChild}indexTree(curChild);curChild=curChild.nextSibling}}}indexTree(fromNode);function handleNodeAdded(el){onNodeAdded(el);var curChild=el.firstChild;while(curChild){var nextSibling=curChild.nextSibling;var key=getNodeKey(curChild);if(key){var unmatchedFromEl=fromNodesLookup[key];if(unmatchedFromEl&&compareNodeNames(curChild,unmatchedFromEl)){curChild.parentNode.replaceChild(unmatchedFromEl,curChild);morphEl(unmatchedFromEl,curChild)}else{handleNodeAdded(curChild)}}else{handleNodeAdded(curChild)}curChild=nextSibling}}function cleanupFromEl(fromEl,curFromNodeChild,curFromNodeKey){while(curFromNodeChild){var fromNextSibling=curFromNodeChild.nextSibling;if(curFromNodeKey=getNodeKey(curFromNodeChild)){addKeyedRemoval(curFromNodeKey)}else{removeNode(curFromNodeChild,fromEl,true)}curFromNodeChild=fromNextSibling}}function morphEl(fromEl,toEl,childrenOnly){var toElKey=getNodeKey(toEl);if(toElKey){delete fromNodesLookup[toElKey]}if(!childrenOnly){var beforeUpdateResult=onBeforeElUpdated(fromEl,toEl);if(beforeUpdateResult===false){return}else if(beforeUpdateResult instanceof HTMLElement){fromEl=beforeUpdateResult;indexTree(fromEl)}morphAttrs(fromEl,toEl);onElUpdated(fromEl);if(onBeforeElChildrenUpdated(fromEl,toEl)===false){return}}if(fromEl.nodeName!=="TEXTAREA"){morphChildren(fromEl,toEl)}else{specialElHandlers.TEXTAREA(fromEl,toEl)}}function morphChildren(fromEl,toEl){var skipFrom=skipFromChildren(fromEl,toEl);var curToNodeChild=toEl.firstChild;var curFromNodeChild=fromEl.firstChild;var curToNodeKey;var curFromNodeKey;var fromNextSibling;var toNextSibling;var matchingFromEl;outer:while(curToNodeChild){toNextSibling=curToNodeChild.nextSibling;curToNodeKey=getNodeKey(curToNodeChild);while(!skipFrom&&curFromNodeChild){fromNextSibling=curFromNodeChild.nextSibling;if(curToNodeChild.isSameNode&&curToNodeChild.isSameNode(curFromNodeChild)){curToNodeChild=toNextSibling;curFromNodeChild=fromNextSibling;continue outer}curFromNodeKey=getNodeKey(curFromNodeChild);var curFromNodeType=curFromNodeChild.nodeType;var isCompatible=undefined;if(curFromNodeType===curToNodeChild.nodeType){if(curFromNodeType===ELEMENT_NODE){if(curToNodeKey){if(curToNodeKey!==curFromNodeKey){if(matchingFromEl=fromNodesLookup[curToNodeKey]){if(fromNextSibling===matchingFromEl){isCompatible=false}else{fromEl.insertBefore(matchingFromEl,curFromNodeChild);if(curFromNodeKey){addKeyedRemoval(curFromNodeKey)}else{removeNode(curFromNodeChild,fromEl,true)}curFromNodeChild=matchingFromEl;curFromNodeKey=getNodeKey(curFromNodeChild)}}else{isCompatible=false}}}else if(curFromNodeKey){isCompatible=false}isCompatible=isCompatible!==false&&compareNodeNames(curFromNodeChild,curToNodeChild);if(isCompatible){morphEl(curFromNodeChild,curToNodeChild)}}else if(curFromNodeType===TEXT_NODE||curFromNodeType==COMMENT_NODE){isCompatible=true;if(curFromNodeChild.nodeValue!==curToNodeChild.nodeValue){curFromNodeChild.nodeValue=curToNodeChild.nodeValue}}}if(isCompatible){curToNodeChild=toNextSibling;curFromNodeChild=fromNextSibling;continue outer}if(curFromNodeKey){addKeyedRemoval(curFromNodeKey)}else{removeNode(curFromNodeChild,fromEl,true)}curFromNodeChild=fromNextSibling}if(curToNodeKey&&(matchingFromEl=fromNodesLookup[curToNodeKey])&&compareNodeNames(matchingFromEl,curToNodeChild)){if(!skipFrom){addChild(fromEl,matchingFromEl)}morphEl(matchingFromEl,curToNodeChild)}else{var onBeforeNodeAddedResult=onBeforeNodeAdded(curToNodeChild);if(onBeforeNodeAddedResult!==false){if(onBeforeNodeAddedResult){curToNodeChild=onBeforeNodeAddedResult}if(curToNodeChild.actualize){curToNodeChild=curToNodeChild.actualize(fromEl.ownerDocument||doc)}addChild(fromEl,curToNodeChild);handleNodeAdded(curToNodeChild)}}curToNodeChild=toNextSibling;curFromNodeChild=fromNextSibling}cleanupFromEl(fromEl,curFromNodeChild,curFromNodeKey);var specialElHandler=specialElHandlers[fromEl.nodeName];if(specialElHandler){specialElHandler(fromEl,toEl)}}var morphedNode=fromNode;var morphedNodeType=morphedNode.nodeType;var toNodeType=toNode.nodeType;if(!childrenOnly){if(morphedNodeType===ELEMENT_NODE){if(toNodeType===ELEMENT_NODE){if(!compareNodeNames(fromNode,toNode)){onNodeDiscarded(fromNode);morphedNode=moveChildren(fromNode,createElementNS(toNode.nodeName,toNode.namespaceURI))}}else{morphedNode=toNode}}else if(morphedNodeType===TEXT_NODE||morphedNodeType===COMMENT_NODE){if(toNodeType===morphedNodeType){if(morphedNode.nodeValue!==toNode.nodeValue){morphedNode.nodeValue=toNode.nodeValue}return morphedNode}else{morphedNode=toNode}}}if(morphedNode===toNode){onNodeDiscarded(fromNode)}else{if(toNode.isSameNode&&toNode.isSameNode(morphedNode)){return}morphEl(morphedNode,toNode,childrenOnly);if(keyedRemovalList){for(var i=0,len=keyedRemovalList.length;i<len;i++){var elToRemove=fromNodesLookup[keyedRemovalList[i]];if(elToRemove){removeNode(elToRemove,elToRemove.parentNode,false)}}}}if(!childrenOnly&&morphedNode!==fromNode&&fromNode.parentNode){if(morphedNode.actualize){morphedNode=morphedNode.actualize(fromNode.ownerDocument||doc)}fromNode.parentNode.replaceChild(morphedNode,fromNode)}return morphedNode}}var morphdom=morphdomFactory(morphAttrs);return morphdom});
;

(function(){
  var VOID={area:1,base:1,br:1,col:1,embed:1,hr:1,img:1,input:1,link:1,meta:1,source:1,track:1,wbr:1};
  var SVGNS='http://www.w3.org/2000/svg';
  var tplEl=document.getElementById('dc-template');
  var rootEl=document.getElementById('dc-root');
  var handlers={}, hid=0;
  function look(path, scope){
    path=path.trim();
    if(path==='true')return true; if(path==='false')return false; if(path==='null')return null;
    if(/^-?\d+(\.\d+)?$/.test(path))return Number(path);
    var parts=path.split('.'), v=scope;
    for(var i=0;i<parts.length;i++){ if(v==null)return undefined; v=v[parts[i]]; }
    return v;
  }
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function interp(str, scope){ return str.replace(/\{\{([^}]+)\}\}/g,function(_,p){var v=look(p,scope);return v==null?'':String(v);}); }
  // other languages: texts that come from the page data are shown in the page's language (/api/site-i18n/<lang>)
  var TRL=(location.pathname.match(/^\/([a-z]{2})(?=\/)/)||[])[1];
  if(TRL&&TRL!=='en'&&!window.__blMapReady){ window.__blMapReady=new Promise(function(res){ var t=setTimeout(res,2500); fetch('/api/site-i18n/'+TRL).then(function(r){return r.ok?r.json():{};}).then(function(m){ window.__blMap=m||{}; clearTimeout(t); res(); },function(){ clearTimeout(t); res(); }); }); }
  // a simple lookup of its own, used only until the site's full one (blc-i18n.js) is there; it never takes that one's place
  var __lk0=function(m,k){ if(!k) return ''; if(m[k]) return m[k]; var x=/^([\s\u2190-\u21ff\u203a\u00bb\u2022\u00b7+\u2013\u2014:#*]*)([\s\S]*?)([\s\u2190-\u21ff\u203a\u00bb\u2022\u00b7+\u2013\u2014:.!?*]*)$/.exec(k); return x&&x[2]&&x[2]!==k&&m[x[2]]?x[1]+m[x[2]]+x[3]:''; };
  function trv(v){ var m=window.__blMap; if(!m) return v; var k=v.replace(/\s+/g,' ').trim(), t=(window.__blLook||__lk0)(m,k); return t?v.replace(v.trim(),t):v; }
  function interpT(str, scope){ return str.replace(/\{\{([^}]+)\}\}/g,function(_,p){var v=look(p,scope);return v==null?'':trv(String(v));}); }
  function whole(str){ var m=/^\s*\{\{([^}]+)\}\}\s*$/.exec(str); return m?m[1]:null; }
  function renderNodes(nodes, scope){ var out=''; for(var i=0;i<nodes.length;i++) out+=renderNode(nodes[i],scope); return out; }
  function renderNode(n, scope){
    if(n.nodeType===3) return esc(interpT(n.nodeValue,scope));
    if(n.nodeType!==1) return '';
    var tag=n.namespaceURI===SVGNS?n.tagName:n.tagName.toLowerCase();
    var kids=n.tagName.toLowerCase()==='template'?n.content.childNodes:n.childNodes;
    if(tag==='sc-for'){
      var list=look(whole(n.getAttribute('list'))||'',scope)||[], as=n.getAttribute('as')||'item', out='';
      for(var i=0;i<list.length;i++){ var sc=Object.create(scope); sc[as]=list[i]; sc.$index=i; out+=renderNodes(kids,sc); }
      return out;
    }
    if(tag==='sc-if'){ var w=whole(n.getAttribute('value')||''); return (w?look(w,scope):false)?renderNodes(kids,scope):''; }
    var attrs='';
    for(var j=0;j<n.attributes.length;j++){
      var a=n.attributes[j], name=a.name, val=a.value;
      // links and pictures in the page's built-in design are kept as data-sc-href / data-sc-src, so search engines
      // do not read the unfilled {{ ... }} as addresses; the drawn page gets the real href / src
      if(name==='data-sc-href') name='href'; else if(name==='data-sc-src') name='src';
      if(name.indexOf('hint-')===0) continue;
      var w2=whole(val);
      if(/^on[a-z]/i.test(name) && w2){ var fn=look(w2,scope); if(typeof fn==='function'){ var id='h'+(hid++); handlers[id]=fn; attrs+=' data-on-'+name.slice(2).toLowerCase()+'="'+id+'"'; } continue; }
      if(name==='class'||name==='className'){ attrs+=' class="'+esc(interp(val,scope))+'"'; continue; }
      attrs+=' '+name+'="'+esc(/^(aria-label|title|alt|placeholder)$/.test(name)?interpT(val,scope):interp(val,scope))+'"';
    }
    if(VOID[tag]) return '<'+tag+attrs+'>';
    return '<'+tag+attrs+'>'+renderNodes(kids,scope)+'</'+tag+'>';
  }
  window.DCLogic=function(props){ this.props=props||{}; this.state={}; };
  DCLogic.prototype.setState=function(u){ var s=typeof u==='function'?u(this.state):u; this.state=Object.assign({},this.state,s); schedule(); };
  DCLogic.prototype.forceUpdate=function(){ schedule(); };
  var comp, pending=false;
  function schedule(){ if(pending)return; pending=true; requestAnimationFrame(function(){ pending=false; render(); }); }
  function render(){
    handlers={}; hid=0;
    var vals=comp.renderVals();
    var html=window.__blimgFix('<div id="dc-root">'+renderNodes(tplEl.content.childNodes, vals)+'</div>');
    morphdom(rootEl, html, { onBeforeNodeDiscarded:function(n){ return !(n.getAttribute&&n.getAttribute('data-keep')==='1'); }, onBeforeElUpdated:function(from,to){ if(from.getAttribute&&from.getAttribute('data-mounted')==='1'&&from.id&&from.id===to.id) return false; if(from.__ink&&from.__inkT===to.textContent) return false; if(from.__wm) return false; if(from.tagName==='INPUT'&&from===document.activeElement&&from.type!=='range'){ to.value=from.value; } return true; } });
    if(window.__scan3d) window.__scan3d();
  }
  function fire(type,e){ var el=e.target.closest&&e.target.closest('[data-on-'+type+']'); if(!el||!rootEl.contains(el))return; var fn=handlers[el.getAttribute('data-on-'+type)]; if(fn) fn(e); }
  ['click','change','input'].forEach(function(t){ rootEl.addEventListener(t,function(e){ fire(t,e); if(t==='input') fire('change',e); }); });
  var mounted=[];
  window.__scan3d=function(){
    mounted=mounted.filter(function(h){ if(!document.contains(h)){ try{h.__dispose&&h.__dispose();}catch(e){} return false;} return true; });
    var reg=window.__mount3d||{};
    var EAGER={heroglobe:1,sand:1,herofx:1,lang:1,brand:1};
    if(!window.__lazyIO) window.__lazyIO=new IntersectionObserver(function(es){ es.forEach(function(en){ if(!en.isIntersecting) return; var h=en.target; window.__lazyIO.unobserve(h); h.__near=1; window.__scan3d(); }); },{rootMargin:'900px 0px'});
    document.querySelectorAll('[data-3d]').forEach(function(h){ if(h.getAttribute('data-mounted')==='1') return; var t=h.getAttribute('data-3d'); var fn=reg[t]; if(!fn) return; if(!EAGER[t]&&(!h.__near||(window.__blimgWait&&!window.__blimgOK))){ if(!h.__obs){ h.__obs=1; window.__lazyIO.observe(h);} return; } h.setAttribute('data-mounted','1'); try{ h.__dispose=fn(h)||null; }catch(e){ console.error(e); } mounted.push(h); });
  };
  document.addEventListener('click',function(e){ var f=e.target.closest&&e.target.closest('[data-doc]'); if(f&&window.__docsGo){ window.__docsGo(f.getAttribute('data-doc')); } });
  window.__dcStart=function(C){ comp=new C({}); var go=function(){ render(); if(comp.componentDidMount) comp.componentDidMount(); }; if(window.__blMapReady) window.__blMapReady.then(go,go); else go(); };
})();

;

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { vt: 'all', step: 0, route: null, amt: 2000000, r: 0, faq: 0, jx: 0, aud: 1, page: (window.__BL_PAGE || 'home'), menu: false, svc: 'all', q: '', jStep: 0, jMode: 'approve', jPlaying: false, track: 0, zAll: false };
  }
  rvN() { const R = window.BL_REVIEWS; return (R && R.items && R.items.length) || 8; }
  componentDidMount() {
    this.onHash = () => {};
    try { fetch('/blc/prices.json').then(r => r.ok ? r.json() : null).then(j => { if (!j || !j.items) return; const m = {}; j.items.forEach(i => { if (i.from) m[i.slug] = i.from; }); this.setState({ prices: m }); }).catch(() => {}); } catch (e) {}
    this.jPlay();
    const inView = id => { const e = document.getElementById(id); if (!e || document.hidden) return false; const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
    this.inView = inView;
    /* the page redraws only while the part that changes is on screen, so scrolling and taps never wait for it */
    this.timer = setInterval(() => { if (!this.state.menu && inView('reviews')) this.setState(s => ({ r: (s.r + 1) % this.rvN() })); }, 6000);
  }

  jGo(i) { this.jPause(); this.setState({ jStep: i }); }
  jMode(m) { this.setState({ jMode: m, jStep: 6 }); this.jPause(); }
  jPlay() {
    clearInterval(this.jt);
    if (this.state.jStep >= 6) this.setState({ jStep: 0 });
    this.setState({ jPlaying: true });
    this.jt = setInterval(() => {
      if (this.state.menu) return; /* the phone menu is open: the page behind it must not redraw (it stopped the menu's scrolling) */
      if (this.inView && !this.inView('journey')) return;
      const n = (this.state.jStep || 0) + 1;
      if (n > 6) { this.setState({ jStep: 0 }); } else { this.setState({ jStep: n }); }
    }, 4000);
  }
  jPause() { clearInterval(this.jt); this.setState({ jPlaying: false }); }
  componentWillUnmount() { clearInterval(this.timer); clearInterval(this.jt); window.removeEventListener('hashchange', this.onHash); }
  renderVals() {
    const s = this.state;
    try { document.documentElement.classList.toggle('blc-menu-open', !!s.menu); } catch (e) {}
    const fmt = n => 'AED ' + Number(n).toLocaleString('en-US');
    const red = 'linear-gradient(145deg, #ff5c68, #C4121F)', dark = 'linear-gradient(145deg, #4a3f43, #141012)', rose = 'linear-gradient(145deg, #ff8a93, #d0263a)';
    const visas = [
      { c: 'tourist', n: '30', u: 'Days', t: 'Tourist — Single Entry', e: 'Single', s: '30 days', tag: 'POPULAR', bg: red, sv: 'tourist-visa-uae', o: '30-day-single' },
      { c: 'tourist', n: '30', u: 'Days', t: 'Tourist — Multiple Entry', e: 'Multiple', s: '30 days', tag: '', bg: red, sv: 'tourist-visa-uae', o: '30-day-multiple' },
      { c: 'tourist', n: '60', u: 'Days', t: 'Tourist — Single Entry', e: 'Single', s: '60 days', tag: '', bg: red, sv: 'tourist-visa-uae', o: '60-day-single' },
      { c: 'tourist', n: '60', u: 'Days', t: 'Tourist — Multiple Entry', e: 'Multiple', s: '60 days', tag: '', bg: red, sv: 'tourist-visa-uae', o: '60-day-multiple' },
      { c: 'transit', n: '48', u: 'Hours', t: 'Transit Visa', e: 'Single', s: '48 hours', tag: '', bg: dark, sv: 'tourist-visa-uae', o: 'transit-48h' },
      { c: 'transit', n: '96', u: 'Hours', t: 'Transit Visa', e: 'Single', s: '96 hours', tag: 'EXPRESS', bg: dark, sv: 'tourist-visa-uae', o: 'transit-96h' },
      { c: 'business', n: '14', u: 'Days', t: 'Business Visit Visa', e: 'Single', s: '14 days', tag: '', bg: rose, sv: 'visa-services', o: 'business-visit-14d' },
      { c: 'resident', n: '10', u: 'Years', t: 'Golden Visa', e: 'Residence', s: '10 years', tag: 'VIP', bg: red, sv: 'dubai-golden-visa', o: '' }
    ];
    const tabDefs = [['all', 'All visas'], ['tourist', 'Tourist'], ['transit', 'Transit'], ['business', 'Business'], ['resident', 'Residence']];
    const vtTabs = tabDefs.map(([k, label]) => {
      const on = s.vt === k;
      return { label, on: on ? 'true' : 'false', pick: () => this.setState({ vt: k }),
        style: 'padding: 10px 20px; border-radius: 999px; border: 0; cursor: pointer; font: inherit; font-weight: 800; font-size: 14px; min-height: 44px; ' + (on ? 'background: linear-gradient(140deg, #EB2433, #C4121F); color: #fff; box-shadow: 0 8px 18px -8px rgba(235,36,51,.7)' : 'background: transparent; color: #6B6164') };
    });
    const routeDefs = [['property', 'I own / will buy property', 'Property value (AED)'], ['business', 'Entrepreneur / investor', 'Investment amount (AED)'], ['talent', 'Skilled or creative talent', 'Monthly salary (AED)'], ['retire', 'Planning to retire', 'Savings or property value (AED)']];
    const routes = routeDefs.map(([k, label]) => ({ label, pick: () => this.setState({ route: k, step: 1, amt: k === 'talent' ? 30000 : 2000000 }),
      style: 'text-align: left; padding: 16px; border-radius: 16px; cursor: pointer; font: inherit; font-weight: 700; font-size: 15px; min-height: 56px; ' + (s.route === k ? 'background: #141012; color: #fff; border: 1.5px solid #141012' : 'background: #FFF5F5; color: #141012; border: 1.5px solid rgba(20,16,18,.1)') }));
    const def = routeDefs.find(r => r[0] === s.route);
    const talent = s.route === 'talent';
    const v = s.amt;
    let vt = ['', ''];
    if (s.route === 'property') vt = v >= 2e6 ? ['Likely eligible — 10-year Golden Visa', 'Property worth AED 2M+ typically qualifies for the 10-year route.'] : v >= 750000 ? ['Likely eligible — 2-year Property Investor visa', 'Property worth AED 750K+ usually qualifies for 2-year residency.'] : ['Let us find another route', 'Family, employment or freelancer visas may fit better at this value.'];
    if (s.route === 'business') vt = v >= 2e6 ? ['Strong Golden Visa candidate', 'Investment at this level commonly fits the investor route.'] : ['Start with an investor visa', 'A company setup with an investor visa is often the fastest path.'];
    if (talent) vt = v >= 30000 ? ['Likely eligible — skilled professional route', 'Professionals at this salary often qualify for the 10-year Golden Visa.'] : ['Green or employment visa first', 'We can plan your Golden Visa path from here.'];
    if (s.route === 'retire') vt = v >= 1e6 ? ['Likely eligible — 5-year Retirement visa', 'Retirees with savings or property at this level usually qualify.'] : ['Check the income route', 'Retirement visas can also be based on monthly income.'];
    const reviews = ((window.BL_REVIEWS && window.BL_REVIEWS.items && window.BL_REVIEWS.items.length) ? window.BL_REVIEWS.items.map(x => [x.n, x.s, x.t]) : [
      ['Ummad Jatala', 'PRO services', 'Abbas and the whole team were exceptional — they exceeded my expectations in all aspects of PRO. Customer experience is clearly at the heart of the company.'],
      ['Hakan Tekercioglu', 'Family Golden Visa', 'Our family\'s Golden Visa application was completed smoothly, on time, and at reasonable prices. I would definitely recommend this service.'],
      ['Tony Neri', 'Family visas', 'Very professional and effective. I have used various visa agencies for my family members in the past — this one is the best.'],
      ['M J', 'Golden Visa', 'Excellent service with prompt response and follow-up. My Golden Visa took three days to process from start to finish.'],
      ['ZeeShan Butt', 'Golden Visa', 'Golden Visa and nationality change completed A to Z in less than 36 hours. Smooth, stress-free — a real VIP service.'],
      ['Tausif Ahmad', 'PRO services', 'Excellent service — a very honest and helpful team. Got all paperwork done in a week with no hidden charges.'],
      ['Muhammad', 'Golden Visa', 'Professional, responsive and handled the entire process smoothly. Got the visa within 2 days. Highly recommended.'],
      ['Ritik Gupta', '2-year residency', 'Got my 2-year residency done in 4 business days, during Ramadan with shortened hours. Highly recommend the VIP package.']
    ]).map(([n, w, q], i) => ({ n, w, q, i: n[0], style: 'position: relative; flex: 0 0 min(470px, 86%); padding: 28px 28px 22px; background: rgba(255,255,255,.92); border-radius: 40px 0 40px 0; border: 2px solid ' + (i === s.r ? '#EB2433' : 'rgba(20,16,18,.1)') + '; transition: opacity .6s, transform .6s, filter .6s; ' + (i === s.r ? '' : 'opacity: .45; filter: grayscale(1); transform: scale(.96)') }));
    const faqs = [
      ['What is a UAE mainland company?', 'An onshore company registered with the emirate\'s economic department (in Dubai, the Department of Economy and Tourism). It can trade anywhere in the UAE and internationally. Setup typically takes 3–7 working days.'],
      ['Do I need a local sponsor?', 'Many commercial and trading activities now allow 100% foreign ownership. Some professional activities still need a Local Service Agent, who holds no ownership or profit rights. We confirm this for your activity.'],
      ['Free zone or mainland — which is better?', 'Free zones give 100% ownership, tax benefits and full profit repatriation, but trade is generally limited to the zone. Mainland lets you trade anywhere in the UAE.'],
      ['Can an offshore company sponsor residency visas?', 'No. Offshore companies are for international business and asset holding only — no UAE operations, no visas and no physical office.'],
      ['Who qualifies for the UAE Golden Visa?', 'Property investors, entrepreneurs, public investors, skilled professionals, exceptional talent, outstanding students, retirees and their families. Our free check maps your best route.']
    ].map(([q, a], i) => { const open = s.faq === i; return { q, a, open, sign: open ? '−' : '+', toggle: () => this.setState({ faq: open ? -1 : i }),
      pm: 'flex: none; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; font-size: 22px; font-family: Geist, sans-serif; transition: all .4s; ' + (open ? 'background: #EB2433; color: #fff; transform: rotate(180deg)' : 'border: 1px solid rgba(20,16,18,.15); color: #141012') }; });

    const sky = 'M0 430h600M60 430V250C110 275 140 350 144 430M60 290c30 15 50 70 54 140M180 430V290h40v140M240 430V140h16V80h10V20h4v60h10v60h16v290M330 430V230h90v200M350 430V250h50v180M450 430V270l22-30 22 30v160M520 430V300h50v130';
    const sea = 'M0 330c60-20 120-20 180 0s120 20 180 0 120-20 180 0 60 10 60 10M0 370c60-20 120-20 180 0s120 20 180 0 120-20 180 0M280 300l40-120 40 120ZM320 180v-40M120 300h80l-10 30h-60Z';
    const globe = 'M300 330a120 120 0 1 0 0-240 120 120 0 0 0 0 240ZM180 210h240M300 90c40 35 60 75 60 120s-20 85-60 120c-40-35-60-75-60-120s20-85 60-120ZM120 380c120-60 240-60 360 0';
    const jxData = [
      { img: '__BLIMG_h_mainland__', label: 'Mainland', kick: 'COMMERCIAL FREEDOM', t: 'Mainland', d: 'Trade anywhere in the UAE. Own everything. The gold standard for establishing your business.', price: '14,999', chip: 'DUBAI · ONSHORE', art: sky, frame: '#F6C9CE', bg: 'linear-gradient(160deg, #EB2433, #8D0C16)',
        rows: [{ k: 'OWNERSHIP', v: '100% foreign (many activities)' }, { k: 'MARKET ACCESS', v: 'Across all emirates' }, { k: 'TIMELINE', v: '3–7 working days' }, { k: 'OFFICE', v: 'Tenancy contract (Ejari)' }] },
      { img: '__BLIMG_h_freezone__', label: 'Free Zone', kick: 'SPECIALISED ECOSYSTEMS', t: 'Free Zone', d: 'Fast setup in specialised zones with tax benefits and full profit repatriation — from AED 5,500.', price: '5,500', chip: 'DMCC · MEYDAN · RAKEZ · SPC', art: sea, frame: '#E7DCDE', bg: 'linear-gradient(160deg, #4a3f43, #141012)',
        rows: [{ k: 'OWNERSHIP', v: '100% foreign' }, { k: 'MARKET ACCESS', v: 'Within the zone & international' }, { k: 'PROFITS', v: 'Full repatriation' }, { k: 'OFFICE', v: 'Flexi-desk or physical office' }] },
      { img: '__BLIMG_h_offshore__', label: 'Offshore', kick: 'ASSET SECURITY', t: 'Offshore', d: 'International business and asset holding — maximum privacy, no physical office required.', price: '6,000', chip: 'INTERNATIONAL HOLDING', art: globe, frame: '#F3D9C9', bg: 'linear-gradient(160deg, #C4121F, #2B2124)',
        rows: [{ k: 'OWNERSHIP', v: '100% foreign' }, { k: 'MARKET ACCESS', v: 'Global only — no UAE trading' }, { k: 'TIMELINE', v: '2–5 working days' }, { k: 'VISAS', v: 'Not eligible' }] }
    ];
    const audDefs = [
      ['An entrepreneur', 'launching your first company in the UAE', 'M12 15 9 12c1.5-5 5-8.5 11-9-.5 6-4 9.5-9 11ZM9 12H5l2.5-3.5H11M12 15v4l3.5-2.5V13', 'a free zone licence with an investor visa'],
      ['A property investor', 'looking for a 10-year Golden Visa', 'M3 11 12 4l9 7M5 10v10h14V10M10 20v-5h4v5', 'the Golden Visa property route (AED 2M+)'],
      ['A family sponsor', 'bringing your spouse, children or parents', 'M7 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3 20v-4a4 4 0 0 1 8 0v4M13 20v-4a4 4 0 0 1 8 0v4', 'family residence visas with Emirates ID'],
      ['An existing business', 'expanding into the Middle East', 'M4 20h16M6 16l4-5 3 3 5-7M15 7h3v3', 'a Dubai mainland branch or new LLC'],
      ['A freelancer', 'needing a licence and residence visa', 'M4 6h16v10H4zM2 20h20M9 10h6', 'a freelance permit with residence visa'],
      ['A traveller', 'needing a tourist or transit visa', 'M21.4 13.6 14 9.2V3.8a2 2 0 0 0-4 0v5.4l-7.4 4.4v1.8L10 13.6v4.6L8 20v1l4-1 4 1v-1l-2-1.8v-4.6l7.4 2.3v-1.9Z', 'a 30 or 60-day UAE tourist visa']
    ];
    const JX_SVC = { 'Mainland': 'dubai-mainland-company-formation', 'Free Zone': 'free-zone-company-formation', 'Offshore': 'offshore-company-formation-in-uae' };
    const jxSel = Object.assign({}, jxData[s.jx], { ap: '/portal/apply?service=' + (JX_SVC[jxData[s.jx].t] || 'dubai-mainland-company-formation') });
    const AUD_SVC = ['dubai-mainland-company-formation', 'dubai-golden-visa', 'dependent-and-family-visas', 'dubai-mainland-company-formation', 'freelancer-visa-uae', 'tourist-visa-uae'];
    const SVC_URL = { 'Business Setup': '/business-setup/', 'Employment Visa': '/services/employment-visas/', 'Bank Accounts': '/services/bank-account-opening-in-uae/', 'Document Attestation': '/services/legalization-and-attestation-services/', 'Legal Translation': '/services/legal-translation-dubai/', 'Notary': '/services/notary-public-court-attestation-services-uae/' };
    const svcUrl = t => { const k = Object.keys(SVC_URL).find(k => t.indexOf(k) === 0); return k ? SVC_URL[k] : '/services/'; };

    const PAGES = [['home', 'Home'], ['about', 'About us'], ['golden', 'Golden Visa'], ['setup', 'Business Setup'], ['services', 'Services'], ['visas', 'UAE & Global Visas'], ['blog', 'Insights'], ['contact', 'Contact']];
    const go = {}, navStyle = {};
    PAGES.forEach(([id]) => {
      go[id] = () => { var to = (window.__BL_PATHS || {})[id] || '/'; if (location.pathname.replace(/^\/[a-z]{2}(?=\/)/, '') === to) { this.setState({ menu: false }); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} } else location.href = (window.__BL_LANGP || '') + to; };
      navStyle[id] = s.page === id ? 'background: #FFF0F1; color: #EB2433' : '';
    });
    const svcData = [
      ['visa', 'Golden Visa (10 years)', 'Property, investor, talent and professional routes.', 'M3 7.5 7.5 11 12 4l4.5 7L21 7.5 19 18H5L3 7.5Z'],
      ['visa', 'Family & dependent visas', 'Spouse, children, parents and newborn visas.', 'M7 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3 20v-4a4 4 0 0 1 8 0v4M13 20v-4a4 4 0 0 1 8 0v4'],
      ['visa', 'Employment & investor visas', 'Visas for staff, partners and investors.', 'M4 7h16v12H4zM9 7V5h6v2'],
      ['visa', 'Freelancer & green visas', 'Self-sponsored residency options.', 'M12 21c5-3 8-7 8-11a8 8 0 0 0-16 0c0 4 3 8 8 11Z'],
      ['visa', 'Maid / domestic worker visa', 'Sponsorship, medical and Emirates ID.', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0'],
      ['visa', 'Visa renewal & cancellation', 'Renewals, cancellations and status checks.', 'M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4'],
      ['visa', 'Emirates ID & medical', 'Medical fitness testing and Emirates ID.', 'M4 5h16v14H4zM8 10h3M8 14h8M15 9h2'],
      ['business', 'Mainland company formation', 'DET-registered onshore companies.', 'M4 21V8l7-4v17M11 21V10l9 3v8M2 21h20'],
      ['business', 'Free zone company formation', 'DMCC, Meydan, RAKEZ, SPC and more.', 'M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z'],
      ['business', 'Offshore company', 'International holding structures.', 'M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6L12 3Z'],
      ['business', 'Virtual office & Ejari', 'Office solutions and tenancy registration.', 'M3 11 12 4l9 7M5 10v10h14V10'],
      ['business', 'Trademark registration', 'Protect your brand in the UAE.', 'M4 4h16v16H4zM8 9h8M12 9v8'],
      ['business', 'Company liquidation', 'Closing your UAE company properly.', 'M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3'],
      ['pro', 'PRO & Amer services', 'Government paperwork without the queues.', 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5'],
      ['pro', 'Document attestation', 'MOFA, embassy, MEA, educational and commercial.', 'M9 3h6l-1 7h-4L9 3ZM5 14h14v4H5zM4 21h16'],
      ['pro', 'Legal translation', 'Certified translation for courts and authorities.', 'M4 5h8M8 3v2M5.5 5c.8 3 3 5.5 6 7M10.5 5c-.8 3-3 5.5-6 7M13 21l4-9 4 9M14.5 18h5'],
      ['tax', 'VAT registration & returns', 'Registration, filing and amendments.', 'M19 5 5 19M7 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'],
      ['tax', 'Corporate tax & UBO', 'Corporate tax, UBO filing and tax residency certificates.', 'M4 20h16M6 16l4-5 3 3 5-7M15 7h3v3'],
      ['tax', 'Bank account opening', 'Corporate and personal, with KYC preparation.', 'M3 9.5 12 4l9 5.5H3ZM5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20.5h18'],
      ['tax', 'ILOE & health insurance', 'Mandatory insurance, arranged for you.', 'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11Z'],
      ['legal', 'Power of attorney & notary', 'Drafting and notarisation support.', 'M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6L12 3ZM8.5 12l2.5 2.5 4.5-5'],
      ['legal', 'Wills & testament', 'Will preparation and registration.', 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3'],
      ['legal', 'DLD trustee & property valuation', 'Trustee services and revaluation for Golden Visas.', 'M3 11 12 4l9 7M5 10v10h14V10M10 20v-5h4v5']
    ];
    const grads = ['linear-gradient(145deg, #ff5c68, #C4121F)', 'linear-gradient(145deg, #4a3f43, #141012)', 'linear-gradient(145deg, #ff8a93, #d0263a)'];
    const toCard = (x, i) => ({ t: x[1], d: x[2], icon: x[3], bg: grads[i % 3] });
    const q = (s.q || '').toLowerCase();
    const svcFiltered = svcData.filter(x => (s.svc === 'all' || x[0] === s.svc) && (!q || (x[1] + ' ' + x[2]).toLowerCase().indexOf(q) > -1));
    const svcTabDefs = [['all', 'All'], ['visa', 'Visas & residency'], ['business', 'Business'], ['pro', 'PRO & documents'], ['tax', 'Tax & banking'], ['legal', 'Legal']];
    const cards = (arr) => arr.map((x, i) => ({ t: x[0], d: x[1], icon: x[2], bg: grads[i % 3] }));

    const jDefs = [['Choose visa', 'Advisor confirms the right type'], ['Fill application', 'Smart form, auto-saved'], ['Upload documents', 'Passport, photo, proofs'], ['Expert check', 'Errors caught before submission'], ['Submit to authority', 'Sent to GDRFA / ICP'], ['Live tracking', 'Updates on WhatsApp'], [s.jMode === 'reject' ? 'Rejected' : 'Approved', s.jMode === 'reject' ? 'See why — and how we fix it' : 'E-visa issued']];
    const jPct = Math.round((s.jStep / 6) * 100);
    const jIs = {}; for (let i = 0; i < 7; i++) jIs['s' + i] = s.jStep === i;
    const zoneBase = 'position: relative; padding: 28px; border-radius: 28px; border: 1px solid rgba(20,16,18,.08); ';
    const zoneList = [
        { tag: 'DUBAI · ONSHORE', t: 'Dubai Mainland', p: '14,999', d: 'Trade anywhere in the UAE. 100% ownership for many activities.', badge: 'POPULAR', style: zoneBase + 'background: linear-gradient(165deg, #2B2124, #141012); color: #fff' },
        { tag: 'DUBAI · FREE ZONE', t: 'Dubai Free Zone', p: '12,500', d: 'DMCC, Meydan, DSO and more. Full profit repatriation.', badge: '', style: zoneBase + 'background: #fff' },
        { tag: 'SHARJAH · FREE ZONE', t: 'Sharjah Free Zone', p: '5,750', d: 'Cost-effective setup, ideal for startups.', badge: '', style: zoneBase + 'background: #fff' },
        { tag: 'RAS AL KHAIMAH', t: 'RAK Free Zone', p: '6,000', d: 'RAKEZ licences, with RAK Golden Visa options.', badge: '', style: zoneBase + 'background: #fff' },
        { tag: 'AJMAN · FREE ZONE', t: 'Ajman Free Zone', p: '5,500', d: 'The lowest-priced licence in our range.', badge: 'LOWEST PRICE', style: zoneBase + 'background: #fff' },
        { tag: 'FUJAIRAH · FREE ZONE', t: 'Fujairah Free Zone', p: '5,570', d: 'A flexible licence, well suited to trading.', badge: '', style: zoneBase + 'background: #fff' }
    ].map((z, i) => Object.assign(z, { wa: 'https://wa.me/971566556645?text=' + encodeURIComponent('Hi Brightlink, please send me a quote for ' + z.t + ' (from AED ' + z.p + ').'), delay: '; animation-delay: ' + ((i % 4) * 90) + 'ms;' }));
    return {


      go, navStyle,
      isHome: s.page === 'home', isAbout: s.page === 'about', isServices: s.page === 'services', isGolden: s.page === 'golden', isSetup: s.page === 'setup', isVisas: s.page === 'visas', isBlog: s.page === 'blog', isContact: s.page === 'contact',
      menuOpen: s.menu, menuOpenStr: s.menu ? 'true' : 'false',
      toggleMenu: () => this.setState({ menu: !s.menu }),
      toTop: () => { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} },
      pagesList: PAGES.map(([id, label]) => { const subs = ((window.BL_MOBSUB_LIST || {})[{ golden: 'golden', setup: 'company', services: 'tax', visas: 'visa' }[id]]) || null; const open = !!subs && s.mobOpen === id; return { id, label, subs: subs || [], hasSub: !!subs, noSub: !subs, expanded: open ? 'true' : 'false', ddClass: subs ? 'mob-dd' + (open ? ' open' : '') : 'mob-row', toggle: (e) => { if (e && e.preventDefault) e.preventDefault(); this.setState({ mobOpen: s.mobOpen === id ? '' : id }); }, go: go[id], mStyle: 'display: flex; justify-content: space-between; align-items: center; padding: 16px 4px; border-bottom: 1px solid rgba(255,255,255,.1); text-decoration: none; font-family: Geist, sans-serif; font-weight: 800; font-size: 26px; color: ' + (s.page === id ? '#ff6b76' : '#fff') }; }),
      whyList: cards([
        ['Dedicated VIP support', 'Personal assistance from enquiry to completion — simple and stress-free.', 'M12 2.8 14.8 8.6l6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8Z'],
        ['Fast & efficient', 'Streamlined processes, priority appointments and fast-track options.', 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z'],
        ['Transparent & secure', 'Clear guidance, honest pricing and secure handling of your data.', 'M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6L12 3ZM8.5 12l2.5 2.5 4.5-5'],
        ['Multilingual team', 'Support in 10+ languages across our UAE, UK and Pakistan offices.', 'M4 5h8M8 3v2M5.5 5c.8 3 3 5.5 6 7M10.5 5c-.8 3-3 5.5-6 7M13 21l4-9 4 9M14.5 18h5'],
        ['Licensed by Dubai DET', 'Unified License No. 1053387, FTA VAT registered, Dubai Chamber member.', 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5'],
        ['End-to-end service', 'Licence, visas, Emirates ID and bank account — one advisor throughout.', 'M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4']
      ]),
      timeline: [
        { y: '2013', t: 'Founded in Dubai', d: 'Brightlink starts helping clients with UAE visas and PRO work.' },
        { y: '2017', t: 'Business setup', d: 'Mainland, free zone and offshore company formation added.' },
        { y: '2021', t: 'Golden Visa desk', d: 'A dedicated team for 10-year Golden Visa applications.' },
        { y: '2026', t: 'Crystal Tower, Business Bay', d: 'VIP service centre, UAE, UK and Pakistan offices, 15+ specialists.' }
      ],
      team: [{ role: 'Managing Director', bg: grads[0] }, { role: 'Senior PRO Officer', bg: grads[1] }, { role: 'Golden Visa Specialist', bg: grads[2] }, { role: 'Business Setup Consultant', bg: grads[0] }],
      svcTabs: svcTabDefs.map(([k, label]) => ({ label, on: s.svc === k ? 'true' : 'false', pick: () => this.setState({ svc: k }),
        style: 'padding: 10px 18px; min-height: 44px; border-radius: 999px; border: 0; cursor: pointer; font: inherit; font-weight: 800; font-size: 14px; ' + (s.svc === k ? 'background: linear-gradient(140deg, #EB2433, #C4121F); color: #fff; box-shadow: 0 8px 18px -8px rgba(235,36,51,.7)' : 'background: transparent; color: #6B6164') })),
      svcAll: svcFiltered.map(toCard),
      svcCount: svcFiltered.length + (svcFiltered.length === 1 ? ' service' : ' services'),
      q: s.q, setQ: e => this.setState({ q: e.target.value }),
      gvTypes: cards([
        ['Golden Visa — 10 years', 'Long-term residency for investors, professionals and talent.', 'M3 7.5 7.5 11 12 4l4.5 7L21 7.5 19 18H5L3 7.5Z'],
        ['Retirement Visa — 5 years', 'For retirees meeting savings, income or property criteria.', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2'],
        ['Property Investor — 2 years', 'Residency through UAE real-estate ownership.', 'M3 11 12 4l9 7M5 10v10h14V10M10 20v-5h4v5'],
        ['RAK Golden Visa', 'Golden Visa options in Ras Al Khaimah.', 'M3 20h18M5 20V10l4-3 4 3v10M13 20V6l3-2 3 2v14'],
        ['Fixed-deposit Golden Visa', 'Golden Visa through qualifying bank deposits.', 'M3 9.5 12 4l9 5.5H3ZM5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20.5h18'],
        ['Golden Visa for newborns', 'Add your newborn to your Golden Visa family.', 'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11Z'],
        ['Dependent visas', 'Sponsor your spouse, children and parents.', 'M7 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3 20v-4a4 4 0 0 1 8 0v4M13 20v-4a4 4 0 0 1 8 0v4'],
        ['Property valuation', 'Revaluation support for property-based applications.', 'M4 20h16M6 16l4-5 3 3 5-7M15 7h3v3']
      ]),
      gvCats: ['Property investors', 'Entrepreneurs', 'Public investors', 'Skilled professionals', 'Creative & cultural talent', 'Outstanding students', 'Scientists & researchers', 'Humanitarian pioneers', 'Frontline heroes', 'Dependents'].map((t, i) => ({ t, n: i + 1, u: ['/golden-visa/property-golden-visa/', '/golden-visa-uae-for-entrepreneurs/', '/golden-visa-for-investor-in-public-investments/', '/uae-golden-visa-for-skilled-professionals/', '/uae-cultural-creative-visa/', '/golden-visa-for-outstanding-students-and-graduates/', '/golden-visa-uae-for-scientists-and-researchers/', '/golden-visa-uae-for-humanitarian-pioneers/', '/golden-visa-uae-for-frontline-heroes/', '/uae-golden-visa-for-dependents/'][i] })),
      gvBenefits: ['Comprehensive eligibility assessment before you apply', 'Expert advice on the most suitable category', 'Complete document verification and compliance review', 'Property, investment, employment and talent applications', 'A dedicated consultant throughout', 'Coordination with the relevant UAE authorities', 'Priority appointment scheduling (VIP)', 'Medical fitness test and Emirates ID support', 'Family sponsorship guidance', 'Transparent pricing with no hidden charges', 'Regular updates and proactive follow-up', 'End-to-end support until your visa is issued'],
      compare: [
        { k: 'OWNERSHIP', a: '100% for many activities', b: '100% foreign', c: '100% foreign' },
        { k: 'MARKET ACCESS', a: 'Anywhere in the UAE', b: 'Within the zone & international', c: 'Global only' },
        { k: 'CORPORATE TAX', a: '9% above AED 375,000', b: '0% on qualifying income', c: 'Depends on structure' },
        { k: 'VAT', a: '5% when registered', b: '5% when registered', c: 'Usually not applicable' },
        { k: 'OFFICE', a: 'Tenancy contract (Ejari)', b: 'Flexi-desk or office', c: 'Not required' },
        { k: 'RESIDENCY VISAS', a: 'Yes', b: 'Yes', c: 'No' },
        { k: 'TIMELINE', a: '3–7 working days', b: 'Varies by zone', c: '2–5 working days' }
      ],
      whyUae: cards([
        ['Strategic location', 'A global hub between Europe, Asia and Africa.', 'M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z'],
        ['100% foreign ownership', 'Available in free zones and for many mainland activities.', 'M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6L12 3Z'],
        ['Competitive tax', '9% corporate tax above AED 375,000; no personal income tax.', 'M19 5 5 19M7 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'],
        ['Residency for owners', 'Investor and Golden Visas for you and your family.', 'M3 7.5 7.5 11 12 4l4.5 7L21 7.5 19 18H5L3 7.5Z'],
        ['World-class infrastructure', 'Airports, ports, banking and digital government.', 'M4 21V8l7-4v17M11 21V10l9 3v8M2 21h20'],
        ['Fast setup', 'Licences in days, with fully remote options.', 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z']
      ]),
      uaeVisaAll: cards([
        ['30-day tourist visa', 'Single or multiple entry.', 'M21.4 13.6 14 9.2V3.8a2 2 0 0 0-4 0v5.4l-7.4 4.4v1.8L10 13.6v4.6L8 20v1l4-1 4 1v-1l-2-1.8v-4.6l7.4 2.3v-1.9Z'],
        ['60-day tourist visa', 'Single or multiple entry.', 'M21.4 13.6 14 9.2V3.8a2 2 0 0 0-4 0v5.4l-7.4 4.4v1.8L10 13.6v4.6L8 20v1l4-1 4 1v-1l-2-1.8v-4.6l7.4 2.3v-1.9Z'],
        ['48 / 96-hour transit visa', 'For short stopovers in the UAE.', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2'],
        ['Business visit visa', 'Meetings, events and exhibitions.', 'M4 7h16v12H4zM9 7V5h6v2'],
        ['Employment visa', 'Work residency through your employer.', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0'],
        ['Family & dependent visa', 'Residency for your loved ones.', 'M7 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3 20v-4a4 4 0 0 1 8 0v4M13 20v-4a4 4 0 0 1 8 0v4'],
        ['Student visa', 'Residency for students in the UAE.', 'M2 9.5 12 5l10 4.5L12 14 2 9.5ZM6 11.5V16c3.5 2.5 8.5 2.5 12 0v-4.5'],
        ['Job seeker visa', 'Explore opportunities in the UAE.', 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4'],
        ['Silver, blue & green visas', 'Specialised long-stay residency schemes.', 'M12 21c5-3 8-7 8-11a8 8 0 0 0-16 0c0 4 3 8 8 11Z'],
        ['Visa status check', 'Know exactly where your application stands.', 'M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6L12 3ZM8.5 12l2.5 2.5 4.5-5']
      ]),
      passes: [
        { c: 'Schengen', type: 'TOURIST', code: 'CDG', city: 'Paris' }, { c: 'United Kingdom', type: 'VISIT', code: 'LHR', city: 'London' },
        { c: 'United States', type: 'B1 / B2', code: 'JFK', city: 'New York' }, { c: 'Canada', type: 'VISITOR', code: 'YYZ', city: 'Toronto' },
        { c: 'Australia', type: 'VISITOR', code: 'SYD', city: 'Sydney' }, { c: 'Türkiye', type: 'E-VISA', code: 'IST', city: 'Istanbul' },
        { c: 'Japan', type: 'TOURIST', code: 'HND', city: 'Tokyo' }, { c: 'Singapore', type: 'TOURIST', code: 'SIN', city: 'Singapore' }
      ].map(bp => Object.assign({}, bp, { pt: (((window.BL_SITE_DATA || {}).worldPrices || {})[bp.c]) ? 'From ' + fmt(window.BL_SITE_DATA.worldPrices[bp.c]) : 'Ask on WhatsApp', ap: '/portal/apply?service=visa-services&option=' + encodeURIComponent(bp.c + ' ' + bp.type.toLowerCase() + ' visa'), wa: 'https://wa.me/971566556645?text=' + encodeURIComponent('Hello Brightlink, I would like the price for a ' + bp.c + ' ' + bp.type.toLowerCase() + ' visa.') })),
      posts: [
        { img: '__BLIMG_img_skyline__', fit: 'cover', cat: 'Visas', date: 'October 11, 2026', t: 'Business Visa in Dubai: 8 Types, Real Costs, and How to Choose (2026)', d: 'Compare visa options for investors, entrepreneurs, employees and freelancers.', bg: grads[0] },
        { img: '__BLIMG_img_podium__', fit: 'contain', cat: 'Golden Visa', date: 'July 10, 2026', t: 'Dubai Golden Visa for Property Owners: Requirements, Costs, and the New Simplified Process', d: 'The most sought-after long-term residency route in the UAE — what has changed and how to apply.', bg: grads[1] },
        { img: '__BLIMG_img_family__', fit: 'cover', cat: 'Golden Visa', date: 'July 6, 2026', t: 'Gift (Hiba) Transfers Between Family Members & Golden Visa Eligibility', d: 'What a gifted property means for your Golden Visa application.', bg: grads[2] },
        { img: '__BLIMG_img_handshake__', fit: 'cover', cat: 'Invest in Dubai', date: 'July 1, 2026', t: 'Joint Ownership of Property in Dubai: Complete Guide for Investors', d: 'How co-owned property is assessed for residency.', bg: grads[0] }
      ],
      channels: [
        { k: 'WHATSAPP', v: '+971 56 655 6645', href: 'https://wa.me/971566556645', icon: 'M4 5h16v11H9l-5 4V5Z', bg: 'linear-gradient(140deg, #3ee07a, #139c4b)' },
        { k: 'EMAIL', v: 'info@brightlinkconsulting.ae', href: 'mailto:info@brightlinkconsulting.ae', icon: 'M3 5h18v14H3zM4 7l8 6 8-6', bg: 'linear-gradient(140deg, #4a3f43, #141012)' },
        { k: 'TELEGRAM', v: 't.me/brightlinkgroup', href: 'https://t.me/brightlinkgroup', icon: 'm21 4-3 16-6-5-3 3v-5l9-8-11 6-4-1.5L21 4Z', bg: 'linear-gradient(140deg, #5ab8ef, #1f7fc4)' }
      ],

      jIs,
      jSteps: jDefs.map(([t, d], i) => {
        const on = i === s.jStep, done = i < s.jStep, bad = i === 6 && s.jMode === 'reject' && on;
        return { t, d, n: done ? '✓' : String(i + 1), pick: () => this.jGo(i),
          style: 'position: relative; width: 100%; display: flex; gap: 14px; align-items: center; padding: 10px 14px 10px 0; border: 0; border-radius: 16px; cursor: pointer; font: inherit; color: #fff; text-align: left; ' + (on ? 'background: rgba(235,36,51,.14)' : 'background: transparent; opacity: ' + (done ? '.9' : '.55')),
          dot: 'position: relative; z-index: 1; flex: none; width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; transition: all .4s; ' + (bad ? 'background: #EB2433; box-shadow: 0 0 0 6px rgba(235,36,51,.25)' : on ? 'background: #EB2433; box-shadow: 0 0 0 6px rgba(235,36,51,.25)' : done ? 'background: #16a36a' : 'background: #2b2124; border: 1.5px solid rgba(255,255,255,.2)') };
      }),
      jLine: 'position: absolute; left: 21px; top: 22px; width: 2px; background: linear-gradient(#EB2433, #ff8a93); transition: height .8s cubic-bezier(.2,.8,.2,1); height: calc((100% - 44px) * ' + (s.jStep / 6) + ')',
      jBar: 'display: block; height: 100%; background: linear-gradient(90deg, #EB2433, #ff8a93); transition: width .8s cubic-bezier(.2,.8,.2,1); width: ' + jPct + '%',
      jCounter: 'Step ' + (s.jStep + 1) + ' / 7',
      jApprove: s.jMode !== 'reject', jReject: s.jMode === 'reject',
      jApproveStr: s.jMode !== 'reject' ? 'true' : 'false', jRejectStr: s.jMode === 'reject' ? 'true' : 'false',
      jApproveTab: 'padding: 10px 18px; min-height: 44px; border-radius: 999px; border: 0; cursor: pointer; font: inherit; font-weight: 800; ' + (s.jMode !== 'reject' ? 'background: #16a36a; color: #fff' : 'background: transparent; color: rgba(255,255,255,.65)'),
      jRejectTab: 'padding: 10px 18px; min-height: 44px; border-radius: 999px; border: 0; cursor: pointer; font: inherit; font-weight: 800; ' + (s.jMode === 'reject' ? 'background: #EB2433; color: #fff' : 'background: transparent; color: rgba(255,255,255,.65)'),
      jSetApprove: () => this.jMode('approve'), jSetReject: () => this.jMode('reject'),
      jToggle: () => (s.jPlaying ? this.jPause() : this.jPlay()),
      jReplay: () => { this.setState({ jStep: 0 }); this.jPlay(); },
      jPlayLabel: s.jPlaying ? 'Pause' : 'Play the journey',
      jPlayIcon: s.jPlaying ? 'M7 5h3v14H7zM14 5h3v14h-3z' : 'M8 5v14l11-7z',
      rejects: [
        { t: 'Passport validity', d: 'Less than 6 months left on the passport.', fix: 'We check expiry dates first and guide renewal before you apply.', icon: 'M6 3h12v18H6zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM9 17h6' },
        { t: 'Wrong photo', d: 'Background, size or glasses not to ICP specs.', fix: 'Every photo is checked against current ICP photo rules.', icon: 'M4 7h3l2-3h6l2 3h3v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z' },
        { t: 'Name mismatch', d: 'Spelling differs across passport and documents.', fix: 'We cross-check names on every document before submission.', icon: 'M4 6h16M4 12h10M4 18h7M17 15l4 4M21 15l-4 4' },
        { t: 'Missing documents', d: 'Incomplete file or unclear scans.', fix: 'A full checklist per visa type and clean, legible uploads.', icon: 'M6 3h8l5 5v13H6zM14 3v5h5M9 14h6' },
        { t: 'Wrong visa type', d: 'Applying under a category you don’t qualify for.', fix: 'Free eligibility review to pick the right route first time.', icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9 9l6 6M15 9l-6 6' },
        { t: 'Previous overstay or fines', d: 'Old violations or absconding records.', fix: 'We check status and help settle fines before re-applying.', icon: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z' },
        { t: 'Insufficient proof of funds', d: 'Bank statements or salary below requirements.', fix: 'We advise exactly which financial proof each route needs.', icon: 'M3 9.5 12 4l9 5.5H3ZM5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20.5h18' },
        { t: 'Security clearance', d: 'Additional checks or unclear travel history.', fix: 'We prepare supporting letters and follow up with the authority.', icon: 'M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6L12 3ZM8.5 12l2.5 2.5 4.5-5' }
      ],
      tracking: s.track > 0, notTracking: !(s.track > 0), trackKey: s.track,
      doTrack: () => this.setState({ track: (s.track || 0) + 1 }),
      trackSteps: [['Application submitted', '12 Nov · 10:24', 'done'], ['Documents verified by expert', '12 Nov · 14:02', 'done'], ['Sent to GDRFA / ICP', '13 Nov · 09:15', 'done'], ['Security clearance', 'In progress — usually 1–2 days', 'now'], ['Decision & e-visa', 'Pending', 'todo']].map(([t, d, st], i, arr) => ({ t, d, delay: (i * .25) + 's',
        mark: st === 'done' ? '✓' : st === 'now' ? '•' : String(i + 1),
        dot: 'width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; color: #fff; ' + (st === 'done' ? 'background: #16a36a' : st === 'now' ? 'background: #EB2433; box-shadow: 0 0 0 7px rgba(235,36,51,.18); animation: bl-pop .6s both' : 'background: #d9cfd1'),
        line: i === arr.length - 1 ? 'display: none' : 'flex: 1; width: 2px; min-height: 22px; background: ' + (st === 'done' ? '#16a36a' : 'rgba(20,16,18,.12)') })),
      heroChips: ['DET Licence 1053387', 'Free eligibility check', '10+ languages'],
      strip: [
        { t: 'Golden Visa in 3 days', img: '/blc/img/tiles/golden.webp', d: 'VIP processing, start to finish', bg: 'linear-gradient(160deg, #EB2433, #8D0C16)', icon: 'M3 7.5 7.5 11 12 4l4.5 7L21 7.5 19 18H5L3 7.5Z', art: 'M0 200h300M40 200V90h14V40h8V0h4v40h8v50h14v110M120 200V110h50v90M190 200V60l20-30 20 30v140M250 200V130h40v70' },
        { t: 'Business Bay office', img: '/blc/img/tiles/office.webp', d: 'Crystal Tower, Dubai', bg: 'linear-gradient(160deg, #3a2f33, #141012)', icon: 'M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21Z', art: 'M20 200V40h80v160M40 60h40M40 90h40M40 120h40M40 150h40M130 200V90h60v110M210 200V20h70v180M225 50h40M225 80h40M225 110h40' },
        { t: 'Trade licence issued', img: '/blc/img/tiles/licence.webp', d: 'Mainland & free zone', bg: 'linear-gradient(160deg, #C4121F, #4a0a10)', icon: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5', art: 'M80 20h140v170H80zM100 50h100M100 80h100M100 110h70M150 150a20 20 0 1 0 40 0 20 20 0 0 0-40 0Z' },
        { t: 'Family visas', img: '/blc/img/tiles/family.webp', d: 'Spouse, children & parents', bg: 'linear-gradient(160deg, #4a3f43, #1b1517)', icon: 'M7 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3 20v-4a4 4 0 0 1 8 0v4M13 20v-4a4 4 0 0 1 8 0v4', art: 'M90 70a20 20 0 1 0 0-1M210 70a20 20 0 1 0 0-1M150 100a14 14 0 1 0 0-1M50 200v-60a40 40 0 0 1 80 0M170 200v-60a40 40 0 0 1 80 0M125 200v-40a25 25 0 0 1 50 0' },
        { t: 'Visas worldwide', img: '/blc/img/tiles/worldwide.webp', d: 'DXB to anywhere', bg: 'linear-gradient(160deg, #EB2433, #C4121F)', icon: 'M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3ZM12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', art: 'M150 180a80 80 0 1 0 0-160 80 80 0 0 0 0 160ZM70 100h160M150 20c28 24 42 50 42 80s-14 56-42 80c-28-24-42-50-42-80s14-56 42-80Z' },
        { t: 'Bank account opened', img: '/blc/img/tiles/bank.webp', d: 'Corporate & personal', bg: 'linear-gradient(160deg, #2B2124, #110d0f)', icon: 'M3 9.5 12 4l9 5.5H3ZM5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20.5h18', art: 'M40 80 150 20l110 60ZM60 90v90M110 90v90M190 90v90M240 90v90M30 195h240' }
      ],
      jxTabs: jxData.map((j, i) => ({ label: j.label, on: s.jx === i ? 'true' : 'false', pick: () => this.setState({ jx: i }),
        style: 'padding: 14px 28px; min-height: 48px; border-radius: 999px; cursor: pointer; font: inherit; font-weight: 800; font-size: 15px; ' + (s.jx === i ? 'background: #141012; color: #fff; border: 1.5px solid #141012; box-shadow: 0 12px 24px -12px rgba(20,16,18,.6)' : 'background: #fff; color: #141012; border: 1.5px solid rgba(20,16,18,.1)') })),
      jx: jxSel,
      aud: audDefs.map(([t, d, icon], i) => { const on = s.aud === i; return { t, d, icon, on: on ? 'true' : 'false', pick: () => this.setState({ aud: i }),
        ib: on ? 'rgba(255,255,255,.15)' : '#FFF0F1', ic: on ? '#fff' : '#EB2433',
        style: 'display: flex; gap: 16px; align-items: center; width: 100%; padding: 22px; border-radius: 24px; cursor: pointer; font: inherit; text-align: left; ' + (on ? 'background: linear-gradient(140deg, #EB2433, #8D0C16); color: #fff; border: 1.5px solid #EB2433; box-shadow: 0 30px 50px -28px rgba(235,36,51,.8)' : 'background: #FAF7F5; color: #141012; border: 1.5px solid rgba(20,16,18,.06)') }; }),
      audRec: audDefs[s.aud][3],
      audAp: '/portal/apply?service=' + (AUD_SVC[s.aud] || 'dubai-mainland-company-formation'),
      docs: [
        { t: 'For individual / sole owner', bg: 'linear-gradient(145deg, #ff5c68, #C4121F)', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0', cta: 'Get individual checklist', items: ['Passport copy (6+ months validity)', 'Passport-size photo (white background)', 'Proof of residence', 'Entry stamp or UAE visa copy (if in UAE)'] },
        { t: 'For corporate shareholder', bg: 'linear-gradient(145deg, #4a3f43, #141012)', icon: 'M4 21V8l7-4v17M11 21V10l9 3v8M2 21h20', cta: 'Get corporate checklist', items: ['Certificate of incorporation (attested)', 'Memorandum & Articles of Association', 'Board resolution appointing signatory', 'Passport copies of directors / shareholders'] },
        { t: 'For Golden Visa', bg: 'linear-gradient(145deg, #ff8a93, #d0263a)', icon: 'M3 7.5 7.5 11 12 4l4.5 7L21 7.5 19 18H5L3 7.5Z', cta: 'Check my eligibility', items: ['Passport & Emirates ID (if resident)', 'Title deed or investment proof', 'Salary certificate (skilled route)', 'Medical fitness & health insurance'] }
      ].map(dc => Object.assign({}, dc, { wa: 'https://wa.me/971566556645?text=' + encodeURIComponent('Hello Brightlink, please send me the document checklist ' + dc.t.toLowerCase() + '.') })),

      authorities: ['Government of Dubai', 'ICP', 'Dubai Economy & Tourism', 'Amer Dubai', 'Dubai Land Department', 'Dubai Chamber', 'Dubai Courts', 'Dubai Health Authority', 'Ministry of Economy', 'Government of Sharjah', 'Government of Dubai', 'ICP', 'Dubai Economy & Tourism', 'Amer Dubai', 'Dubai Land Department', 'Dubai Chamber', 'Dubai Courts', 'Dubai Health Authority', 'Ministry of Economy', 'Government of Sharjah'],
      services: [
        { t: 'Business Setup in the UAE', d: 'Company formation, structuring and licensing — mainland, free zone and offshore.', bg: red, icon: 'M4 21V8l7-4v17M11 21V10l9 3v8M2 21h20' },
        { t: 'Employment Visa & PRO', d: 'Employment visas and government paperwork that keep your business running.', bg: dark, icon: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5' },
        { t: 'Bank Accounts', d: 'Corporate and personal accounts, compliance documents and KYC preparation.', bg: rose, icon: 'M3 9.5 12 4l9 5.5H3ZM5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20.5h18' },
        { t: 'Document Attestation', d: 'Attestation and legalisation of personal and corporate documents, incl. MOFA.', bg: dark, icon: 'M9 3h6l-1 7h-4L9 3ZM5 14h14v4H5zM4 21h16' },
        { t: 'Legal Translation', d: 'Certified translation for UAE courts, government departments and authorities.', bg: red, icon: 'M4 5h8M8 3v2M5.5 5c.8 3 3 5.5 6 7M10.5 5c-.8 3-3 5.5-6 7M13 21l4-9 4 9M14.5 18h5' },
        { t: 'Notary, POA & Wills', d: 'Power of attorney, notarisation, and will preparation and registration.', bg: rose, icon: 'M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6L12 3ZM8.5 12l2.5 2.5 4.5-5' }
      ].map(sv => Object.assign({}, sv, { href: svcUrl(sv.t) })),
      vtTabs,
      visaList: visas.filter(x => s.vt === 'all' || x.c === s.vt).map(x => {
        const SD = window.BL_SITE_DATA || {}, own = (SD.visaPrices || {})[x.o || x.sv] || 0;
        const pr = own || (s.prices || {})[x.sv] || 0, opt = x.o ? x.o : '';
        return Object.assign({}, x, {
          p: pr ? 'From ' + fmt(pr) : 'Price on request',
          ap: '/portal/apply?service=' + encodeURIComponent(x.sv) + (opt ? '&option=' + encodeURIComponent(opt) : '') + (pr ? '&estimate=' + pr : ''),
          wa: 'https://wa.me/971566556645?text=' + encodeURIComponent('Hello Brightlink, I would like the price for: ' + x.t + ' (' + x.s + ', ' + x.e.toLowerCase() + ' entry).')
        });
      }),
      benefits: ['Eligibility assessment before you apply', 'Advice on the best Golden Visa category', 'Full document verification', 'Dedicated consultant throughout', 'Priority appointments (VIP)', 'Medical test & Emirates ID support', 'Family sponsorship guidance', 'Transparent pricing, no hidden charges'],
      dots: [0, 1, 2].map(i => ({ style: 'height: 5px; flex: 1; border-radius: 5px; transition: background .4s; background: ' + (i <= s.step ? '#EB2433' : 'rgba(20,16,18,.1)') })),
      isStep0: s.step === 0, isStep1: s.step === 1, isStep2: s.step === 2,
      routes,
      amtLabel: def ? def[2] : '', amt: s.amt, amtText: fmt(s.amt),
      amtMin: talent ? 10000 : 250000, amtMax: talent ? 100000 : 5000000, amtStep: talent ? 1000 : 50000,
      setAmt: e => this.setState({ amt: Number(e.target.value) }),
      verdictT: vt[0], verdictD: vt[1],
      nextLabel: s.step === 2 ? 'Book free review' : 'Continue',
      next: () => { if (s.step === 0 && !s.route) return; if (s.step < 2) this.setState({ step: s.step + 1 }); },
      back: () => this.setState({ step: Math.max(0, s.step - 1) }),
      backStyle: 'background: none; border: 0; font: inherit; font-weight: 800; color: #6B6164; cursor: pointer; min-height: 44px; ' + (s.step === 0 ? 'visibility: hidden' : ''),
      zones: zoneList,
      zonesHome: s.zAll ? zoneList : zoneList.slice(0, 4),
      zMoreShow: !s.zAll,
      zMore: () => this.setState({ zAll: true }),
      zLessShow: s.zAll,
      zLess: () => { this.setState({ zAll: false }); const z = document.getElementById('zones'); if (z) z.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
      steps: [
        { n: '01', time: 'Instant', t: 'Free business consultation', d: 'We map your goals, activities, ownership and visa needs to the right mainland or free zone setup.' },
        { n: '02', time: '24 hours', t: 'Business trade licence', d: 'Activity, legal structure, jurisdiction and documents — we coordinate your registration.' },
        { n: '03', time: '2–4 days', t: 'Visa application processing', d: 'Establishment card, investor or partner visas, employee and dependent residence visas.' },
        { n: '04', time: '15–20 days', t: 'Bank account assistance', d: 'Company profile, documents and KYC to open your corporate bank account.' }
      ],
      reviews,
      trackStyle: 'display: flex; gap: 24px; transition: transform .8s cubic-bezier(.2,.8,.2,1); transform: translateX(calc(' + (-s.r) + ' * (min(470px, 86%) + 24px)))',
      rNum: s.r + 1, rTot: this.rvN(),
      prevR: () => this.setState({ r: (s.r + this.rvN() - 1) % this.rvN() }),
      nextR: () => this.setState({ r: (s.r + 1) % this.rvN() }),
      licences: [
        { t: 'Unified License', by: 'Dubai Department of Economy and Tourism (DET)', k1: 'License number', v1: '1053387', k2: 'Valid until', v2: '09 Apr 2027' },
        { t: 'VAT Registration', by: 'Federal Tax Authority (FTA) — UAE', k1: 'TRN', v1: '104189336100003', k2: 'Issued', v2: '27 Jan 2026' },
        { t: 'Chamber Membership', by: 'Dubai Chamber of Commerce & Industry', k1: 'Membership no.', v1: '456074', k2: 'Valid until', v2: '09 Apr 2027' }
      ],
      faqs
    };
  }
}

window.__dcStart(Component);
(function(){var tabs=document.querySelectorAll('.bl-tabbar a');var p=location.pathname.replace(/^\/[a-z]{2}(?=\/)/,'');tabs.forEach(function(a){if(a.getAttribute('aria-label'))return;a.style.color=a.getAttribute('href').replace(/^\/[a-z]{2}(?=\/)/,'')===p?'#ff6b76':'rgba(255,255,255,.65)';});})();
