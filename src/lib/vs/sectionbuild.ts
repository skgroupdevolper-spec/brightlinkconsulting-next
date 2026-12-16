// Admin → Pages → Add a section → "Build your own": a section made of rows (heading, text, picture, button,
// list, boxes, columns, quote, video, space, line) with its own background and style. Turned into plain HTML
// in the website's own design; afterwards every word and picture can still be changed in the visual editor.

export type SbAlign = '' | 'left' | 'center' | 'right';
export type SbCol = { heading: string; text: string; image: string; button: string; href: string };
export type SbBox = { icon: string; title: string; text: string; href: string };
export type SbEl =
  | { t: 'heading'; text: string; level: 2 | 3 | 4; size: number; color: string; align: SbAlign; kicker: string }
  | { t: 'text'; text: string; size: number; color: string; align: SbAlign }
  | { t: 'image'; src: string; alt: string; width: number; radius: number; align: SbAlign; href: string; caption: string }
  | { t: 'button'; label: string; href: string; style: 'solid' | 'outline' | 'dark' | 'white'; align: SbAlign; label2: string; href2: string }
  | { t: 'list'; items: string; icon: 'check' | 'dot' | 'number'; cols: 1 | 2 }
  | { t: 'boxes'; cols: 2 | 3 | 4; items: SbBox[]; bg: string; color: string; radius: number; align: SbAlign }
  | { t: 'columns'; cols: 2 | 3 | 4; items: SbCol[]; gap: number; valign: 'top' | 'center' }
  | { t: 'quote'; text: string; by: string }
  | { t: 'video'; url: string }
  | { t: 'spacer'; h: number }
  | { t: 'divider'; color: string };
export type SbSection = {
  bg: string;
  bg2: string;
  image: string;
  overlay: number; // 0–90 (% darkening over the picture)
  text: string;
  heading: string;
  accent: string;
  pad: number; // space at top and bottom (px)
  width: 'narrow' | 'normal' | 'wide';
  align: SbAlign;
  radius: number; // rounded section (inset card) when > 0
  els: SbEl[];
};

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
  none: '',
};

const e = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const okCol = (c: string) => (/^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]{3,20})$/i.test((c || '').trim()) ? c.trim() : '');
const okUrl = (u: string) => {
  const s = (u || '').trim();
  return /^(\/|#|https?:\/\/|mailto:|tel:)/i.test(s) && !/["<>\s]/.test(s) ? s : '';
};
/** text with line breaks: an empty line starts a new paragraph; **bold** words */
const paras = (t: string, style: string) =>
  String(t || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p${style}>${e(p).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>')}</p>`)
    .join('\n');
const icon = (n: string) => (SB_ICONS[n] ? `<svg class="blc-ic" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SB_ICONS[n]}</svg>` : '');
const al = (a: SbAlign) => (a ? `text-align:${a};` : '');
const st = (s: string) => (s ? ` style="${s}"` : '');
const ytId = (u: string) => (/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{6,15})/.exec(u || '') || [])[1] || '';
const btn = (label: string, href: string, kind: string) => (label ? `<a class="sb-btn sb-btn-${kind}" href="${e(okUrl(href) || '#')}">${e(label)}</a>` : '');

function el(x: SbEl): string {
  switch (x.t) {
    case 'heading': {
      const s = [x.size ? `font-size:${x.size}px` : '', okCol(x.color) ? `color:${okCol(x.color)}` : '', al(x.align), x.align === 'center' ? 'margin-left:auto;margin-right:auto' : ''].filter(Boolean).join(';');
      return (x.kicker ? `<p class="blc-lead"${st(al(x.align))}>${e(x.kicker)}</p>\n` : '') + `<h${x.level}${st(s)}>${e(x.text)}</h${x.level}>`;
    }
    case 'text': {
      const s = [x.size ? `font-size:${x.size}px` : '', okCol(x.color) ? `color:${okCol(x.color)}` : '', al(x.align), x.align === 'center' ? 'margin-left:auto;margin-right:auto' : ''].filter(Boolean).join(';');
      return paras(x.text, st(s));
    }
    case 'image': {
      const src = okUrl(x.src) || '/blc/placeholder.svg';
      const img = `<img src="${e(src)}" alt="${e(x.alt)}" loading="lazy" style="width:${Math.min(100, Math.max(10, x.width || 100))}%;border-radius:${x.radius || 0}px">`;
      const body = okUrl(x.href) ? `<a href="${e(okUrl(x.href))}">${img}</a>` : img;
      return `<figure class="sb-img"${st(al(x.align || 'center'))}>${body}${x.caption ? `<figcaption>${e(x.caption)}</figcaption>` : ''}</figure>`;
    }
    case 'button':
      return `<div class="sb-btns"${st(x.align ? `justify-content:${x.align === 'center' ? 'center' : x.align === 'right' ? 'flex-end' : 'flex-start'}` : '')}>${btn(x.label, x.href, x.style)}${btn(x.label2, x.href2, x.style === 'solid' ? 'outline' : 'solid')}</div>`;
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
        .map(
          (c) =>
            `<div class="sb-col">${okUrl(c.image) ? `<img src="${e(okUrl(c.image))}" alt="" loading="lazy">` : ''}${c.heading ? `<h3>${e(c.heading)}</h3>` : ''}${paras(c.text, '')}${c.button ? `<div class="sb-btns">${btn(c.button, c.href, 'solid')}</div>` : ''}</div>`,
        )
        .join('')}</div>`;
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

/** The section as HTML in the website's design */
export function sectionHtml(s: SbSection): string {
  const bg = okCol(s.bg);
  const bg2 = okCol(s.bg2);
  const img = okUrl(s.image);
  const ov = Math.max(0, Math.min(90, s.overlay || 0)) / 100;
  const layers: string[] = [];
  if (img) layers.push(`${ov ? `linear-gradient(rgba(20,16,18,${ov}),rgba(20,16,18,${ov})),` : ''}url('${img}') center/cover`);
  else if (bg && bg2) layers.push(`linear-gradient(135deg,${bg},${bg2})`);
  else if (bg) layers.push(bg);
  const vars = [
    layers.length ? `background:${layers[0]}` : '',
    okCol(s.text) ? `--sb-text:${okCol(s.text)}` : '',
    okCol(s.heading) ? `--sb-head:${okCol(s.heading)}` : '',
    okCol(s.accent) ? `--sb-accent:${okCol(s.accent)}` : '',
    s.pad || s.pad === 0 ? `padding-top:${s.pad}px;padding-bottom:${s.pad}px` : '',
    s.radius ? `border-radius:${s.radius}px;margin:18px 4vw` : '',
  ].filter(Boolean).join(';');
  const w = s.width === 'narrow' ? 'max-width:820px' : s.width === 'wide' ? 'max-width:1440px' : '';
  const inner = [w, al(s.align)].filter(Boolean).join(';');
  const cls = ['blc-sec', 'sb-sec', okCol(s.text) ? 'sb-has-text' : '', okCol(s.heading) ? 'sb-has-head' : '', okCol(s.accent) ? 'sb-has-accent' : '', s.align === 'center' ? 'sb-center' : ''].filter(Boolean).join(' ');
  return `<section class="${cls}"${st(vars)}><div class="blc-wrap"${st(inner)}>\n${s.els.map(el).filter(Boolean).join('\n')}\n</div></section>`;
}

/** a new row of each kind, with example words */
export function newEl(t: SbEl['t']): SbEl {
  switch (t) {
    case 'heading': return { t, text: 'Your heading here', level: 2, size: 0, color: '', align: '', kicker: '' };
    case 'text': return { t, text: 'Write your text here. An empty line starts a new paragraph, and **two stars** make words bold.', size: 0, color: '', align: '' };
    case 'image': return { t, src: '', alt: '', width: 100, radius: 22, align: 'center', href: '', caption: '' };
    case 'button': return { t, label: 'Apply now', href: '/contact-us/', style: 'solid', align: '', label2: '', href2: '' };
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
    case 'quote': return { t, text: 'A short quote or a client’s words.', by: 'Name, company' };
    case 'video': return { t, url: '' };
    case 'spacer': return { t, h: 32 };
    case 'divider': return { t, color: '' };
  }
}

export const newSection = (): SbSection => ({ bg: '#ffffff', bg2: '', image: '', overlay: 55, text: '', heading: '', accent: '', pad: 80, width: 'normal', align: '', radius: 0, els: [newEl('heading'), newEl('text')] });
