"""Builds the English website (site/public/en/<address>/index.html) in the new design:
- the 8 main pages from the design template (content/template/views)
- every page and post of brightlinkconsulting.ae (content/wp) in the same design, at the same address
- the blog list (/articles/), the category pages (/category/<slug>/), the sitemap
Run: python3 scripts/build-site/build.py"""
import html as H
import json
import math
import os
import re
import shutil
import sys
from datetime import datetime

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wpclean import convert, esc, attr, local_url, first_h1, parse, clean_text  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'site/public')
EN = os.path.join(OUT, 'en')
WP = os.path.join(ROOT, 'content/wp')
TPL = os.path.join(ROOT, 'content/template')
SITE_URL = 'https://brightlinkconsulting.ae'
ASSETS_V = '2'

head = json.load(open(os.path.join(TPL, 'head.json')))
views = {v: json.load(open(os.path.join(TPL, 'views', v + '.json'))) for v in ['home', 'about', 'services', 'golden', 'setup', 'visas', 'blog', 'contact']}
pages = json.load(open(os.path.join(WP, 'pages.json')))
posts = json.load(open(os.path.join(WP, 'posts.json')))
cats = json.load(open(os.path.join(WP, 'categories.json')))
media = json.load(open(os.path.join(WP, 'media.json')))
seo = json.load(open(os.path.join(WP, 'seo.json'))) if os.path.exists(os.path.join(WP, 'seo.json')) else {}
authors = {a['id']: a['name'] for a in json.load(open(os.path.join(WP, 'authors.json')))} if os.path.exists(os.path.join(WP, 'authors.json')) else {}
cat_by_id = {c['id']: c for c in cats}

# the template's own pages and the addresses they take on this website
VIEW_PATH = {'home': '/', 'about': '/about-us/', 'services': '/services/', 'golden': '/golden-visa/', 'setup': '/business-setup/', 'visas': '/services/visa-services/', 'blog': '/articles/', 'contact': '/contact-us/'}
NAV_OF = {'/': 'home', '/about-us/': 'about', '/services/': 'services', '/golden-visa/': 'golden', '/business-setup/': 'setup', '/services/visa-services/': 'visas', '/articles/': 'blog', '/contact-us/': 'contact'}
ACTIVE = 'background: #FFF0F1; color: #EB2433'


def u(s):
    return H.unescape(s or '')


def plain(s):
    return clean_text(H.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()


# the drop-down menus' items: the matching pages of brightlinkconsulting.ae
MENU_ITEMS = {
    'Golden Visa 10 Years': '/golden-visa/dubai-golden-visa/',
    'Retirement Visa 5 Years': '/golden-visa/five-year-retirement-visa/',
    'Property Investor 2 Years': '/golden-visa/property-investor-visa/',
    'Dependent &amp; Newborn Visas': '/uae-golden-visa-for-dependents/',
    'Mainland Company': '/business-setup/mainland-company-formation-in-uae/',
    'Free Zone Company': '/business-setup/free-zone-company-formation/',
    'Offshore Company': '/business-setup/offshore-company-formation-in-uae/',
    'Bank Account Opening': '/services/bank-account-opening-in-uae/',
}


def menu_items(s):
    def one(m):
        a = m.group(0)
        for title, href in MENU_ITEMS.items():
            if '>' + title + '<' in a:
                return re.sub(r'href="[^"]*"', 'href="%s"' % href, a, count=1)
        return a
    return re.sub(r'<a href="#/[a-z]+"[^>]*class="bl-mmi"[^>]*>.*?</a>', one, s, flags=re.S)


# footer and other links of the template that point to a whole section: the matching page of the website
LINK_LABELS = {
    'Golden Visa 10 Years': '/golden-visa/dubai-golden-visa/', 'Retirement Visa 5 Years': '/golden-visa/five-year-retirement-visa/',
    'Property Investor 2 Years': '/golden-visa/property-investor-visa/', 'RAK Golden Visa': '/golden-visa/rak-golden-visa/',
    'Dependent &amp; Newborn': '/uae-golden-visa-for-dependents/', 'Eligibility check': '/golden-visa-cost-calculator/',
    'Mainland company': '/business-setup/mainland-company-formation-in-uae/', 'Free zone company': '/business-setup/free-zone-company-formation/',
    'Offshore company': '/business-setup/offshore-company-formation-in-uae/', 'Bank account opening': '/services/bank-account-opening-in-uae/',
    'Trademark registration': '/services/trademark-registration-in-uae/', 'Company liquidation': '/services/company-liquidation-in-uae/',
    'UAE visas': '/services/visa-services/', 'Global visas': '/services/types-of-visas-in-dubai-uae/', 'PRO &amp; Amer': '/services/pro-services-in-dubai/',
    'VAT &amp; corporate tax': '/services/tax-and-vat-consultancy/', 'Attestation &amp; translation': '/services/legalization-and-attestation-services/',
    'POA, notary &amp; wills': '/services/poa-services-uae/', 'Referral programme': '/contact-us/', 'Careers': '/our-team/', 'FAQs': '/#faq',
    'Privacy Policy': '/privacy-policy/', 'Terms &amp; Conditions': '/privacy-policy/', 'Refund Policy': '/privacy-policy/', 'Disclaimer': '/privacy-policy/',
}
SOCIAL = {'Facebook': 'https://www.facebook.com/brightlinkconsulting.uae/', 'Instagram': 'https://www.instagram.com/brightlink.consulting/',
          'LinkedIn': 'https://www.linkedin.com/company/brightlink-management-consultancy/', 'TikTok': 'https://www.tiktok.com/@brightlink.consulting',
          'YouTube': 'https://www.youtube.com/@brightlinkconsulting', 'X': 'https://twitter.com/BRIGHTLINKCONS1', 'Twitter': 'https://twitter.com/BRIGHTLINKCONS1'}


def label_links(s):
    def one(m):
        a, label = m.group(1), m.group(2)
        to = LINK_LABELS.get(label.strip())
        return (re.sub(r'href="[^"]*"', 'href="%s"' % to, a, count=1) if to else a) + label + '</a>'
    s = re.sub(r'(<a [^>]*href="(?:/[a-z-]*/?|#[a-z]*)"[^>]*>)([^<]{2,40})</a>', one, s)
    s = re.sub(r'(<a class="bl-soc" href=")#(" aria-label="([A-Za-z]+)")', lambda m: m.group(1) + SOCIAL.get(m.group(3), '#') + m.group(2) + ' target="_blank" rel="noopener"', s)
    return s


LOGO = '/wp-content/uploads/2026/09/cropped-cropped-Brightlink-consulting-logo-main-1-768x193.png'
LOGO_2X = '/wp-content/uploads/2026/09/cropped-cropped-Brightlink-consulting-logo-main-1.png'


def balanced_span(s, start):
    """end index of the <span> element that opens at start"""
    depth = 0
    for m in re.finditer(r'<span\b|</span>', s[start:]):
        depth += 1 if m.group(0) == '<span' else -1
        if depth == 0:
            return start + m.end()
    return -1


def brand_logo(s):
    """the template's drawn logo becomes the Brightlink Consulting logo of brightlinkconsulting.ae"""
    out = []
    i = 0
    while True:
        j = s.find('<span class="bl-logo-full"', i)
        if j < 0:
            out.append(s[i:])
            break
        k = balanced_span(s, j)
        if k < 0:
            out.append(s[i:])
            break
        seg = s[j:k]
        dark = '#ffffff' in seg or 'color: #fff' in seg or 'width: 58px' in seg
        cls = 'blc-logo blc-logo-on-dark' if dark else 'blc-logo'
        out.append(s[i:j] + '<span class="%s"><img src="%s" srcset="%s 768w, %s 1505w" sizes="260px" alt="Brightlink Consulting" width="768" height="193"></span>' % (cls, LOGO, LOGO, LOGO_2X))
        i = k
    return ''.join(out)


def fix_links(s):
    """links of the template (#/about) become the real addresses; runtime-only attributes go"""
    s = brand_logo(s)
    s = menu_items(s)
    # "Apply now": the online application (client dashboard)
    s = re.sub(r'<a href="#/contact"([^>]*class="bl-btn hd-apply)', r'<a href="/portal/apply"\1', s)
    s = re.sub(r'href="#/([a-z]+)"', lambda m: 'href="%s"' % VIEW_PATH.get(m.group(1), '/'), s)
    s = re.sub(r'\sdata-on-[a-z]+="[^"]*"', '', s)
    s = s.replace('https://brightlinkconsulting.ae/', '/')
    return label_links(s)


def header_for(path):
    h = fix_links(views['home']['header'])
    # the menu item of this part of the site is highlighted
    h = h.replace(ACTIVE, '')
    view = NAV_OF.get(path)
    if view is None:
        top = '/' + path.strip('/').split('/')[0] + '/' if path != '/' else '/'
        view = NAV_OF.get(top)
        if path.startswith('/services/') and ('visa' in path):
            view = 'visas'
    if view:
        href = VIEW_PATH[view]
        h = re.sub(r'(<a href="%s"[^>]*?style=")(")' % re.escape(href), lambda m: m.group(1) + ACTIVE + m.group(2), h, count=1)
    return h


MENU_PANEL = json.load(open(os.path.join(TPL, 'views', 'menu.json')))['panel'] if os.path.exists(os.path.join(TPL, 'views', 'menu.json')) else ''
LABEL_PATH = {'Home': '/', 'About us': '/about-us/', 'Golden Visa': '/golden-visa/', 'Business Setup': '/business-setup/', 'Services': '/services/', 'UAE &amp; Global Visas': '/services/visa-services/', 'Insights': '/articles/', 'Contact': '/contact-us/'}


def panel_html():
    p = re.sub(r'(["\'(])images/([0-9a-f]+\.(?:webp|png|jpe?g|svg|gif))', r'\1/blc/img/\2', MENU_PANEL)
    # the menu entries become links
    def item(m):
        tag, attrs, inner = m.group(1), m.group(2), m.group(3)
        label = re.sub(r'<[^>]+>', '', inner).replace('→', '').strip()
        href = LABEL_PATH.get(label)
        if not href:
            return m.group(0)
        attrs = re.sub(r'\shref="[^"]*"', '', attrs)
        return '<a href="%s"%s>%s</a>' % (href, attrs, inner)
    p = re.sub(r'<(a|button)((?:\s[^>]*)?)>(.*?)</\1>', item, p, flags=re.S)
    p = p.replace('color: #ff6b76">Home', 'color: #fff">Home')
    return fix_links(p).replace('<div style="position: fixed; inset: 0; z-index: 120;', '<div class="blc-mpanel" hidden style="position: fixed; inset: 0; z-index: 120;', 1)


def template_html():
    src = open(os.path.join(TPL, 'source', 'index.html')).read()
    i = src.find('<template id="dc-template">')
    t = src[i:src.find('</template>', i) + len('</template>')]
    t = re.sub(r'(["\'(])images/([0-9a-f]+\.(?:webp|png|jpe?g|svg|gif))', r'\1/blc/img/\2', t)
    # drop-down items open their own page (not the section's main page)
    t = re.sub(r'(<a href="#/[a-z]+") onClick="\{\{\s*go\.[a-z]+\s*\}\}"([^>]*class="bl-mmi")', r'\1\2', t)
    t = menu_items(t)
    t = re.sub(r'<a href="#/contact"(\s+onClick="\{\{\s*go\.contact\s*\}\}")?([^>]*class="bl-btn hd-apply)', r'<a href="/portal/apply"\2', t)
    t = re.sub(r'href="#/([a-z]+)"', lambda m: 'href="%s"' % VIEW_PATH.get(m.group(1), '/'), t)
    return label_links(brand_logo(t))


TEMPLATE = None


PRE = fix_links(views['home']['pre'])
FOOTER = fix_links(views['home']['footer'])
AFTER = fix_links(views['home']['after'])

LINKS = '\n'.join(l for l in head['links'] if 'stylesheet' in l or 'preconnect' in l or 'fonts' in l)


def head_html(meta, path):
    title = meta.get('title') or 'Brightlink Consulting'
    desc = meta.get('description') or ''
    canon = SITE_URL + path
    img = local_url(meta.get('ogImage') or '')
    if img.startswith('/'):
        img = SITE_URL + img
    robots = meta.get('robots') or 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    tags = [
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        '<title>%s</title>' % esc(title),
        '<meta name="description" content="%s">' % attr(desc) if desc else '',
        '<meta name="robots" content="%s">' % attr(robots),
        '<link rel="canonical" href="%s">' % attr(canon),
        '<meta property="og:locale" content="en_US">',
        '<meta property="og:type" content="%s">' % attr(meta.get('ogType') or 'website'),
        '<meta property="og:title" content="%s">' % attr(meta.get('ogTitle') or title),
        '<meta property="og:description" content="%s">' % attr(meta.get('ogDescription') or desc) if (meta.get('ogDescription') or desc) else '',
        '<meta property="og:url" content="%s">' % attr(canon),
        '<meta property="og:site_name" content="Brightlink Consulting">',
        '<meta property="og:image" content="%s">' % attr(img) if img else '',
        '<meta name="twitter:card" content="summary_large_image">',
        '<link rel="icon" href="/blc/img/227e12ffd8fc.png">',
        LINKS,
        '<script>%s</script>' % head['lazy'],
        '<script>window.__BLIMG=%s;window.__blimgOK=1;window.__blimgFix=function(h){return h.replace(/__BLIMG_([a-z0-9_]+)__/g,function(m,k){return window.__BLIMG[k.replace(/_/g,"-")]||"";});};</script>' % json.dumps(head['blimg']),
        '<script type="importmap">%s</script>' % head['importmap'],
        '<link rel="stylesheet" href="/blc/site.css?v=%s">' % ASSETS_V,
        '<link rel="stylesheet" href="/blc/blc.css?v=%s">' % ASSETS_V,
    ]
    for sc in meta.get('schema') or []:
        sc = sc.replace('https://brightlinkconsulting.ae', SITE_URL)
        tags.append('<script type="application/ld+json">%s</script>' % sc)
    if meta.get('extraSchema'):
        tags.append('<script type="application/ld+json">%s</script>' % json.dumps(meta['extraSchema'], ensure_ascii=False))
    return '\n'.join(t for t in tags if t)


SCRIPTS = '\n'.join([
    '<script src="/blc/w-book.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/w-team.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/w-motion.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/w-golden.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/w-directory.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/w-header.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/w-widgets.js?v=%s" defer></script>' % ASSETS_V,
    '<script type="module" src="/blc/w-globe.mjs?v=%s"></script>' % ASSETS_V,
    '<script type="module" src="/blc/w-library.mjs?v=%s"></script>' % ASSETS_V,
    '<script src="/blc/blc.js?v=%s" defer></script>' % ASSETS_V,
])


def page_html(path, meta, body, view=None):
    global TEMPLATE
    if view:
        if TEMPLATE is None:
            TEMPLATE = template_html()
        engine = '%s\n<script>window.__BL_PAGE=%s;window.__BL_PATHS=%s;window.__BL_LANGP=(location.pathname.match(/^\\/[a-z]{2}(?=\\/)/)||[\'\'])[0];</script>\n<script src="/blc/dc-runtime.js?v=%s"></script>' % (TEMPLATE, json.dumps(view), json.dumps(VIEW_PATH), ASSETS_V)
        menu = ''
    else:
        engine = ''
        menu = panel_html()
    return '<!DOCTYPE html>\n<html lang="en">\n<head>\n%s\n</head>\n<body class="blc%s">\n<div id="dc-root"><div style="font-family: Geist, system-ui, sans-serif; color: #141012; background: #FAF7F5; overflow-x: clip; line-height: 1.6">\n%s\n%s\n%s\n<div class="bl-page">\n%s\n</div>\n%s\n</div></div>\n%s\n%s\n%s\n</body>\n</html>\n' % (
        head_html(meta, path), (' blc-v-' + view) if view else ' blc-content', PRE, header_for(path), menu, body, FOOTER, AFTER, engine, SCRIPTS)


def write(path, html):
    d = os.path.join(EN, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w').write(html)


def page_meta(path, fallback_title, fallback_desc=''):
    m = dict(seo.get(path) or {})
    if not m.get('title'):
        m['title'] = fallback_title + ' | Brightlink Consulting'
    if not m.get('description'):
        m['description'] = fallback_desc
    return m


# ---------------- design pieces (the template's own markup) ----------------
HERO_BG = 'position: relative; margin-top: -76px; padding: 150px 4vw 90px; background: radial-gradient(900px 500px at 85% 20%, rgba(235,36,51,.35), transparent 60%), linear-gradient(180deg, #1d1719, #110d0f); color: #fff; overflow: hidden; isolation: isolate'


def crumbs(items):
    out = []
    for i, (label, href) in enumerate(items):
        if i:
            out.append('<span>/</span>')
        if href and i < len(items) - 1:
            out.append('<a href="%s" class="bl-flink">%s</a>' % (attr(href), esc(label)))
        else:
            out.append('<span style="color: #ff6b76">%s</span>' % esc(label))
    return '<div class="blc-crumbs" style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 13px; font-weight: 700; color: rgba(255,255,255,.6)">%s</div>' % ''.join(out)


def hero(title_html, lead_html, crumb_items, image=None, extra=''):
    img = ''
    if image:
        img = '<div class="hx-img hx-photo" aria-hidden="true"><img src="%s" alt=""><span class="hx-tag">Brightlink · Business Bay, Dubai</span></div>' % attr(image)
    return ('<section class="hx blc-hero" style="%s"><div style="position: absolute; inset: 0; z-index: -1; opacity: .6; background-image: repeating-linear-gradient(90deg, rgba(255,255,255,.03) 0 1px, transparent 1px 110px)" aria-hidden="true"></div>%s'
            '<div style="max-width: 1240px; margin: 0 auto; position: relative">%s'
            '<h1 class="blc-h1" style="font-family: \'Geist\', sans-serif; font-weight: 800; font-size: clamp(36px, 5.2vw, 68px); line-height: 1.02; letter-spacing: -.04em; margin: 18px 0 18px; max-width: 860px">%s</h1>'
            '%s%s</div></section>') % (HERO_BG, img, crumbs(crumb_items), title_html, ('<div class="blc-hero-lead">%s</div>' % lead_html) if lead_html else '', extra)


CTA = '''<section class="blc-cta-s" style="padding: 40px 4vw 100px"><div class="bl-rv" style="max-width: 1240px; margin: 0 auto; padding: clamp(32px, 5vw, 60px); border-radius: 36px; background: linear-gradient(135deg, #EB2433, #8D0C16); color: #fff; display: flex; flex-wrap: wrap; gap: 26px; align-items: center; justify-content: space-between; position: relative; overflow: hidden"><div style="position: absolute; right: -80px; top: -80px; width: 280px; height: 280px; border-radius: 50%; border: 1px dashed rgba(255,255,255,.35); animation: bl-spin 30s linear infinite" aria-hidden="true"></div><div style="position: relative"><h2 style="font-family: 'Geist', sans-serif; font-weight: 800; font-size: clamp(28px, 3.6vw, 46px); line-height: 1.05; letter-spacing: -.03em; margin: 0; max-width: 620px">Talk to an advisor today — <span style="font-family: 'Instrument Serif', serif; font-style: italic; font-weight: 400; color: #fff">it's free.</span></h2><p style="margin: 10px 0 0; opacity: .85">One dedicated consultant, transparent pricing, no hidden charges.</p></div><div style="display: flex; gap: 10px; flex-wrap: wrap; position: relative"><a href="https://wa.me/971566556645" class="bl-btn" style="display: inline-flex; align-items: center; padding: 16px 24px; border-radius: 999px; background: #fff; color: #C4121F; font-weight: 800; text-decoration: none">WhatsApp us</a><a href="tel:+971566556645" class="bl-btn" style="display: inline-flex; align-items: center; padding: 16px 24px; border-radius: 999px; background: #141012; color: #fff; font-weight: 800; text-decoration: none">+971 56 655 6645</a></div></div></section>'''

SIDE = '''<aside class="blc-side"><div class="blc-side-card"><span class="blc-kicker">Free consultation</span><h3>Speak with a Brightlink advisor</h3><p>Tell us what you need — we reply within one working day with the route, documents and the full cost.</p><a class="blc-btn" href="/portal/apply">Apply online</a><a class="blc-btn blc-btn-wa" href="https://wa.me/971566556645" target="_blank" rel="noopener">WhatsApp +971 56 655 6645</a><ul class="blc-check"><li>DET licensed · 13+ years in the UAE</li><li>Transparent pricing, no hidden charges</li><li>One dedicated advisor end to end</li></ul></div>%s</aside>'''


def side_links(title, links):
    if not links:
        return ''
    return '<div class="blc-side-card blc-side-links"><h3>%s</h3><ul>%s</ul></div>' % (esc(title), ''.join('<li><a href="%s">%s</a></li>' % (attr(h), esc(t)) for t, h in links[:10]))


def featured(x):
    m = media.get(str(x.get('featured_media'))) if x.get('featured_media') else None
    return local_url(m['url']) if m else ''


def reading_time(html):
    words = len(plain(html).split())
    return max(1, int(math.ceil(words / 220)))


def date_str(s):
    try:
        return datetime.fromisoformat(s.replace('Z', '')).strftime('%B %-d, %Y')
    except Exception:
        return ''


GRADS = ['linear-gradient(145deg, #ff5c68, #C4121F)', 'linear-gradient(145deg, #4a3f43, #141012)', 'linear-gradient(145deg, #ff8a93, #d0263a)']


def post_card(p, i=0):
    img = featured(p) or '/blc/img/c010a5cf238c.webp'
    cat = cat_by_id.get((p.get('categories') or [0])[0], {}).get('name', 'Insights')
    ex = plain(p.get('excerpt'))[:150]
    slugs = ' '.join(cat_by_id[c]['slug'] for c in p.get('categories') or [] if c in cat_by_id)
    return ('<article class="bl-card bl-rv blc-post-card" data-cats="%s" style="border-radius: 30px; background: #fff; border: 1px solid rgba(20,16,18,.07); overflow: hidden; display: flex; flex-direction: column">'
            '<a href="%s" style="display:block;height: 210px; background: %s; position: relative; overflow: hidden"><img src="%s" alt="%s" loading="lazy" class="hx-post" style="object-fit: cover; width:100%%; height:100%%"><span style="position: absolute; left: 18px; top: 18px; padding: 6px 12px; border-radius: 999px; background: #fff; color: #C4121F; font-size: 12px; font-weight: 800">%s</span></a>'
            '<div style="padding: 24px; display: flex; flex-direction: column; flex: 1"><span style="font-size: 13px; color: #6B6164; font-weight: 700">%s</span>'
            '<h3 style="font-family: \'Geist\', sans-serif; font-size: 22px; line-height: 1.2; margin: 8px 0 10px"><a href="%s" style="color:inherit;text-decoration:none">%s</a></h3>'
            '<p style="color: #6B6164; font-size: 15px; margin: 0 0 18px">%s</p>'
            '<a href="%s" style="margin-top: auto; font-weight: 800; color: #EB2433; text-decoration: none">Read article →</a></div></article>') % (
        attr(slugs), attr(p['path']), GRADS[i % 3], attr(img), attr(plain(p['title'])), esc(u(cat)), esc(date_str(p.get('date', ''))), attr(p['path']), esc(plain(p['title'])), esc(ex + ('…' if len(plain(p.get('excerpt'))) > 150 else '')), attr(p['path']))


def cards_grid(items, extra_cls=''):
    return '<section class="blc-cards-s" style="padding: 90px 4vw 110px; background: #FAF7F5"><div class="blc-post-grid %s" style="max-width: 1240px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 22px">%s</div></section>' % (extra_cls, ''.join(post_card(p, i) for i, p in enumerate(items)))


# ---------------- content pages ----------------
by_id = {p['id']: p for p in pages}


def parents(p):
    out = []
    q = by_id.get(p.get('parent'))
    while q:
        out.insert(0, (plain(q['title']), q['path']))
        q = by_id.get(q.get('parent'))
    return out


def body_sections(sections):
    out = []
    for i, s in enumerate(sections):
        bg = '#fff' if i % 2 == 0 else '#FAF7F5'
        out.append('<section class="blc-sec" style="background:%s"><div class="blc-wrap">%s</div></section>' % (bg, s))
    return ''.join(out)


def split_hero(sections, title):
    """the first row of a WordPress page is its own hero (title, text, buttons, picture): it becomes the dark hero"""
    if not sections:
        return None, sections
    s = sections[0]
    m = re.search(r'<h2[^>]*>(.*?)</h2>', s, re.S)
    if not m or len(plain(s)) > 1400:
        return None, sections
    h1 = m.group(1)
    rest = s[m.end():]
    img = re.search(r'<img [^>]*src="([^"]+)"', s)
    lead = ''.join(re.findall(r'<p(?: class="[^"]*")?>.*?</p>', rest, re.S)[:2])
    btns = ''.join(re.findall(r'<div class="blc-btns">.*?</div>', rest, re.S)[:1])
    return {'h1': h1, 'lead': lead + btns, 'img': img.group(1) if img else None}, sections[1:]


def faq_schema(faq):
    if not faq:
        return None
    return {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': clean_text(a).strip()[:1500]}} for q, a in faq[:30]]}


def build_wp_page(p):
    path = p['path']
    sections, ctx = convert(p['content'])
    title = plain(p['title'])
    hx, rest = split_hero(sections, title)
    crumb = [('Home', '/')] + parents(p) + [(title, path)]
    img = featured(p) or (hx and hx['img']) or None
    if hx:
        top = hero(hx['h1'], hx['lead'], crumb, img)
    else:
        top = hero(esc(title), '<p>%s</p>' % esc(plain(p.get('excerpt'))[:260]) if plain(p.get('excerpt')) else '', crumb, img)
    sib = [(plain(q['title']), q['path']) for q in pages if q.get('parent') == p.get('parent') and q['id'] != p['id'] and p.get('parent')]
    kids = [(plain(q['title']), q['path']) for q in pages if q.get('parent') == p['id']]
    body = body_sections(rest) if rest else '<section class="blc-sec"><div class="blc-wrap"><p>%s</p></div></section>' % esc(plain(p.get('excerpt')))
    if kids:
        body += '<section class="blc-sec" style="background:#FAF7F5"><div class="blc-wrap"><h2>More in %s</h2><div class="blc-cards">%s</div></div></section>' % (esc(title), ''.join('<div class="blc-card"><div class="blc-card-ic" aria-hidden="true"></div><h3>%s</h3><a class="blc-more" href="%s">Learn more →</a></div>' % (esc(t), attr(h)) for t, h in kids))
    meta = page_meta(path, title, plain(p.get('excerpt'))[:160])
    meta['extraSchema'] = faq_schema(ctx.faq) if not any('FAQPage' in s for s in meta.get('schema') or []) else None
    write(path, page_html(path, meta, top + body + (('<div class="blc-related-s">' + side_links('Related services', sib) + '</div>') if sib else '') + CTA))


def build_post(p):
    path = p['path']
    sections, ctx = convert(p['content'])
    title = plain(p['title'])
    c0 = cat_by_id.get((p.get('categories') or [0])[0])
    crumb = [('Home', '/'), ('Insights', '/articles/')] + ([(u(c0['name']), c0['path'])] if c0 else []) + [(title, path)]
    img = featured(p)
    meta_line = '<div class="blc-post-meta"><span>%s</span><span>·</span><span>%d min read</span><span>·</span><span>%s</span></div>' % (esc(date_str(p.get('date', ''))), reading_time(p['content']), esc(authors.get(p.get('author'), 'Brightlink team')))
    top = hero(esc(title), meta_line, crumb, img)
    toc = ''
    if len(ctx.headings) >= 3:
        toc = '<nav class="blc-toc" aria-label="On this page"><b>On this page</b><ol>%s</ol></nav>' % ''.join('<li><a href="#%s">%s</a></li>' % (i, esc(t)) for i, t in ctx.headings[:14])
    article = '<article class="blc-article">%s</article>' % ''.join(sections)
    same = [q for q in posts if q['id'] != p['id'] and set(q.get('categories') or []) & set(p.get('categories') or [])][:3]
    rel = ('<section class="blc-sec" style="background:#FAF7F5"><div class="blc-wrap"><h2>Related guides</h2><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:22px">%s</div></div></section>' % ''.join(post_card(q, i) for i, q in enumerate(same))) if same else ''
    body = '<section class="blc-sec blc-post-s"><div class="blc-wrap blc-with-side">%s%s</div></section>' % (article, SIDE % toc)
    meta = page_meta(path, title, plain(p.get('excerpt'))[:160])
    meta['ogType'] = meta.get('ogType') or 'article'
    if not meta.get('schema'):
        meta['extraSchema'] = {'@context': 'https://schema.org', '@type': 'BlogPosting', 'headline': title, 'datePublished': p.get('date'), 'dateModified': p.get('modified'), 'image': (SITE_URL + img) if img else None, 'author': {'@type': 'Organization', 'name': 'Brightlink Consulting'}, 'mainEntityOfPage': SITE_URL + path}
    write(path, page_html(path, meta, top + body + rel + CTA))


# ---------------- the template's main pages ----------------
def build_view(v):
    path = VIEW_PATH[v]
    body = fix_links(views[v]['page'])
    body = re.sub(r'^<div class="bl-page">|</div>$', '', body.strip())
    wp = next((p for p in pages if p['path'] == path), None)
    meta = page_meta(path, plain(wp['title']) if wp else v.title())
    if v == 'blog':
        # the real articles in the template's card design, with the categories to filter
        i = body.find('<section style="padding: 90px 4vw 110px; background: #FAF7F5">')
        j = body.find('</section>', i) + len('</section>')
        chips = '<div class="blc-chips"><button class="on" data-cat="">All</button>%s</div>' % ''.join('<button data-cat="%s">%s</button>' % (attr(c['slug']), esc(u(c['name']))) for c in cats if c['count'])
        allposts = sorted(posts, key=lambda x: x.get('date', ''), reverse=True)
        grid = cards_grid(allposts, 'blc-filter')
        grid = grid.replace('<div class="blc-post-grid', '<div class="blc-wrap" style="padding:0 0 26px">%s</div><div class="blc-post-grid' % chips, 1)
        body = body[:i] + grid + body[j:]
    write(path, page_html(path, meta, body, v))


def build_category(c):
    path = c['path']
    items = sorted([p for p in posts if c['id'] in (p.get('categories') or [])], key=lambda x: x.get('date', ''), reverse=True)
    top = hero(esc(u(c['name'])), '<p>%s</p>' % esc(plain(c.get('description')) or ('Guides and news on %s from Brightlink Consulting.' % u(c['name']))), [('Home', '/'), ('Insights', '/articles/'), (u(c['name']), path)])
    meta = page_meta(path, u(c['name']), plain(c.get('description')))
    write(path, page_html(path, meta, top + cards_grid(items) + CTA))


def sitemap():
    urls = sorted(set([p['path'] for p in pages] + [p['path'] for p in posts] + [c['path'] for c in cats if c['count']] + list(VIEW_PATH.values())))
    mod = {p['path']: p.get('modified', '')[:10] for p in pages + posts}
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for p in urls:
        xml.append('<url><loc>%s%s</loc>%s</url>' % (SITE_URL, p, ('<lastmod>%s</lastmod>' % mod[p]) if mod.get(p) else ''))
    xml.append('</urlset>')
    open(os.path.join(OUT, 'sitemap.xml'), 'w').write('\n'.join(xml))
    return len(urls)


def main():
    if os.path.isdir(EN):
        shutil.rmtree(EN)
    os.makedirs(EN, exist_ok=True)
    main_paths = set(VIEW_PATH.values())
    n = 0
    for p in pages:
        if p['path'] in main_paths:
            continue
        build_wp_page(p)
        n += 1
    for p in posts:
        build_post(p)
        n += 1
    for c in cats:
        if c['count']:
            build_category(c)
            n += 1
    for v in VIEW_PATH:
        build_view(v)
        n += 1
    man = []
    for p in posts:
        c0 = cat_by_id.get((p.get('categories') or [0])[0])
        man.append({'slug': p['slug'], 'path': p['path'], 'title': plain(p['title']), 'excerpt': plain(p.get('excerpt'))[:220], 'cat': u(c0['name']) if c0 else '', 'image': featured(p)})
    json.dump(man, open(os.path.join(OUT, 'posts.json'), 'w'), ensure_ascii=False)
    open(os.path.join(OUT, 'robots.txt'), 'w').write('User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /portal\nAllow: /\n\nSitemap: %s/sitemap.xml\n' % SITE_URL)
    print('pages written', n, 'sitemap urls', sitemap())


if __name__ == '__main__':
    main()
