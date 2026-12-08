// The drop-down menu panel of the website (Golden Visa, Business Setup, Services, UAE Visas).
// The website is built with the default below; when the admin saves the menu (Admin → Menu), every page
// shows the saved menu instead — the same design, the admin's families, links and offer cards.
import DEF from './megamenu-default.json';

export type MegaLink = { label: string; href: string; badge?: string };
export type MegaGroup = { title: string; icon: string; links: MegaLink[] };
export type MegaCard = { kicker: string; title: string; text: string; s1v: string; s1l: string; s2v: string; s2l: string; button: string; href: string };
export type MegaTab = { key: string; label: string; icon: string; groups: MegaGroup[]; card: MegaCard };
export type MegaMenu = { custom: boolean; tabs: MegaTab[]; quick: { label: string; href: string }[]; email: string; phone: string; trustTitle: string; trustText: string };

export const ICONS: Record<string, string> = (DEF as any).icons;
export const defaultMega: MegaMenu = (DEF as any).menu;
export const ICON_NAMES = Object.keys(ICONS);

const e = (s: string) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const svg = (name: string, size = 24) =>
  `<svg class="blc-ic" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.star || ''}</svg>`;

export function megaPanel(m: MegaMenu, active: string): string {
  // families in the order of the header menu: Golden Visa, Business Setup, Services (tax), UAE Visas
  const ORDER = ['golden', 'company', 'tax', 'visa'];
  const rank = (k: string) => (ORDER.includes(k) ? ORDER.indexOf(k) : ORDER.length);
  const tabs = (m.tabs || []).filter((t) => t && t.key).sort((a, b) => rank(a.key) - rank(b.key));
  if (!tabs.some((t) => t.key === active)) active = tabs[0]?.key || '';
  const rail = tabs.map((t) => `<button type="button" class="mm-tab${t.key === active ? ' on' : ''}" data-tab="${e(t.key)}"><span class="mm-tab-ic">${svg(t.icon, 18)}</span><span>${e(t.label)}</span></button>`).join('');
  const quick = (m.quick || []).map((q) => `<a href="${e(q.href)}">${e(q.label)}</a>`).join('');
  const panes = tabs
    .map((t) => {
      const cols = (t.groups || [])
        .map((g) => `<div class="mm-col"><div class="mm-gh"><span class="mm-gi">${svg(g.icon, 15)}</span>${e(g.title)}</div>${(g.links || []).map((l) => `<a href="${e(l.href)}" class="mm-link"><span>${e(l.label)}</span>${l.badge ? `<i class="mm-badge">${e(l.badge)}</i>` : ''}</a>`).join('')}</div>`)
        .join('');
      const c = t.card || ({} as MegaCard);
      const card = c.title
        ? `<div class="mm-card"><span class="mm-card-k">${svg('shield', 13)} ${e(c.kicker)}</span><b class="mm-card-t">${e(c.title)}</b><p>${e(c.text)}</p>` +
          (c.s1v || c.s2v ? `<div class="mm-stats"><div><b>${e(c.s1v)}</b><small>${e(c.s1l)}</small></div><div><b>${e(c.s2v)}</b><small>${e(c.s2l)}</small></div></div>` : '') +
          (c.button ? `<a class="mm-card-btn" href="${e(c.href)}">${e(c.button)} ${svg('arrow', 16)}</a>` : '') +
          `<small class="mm-card-f">Free consultation with a specialist</small></div>`
        : '';
      return `<div class="mm-pane${t.key === active ? ' on' : ''}" data-pane="${e(t.key)}"><div class="mm-cols">${cols}</div>${card}</div>`;
    })
    .join('');
  const tel = (m.phone || '').replace(/[^+\d]/g, '');
  return (
    `<div class="bl-ddm mm" data-active="${e(active)}"><div class="mm-in">` +
    `<aside class="mm-rail"><span class="mm-cap">Our services</span>${rail}<span class="mm-cap mm-cap2">Quick links</span><div class="mm-quick">${quick}</div></aside>` +
    `<div class="mm-main">${panes}<div class="mm-foot"><div><small>Email</small><a href="mailto:${e(m.email)}">${e(m.email)}</a></div>` +
    `<div><small>Phone</small><a href="tel:${e(tel)}">${e(m.phone)}</a></div>` +
    `<div class="mm-trust"><span class="mm-g">G</span><span><b>${e(m.trustTitle)}</b><small>${e(m.trustText)}</small></span></div></div></div>` +
    `</div></div>`
  );
}

/** every menu panel of a page, drawn again from the saved menu */
export function applyMega(html: string, m: MegaMenu | null | undefined): string {
  if (!m || !m.custom || !m.tabs?.length) return html;
  const open = '<div class="bl-ddm mm" data-active="';
  let out = '';
  let pos = 0;
  for (;;) {
    const a = html.indexOf(open, pos);
    if (a < 0) break;
    const active = html.slice(a + open.length, html.indexOf('"', a + open.length));
    // the end of this panel: count <div> / </div>
    const re = /<div\b|<\/div>/g;
    re.lastIndex = a;
    let depth = 0;
    let end = -1;
    let mm: RegExpExecArray | null;
    while ((mm = re.exec(html))) {
      depth += mm[0] === '</div>' ? -1 : 1;
      if (depth === 0) {
        end = mm.index + 6;
        break;
      }
    }
    if (end < 0) break;
    out += html.slice(pos, a) + megaPanel(m, active);
    pos = end;
  }
  return out + html.slice(pos);
}
