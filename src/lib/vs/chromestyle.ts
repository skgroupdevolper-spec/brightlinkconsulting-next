// Admin → Header & footer style: colours, logo size, top bar and footer blocks of every page.
// Saved as the setting "chromestyle"; turned into one small stylesheet put in every page. Empty = the website's own.

export type ChromeStyle = {
  header: {
    bg: string; text: string; hover: string; hoverBg: string; btnBg: string; btnText: string; logoH: string; topbar: boolean; topBg: string; topText: string;
    /* more: menu word size and weight, bar shape, border, shadow, button shape, phone ☰ button, sticky */
    size?: string; weight?: string; radius?: string; border?: string; shadow?: boolean; btnRadius?: string; burgerBg?: string; burgerText?: string; sticky?: boolean; apply?: boolean;
  };
  footer: {
    bg: string; bg2: string; text: string; heading: string; link: string; linkHover: string; accent: string; show: Record<string, boolean>;
    /* more: text sizes, space, cards, lines, image behind */
    size?: string; headSize?: string; linkSize?: string; pad?: string; cardBg?: string; cardText?: string; line?: string; radius?: string; image?: string; align?: string;
  };
};
export const FOOTER_BLOCKS: { key: string; label: string; sel: string }[] = [
  { key: 'referral', label: 'Referral programme banner', sel: 'footer .bl-fref' },
  { key: 'newsletter', label: 'Newsletter sign-up', sel: 'footer div:has(> div > h2):has(input[type="email"]):not(:has(.bl-fgrid)):not(:has(.bl-fref))' },
  { key: 'columns', label: 'Logo and link columns', sel: 'footer .bl-fgrid' },
  { key: 'services', label: 'All our services', sel: 'footer .bl-fall' },
  { key: 'visit', label: 'Office address and business hours', sel: 'footer .bl-fvisit' },
  { key: 'contact', label: 'Call, email and visit cards', sel: 'footer div:has(> .bl-fcard)' },
  { key: 'portals', label: 'Official portals', sel: 'footer div:has(> .bl-portal)' },
  { key: 'payments', label: 'Payment logos', sel: 'footer div:has(> .bl-pay)' },
  { key: 'legal', label: 'Legal text', sel: 'footer .bl-flegal' },
];
export const defaultChromeStyle: ChromeStyle = {
  header: { bg: '', text: '', hover: '', hoverBg: '', btnBg: '', btnText: '', logoH: '', topbar: true, topBg: '', topText: '', size: '', weight: '', radius: '', border: '', shadow: true, btnRadius: '', burgerBg: '', burgerText: '', sticky: true, apply: true },
  footer: { bg: '', bg2: '', text: '', heading: '', link: '', linkHover: '', accent: '', show: Object.fromEntries(FOOTER_BLOCKS.map((b) => [b.key, true])), size: '', headSize: '', linkSize: '', pad: '', cardBg: '', cardText: '', line: '', radius: '', image: '', align: '' },
};

const COLOR = /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]{3,20})$/i;
const col = (v: unknown) => {
  const s = String(v ?? '').trim();
  return COLOR.test(s) ? s : '';
};

/** Cleans what the admin sent */
export function cleanChromeStyle(v: unknown): ChromeStyle {
  const s = (v || {}) as ChromeStyle;
  const h = (s.header || {}) as ChromeStyle['header'];
  const f = (s.footer || {}) as ChromeStyle['footer'];
  const logo = Math.round(Number(h.logoH) || 0);
  const num = (x: unknown, lo: number, hi: number) => { const n = Math.round(Number(x)); return x !== '' && x != null && Number.isFinite(n) && n >= lo && n <= hi ? String(n) : ''; };
  const img = (x: unknown) => { const u = String(x ?? '').trim(); return /^(\/|https:\/\/)[^"'()<>\s]+$/.test(u) ? u : ''; };
  return {
    header: {
      bg: col(h.bg), text: col(h.text), hover: col(h.hover), hoverBg: col(h.hoverBg), btnBg: col(h.btnBg), btnText: col(h.btnText),
      logoH: logo >= 20 && logo <= 120 ? String(logo) : '', topbar: h.topbar !== false, topBg: col(h.topBg), topText: col(h.topText),
      size: num(h.size, 11, 24), weight: ['400', '500', '600', '700', '800', '900'].includes(String(h.weight)) ? String(h.weight) : '', radius: num(h.radius, 0, 60),
      border: col(h.border), shadow: h.shadow !== false, btnRadius: num(h.btnRadius, 0, 60), burgerBg: col(h.burgerBg), burgerText: col(h.burgerText), sticky: h.sticky !== false, apply: h.apply !== false,
    },
    footer: {
      bg: col(f.bg), bg2: col(f.bg2), text: col(f.text), heading: col(f.heading), link: col(f.link), linkHover: col(f.linkHover), accent: col(f.accent),
      show: Object.fromEntries(FOOTER_BLOCKS.map((b) => [b.key, f.show?.[b.key] !== false])),
      size: num(f.size, 11, 22), headSize: num(f.headSize, 12, 40), linkSize: num(f.linkSize, 11, 22), pad: num(f.pad, 0, 200), cardBg: col(f.cardBg), cardText: col(f.cardText),
      line: col(f.line), radius: num(f.radius, 0, 40), image: img(f.image), align: f.align === 'center' ? 'center' : '',
    },
  };
}

/** The stylesheet for the saved choices ('' when nothing is set) */
export function chromeCss(st: ChromeStyle | null | undefined): string {
  if (!st) return '';
  const s = cleanChromeStyle(st);
  const h = s.header;
  const f = s.footer;
  const r: string[] = [];
  const I = '!important';
  if (h.bg) r.push(`html body header>nav:not(#a){background:${h.bg}${I}}`);
  if (h.text) r.push(`html body header .bl-nav.nv2 .nv-dd>a:not(#a){color:${h.text}${I}}`);
  if (h.hover || h.hoverBg)
    r.push(`html body header .bl-nav.nv2 .nv-dd:is(:hover,.nv-cur,.nv-hold:not(.nv-mute))>a:not(#a):not(#b){${h.hover ? `color:${h.hover}${I};` : ''}${h.hoverBg ? `background:${h.hoverBg}${I};` : ''}}`);
  if (h.btnBg || h.btnText) r.push(`html body header a.hd-apply:not(#a):not(#b){${h.btnBg ? `background:${h.btnBg}${I};` : ''}${h.btnText ? `color:${h.btnText}${I};` : ''}}`);
  if (h.logoH) r.push(`html body header .blc-logo img:not(#a){height:${h.logoH}px${I};width:auto${I}}`);
  if (!h.topbar) r.push(`html body div:has(> .tb-in){display:none${I}}`);
  if (h.topBg) r.push(`html body div:has(> .tb-in){background:${h.topBg}${I}}`);
  if (h.topText) r.push(`html body div:has(> .tb-in),html body .tb-in a:not(.tb-book){color:${h.topText}${I}}`);
  if (f.bg) r.push(`html body footer:not(#a){background:${f.bg2 ? `linear-gradient(160deg,${f.bg},${f.bg2})` : f.bg}${I}}`);
  if (f.text) r.push(`html body footer:not(#a),html body footer p,html body footer span{color:${f.text}${I}}`);
  if (f.heading) r.push(`html body footer:not(#a) :is(h2,h3,h4){color:${f.heading}${I}}`);
  if (f.link) r.push(`html body footer:not(#a) a.bl-flink{color:${f.link}${I}}`);
  if (f.linkHover) r.push(`html body footer:not(#a) a.bl-flink:hover{color:${f.linkHover}${I}}`);
  if (f.accent) r.push(`html body footer:not(#a) :is(.bl-fref-btn,button[type="submit"]){background:${f.accent}${I}}html body footer:not(#a) a.bl-flink::before{background:${f.accent}${I}}`);
  // header: more
  if (h.size) r.push(`html body header .bl-nav.nv2 .nv-dd>a:not(#a){font-size:${h.size}px${I}}`);
  if (h.weight) r.push(`html body header .bl-nav.nv2 .nv-dd>a:not(#a){font-weight:${h.weight}${I}}`);
  if (h.radius) r.push(`html body header>nav:not(#a){border-radius:${h.radius}px${I}}`);
  if (h.border) r.push(`html body header>nav:not(#a){border-color:${h.border}${I}}`);
  if (h.shadow === false) r.push(`html body header>nav:not(#a){box-shadow:none${I}}`);
  if (h.btnRadius) r.push(`html body header a.hd-apply:not(#a):not(#b){border-radius:${h.btnRadius}px${I}}`);
  if (h.apply === false) r.push(`html body header a.hd-apply:not(#a):not(#b){display:none${I}}`);
  if (h.burgerBg || h.burgerText) r.push(`html body header .bl-burger:not(#a){${h.burgerBg ? `background:${h.burgerBg}${I};` : ''}${h.burgerText ? `color:${h.burgerText}${I};` : ''}}`);
  if (h.sticky === false) r.push(`html body header:not(#a){position:relative${I}}`);
  // footer: more
  if (f.image) r.push(`html body footer:not(#a){background-image:linear-gradient(rgba(20,16,18,.82),rgba(20,16,18,.9)),url("${f.image}")${I};background-size:cover${I};background-position:center${I}}`);
  if (f.size) r.push(`html body footer:not(#a) :is(p,li,span):not(.bl-fall-ic){font-size:${f.size}px${I}}`);
  if (f.headSize) r.push(`html body footer:not(#a) :is(h2,h3,h4){font-size:${f.headSize}px${I}}`);
  if (f.linkSize) r.push(`html body footer:not(#a) a.bl-flink{font-size:${f.linkSize}px${I}}`);
  if (f.pad) r.push(`html body footer:not(#a){padding-top:${f.pad}px${I};padding-bottom:${f.pad}px${I}}`);
  if (f.cardBg || f.cardText) r.push(`html body footer:not(#a) :is(.bl-fcard,.bl-fvisit,.bl-fref-in){${f.cardBg ? `background:${f.cardBg}${I};` : ''}${f.cardText ? `color:${f.cardText}${I};` : ''}}`);
  if (f.radius) r.push(`html body footer:not(#a) :is(.bl-fcard,.bl-fvisit,.bl-fref-in,.bl-portal,.bl-pay){border-radius:${f.radius}px${I}}`);
  if (f.line) r.push(`html body footer:not(#a) *{border-color:${f.line}${I}}`);
  if (f.align) r.push(`html body footer:not(#a) .bl-fgrid,html body footer:not(#a) .bl-flegal{text-align:center${I}}`);
  for (const b of FOOTER_BLOCKS) if (f.show[b.key] === false) r.push(`html body ${b.sel}{display:none${I}}`);
  return r.join('\n');
}

/** The page with the stylesheet (nothing changes when nothing is set) */
export function withChromeStyle(page: string, st: ChromeStyle | null | undefined): string {
  const css = chromeCss(st);
  if (!css) return page;
  const tag = `<style id="bl-chrome-style">${css.replace(/</g, '')}</style>`;
  return page.includes('</head>') ? page.replace('</head>', tag + '</head>') : tag + page;
}
