// Every website page and file of brightlinkconsulting.ae (all languages): served from site/public at the same addresses.
import fs from 'fs';
import path from 'path';
import { renderPage, NOT_FOUND_HTML, I18N_DIR, MIME, SITE_ROOT, LANG_LIST } from '@/lib/vs/render';
import { readStored } from '@/lib/upload';
import { editsFor, getVs, stylingCss, contentVersion } from '@/lib/vs/store';
import crypto from 'crypto';
import zlib from 'zlib';
import { logView } from '@/lib/vs/apps';
import { payReturn } from '@/lib/vs/pay';
import { siteSources } from '@/lib/vs/sources';
import { markPlaces } from '@/lib/vs/visual-core';
import { markSections, onlySection } from '@/lib/vs/builder';
import { siteSitemap, menuScripts, cutPanel } from '@/lib/vs/header-core';
import { cookies } from 'next/headers';
import { SESSION_COOKIE, verifySession } from '@/lib/jwt';
import { getChatConfig, widgetConfig } from '@/lib/chatbot/config';

// the phone menu panel of a finished content page (the referral page), for pages saved without it (read once, then kept)
let PANEL: string | null = null;
function phonePanel(): string {
  if (PANEL === null) {
    try { PANEL = cutPanel(fs.readFileSync(path.join(process.cwd(), 'site', 'public', 'en', 'referral', 'index.html'), 'utf8')); } catch { PANEL = ''; }
  }
  return PANEL;
}

// Finished pages kept in memory, already compressed (brotli and gzip): a page is built once and then sent straight away.
// Any change saved in the admin builds it again at once. After PAGE_TTL a visitor still gets the kept page at once
// while a fresh copy is built in the background (translations added later show on the next visit).
const PAGE_TTL = 10 * 60_000;
const PAGE_MAX = 600;
type Kept = { at: number; ver: number; br: Buffer; gz: Buffer; etag: string; status: number; mime?: string };
const pages = new Map<string, Kept>();
const refreshing = new Set<string>();
function pack(v: { body: string; status: number; mime?: string }): Kept {
  const buf = Buffer.from(v.body);
  // "2-": a new tag, so browsers that kept the unreadable (compressed) copy of a page fetch it again
  const etag = 'W/"2-' + crypto.createHash('sha1').update(buf).digest('base64url').slice(0, 20) + '"';
  return {
    status: v.status,
    mime: v.mime,
    etag,
    at: Date.now(),
    ver: contentVersion(),
    br: Buffer.alloc(0),
    gz: zlib.gzipSync(buf, { level: 6 }),
  };
}
function remember(key: string, v: { body: string; status: number; mime?: string }) {
  const e = pack(v);
  if (pages.has(key)) pages.delete(key);
  else if (pages.size >= PAGE_MAX) pages.delete(pages.keys().next().value as string);
  pages.set(key, e); // newest last: the oldest pages leave first
  return e;
}
function sendPage(req: Request, e: Kept, etag = true) {
  const h: Record<string, string> = { 'Content-Type': e.mime || 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' };
  if (etag && e.etag) h.ETag = e.etag;
  if (etag && e.etag && e.status === 200 && req.headers.get('if-none-match') === e.etag) return new Response(null, { status: 304, headers: h });
  // the page is sent as it is: the server in front (LiteSpeed) and Next compress it on the way; a page sent
  // already compressed lost its "compressed" label on the way and showed as unreadable characters
  return new Response(new Uint8Array(zlib.gunzipSync(e.gz)), { status: e.status, headers: h });
}
/** a kept page that is older than PAGE_TTL is built again in the background */
async function refresh(key: string, pathname: string, search: string) {
  if (refreshing.has(key)) return;
  refreshing.add(key);
  try {
    const r = await renderPage(pathname, search, sources);
    if (r.kind !== 'html') return;
    let body = r.body;
    if (r.status === 200 && !r.mime) body = await withChat(body, pathname);
    remember(key, { body, status: r.status, mime: r.mime });
  } catch {
    /* the kept page stays */
  } finally {
    refreshing.delete(key);
  }
}
/** text files of the website (styles, scripts, data) kept compressed in memory by their change time */
const files = new Map<string, { mtime: number; e: Kept }>();
const TEXT_FILE = /\.(css|js|mjs|json|svg|xml|txt|map|webmanifest)$/i;
function sendFile(req: Request, file: string, mime: string, pathname: string) {
  const st = fs.statSync(file);
  if (TEXT_FILE.test(file) && st.size > 1024 && st.size < 8 * 1024 * 1024) {
    let f = files.get(file);
    if (!f || f.mtime !== st.mtimeMs) {
      f = { mtime: st.mtimeMs, e: pack({ body: fs.readFileSync(file, 'utf8'), status: 200, mime }) };
      if (files.size > 400) files.delete(files.keys().next().value as string);
      files.set(file, f);
    }
    const res = sendPage(req, f.e);
    res.headers.set('Cache-Control', fileCache(pathname));
    return res;
  }
  return new Response(new Uint8Array(fs.readFileSync(file)), { status: 200, headers: { 'Content-Type': mime, 'Cache-Control': fileCache(pathname) } });
}
/** how long browsers keep a website file: files whose name changes with every new version for a year, others a week */
function fileCache(p: string) {
  if (/^\/(bl\/_next\/static|_next\/static|fonts)\//.test(p)) return 'public, max-age=31536000, immutable';
  return 'public, max-age=604800, stale-while-revalidate=86400';
}

// the chat button and box in the visitor's language: [button, close, message, send]
const CHAT_LABELS: Record<string, [string, string, string, string]> = {
  en: ['Chat', 'Close chat', 'Type your message…', 'Send'],
  ar: ['دردشة', 'إغلاق الدردشة', 'اكتب رسالتك…', 'إرسال'],
  ru: ['Чат', 'Закрыть чат', 'Введите сообщение…', 'Отправить'],
  de: ['Chat', 'Chat schließen', 'Nachricht eingeben…', 'Senden'],
  es: ['Chat', 'Cerrar chat', 'Escribe tu mensaje…', 'Enviar'],
  fr: ['Chat', 'Fermer le chat', 'Écrivez votre message…', 'Envoyer'],
  tr: ['Sohbet', 'Sohbeti kapat', 'Mesajınızı yazın…', 'Gönder'],
  zh: ['聊天', '关闭聊天', '输入您的消息…', '发送'],
  ur: ['چیٹ', 'چیٹ بند کریں', 'اپنا پیغام لکھیں…', 'بھیجیں'],
  hi: ['चैट', 'चैट बंद करें', 'अपना संदेश लिखें…', 'भेजें'],
};

// The AI assistant (Admin → Website chat): only when switched on, its script takes over the site's own chat panel
const chatCache: { at: number; on: boolean; cfg: Awaited<ReturnType<typeof getChatConfig>> | null } = { at: 0, on: false, cfg: null };
async function withChat(html: string, pathname: string) {
  if (Date.now() - chatCache.at > 15_000) {
    const cfg = await getChatConfig().catch(() => null);
    chatCache.at = Date.now();
    chatCache.cfg = cfg;
    chatCache.on = !!cfg?.enabled;
  }
  if (!chatCache.on || !chatCache.cfg || pathname.includes('/_bl-ui')) return html;
  const lang = (pathname.match(/^\/([a-z]{2})(\/|$)/) || [])[1] || 'en';
  const conf = JSON.stringify(widgetConfig(chatCache.cfg, lang)).replace(/</g, '\\u003c');
  // brightlinkconsulting.ae pages have no chat of their own: the button and panel the chat script works with
  const L = CHAT_LABELS[lang] || CHAT_LABELS.en;
  const name = String(chatCache.cfg.botName || 'Assistant').replace(/[<>&"]/g, '');
  const box = html.includes('id="chatPanel"') ? '' : `<link rel="stylesheet" href="/bl-chat.css?v=3"><button id="chatBtn" aria-label="${L[0]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="19" height="19"><path d="M21 11.5a8.5 8.5 0 01-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1121 11.5z"/></svg>${L[0]}</button><div id="chatPanel" hidden><div class="chat-head"><img src="/brand/vs-emblem-64.png" alt=""><div><b>${name}</b><span></span></div><button id="chatClose" aria-label="${L[1]}">&times;</button></div><div class="chat-body" id="chatBody"></div><div class="chat-chips" id="chatChips"></div><form class="chat-input" id="chatForm"><input id="chatText" type="text" autocomplete="off" aria-label="${L[2]}" placeholder="${L[2]}"><button type="submit">${L[3]}</button></form></div>`;
  const tag = `${box}<script>window.VS_CHAT=${conf}</script><script src="/vs-chat.js?v=4" defer></script>`;
  const i = html.lastIndexOf('</body>');
  return i < 0 ? html + tag : html.slice(0, i) + tag + html.slice(i);
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const sources = siteSources;
/** a page the browser gets ready before the click (pointer on the link): not counted as a visit */
const early = (req: Request) => /prefetch/i.test(req.headers.get('sec-purpose') || req.headers.get('purpose') || '');

async function handle(req: Request) {
  const url = new URL(req.url);
  const pathname = url.pathname;
  // Ziina sends visitors back to /pay/success or /<lang>/pay/success
  const pm = pathname.match(/^(?:\/[a-z]{2})?\/pay\/(success|cancel)$/);
  if (pm) return payReturn(pm[1] as 'success' | 'cancel', url);
  // translation dictionaries used by the site's script
  const im = pathname.match(/^\/i18n\/([a-z]{2})\.json$/);
  if (im) {
    const fp = path.join(I18N_DIR, im[1] + '.json');
    if (!fs.existsSync(fp)) return new Response(JSON.stringify({ ok: false }), { status: 404, headers: { 'Content-Type': 'application/json' } });
    // texts changed or added in Admin → Translations also reach the texts the site's script shows
    const ed = await editsFor(im[1]);
    if (Object.keys(ed).length) {
      try {
        const merged = { ...JSON.parse(fs.readFileSync(fp, 'utf8')), ...ed };
        return new Response(JSON.stringify(merged), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' } });
      } catch {
        /* unreadable file: serve as it is */
      }
    }
    return new Response(fs.readFileSync(fp), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' } });
  }
  // pictures from Admin → Media library
  const mm = pathname.match(/^\/media\/([A-Za-z0-9._-]+)$/);
  if (mm) {
    const buf = await readStored('media/' + mm[1]);
    if (!buf) return new Response(JSON.stringify({ ok: false }), { status: 404, headers: { 'Content-Type': 'application/json' } });
    return new Response(new Uint8Array(buf), { headers: { 'Content-Type': MIME[path.extname(mm[1]).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'public, max-age=86400' } });
  }
  // robots.txt: the website's own file when it has one, otherwise the rules for search engines with the sitemap
  if (pathname === '/robots.txt' && !fs.existsSync(path.join(SITE_ROOT, 'robots.txt'))) {
    const site = (process.env.NEXT_PUBLIC_SITE_URL || url.origin).replace(/\/+$/, '');
    const txt = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /portal\nDisallow: /portal-login\nDisallow: /portal-reset\n\nSitemap: ${site}/sitemap.xml\n`;
    return new Response(txt, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
  }
  // addresses of the old WordPress site (now at old.brightlinkconsulting.ae) that have no page here: tag lists, feeds,
  // list pages and author pages lead to the articles; a picture that was not brought over comes from the old site
  if (/^\/(tag\/|author\/|feed\/?$|comments\/feed|page\/\d+\/?$|blog\/?$)/.test(pathname)) {
    return Response.redirect((process.env.NEXT_PUBLIC_SITE_URL || url.origin).replace(/\/+$/, '') + '/articles/', 301);
  }
  if (pathname.startsWith('/wp-content/uploads/') && !/\.\./.test(pathname)) {
    const rel = decodeURIComponent(pathname).replace(/^\/+/, '');
    if (!fs.existsSync(path.join(process.cwd(), 'public', rel)) && !fs.existsSync(path.join(SITE_ROOT, rel))) {
      return Response.redirect('https://old.brightlinkconsulting.ae' + pathname, 301);
    }
  }
  const editing = url.searchParams.get('vs-edit') === '1' || url.searchParams.has('vs-only');
  const key = pathname + url.search;
  const hit = !editing && req.method !== 'POST' ? pages.get(key) : undefined;
  if (hit && hit.ver === contentVersion()) {
    if (hit.status === 200 && req.method === 'GET' && !hit.mime && !early(req)) logView(pathname).catch(() => {});
    if (Date.now() - hit.at >= PAGE_TTL) void refresh(key, pathname, url.search);
    return sendPage(req, hit);
  }
  try {
    // the visual editor and section previews of the team also open pages that are not on the website yet
    let srcs = sources;
    if (editing) {
      const s0 = await verifySession((await cookies()).get(SESSION_COOKIE)?.value).catch(() => null);
      if (s0 && (s0.role === 'ADMIN' || s0.role === 'EDITOR')) srcs = { ...sources, drafts: true };
    }
    const r = await renderPage(pathname, url.search, srcs);
    if (r.kind === 'redirect') return new Response(null, { status: r.status, headers: { Location: r.location } });
    // the sitemap: without the client login pages
    if (pathname === '/sitemap.xml' && (r.kind === 'file' || r.status === 200)) {
      const xml = siteSitemap(r.kind === 'file' ? fs.readFileSync(r.path, 'utf8') : r.body);
      return new Response(xml, { status: 200, headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'no-cache' } });
    }
    if (r.kind === 'file') return sendFile(req, r.path, r.mime, pathname);
    if (r.status === 200 && req.method === 'GET' && !early(req)) logView(pathname).catch(() => {});
    if (r.status === 200 && !r.mime) r.body = await withChat(menuScripts(r.body, phonePanel()), pathname);
    // the page engine's built-in design: its {{ ... }} links and pictures go out as data-sc-href / data-sc-src
    // (Google read them as addresses and reported them as missing pages); the engine turns them back into
    // href / src when it draws the page. The engine's address gets &sc=1 so browsers fetch the copy that knows this.
    if (r.status === 200 && !r.mime && r.body.includes('<template id="dc-template">') && r.body.includes('/blc/dc-runtime.js?'))
      r.body = r.body
        .replace(/<template id="dc-template">[\s\S]*?<\/template>/, (m) => m.replace(/ (href|src)="(\{\{[^"]*\}\})"/g, ' data-sc-$1="$2"'))
        .replace(/(\/blc\/dc-runtime\.js\?v=[^"&]+)"/, '$1&sc=1"');
    // the partner portal (v2) runs on the referral dashboard in every language
    if (r.status === 200 && !r.mime && /^\/([a-z]{2}(-[a-z]+)?\/)?referral\/dashboard\/?$/i.test(pathname) && !r.body.includes('/blc/rd2.js')) r.body = r.body.replace('</head>', '<link rel="stylesheet" href="/blc/rd2.css?v=4">\n</head>').replace(/<\/body>(?![\s\S]*<\/body>)/, '<script src="/blc/rd2.js?v=4" defer></script></body>');
    // Admin → Pages → Visual editor: the page with the place of every element and the editor's script (team only)
    if (r.status === 200 && !r.mime && url.searchParams.get('vs-edit') === '1') {
      const s = await verifySession((await cookies()).get(SESSION_COOKIE)?.value).catch(() => null);
      if (s && (s.role === 'ADMIN' || s.role === 'EDITOR')) {
        let src = r.body;
        // a main page drawn by the page engine: the editor works on the page as it is saved (the engine would
        // redraw it from its built-in design and the places of its parts would be lost)
        if (src.includes('/blc/dc-runtime.js'))
          src = src.replace(/<template id="dc-template">[\s\S]*?<\/template>/, '<template id="dc-template"></template>').replace(/<script src="\/blc\/dc-runtime\.js[^"]*"><\/script>/, '<script src="/blc/dc-static.js?v=1" defer></script>');
        let body = markSections(markPlaces(src));
        // texts the page's scripts write: the editor changes them by their original words
        const txt = body.includes('/vs-txt.js') ? '' : '<script>window.__vsTx={}</script><script src="/vs-txt.js?v=1"></script>';
        const tag = txt + `<script src="/vs-edit.js?v=10" data-langs="en,${LANG_LIST.join(',')}" defer></script>`;
        const i = body.lastIndexOf('</body>');
        body = i < 0 ? body + tag : body.slice(0, i) + tag + body.slice(i);
        return new Response(body, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
      }
    }
    // Admin → add a section: a preview of one section of a page (team only)
    if (r.status === 200 && !r.mime && url.searchParams.has('vs-only')) {
      const s = await verifySession((await cookies()).get(SESSION_COOKIE)?.value).catch(() => null);
      if (s && (s.role === 'ADMIN' || s.role === 'EDITOR')) {
        return new Response(onlySection(r.body, Number(url.searchParams.get('vs-only'))), { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
      }
    }
    if (editing) return new Response(r.body, { status: r.status, headers: { 'Content-Type': r.mime || 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
    // pages that depend on the address's query (?x=…) are not kept, so the memory stays small
    const e = { body: r.body, status: r.status, mime: r.mime };
    return url.search && r.status === 200 ? sendPage(req, pack(e), false) : sendPage(req, remember(key, e));
  } catch (e) {
    console.error('[page]', pathname, (e as Error).message);
    return new Response(NOT_FOUND_HTML, { status: 500, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

export const GET = handle;
export async function HEAD(req: Request) {
  const r = await handle(req);
  return new Response(null, { status: r.status, headers: r.headers });
}
