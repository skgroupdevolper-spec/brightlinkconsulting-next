// The website footer (light: white and soft red). One function builds it for the build script and for the
// running site, so the footer edited in Admin → Footer looks exactly like the built one.
const e = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function footerHtml(f, icons) {
  const ic = (n, size = 20) =>
    `<svg class="blc-ic" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(icons && (icons[n] || icons.star)) || ''}</svg>`;
  const ext = (h) => /^https?:/i.test(h || '');
  const a = (l, cls) => `<a class="${cls}" href="${e(l.href)}"${ext(l.href) ? ' target="_blank" rel="noopener"' : ''}>${e(l.label)}</a>`;
  const cols = (f.columns || [])
    .filter((c) => c && c.title)
    .map((c) => `<div class="bf-col"><h3>${e(c.title)}</h3><ul>${(c.links || []).filter((l) => l && l.label).map((l) => `<li>${a(l, 'bf-link')}</li>`).join('')}</ul></div>`)
    .join('');
  const soc = (f.socials || [])
    .filter((s) => s && s.href)
    .map((s) => `<a class="bf-soc" href="${e(s.href)}" aria-label="${e(s.label)}" target="_blank" rel="noopener">${s.svg || e((s.label || '?').slice(0, 1))}</a>`)
    .join('');
  const contacts = (f.contacts || [])
    .filter((c) => c && c.value)
    .map((c) => `<a class="bf-card" href="${e(c.href)}"${ext(c.href) ? ' target="_blank" rel="noopener"' : ''}><span class="bf-card-ic">${ic(c.icon || 'phone', 20)}</span><span><small>${e(c.kicker)}</small><b>${e(c.value)}</b></span></a>`)
    .join('');
  const texts = (f.texts || [])
    .filter((t) => t && (t.title || t.text))
    .map((t) => `<div class="bf-text">${t.title ? `<h3>${e(t.title)}</h3>` : ''}${String(t.text || '').split(/\n{2,}/).filter(Boolean).map((p) => `<p>${e(p).replace(/\n/g, '<br>')}</p>`).join('')}${t.button && t.button.label ? `<a class="bf-btn" href="${e(t.button.href)}"${ext(t.button.href) ? ' target="_blank" rel="noopener"' : ''}>${e(t.button.label)} ${ic('arrow', 16)}</a>` : ''}</div>`)
    .join('');
  const chips = (list) => (list || []).filter(Boolean).map((x) => `<span class="bf-chip">${e(x)}</span>`).join('');
  const legal = (f.legal || []).filter((l) => l && l.label).map((l) => a(l, 'bf-link')).join('');
  const b1 = f.ctaButton && f.ctaButton.label ? `<a class="bf-btn" href="${e(f.ctaButton.href)}">${e(f.ctaButton.label)} ${ic('arrow', 16)}</a>` : '';
  const b2 = f.ctaButton2 && f.ctaButton2.label ? `<a class="bf-btn bf-btn-2" href="${e(f.ctaButton2.href)}"${ext(f.ctaButton2.href) ? ' target="_blank" rel="noopener"' : ''}>${e(f.ctaButton2.label)}</a>` : '';
  return (
    `<footer class="bf">` +
    `<div class="bf-in">` +
    (f.ctaTitle ? `<div class="bf-cta"><div><h2>${e(f.ctaTitle)}</h2><p>${e(f.ctaText)}</p></div><div class="bf-cta-b">${b1}${b2}</div></div>` : '') +
    `<div class="bf-grid">` +
    `<div class="bf-brand"><a class="bf-logo" href="/"><img src="${e(f.logo)}" alt="Brightlink Consulting" width="768" height="193" loading="lazy"></a>` +
    `<p>${e(f.about)}</p>` +
    `<div class="bf-badges">${f.rating ? `<span class="bf-badge"><b class="bf-g">G</b><b>${e(f.rating)}</b><span class="bf-stars" aria-hidden="true">★★★★★</span><span>${e(f.ratingText)}</span></span>` : ''}${f.licence ? `<span class="bf-badge">${ic('shield', 16)}<b>${e(f.licence)}</b></span>` : ''}</div>` +
    (soc ? `<div class="bf-socs">${soc}</div>` : '') +
    `</div>${cols}</div>` +
    (contacts ? `<div class="bf-cards">${contacts}</div>` : '') +
    (texts ? `<div class="bf-texts">${texts}</div>` : '') +
    `<div class="bf-row">` +
    (f.news === false ? '' : `<div class="bf-news"><h3>${e(f.newsTitle)}</h3><p>${e(f.newsText)}</p><form class="bf-form" aria-label="Newsletter"><input type="email" placeholder="Your email address" aria-label="Email address"><a href="#subscribe" class="bf-sub">Subscribe</a></form></div>`) +
    `<div class="bf-chips">${(f.portals || []).length ? `<div><small>Official portals</small><div>${chips(f.portals)}</div></div>` : ''}${(f.payments || []).length ? `<div><small>We accept</small><div>${chips(f.payments)}</div></div>` : ''}</div>` +
    `</div>` +
    `<div class="bf-bottom"><span>${e(f.copyright)}</span><nav class="bf-legal" aria-label="Legal">${legal}</nav><a href="#top" class="bf-top" aria-label="Back to top"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></a></div>` +
    (f.disclaimer ? `<p class="bf-disc">${e(f.disclaimer)}</p>` : '') +
    `</div></footer>`
  );
}

/** every footer on the page (the page itself and the template copy) becomes the given footer */
export function applyFooter(html, footer) {
  return html.replace(/<footer\b[\s\S]*?<\/footer>/g, () => footer);
}
