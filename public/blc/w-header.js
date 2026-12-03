/* Brightlink — header: language translator (Google Translate, 130+ languages) and stroke-written logo. */
(function () {
  /* ---------------- Languages ---------------- */
  const LANGS = [['en','English','English'],['ar','Arabic','العربية'],['ur','Urdu','اردو'],['hi','Hindi','हिन्दी'],['fr','French','Français'],['ru','Russian','Русский'],['zh-CN','Chinese (Simplified)','中文'],['de','German','Deutsch'],['es','Spanish','Español'],['fa','Persian','فارسی'],['tr','Turkish','Türkçe'],['it','Italian','Italiano'],['pt','Portuguese','Português'],['bn','Bengali','বাংলা'],['ml','Malayalam','മലയാളം'],['ta','Tamil','தமிழ்'],['te','Telugu','తెలుగు'],['pa','Punjabi','ਪੰਜਾਬੀ'],['tl','Filipino','Filipino'],['id','Indonesian','Bahasa Indonesia'],['ko','Korean','한국어'],['ja','Japanese','日本語'],['uk','Ukrainian','Українська'],['kk','Kazakh','Қазақ'],['uz','Uzbek','Oʻzbek'],['ne','Nepali','नेपाली'],['si','Sinhala','සිංහල'],['sw','Swahili','Kiswahili'],['am','Amharic','አማርኛ'],['so','Somali','Soomaali'],['ha','Hausa','Hausa'],['yo','Yoruba','Yorùbá'],['zu','Zulu','isiZulu'],['af','Afrikaans','Afrikaans'],
    ['sq','Albanian','Shqip'],['hy','Armenian','Հայերեն'],['az','Azerbaijani','Azərbaycan'],['eu','Basque','Euskara'],['be','Belarusian','Беларуская'],['bs','Bosnian','Bosanski'],['bg','Bulgarian','Български'],['ca','Catalan','Català'],['ceb','Cebuano','Cebuano'],['zh-TW','Chinese (Traditional)','繁體中文'],['co','Corsican','Corsu'],['hr','Croatian','Hrvatski'],['cs','Czech','Čeština'],['da','Danish','Dansk'],['nl','Dutch','Nederlands'],['eo','Esperanto','Esperanto'],['et','Estonian','Eesti'],['fi','Finnish','Suomi'],['fy','Frisian','Frysk'],['gl','Galician','Galego'],['ka','Georgian','ქართული'],['el','Greek','Ελληνικά'],['gu','Gujarati','ગુજરાતી'],['ht','Haitian Creole','Kreyòl'],['haw','Hawaiian','ʻŌlelo Hawaiʻi'],['iw','Hebrew','עברית'],['hmn','Hmong','Hmong'],['hu','Hungarian','Magyar'],['is','Icelandic','Íslenska'],['ig','Igbo','Igbo'],['ga','Irish','Gaeilge'],['jw','Javanese','Jawa'],['kn','Kannada','ಕನ್ನಡ'],['km','Khmer','ខ្មែរ'],['rw','Kinyarwanda','Kinyarwanda'],['ku','Kurdish','Kurdî'],['ky','Kyrgyz','Кыргызча'],['lo','Lao','ລາວ'],['la','Latin','Latina'],['lv','Latvian','Latviešu'],['lt','Lithuanian','Lietuvių'],['lb','Luxembourgish','Lëtzebuergesch'],['mk','Macedonian','Македонски'],['mg','Malagasy','Malagasy'],['ms','Malay','Bahasa Melayu'],['mt','Maltese','Malti'],['mi','Maori','Māori'],['mr','Marathi','मराठी'],['mn','Mongolian','Монгол'],['my','Myanmar (Burmese)','မြန်မာ'],['no','Norwegian','Norsk'],['ny','Nyanja','Chichewa'],['or','Odia','ଓଡ଼ିଆ'],['ps','Pashto','پښتو'],['pl','Polish','Polski'],['ro','Romanian','Română'],['sm','Samoan','Samoa'],['gd','Scots Gaelic','Gàidhlig'],['sr','Serbian','Српски'],['st','Sesotho','Sesotho'],['sn','Shona','Shona'],['sd','Sindhi','سنڌي'],['sk','Slovak','Slovenčina'],['sl','Slovenian','Slovenščina'],['su','Sundanese','Sunda'],['sv','Swedish','Svenska'],['tg','Tajik','Тоҷикӣ'],['tt','Tatar','Татар'],['th','Thai','ไทย'],['tk','Turkmen','Türkmen'],['ug','Uyghur','ئۇيغۇرچە'],['vi','Vietnamese','Tiếng Việt'],['cy','Welsh','Cymraeg'],['xh','Xhosa','isiXhosa'],['yi','Yiddish','ייִדיש'],['ig','Igbo','Igbo']];
  const SEEN = new Set(); const L = LANGS.filter(([c]) => !SEEN.has(c) && SEEN.add(c));
  const TOP = 12;
  const GLOBE = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>';
  let cur = 'en';
  try { const m = document.cookie.match(/googtrans=\/en\/([^;]+)/); if (m) cur = decodeURIComponent(m[1]); } catch (e) {}
  let gtLoading = null;
  function loadGT() {
    if (gtLoading) return gtLoading;
    gtLoading = new Promise((res, rej) => {
      const box = document.createElement('div'); box.id = 'google_translate_element'; box.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(box);
      window.__gtInit = function () { try { new google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'google_translate_element'); } catch (e) { rej(e); } let n = 0; const iv = setInterval(() => { const c = document.querySelector('select.goog-te-combo'); if (c && c.options.length > 1) { clearInterval(iv); res(c); } else if (++n > 120) { clearInterval(iv); rej(new Error('timeout')); } }, 100); };
      const s = document.createElement('script'); s.src = 'https://translate.google.com/translate_a/element.js?cb=__gtInit'; s.onerror = () => rej(new Error('blocked')); document.head.appendChild(s);
    });
    return gtLoading;
  }
  function setCookie(v) { const d = location.hostname; ['', '; domain=' + d, '; domain=.' + d.replace(/^www\./, '')].forEach((dm) => { document.cookie = 'googtrans=' + v + '; path=/' + dm + (v ? '' : '; expires=Thu, 01 Jan 1970 00:00:00 GMT'); }); }
  function translate(code, ui) {
    cur = code; paint(ui);
    if (code === 'en') { setCookie(''); location.reload(); return; }
    ui.classList.add('busy'); setCookie('/en/' + code);
    loadGT().then((c) => { c.value = code; c.dispatchEvent(new Event('change')); ui.classList.remove('busy'); }).catch(() => { ui.classList.remove('busy'); ui.querySelector('.lg-note').hidden = false; });
  }
  function short(code) { return code.split('-')[0].toUpperCase().slice(0, 3); }
  function paint(ui) { ui.querySelector('.lg-code').textContent = short(cur); ui.querySelectorAll('.lg-it').forEach((b) => b.classList.toggle('on', b.dataset.c === cur)); }
  function mountLang(host) {
    const item = ([c, en, nat]) => `<button type="button" class="lg-it" data-c="${c}" data-q="${(en + ' ' + nat + ' ' + c).toLowerCase()}"><b>${nat}</b><small>${en}</small></button>`;
    host.innerHTML = `<div class="lg notranslate" translate="no"><button type="button" class="lg-btn" aria-haspopup="true" aria-expanded="false" aria-label="Change language">${GLOBE}<span class="lg-code">EN</span><svg class="lg-car" aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m6 9 6 6 6-6"/></svg></button>
      <div class="lg-pop" role="dialog" aria-label="Choose language"><div class="lg-head"><b>Translate this site</b><small>${L.length} languages</small></div>
        <label class="lg-search">${GLOBE}<input type="search" placeholder="Search language…" aria-label="Search language"></label>
        <div class="lg-list"><span class="lg-cap">Popular in the UAE</span>${L.slice(0, TOP).map(item).join('')}<span class="lg-cap">All languages</span>${L.slice(TOP).sort((a, b) => a[1].localeCompare(b[1])).map(item).join('')}</div>
        <p class="lg-note" hidden>Translation needs an internet connection.</p></div></div>`;
    const ui = host.firstElementChild, btn = ui.querySelector('.lg-btn'), inp = ui.querySelector('input');
    const open = (v) => { ui.classList.toggle('open', v); btn.setAttribute('aria-expanded', v); if (v) { setTimeout(() => inp.focus(), 50); loadGT().catch(() => {}); } };
    btn.addEventListener('click', (e) => { e.stopPropagation(); open(!ui.classList.contains('open')); });
    ui.querySelector('.lg-pop').addEventListener('click', (e) => { e.stopPropagation(); const it = e.target.closest('.lg-it'); if (it) { translate(it.dataset.c, ui); open(false); } });
    const out = () => open(false); document.addEventListener('click', out);
    const esc = (e) => { if (e.key === 'Escape') open(false); }; document.addEventListener('keydown', esc);
    inp.addEventListener('input', () => { const q = inp.value.trim().toLowerCase(); ui.querySelectorAll('.lg-it').forEach((b) => { b.hidden = q && !b.dataset.q.includes(q); }); ui.querySelectorAll('.lg-cap').forEach((c) => { c.hidden = !!q; }); });
    paint(ui);
    if (cur !== 'en') loadGT().catch(() => {});
    return () => { document.removeEventListener('click', out); document.removeEventListener('keydown', esc); };
  }

  /* ---------------- Stroke-written wordmark (Unbounded) ---------------- */
  const WORD = 'Brightlink', NS = 'http://www.w3.org/2000/svg';
  let measure = null;
  function getMeasure() {
    if (measure) return measure;
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:1200px;height:200px');
    const t = document.createElementNS(NS, 'text'); t.setAttribute('x', 0); t.setAttribute('y', 100); t.setAttribute('font-family', 'Unbounded, Geist, sans-serif'); t.setAttribute('font-weight', 700); t.setAttribute('font-size', 100); t.setAttribute('letter-spacing', -4);
    t.textContent = 'Brıghtlınk'; svg.appendChild(t); document.body.appendChild(svg);
    const pos = [...WORD].map((_, i) => { const ex = t.getExtentOfChar(i); return { x: t.getStartPositionOfChar(i).x, w: ex.width, top: ex.y }; });
    const bb = t.getBBox(); svg.remove();
    let xh = 58; try { const c = document.createElement('canvas').getContext('2d'); c.font = '700 100px Unbounded, Geist, sans-serif'; xh = c.measureText('ı').actualBoundingBoxAscent || 58; } catch (e) {}
    measure = { pos, w: bb.width, top: bb.y, h: bb.height, xh };
    return measure;
  }
  function buildWm(el) {
    if (el.__wm) return; el.__wm = true;
    const m = getMeasure(), pad = 6, top = Math.min(m.top, 100 - m.xh - 30) - pad, H = 100 + 28 - top, W = m.w + pad * 2;
    const letters = [...'Brıghtlınk'].map((ch, i) => `<text class="wm-l" x="${(m.pos[i].x + pad).toFixed(1)}" y="100" style="--i:${i}">${ch}</text>`).join('');
    const dots = [2, 7].map((i, k) => { const p = m.pos[i]; return `<circle class="wm-dot" style="--k:${k}" cx="${(p.x + pad + p.w / 2).toFixed(1)}" cy="${(100 - m.xh - 13).toFixed(1)}" r="10.5"/>`; }).join('');
    el.innerHTML = `<svg class="wm-svg" viewBox="0 ${top.toFixed(1)} ${W.toFixed(1)} ${H.toFixed(1)}" style="height:${(H / 100).toFixed(3)}em;width:auto" role="img" aria-label="Brightlink"><g class="wm-g">${letters}</g>${dots}<rect class="wm-sweep" x="-60" y="${top}" width="40" height="${H}"/></svg>`;
    el.classList.add('wm-on', 'notranslate'); el.setAttribute('translate', 'no');
    el.__inkT = el.textContent;
    const svg = el.firstElementChild;
    const play = () => { svg.classList.remove('wm-play'); void svg.getBoundingClientRect(); svg.classList.add('wm-play'); };
    play();
    const a = el.closest('a, .bl-logo-full'); if (a && !a.__wmh) { a.__wmh = true; a.addEventListener('mouseenter', () => { if (svg.classList.contains('wm-ready')) play(); }); }
    setTimeout(() => svg.classList.add('wm-ready'), 2600);
  }
  function scan() { document.querySelectorAll('.bl-wm:not(.wm-on)').forEach(buildWm); }
  function init() {
    const go = () => { scan(); let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 40); }).observe(document.body, { childList: true, subtree: true }); };
    const f = document.fonts && document.fonts.load ? document.fonts.load('700 100px Unbounded') : Promise.resolve();
    Promise.race([f, new Promise((r) => setTimeout(r, 1500))]).then(go, go);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  const hs = () => document.documentElement.classList.toggle('hd-scrolled', scrollY > 30); addEventListener('scroll', hs, { passive: true }); hs();

  window.__mount3d = window.__mount3d || {};
  window.__mount3d.lang = mountLang;
  if (window.__scan3d) window.__scan3d();
})();
