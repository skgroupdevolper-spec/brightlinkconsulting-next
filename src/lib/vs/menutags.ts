// Admin → Menu tags: small labels ("New", "Popular"…) next to links of the header menu and its drop-downs.
// Saved as the setting "menutags"; every page gets them when it is served (only inside the header).

export type MenuTagColor = 'red' | 'gold' | 'green' | 'dark';
export type MenuTag = { href: string; text: string; color: MenuTagColor };
export type MenuTags = { items: MenuTag[] };
// shown until the admin saves their own list in Admin → Menu tags
export const defaultMenuTags: MenuTags = {
  items: [
    { href: '/golden-visa/', text: 'Popular', color: 'gold' },
    { href: '/check-visa-validity/', text: 'New', color: 'red' },
    { href: '/dubai-travel-guide/plan-your-trip/', text: 'New', color: 'green' },
    { href: '/business-setup-cost-calculator-dubai/', text: 'Free', color: 'dark' },
  ],
};
export const TAG_COLORS: MenuTagColor[] = ['red', 'gold', 'green', 'dark'];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const norm = (h: string) => {
  const s = String(h || '').trim().replace(/[?#].*$/, '');
  if (/^https?:\/\//i.test(s)) return s.replace(/\/+$/, '');
  return s === '/' ? '/' : '/' + s.replace(/^\/+|\/+$/g, '');
};

/** Cleans what the admin sent (unknown colours become red, empty rows are dropped) */
export function cleanMenuTags(v: unknown): MenuTags {
  const items = Array.isArray((v as MenuTags)?.items) ? (v as MenuTags).items : [];
  return {
    items: items
      .map((x) => ({
        href: String(x?.href || '').trim().slice(0, 300),
        text: String(x?.text || '').replace(/[<>]/g, '').trim().slice(0, 18),
        color: (TAG_COLORS.includes(x?.color as MenuTagColor) ? x.color : 'red') as MenuTagColor,
      }))
      .filter((x) => x.href && x.text)
      .slice(0, 60),
  };
}

/** The page with the tags put on the matching links of its header(s) */
export function applyMenuTags(html: string, tags: MenuTags | null | undefined): string {
  const list = (tags?.items || []).filter((t) => t.href && t.text);
  if (!list.length) return html;
  const want = new Map<string, MenuTag>();
  for (const t of list) want.set(norm(t.href), t);
  const tagLink = (seg: string) =>
    seg.replace(/<a\b([^>]*?)\bhref="([^"]*)"([^>]*)>([\s\S]*?)<\/a>/g, (all, pre: string, href: string, post: string, inner: string) => {
      const t = want.get(norm(href));
      if (!t || inner.includes('class="mm-tag')) return all;
      // buttons (the offer card, contact chips, Apply) never get a tag: only menu links, tiles and menu words
      if (/class="[^"]*\b(mm-card-btn|mm-card-all|mm-chip|blc-btn|bl-btn|tb-book|nv-apply)\b/.test(pre + post)) return all;
      return `<a${pre}href="${href}"${post}>${inner}<em class="mm-tag mm-tag-${t.color}">${esc(t.text)}</em></a>`;
    });
  // only the header blocks (desktop and phone menu), never the page content or the footer
  return html.replace(/<header\b[\s\S]*?<\/header>/g, tagLink);
}
