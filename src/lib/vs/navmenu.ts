// Admin → Menu: the header menu of every page (menu words, their drop-down groups and links, and the phone menu).
// Saved as the setting "navmenu". When it is switched on, every page's header is rebuilt from it when the page
// is served: the drop-down keeps its design, offer cards, featured tiles and icons (matched by menu and group name).

export type NavLink = [string, string];
export type NavGroup = { t: string; l: NavLink[] };
/** k: the menu's first name (kept when it is renamed, so its tiles, card and icon stay with it) */
export type NavMenu = { t: string; h: string; g: NavGroup[]; k?: string };
export type NavMenus = { custom: boolean; menus: NavMenu[] };
export const defaultNavMenus: NavMenus = { custom: false, menus: [] };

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
  return { custom: !!src.custom && menus.length > 0, menus };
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
  let j = out.indexOf('<div class="blc-mpanel"');
  while (j >= 0) {
    const e = elementEnd(out, j);
    if (e < 0) break;
    const mp = rebuildPhone(out.slice(j, e), nm.menus, tr);
    out = out.slice(0, j) + mp + out.slice(e);
    j = out.indexOf('<div class="blc-mpanel"', j + mp.length);
  }
  // the header script (search, active word) reads the same menus
  const data = `<script>window.BL_NAV_MENUS=${JSON.stringify(nm.menus).replace(/</g, '\\u003c')}</script>`;
  return out.includes('</head>') ? out.replace('</head>', data + '</head>') : data + out;
}
