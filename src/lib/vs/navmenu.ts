// Admin → Menu: the header menu of every page (menu words, their drop-down groups and links, and the phone menu).
// Saved as the setting "navmenu". When it is switched on, every page's header is rebuilt from it when the page
// is served: the drop-down keeps its design, offer cards, featured tiles and icons (matched by menu and group name).

export type NavLink = [string, string];
export type NavGroup = { t: string; l: NavLink[] };
/** k: the menu's first name (kept when it is renamed, so its tiles, card and icon stay with it) */
export type NavMenu = { t: string; h: string; g: NavGroup[]; k?: string };
/** Admin → Menu → Phone menu: what the menu opened with the ☰ button on phones shows, in its own order.
 *  kind: link = one line with an arrow; menu = the drop-down of a header menu (matched by its link h); drop = a drop-down with its own links */
export type PhoneItem = { kind: 'link' | 'menu' | 'drop'; t: string; h: string; l?: NavLink[]; hide?: boolean };
export type PhoneMenu = {
  custom: boolean;
  items: PhoneItem[];
  lang: boolean; // the language picker at the top
  wa: boolean; waText: string; waHref: string; // the green WhatsApp button
  call: boolean; callText: string; callHref: string; // the red call button
  social: boolean; // the social icons at the bottom
  size: number; // text size of the menu lines (px)
  bg: string; // background colour of the menu
};
export type NavMenus = { custom: boolean; menus: NavMenu[]; phone?: PhoneMenu };
export const defaultNavMenus: NavMenus = { custom: false, menus: [] };
const okColour = (c: unknown) => (typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c.trim()) ? c.trim() : '');

export function cleanPhoneMenu(v: unknown): PhoneMenu | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const p = v as PhoneMenu;
  const items: PhoneItem[] = (Array.isArray(p.items) ? p.items : [])
    .slice(0, 30)
    .map((x) => {
      const kind: PhoneItem['kind'] = x?.kind === 'menu' || x?.kind === 'drop' ? x.kind : 'link';
      const it: PhoneItem = { kind, t: cleanText(x?.t, 60), h: cleanHref(x?.h) || (kind === 'link' ? '' : '#') };
      if (kind === 'drop')
        it.l = (Array.isArray(x?.l) ? x.l : [])
          .slice(0, 60)
          .map((y) => [cleanText(y?.[0], 70), cleanHref(y?.[1])] as NavLink)
          .filter((y) => y[0] && y[1]);
      if (x?.hide) it.hide = true;
      return it;
    })
    .filter((x) => x.t && x.h);
  const size = Math.round(Number(p.size) || 18);
  return {
    custom: !!p.custom && items.length > 0,
    items,
    lang: p.lang !== false,
    wa: p.wa !== false,
    waText: cleanText(p.waText, 50) || 'Chat on WhatsApp',
    waHref: cleanHref(p.waHref) || 'https://wa.me/971566556645',
    call: p.call !== false,
    callText: cleanText(p.callText, 50) || 'Call +971 56 655 6645',
    callHref: cleanHref(p.callHref) || 'tel:+971566556645',
    social: p.social !== false,
    size: Math.min(28, Math.max(14, size)),
    bg: okColour(p.bg),
  };
}

const esc = (s: string) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = (s: string) => String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
const okHref = (h: string) => /^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i.test(h) && !/[\s"'<>]/.test(h);
const cleanText = (s: unknown, n: number) => String(s ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const cleanHref = (s: unknown) => {
  const h = String(s ?? '').trim().slice(0, 400);
  return okHref(h) ? h : '';
};

/** Cleans what the admin sent: plain names, safe links, sensible limits */
export function cleanNavMenus(v: unknown): NavMenus {
  const src = (v || {}) as NavMenus;
  const menus: NavMenu[] = (Array.isArray(src.menus) ? src.menus : [])
    .slice(0, 12)
    .map((m) => ({
      k: cleanText(m?.k, 40) || undefined,
      t: cleanText(m?.t, 40),
      h: cleanHref(m?.h) || '#',
      g: (Array.isArray(m?.g) ? m.g : [])
        .slice(0, 12)
        .map((g) => ({
          t: cleanText(g?.t, 50),
          l: (Array.isArray(g?.l) ? g.l : [])
            .slice(0, 40)
            .map((x) => [cleanText(x?.[0], 70), cleanHref(x?.[1])] as NavLink)
            .filter((x) => x[0] && x[1]),
        }))
        .filter((g) => g.t || g.l.length),
    }))
    .filter((m) => m.t);
  return { custom: !!src.custom && menus.length > 0, menus, phone: cleanPhoneMenu(src.phone) };
}

/* ------------------------------------------------------------------ html helpers */
/** the end (index after ">") of the element that starts at `start` (matched by depth of its own tag) */
function elementEnd(html: string, start: number): number {
  const tag = (/^<([a-zA-Z0-9]+)/.exec(html.slice(start, start + 20)) || [])[1];
  if (!tag) return -1;
  const re = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'gi');
  re.lastIndex = start;
  let depth = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    if (m[0].endsWith('/>')) continue;
    depth += m[1] ? -1 : 1;
    if (depth === 0) return m.index + m[0].length;
  }
  return -1;
}
/** every element whose start tag begins with `open` inside html[from, to) (not nested in one another) */
function elements(html: string, open: string, from = 0, to = html.length) {
  const out: { a: number; b: number; s: string }[] = [];
  let i = html.indexOf(open, from);
  while (i >= 0 && i < to) {
    const b = elementEnd(html, i);
    if (b < 0 || b > to) break;
    out.push({ a: i, b, s: html.slice(i, b) });
    i = html.indexOf(open, b);
  }
  return out;
}
const textOf = (s: string) => unesc(s);

/* ------------------------------------------------------------------ rebuild */
type Tr = (s: string) => string;

function groupCol(g: NavGroup, icons: Map<string, string>, defIcon: string, tr: Tr) {
  const ext = (h: string) => (/^https?:/i.test(h) ? ' target="_blank" rel="noopener"' : '');
  return (
    `<div class="mm-col"><div class="mm-gh"><span class="mm-gi">${icons.get(g.t) || icons.get(tr(g.t)) || defIcon}</span>${esc(tr(g.t))}</div>` +
    g.l.map(([n, h]) => `<a href="${esc(h)}" class="mm-link"${ext(h)}><span>${esc(tr(n))}</span></a>`).join('') +
    '</div>'
  );
}

/** The drop-down panel rebuilt for the menus (its tabs, featured rows and panes) */
function rebuildPanel(panel: string, menus: NavMenu[], tr: Tr): string {
  // what the built panel has, by menu name
  const tabs = elements(panel, '<button type="button" class="mm-tab');
  const panes = elements(panel, '<div class="mm-pane');
  const rows = elements(panel, '<div class="mm-fts"');
  if (!tabs.length || !panes.length) return panel;
  const oldNames = tabs.map((t) => textOf(t.s));
  const idxOf = (name: string) => {
    const k = oldNames.indexOf(name);
    return k >= 0 ? k : oldNames.indexOf(tr(name));
  };
  // group icons by group name, from every pane
  const icons = new Map<string, string>();
  let defIcon = '';
  for (const p of panes)
    for (const gh of p.s.matchAll(/<div class="mm-gh"><span class="mm-gi">([\s\S]*?)<\/span>([\s\S]*?)<\/div>/g)) {
      if (!defIcon) defIcon = gh[1];
      icons.set(unesc(gh[2]), gh[1]);
    }
  const tabIcon = (i: number) => (/<span class="mm-tab-ic">([\s\S]*?)<\/span>/.exec(tabs[i]?.s || '') || [])[1] || (/<span class="mm-tab-ic">([\s\S]*?)<\/span>/.exec(tabs[0].s) || [])[1] || '';
  const firstCard = (/<div class="mm-card"[\s\S]*?<\/div>/.exec(panes[0].s) || [''])[0];

  const newTabs = menus
    .map((m, i) => {
      const o = idxOf(m.k || m.t);
      return `<button type="button" class="mm-tab${i === 0 ? ' on' : ''}" data-tab="m${i}"><span class="mm-tab-ic">${tabIcon(o >= 0 ? o : i < tabs.length ? i : 0)}</span><span>${esc(tr(m.t))}</span></button>`;
    })
    .join('');
  const newRows = menus
    .map((m, i) => {
      const o = idxOf(m.k || m.t);
      const old = o >= 0 ? rows.find((r) => r.s.includes(`data-feat="m${o}"`)) : undefined;
      const inner = old ? old.s.replace(/^<div class="mm-fts"[^>]*>/, '').replace(/<\/div>$/, '') : '';
      return `<div class="mm-fts" data-feat="m${i}"${i === 0 ? '' : ' hidden'}>${inner}</div>`;
    })
    .join('');
  const newPanes = menus
    .map((m, i) => {
      const o = idxOf(m.k || m.t);
      const old = o >= 0 ? panes[o].s : '';
      let card = (/<div class="mm-card"[\s\S]*?<\/div>/.exec(old) || [''])[0];
      if (!card && firstCard) {
        // a new menu: the offer card of the first menu, worded for this one
        card = firstCard
          .replace(/data-card="[^"]*"/, `data-card="${esc(m.t)}"`)
          .replace(/(<b class="mm-card-t">)[\s\S]*?(<\/b>)/, `$1${esc(tr(m.t))}$2`)
          .replace(/(<span class="mm-card-k">(?:<svg[\s\S]*?<\/svg>)?\s*)[^<]*(<\/span>)/, `$1${esc(tr('Brightlink'))}$2`)
          .replace(/(<\/b><p>)[\s\S]*?(<\/p>)/, `$1${esc(tr('Talk to an advisor about the right service for you.'))}$2`)
          .replace(/(<a class="mm-card-btn" href=")[^"]*(")/, `$1/contact-us/$2`)
          .replace(/(<a class="mm-card-btn"[^>]*>)[^<]*/, `$1${esc(tr('Talk to an advisor'))} `)
          .replace(/(<a class="mm-card-all" href=")[^"]*(")/, `$1${esc(m.h)}$2`)
          .replace(/(<a class="mm-card-all"[^>]*>)[^<]*(<\/a>)/, `$1${esc(tr('View all') + ' ' + tr(m.t))}$2`);
      } else if (card) {
        card = card.replace(/(<a class="mm-card-all" href=")[^"]*(")/, `$1${esc(m.h)}$2`);
        // a renamed menu: its "View all …" link takes the new name
        if (m.k && m.k !== m.t) card = card.replace(/(<a class="mm-card-all"[^>]*>)[^<]*(<\/a>)/, (x, a1: string, a2: string) => (unesc(x).endsWith(tr(m.k!)) || unesc(x).endsWith(m.k!) ? `${a1}${esc(tr('View all') + ' ' + tr(m.t))}${a2}` : x));
      }
      const cols = m.g.map((g) => groupCol(g, icons, defIcon, tr)).join('');
      return `<div class="mm-pane${i === 0 ? ' on' : ''}" data-pane="m${i}"><div class="mm-cols">${cols}</div>${card}</div>`;
    })
    .join('');

  // put the new parts in place of the old ones (from the end, so earlier positions stay right)
  let out = panel;
  const swap = (list: { a: number; b: number }[], html: string) => {
    if (!list.length) return;
    const a = list[0].a, b = list[list.length - 1].b;
    out = out.slice(0, a) + html + out.slice(b);
  };
  const spans = [
    { list: panes, html: newPanes },
    { list: tabs, html: newTabs },
    { list: rows, html: newRows },
  ].sort((x, y) => (y.list[0]?.a ?? -1) - (x.list[0]?.a ?? -1));
  for (const s of spans) swap(s.list, s.html);
  return out.replace(/(<div class="bl-ddm[^"]*mm2"[^>]*data-active=")m\d+(")/, '$1m0$2');
}

/** The menu words of the header, with the drop-down panel inside the first one */
function rebuildNav(nav: string, menus: NavMenu[], tr: Tr): string {
  const dds = elements(nav, '<div class="bl-dd nv-dd"');
  if (!dds.length) return nav;
  const first = dds[0].s;
  const pi = first.indexOf('<div class="bl-ddm');
  const panel = pi >= 0 ? first.slice(pi, elementEnd(first, pi)) : '';
  const chev = (/<a [^>]*>[^<]*(<svg[\s\S]*?<\/svg>)<\/a>/.exec(first) || [])[1] || '';
  const items = menus
    .map((m, i) => `<div class="bl-dd nv-dd" data-m="${i}" style="position: relative"><a href="${esc(m.h)}" style="">${esc(tr(m.t))} ${chev}</a>${i === 0 && panel ? rebuildPanel(panel, menus, tr) : ''}</div>`)
    .join('');
  return nav.slice(0, dds[0].a) + items + nav.slice(dds[dds.length - 1].b);
}

/** The phone menu's drop-downs */
function rebuildPhone(html: string, menus: NavMenu[], tr: Tr): string {
  const dds = elements(html, '<div class="mob-dd">');
  if (!dds.length) return html;
  const first = dds[0].s;
  const styleA = (/<div class="mob-dd"><a href="[^"]*"( style="[^"]*")?/.exec(first) || [])[1] || '';
  const btn = (/<button type="button" class="mob-tg"[\s\S]*?<\/button>/.exec(first) || [''])[0];
  const items = menus
    .map(
      (m) =>
        `<div class="mob-dd"><a href="${esc(m.h)}"${styleA}>${esc(tr(m.t))}</a>${btn}<div class="mob-sub">` +
        m.g.map((g) => (g.t ? `<p class="mob-sub-h">${esc(tr(g.t))}</p>` : '') + g.l.map(([n, h]) => `<a href="${esc(h)}">${esc(tr(n))}</a>`).join('')).join('') +
        '</div></div>'
    )
    .join('');
  return html.slice(0, dds[0].a) + items + html.slice(dds[dds.length - 1].b);
}

/** The page with its header menus rebuilt from the admin's menu (nothing changes when it is off) */
export function applyNavMenus(page: string, nm: NavMenus | null | undefined, tr: Tr = (s) => s): string {
  if (!nm?.custom || !nm.menus?.length) return page;
  let out = page;
  // every header menu row (a page drawn by the page engine also has one inside its template)
  let i = out.indexOf('<div class="bl-nav nv2"');
  while (i >= 0) {
    const e = elementEnd(out, i);
    if (e < 0) break;
    const nav = rebuildNav(out.slice(i, e), nm.menus, tr);
    out = out.slice(0, i) + nav + out.slice(e);
    i = out.indexOf('<div class="bl-nav nv2"', i + nav.length);
  }
  // the phone menu panel(s)
  out = eachPhonePanel(out, (mp) => rebuildPhone(mp, nm.menus, tr));
  // the header script (search, active word) reads the same menus
  const data = `<script>window.BL_NAV_MENUS=${JSON.stringify(nm.menus).replace(/</g, '\\u003c')}</script>`;
  return out.includes('</head>') ? out.replace('</head>', data + '</head>') : data + out;
}

/* ------------------------------------------------------------------ phone menu */
const PHONE_OPEN = /<div id="bl-mobmenu"|<div class="blc-mpanel"/g;
function eachPhonePanel(html: string, fn: (panel: string) => string): string {
  let out = '';
  let last = 0;
  PHONE_OPEN.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = PHONE_OPEN.exec(html))) {
    const e = elementEnd(html, m.index);
    if (e < 0) break;
    out += html.slice(last, m.index) + fn(html.slice(m.index, e));
    last = e;
    PHONE_OPEN.lastIndex = e;
  }
  return out + html.slice(last);
}

/** The phone menu rebuilt from Admin → Menu → Phone menu (its lines, buttons, icons, size and colour) */
function rebuildPhoneCustom(panel: string, pm: PhoneMenu, menus: NavMenu[] | null, tr: Tr): string {
  // the list of lines: from the language picker (or the first line) to the end of its box
  const dds = elements(panel, '<div class="mob-dd">');
  const firstA = /<a href="[^"]*" style="(display: flex; justify-content: space-between[^"]*)">/.exec(panel);
  const styleA = firstA ? firstA[1] : 'display: flex; justify-content: space-between; align-items: center; padding: 16px 4px; border-bottom: 1px solid rgba(255,255,255,.1); text-decoration: none; font-family: Geist, sans-serif; font-weight: 800; font-size: 26px; color: #fff';
  const btn = dds.length ? (/<button type="button" class="mob-tg"[\s\S]*?<\/button>/.exec(dds[0].s) || [''])[0] : '';
  const langAt = panel.indexOf('<div class="mob-lang"></div>');
  const startTag = langAt >= 0 ? langAt : firstA ? firstA.index : -1;
  if (startTag < 0) return panel;
  const boxStart = panel.lastIndexOf('<div', startTag - 1);
  const boxEnd = elementEnd(panel, boxStart);
  if (boxStart < 0 || boxEnd < 0) return panel;
  const boxOpen = panel.slice(boxStart, panel.indexOf('>', boxStart) + 1);
  const ddByHref = new Map<string, string>();
  for (const d of dds) {
    const h = (/^<div class="mob-dd"><a href="([^"]*)"/.exec(d.s) || [])[1];
    if (h && !ddByHref.has(h)) ddByHref.set(h, d.s);
  }
  const arrow = '<span style="color: #EB2433">→</span>';
  const dropOf = (t: string, h: string, inner: string) => `<div class="mob-dd"><a href="${esc(h)}" style="${styleA}">${esc(tr(t))}</a>${btn}<div class="mob-sub">${inner}</div></div>`;
  const lines = pm.items
    .filter((it) => !it.hide)
    .map((it) => {
      if (it.kind === 'link') return `<a href="${esc(it.h)}" style="${styleA}">${esc(tr(it.t))}${arrow}</a>`;
      if (it.kind === 'drop') return dropOf(it.t, it.h, (it.l || []).map(([n, h]) => `<a href="${esc(h)}">${esc(tr(n))}</a>`).join(''));
      // a header menu's drop-down: the one in the page (its links already in this language), with the name given here
      const have = ddByHref.get(it.h);
      if (have) return have.replace(/^(<div class="mob-dd"><a href="[^"]*"[^>]*>)[^<]*/, (_x, a) => a + esc(tr(it.t)));
      const m = (menus || []).find((x) => x.h === it.h);
      if (m) return dropOf(it.t, it.h, m.g.map((g) => (g.t ? `<p class="mob-sub-h">${esc(tr(g.t))}</p>` : '') + g.l.map(([n, h]) => `<a href="${esc(h)}">${esc(tr(n))}</a>`).join('')).join(''));
      return `<a href="${esc(it.h)}" style="${styleA}">${esc(tr(it.t))}${arrow}</a>`;
    })
    .join('');
  let out = panel.slice(0, boxStart) + boxOpen + (pm.lang ? '<div class="mob-lang"></div>' : '') + lines + '</div>' + panel.slice(boxEnd);
  // the WhatsApp and call buttons
  out = out.replace(/(<a href=")https:\/\/wa\.me\/[^"]*("[^>]*>)[^<]*(<\/a>)/, (_x, a, b, c) => (pm.wa ? a + esc(pm.waHref) + b + esc(tr(pm.waText)) + c : ''));
  out = out.replace(/(<a href=")tel:[^"]*("[^>]*min-height: 54px[^>]*>)[^<]*(<\/a>)/, (_x, a, b, c) => (pm.call ? a + esc(pm.callHref) + b + esc(tr(pm.callText)) + c : ''));
  // the social icons
  if (!pm.social) {
    const si = out.indexOf('<a class="bl-soc"');
    if (si >= 0) {
      const bs = out.lastIndexOf('<div', si);
      const be = elementEnd(out, bs);
      if (bs >= 0 && be > 0) out = out.slice(0, bs) + out.slice(be);
    }
  }
  // size and colour
  const css: string[] = [];
  if (pm.size && pm.size !== 18) css.push(`html body #bl-mobmenu a[style*="font-size: 26px"]:not(#_):not(#__){font-size:${pm.size}px!important}`);
  if (pm.bg) css.push(`html body #bl-mobmenu:not(#_){background:${pm.bg}!important}`);
  if (css.length) out = out.replace(/^(<div[^>]*>)/, `$1<style>${css.join('')}</style>`);
  return out;
}

/** The page with its phone menu rebuilt from Admin → Menu → Phone menu (nothing changes when it is off) */
export function applyPhoneMenu(page: string, nm: NavMenus | null | undefined, tr: Tr = (s) => s): string {
  const pm = nm?.phone;
  if (!pm?.custom || !pm.items?.length) return page;
  return eachPhonePanel(page, (p) => rebuildPhoneCustom(p, pm, nm?.custom ? nm.menus : null, tr));
}
