// Pages and posts added or changed in the admin, built from the website's own page designs:
// a new post looks exactly like a built-in guide; a new page uses the same frame with its own bands (sections).
// Nothing here runs for the website's own pages until the admin changes something.
import { SITE_URL, SITE_NAME, POSTS_BASE, POSTS_DIR } from './site';
import fs from 'fs';
import path from 'path';
import { SITE_ROOT, LANG_LIST } from './render';
import { decEnt, escAttr, escText } from './esc';
import { richHeadings, richToHtml, richToSections, readingMinutes } from './rich';
import type { VsPage, VsPageMeta, VsPost, VsTr } from './store';
import type { Chrome } from './builder';

export const SITE_BASE = SITE_URL;
const BRAND_TAIL = ' | ' + SITE_NAME;

/** What the admin added or changed (all optional) */
export type SiteExtra = { pages: VsPage[]; posts: VsPost[]; meta: Record<string, VsPageMeta>; html: Record<string, string>; chrome?: Chrome };
export const emptyExtra = (x: Partial<SiteExtra>) => !(x.pages?.length || x.posts?.length || Object.keys(x.meta || {}).length || Object.keys(x.html || {}).length || x.chrome?.header || x.chrome?.footer || Object.keys(x.chrome?.byLang || {}).length || Object.keys(x.chrome?.menus || {}).length || x.chrome?.rules?.some((r) => r.on));

const tplCache: Record<string, { mtime: number; html: string }> = {};
function template(rel: string) {
  const fp = path.join(SITE_ROOT, rel);
  const st = fs.statSync(fp);
  const c = tplCache[rel];
  if (c && c.mtime === st.mtimeMs) return c.html;
  const html = fs.readFileSync(fp, 'utf8');
  tplCache[rel] = { mtime: st.mtimeMs, html };
  return html;
}
/** a built-in guide used as the design of new posts */
function guideTemplate() {
  const dir = path.join(SITE_ROOT, POSTS_DIR);
  const f = fs.readdirSync(dir).flatMap((x) => (x.endsWith('.html') && x !== 'index.html' ? [x] : fs.existsSync(path.join(dir, x, 'index.html')) ? [x + '/index.html'] : [])).sort()[0];
  return template(POSTS_DIR + '/' + f);
}

/** the frame of new posts and pages: a guide of the website as it is built now (menu, hero, article with its side box, reviews, footer) */
let ART_REL = '';
function articleTemplate() {
  if (ART_REL && fs.existsSync(path.join(SITE_ROOT, ART_REL))) return template(ART_REL);
  ART_REL = '';
  try {
    const list = JSON.parse(fs.readFileSync(path.join(SITE_ROOT, 'posts.json'), 'utf8'));
    for (const p of Array.isArray(list) ? list : []) {
      const rel = 'en' + String(p.path || '').replace(/\/?$/, '/') + 'index.html';
      if (!fs.existsSync(path.join(SITE_ROOT, rel))) continue;
      const h = template(rel);
      if (h.includes('<section class="hx blc-hero') && h.includes('<article class="blc-article">') && h.includes('<aside class="blc-side">')) {
        ART_REL = rel;
        return h;
      }
    }
  } catch {
    /* no list of guides */
  }
  return '';
}
/** where an element that starts at "start" ends (nested elements of the same name are counted) */
function elEnd(html: string, start: number, tag: string) {
  const re = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'gi');
  re.lastIndex = start;
  let depth = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    if (m[1]) {
      depth--;
      if (depth === 0) return m.index + m[0].length;
    } else depth++;
  }
  return -1;
}
/** the hero of the frame with this title, breadcrumb, line under the title and picture */
function setHero(html: string, o: { crumbs: [string, string][]; title: string; lead: string; image?: string }) {
  const a = html.indexOf('<section class="hx blc-hero');
  const b = a < 0 ? -1 : elEnd(html, a, 'section');
  if (a < 0 || b < 0) return html;
  let hero = html.slice(a, b);
  const crumbs = o.crumbs.map(([t, h]) => (h ? '<a href="' + escAttr(h) + '" class="bl-flink">' + escText(t) + '</a>' : '<span style="color: #ff6b76">' + escText(t) + '</span>')).join('<span>/</span>');
  hero = hero.replace(/(<div class="blc-crumbs"[^>]*>)[\s\S]*?(<\/div>)/, (m, x, y) => x + crumbs + y);
  hero = hero.replace(/(<h1 class="blc-h1"[^>]*>)[\s\S]*?(<\/h1>)/, (m, x, y) => x + escText(o.title) + y);
  hero = hero.replace(/(<div class="blc-hero-lead">)[\s\S]*?(<\/div><\/div><\/section>)$/, (m, x, y) => x + o.lead + y);
  if (o.image) hero = hero.replace(/(<div class="hx-img[^"]*"[^>]*><img src=")[^"]*(")/, (m, x, y) => x + escAttr(rootImg(o.image!)) + y);
  else hero = hero.replace(/<div class="hx-img[^"]*"[^>]*>[\s\S]*?<\/div>/, '');
  return html.slice(0, a) + hero + html.slice(b);
}
/** remove one element (by its opening text) */
function dropEl(html: string, open: string, tag: string) {
  const a = html.indexOf(open);
  const b = a < 0 ? -1 : elEnd(html, a, tag);
  return a < 0 || b < 0 ? html : html.slice(0, a) + html.slice(b);
}
const noLd = (html: string) => html.replace(/<head>([\s\S]*?)<\/head>/, (m, h) => '<head>' + h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '') + '</head>');

const absImg = (src: string) => (!src ? '' : /^https?:\/\//.test(src) ? src : SITE_BASE + (src.startsWith('/') ? src : '/' + src));
const rootImg = (src: string) => (!src || /^(https?:)?\/\//.test(src) || src.startsWith('/') ? src : '/' + src);

/** New browser title / description / share texts / address of a page */
export function setHead(html: string, o: { title?: string; description?: string; url?: string; image?: string }) {
  if (o.title !== undefined) {
    const t = escText(o.title);
    html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>' + t + '</title>');
    html = html.replace(/(<meta property="og:title" content=")[^"]*(")/, (m, a, b) => a + escAttr(o.title!) + b);
    html = html.replace(/(<meta name="twitter:title" content=")[^"]*(")/, (m, a, b) => a + escAttr(o.title!) + b);
  }
  if (o.description !== undefined) {
    for (const re of [/(<meta name="description" content=")[^"]*(")/, /(<meta property="og:description" content=")[^"]*(")/, /(<meta name="twitter:description" content=")[^"]*(")/])
      html = html.replace(re, (m, a, b) => a + escAttr(o.description!) + b);
  }
  if (o.url) {
    html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, (m, a, b) => a + escAttr(o.url!) + b);
    html = html.replace(/(<meta property="og:url" content=")[^"]*(")/, (m, a, b) => a + escAttr(o.url!) + b);
  }
  if (o.image) {
    html = html.replace(/(<meta property="og:image" content=")[^"]*(")/, (m, a, b) => a + escAttr(absImg(o.image!)) + b);
    html = html.replace(/(<meta name="twitter:image" content=")[^"]*(")/, (m, a, b) => a + escAttr(absImg(o.image!)) + b);
  }
  // structured data of the page it was copied from does not belong to the new one
  return html;
}

/** The fields of a post or page in one language (English when no translation exists) */
export function fieldsIn<T extends { tr?: Record<string, VsTr> }>(x: T, lang: string | null): T {
  const t = lang ? x.tr?.[lang] : undefined;
  if (!t) return x;
  const out: any = { ...x };
  for (const k of ['title', 'subtitle', 'crumb', 'cat', 'excerpt', 'description', 'body', 'html'] as const) if (t[k]) out[k] = t[k];
  return out;
}

const plainText = (h: string) => decEnt(String(h || '').replace(/<[^>]+>/g, ' '));
/** A finished HTML article: its sections get the guide's "sec-N" anchors for the "In this guide" box */
export function htmlArticle(html: string) {
  const headings: string[] = [];
  let n = 0;
  const out = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>(\s*<details)?/g, (m, attrs: string | undefined, inner: string, faq: string | undefined) => {
    if (faq || /id="/.test(attrs || '')) return m;
    headings.push(plainText(inner).trim());
    return '<h2 id="sec-' + n++ + '"' + (attrs || '') + '>' + inner + '</h2>';
  });
  return { html: out, headings };
}

/* ---------------------------------------------------------------- posts */
export function buildPost(post0: VsPost, lang: string | null) {
  const post = fieldsIn(post0, lang);
  let html = articleTemplate();
  if (!html) return '';
  html = noLd(setHead(html, { title: post.title + BRAND_TAIL, description: post.excerpt || post.title, url: SITE_BASE + POSTS_BASE + '/' + post0.slug, image: post0.image || undefined }));
  const words = post.html ? plainText(post.html) : post.body;
  let when = '';
  try {
    if (post0.date) when = new Date(post0.date + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    /* no date */
  }
  const meta = '<div class="blc-post-meta pm-icons">' + (when ? '<span>' + IC_CAL + escText(when) + '</span>' : '') + '<span>' + IC_CLOCK + readingMinutes(words) + ' min read</span><span>' + IC_LOGO + 'Brightlink team</span></div>';
  html = setHero(html, { crumbs: [['Home', '/'], ['Insights', POSTS_BASE + '/'], ...(post.cat ? [[post.cat, ''] as [string, string]] : []), [post.title, '']], title: post.title, lead: meta, image: post0.image || '' });
  // the article: the text before the first section heading, then one chapter per section heading
  const body = post.html ? htmlArticle(post.html).html : richToHtml(post.body);
  const cut = body.split(/(?=<h2[\s>])/);
  const intro = /^<h2[\s>]/.test(cut[0]) ? '' : cut.shift() || '';
  const art = (intro.trim() ? '<div class="blc-chap blc-chap-0">' + intro + '</div>' : '') + cut.map((c, k) => '<section class="blc-chap" data-c="' + String(k + 1).padStart(2, '0') + '">' + c + '</section>').join('');
  const a = html.indexOf('<article class="blc-article">');
  const b = a < 0 ? -1 : elEnd(html, a, 'article');
  if (a >= 0 && b > a) html = html.slice(0, a) + '<article class="blc-article">' + art + '</article>' + html.slice(b);
  // "On this page": the headings of this post
  const hs = Array.from(body.matchAll(/<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)).map((m) => [m[1], m[2].replace(/<[^>]+>/g, '')]);
  html = html.replace(/<nav class="blc-toc"[^>]*>[\s\S]*?<\/nav>/, hs.length > 1 ? '<nav class="blc-toc" aria-label="On this page"><b>On this page</b><ol>' + hs.map(([id, t]) => '<li><a href="#' + escAttr(id) + '">' + t + '</a></li>').join('') + '</ol></nav>' : '');
  // the side box applies for this post; the template guide's previous / next box is not shown
  html = html.replace(/(\/portal\/apply\?service=)[^"&]*/g, (m, x) => x + encodeURIComponent(post0.slug));
  html = dropEl(html, '<section class="blc-sec blc-pn"', 'section');
  return html;
}


/* icons of the guide cards (calendar, clock, Brightlink logo, arrow), so added posts look the same */
const IC_CAL = '<svg class=\"blc-ic\" viewBox=\"0 0 24 24\" width=\"15\" height=\"15\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4.5\" width=\"18\" height=\"16.5\" rx=\"2\"/><path d=\"M3 9.5h18M8 2.5v4M16 2.5v4M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01\"/></svg>';
const IC_CLOCK = '<svg class=\"blc-ic\" viewBox=\"0 0 24 24\" width=\"15\" height=\"15\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/></svg>';
const IC_ARROW = '<svg class=\"blc-ic\" viewBox=\"0 0 24 24\" width=\"15\" height=\"15\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12h14M13 6l6 6-6 6\"/></svg>';
const IC_LOGO = '<img class=\"bl-av\" src=\"/wp-content/uploads/2026/09/cropped-brightlink-consulting-web-icon-192x192.png\" alt=\"\" width=\"18\" height=\"18\" loading=\"lazy\" style=\"width:18px!important;height:18px!important;max-width:18px!important;border-radius:5px;flex:none\">';
/** Cards of the added posts on /blog (newest first), in the same design as the guide cards */
export function postCards(posts: VsPost[], lang: string | null) {
  return posts
    .map((p0) => {
      const p = fieldsIn(p0, lang);
      const href = POSTS_BASE + '/' + escAttr(p0.slug);
      const cat = (p.cat || 'News').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      let when = '';
      try {
        if (p0.date) when = new Date(p0.date + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      } catch {
        /* no date */
      }
      return (
        '<article class="bl-rv blc-post-card blc-post-tile" data-cats="' + escAttr(cat) + '">' +
        '<a href="' + href + '" class="pt-img" tabindex="-1" aria-hidden="true"><img src="' + escAttr(p0.image ? rootImg(p0.image) : '/blc/img/tiles/office.webp') + '" alt="" loading="lazy" class="pt-main"></a>' +
        '<div class="pt-txt"><div class="pt-meta"><span class="pt-cat">' + escText(p.cat || 'News') + '</span>' + (when ? '<span>' + IC_CAL + escText(when) + '</span>' : '') +
        '<span>' + IC_CLOCK + readingMinutes(p0.html ? plainText(p0.html) : p0.body) + ' min read</span></div>' +
        '<h3 class="pt-t"><a href="' + href + '">' + escText(p.title) + '</a></h3>' + (p.excerpt ? '<p class="pt-ex">' + escText(p.excerpt) + '</p>' : '') +
        '<div class="pt-foot"><span>' + IC_LOGO + 'Brightlink team</span><a class="pt-go" href="' + href + '">Read article <i>' + IC_ARROW + '</i></a></div></div></article>'
      );
    })
    .join('');
}
/** the added posts first in the grid of the Insights page, in the same card design */
export function injectPostCards(html: string, posts: VsPost[], lang: string | null) {
  if (!posts.length) return html;
  const sorted = posts.slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const cards = postCards(sorted, lang);
  // every copy of the grid (the page carries more than one view of the list)
  return html.replace(/(<div class="blc-post-grid[^"]*"[^>]*>)/g, (m) => m + cards);
}

/* ---------------------------------------------------------------- simple pages */
export function buildSimplePage(page0: VsPage, lang: string | null) {
  const pg = fieldsIn(page0, lang);
  let html = articleTemplate();
  if (!html) return '';
  html = noLd(setHead(html, { title: pg.title + BRAND_TAIL, description: pg.description || pg.subtitle || pg.title, url: SITE_BASE + '/' + page0.slug, image: page0.image || undefined }));
  const lead = pg.subtitle ? '<p class="bl-ps-lead">' + escText(pg.subtitle) + '</p>' : '';
  html = setHero(html, { crumbs: [['Home', '/'], ...(pg.crumb ? [[pg.crumb, ''] as [string, string]] : []), [pg.title, '']], title: pg.title, lead, image: page0.image || '' });
  // everything between the hero and the reviews is this page's own bands
  const a = html.indexOf('<section class="blc-sec blc-post-s"');
  let b = html.indexOf('<section class="rv-sec');
  if (b < 0) b = html.indexOf('<section class="blc-cta-s"');
  if (b < 0) b = html.indexOf('<footer');
  if (a >= 0 && b > a) html = html.slice(0, a) + richToSections(pg.body) + '\n' + html.slice(b);
  // a page, not a guide: none of the guide's own page classes
  html = html.replace(/<body class="([^"]*)"/, (m, c) => '<body class="' + c.split(/\s+/).filter((x: string) => !/^(b-art|b-posts|pv|pv-\d+)$/.test(x)).concat('b-page', 'bl-admin-page').join(' ') + '"');
  return html;
}

/** A full-HTML page made in the admin: its own head; the address and the canonical link follow the new address */
/** A page made in the admin keeps its own sections; its header, phone menu, footer and the versions of the
 *  website's styles and scripts always come from the website as it is built now (so a later header or
 *  footer change shows on these pages too). */
function currentChrome(html: string) {
  const tpl = articleTemplate();
  if (!tpl || !html) return html;
  const swap = (h: string, open: string, tag: string) => {
    const a = h.indexOf(open);
    const ta = tpl.indexOf(open);
    if (a < 0 || ta < 0) return h;
    const b = elEnd(h, a, tag);
    const tb = elEnd(tpl, ta, tag);
    if (b <= a || tb <= ta) return h;
    return h.slice(0, a) + tpl.slice(ta, tb) + h.slice(b);
  };
  let out = swap(html, '<header', 'header');
  out = swap(out, '<div id="bl-mobmenu"', 'div');
  out = swap(out, '<footer', 'footer');
  const v = (/\/blc\/blc\.css\?v=([\w.-]+)/.exec(tpl) || [])[1];
  if (v) out = out.replace(/(\/blc\/[\w.-]+\.(?:css|js|mjs))\?v=[\w.-]+/g, `$1?v=${v}`);
  return out;
}

export function buildHtmlPage(page: VsPage) {
  let html = currentChrome(page.html || '');
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, (m, a, b) => a + SITE_BASE + '/' + page.slug + b);
  html = html.replace(/(<meta property="og:url" content=")[^"]*(")/, (m, a, b) => a + SITE_BASE + '/' + page.slug + b);
  return html;
}

/* ---------------------------------------------------------------- sitemap */
export function sitemapXml(xml: string, ex: SiteExtra, hiddenGuides: string[] = []) {
  const hidden = new Set(Object.entries(ex.meta).filter(([, v]) => v.hidden).map(([k]) => k));
  for (const g of hiddenGuides) hidden.add(POSTS_BASE + '/' + g);
  if (hidden.size) xml = xml.replace(/<url><loc>https?:\/\/[^/<]+([^<]*)<\/loc><\/url>\n?/g, (m, p) => (hidden.has(p || '/') ? '' : m));
  const add = [
    ...ex.pages.filter((p) => p.published).map((p) => '/' + p.slug),
    ...ex.posts.filter((p) => p.published).map((p) => POSTS_BASE + '/' + p.slug),
  ];
  if (add.length) xml = xml.replace('</urlset>', add.map((p) => '<url><loc>' + SITE_BASE + p + '</loc></url>').join('\n') + '\n</urlset>');
  return xml;
}

/* ---------------------------------------------------------------- texts of a page (for the translator) */
const TOKEN_RE = /(<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/g;
export function pageTexts(html: string) {
  const out = new Set<string>();
  for (const tok of html.split(TOKEN_RE)) {
    if (!tok) continue;
    if (tok[0] === '<') {
      if (/^<(script|style|!--)/i.test(tok)) continue;
      for (const m of tok.matchAll(/\b(alt|title|placeholder|content)="([^"]*)"/g)) {
        const v = m[2];
        if (/\p{L}/u.test(v) && !/^(https?:|\/|width=|#)/.test(v)) out.add(v);
      }
    } else {
      const c = tok.trim();
      if (c && /\p{L}/u.test(decEnt(c))) out.add(c);
    }
  }
  return Array.from(out);
}

export const ALL_LANGS = LANG_LIST;
