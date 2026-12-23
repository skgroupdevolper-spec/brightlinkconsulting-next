// Brightlink public pages: the finished HTML in site/public is served at the same addresses as brightlinkconsulting.ae.
// English and the website's own languages are finished files (site/public/<lang>/…); the added languages are
// made from the English page with the translations (Admin → Translations).
// Changes from the admin (texts, page titles, styling, header/menu/footer, pages and posts) are applied on top, only when set.
import { applyVisual, type PageVisual } from './visual-core';
import { applyMenuTags, type MenuTags } from './menutags';
import { applyMenuCards, withGroupCards, type MenuCards } from './menucards';
import { applyMenuTiles, type MenuTiles } from './menutiles';
import { applyNavMenus, applyPhoneMenu, type NavMenus } from './navmenu';
import { withChromeStyle, type ChromeStyle } from './chromestyle';
import { applyMega } from './megamenu';
import { applyFooter } from './sitefooter';
import fs from 'fs';
import path from 'path';
import { htmlToRich, richToHtml } from './rich';
import { applyChrome, applyMenus, applyRules } from './builder';
import { WHATSAPP_NUMBER, SITE_URL, SITE_LANGS, OWN_LANGS, RTL_LANGS, DEFAULT_LANG, POSTS_BASE, POSTS_DIR, POSTS_INDEX } from './site';
import { notFoundPage } from './notfound';
import { buildHtmlPage, buildPost, buildSimplePage, emptyExtra, injectPostCards, setHead, sitemapXml, type SiteExtra } from './pages';

export const SITE_ROOT = path.join(process.cwd(), 'site', 'public');
export const I18N_DIR = path.join(process.cwd(), 'site', 'i18n');
export const LANG_LIST = [...SITE_LANGS];
/** a language prefix, English included (/en/…) */
export const LANG_RE = new RegExp('^\\/(' + [DEFAULT_LANG, ...LANG_LIST].join('|') + ')(\\/(.*))?$');
const RTL: Record<string, 1> = Object.fromEntries(RTL_LANGS.map((l) => [l, 1 as const]));
/** the folder of the English pages */
export const EN_ROOT = path.join(SITE_ROOT, DEFAULT_LANG);
export const NOT_FOUND_HTML = notFoundPage('en');
let REDIRS: Record<string, string> | null = null;
function siteRedirects(): Record<string, string> {
  if (!REDIRS) {
    try { REDIRS = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'site', 'public', 'redirects.json'), 'utf8')); } catch { REDIRS = {}; }
  }
  return REDIRS || {};
}
// the website's own 404 page (site/public/404.html, made by the site build), in the visitor's language
let NF_HTML: string | null | undefined;
function siteNotFound(lang: string | null) {
  if (NF_HTML === undefined) {
    try { NF_HTML = fs.readFileSync(path.join(process.cwd(), 'site', 'public', '404.html'), 'utf8'); } catch { NF_HTML = null; }
  }
  if (!NF_HTML) return notFoundPage(lang || 'en');
  if (!lang || lang === 'en') return NF_HTML;
  try { return translateHtml(NF_HTML, lang, '/404', {}); } catch { return NF_HTML; }
}
const notFound = (lang: string | null) => ({ kind: 'html' as const, status: 404, body: siteNotFound(lang) });

export type Edits = Record<string, Record<string, string>>; // lang -> source text -> replacement
export type GuideOverride = {
  title?: string;
  cat?: string;
  excerpt?: string;
  image?: string;
  body?: string;
  published?: boolean;
  /** deleted in the admin: off the website and the sitemap, listed under Deleted (can be restored) */
  deleted?: boolean;
  updatedAt?: string;
  /** translations of the changed guide (language -> fields) */
  tr?: Record<string, { title?: string; cat?: string; excerpt?: string; body?: string; manual?: boolean; at?: string }>;
};
export type Styling = { css: string; pages: Record<string, string>; data?: string }; // css for every page, extra css per clean path, website data script

const mapCache: Record<string, { mtime: number; map: Record<string, string>; checked?: number }> = {};
const KEEP_NAMES = ['ICP', 'DET', 'GDRFA', 'GDRFA Dubai', 'MOHRE', 'MOFA', 'DIFC', 'DMCC', 'RAKEZ', 'IFZA', 'ADGM', 'RERA', 'DLD', 'FTA', 'AECB', 'MOHESR', 'Ejari', 'Amer', 'Tasheel', 'Brightlink', 'WhatsApp', 'Telegram', 'u.ae', 'DET 1053387'];

export function loadLangMap(lang: string): Record<string, string> {
  const fp = path.join(I18N_DIR, lang + '.json');
  const c0 = mapCache[lang];
  // looked up once per text, thousands of times in a row: the file is checked for changes at most every 5 seconds
  if (c0 && Date.now() - (c0.checked || 0) < 5000) return c0.map;
  try {
    const st = fs.statSync(fp);
    const c = mapCache[lang];
    if (c && c.mtime === st.mtimeMs) { c.checked = Date.now(); return c.map; }
    const map = JSON.parse(fs.readFileSync(fp, 'utf8'));
    // official names and short codes stay as they are in every language (the machine translation guessed some wrongly)
    for (const k of KEEP_NAMES) delete map[k];
    // page-template placeholders ({{ x }}) must come back unchanged, or the text would vanish
    const ph = (t: string) => (String(t).match(/\{\{[^}]*\}\}/g) || []).join('|');
    for (const k of Object.keys(map)) if (k.includes('{{') && ph(k) !== ph(map[k])) delete map[k];
    mapCache[lang] = { mtime: st.mtimeMs, map, checked: Date.now() };
    return map;
  } catch {
    return {};
  }
}

/** a short version of the browser-side translations of a language (changes when its file or the key list changes):
 *  the browser keeps the file for a year under this version and asks for a new one only after a change */
export function langMapVersion(lang: string) {
  loadLangMap(lang);
  let k = 0;
  try { k = fs.statSync(path.join(process.cwd(), 'public', 'blc', 'i18n-keys.json')).mtimeMs; } catch {}
  return (Math.round(mapCache[lang]?.mtime || 0) + Math.round(k)).toString(36);
}

export { escAttr, escText, decEnt } from './esc';
import { escAttr, escText, decEnt } from './esc';

const TOKEN_RE = /(<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/g;

export function translateHtml(html: string, lang: string, cleanPath: string, edits: Record<string, string>) {
  const map: Record<string, string> = Object.assign({}, loadLangMap(lang) || {}, edits || {});
  html = fullSentences(html, map, lang);
  const tokens = html.split(TOKEN_RE);
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (!tok) continue;
    if (tok[0] === '<') {
      if (/^<(script|style)/i.test(tok)) continue;
      if (/^<html/i.test(tok)) {
        tokens[i] = tok.replace(/\slang="en"/, ' lang="' + lang + '"').replace(/\sdir="(ltr|rtl)"/, '').replace(/^<html/i, '<html dir="' + (RTL[lang] ? 'rtl' : 'ltr') + '"');
        continue;
      }
      // links to English pages stay in the visitor's language
      const t = /^<a\s/i.test(tok) ? tok.replace(/href="\/(?!\/|en\/|admin|api|portal|pay\/|blc\/|wp-content|uploads|t\/)([^"]*)"/, (m, rest) => (/\.[a-z0-9]{2,5}$/i.test(rest.split(/[?#]/)[0]) ? m : 'href="/' + lang + '/' + rest + '"')).replace(/href="\/en(\/|")/, (m, e) => 'href="/' + lang + e) : tok;
      // instructions for search engines and browsers (robots, viewport, og:type…) are never translated: only
      // descriptions and titles in <meta> tags are text for people
      if (/^<meta\s/i.test(t) && !/\b(name|property)="[^"]*(description|title|image:alt)[^"]*"/i.test(t)) continue;
      tokens[i] = t.replace(/\b(alt|title|placeholder|content)="([^"]*)"/g, (m, a, v) => {
        const tr = v.includes('{{') ? '' : map[v] || map[decEnt(v)];
        return tr ? a + '="' + escAttr(tr) + '"' : m;
      });
    } else {
      const core = tok.trim();
      // page-template placeholders ("{{ s.t }}") are names the page script reads: never translated
      if (core && !core.includes('{{')) {
        let tr = map[core] || map[decEnt(core)];
        // a text with numbers ("231 services, one trusted team"): the same text with {n} in place of the numbers
        if (!tr && /\d/.test(core)) {
          const nums = decEnt(core).match(/\d[\d,.]*\d|\d/g) || [];
          const t2 = map[decEnt(core).replace(/\d[\d,.]*\d|\d/g, '{n}')];
          if (t2) { let ni = 0; tr = t2.replace(/\{n\}/g, () => nums[ni++] || ''); }
        }
        // a lone English article between two links ("…Privacy Policy, the Terms…") has no word in Arabic, Urdu or Persian
        if (!tr && /^(ar|ur|fa)$/.test(lang) && /^[\s,]*(the|a|an)[\s,]*$/i.test(core)) tr = core.replace(/\b(the|a|an)\b/i, '').replace(/\s+/g, ' ').trim() || ' ';
        if (tr) tokens[i] = tok.replace(core, escText(tr));
      }
    }
  }
  let out = tokens.join('');
  // the translations of texts that page scripts write start loading with the page itself, so tools and sliders
  // appear in the visitor's language at once instead of in English first
  out = out.replace(/<head(\s[^>]*)?>/i, (h) => h + '<link rel="preload" href="/api/site-i18n/' + lang + '?v=' + langMapVersion(lang) + '" as="fetch" crossorigin="anonymous">');
  const base = cleanPath === '/' ? '' : cleanPath;
  // each language page is its own page for Google: its canonical (and og:url) is its own address, not the English
  // page (pointing at English told Google to skip every translated page)
  const own = SITE_URL + '/' + lang + (base ? (base.endsWith('/') ? base : base + '/') : '/');
  out = out
    .replace(/(<link rel="canonical" href=")[^"]*(")/, (m, a, b) => a + own + b)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, (m, a, b) => a + own + b);
  return withAlternates(out, base);
}

/** Headings with a highlighted word, or split into one tag per word (data-full="whole English sentence"): word by word
 *  the grammar of the translation breaks, so the whole sentence is translated. A highlight at the end of the English
 *  sentence (data-hl="end") keeps its look on the last word of the translation. */
function fullSentences(html: string, map: Record<string, string>, lang: string) {
  if (!html.includes('data-full="')) return html;
  return html.replace(/<(h1|h2|h3|p)(\b[^>]*?\sdata-full="([^"]*)"[^>]*)>([\s\S]*?)<\/\1>/g, (m, tag: string, attrs: string, full: string, body: string) => {
    const key = decEnt(full);
    let tr = map[key];
    if (!tr) {
      const x = /^([\s\S]*?)([.!?]*)$/.exec(key);
      if (x && x[2] && map[x[1]]) tr = map[x[1]] + x[2];
    }
    if (!tr) return m;
    let inner = escText(tr);
    if (/\sdata-hl="end"/.test(attrs) && !/^(zh|ja)/.test(lang)) {
      const hs = Array.from(body.matchAll(/<(span|em|i|mark|strong|b)\b([^>]*)>((?:(?!<\/?\1\b)[\s\S])*?)<\/\1>/g)).filter((h) => /[A-Za-z]/.test(h[3].replace(/<svg[\s\S]*?<\/svg>|<[^>]+>/g, '')) && !/class="bl-w"/.test(h[2]));
      const last = hs[hs.length - 1];
      const mm = last && /^([\s\S]*\s)(\S+?)([.,!?\u060c\u061f\u06d4\u3002]*)$/.exec(tr);
      if (last && mm) {
        const keep = (last[3].match(/<svg[\s\S]*?<\/svg>/g) || []).join('');
        inner = escText(mm[1]) + '<' + last[1] + last[2] + '>' + escText(mm[2]) + keep + '</' + last[1] + '>' + escText(mm[3]);
      }
    }
    const a2 = /\sclass="/.test(attrs) ? attrs.replace(/\sclass="/, ' class="bl-full-tr ') : attrs + ' class="bl-full-tr"';
    return '<' + tag + a2 + '>' + inner + '</' + tag + '>';
  });
}

/** hreflang links of a page in every language (Google shows each visitor the page in their language) */
export function withAlternates(html: string, base: string) {
  if (html.includes('hreflang="x-default"')) return html;
  const tail = base && !base.endsWith('/') ? base + '/' : base || '/';
  const u = (l: string) => SITE_URL + (l === DEFAULT_LANG ? '' : '/' + l) + tail;
  const alts = ['<link rel="alternate" hreflang="x-default" href="' + u(DEFAULT_LANG) + '">', '<link rel="alternate" hreflang="' + DEFAULT_LANG + '" href="' + u(DEFAULT_LANG) + '">']
    .concat(LANG_LIST.map((l) => '<link rel="alternate" hreflang="' + l + '" href="' + u(l) + '">'))
    .join('');
  return html.replace('</head>', alts + '</head>');
}

export function applyEditsEn(html: string, ed: Record<string, string>) {
  if (!ed || !Object.keys(ed).length) return html;
  const tokens = html.split(TOKEN_RE);
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (!tok || tok[0] === '<') continue;
    const core = tok.trim();
    if (core && ed[core]) tokens[i] = tok.replace(core, escText(ed[core]));
  }
  return tokens.join('');
}

/* ---------- guides (WordPress-style edits of the built-in guides) ---------- */
export function guideZone(html: string) {
  const na = html.indexOf('<article class="blc-article">');
  if (na >= 0) {
    const a = na + '<article class="blc-article">'.length;
    const b = html.indexOf('</article>', a);
    if (b > a) return { a, b };
  }
  const a = html.indexOf('<h2 id="sec-');
  if (a < 0) return null;
  const b = html.indexOf('<div class="authorcard">', a);
  if (b < 0) return null;
  return { a, b };
}
/** the guide's article text in the editor format (sections, lists, pictures, FAQ) */
export function zoneToText(zone: string) {
  return htmlToRich(zone);
}
/** editor text back to the guide's HTML */
export function textToZone(text: string) {
  return richToHtml(text);
}
/** the override fields in one language (the English change when that language has no translation yet) */
export function guideIn(ov: GuideOverride, lang: string | null): GuideOverride {
  const t = lang ? ov.tr?.[lang] : undefined;
  if (!t) return ov;
  return { ...ov, title: t.title || ov.title, cat: t.cat || ov.cat, excerpt: t.excerpt || ov.excerpt, body: t.body || ov.body };
}
export function applyGuideOverride(html: string, ov: GuideOverride) {
  if (ov.title) {
    html = html.replace(/<title>([\s\S]*?)<\/title>/, (mm, t1: string) => {
      const i = t1.indexOf(' |');
      return '<title>' + escText(ov.title!) + (i >= 0 ? t1.slice(i) : '') + '</title>';
    });
    html = html.replace(/(<h1[^>]*>)[\s\S]*?(<\/h1>)/, (mm, o, c) => o + escText(ov.title!) + c);
  }
  if (ov.excerpt) html = html.replace(/(<meta name="description" content=")[^"]*(")/, (mm, a, b) => a + escAttr(ov.excerpt!) + b);
  if (ov.body) {
    const z = guideZone(html);
    if (z) html = html.slice(0, z.a) + textToZone(ov.body) + '\n' + html.slice(z.b);
  }
  return html;
}
export function applyIndexOverrides(html: string, govs: Record<string, GuideOverride>) {
  html = html.replace(/<article class="bl-card bl-rv blc-post-card"[\s\S]*?<\/article>/g, (card) => {
    const m = card.match(/href="\/([a-z0-9-]+)\/"/);
    const ov = m ? govs[m[1]] : undefined;
    if (!ov) return card;
    if (ov.published === false || ov.deleted) return '';
    let out = card;
    if (ov.title) out = out.replace(/(<h3[^>]*><a[^>]*>)[\s\S]*?(<\/a><\/h3>)/, (mm, a, b) => a + escText(ov.title!) + b);
    if (ov.excerpt) out = out.replace(/(<\/h3>\s*<p[^>]*>)[\s\S]*?(<\/p>)/, (mm, a, b) => a + escText(ov.excerpt!) + b);
    if (ov.image) out = out.replace(/(<img[^>]*src=")[^"]*(")/, (mm, a, b) => a + escAttr(ov.image!) + b);
    return out;
  });
  return html.replace(/<article class="post[^"]*"[^>]*>[\s\S]*?<\/article>/g, (card) => {
    const m = card.match(/href="\/blog\/([a-z0-9-]+)"/);
    if (!m) return card;
    const ov = govs[m[1]];
    if (!ov) return card;
    if (ov.published === false) return '';
    let out = card;
    if (ov.title) out = out.replace(/(<h3><a[^>]*>)[\s\S]*?(<\/a><\/h3>)/, (mm, a, b) => a + escText(ov.title!) + b);
    if (ov.excerpt) out = out.replace(/(<\/h3>\s*<p>)[\s\S]*?(<\/p>)/, (mm, a, b) => a + escText(ov.excerpt!) + b);
    if (ov.image) out = out.replace(/(<img[^>]*src=")[^"]*(")/, (mm, a, b) => a + escAttr(ov.image!) + b);
    if (ov.cat) {
      out = out.replace(/data-cat="[^"]*"/, 'data-cat="' + escAttr(ov.cat) + '"');
      out = out.replace(/(<span class="pill">)[\s\S]*?(<\/span>)/, (mm, a, b) => a + escText(ov.cat!) + b);
    }
    if (ov.title || ov.excerpt || ov.cat) {
      const q = ((ov.title || '') + ' ' + (ov.excerpt || '') + ' ' + (ov.cat || '')).toLowerCase();
      out = out.replace(/data-q="[^"]*"/, 'data-q="' + escAttr(q) + '"');
    }
    return out;
  });
}
/** the website's posts (made by scripts/build-site/build.py): slug -> address, title, category, picture */
type BuiltPost = { slug: string; path: string; title: string; excerpt: string; cat: string; image: string };
let postsManifest: { at: number; list: BuiltPost[] } | null = null;
export function builtPosts(): BuiltPost[] {
  const fp = path.join(SITE_ROOT, 'posts.json');
  try {
    const st = fs.statSync(fp);
    if (postsManifest && postsManifest.at === st.mtimeMs) return postsManifest.list;
    postsManifest = { at: st.mtimeMs, list: JSON.parse(fs.readFileSync(fp, 'utf8')) };
    return postsManifest.list;
  } catch {
    return [];
  }
}
/** the address of a built post (/slug), or the older /articles/<slug> */
export function builtPostPath(slug: string) {
  const b = builtPosts().find((x) => x.slug === slug);
  return b ? b.path.replace(/\/+$/, '') : POSTS_BASE + '/' + slug;
}
/** the post slug of an address (or null) */
export function postSlugOf(p: string): string | null {
  const clean = p.replace(/\/+$/, '');
  const b = builtPosts().find((x) => x.path.replace(/\/+$/, '') === clean);
  if (b) return b.slug;
  const gm = clean.match(POST_RE);
  return gm ? gm[1] : null;
}
export function listBuiltGuides() {
  const man = builtPosts();
  if (man.length) return man.map(({ slug, title, excerpt, cat, image }) => ({ slug, title, excerpt, cat, image }));
  const gdir = path.join(SITE_ROOT, POSTS_DIR);
  let files: string[] = [];
  try {
    // <slug>.html, or a folder <slug>/index.html (brightlink.ae)
    files = fs.readdirSync(gdir).flatMap((f) => (f.endsWith('.html') && f !== 'index.html' ? [f] : fs.existsSync(path.join(gdir, f, 'index.html')) ? [f + '/index.html'] : []));
  } catch {
    /* none */
  }
  let indexHtml = '';
  try {
    indexHtml = fs.readFileSync(path.join(SITE_ROOT, POSTS_INDEX), 'utf8');
  } catch {
    /* none */
  }
  const cards: Record<string, { cat: string; image: string }> = {};
  indexHtml.replace(/<article class="post[^"]*"[^>]*>[\s\S]*?<\/article>/g, (card) => {
    const m = card.match(/href="\/blog\/([a-z0-9-]+)"/);
    if (m) {
      const cm = card.match(/data-cat="([^"]*)"/);
      const im = card.match(/<img[^>]*src="([^"]*)"/);
      cards[m[1]] = { cat: cm ? decEnt(cm[1]) : '', image: im ? im[1] : '' };
    }
    return card;
  });
  return files.map((f) => {
    const slug = f.endsWith('/index.html') ? f.slice(0, -11) : f.slice(0, -5);
    let title = slug;
    let excerpt = '';
    try {
      const h = fs.readFileSync(path.join(gdir, f), 'utf8');
      const hm = h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
      if (hm) title = decEnt(hm[1].replace(/<[^>]+>/g, '')).trim();
      const dm = h.match(/<meta name="description" content="([^"]*)"/);
      if (dm) excerpt = decEnt(dm[1]);
    } catch {
      /* unreadable */
    }
    return { slug, title, excerpt, cat: (cards[slug] || {}).cat || '', image: (cards[slug] || {}).image || '' };
  });
}

/** Adds the admin's page styling (if any) just before </head>; without styling the page is untouched */
export function applyStyling(html: string, cleanPath: string, s?: Styling | null) {
  if (!s) return html;
  // website data from Admin → Prices & reviews, read by the page scripts before they draw prices and reviews
  if (s.data) html = html.replace('<head>', '<head><script id="bl-site-data">' + s.data.replace(/<\/script/gi, '<\\/script') + '</script>');
  const css = [s.css || '', (s.pages || {})[cleanPath] || ''].map((x) => x.trim()).filter(Boolean).join('\n');
  if (!css) return html;
  const safe = css.replace(/<\/style/gi, '<\\/style');
  return html.replace('</head>', '<style id="vs-styling">' + safe + '</style></head>');
}

export type PageResult =
  | { kind: 'html'; status: number; body: string; mime?: string }
  | { kind: 'redirect'; status: number; location: string }
  | { kind: 'file'; status: number; path: string; mime: string; cache: string };

export const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain', '.ico': 'image/x-icon', '.json': 'application/json',
  '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.woff': 'font/woff',
};

export type RenderSources = {
  edits: (lang: string) => Promise<Record<string, string>>;
  guides: () => Promise<Record<string, GuideOverride>>;
  styling: () => Promise<Styling | null>;
  /** pages and posts added or changed in the admin */
  extra?: () => Promise<SiteExtra>;
  /** the team's editors: pages and posts not shown on the website yet are drawn too */
  drafts?: boolean;
  /** changes made in the visual editor (texts, pictures, colours, sizes) */
  visual?: () => Promise<Record<string, PageVisual>>;
  /** texts the pages' scripts write, changed in the visual editor (path or "*" -> language -> original -> new) */
  scripttext?: () => Promise<Record<string, Record<string, Record<string, string>>>>;
};

/** The sitemap also lists every page in the 13 translated languages (each /en/... page as /<lang>/...) */
function withMoreLangs(xml: string): string {
  const more = SITE_LANGS.filter((l) => !OWN_LANGS.includes(l));
  if (!more.length) return xml;
  const extra: string[] = [];
  const out = xml.replace(/<url>[\s\S]*?<\/url>/g, (u) => {
    const loc = (u.match(/<loc>([^<]*)<\/loc>/) || [])[1] || '';
    // addresses with or without /en/ (the English pages live at the root)
    const m = loc.match(/^(https?:\/\/[^/]+)(?:\/en)?(\/.*)?$/);
    if (!m || /^\/(?:[a-z]{2})(?:\/|$)/.test(m[2] || '') && !/^\/en(\/|$)/.test(m[2] || '')) return u;
    const path = m[2] || '/';
    const links = ['<xhtml:link rel="alternate" hreflang="x-default" href="' + m[1] + path + '" />', '<xhtml:link rel="alternate" hreflang="en" href="' + m[1] + path + '" />']
      .concat(more.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${m[1]}/${l}${path}" />`)).join('\n');
    const nu = u.replace('</url>', links + '\n</url>');
    for (const l of more) extra.push(nu.replace(/<loc>[^<]*<\/loc>/, `<loc>${m[1]}/${l}${path}</loc>`));
    return nu;
  });
  return out.replace('</urlset>', extra.join('\n') + '\n</urlset>');
}

// version of /bl-site.css and /bl-site.js (raise it when they change, so browsers load the new files)
// raise on every change of public/bl-site.js or bl-site.css: browsers keep each version for a year
const BL_ASSETS = 57;

// The header's "Contact Us" button (phone icon) is "Apply now" and opens the online application
const APPLY_NOW: Record<string, string> = { en: 'Apply now', ar: 'قدّم الآن', ru: 'Подать заявку', de: 'Jetzt beantragen', es: 'Solicitar ahora', fr: 'Faire une demande', tr: 'Hemen başvur', zh: '立即申请' };
function withApplyButton(html: string, lang: string) {
  // every red "Contact Us" button with the phone icon (desktop header and phone menu) becomes two:
  // a round phone button (calls the office) and an "Apply now" button (online application)
  return html.replace(/<a ([^>]*bg-primary[^>]*)href="\/[a-z]{2}\/contact(?:s|-us)(?:#order)?"([^>]*)>([\s\S]*?)<\/a>/g, (m, a1, a2, inner) => {
    if (!inner.includes('M1.885.511')) return m;
    const label = APPLY_NOW[lang] || APPLY_NOW.en;
    const svg = (inner.match(/<svg[\s\S]*?<\/svg>/) || [''])[0].replace(/ class="[^"]*"/, '');
    const noIcon = inner.replace(/<svg[\s\S]*?<\/svg>/, '');
    const nin = /<span class="relative">[^<]*<\/span>$/.test(noIcon) ? noIcon.replace(/<span class="relative">[^<]*<\/span>$/, '<span class="relative">' + label + '</span>') : noIcon.replace(/[^<>]*$/, label);
    const ic = 'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-white text-primary transition-colors hover:bg-primary hover:text-white';
    const phone = `<a href="tel:+${WHATSAPP_NUMBER}" aria-label="Call us" title="Call us" class="bl-ic bl-ic-phone ${ic}">${svg}</a>`;
    // the client account (sign in / dashboard)
    const user = `<a href="/portal" aria-label="My account" title="My account" class="bl-ic bl-ic-user ${ic}"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"></path></svg></a>`;
    void phone; // no phone button (removed on request): account icon + Apply now
    return '<span class="bl-cta inline-flex items-center gap-2">' + user + '<a ' + a1.replace('class="', 'class="bl-apply ') + 'href="/portal/apply"' + a2 + '>' + nin + '</a></span>';
  });
}

/** Resolves a request path exactly like the old server.js (language prefix, .html → clean URL, <path>.html / <path>/index.html, branded 404) */
/** The page with the texts changed for its scripts (public/vs-txt.js replaces them in the browser) */
export function withScriptTexts(page: string, map: Record<string, string>) {
  const tag = `<script>window.__vsTx=${JSON.stringify(map).replace(/</g, '\\u003c')}</script><script src="/vs-txt.js?v=1"></script>`;
  const i = page.lastIndexOf('</body>');
  return i < 0 ? page + tag : page.slice(0, i) + tag + page.slice(i);
}

export async function renderPage(pathname: string, search: string, src: RenderSources): Promise<PageResult> {
  let p = pathname;
  let reqLang: string | null = null;
  const lm = p.match(LANG_RE);
  if (lm) {
    reqLang = lm[1];
    p = '/' + (lm[3] || '');
    // English has no prefix (the addresses of the WordPress site): /en/x/ -> /x/
    if (reqLang === DEFAULT_LANG) return { kind: 'redirect', status: 301, location: (p === '/' ? '/' : p) + (search || '') };
  } else if (p !== '/sitemap.xml') {
    // a file of the website (/blc/…, /wp-content/…) or an English page (no language prefix)
    const file = path.extname(p) ? findFile(SITE_ROOT, p) : null;
    if (file) return { kind: 'file', status: 200, path: file, mime: MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', cache: 'public, max-age=86400' };
    if (path.extname(p)) return notFound(null);
    reqLang = DEFAULT_LANG;
  }
  // pages are looked up without the closing slash (/about-us/ -> /about-us)
  if (p.length > 1) p = p.replace(/\/+$/, '');
  // English is the website's own language: inside, it is handled as "no language" (its texts are the originals)
  if (reqLang === DEFAULT_LANG) reqLang = null;
  // added languages have no files of their own: their page is the English page, translated
  const ownFiles = !reqLang || OWN_LANGS.includes(reqLang);
  // clean addresses like the old server: /index.html -> /, /ar/index.html -> /ar/, /blog/x.html -> /blog/x
  if (p.endsWith('.html')) {
    let clean = p.slice(0, -5);
    if (clean === '/index') clean = '';
    else if (clean.endsWith('/index')) clean = clean.slice(0, -6);
    return { kind: 'redirect', status: 301, location: '/' + (reqLang || DEFAULT_LANG) + clean + (search || '') };
  }
  const ex: SiteExtra = src.extra ? await src.extra() : { pages: [], posts: [], meta: {}, html: {} };
  const changed = !emptyExtra(ex);
  // /blog/<post>: older links (admin buttons, chat answers, auto posts) — a post made in the admin lives under the posts address,
  // a guide of the website at its own address
  const bm = /^\/blog\/([a-z0-9-]+)$/.exec(p);
  if (bm) {
    const lp = reqLang ? '/' + reqLang : '';
    if (ex.posts.some((x) => x.slug === bm[1] && x.published)) return { kind: 'redirect', status: 301, location: lp + POSTS_BASE + '/' + bm[1] + '/' + (search || '') };
    if (fs.existsSync(path.join(EN_ROOT, bm[1], 'index.html'))) return { kind: 'redirect', status: 301, location: lp + '/' + bm[1] + '/' + (search || '') };
  }
  if (changed && ex.meta[p]?.hidden) return notFound(reqLang);
  const govs = await src.guides();
  if (p === '/sitemap.xml') {
    let xml = fs.readFileSync(path.join(SITE_ROOT, 'sitemap.xml'), 'utf8');
    if (changed || Object.values(govs).some((g) => g.published === false)) xml = sitemapXml(xml, ex, Object.keys(govs).filter((k) => govs[k].published === false));
    return { kind: 'html', status: 200, body: withMoreLangs(xml), mime: 'application/xml' };
  }
  // a page or post made in the admin
  let html: string | null = null;
  let own = false; // texts already in the visitor's language
  if (changed) {
    const cp = ex.pages.find((x) => '/' + x.slug === p && (x.published || src.drafts));
    const gm = p.match(POST_RE);
    const post = gm ? ex.posts.find((x) => x.slug === gm[1] && (x.published || src.drafts)) : undefined;
    if (cp) {
      html = cp.mode === 'html' ? buildHtmlPage(cp) : buildSimplePage(cp, reqLang);
      own = cp.mode !== 'html';
    } else if (post) {
      html = buildPost(post, reqLang);
      // the post text is already in the visitor's language; the header, menu, footer and the page's language and
      // direction (right-to-left for Arabic, Urdu, Persian) still come from the language's texts
      own = !reqLang;
    } else if (ex.html[p] && (!reqLang || !ownFiles)) html = ex.html[p]; // the English page's own HTML (each own language keeps its own file)
  }
  if (html === null) {
    // the page file: <path>/index.html in the language's folder (English for the added languages)
    const base = reqLang && ownFiles ? path.join(SITE_ROOT, reqLang) : EN_ROOT;
    const found = findFile(base, p);
    if (!found) {
      // old addresses of the WordPress site → their page now
      const to = siteRedirects()[p.replace(/\/$/, '')];
      if (to) return { kind: 'redirect', status: 301, location: (reqLang ? '/' + reqLang : '') + to + (search || '') };
      return notFound(reqLang);
    }
    if (!found.endsWith('.html')) {
      return { kind: 'file', status: 200, path: found, mime: MIME[path.extname(found).toLowerCase()] || 'application/octet-stream', cache: 'public, max-age=86400' };
    }
    html = fs.readFileSync(found, 'utf8');
    if (reqLang && ownFiles) own = true; // the language's own finished file
  }
  const styling = await src.styling();
  // the newest version of the site's own script and styles (browsers keep older ones otherwise)
  let page: string = withApplyButton(html as string, reqLang && ownFiles ? reqLang : 'en').replace(/\/bl-site\.(css|js)\?v=\d+"/g, (m, ext) => '/bl-site.' + ext + '?v=' + BL_ASSETS + '"');
  // the visa calculator page: its choices are worked out in the browser (as on brightlinkconsulting.ae)
  if (/^\/visaCalculator\/?$/i.test(p)) page = page.replace('</body>', '<script src="/bl-calc.js?v=' + BL_ASSETS + '" defer></script></body>');
  // header with the menu and footer changed in Admin → Header, menu & footer (every page)
  const chromeLang = reqLang && ownFiles ? reqLang : 'en';
  if (changed && ex.chrome) {
    page = applyChrome(page, ex.chrome, chromeLang);
    // drop-down menus and the phone menu edited in the admin
    if (p === '/_bl-ui') page = applyMenus(page, ex.chrome.menus?.[chromeLang]);
  }
  if (Object.keys(govs).length) {
    const gs = postSlugOf(p);
    if (gs && govs[gs] && (!own || reqLang)) {
      if (govs[gs].published === false || govs[gs].deleted) return notFound(reqLang);
      page = applyGuideOverride(page, guideIn(govs[gs], reqLang));
    } else if (p === POSTS_BASE) {
      const tr: Record<string, GuideOverride> = {};
      for (const k of Object.keys(govs)) tr[k] = guideIn(govs[k], reqLang);
      page = applyIndexOverrides(page, tr);
    }
  }
  if (changed) {
    if (p === POSTS_BASE) page = injectPostCards(page, ex.posts.filter((x) => x.published), reqLang);
    const m = ex.meta[p];
    if (m && (m.title || m.description)) page = setHead(page, { title: m.title || undefined, description: m.description || undefined });
  }
  // texts changed in the admin: in English on the English page, in each language on its own page
  if (reqLang) page = own ? applyEditsEn(page, await src.edits(reqLang)) : translateHtml(page, reqLang, p, await src.edits(reqLang));
  else page = applyEditsEn(page, await src.edits('en'));
  page = applyStyling(page, p, styling);
  if (changed && ex.chrome?.rules?.length) page = applyRules(page, ex.chrome.rules);
  let visualEdited = false;
  if (src.visual) {
    const v = (await src.visual())[p];
    if (v) {
      page = applyVisual(page, v, reqLang || 'en');
      visualEdited = true;
    }
  }
  if (src.scripttext) {
    const st = await src.scripttext();
    const L = reqLang || 'en';
    const map: Record<string, string> = { ...(st['*']?.[L + ':auto'] || {}), ...(st[p]?.[L + ':auto'] || {}), ...(st['*']?.[L] || {}), ...(st[p]?.[L] || {}) };
    if (Object.keys(map).length) page = withScriptTexts(page, map);
  }
  // a main page edited in the admin (sections or visual editor): show it as saved — the page engine would
  // otherwise redraw it from its built-in design and the changes would not appear
  if ((visualEdited || (changed && ex.html[p])) && page.includes('/blc/dc-runtime.js')) {
    page = page
      .replace(/<template id="dc-template">[\s\S]*?<\/template>/, '<template id="dc-template"></template>')
      .replace(/<script src="\/blc\/dc-runtime\.js[^"]*"><\/script>/, '<script src="/blc/dc-static.js?v=1" defer></script>');
  }
  // the footer saved in Admin → Footer
  try {
    const foot = await footCached();
    if (foot) page = applyFooter(page, foot);
  } catch {
    /* the built footer stays */
  }
  // the drop-down menu saved in Admin → Menu
  try {
    const mega = await megaCached();
    if (mega) page = applyMega(page, mega);
  } catch {
    /* the built menu stays */
  }
  // the header menu saved in Admin → Menu (menu words, groups, links and the phone menu)
  try {
    const nav = await navCached();
    const map = reqLang ? loadLangMap(reqLang) || {} : null;
    const tr = map ? (s: string) => map[s] || s : undefined;
    if (nav?.custom && nav.menus?.length) page = applyNavMenus(page, nav, tr);
    // the phone menu saved in Admin → Menu → Phone menu
    if (nav?.phone?.custom) page = applyPhoneMenu(page, nav, tr);
  } catch {
    /* the built menu stays */
  }
  // header and footer colours and blocks (Admin → Header & footer style)
  try {
    const cs = await chromeCached();
    if (cs) page = withChromeStyle(page, cs);
  } catch {
    /* the website's own look */
  }
  // labels like "New" or "Popular" on menu links (Admin → Menu tags)
  try {
    const tags = await tagsCached();
    if (tags?.items?.length) page = applyMenuTags(page, tags);
  } catch {
    /* no labels */
  }
  // the featured tiles of the drop-down menus changed in Admin → Menu tiles (pictures and links everywhere, names in English)
  try {
    const tiles = await tilesCached();
    if (tiles && Object.keys(tiles.tiles || {}).length) page = applyMenuTiles(page, tiles, !reqLang);
  } catch {
    /* the built tiles stay */
  }
  // the offer cards of the drop-down menus changed in Admin → Menu cards (English pages)
  if (!reqLang) {
    try {
      const cards = await cardsCached();
      if (cards && Object.keys(cards.cards || {}).length) page = applyMenuCards(page, cards);
      if (cards) page = withGroupCards(page, cards);
    } catch {
      /* the built cards stay */
    }
  }
  page = withAlternates(page, p === '/' ? '' : p);
  // the contact email is info@ everywhere, also in pages stored before the change
  page = page.split('visa@brightlinkconsulting.ae').join('info@brightlinkconsulting.ae');
  page = withSpeed(page);
  return { kind: 'html', status: 200, body: page };
}

/* Pages that feel instant, with nothing appearing and disappearing (the look stays exactly the same):
   - sections show at once instead of fading in only when scrolled to (a fast scroll showed empty space);
   - on computers the side buttons (right) and the "On this page" list (left) stay in place once shown,
     instead of hiding over the top picture and coming back while scrolling;
   - Chrome and Edge get the next page ready while the pointer rests on its link, so the click opens it at once. */
const SPEED_HEAD =
  '<style id="bl-steady">' +
  // phones: the hero buttons keep their own size (no late stretch to full width), and the bookshelf section is left out
  'html body #home .bl-pf-row>.bl-pf-pill:not(#_):not(#__):not(#___):not(#____){flex:0 0 auto!important;width:auto!important;padding:6px 6px 6px 24px!important;justify-content:flex-start!important;border-radius:999px!important;white-space:nowrap!important}' +
  '@media (max-width:900px){#library-home{display:none!important}}' +
  // phones: the language button is a round icon button; the language code no longer spills out of it onto "Apply now"
  '@media (max-width:1024px){header #x3d-lang-hdr .lg-btn{justify-content:center!important;gap:0!important}header #x3d-lang-hdr .lg-btn>:not(svg:first-child){display:none!important}}' +
  '.m3:not(.m3-in){opacity:1!important;transform:none!important}' +
  '.blc-anim{opacity:1!important;transform:none!important;clip-path:none!important}' +
  '.wr,.mw-h .mw{opacity:1!important;transform:none!important;filter:none!important}' +
  '.blc-chap.ch-off{opacity:1!important}' +
  // the team section (founder card and team grid) uses the full width like the other sections, with its
  // heading and text on top, instead of starting 220px in from the left
  '.pv-11 .blc-sec:not(.blc-ctasec)>.blc-wrap:has(>.blc-team,>.tm-founder){padding-left:0!important}' +
  '.pv-11 .blc-sec:not(.blc-ctasec)>.blc-wrap:has(>.blc-team,>.tm-founder)>:is(h2,p,.tm-founder,.blc-team){margin-left:0!important;width:auto!important}' +
  '@media (min-width:901px){' +
  'html .blc-dock:not(#_):not(#__){opacity:1!important;transform:translateY(-50%)!important;pointer-events:auto!important}' +
  'html aside.hp-tree.bl-toc:not(#_):not(#__){opacity:1!important;visibility:visible!important;transform:translate(0,-50%)!important;pointer-events:auto!important}' +
  // the list stays clear of the header: centred in the space below it, never taller than that space
  'html aside.hp-tree.bl-toc:not(#_):not(#__):not(#___){top:calc(50% + 50px)!important;max-height:calc(100vh - 260px)!important}' +
  '}' +
  '</style>' +
  '<script type="speculationrules">' +
  JSON.stringify({
    prerender: [{
      where: { and: [
        { href_matches: '/*' },
        { not: { href_matches: ['/portal*', '/admin*', '/api/*', '/pay/*', '/*/pay/*', '/logout*', '/login*', '/*\\?*', '/*.pdf'] } },
        { not: { selector_matches: '[target=_blank],[download],[rel~=nofollow]' } },
      ] },
      eagerness: 'moderate',
    }],
  }) +
  '</script>';
function withSpeed(html: string) {
  if (html.includes('id="bl-steady"')) return html;
  // the small shelf loader replaced the 1.2 MB one: a new address, so browsers and Cloudflare stop using the old copy
  html = html.replace(/\/blc\/w-library\.mjs\?v=\d+/g, '/blc/w-library.mjs?v=lazy4');
  const i = html.indexOf('</head>');
  return i < 0 ? html : html.slice(0, i) + SPEED_HEAD + html.slice(i);
}

let FOOT_AT = 0;
let FOOT_V: any = null;
async function footCached() {
  if (Date.now() - FOOT_AT > 15000) {
    FOOT_AT = Date.now();
    try {
      FOOT_V = await (await import('../settings')).getSetting('sitefooter');
    } catch {
      FOOT_V = null;
    }
  }
  return FOOT_V && FOOT_V.custom ? FOOT_V : null;
}

let MEGA_AT = 0;
let MEGA_V: any = null;
let CHROME_AT = 0;
let CHROME_V: ChromeStyle | null = null;
async function chromeCached() {
  if (Date.now() - CHROME_AT > 15000) {
    CHROME_AT = Date.now();
    try {
      CHROME_V = await (await import('../settings')).getSetting('chromestyle');
    } catch {
      CHROME_V = null;
    }
  }
  return CHROME_V;
}

let NAV_AT = 0;
let NAV_V: NavMenus | null = null;
async function navCached() {
  if (Date.now() - NAV_AT > 15000) {
    NAV_AT = Date.now();
    try {
      NAV_V = await (await import('../settings')).getSetting('navmenu');
    } catch {
      NAV_V = null;
    }
  }
  return NAV_V;
}

let TILES_AT = 0;
let TILES_V: MenuTiles | null = null;
async function tilesCached() {
  if (Date.now() - TILES_AT > 15000) {
    TILES_AT = Date.now();
    try {
      TILES_V = await (await import('../settings')).getSetting('menutiles');
    } catch {
      TILES_V = null;
    }
  }
  return TILES_V;
}

let CARDS_AT = 0;
let CARDS_V: MenuCards | null = null;
async function cardsCached() {
  if (Date.now() - CARDS_AT > 15000) {
    CARDS_AT = Date.now();
    try {
      CARDS_V = await (await import('../settings')).getSetting('menucards');
    } catch {
      CARDS_V = null;
    }
  }
  return CARDS_V;
}

let TAGS_AT = 0;
let TAGS_V: MenuTags | null = null;
async function tagsCached() {
  if (Date.now() - TAGS_AT > 15000) {
    TAGS_AT = Date.now();
    try {
      TAGS_V = await (await import('../settings')).getSetting('menutags');
    } catch {
      TAGS_V = null;
    }
  }
  return TAGS_V;
}

async function megaCached() {
  if (Date.now() - MEGA_AT > 15000) {
    MEGA_AT = Date.now();
    try {
      MEGA_V = await (await import('../settings')).getSetting('megamenu');
    } catch {
      MEGA_V = null;
    }
  }
  return MEGA_V && MEGA_V.custom ? MEGA_V : null;
}

const POST_RE = new RegExp('^' + POSTS_BASE.replace(/\//g, '\\/') + '\\/([a-z0-9-]+)$');

/** <path> as a file, <path>.html, or <path>/index.html under base (never outside it) */
export function findFile(base: string, p: string): string | null {
  let rel: string;
  try {
    rel = decodeURIComponent(p);
  } catch {
    return null;
  }
  const tries = rel === '/' || rel === '' ? ['/index.html'] : path.extname(rel) ? [rel] : [rel + '.html', rel.replace(/\/$/, '') + '/index.html'];
  for (const t of tries) {
    const fp = path.join(base, t);
    if (!fp.startsWith(SITE_ROOT + path.sep)) continue;
    try {
      if (fs.statSync(fp).isFile()) return fp;
    } catch {
      /* next */
    }
  }
  return null;
}
