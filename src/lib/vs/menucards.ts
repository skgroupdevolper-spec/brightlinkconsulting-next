// Admin → Menu cards: the dark offer card on the right of each drop-down menu (its label, heading, text,
// button and "View all" link). Saved as the setting "menucards"; only the fields filled in are changed,
// on the English pages (other languages keep their translated card).

export type MenuCard = { k?: string; t?: string; p?: string; btn?: string; href?: string; all?: string; allHref?: string };
/** groups: per menu, per group (e.g. "Golden Visa"): the card's words while that group is hovered */
export type MenuCards = { cards: Record<string, MenuCard>; groups?: Record<string, Record<string, MenuCard>> };
export const defaultMenuCards: MenuCards = { cards: {} };
export const CARD_FIELDS: (keyof MenuCard)[] = ['k', 't', 'p', 'btn', 'href', 'all', 'allHref'];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const okHref = (h: string) => /^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i.test(h) && !/[\s"'<>]/.test(h);

/** Cleans what the admin sent: plain short texts and safe link addresses only */
export function cleanMenuCards(v: unknown): MenuCards {
  const src = ((v as MenuCards)?.cards || {}) as Record<string, MenuCard>;
  const cards: Record<string, MenuCard> = {};
  for (const [name, c] of Object.entries(src).slice(0, 20)) {
    const out: MenuCard = {};
    for (const f of CARD_FIELDS) {
      const raw = String((c as MenuCard)?.[f] ?? '').replace(/[<>]/g, '').trim().slice(0, f === 'p' ? 300 : 120);
      if (!raw) continue;
      if ((f === 'href' || f === 'allHref') && !okHref(raw)) continue;
      out[f] = raw;
    }
    if (Object.keys(out).length) cards[String(name).slice(0, 60)] = out;
  }
  const groups: Record<string, Record<string, MenuCard>> = {};
  const gsrc = ((v as MenuCards)?.groups || {}) as Record<string, Record<string, MenuCard>>;
  for (const [menu, row] of Object.entries(gsrc).slice(0, 20)) {
    const r: Record<string, MenuCard> = {};
    for (const [g, c] of Object.entries(row || {}).slice(0, 20)) {
      const o: MenuCard = {};
      for (const f of ['t', 'p', 'btn', 'href'] as (keyof MenuCard)[]) {
        const raw = String((c as MenuCard)?.[f] ?? '').replace(/[<>]/g, '').trim().slice(0, f === 'p' ? 300 : 120);
        if (!raw) continue;
        if (f === 'href' && !okHref(raw)) continue;
        o[f] = raw;
      }
      if (Object.keys(o).length) r[String(g).slice(0, 60)] = o;
    }
    if (Object.keys(r).length) groups[String(menu).slice(0, 60)] = r;
  }
  return { cards, groups };
}

/** The page with the changed cards in its header(s) */
export function applyMenuCards(html: string, mc: MenuCards | null | undefined): string {
  const cards = mc?.cards || {};
  if (!Object.keys(cards).length) return html;
  return html.replace(/<div class="mm-card" data-card="([^"]*)">([\s\S]*?)<\/div>/g, (all, name: string, inner: string) => {
    const c = cards[name.replace(/&amp;/g, '&')];
    if (!c) return all;
    let s = inner;
    // the label keeps its little icon
    if (c.k) s = s.replace(/(<span class="mm-card-k">(?:<svg[\s\S]*?<\/svg>)?\s*)[^<]*(<\/span>)/, (_m, a: string, b: string) => a + esc(c.k!) + b);
    if (c.t) s = s.replace(/(<b class="mm-card-t">)[\s\S]*?(<\/b>)/, (_m, a: string, b: string) => a + esc(c.t!) + b);
    if (c.p) s = s.replace(/(<\/b><p>)[\s\S]*?(<\/p>)/, (_m, a: string, b: string) => a + esc(c.p!) + b);
    if (c.href) s = s.replace(/(<a class="mm-card-btn" href=")[^"]*(")/, (_m, a: string, b: string) => a + esc(c.href!) + b);
    // the button keeps its arrow
    if (c.btn) s = s.replace(/(<a class="mm-card-btn"[^>]*>)[^<]*/, (_m, a: string) => a + esc(c.btn!) + ' ');
    if (c.allHref) s = s.replace(/(<a class="mm-card-all" href=")[^"]*(")/, (_m, a: string, b: string) => a + esc(c.allHref!) + b);
    if (c.all) s = s.replace(/(<a class="mm-card-all"[^>]*>)[^<]*(<\/a>)/, (_m, a: string, b: string) => a + esc(c.all!) + b);
    return `<div class="mm-card" data-card="${name}">${s}</div>`;
  });
}

/** The words of the card per group, for the header script (English pages) */
export function withGroupCards(page: string, mc: MenuCards | null | undefined): string {
  const g = mc?.groups || {};
  if (!Object.keys(g).length) return page;
  const tag = `<script>window.BL_GCARDS=${JSON.stringify(g).replace(/</g, '\\u003c')}</script>`;
  return page.includes('</head>') ? page.replace('</head>', tag + '</head>') : tag + page;
}
