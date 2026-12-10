// Admin → Menu tiles: the "Featured services" tiles at the top of each drop-down menu (picture or icon,
// name and link). Saved as the setting "menutiles": menu ("m0", "m1"…) -> tile number ("0", "1"…) -> change.
// Pictures and links change on every page; names on the English pages (other languages keep their translation).

export type MenuTile = { t?: string; href?: string; img?: string };
export type MenuTiles = { tiles: Record<string, Record<string, MenuTile>> };
export const defaultMenuTiles: MenuTiles = { tiles: {} };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const okHref = (h: string) => /^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i.test(h) && !/[\s"'<>]/.test(h);
const okImg = (h: string) => /^(https:\/\/|\/(?!\/))[^\s"'<>()\\]+$/i.test(h);

/** Cleans what the admin sent */
export function cleanMenuTiles(v: unknown): MenuTiles {
  const src = ((v as MenuTiles)?.tiles || {}) as Record<string, Record<string, MenuTile>>;
  const tiles: Record<string, Record<string, MenuTile>> = {};
  for (const [m, row] of Object.entries(src)) {
    if (!/^m\d{1,2}$/.test(m) || !row || typeof row !== 'object') continue;
    const out: Record<string, MenuTile> = {};
    for (const [i, x] of Object.entries(row)) {
      if (!/^\d{1,2}$/.test(i)) continue;
      const t = String(x?.t ?? '').replace(/[<>]/g, '').trim().slice(0, 40);
      const href = String(x?.href ?? '').trim().slice(0, 300);
      const img = String(x?.img ?? '').trim().slice(0, 300);
      const c: MenuTile = {};
      if (t) c.t = t;
      if (href && okHref(href)) c.href = href;
      if (img && okImg(img)) c.img = img;
      if (Object.keys(c).length) out[i] = c;
    }
    if (Object.keys(out).length) tiles[m] = out;
  }
  return { tiles };
}

/** The page with the changed tiles in its header(s); names only when english is true */
export function applyMenuTiles(html: string, mt: MenuTiles | null | undefined, english: boolean): string {
  const all = mt?.tiles || {};
  if (!Object.keys(all).length) return html;
  return html.replace(/(<div class="mm-fts" data-feat="(m\d+)"[^>]*>)([\s\S]*?)(<\/div>)/g, (whole, open: string, m: string, inner: string, close: string) => {
    const row = all[m];
    if (!row) return whole;
    let n = -1;
    const out = inner.replace(/<a class="mm-ft" href="([^"]*)"([^>]*)>([\s\S]*?)<\/a>/g, (a, href: string, rest: string, body: string) => {
      n++;
      const c = row[String(n)];
      if (!c) return a;
      let b = body;
      if (c.img) b = b.replace(/<span class="mm-ft-ic[^"]*">[\s\S]*?<\/span>(?=<span class="mm-ft-t">)/, `<span class="mm-ft-ic has-3d"><img class="mm-ft-3d" src="${esc(c.img)}" alt="" width="40" height="40" loading="lazy"></span>`);
      if (c.t && english) b = b.replace(/(<span class="mm-ft-t">)[\s\S]*?(<\/span>)/, (_x, p: string, q: string) => p + esc(c.t!) + q);
      const h = c.href ? esc(c.href) : href;
      const ext = c.href && /^https?:/i.test(c.href) ? ' target="_blank" rel="noopener"' : c.href ? '' : rest;
      return `<a class="mm-ft" href="${h}"${ext}>${b}</a>`;
    });
    return open + out + close;
  });
}
