// Admin → Pages → the section builder (like a page builder): a section has rows, a row has 1–4 columns,
// a column has widgets (heading, text, picture, button, list, boxes, quote, video, icon, space, line).
// Every section, row, column and widget has its own style: background, colours, margin, padding,
// corners, shadow, border, animation, and hide on phones or computers.
// The result is plain HTML in the website's own design. The builder's own description is kept in the
// section (data-sb), so the section opens in the builder again later.

export type SbAlign = '' | 'left' | 'center' | 'right';
export type SbStyle = {
  bg?: string; bg2?: string; image?: string; overlay?: number;
  text?: string; heading?: string; accent?: string;
  mt?: number; mb?: number; // margin top / bottom
  pt?: number; pb?: number; px?: number; // padding top / bottom / sides
  radius?: number; shadow?: '' | 'sm' | 'md' | 'lg' | 'glow';
  border?: string; borderW?: number;
  align?: SbAlign; maxW?: number; minH?: number; size?: number;
  anim?: '' | 'fade' | 'up' | 'down' | 'left' | 'right' | 'zoom' | 'flip';
  hover?: '' | 'lift' | 'grow' | 'glow';
  hideD?: boolean; hideM?: boolean;
};
export type SbCol = { heading: string; text: string; image: string; button: string; href: string };
export type SbBox = { icon: string; title: string; text: string; href: string };
type W<T> = T & { style?: SbStyle };
export type SbEl =
  | W<{ t: 'heading'; text: string; level: 2 | 3 | 4; size: number; color: string; align: SbAlign; kicker: string }>
  | W<{ t: 'text'; text: string; html?: string; size: number; color: string; align: SbAlign }>
  | W<{ t: 'image'; src: string; alt: string; width: number; radius: number; align: SbAlign; href: string; caption: string }>
  | W<{ t: 'button'; label: string; href: string; look: 'solid' | 'outline' | 'dark' | 'white'; align: SbAlign; label2: string; href2: string }>
  | W<{ t: 'list'; items: string; icon: 'check' | 'dot' | 'number'; cols: 1 | 2 }>
  | W<{ t: 'boxes'; cols: 2 | 3 | 4; items: SbBox[]; bg: string; color: string; radius: number; align: SbAlign }>
  | W<{ t: 'columns'; cols: 2 | 3 | 4; items: SbCol[]; gap: number; valign: 'top' | 'center' }>
  | W<{ t: 'icon'; icon: string; title: string; text: string; align: SbAlign }>
  | W<{ t: 'quote'; text: string; by: string }>
  | W<{ t: 'video'; url: string }>
  | W<{ t: 'spacer'; h: number }>
  | W<{ t: 'divider'; color: string }>;
export type SbColumn = { style: SbStyle; els: SbEl[] };
export type SbLayout = '1' | '1-1' | '1-2' | '2-1' | '1-3' | '3-1' | '1-1-1' | '1-2-1' | '1-1-1-1';
export type SbRow = { layout: SbLayout; gap: number; valign: 'top' | 'center' | 'bottom' | 'stretch'; reverse: boolean; style: SbStyle; cols: SbColumn[] };
export type SbSection = { v: 2; width: 'narrow' | 'normal' | 'wide' | 'full'; style: SbStyle; rows: SbRow[] };

export const LAYOUTS: { k: SbLayout; label: string; parts: number[] }[] = [
  { k: '1', label: 'One column', parts: [1] },
  { k: '1-1', label: 'Two halves', parts: [1, 1] },
  { k: '1-2', label: 'Small + big', parts: [1, 2] },
  { k: '2-1', label: 'Big + small', parts: [2, 1] },
  { k: '1-3', label: 'Quarter + rest', parts: [1, 3] },
  { k: '3-1', label: 'Rest + quarter', parts: [3, 1] },
  { k: '1-1-1', label: 'Three columns', parts: [1, 1, 1] },
  { k: '1-2-1', label: 'Wide middle', parts: [1, 2, 1] },
  { k: '1-1-1-1', label: 'Four columns', parts: [1, 1, 1, 1] },
];

export const SB_ICONS: Record<string, string> = {
  check: '<path d="m5 12 5 5L20 7"/>',
  shield: '<path d="M12 3 4.5 6v6c0 4.4 3.2 7.9 7.5 9 4.3-1.1 7.5-4.6 7.5-9V6Z"/><path d="m9 12 2 2 4-4"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.5 7.2L4 20.5l1.3-4.7A8 8 0 1 1 21 12Z"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/><path d="m9 15 2 2 4-4"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
  mail: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  building: '<path d="M4 21V5l8-3v19"/><path d="M12 8h8v13"/><path d="M8 8v.01M8 12v.01M8 16v.01M16 12v.01M16 16v.01"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  plane: '<path d="M10 14 3 11l1-2 8 1 5-5a2 2 0 0 1 3 3l-5 5 1 8-2 1-3-7-4 4v3l-2 1-1-4-4-1 1-2h3Z"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
  none: '',
};

const e = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const okCol = (c?: string) => (/^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]{3,20})$/i.test((c || '').trim()) ? (c || '').trim() : '');
const okUrl = (u?: string) => {
  const s = (u || '').trim();
  return /^(\/|#|https?:\/\/|mailto:|tel:)/i.test(s) && !/["<>\s'()]/.test(s) ? s : '';
};
const n = (x: unknown, lo: number, hi: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.max(lo, Math.min(hi, Math.round(x))) : undefined);
const paras = (t: string, style: string) =>
  String(t || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p${style}>${e(p).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>')}</p>`)
    .join('\n');
const icon = (k: string, size = 24) => (SB_ICONS[k] ? `<svg class="blc-ic" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SB_ICONS[k]}</svg>` : '');
const al = (a?: SbAlign) => (a ? `text-align:${a};` : '');
const st = (s: string) => (s ? ` style="${s}"` : '');
const ytId = (u: string) => (/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{6,15})/.exec(u || '') || [])[1] || '';
const btn = (label: string, href: string, kind: string) => (label ? `<a class="sb-btn sb-btn-${kind}" href="${e(okUrl(href) || '#')}">${e(label)}</a>` : '');
const SHADOW: Record<string, string> = {
  sm: '0 8px 20px -14px rgba(20,16,18,.35)',
  md: '0 20px 44px -26px rgba(20,16,18,.45)',
  lg: '0 34px 70px -34px rgba(20,16,18,.6)',
  glow: '0 18px 50px -18px rgba(235,36,51,.55)',
};

/** how light a colour is (0 dark … 1 light), or -1 when it cannot be told */
function light(c: string): number {
  let m = /^#([0-9a-f]{3}|[0-9a-f]{6})([0-9a-f]{2})?$/i.exec(c);
  let r: number, g: number, b: number, a = 1;
  if (m) {
    const h = m[1].length === 3 ? m[1].split('').map((x) => x + x).join('') : m[1];
    [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    if (m[2]) a = parseInt(m[2], 16) / 255;
  } else {
    const q = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i.exec(c);
    if (!q) return c === 'white' ? 1 : c === 'black' ? 0 : -1;
    [r, g, b] = [+q[1], +q[2], +q[3]];
    if (q[4]) a = q[4].endsWith('%') ? parseFloat(q[4]) / 100 : +q[4];
  }
  if (a < 0.5) return -1; // see-through: the colour behind decides
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/** a style as inline CSS + classes */
export function styleOf(s: SbStyle | undefined, isSection = false): { css: string; cls: string[] } {
  if (!s) return { css: '', cls: [] };
  const css: string[] = [];
  const cls: string[] = [];
  const bg = okCol(s.bg);
  const bg2 = okCol(s.bg2);
  const img = okUrl(s.image);
  const ov = (n(s.overlay, 0, 90) || 0) / 100;
  if (img) css.push(`background:${ov ? `linear-gradient(rgba(20,16,18,${ov}),rgba(20,16,18,${ov})),` : ''}url(${img}) center/cover`);
  else if (bg && bg2) css.push(`background:linear-gradient(135deg,${bg},${bg2})`);
  else if (bg) css.push(`background:${bg}`);
  // a part with its own background and no text colours gets readable ones (dark on light, light on dark)
  const L = !img && bg ? light(bg2 ? bg2 : bg) : img ? (ov >= 0.35 ? 0 : -1) : -1;
  const text = okCol(s.text) || (L >= 0 ? (L > 0.6 ? '#4b4245' : '#e9e1e3') : '');
  const head = okCol(s.heading) || (L >= 0 ? (L > 0.6 ? '#141012' : '#ffffff') : '');
  if (text) { css.push(`--sb-text:${text}`); cls.push('sb-has-text'); }
  if (head) { css.push(`--sb-head:${head}`); cls.push('sb-has-head'); }
  if (okCol(s.accent)) { css.push(`--sb-accent:${okCol(s.accent)}`); cls.push('sb-has-accent'); }
  const px = (k: keyof SbStyle, prop: string, lo: number, hi: number) => { const v = n(s[k], lo, hi); if (v !== undefined) css.push(`${prop}:${v}px`); };
  px('mt', 'margin-top', -200, 300);
  px('mb', 'margin-bottom', -200, 300);
  px('pt', 'padding-top', 0, 400);
  px('pb', 'padding-bottom', 0, 400);
  const side = n(s.px, 0, 200);
  if (side !== undefined) css.push(`padding-left:${side}px;padding-right:${side}px`);
  const r = n(s.radius, 0, 200);
  if (r) css.push(`border-radius:${r}px`, 'overflow:hidden');
  if (s.shadow && SHADOW[s.shadow]) css.push(`box-shadow:${SHADOW[s.shadow]}`);
  if (okCol(s.border)) css.push(`border:${n(s.borderW, 1, 20) || 1}px solid ${okCol(s.border)}`);
  if (s.align) { css.push(`text-align:${s.align}`); if (s.align === 'center') cls.push('sb-center'); }
  const mw = n(s.maxW, 100, 2000);
  if (mw && !isSection) css.push(`max-width:${mw}px`, 'margin-left:auto', 'margin-right:auto');
  const mh = n(s.minH, 0, 1400);
  if (mh) css.push(`min-height:${mh}px`);
  const fs = n(s.size, 10, 80);
  if (fs) css.push(`font-size:${fs}px`);
  if (s.anim) cls.push('sb-anim', 'sb-a-' + s.anim);
  if (s.hover) cls.push('sb-h-' + s.hover);
  if (s.hideD) cls.push('sb-hide-d');
  if (s.hideM) cls.push('sb-hide-m');
  if (r && isSection) css.push('margin-left:4vw', 'margin-right:4vw');
  return { css: css.join(';'), cls };
}
const wrapAttrs = (s: SbStyle | undefined, base: string, extra = '') => {
  const o = styleOf(s);
  const cls = [base, ...o.cls].filter(Boolean).join(' ');
  return ` class="${cls}"${st([o.css, extra].filter(Boolean).join(';'))}`;
};

function el(x: SbEl): string {
  switch (x.t) {
    case 'heading': {
      const s = [x.size ? `font-size:${x.size}px` : '', okCol(x.color) ? `color:${okCol(x.color)}` : '', al(x.align), x.align === 'center' ? 'margin-left:auto;margin-right:auto' : ''].filter(Boolean).join(';');
      return (x.kicker ? `<p class="blc-lead"${st(al(x.align))}>${e(x.kicker)}</p>\n` : '') + `<h${x.level}${st(s)}>${e(x.text)}</h${x.level}>`;
    }
    case 'text': {
      if (x.html !== undefined) {
        // written in the visual text editor: kept as written, without scripts or event code
        const safe = String(x.html).replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1>/gi, '').replace(/\son\w+="[^"]*"/gi, '').replace(/javascript:/gi, '');
        const st2 = [x.size ? `font-size:${x.size}px` : '', okCol(x.color) ? `color:${okCol(x.color)}` : '', al(x.align)].filter(Boolean).join(';');
        return `<div class="sb-text"${st(st2)}>${safe}</div>`;
      }
      const s = [x.size ? `font-size:${x.size}px` : '', okCol(x.color) ? `color:${okCol(x.color)}` : '', al(x.align), x.align === 'center' ? 'margin-left:auto;margin-right:auto' : ''].filter(Boolean).join(';');
      return paras(x.text, st(s));
    }
    case 'image': {
      const src = okUrl(x.src) || '/blc/placeholder.svg';
      const img = `<img src="${e(src)}" alt="${e(x.alt)}" loading="lazy" style="width:${Math.min(100, Math.max(10, x.width || 100))}%;border-radius:${x.radius || 0}px">`;
      const body = okUrl(x.href) ? `<a href="${e(okUrl(x.href))}">${img}</a>` : img;
      return `<figure class="sb-img"${st(al(x.align || 'center'))}>${body}${x.caption ? `<figcaption>${e(x.caption)}</figcaption>` : ''}</figure>`;
    }
    case 'button': {
      const look = x.look || 'solid';
      return `<div class="sb-btns"${st(x.align ? `justify-content:${x.align === 'center' ? 'center' : x.align === 'right' ? 'flex-end' : 'flex-start'}` : '')}>${btn(x.label, x.href, look)}${btn(x.label2, x.href2, look === 'solid' ? 'outline' : 'solid')}</div>`;
    }
    case 'list': {
      const items = String(x.items || '').split('\n').map((s) => s.trim()).filter(Boolean);
      const tag = x.icon === 'number' ? 'ol' : 'ul';
      return `<${tag} class="sb-list sb-list-${x.icon}${x.cols === 2 ? ' sb-list-2' : ''}">${items.map((i) => `<li>${e(i)}</li>`).join('')}</${tag}>`;
    }
    case 'boxes': {
      const s = [okCol(x.bg) ? `background:${okCol(x.bg)}` : '', okCol(x.color) ? `color:${okCol(x.color)}` : '', x.radius ? `border-radius:${x.radius}px` : '', al(x.align)].filter(Boolean).join(';');
      return `<div class="sb-boxes sb-c${x.cols}">${x.items
        .map((b) => {
          const inner = `${b.icon && b.icon !== 'none' ? `<div class="blc-card-ic"${st(x.align === 'center' ? 'margin-left:auto;margin-right:auto' : '')}>${icon(b.icon)}</div>` : ''}${b.title ? `<h3>${e(b.title)}</h3>` : ''}${paras(b.text, '')}`;
          return okUrl(b.href) ? `<a class="blc-card sb-box" href="${e(okUrl(b.href))}"${st(s)}>${inner}</a>` : `<div class="blc-card sb-box"${st(s)}>${inner}</div>`;
        })
        .join('')}</div>`;
    }
    case 'columns':
      return `<div class="sb-cols sb-c${x.cols}" style="gap:${x.gap || 28}px;align-items:${x.valign === 'center' ? 'center' : 'start'}">${x.items
        .map((c) => `<div class="sb-col">${okUrl(c.image) ? `<img src="${e(okUrl(c.image))}" alt="" loading="lazy">` : ''}${c.heading ? `<h3>${e(c.heading)}</h3>` : ''}${paras(c.text, '')}${c.button ? `<div class="sb-btns">${btn(c.button, c.href, 'solid')}</div>` : ''}</div>`)
        .join('')}</div>`;
    case 'icon':
      return `<div class="sb-iconbox"${st(al(x.align))}><span class="blc-card-ic"${st(x.align === 'center' ? 'margin-left:auto;margin-right:auto' : x.align === 'right' ? 'margin-left:auto' : '')}>${icon(x.icon)}</span>${x.title ? `<h3>${e(x.title)}</h3>` : ''}${paras(x.text, '')}</div>`;
    case 'quote':
      return `<blockquote class="sb-quote"><p>${e(x.text)}</p>${x.by ? `<cite>${e(x.by)}</cite>` : ''}</blockquote>`;
    case 'video': {
      const id = ytId(x.url);
      return id ? `<div class="sb-video"><iframe src="https://www.youtube-nocookie.com/embed/${e(id)}" title="Video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>` : '';
    }
    case 'spacer':
      return `<div class="sb-space" style="height:${Math.max(4, Math.min(240, x.h || 32))}px" aria-hidden="true"></div>`;
    case 'divider':
      return `<hr class="sb-line"${st(okCol(x.color) ? `border-color:${okCol(x.color)}` : '')}>`;
  }
  return '';
}

/** older builder sections (one list of rows) become one row with one column */
export function upgrade(s: unknown): SbSection {
  const o = (s || {}) as Record<string, unknown>;
  if (o.v === 2 && Array.isArray(o.rows)) return o as unknown as SbSection;
  const old = o as { bg?: string; bg2?: string; image?: string; overlay?: number; text?: string; heading?: string; accent?: string; pad?: number; width?: string; align?: SbAlign; radius?: number; els?: SbEl[] };
  return {
    v: 2,
    width: old.width === 'narrow' || old.width === 'wide' ? old.width : 'normal',
    style: { bg: old.bg, bg2: old.bg2, image: old.image, overlay: old.overlay, text: old.text, heading: old.heading, accent: old.accent, pt: old.pad, pb: old.pad, align: old.align, radius: old.radius },
    rows: [{ layout: '1', gap: 28, valign: 'top', reverse: false, style: {}, cols: [{ style: {}, els: (old.els || []).map((x) => (x.t === 'button' && !(x as { look?: string }).look ? { ...x, look: ((x as unknown as { style?: string }).style as 'solid') || 'solid', style: undefined } : x)) as SbEl[] }] }],
  };
}

const enc = (s: SbSection) => {
  try {
    return encodeURIComponent(JSON.stringify(s));
  } catch {
    return '';
  }
};
/** the builder description kept in a section's HTML (or null) */
export function readSpec(html: string): SbSection | null {
  const m = /\sdata-sb="([^"]*)"/.exec(html || '');
  if (!m) return null;
  try {
    return upgrade(JSON.parse(decodeURIComponent(m[1])));
  } catch {
    return null;
  }
}

/** The section as HTML in the website's design. With ids, every part carries data-sbk (the builder's preview uses it to select a part by clicking it). */
export function sectionHtml(input: SbSection, opts: { ids?: boolean; spec?: boolean } = {}): string {
  const s = upgrade(input);
  const id = (k: string) => (opts.ids ? ` data-sbk="${k}"` : '');
  const so = styleOf(s.style, true);
  const cls = ['blc-sec', 'sb-sec', ...so.cls].join(' ');
  const w = s.width === 'narrow' ? 'max-width:820px' : s.width === 'wide' ? 'max-width:1440px' : s.width === 'full' ? 'max-width:none' : '';
  const rows = s.rows
    .map((r, ri) => {
      const parts = (LAYOUTS.find((l) => l.k === r.layout) || LAYOUTS[0]).parts;
      const tpl = parts.map((p) => `${p}fr`).join(' ');
      const ro = styleOf(r.style);
      const rowCls = ['sb-row', r.reverse ? 'sb-rev' : '', parts.length > 1 ? 'sb-multi' : '', ...ro.cls].filter(Boolean).join(' ');
      const rowCss = [`--sb-cols:${tpl}`, `gap:${n(r.gap, 0, 160) ?? 28}px`, `align-items:${r.valign === 'center' ? 'center' : r.valign === 'bottom' ? 'end' : r.valign === 'stretch' ? 'stretch' : 'start'}`, ro.css].filter(Boolean).join(';');
      const cols = parts
        .map((_, ci) => {
          const c = r.cols[ci] || { style: {}, els: [] };
          const inner = c.els
            .map((x, wi) => {
              const html = el(x);
              if (!html) return '';
              const k = `r${ri}c${ci}w${wi}`;
              const has = x.style && Object.values(x.style).some((v) => v !== undefined && v !== '' && v !== false);
              return has || opts.ids ? `<div${wrapAttrs(x.style, 'sb-w')}${id(k)}>${html}</div>` : html;
            })
            .join('\n');
          return `<div${wrapAttrs(c.style, 'sb-colw')}${id(`r${ri}c${ci}`)}>${inner || (opts.ids ? '<p class="sb-empty">Empty column: add a widget</p>' : '')}</div>`;
        })
        .join('');
      return `<div class="${rowCls}"${st(rowCss)}${id(`r${ri}`)}>${cols}</div>`;
    })
    .join('\n');
  const spec = opts.spec === false ? '' : ` data-sb="${enc(s)}"`;
  return `<section class="${cls}"${st(so.css)}${spec}${id('s')}><div class="blc-wrap"${st(w)}>\n${rows}\n</div></section>`;
}

/** a new widget of each kind, with example words */
export function newEl(t: SbEl['t']): SbEl {
  switch (t) {
    case 'heading': return { t, text: 'Your heading here', level: 2, size: 0, color: '', align: '', kicker: '' };
    case 'text': return { t, text: '', html: '<p>Write your text here. Use the buttons above for <b>bold</b>, lists, links and colours.</p>', size: 0, color: '', align: '' };
    case 'image': return { t, src: '', alt: '', width: 100, radius: 22, align: 'center', href: '', caption: '' };
    case 'button': return { t, label: 'Apply now', href: '/contact-us/', look: 'solid', align: '', label2: '', href2: '' };
    case 'list': return { t, items: 'First point\nSecond point\nThird point', icon: 'check', cols: 1 };
    case 'boxes': return { t, cols: 3, bg: '', color: '', radius: 0, align: '', items: [
      { icon: 'shield', title: 'First point', text: 'Two lines that explain this point in plain words.', href: '' },
      { icon: 'bolt', title: 'Second point', text: 'Two lines that explain this point in plain words.', href: '' },
      { icon: 'chat', title: 'Third point', text: 'Two lines that explain this point in plain words.', href: '' },
    ] };
    case 'columns': return { t, cols: 2, gap: 28, valign: 'top', items: [
      { heading: 'Left column', text: 'Text of the first column.', image: '', button: '', href: '' },
      { heading: 'Right column', text: 'Text of the second column.', image: '', button: '', href: '' },
    ] };
    case 'icon': return { t, icon: 'shield', title: 'Fully licensed', text: 'One short line about this point.', align: '' };
    case 'quote': return { t, text: 'A short quote or a client’s words.', by: 'Name, company' };
    case 'video': return { t, url: '' };
    case 'spacer': return { t, h: 32 };
    case 'divider': return { t, color: '' };
  }
}
export const newRow = (layout: SbLayout = '1'): SbRow => {
  const parts = (LAYOUTS.find((l) => l.k === layout) || LAYOUTS[0]).parts;
  return { layout, gap: 28, valign: 'top', reverse: false, style: {}, cols: parts.map((_, i) => ({ style: {}, els: i === 0 ? [newEl('heading'), newEl('text')] : [newEl('image')] })) };
};
export const newSection = (layout: SbLayout = '1'): SbSection => ({ v: 2, width: 'normal', style: { bg: '#ffffff', pt: 80, pb: 80 }, rows: [newRow(layout)] });
