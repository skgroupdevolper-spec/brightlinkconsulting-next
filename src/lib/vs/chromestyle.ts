// Admin → Header & footer style: colours, logo size, top bar and footer blocks of every page.
// Saved as the setting "chromestyle"; turned into one small stylesheet put in every page. Empty = the website's own.

export type ChromeStyle = {
  header: { bg: string; text: string; hover: string; hoverBg: string; btnBg: string; btnText: string; logoH: string; topbar: boolean; topBg: string; topText: string };
  footer: { bg: string; bg2: string; text: string; heading: string; link: string; linkHover: string; accent: string; show: Record<string, boolean> };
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
  header: { bg: '', text: '', hover: '', hoverBg: '', btnBg: '', btnText: '', logoH: '', topbar: true, topBg: '', topText: '' },
  footer: { bg: '', bg2: '', text: '', heading: '', link: '', linkHover: '', accent: '', show: Object.fromEntries(FOOTER_BLOCKS.map((b) => [b.key, true])) },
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
  return {
    header: {
      bg: col(h.bg), text: col(h.text), hover: col(h.hover), hoverBg: col(h.hoverBg), btnBg: col(h.btnBg), btnText: col(h.btnText),
      logoH: logo >= 20 && logo <= 120 ? String(logo) : '', topbar: h.topbar !== false, topBg: col(h.topBg), topText: col(h.topText),
    },
    footer: {
      bg: col(f.bg), bg2: col(f.bg2), text: col(f.text), heading: col(f.heading), link: col(f.link), linkHover: col(f.linkHover), accent: col(f.accent),
      show: Object.fromEntries(FOOTER_BLOCKS.map((b) => [b.key, f.show?.[b.key] !== false])),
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
