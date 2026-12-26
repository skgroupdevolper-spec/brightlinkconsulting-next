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
from urllib.parse import quote
from datetime import datetime

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from icons import pick, svg
from megamenu import panel as mega_panel
from wpclean import convert, esc, attr, local_url, first_h1, parse, clean_text  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'site/public')
EN = os.path.join(OUT, 'en')
WP = os.path.join(ROOT, 'content/wp')
TPL = os.path.join(ROOT, 'content/template')
SITE_URL = 'https://brightlinkconsulting.ae'
ASSETS_V = '516'

head = json.load(open(os.path.join(TPL, 'head.json')))
views = {v: json.load(open(os.path.join(TPL, 'views', v + '.json'))) for v in ['home', 'about', 'services', 'golden', 'setup', 'visas', 'blog', 'contact']}
pages = json.load(open(os.path.join(WP, 'pages.json')))
posts = json.load(open(os.path.join(WP, 'posts.json')))
from custom_pages import PAGES as CUSTOM_PAGES
from handoff_pages import PAGES as HANDOFF_PAGES
import referral_page
import neighbourhoods
import living_pages
import visa_guide
import driving
import hero3d
import invest_page
import why_dubai
import invest_options
import invest_uae
import live_work
import key_points
import ldfix
import metadesc
import html_port
CUSTOM_PAGES = CUSTOM_PAGES + HANDOFF_PAGES + html_port.custom_pages() + [referral_page.PAGE, referral_page.DASH_PAGE, neighbourhoods.PAGE, living_pages.TRANSPORT_PAGE, living_pages.APPS_PAGE, living_pages.PRACTICAL_PAGE, living_pages.STAY_PAGE, visa_guide.PAGE, driving.PAGE]
from glossary_data import TERMS as GLOSSARY, CATS as GLOSSARY_CATS
from custom_posts import POSTS as CUSTOM_POSTS
for _c in CUSTOM_POSTS:
    posts.append({'id': 'cp-' + _c['slug'], 'date': _c['date'], 'modified': _c['date'], 'slug': _c['slug'], 'status': 'publish', 'link': '', 'author': '2',
                  'featured_media': '0', 'template': '', 'categories': _c['cats'], 'tags': [], 'title': _c['title'], 'content': _c['content'],
                  'excerpt': '<p>%s</p>' % _c['excerpt'], 'path': '/%s/' % _c['slug'], 'custom': True})
for _k, _c in enumerate(CUSTOM_PAGES):
    pages.append({'id': 'c%d' % _k, 'path': _c['path'], 'title': _c['title'], 'excerpt': '<p>%s</p>' % _c['desc'], 'content': '', 'parent': '0', 'modified': '2026-12-04T00:00:00', 'custom': True, 'featured_media': '0'})
for _p, _t in [('/faq/', 'FAQ'), ('/terms-and-conditions/', 'Terms & Conditions'), ('/refund-policy/', 'Refund Policy'), ('/disclaimer/', 'Disclaimer')]:
    pages.append({'id': _p.strip('/'), 'path': _p, 'title': _t, 'excerpt': '', 'content': '', 'parent': '0', 'modified': '2026-12-05T00:00:00', 'custom': True, 'featured_media': '0'})
pages.append({'id': 'glossary', 'path': '/glossary/', 'title': 'Glossary', 'excerpt': '<p>UAE business, visa and tax terms explained in plain words.</p>', 'content': '', 'parent': '0', 'modified': '2026-12-04T00:00:00', 'custom': True, 'featured_media': '0'})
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


VIEW_FLAG = {'home': 'isHome', 'about': 'isAbout', 'services': 'isServices', 'golden': 'isGolden', 'setup': 'isSetup', 'visas': 'isVisas', 'blog': 'isBlog', 'contact': 'isContact'}


def view_block(t, view):
    """(start, end) of the inside of the template's <sc-if value="{{ isX }}"> for a view"""
    m = re.search(r'<sc-if value="\{\{ %s \}\}"[^>]*>' % VIEW_FLAG[view], t)
    if not m:
        return None
    depth, k = 1, m.end()
    for x in re.finditer(r'<sc-if\b|</sc-if>', t[m.end():]):
        depth += 1 if x.group(0) == '<sc-if' else -1
        if depth == 0:
            return m.end(), m.end() + x.start()
    return None


def template_for(view, extra=None, replace=None):
    """the template with this page's real content put into its view (the engine draws the page from it)"""
    global TEMPLATE
    if TEMPLATE is None:
        TEMPLATE = template_html()
    t = TEMPLATE
    b = view_block(t, view)
    if not b or not (extra or replace):
        return t
    inner = t[b[0]:b[1]]
    if replace:
        old, new = replace
        k = inner.find(old)
        if k >= 0:
            inner = inner[:k] + new + inner[inner.find('</section>', k) + len('</section>'):]
    if extra:
        inner = after_first_section(inner, extra)
    return t[:b[0]] + inner + t[b[1]:]


TEMPLATE = None
VIEW_EXTRA = {}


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
        '<link rel="icon" href="/wp-content/uploads/2026/09/cropped-brightlink-consulting-web-icon-32x32.png" sizes="32x32">',
        '<link rel="icon" href="/wp-content/uploads/2026/09/cropped-brightlink-consulting-web-icon-192x192.png" sizes="192x192">',
        '<link rel="apple-touch-icon" href="/wp-content/uploads/2026/09/cropped-brightlink-consulting-web-icon-180x180.png">',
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
    # first of the page scripts: in other languages it watches what the others add and translates it before it shows
    '<script src="/blc/blc-i18n.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/w-book.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/w-team.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/w-motion.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/w-golden.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/w-directory.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/w-header.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/w-widgets.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-nav.js?v=%s" defer></script>' % ASSETS_V,
    '<script type="module" src="/blc/w-globe.mjs?v=%s"></script>' % ASSETS_V,
    '<script type="module" src="/blc/w-library.mjs?v=%s"></script>' % ASSETS_V,
    '<script src="/blc/blc.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-shero.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-3d.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-kit.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/reviews.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-reviews.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-planner.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-zones.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-mainland.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-svc.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-bank.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-ctax.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-vat.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-pro.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-pick.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-gv.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-clock.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/mobsub.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-svcfaq.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-toc.js?v=%s" defer></script><script src="/blc/blc-policy.js?v=%s" defer></script>' % (ASSETS_V, ASSETS_V),
    '<script src="/blc/blc-v2.js?v=%s" defer></script>' % ASSETS_V,
    '<script src="/blc/blc-smoke.js?v=%s" defer></script>' % ASSETS_V,
])


def page_html(path, meta, body, view=None):
    global TEMPLATE
    if view:
        ex = VIEW_EXTRA.get(view, {})
        engine = '%s\n<script>window.__BL_PAGE=%s;window.__BL_PATHS=%s;window.__BL_LANGP=(location.pathname.match(/^\\/[a-z]{2}(?=\\/)/)||[\'\'])[0];</script>\n<script src="/blc/dc-runtime.js?v=%s"></script>' % (template_for(view, ex.get('extra'), ex.get('replace')), json.dumps(view), json.dumps(VIEW_PATH), ASSETS_V)
        menu = ''
    else:
        engine = ''
        menu = panel_html()
    return '<!DOCTYPE html>\n<html lang="en">\n<head>\n%s\n</head>\n<body class="blc%s">\n<div id="dc-root"><div id="top" style="font-family: Geist, system-ui, sans-serif; color: #141012; background: #FAF7F5; overflow-x: clip; line-height: 1.6">\n%s\n%s\n%s\n<div class="bl-page">\n%s\n</div>\n%s\n</div></div>\n%s\n%s\n%s\n</body>\n</html>\n' % (
        head_html(meta, path), (' blc-v-' + view) if view else ' blc-content', PRE, header_for(path), menu, body, FOOTER, AFTER, engine, SCRIPTS)


STOP = {'the', 'a', 'an', 'of', 'in', 'to', 'and', 'for', 'uae', 'dubai', 'view', 'explore', 'more', 'see', 'get', 'your', 'our', 'section'}


def resolve_anchors(html):
    """buttons that jump inside the page (#something): to the heading about that topic, else to the page's first section"""
    ids = set(re.findall(r'\sid="([^"]+)"', html))
    heads = [(m.start(), m.group(1), plain(m.group(3)).lower()) for m in re.finditer(r'<(h2|h3)((?:\s[^>]*)?)>(.*?)</\1>', html, re.S)]
    heads = [(pos, tag, txt) for pos, tag, txt in heads]
    def fix(m):
        target = m.group(1)
        if target in ids or target in ('top', 'subscribe') or target.startswith('/'):
            return m.group(0)
        words = [w for w in re.split(r'[-_]+', target.lower()) if w and w not in STOP]
        best, score = None, 0
        for pos, tag, txt in heads:
            sc = sum(1 for w in words if w.rstrip('s') in txt)
            if sc > score:
                best, score = pos, sc
        if best is not None and score >= 1:
            fix.marks[best] = target
            return m.group(0)
        return m.group(0).replace('href="#' + target + '"', 'href="#blc-main"')
    fix.marks = {}
    html = re.sub(r'href="#([^"#/][^"]*)"', fix, html)
    # give the chosen headings their anchor
    for pos in sorted(fix.marks, reverse=True):
        tag_end = html.find('>', pos)
        head = html[pos:tag_end]
        if ' id="' not in head:
            html = html[:tag_end] + ' id="%s"' % attr(fix.marks[pos]) + html[tag_end:]
        else:
            html = html[:pos] + '<span class="blc-anchor" id="%s"></span>' % attr(fix.marks[pos]) + html[pos:]
    return html


ALIASES = {
    '/contact/': '/contact-us/', '/golden-visa-uae/': '/golden-visa/', '/uae-golden-visa/': '/golden-visa/', '/dubai-golden-visa/': '/golden-visa/dubai-golden-visa/',
    '/services/company-formation-in-dubai-uae/': '/business-setup/', '/services/pro-services/': '/services/pro-services-in-dubai/',
    '/retirement-visa-in-dubai/': '/golden-visa/five-year-retirement-visa/', '/five-year-retirement-visa/': '/golden-visa/five-year-retirement-visa/',
    '/property-golden-visa-dubai/': '/golden-visa/property-golden-visa/', '/property-golden-visa/': '/golden-visa/property-golden-visa/',
    '/property-visa/': '/golden-visa/property-visa/', '/property-investor-visa/': '/golden-visa/property-investor-visa/',
}
# service pages that started at a blog-style address: served at their service address, the old one sends visitors on (301)
MOVED = {'/gift-hiba-transfer-dubai/': '/services/gift-hiba-transfer-dubai/', '/bank-noc-for-dubai-golden-visa/': '/services/bank-noc-for-dubai-golden-visa/', '/uae-driving-licence/': '/services/uae-driving-licence/'}
ALIASES.update(MOVED)
# a service copy that moved under /services/: its earlier address sends visitors on
ALIASES['/business-setup/top-business-sectors-uae/'] = '/services/top-business-sectors-uae/'
# old addresses Google still asks for (Search Console: Not found) → the page that took their place
ALIASES['/services/invest-in-uae/'] = '/invest-in-uae/'
ALIASES['/golden-visa/dubai-property-visa/'] = '/golden-visa/property-visa/'
ALIASES['/services/company-legal-structures-dubai/'] = '/business-setup/'
ALIASES['/services/dubai-unified-licence/'] = '/dubai-unified-license-dul-guide-2026/'
ALIASES['/services/how-to-start-a-business-in-dubai/'] = '/how-to-start-a-business-in-dubai/'
ALIASES['/services/business-setup-in-uae-free-zones/'] = '/free-zones/'
ALIASES['/services/business-setup-in-dubai-free-zones/'] = '/free-zones/'
ALIASES['/outpass-uae-everything-you-need-to-know-about-the-uae-exit-permit-2025-guide/'] = '/outpass-uae-everything-you-need-to-know-about-the-uae-exit-permit/'
ALIASES['/home/golden-visa-uae/'] = '/golden-visa/'
ALIASES['/property-golden-visa-ras-al-khaimah/'] = '/golden-visa/ras-al-khaimah-property-golden-visa/'
ALIASES['/news/'] = '/articles/'
ALIASES['/about.php'] = '/about-us/'
ALIASES['/contact.php'] = '/contact-us/'
ALIASES['/blog.php'] = '/articles/'
ALIASES['/news.php'] = '/articles/'
ALIASES['/business.php'] = '/business-setup/'
ALIASES['/business-centre.php'] = '/business-setup/'
ALIASES['/immigration-and-visa.php'] = '/services/'
ALIASES['/documents-and-legal-translation.php'] = '/services/legal-translation-dubai/'
# links in the Industries pages (from the design files) to addresses this website names differently
DEAD_LINKS = {
    '/services/corporate-tax-registration/': '/services/corporate-tax-registration-in-uae/',
    '/services/mainland-license/': '/business-setup/mainland-company-formation-in-uae/',
    '/services/mainland-company-formation/': '/business-setup/mainland-company-formation-in-uae/',
    '/services/free-zone-license/': '/business-setup/free-zone-company-formation/',
    '/services/free-zone-company-formation/': '/business-setup/free-zone-company-formation/',
    '/services/offshore-company-setup/': '/business-setup/offshore-company-formation-in-uae/',
    '/services/business-bank-account-dubai/': '/services/corporate-bank-account-opening-uae/',
    '/services/office-setup-uae/': '/services/office-space-solutions/',
    '/services/uae-golden-visa/': '/golden-visa/',
    '/services/accounting/': '/services/accounting-bookkeeping-uae/',
    '/services/vat-service-uae/': '/services/vat-registration-de-registration-uae/',
    '/services/trademark-registration-dubai/': '/services/trademark-registration-in-uae/',
    '/services/ubo-compliance-uae/': '/services/ultimate-beneficial-owner-ubo-uae/',
    '/services/copyright-registration-uae/': '/services/intellectual-property-uae/',
    '/services/financial-statements/': '/services/financial-statements-uae/',
    '/services/bank-reconciliation/': '/services/bank-reconciliation-uae/',
    '/services/internal-external-audit/': '/services/audit-services-uae/',
    '/industries/retail-and-e-commerce/': '/industries/retail-ecommerce/',
}
for _o, _n in DEAD_LINKS.items():
    ALIASES.setdefault(_o, _n)


def moved_links(html):
    for o, n in DEAD_LINKS.items():
        html = html.replace('href="%s"' % o, 'href="%s"' % n).replace('href="%s#' % o, 'href="%s#' % n).replace('href="%s"' % o.rstrip('/'), 'href="%s"' % n)
    for o, n in MOVED.items():
        html = html.replace('href="%s"' % o, 'href="%s"' % n).replace('href="%s#' % o, 'href="%s#' % n).replace(SITE_URL + o, SITE_URL + n)
    return html
KNOWN = None


def resolve_paths(html):
    """links to addresses this website does not have (older WordPress links): the matching page"""
    global KNOWN
    if KNOWN is None:
        KNOWN = set(p['path'] for p in pages + posts) | set(c['path'] for c in cats) | set(VIEW_PATH.values())
        KNOWN_BY_LAST = {}
        for k in KNOWN:
            KNOWN_BY_LAST.setdefault(k.strip('/').split('/')[-1], k)
        resolve_paths.last = KNOWN_BY_LAST
    def fix(m):
        href = m.group(1)
        base, _, frag = href.partition('#')
        if not base.startswith('/') or base.startswith(('/wp-content', '/blc', '/portal', '/admin', '/api', '/t/')) or re.search(r'\.[a-z0-9]{2,5}$', base):
            return m.group(0)
        b = base.split('?')[0]
        if not b.endswith('/'):
            b += '/'
        if b in KNOWN:
            to = b
        elif b in ALIASES:
            to = ALIASES[b]
        else:
            to = resolve_paths.last.get(b.strip('/').split('/')[-1], '/contact-us/' if 'contact' in b else None)
        if not to:
            return m.group(0)
        return 'href="%s%s"' % (to, ('#' + frag) if frag else '')
    return re.sub(r'href="(/[^"]*)"', fix, html)


TITLE_INDEX = None


def resolve_empty(html, here):
    """<a href="#">Embassy and MOFA attestation</a> (empty links in the WordPress text): the page with that title, else plain text"""
    global TITLE_INDEX
    if TITLE_INDEX is None:
        TITLE_INDEX = [(set(w for w in re.findall(r'[a-z0-9]+', plain(q['title']).lower()) if w not in STOP), q['path']) for q in pages + posts]
    def fix(m):
        text = plain(m.group(2))
        words = set(w for w in re.findall(r'[a-z0-9]+', text.lower()) if w not in STOP)
        best, score = None, 0
        for tw, path in TITLE_INDEX:
            if path == here or not tw:
                continue
            sc = len(words & tw) / float(len(words | tw))
            if sc > score:
                best, score = path, sc
        if best and score >= .34:
            return '<a href="%s"%s>%s</a>' % (best, m.group(1), m.group(2))
        return m.group(2)
    return re.sub(r'<a href="#"([^>]*)>(.*?)</a>', fix, html, flags=re.S)


ICON_IMG = re.compile(r'<figure class="blc-fig"><img ([^>]*)></figure>')


def is_icon(attrs):
    src = (re.search(r'src="([^"]+)"', attrs) or [None, ''])[1]
    w = int((re.search(r'width="(\d+)"', attrs) or [None, 0])[1] or 0)
    h = int((re.search(r'height="(\d+)"', attrs) or [None, 0])[1] or 0)
    name = src.lower().rsplit('/', 1)[-1]
    return src.lower().endswith('.svg') or (w and w == h and w <= 520) or 'icon' in name or re.search(r'-150x150\.', name)


def iconize(html):
    out, pos = [], 0
    for m in ICON_IMG.finditer(html):
        if not is_icon(m.group(1)):
            continue
        nxt = re.search(r'<h[2-6][^>]*>(.*?)</h[2-6]>', html[m.end():m.end() + 600], re.S)
        src = (re.search(r'src="([^"]+)"', m.group(1)) or [None, ''])[1]
        label = (plain(nxt.group(1)) if nxt else '') + ' ' + src.rsplit('/', 1)[-1].replace('-', ' ')
        out.append(html[pos:m.start()])
        out.append('<div class="blc-card-ic blc-ictile">%s</div>' % svg(pick(label)))
        pos = m.end()
    out.append(html[pos:])
    html = ''.join(out)
    html = html.replace('<div class="blc-col"><div class="blc-card-ic blc-ictile">', '<div class="blc-col blc-colcard"><div class="blc-card-ic blc-ictile">')
    # columns of 3-4 that start with a photo: photo cards
    def photo_cards(m):
        return m.group(0).replace('<div class="blc-col"><figure class="blc-fig">', '<div class="blc-col blc-colphoto"><figure class="blc-fig">')
    return re.sub(r'<div class="blc-cols blc-cols-[34]">.*?(?=<div class="blc-cols |</section>)', photo_cards, html, flags=re.S)


GOOGLE_G = '<svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>'


WA_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>'


def cta_bands(html):
    """short sections that only say something and offer a button: a closing banner (dark, centred)"""
    def fix(m):
        attrs, inner = m.group(1), m.group(2)
        if 'blc-btns' not in inner or re.search(r'blc-cols|blc-cards|blc-accs|blc-table|<img|blc-steps|blc-tabs|<ul|<ol', inner):
            return m.group(0)
        if len(plain(inner)) > 650:
            return m.group(0)
        inner = inner.replace(' class="blc-c"', '').replace('<p class="blc-c">', '<p>')
        return '<section class="blc-sec blc-ctasec"%s><div class="blc-wrap"><div class="blc-cta-band"><span class="blc-cta-glow" aria-hidden="true"></span>%s</div></div></section>' % (attrs, inner)
    return re.sub(r'<section class="blc-sec"([^>]*)><div class="blc-wrap">((?:(?!<section).)*?)</div></section>', fix, html, flags=re.S)


def div_end(html, start):
    """index just after the </div> that closes the <div ...> at start"""
    depth, i = 0, start
    for m in re.finditer(r'<div\b|</div>', html[start:]):
        depth += 1 if m.group(0) == '<div' else -1
        if depth == 0:
            return start + m.end()
    return len(html)


def people(html):
    """photo card + name + role (team members): one person card; several in a row become a team grid"""
    pat = r'<div class="blc-card"><div class="blc-card-m">(<img [^>]*>)</div></div><p>((?:(?!</p>|<p).){2,60})</p><p>((?:(?!</p>|<p).){2,160})</p>'
    def one(m):
        img = m.group(1).replace('class="blc-card-i"', 'class="blc-person-i"')
        return '<div class="blc-person"><div class="blc-person-m">%s</div><div class="blc-person-b"><b>%s</b><span>%s</span></div></div>' % (img, m.group(2), m.group(3))
    html = re.sub(pat, one, html, flags=re.S)
    html = re.sub(r'((?:<div class="blc-person">(?:(?!<div class="blc-person">).)*?</span></div></div>\s*){2,})', lambda m: '<div class="blc-team">%s</div>' % m.group(1), html, flags=re.S)
    # a person just before a team joins it
    html = re.sub(r'(<div class="blc-person">(?:(?!<div class="blc-person">|<div class="blc-team">).)*?</span></div></div>)\s*<div class="blc-team">', r'<div class="blc-team">\1', html, flags=re.S)
    return html


def number_rows(html):
    """[ number | title + text ] rows: one step with the number beside its text (a vertical timeline)"""
    return re.sub(r'<div class="blc-cols blc-cols-2"><div class="blc-col"><div class="blc-card"><div class="blc-card-n">([^<]{1,4})</div></div></div><div class="blc-col">((?:(?!<div|</div>).)*)</div></div>',
                  lambda m: '<div class="blc-vstep"><span class="blc-vstep-n">%s</span><div class="blc-vstep-b">%s</div></div>' % (m.group(1), m.group(2)), html, flags=re.S)


def title_cards(html):
    """a card holding only a short title (no text, no link): a section sub-heading, not an empty box"""
    out, pos = [], 0
    for m in re.finditer(r'<div class="blc-card">', html):
        if m.start() < pos:
            continue
        en = div_end(html, m.start())
        card = html[m.start():en]
        if re.search(r'<p[\s>]', card) or 'blc-more' in card or '<img' in card or '<ul' in card or 'blc-card-n' in card:
            continue
        t = plain(card)
        if not t or len(t) > 70:
            continue
        out.append(html[pos:m.start()]); out.append('<h3 class="blc-subhead">%s</h3>' % esc(t)); pos = en
    out.append(html[pos:])
    return ''.join(out)


def merge_title_cols(html):
    html = re.sub(r'<div class="blc-col">(<h3 class="blc-subhead">(?:(?!</h3>).)*</h3>)</div><div class="blc-col">', r'<div class="blc-col">\1', html, flags=re.S)
    return html


def tidy_visuals(html):
    """decorative panels: at most one per section; rows of [step | panel] become a two-column step timeline"""
    def sec(m):
        body = m.group(0)
        if body.count('blc-visual-in') > 1:
            body = re.sub(r'<div class="blc-col blc-visual"><div class="blc-visual-in[^"]*">(?:(?!</div></div>).)*</div></div>', '', body, flags=re.S)
        body = re.sub(r'<div class="blc-cols blc-cols-2"><div class="blc-col">(<div class="blc-vstep">(?:(?!<div class="blc-vstep">).)*?</div></div>)</div></div>', r'\1', body, flags=re.S)
        body = re.sub(r'((?:<div class="blc-vstep">(?:(?!<div class="blc-vstep">).)*?</div></div>\s*){3,})', lambda x: '<div class="blc-vsteps">%s</div>' % x.group(1), body, flags=re.S)
        return body
    return re.sub(r'<section class="blc-sec[^"]*"[^>]*>.*?</section>', sec, html, flags=re.S)


def unwrap_mixed_grids(html):
    """take every card-grid wrapper away; group_cards then builds clean grids from the cards that follow each other"""
    for _ in range(4):
        out, pos, hit = [], 0, False
        for m in re.finditer(r'<div class="blc-cards">', html):
            if m.start() < pos:
                continue
            en = div_end(html, m.start())
            out.append(html[pos:m.start()]); out.append(html[m.end():en - len('</div>')]); pos = en; hit = True
        out.append(html[pos:])
        html = ''.join(out)
        if not hit:
            break
    return html


def group_cards(html):
    """cards that follow each other: numbered ones become a step timeline, the others a card grid;
    a card holding only a short title in front of steps becomes a small heading"""
    out, pos = [], 0
    starts = [m.start() for m in re.finditer(r'<div class="blc-card">', html)]
    i = 0
    while i < len(starts):
        st = starts[i]
        if st < pos:
            i += 1
            continue
        run = []
        cur = st
        while True:
            en = div_end(html, cur)
            run.append((cur, en))
            nxt = len(html) - len(html[en:].lstrip())
            if html.startswith('<div class="blc-card">', nxt):
                cur = nxt
                continue
            break
        inside_grid = html[:st].rstrip().endswith('<div class="blc-cards">')
        if len(run) < 2 or inside_grid:
            i += 1
            continue
        out.append(html[pos:st])
        seg_html, buf, kind = [], [], None
        def flush():
            if not buf:
                return
            if kind == 'n':
                seg_html.append('<div class="blc-steps-grid">%s</div>' % ''.join(b.replace('<div class="blc-card">', '<div class="blc-card blc-step">', 1) for b in buf))
            else:
                seg_html.append('<div class="blc-cards">%s</div>' % ''.join(buf))
        for j, (a, b) in enumerate(run):
            card = html[a:b]
            numbered = '<div class="blc-card-n">' in card
            title_only = not re.search(r'<p[\s>]', card) and 'blc-more' not in card and len(plain(card)) < 60
            next_numbered = j + 1 < len(run) and '<div class="blc-card-n">' in html[run[j + 1][0]:run[j + 1][1]]
            if title_only and not numbered and next_numbered:
                flush(); buf, kind = [], None
                seg_html.append('<h3 class="blc-subhead">%s</h3>' % esc(plain(card)))
                continue
            k = 'n' if numbered else 'c'
            if kind and k != kind:
                flush(); buf = []
            kind = k
            buf.append(card)
        flush()
        out.append(''.join(seg_html))
        pos = run[-1][1]
        i += 1
    out.append(html[pos:])
    return ''.join(out)


def editorial(html):
    """long text sections (heading + paragraphs only): heading on the left (stays in view), text on the right"""
    def fix(m):
        attrs, inner = m.group(1), m.group(2)
        if re.search(r'blc-cols|blc-cards|blc-accs|<img|blc-table|blc-steps|blc-tabs|blc-cta|blc-card|blc-logos|blc-gallery|blc-embed|<form', inner):
            return m.group(0)
        h = re.match(r'\s*((?:<p class="blc-c">.*?</p>\s*)?<h2[^>]*>.*?</h2>)(.*)$', inner, re.S)
        if not h or len(plain(h.group(2))) < 450:
            return m.group(0)
        return '<section class="blc-sec blc-edit"%s><div class="blc-wrap"><div class="blc-edit-g"><div class="blc-edit-h">%s</div><div class="blc-edit-b">%s</div></div></div></section>' % (attrs, h.group(1), h.group(2))
    return re.sub(r'<section class="blc-sec"([^>]*)><div class="blc-wrap">((?:(?!<section).)*?)</div></section>', fix, html, flags=re.S)


def visual_panels(html, path=''):
    """a column that only held a decorative WordPress picture: a drawing made in code that fits the page
    (visa card and plane, attested document, trade licence, tax invoice), a different one each time on the page"""
    from illus import KINDS, kind_for
    order = kind_for(path)
    n = [0]
    def fix(m):
        k = order[n[0] % len(order)]
        n[0] += 1
        return '<div class="blc-col blc-visual"><div class="blc-visual-in blc-ill">%s</div></div>' % KINDS[k]()
    return re.sub(r'<div class="blc-col blc-colcard"><div class="blc-card-ic blc-ictile">(<svg(?:(?!</svg>).)*</svg>)</div></div>', fix, html, flags=re.S)


def long_titles(html):
    """cards whose title is a whole sentence: a short bold title and normal text"""
    def fix(m):
        t = m.group(1)
        txt = plain(t)
        if len(txt) <= 58:
            return m.group(0)
        parts = re.split(r'\s+[—–-]\s+|:\s+', txt, maxsplit=1)
        if len(parts) == 2 and len(parts[0]) < 60:
            return '<h3>%s</h3><p>%s</p>' % (esc(parts[0]), esc(parts[1][:1].upper() + parts[1][1:]))
        return '<p class="blc-card-lead">%s</p>' % esc(txt)
    return re.sub(r'(?<=</div>)<h3>((?:(?!</?div|</h3>|<h3).)*)</h3>(?!<p>)', fix, html)


MISSING = {}


def local_pictures(html):
    """pictures: the site's own copy; a picture not downloaded yet is listed for the fetch workflow and left out"""
    def ext(m):
        url = m.group(1)
        host, rest = re.match(r'https?://([^/]+)(/.*)', url).groups()
        if 'brightlinkconsulting.ae' in host:
            dest = rest
        else:
            dest = '/wp-content/ext/' + host + rest
        if os.path.exists(os.path.join(ROOT, 'public') + dest):
            return 'src="%s"' % dest
        MISSING[url] = dest
        return m.group(0)
    html = re.sub(r'src="(https?://[^"]+\.(?:png|jpe?g|webp|gif|svg|avif))"', ext, html)
    def loc(m):
        src = m.group(1)
        if os.path.exists(os.path.join(ROOT, 'public') + src):
            return m.group(0)
        alt = re.sub(r'\.(png|jpe?g)\.webp$', r'.\1', src)
        if alt != src and os.path.exists(os.path.join(ROOT, 'public') + alt):
            return m.group(0).replace(src, alt)
        MISSING['https://brightlinkconsulting.ae' + src] = src
        return m.group(0)
    html = re.sub(r'src="(/wp-content/[^"]+)"', loc, html)
    # logo cells and gallery tiles whose picture is not here yet: leave them out (no broken pictures)
    def drop(m):
        s2 = re.search(r'src="([^"]+)"', m.group(0))
        if s2 and s2.group(1).startswith('/') and not os.path.exists(os.path.join(ROOT, 'public') + s2.group(1)):
            return ''
        return m.group(0)
    html = re.sub(r'<span class="blc-logo-i"[^>]*><img [^>]*></span>', drop, html)
    return html


MEGA = None


def services_mega():
    """the Services menu: every service, grouped, shown when the pointer rests on Services"""
    global MEGA
    if MEGA is None:
        items = dir_items()
        cols = []
        land = {'golden': '/golden-visa/', 'setup': '/business-setup/', 'visa': '/services/visa-services/', 'tax': '/services/tax-and-vat-consultancy/', 'legal': '/services/legalization-and-attestation-services/', 'pro': '/services/pro-services-in-dubai/'}
        for k, n, ic, _ in GROUPS:
            its = [q for g, q in items if g == k]
            if not its:
                continue
            links = '<div class="blc-mega-list">%s</div>' % ''.join('<a href="%s">%s</a>' % (attr(q['path']), esc(plain(q['title']))) for q in its)
            more = ''
            cols.append('<div class="blc-mega-col"><a class="blc-mega-h" href="%s"><span class="blc-mega-ic">%s</span>%s<i>%d</i></a>%s%s</div>' % (attr(land[k]), svg(ic, 18), esc(n), len(its), links, more))
        MEGA = ('<div class="bl-ddm blc-mega"><div class="blc-mega-g">%s</div><div class="blc-mega-f"><span>%d services across the UAE · one dedicated advisor</span>'
                '<a href="/services/#all-services">Browse all services →</a></div></div>') % (''.join(cols), len(items))
    return MEGA


def rhythm(html, path):
    n = [0]
    def sec(m):
        cls, rest = m.group(1), m.group(2)
        if 'blc-ctasec' in cls:
            return m.group(0)
        n[0] += 1
        bg = '#fff' if n[0] % 2 else '#FAF7F5'
        rest = re.sub(r' style="[^"]*"', '', rest)
        return '<section class="%s" data-n="%02d"%s style="background:%s">' % (cls, n[0], rest, bg)
    html = re.sub(r'<section class="(blc-sec[^"]*)"((?: id="[^"]*")?(?: style="[^"]*")?)>', sec, html)
    return html


PAGE_STYLES = 12
# pages next to each other (in the menu, in a family, in the blog list) never share a design:
# designs are dealt out in order, like cards
_ORDER = {}
for _i, _p in enumerate(sorted(q['path'] for q in pages)):
    _ORDER.setdefault(_p, _i)
for _i, _p in enumerate(q['path'] for q in sorted(posts, key=lambda x: x.get('date', ''), reverse=True)):
    _ORDER.setdefault(_p, _i * 5)   # 5 and 12 share no factor: the blog list walks through every design


def page_style(path):
    """every content page gets its own look (one of the website's page designs), always the same one for that page"""
    if path in _ORDER:
        return _ORDER[path] % PAGE_STYLES
    import hashlib
    return int(hashlib.md5(path.encode()).hexdigest(), 16) % PAGE_STYLES


def dedupe_lists(html):
    """old pages repeat a point's sentence in a sub-list right under it: keep it once"""
    def norm(t):
        return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', t)).strip().lower()
    def fix(m):
        inner = norm(m.group(2))
        return m.group(1) if inner and inner in norm(m.group(1)) else m.group(0)
    return re.sub(r'(<li>(?:(?!</?li[ >]|<ul).)*?)<ul class="blc-list"><li>((?:(?!</?li[ >]|<ul).)*?)</li></ul>', fix, html, flags=re.S)


def chapters(html):
    """long articles: each h2 starts a chapter of its own, so every article can be laid out and animated by chapter;
    short one-line lists become small tags"""
    a = html.find('<article class="blc-article">')
    if a < 0:
        return html
    b = html.find('</article>', a)
    if b < 0:
        return html
    start = a + len('<article class="blc-article">')
    body = html[start:b]
    tag = 'h2' if re.search(r'<h2[ >]', body) else 'h3'
    parts = re.split(r'(?=<%s[ >])' % tag, body)
    out = []
    for i, part in enumerate(parts):
        if not part.strip():
            continue
        if i == 0 and not part.startswith('<' + tag):
            out.append('<div class="blc-chap blc-chap-0">%s</div>' % part)
        else:
            out.append('<section class="blc-chap" data-c="%02d">%s</section>' % (len(out) + (0 if out and 'blc-chap-0' in out[0] else 1), part))
    body = ''.join(out)
    def chips(m):
        items = re.findall(r'<li>(.*?)</li>', m.group(1), re.S)
        plain_items = [re.sub(r'<[^>]+>', '', x).strip() for x in items]
        if len(items) >= 4 and all(0 < len(x) <= 42 and '<ul' not in y for x, y in zip(plain_items, items)):
            return '<ul class="blc-list blc-tags">%s</ul>' % m.group(1)
        return m.group(0)
    body = re.sub(r'<ul class="blc-list">((?:(?!</?ul).)*?)</ul>', chips, body, flags=re.S)
    return html[:start] + body + html[b:]


def more_drawings(html, path):
    """service pages: the empty space under a lonely heading gets one of the code drawings (two per page at most)"""
    if 'blc-article' in html:
        return html
    from illus import KINDS, kind_for
    order = kind_for(path)
    have = html.count('class="ill"')
    n = [have]
    def add(m):
        if n[0] >= 2:
            return m.group(0)
        k = order[n[0] % len(order)]
        n[0] += 1
        return m.group(1) + '<div class="blc-ill blc-ill-s">%s</div>' % KINDS[k]() + m.group(2)
    html = re.sub(r'(<div class="(?:blc-col|blc-edit-h)"><h2[^>]*>(?:(?!</h2>|<div).)*</h2>)(</div>)', add, html, flags=re.S)
    return html


def balance_cols(html):
    """two columns where one is long and the other nearly empty: one flowing column instead (no big empty side);
    a long run of short sub-headed parts becomes a grid of boxes"""
    if 'blc-article' in html:
        return html
    out, pos = [], 0
    for m in re.finditer(r'<div class="blc-cols blc-cols-2">', html):
        if m.start() < pos:
            continue
        end = div_end(html, m.start())
        inner = html[m.end():end - 6]
        cols, p = [], 0
        while True:
            k = inner.find('<div class="blc-col', p)
            if k < 0:
                break
            e = div_end(inner, k)
            cols.append(inner[k:e]); p = e
        media = lambda c: any(t in c for t in ('<img', '<iframe', 'class="ill"', 'blc-visual', '<video'))
        empty_col = len(cols) == 2 and any(len(plain(c).strip()) < 3 and not media(c) for c in cols)
        if empty_col or (len(cols) == 2 and 'blc-visual' not in inner and '<img' not in inner):
            a, b = (len(plain(c)) for c in cols)
            lo, hi = sorted((a, b))
            if empty_col or (hi > 1800 and lo * 5 < hi):
                body = ''.join(re.sub(r'^<div class="blc-col[^"]*">|</div>$', '', c) for c in sorted(cols, key=lambda c: len(plain(c))))
                out.append(html[pos:m.start()]); out.append('<div class="blc-flow">%s</div>' % body); pos = end
    out.append(html[pos:])
    html = ''.join(out)
    def grid(m):
        parts = re.split(r'(?=<h3[ >])', m.group(0))
        parts = [x for x in parts if x.strip()]
        bal = all(x.count('<%s' % t) == x.count('</%s>' % t) for x in parts for t in ('li', 'ul', 'ol', 'p', 'blockquote', 'table'))
        if not bal or len(parts) < 4 or any(len(plain(x)) > 650 or '<div' in x or '<figure' in x for x in parts):
            return m.group(0)
        wide = ' blc-h3cards-wide' if max(len(plain(x)) for x in parts) > 300 else ''
        return '<div class="blc-cards blc-h3cards%s">%s</div>' % (wide, ''.join('<div class="blc-card">%s</div>' % x for x in parts))
    html = re.sub(r'(?:<h3[ >](?:(?!<h2|<h3[ >]|<section|</section|<div|</div|<article|</article).)*){4,}', grid, html, flags=re.S)
    return html


def dedupe_ctas(html):
    """the same call-to-action box twice on one page: keep the first"""
    seen = set()
    def fix(m):
        h = re.search(r'<h2[^>]*>(.*?)</h2>', m.group(0), re.S)
        key = plain(h.group(1))[:60].lower() if h else None
        if key and key in seen:
            return ''
        if key:
            seen.add(key)
        return m.group(0)
    return re.sub(r'<section class="blc-sec blc-ctasec"[^>]*>.*?</section>', fix, html, flags=re.S)


def office_section(html):
    """the old "Visit Our Office" block (map + three plain columns): a fresh office card with a live open/closed sign"""
    from icons import svg as ic
    def fix(m):
        sec = m.group(0)
        fr = re.search(r'<iframe [^>]*></iframe>', sec)
        if not fr:
            return sec
        n = re.search(r'data-n="(\d+)"', sec)
        days = [('Mon', 'Monday'), ('Tue', 'Tuesday'), ('Wed', 'Wednesday'), ('Thu', 'Thursday'), ('Fri', 'Friday'), ('Sat', 'Saturday'), ('Sun', 'Sunday')]
        week = ''.join('<li data-d="%d"><span>%s</span><b>%s</b></li>' % ((i + 1) % 7, full, '9:00 – 18:00' if i < 6 else 'Closed') for i, (_, full) in enumerate(days))
        addr = 'Office M08-27, M1 Floor, Crystal Tower, Millennium Central, Al Asayel Street, Business Bay, Dubai'
        return (
            '<section class="blc-sec blc-office"%s><div class="blc-wrap">'
            '<div class="of-head"><div><span class="of-kick">%s Business Bay, Dubai</span><h2 id="visit-our-office">Visit our office</h2>'
            '<p>Drop in for a chat about your plans, or book a time and an advisor will have your file ready.</p></div>'
            '<span class="of-live" aria-live="polite"><i></i><em>Mon – Sat, 9:00 – 18:00</em></span></div>'
            '<div class="of-grid">'
            '<div class="of-map">%s<a class="of-dir" href="https://www.google.com/maps/dir/?api=1&amp;destination=Brightlink+Management+Consultancy+Crystal+Tower+Business+Bay+Dubai" target="_blank" rel="noopener">%s Get directions</a></div>'
            '<div class="of-info">'
            '<div class="of-card of-addr"><span class="of-ic">%s</span><div><small>Address</small><p>%s</p>'
            '<button type="button" class="of-copy" data-copy="%s">Copy address</button></div></div>'
            '<a class="of-card" href="tel:+971566556645"><span class="of-ic">%s</span><div><small>Call us</small><p>+971 56 655 6645</p></div><span class="of-go">&rarr;</span></a>'
            '<a class="of-card" href="mailto:info@brightlinkconsulting.ae"><span class="of-ic">%s</span><div><small>Email</small><p>info@brightlinkconsulting.ae</p></div><span class="of-go">&rarr;</span></a>'
            '<a class="of-card of-wa" href="https://wa.me/971566556645" target="_blank" rel="noopener"><span class="of-ic">%s</span><div><small>WhatsApp</small><p>Usually replies within the hour</p></div><span class="of-go">&rarr;</span></a>'
            '</div>'
            '<div class="of-hours"><div class="of-hours-h"><span class="of-ic">%s</span><div><small>Opening hours</small><p>Dubai time (GST)</p></div></div><ul>%s</ul>'
            '<a class="blc-btn of-book" href="/contact-us/">Book an appointment</a></div>'
            '</div></div></section>'
        ) % (' data-n="%s"' % n.group(1) if n else '', ic('map-pin', 14), fr.group(0), ic('arrow', 16), ic('map-pin', 22), addr, addr,
             ic('phone', 22), ic('chat', 22), ic('chat', 22), ic('clock', 22), week)
    html = re.sub(r'<section class="blc-sec"[^>]*><div class="blc-wrap"><h2[^>]*>\s*Visit Our Office\s*</h2>.*?</section>', fix, html, flags=re.S)
    # the same block sitting at the end of a longer section: close that section, then the new office card
    def tail(m):
        return '</div></section>' + fix(m)
    return re.sub(r'<h2[^>]*>\s*Visit Our (?:<mark>)?Office(?:</mark>)?\s*</h2>\s*<div class="blc-cols blc-cols-3">(?:(?!</section>).)*?</div></section>', tail, html, flags=re.S)


def empty_reviews(html):
    """old "what our customers say" blocks whose review widget is gone: only a heading and a "write a review" link left"""
    def fix(m):
        sec = m.group(0)
        body = re.sub(r'<h2[^>]*>.*?</h2>', '', sec, flags=re.S)
        body = re.sub(r'Write a Review[^<]*|Learn more[^<]*|See what our clients[^<]*', '', body, flags=re.I)
        return '' if len(plain(body).strip()) < 120 else sec
    return re.sub(r'<section class="blc-sec(?: [^"]*)?"[^>]*>(?:(?!</section>).)*?<h2[^>]*>(?:(?!</h2>).)*(?:Happy Customers|Clients Are Saying|Our Clients Say|Testimonials|Customer Reviews)(?:(?!</section>).)*</section>', fix, html, flags=re.S | re.I)


_FOOTER = []


def site_footer():
    """the light footer, built by the same code the running site uses (src/lib/vs/sitefooter-render.js)"""
    if not _FOOTER:
        import subprocess
        js = ("import {footerHtml} from './src/lib/vs/sitefooter-render.js';"
              "import fs from 'fs';const d=JSON.parse(fs.readFileSync('./src/lib/vs/sitefooter-default.json','utf8'));"
              "process.stdout.write(footerHtml(d.footer,d.icons));")
        _FOOTER.append(subprocess.run(['node', '--input-type=module', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    return _FOOTER[0]


def tidy_boxes(html, path=''):
    """box rows sized by how much they hold: long boxes become wide panels (text in two columns),
    medium ones two or three to a row; text-only sections get a centred reading column;
    the empty space under a left-hand heading gets a small "ask an advisor" card"""
    out, pos = [], 0
    for m in re.finditer(r'<div class="blc-cols blc-cols-([3-6])">', html):
        if m.start() < pos:
            continue
        end = div_end(html, m.start())
        inner = html[m.end():end - 6]
        cols, p = [], 0
        while True:
            k = inner.find('<div class="blc-col', p)
            if k < 0:
                break
            e = div_end(inner, k)
            cols.append(inner[k:e]); p = e
        lens = [len(plain(c)) for c in cols] or [0]
        media = '<img' in inner or 'class="ill"' in inner or 'blc-visual' in inner
        cls = ''
        if not media and max(lens) > 850:
            cls = ' blc-cols-long'
        elif not media and sum(lens) / len(lens) > 360:
            cls = ' blc-cols-mid'
        if cls:
            out.append(html[pos:m.start()]); out.append('<div class="blc-cols blc-cols-%s%s">' % (m.group(1), cls)); pos = m.end()
    out.append(html[pos:])
    html = ''.join(out)
    if 'blc-article' in html:
        return html
    # text-only sections: one centred reading column
    def narrow(m):
        body = m.group(2)
        if re.search(r'blc-cols|blc-cards|blc-fig|<img|<iframe|<table|blc-edit-g|blc-steps|blc-vsteps|blc-dgrid|blc-flow|class="ill"|blc-office|blc-gs|gs-|sm-|blc-accs', body) or 'rf-sec' in m.group(1) or 'wd-sec' in m.group(1):
            return m.group(0)
        if len(plain(body)) < 220:
            return m.group(0)
        return m.group(1).replace('<div class="blc-wrap">', '<div class="blc-wrap blc-narrow">', 1) + body
    html = re.sub(r'(<section class="blc-sec(?! blc-ctasec)[^"]*"[^>]*><div class="blc-wrap">)(.*?)(?=</div></section>)', narrow, html, flags=re.S)
    # heading-left sections with a long text: a small advisor card under the heading (2 per page at most)
    n = [0]
    def card(m):
        if n[0] >= 2 or 'class="ill"' in m.group(1) or len(plain(m.group(2))) < 900:
            return m.group(0)
        n[0] += 1
        c = ('<div class="blc-askcard"><b>Questions about this?</b><p>An advisor answers on WhatsApp, usually within the hour.</p>'
             '<div><a href="https://wa.me/971566556645" target="_blank" rel="noopener">WhatsApp</a><a href="tel:+971566556645">Call</a></div></div>')
        return m.group(1) + c + '</div>' + m.group(2)
    html = re.sub(r'(<div class="blc-edit-h">(?:(?!</div>).)*?)</div>(<div class="blc-edit-b">(?:(?!<section).)*)', card, html, flags=re.S)
    return html


def showcase(html, path):
    """the home page's best touches on content pages, a different one per design:
    floating badges on the first picture, stacked slides that pile up as you scroll, and a fanned card deck"""
    if 'blc-article' in html:
        return html
    v = page_style(path)
    # floating badges on the first picture that sits beside text
    html = re.sub(r'(<div class="blc-col"><figure class="blc-fig)(">.*?)(</figure>)',
                  lambda m: m.group(1) + ' blc-fig-badges' + m.group(2) +
                  '<span class="fb fb1"><i>★</i><span><b>Rated 4.8 / 5</b><small>45 Google reviews</small></span></span>'
                  '<span class="fb fb2"><i>✓</i><span><b>DET licensed</b><small>Licence no. 1053387</small></span></span>' + m.group(3),
                  html, count=1, flags=re.S)
    def kids(start):
        end = div_end(html, start)
        inner = html[html.find('>', start) + 1:end - 6]
        out, p = [], 0
        while True:
            k = inner.find('<div class="blc-card', p)
            if k < 0:
                break
            e = div_end(inner, k)
            out.append(inner[k:e]); p = e
        return out
    done = False
    for m in re.finditer(r'<div class="blc-cards( blc-h3cards)?">', html):
        cards = kids(m.start())
        if not cards:
            continue
        lens = [len(plain(c)) for c in cards]
        if v in (3, 8, 11) and 4 <= len(cards) <= 8 and max(lens) <= 280 and '<img' not in ''.join(cards):
            cls = 'blc-deck'
        elif v in (1, 4, 7, 10) and 3 <= len(cards) <= 8 and max(lens) <= 650 and min(lens) >= 110:
            cls = 'blc-stack'
        else:
            continue
        html = html[:m.start()] + m.group(0).replace('class="blc-cards', 'class="blc-cards ' + cls, 1) + html[m.end():]
        done = True
        break
    return html


def size_cards(html):
    """card rows sized by what the cards hold: long cards two to a row, very long ones as wide panels"""
    out, pos = [], 0
    for m in re.finditer(r'<div class="blc-cards((?: [a-z0-9-]+)*)">', html):
        if m.start() < pos or re.search(r'blc-deck|blc-stack|blc-h3cards', m.group(1)):
            continue
        end = div_end(html, m.start())
        inner = html[m.end():end - 6]
        lens, p = [], 0
        while True:
            k = inner.find('<div class="blc-card', p)
            if k < 0:
                break
            e = div_end(inner, k)
            lens.append(len(plain(inner[k:e]))); p = e
        if not lens:
            continue
        cls = ' blc-cards-panel' if max(lens) > 900 else ' blc-cards-wide' if max(lens) > 300 else ''
        if cls:
            out.append(html[pos:m.start()]); out.append('<div class="blc-cards%s%s">' % (m.group(1), cls)); pos = m.end()
    out.append(html[pos:])
    return ''.join(out)


def review_band(html):
    """the old "Write a Review / Learn more" leftover (its review widget is gone): a clear Google rating band"""
    def fix(m):
        g, href = m.group(1), m.group(2)
        return ('<div class="blc-gband"><div class="g-l"><span class="g-logo">%s</span><div><b>4.9 out of 5</b>'
                '<span class="g-stars" aria-hidden="true">★★★★★</span><small>Rated by our clients on Google</small></div></div>'
                '</div>') % g
    return re.sub(r'<div class="blc-card"><div class="blc-card-ic blc-google">(<svg.*?</svg>)</div><h3>Write a Review[^<]*</h3><a class="blc-more" href="([^"]+)">[^<]*</a></div>', fix, html, flags=re.S)


def apply_links(html, path):
    """content pages: "Book an Appointment" becomes "Apply now", and every Apply link opens the form
    with this page's service already chosen (the main HTML pages keep their own links)"""
    if '/blc/dc-runtime.js' in html:
        return html
    slug = path.strip('/').split('/')[-1] if path.strip('/') else ''
    q = ('?service=' + slug) if slug and not re.match(r'^(category|articles|glossary|sitemap|contact-us|about-us|our-team|our-ventures)$', slug) else ''
    html = re.sub(r'<a class="blc-btn blc-btn-2" href="[^"]*"(?: target="_blank" rel="noopener")?>\s*Book an Appointment\s*</a>',
                  '<a class="blc-btn blc-btn-2" href="/portal/apply%s">Apply now</a>' % q, html)
    if q:
        html = html.replace('href="/portal/apply"', 'href="/portal/apply%s"' % q)
    return html


def fill_icons(html):
    """no empty corners: every box gets an icon that fits its words, and a heading standing alone on the left
    gets a large soft icon of its topic"""
    from icons import pick, svg as isvg
    def card(m):
        rest = m.group(2)
        if re.match(r'\s*<(?:div|span) class="(?:blc-card-ic|blc-ictile|blc-card-n|blc-card-m|blc-person|blc-dcard-ic)', rest) or re.match(r'\s*<(?:img|figure)', rest):
            return m.group(0)
        t = plain(rest[:300])
        if len(t) < 3:
            return m.group(0)
        return m.group(1) + '<div class="blc-card-ic blc-auto-ic">%s</div>' % isvg(pick(t), 22) + rest
    html = re.sub(r'(<div class="blc-card">)((?:(?!</div>).){0,300})', card, html, flags=re.S)
    def head(m):
        return m.group(1) + '<span class="blc-hicon" aria-hidden="true">%s</span>' % isvg(pick(plain(m.group(2))), 40) + m.group(3)
    html = re.sub(r'(<div class="blc-edit-h">)(<h2[^>]*>(?:(?!</h2>).)*</h2>)(</div>)', lambda m: m.group(1) + m.group(2) + '<span class="blc-hicon" aria-hidden="true">%s</span>' % isvg(pick(plain(m.group(2))), 40) + m.group(3), html, flags=re.S)
    return html


def doc_checklist(html, path):
    """the first "documents" list on a page becomes a checklist: tick what you have, see what is missing,
    ask on WhatsApp with the list already written, or apply with the service chosen"""
    if '/blc/dc-runtime.js' in html:
        return html
    h1 = re.search(r'<h1[^>]*>(.*?)</h1>', html, re.S)
    service = plain(h1.group(1)).strip() if h1 else ''
    slug = path.strip('/').split('/')[-1]
    pat = re.compile(r'(<(h[2-4])[^>]*>(?:(?!</h[2-4]>).)*?Documents?(?:(?!</h[2-4]>).)*</\2>(?:\s*<p[^>]*>(?:(?!</p>).){0,300}</p>)?\s*)<ul class="blc-list[^"]*">((?:(?!</ul>).)*)</ul>', re.S | re.I)
    def fix(m):
        items = re.findall(r'<li>(.*?)</li>', m.group(3), re.S)
        if not 3 <= len(items) <= 20 or '<ul' in m.group(3):
            return m.group(0)
        lis = ''.join('<li><label><input type="checkbox"><span class="dc-box" aria-hidden="true"></span><span class="dc-t">%s</span></label></li>' % x.strip() for x in items)
        return (m.group(1) + '<div class="blc-doccheck" data-service="%s">'
                '<div class="dc-head"><span class="dc-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6l1 2h3v15H5V6h3z"/><path d="m9 13 2 2 4-4"/></svg></span>'
                '<div><b>Document checklist</b><small>Tick what you already have. We will tell you what is still needed.</small></div>'
                '<span class="dc-count"><b>0</b> / %d ready</span></div>'
                '<div class="dc-bar" aria-hidden="true"><i></i></div><ul class="dc-list">%s</ul>'
                '<div class="dc-foot"><a class="dc-wa" href="https://wa.me/971566556645" target="_blank" rel="noopener">Ask on WhatsApp what is missing</a>'
                '<a class="dc-apply" href="/portal/apply?service=%s">Apply now</a></div></div>') % (attr(service), len(items), lis, attr(slug))
    return pat.sub(fix, html, count=1)


def gv_calculator(html, path):
    """the Golden Visa cost page: the working calculator under "Calculate Your Golden Visa Cost" """
    if path.rstrip('/') != '/golden-visa-cost-calculator':
        return html
    html, n = re.subn(r'(<h2[^>]*>(?:(?!</h2>).)*Calculate Your Golden Visa Cost(?:(?!</h2>).)*</h2>)',
                      r'\1<div id="gvc" class="gvc" aria-live="polite"><noscript>Please turn on JavaScript to use the calculator.</noscript></div>', html, count=1, flags=re.S)
    if n:
        html = html.replace('</body>', '<script src="/blc/gv-calc.js?v=%s" defer></script></body>' % ASSETS_V, 1)
    return html


def no_outside_pictures(html, path):
    """pictures linked from other websites (they break when that site changes): our own drawing instead"""
    from illus import KINDS, kind_for
    k = kind_for(path)[0]
    return re.sub(r'<img class="blc-img" src="https?://(?!(?:www\.)?brightlinkconsulting\.ae|beautiful-peak)[^"]+"[^>]*>',
                  lambda m: '<span class="blc-ill blc-ill-fig">%s</span>' % KINDS[k](), html)


_FOOTX = []


def footer_extras(html):
    """the website footer (same design): every service from the menu, Google directions, live opening hours,
    real payment logos; no round "back to top" button (the page already has one)"""
    if '<footer' not in html:
        return html
    if not _FOOTX:
        from megamenu import TABS
        from icons import svg as isvg
        cols = []
        import nav2
        chev = '<svg class="bl-fall-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
        for (label, href, groups, _c), ic in zip(nav2.MENUS, ['building', 'passport', 'document', 'receipt', 'chart', 'plane', 'star']):
            n = sum(len(items) for _g, items in groups)
            body = ''.join('<p class="bl-fall-gh">%s</p><ul>%s</ul>' % (H.escape(g), ''.join(
                '<li><a class="bl-flink" href="%s"%s>%s</a></li>' % (H.escape(u), ' target="_blank" rel="noopener"' if u.startswith('http') else '', H.escape(t)) for t, u in items)) for g, items in groups)
            cols.append('<details class="bl-fall-col bl-fall-dd"><summary><span class="bl-fall-ic">%s</span><span class="bl-fall-t">%s</span><i>%d</i>%s</summary>'
                        '<div class="bl-fall-body">%s<a class="bl-fall-all" href="%s">View all %s →</a></div></details>' % (isvg(ic, 16), H.escape(label), n, chev, body, H.escape(href), H.escape(label)))
        g = ('<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>'
             '<path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>'
             '<path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>'
             '<path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>')
        ext = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>'
        days = [('Monday', '9:00 AM – 6:00 PM', 1), ('Tuesday', '9:00 AM – 6:00 PM', 2), ('Wednesday', '9:00 AM – 6:00 PM', 3), ('Thursday', '9:00 AM – 6:00 PM', 4),
                ('Friday', '9:00 AM – 6:00 PM', 5), ('Saturday', '9:00 AM – 6:00 PM', 6), ('Sunday', 'Closed', 0)]
        visit = ('<div class="bl-fvisit">'
                 '<div class="bl-fvisit-a"><h3><span class="bl-fall-ic">%s</span>Visit us</h3>'
                 '<p class="bl-faddr">Office M08-27, M1 Floor, Crystal Tower, Millennium Central, Al Asayel Street, Business Bay, Dubai, UAE</p>'
                 '<a class="bl-fdir" href="https://www.google.com/maps/dir/?api=1&amp;destination=Brightlink+Management+Consultancy+Crystal+Tower+Business+Bay+Dubai" target="_blank" rel="noopener">%s<span>Get Directions</span>%s</a>'
                 '<p class="bl-fdir-note">%s Live directions — opens in Google Maps</p></div>'
                 '<div class="bl-fhours" data-hours><div class="bl-fhours-h"><span class="bl-fall-ic">%s</span><b>Business Hours</b><span class="bl-live"><i></i><em>Mon–Sat · 9:00 AM – 6:00 PM</em></span></div>'
                 '<div class="bl-fhours-bar"><i></i></div>'
                 '<ul>%s</ul><small class="bl-fhours-tz">Dubai time (GST, UTC+4)</small></div>'
                 '</div>') % (isvg('map-pin', 16), g, ext, isvg('map-pin', 12), isvg('clock', 16),
                              ''.join('<li data-d="%d"><span>%s</span><b>%s</b></li>' % (d, n, t) for n, t, d in days))
        allsvc = '<div class="bl-fall"><div class="bl-fall-head"><b>All our services</b><a class="bl-flink" href="/sitemap/">Full sitemap →</a></div><div class="bl-fall-grid">%s</div></div>' % ''.join(cols)
        pays = ''.join('<span class="bl-pay%s"><img src="/blc/pay/%s" alt="%s" width="60" height="20" loading="lazy"></span>' % (c, f, n) for f, n, c in
                       [('visa.svg', 'Visa', ''), ('mastercard-full.png', 'Mastercard', ' bl-pay-mc'), ('paypal.svg', 'PayPal', ''), ('apple-pay.svg', 'Apple Pay', ''), ('amex.svg', 'American Express', ''), ('stripe.svg', 'Stripe', ''),
                        ('tabby-chip.png', 'Tabby', ' bl-pay-full'), ('tamara-chip.png', 'Tamara', ' bl-pay-full bl-pay-clear'), ('ziina-chip2.png', 'Ziina', ' bl-pay-full')])
        _FOOTX.extend([allsvc + visit, pays])
    extra, pays = _FOOTX
    # 1) every service, directions and hours, right after the link columns (every copy of the footer on the page)
    out, pos = [], 0
    for m in re.finditer(r'<div class="bl-fgrid"', html):
        if m.start() < pos:
            continue
        end = div_end(html, m.start())
        out.append(html[pos:end]); out.append(extra); pos = end
    out.append(html[pos:])
    html = ''.join(out)
    # 2) payment logos instead of words
    html = re.sub(r'(<span[^>]*>WE ACCEPT</span>)(?:\s*<span[^>]*>[^<]*</span>)+', lambda m: m.group(1) + pays, html)
    # 3) no round back-to-top button in the footer
    html = re.sub(r'<a href="#top"[^>]*aria-label="Back to top"[^>]*>.*?</a>', '', html, flags=re.S)
    return html


def real_documents(html):
    """the framed documents on the home page show the real licence, VAT and chamber certificates"""
    if 'class="fr-doc"' not in html:
        return html
    pics = {'det': ('unified-license', 'Dubai DET unified licence 1053387'), 'vat': ('vat-registration', 'VAT registration certificate, TRN 104189336100003'),
            'chamber': ('chamber-membership', 'Dubai Chamber membership certificate 456074')}
    def fix(m):
        key = m.group(1)
        if key not in pics:
            return m.group(0)
        f, alt = pics[key]
        return m.group(0)[:m.start(2) - m.start(0)] + ('<div class="fr-doc fr-real"><img class="fr-img" src="/blc/docs/%s.webp" alt="%s" loading="lazy" width="760" height="1060">'
                '<span class="fr-ok"><i>✓</i>Verified</span></div>') % (f, alt) + m.group(0)[m.end(2) - m.start(0):]
    return re.sub(r'data-doc="(\w+)"(?:(?!</button>).)*?(<div class="fr-doc">(?:(?!</button>).)*?</div>)(?=</div></div>)', fix, html, flags=re.S)


def prune_template(html):
    """a template page carries every page's design; only the part for this page is kept (much smaller pages)"""
    i = html.find('<template id="dc-template">')
    m = re.search(r'__BL_PAGE="([a-z]+)"', html)
    if i < 0 or not m:
        return html
    flags = {'home': 'isHome', 'about': 'isAbout', 'services': 'isServices', 'golden': 'isGolden', 'setup': 'isSetup',
             'visas': 'isVisas', 'blog': 'isBlog', 'contact': 'isContact'}
    keep = flags.get(m.group(1))
    end = html.find('</template>', i)
    head, tpl, tail = html[:i], html[i:], ''
    for page, flag in flags.items():
        if flag == keep:
            continue
        while True:
            a = tpl.find('<sc-if value="{{ %s }}"' % flag)
            if a < 0:
                break
            depth, p = 0, a
            while True:
                o = tpl.find('<sc-if', p + 1); c = tpl.find('</sc-if>', p + 1)
                if c < 0:
                    break
                if 0 <= o < c:
                    depth += 1; p = o
                else:
                    if depth == 0:
                        tpl = tpl[:a] + tpl[c + 8:]
                        break
                    depth -= 1; p = c
            if c < 0:
                break
    return head + tpl


def calc_links(html, path):
    """"Calculate cost" buttons open our calculator page, not WhatsApp"""
    calc = '/business-setup-cost-calculator-dubai/' if re.search(r'business|company|setup|licen|mainland|free-zone|freezone', path) else '/golden-visa-cost-calculator/'
    def fix(m):
        return '<a class="blc-btn" href="%s">%s</a>' % (calc, m.group(1))
    return re.sub(r'<a class="blc-btn[^"]*" href="(?:https://[^"]*(?:wa\.me|whatsapp)[^"]*|/contact-us/)"[^>]*>((?:Calculate[^<]*|Cost Calculator))</a>', fix, html)


def text_side(html, path):
    """long text-only sections: text starts on one line, and a drawn picture with an "Apply now" card fills the side"""
    from illus import KINDS, kind_for
    pv = re.search(r'class="blc blc-content pv pv-(\d+)"', html)
    if not pv or pv.group(1) == '0' or not path.strip('/') or 'blc-with-side' in html:
        return html
    kinds = kind_for(path)
    slug = path.strip('/').split('/')[-1]
    n = [0]
    def fix(m):
        sec = m.group(0)
        if re.search(r'<figure|blc-cards|<table|<iframe|blc-cols|blc-steps|blc-doccheck|blc-accs|blc-ill|blc-office|blc-gband|<form|blc-vsteps|blc-deck|blc-stack|blc-showcase|rf-sec|wd-sec', sec):
            return sec
        if len(plain(sec)) < 650 or sec.count('<p') < 2:
            return sec
        k = kinds[n[0] % len(kinds)]; n[0] += 1
        side = ('<aside class="blc-side" aria-label="Get help"><div class="blc-side-card"><span class="blc-side-ill">%s</span>'
                '<b>Need help with this?</b><p>An advisor checks your case and tells you the next step, free.</p>'
                '<a class="blc-btn" href="/portal/apply?service=%s">Apply now</a>'
                '<a class="blc-side-wa" href="https://wa.me/971566556645" target="_blank" rel="noopener">Ask on WhatsApp</a></div></aside>') % (KINDS[k](), slug)
        sec = sec.replace('<section class="blc-sec', '<section class="blc-sec blc-textsec', 1)
        return sec[:-len('</div></section>')] + side + '</div></section>'
    return re.sub(r'<section class="blc-sec(?: [^"]*)?"[^>]*><div class="blc-wrap[^"]*">(?:(?!</section>).)*?</div></section>', fix, html, flags=re.S)


def keep_dirs(html):
    """service directories keep their filter: the page engine must not redraw them after a click"""
    def tag(part):
        n = [0]
        def add(m):
            n[0] += 1
            return m.group(1) + ('' if ' id=' in m.group(1) else ' id="blc-dir-%d"' % n[0]) + ' data-mounted="1"'
        return re.sub(r'(<(?:section|div) class="blc-dir[ "][^>]*?)(?=>)', lambda m: m.group(0) if 'data-mounted' in m.group(0) else add(m), part)
    i = html.find('<template id="dc-template">')
    if i < 0:
        return html
    return tag(html[:i]) + tag(html[i:])


FEEL = [
    (r'document|paper|requirement|checklist|what you need', ['Less paperwork stress', 'Nothing left to chance']),
    (r'process|step|how (?:to|it works|we)|procedure|timeline|apply', ['Simple, step by step', 'We walk it with you']),
    (r'cost|fee|price|pricing|budget|charges', ['No hidden surprises', 'Every dirham explained']),
    (r'benefit|advantage|why choose|why brightlink|why us|perk', ['Why clients trust us', 'Made for peace of mind']),
    (r'eligib|who can|qualif|criteria', ['Find out where you stand', 'Your path, made clear']),
    (r'family|spouse|child|parent|dependent', ['Bring your loved ones', 'Family comes first']),
    (r'faq|question', ['Your questions, answered']),
    (r'business|company|licen|setup|free ?zone|mainland', ['Build it with confidence', 'Your business, your way']),
    (r'golden|residen|visa', ['A future you can plan', 'Stay with confidence']),
    (r'tax|vat|account|audit|compliance', ['Stay calm, stay compliant']),
    (r'bank', ['Open doors, faster']),
    (r'attest|legal|translat|notar', ['Accepted the first time']),
]


def feel_labels(html, path):
    """a short, human label above section headings: why this part matters to the reader"""
    if not re.search(r'class="blc blc-content pv pv-\d+"', html) or not path.strip('/'):
        return html
    used, count = set(), [0]
    def fix(m):
        if count[0] >= 7:
            return m.group(0)
        text = plain(m.group(2)).lower()
        for pat, opts in FEEL:
            if re.search(pat, text):
                for o in opts:
                    if o not in used:
                        used.add(o); count[0] += 1
                        return '%s<span class="blc-feel"><i>✦</i>%s</span>%s' % (m.group(1), o, m.group(2))
                return m.group(0)
        return m.group(0)
    return re.sub(r'(<section class="blc-sec(?![^"]*blc-ctasec)[^"]*"[^>]*><div class="blc-wrap[^"]*">(?:<span class="blc-anchor"[^>]*></span>)?)(<h2[^>]*>.*?</h2>)', fix, html, flags=re.S)


STRAY = ['preferred choice for many investors.', 'values, you will not qualify for residency, even if the total property value is higher.',
         'is handled by the relevant authorities after eligibility confirmation.',
         'or high-demand areas increases both eligibility chances and long-term returns.',
         'reduces the risk of falling below eligibility requirements.']


def clean_words(html):
    """leftover half-sentences pasted from other articles are removed (they read as broken text)"""
    for frag in STRAY:
        html = re.sub(r'\.\s+' + re.escape(frag), '.', html)
    return html


TILE_IMG = {'Golden Visa in 3 days': 'golden', 'Business Bay office': 'office', 'Trade licence issued': 'licence', 'Family visas': 'family',
            'Visas worldwide': 'worldwide', 'Bank account opened': 'bank'}


def tile_photos(html):
    """home picture strip: real photos that drift slowly, in place of line drawings"""
    if 'class="bl-tile"' not in html:
        return html
    art = r'<svg aria-hidden="true" viewBox="0 0 300 200"[^>]*><path d="%s"[^>]*>(?:</path>)?</svg>'
    html = re.sub(art % r'\{\{ t\.art \}\}', '<img class="bl-tile-img" src="{{ t.img }}" alt="" loading="lazy" width="600" height="720"><span class="bl-tile-shade"></span>', html)
    def fix(m):
        tile = m.group(0)
        for t, k in TILE_IMG.items():
            if '>%s</b>' % t in tile:
                return re.sub(art % r'[^"]*', '<img class="bl-tile-img" src="/blc/img/tiles/%s.webp" alt="" loading="lazy" width="600" height="720"><span class="bl-tile-shade"></span>' % k, tile, count=1)
        return tile
    return re.sub(r'<article class="bl-tile".*?</article>', fix, html, flags=re.S)


def table_labels(html):
    """every table cell knows its column name, so phones can show each row as a small card"""
    def fix(m):
        t = m.group(0)
        head = re.search(r'<tr[^>]*>(.*?)</tr>', t, flags=re.S)
        if not head:
            return t
        cell = 'th' if '<th' in head.group(1) else 'td'
        names = [plain(x) for x in re.findall(r'<%s[^>]*>(.*?)</%s>' % (cell, cell), head.group(1), flags=re.S)]
        if cell == 'td':
            t = t[:head.start()] + head.group(0).replace('<tr', '<tr class="t-head"', 1) + t[head.end():]
            head = re.search(r'<tr[^>]*>(.*?)</tr>', t, flags=re.S)
        if len(names) < 2:
            return t
        def row(r):
            cells = iter(names)
            return re.sub(r'<td(?![^>]*data-label)', lambda c: '<td data-label="%s"' % H.escape(next(cells, ''), quote=True), r.group(0))
        body = t[head.end():]
        return t[:head.end()].replace('<table', '<table data-stack="1"', 1) + re.sub(r'<tr[^>]*>.*?</tr>', row, body, flags=re.S)
    return re.sub(r'<table(?![^>]*data-stack).*?</table>', fix, html, flags=re.S)


BOOT_HEAD = ('<style id="bl-boot-css">.bl-boot{position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;background:rgba(255,255,255,.72);'
             'opacity:0;pointer-events:none;transition:opacity .2s}.bl-boot.on{opacity:1;pointer-events:auto}'
             '.bl-boot i{position:relative;width:76px;height:76px;display:grid;place-items:center}'
             '.bl-boot i::before{content:"";position:absolute;inset:0;border-radius:50%;border:3px solid #fde2e4;border-top-color:#EB2433;animation:blBootR .8s linear infinite}'
             '.bl-boot img{width:50px;height:50px;border-radius:14px}'
             '@keyframes blBootR{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.bl-boot i::before{animation:none}}</style>'
             '<script>(function(){var T=0,B=null;function hide(){clearTimeout(T);if(B){B.remove();B=null}}'
             'addEventListener("pageshow",hide);addEventListener("pagehide",function(){clearTimeout(T)});'
             'document.addEventListener("click",function(e){if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;'
             'var a=e.target.closest&&e.target.closest("a[href]");if(!a||a.target==="_blank"||a.hasAttribute("download"))return;'
             'var u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname===location.pathname)return;'
             'if(/\\.(pdf|png|jpe?g|webp|svg|zip)$/i.test(u.pathname))return;'
             'clearTimeout(T);T=setTimeout(function(){if(B||e.defaultPrevented||a.matches(".tb-calc,[data-no-boot],[role=button]"))return;B=document.createElement("div");B.className="bl-boot";B.setAttribute("aria-hidden","true");'
             'B.innerHTML=\'<i><img src="/wp-content/uploads/2026/09/cropped-brightlink-consulting-web-icon-192x192.png" alt="" width="50" height="50"></i>\';'
             'document.body.appendChild(B);requestAnimationFrame(function(){B&&B.classList.add("on")});setTimeout(hide,12000)},700)});})();</script>')
BOOT_BODY = ''
V2_WAIT = '<style id="v2-wait-css">html.v2-wait body .bl-page{opacity:0!important;animation:none!important;visibility:hidden!important}</style><script>(function(){var p=location.pathname.toLowerCase().replace(/^\\/[a-z]{2}(?=\\/)/,\'\');if(/^\\/(services|business-setup|golden-visa)\\/[^/]+\\/$|^\\/(golden-visa-(for|uae-for|through|with|uae-through)-[^/]+|uae-golden-visa-(for|through|off-plan)[^/]*|uae-cultural-creative-visa|golden-residency-uae|check-uae-golden-visa-eligibility-online|uae-family-visa-sponsorship|outstanding-student-golden-visa|renewal-of-golden-visa-uae|resale-property-golden-visa-dubai|hotel-apartments-golden-visa-uae)\\/$/.test(p)){var h=document.documentElement;h.classList.add(\'v2-wait\');setTimeout(function(){h.classList.remove(\'v2-wait\')},2500)}})();</script>'


def boot_icon(html):
    """app feel: our icon shows only when a page is slow to come (never on a fast load)"""
    if 'bl-boot-css' in html:
        return html
    html = re.sub(r'(<head[^>]*>)', lambda m: m.group(1) + V2_WAIT + BOOT_HEAD, html, count=1)
    return html


# headings split into one tag per word (for the word-by-word animation) carry their whole English sentence, so other
# languages can show one translated sentence instead of words translated one at a time (which reads scrambled)
FULL_SENTENCES = set()
def full_sentence(html):
    def rep(m):
        tag, attrs, body = m.group(1), m.group(2), m.group(3)
        if 'data-full=' in attrs:
            return m.group(0)
        hl = ''
        if 'class="bl-w"' not in body:
            # a heading with a highlighted word or phrase ("Browse our services like a <span>bookshelf</span>"): in other
            # languages it is translated as one sentence (word by word the grammar breaks); the highlight stays on its end
            if tag == 'p' or re.search(r'<(a|button|input|select|textarea|img|br)\b', body):
                return m.group(0)
            spans = list(re.finditer(r'<(span|em|i|mark|strong|b)\b[^>]*>(?:(?!</?\1\b)[\s\S])*?[A-Za-z](?:(?!</?\1\b)[\s\S])*?</\1>', body))
            if not spans or not re.search(r'[A-Za-z]', re.sub(r'<[^>]+>[\s\S]*?</[^>]+>', '', body)):
                return m.group(0)
            # a label pill or badge next to the title ("Free Consultation <em class="fv-tag">Instant</em>") is not part of the sentence
            if any(re.search(r'class="[^"]*(tag|badge|pill|chip|label|count|num|kicker|meta)', sp.group(0)[:sp.group(0).find('>')]) for sp in spans):
                return m.group(0)
            if not re.sub(r'<[^>]+>|&[a-z]+;|[\s.,!?;:—–-]', '', body[spans[-1].end():]):
                hl = ' data-hl="end"'
        txt = re.sub(r'\s+', ' ', H.unescape(re.sub(r'<svg[\s\S]*?</svg>|<[^>]+>', ' ', body))).strip()
        txt = re.sub(r'\s+([,.!?;:])', r'\1', txt)
        if not txt:
            return m.group(0)
        FULL_SENTENCES.add(txt)
        return '<%s%s data-full="%s"%s>%s</%s>' % (tag, attrs, H.escape(txt, quote=True), hl, body, tag)
    return re.sub(r'<(h1|h2|h3|p)(\b[^>]*)>([\s\S]*?)</\1>', rep, html)

def link_chips(html):
    """links written as plain underlined text in the page body read as buttons: a row of links ("A · B · C") becomes a row
    of chips, and a link that stands alone in its paragraph becomes a small outlined button (header and footer untouched)"""
    i = html.find('<footer')
    head, tail = (html[:i], html[i:]) if i > 0 else (html, '')
    j = head.find('</header>')
    top, head = (head[:j], head[j:]) if j > 0 else ('', head)
    SEP = r'\s*(?:·|&middot;|&#183;|\|)\s*'
    def row(m):
        tag, attrs, inner = m.group(1), m.group(2) or '', m.group(3)
        if len(re.findall(r'</a>' + SEP + r'<a\b', inner)) < 1 or 'class="' in attrs and 'bl-chips' in attrs:
            return m.group(0)
        inner = re.sub(r'(</a>)' + SEP + r'(?=<a\b)', r'\1 ', inner)
        inner = re.sub(r'(</a>)\s*[.;]?\s*$', r'\1', inner)
        if 'class="' in attrs:
            attrs = attrs.replace('class="', 'class="bl-chips ', 1)
        else:
            attrs += ' class="bl-chips"'
        return '<%s%s>%s</%s>' % (tag, attrs, inner, tag)
    head = re.sub(r'<(p|div|small)((?:\s[^>]*)?)>((?:(?!</?(?:p|div|small)\b).){0,3000}?)</\1>', row, head, flags=re.S)
    head = re.sub(r'<p>(\s*<a\b(?![^>]*class="[^"]*\b(?:btn|cta|blc-btn|bl-btn))[^>]*>[^<]{1,90}</a>\s*)</p>', r'<p class="bl-linkbtn">\1</p>', head)
    # the chip draws its own arrow
    head = re.sub(r'(<(?:p|div|small) class="(?:bl-chips|bl-linkbtn)[^"]*"[^>]*>)(.*?)(</(?:p|div|small)>)',
                  lambda m: m.group(1) + re.sub(r'\s*(?:→|↗|›|&rarr;)\s*(</a>)', r'\1', m.group(2)) + m.group(3), head, flags=re.S)
    return top + head + tail


def tidy_labels(html):
    """content before the footer: a one-line label above a heading (a lone bold bullet or line, e.g. "FAQs") becomes the
    section kicker, and notes that start "Important:", "Note:", "Tip:", "Disclaimer:" become highlighted note boxes"""
    i = html.find('<footer')
    head, tail = (html[:i], html[i:]) if i > 0 else (html, '')
    head = re.sub(r'<ul class="blc-list"><li>((?:<(?:strong|b)>)*(?:<mark>)?)([^<]{1,48})((?:</mark>)?(?:</(?:strong|b)>)*)</li></ul>(?=<h2)',
                  lambda m: '<p class="blc-kicker">%s</p>' % m.group(2).strip(), head)
    head = re.sub(r'<p( class="blc-anim")?>((?:FAQs?|Frequently asked questions)\b[^<]{0,60})</p>(?=<h2)', lambda m: '<p class="blc-kicker">%s</p>' % m.group(2).strip(), head, flags=re.I)
    head = re.sub(r'<p>(?=(?:<(?:strong|b|em)>)+\s*(?:Important|Note|Please note|Tip|Pro tip|Disclaimer|Warning|Remember)\b)', '<p class="blc-callout">', head)
    return head + tail


def dedupe_nested(html):
    """a list item that repeats its own sub-list as plain text keeps only its label"""
    def fix(m):
        pre, inner = m.group(1), m.group(2)
        items = [plain(x).strip() for x in re.findall(r'<li>(.*?)</li>', inner, flags=re.S)]
        if len(items) < 2:
            return m.group(0)
        flat = re.sub(r'\s+', ' ', plain(pre)).strip()
        first = flat.find(items[0])
        if first < 0 or not all(it in flat for it in items):
            return m.group(0)
        label = flat[:first].strip()
        if not label:
            return m.group(0)
        return '<li>%s<ul class="blc-list">%s</ul>' % (H.escape(label, quote=False), inner)
    return re.sub(r'<li>((?:(?!<li>|</li>|<ul).)+?)<ul class="blc-list">((?:(?!</ul>).)*)</ul>', fix, html, flags=re.S)


RATING = [(r'4\.9( on Google)', r'4.8\1'), (r'Rated 4\.9 / 5', 'Rated 4.8 / 5'), (r'>4\.9<', '>4.8<'), (r'>4\.9★', '>4.8★'),
          (r'★ 4\.9 on', '★ 4.8 on'), (r'4\.9 out of 5', '4.8 out of 5')]


def real_rating(html):
    """the Google rating shown everywhere is the real one (4.8 on Google Maps)"""
    for a, b in RATING:
        html = re.sub(a, b, html)
    return html


def _runtime_list(name):
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'blc', 'dc-runtime.js')).read()
    m = re.search(r'\b%s: \[(.*?)\n\s*\],' % name, src, flags=re.S)
    if not m:
        return []
    return [dict(re.findall(r"(\w+): '((?:[^'\\]|\\.)*)'", row)) for row in re.findall(r'\{([^{}]*)\}', m.group(1))]


def fill_compare(html):
    """the Mainland / Free Zone / Offshore table shows its real rows (they were only filled by a script that does not run)"""
    i = html.find('<template id="dc-template">')
    head = html if i < 0 else html[:i]
    if 'Mainland vs Free Zone vs' not in head:
        return html
    rows = _runtime_list('compare')
    if not rows:
        return html
    def fix(m):
        tr = m.group(1)
        out = ''
        for r in rows:
            cells = iter([r.get('k', ''), r.get('a', ''), r.get('b', ''), r.get('c', '')])
            out += re.sub(r'(<td[^>]*>)(</td>)', lambda c: c.group(1) + H.escape(next(cells, ''), quote=False) + c.group(2), tr)
        return '<tbody>' + out + '</tbody>'
    if i >= 0:
        tpl = html[i:]
        def tfix(m):
            tr = m.group(1); out = ''
            for r in rows:
                out += tr.replace('{{ r.k }}', H.escape(r.get('k', ''), quote=False)).replace('{{ r.a }}', H.escape(r.get('a', ''), quote=False)).replace('{{ r.b }}', H.escape(r.get('b', ''), quote=False)).replace('{{ r.c }}', H.escape(r.get('c', ''), quote=False))
            return out
        tpl = re.sub(r'<sc-for list="\{\{ compare \}\}"[^>]*>(.*?)</sc-for>', tfix, tpl, flags=re.S)
        html = html[:i] + tpl
    j = head.find('Mainland vs Free Zone vs')
    k = head.find('<tbody>', j)
    e = head.find('</tbody>', k)
    if k < 0 or e < 0:
        return html
    seg = head[k:e + 8]
    new = re.sub(r'<tbody>(<tr.*?</tr>)</tbody>', fix, seg, count=1, flags=re.S)
    return html[:k] + new + html[e + 8:]


TEAM_NOTE = {
    'Managing Partner': 'Runs day-to-day client delivery and partnerships across every Brightlink service.',
    'Human Resource Manager': 'Builds and supports the Brightlink team — hiring, training and people care.',
    'Policy & Planning Manager': 'Tracks UAE rule changes and turns them into clear plans for each client file.',
    'Customer Service Manager': 'Your first point of contact — keeps every client updated from enquiry to approval.',
    'Director Operations': 'Oversees processing so every file moves through government steps on time.',
    'Public Relations Manager': 'Handles government relations, submissions and approvals for client files.',
    'Public Relations Executive': 'Manages PRO submissions, medicals and biometrics appointments for clients.',
    'Project Manager': 'Coordinates multi-step projects such as company setup and family visas end to end.',
    'Accountant': 'Keeps accounts, invoices and fee breakdowns clear and accurate for every client.',
}


def team_page(html, path):
    """our team: a founder feature card and an even member grid with a short role note on hover"""
    if path.strip('/') != 'our-team':
        return html
    def founder(m):
        img, name, role = m.group(1), m.group(2), m.group(3)
        return ('<div class="tm-founder"><div class="tm-fimg">%s<span class="tm-fbadge">Founder</span></div><div class="tm-fbody">'
                '<p class="tm-fk">Chairman &amp; Founder · Brightlink Group</p><h3>%s</h3><p class="tm-fq">Brightlink was built to make UAE government work simple, transparent and fast — one clear price, one dedicated team, from the first question to the final approval.</p>'
                '<ul class="tm-fl"><li><b>13+</b><span>years in the UAE market</span></li><li><b>4.8★</b><span>Google rating</span></li><li><b>DET</b><span>licence no. 1053387</span></li></ul>'
                '<div class="tm-fc"><a class="blc-btn" href="/contact-us/">Book a consultation</a><a class="blc-btn blc-btn-2" href="https://wa.me/971566556645" target="_blank" rel="noopener">WhatsApp</a></div></div></div>') % (img, re.sub(r'(\S+)$', r'<mark>\1</mark>', name))
    html = re.sub(r'<div class="blc-person"><div class="blc-person-m">(<img class="blc-person-i"[^>]*>)</div><div class="blc-person-b"><b>(Mohammed Bilal Saleem)</b><span>(.*?)</span></div></div>', founder, html, count=2, flags=re.S)
    def member(m):
        img, name, role = m.group(1), m.group(2), plain(m.group(3)).strip()
        note = TEAM_NOTE.get(role, 'Part of the Brightlink team serving clients across the UAE.')
        first = name.split()[0]
        return ('<div class="blc-person tm-card"><div class="blc-person-m">%s<div class="tm-over"><p>%s</p><a href="https://wa.me/971566556645?text=%s" target="_blank" rel="noopener">Message the team →</a></div></div>'
                '<div class="blc-person-b"><b>%s</b><span>%s</span></div></div>') % (img, H.escape(note), quote('Hi Brightlink, I would like to speak with ' + first + '.'), name, H.escape(role))
    html = re.sub(r'<div class="blc-person"><div class="blc-person-m">(<img class="blc-person-i"[^>]*>)</div><div class="blc-person-b"><b>([^<]+)</b><span>(.*?)</span></div></div>', member, html, flags=re.S)
    return html


def stat_cards(html):
    """number + label columns become stat cards that count up (every page)"""
    col = r'<div class="blc-col"><p><strong>([\d.,]+\+?★?)</strong></p><p>([^<]{2,40})</p></div>'
    def fix(m):
        items = re.findall(col, m.group(0))
        cards = ''.join('<div class="st-card"><b class="st-n" data-n="%s">%s</b><span>%s</span></div>' % (H.escape(n), H.escape(n), H.escape(l)) for n, l in items)
        return '<div class="st-grid">%s</div>' % cards
    html = re.sub(r'<div class="blc-cols blc-cols-[2-4]">(?:' + col + r'){2,4}</div>', fix, html)
    return html.replace('<div class="blc-cols blc-cols-3"><div class="blc-col"><h2 id="our-strength-in-numbers">', '<div class="blc-cols blc-cols-3 st-wrap" style="display:grid !important;grid-template-columns:minmax(0,1fr) !important;gap:22px !important"><div class="blc-col"><h2 id="our-strength-in-numbers">')


def hide_uncategorized(html):
    """the 'Uncategorized' label never shows: chip removed, card labels read 'Guide'"""
    html = re.sub(r'<button data-cat="uncategorized">Uncategorized</button>', '', html)
    return html.replace('>Uncategorized</span>', '>Guide</span>')


OFFICE_MAP = """<div class="om3" data-om3>
  <div class="om3-stage om3-real"><iframe class="om3-frame" title="Brightlink office on Google Maps" src="https://maps.google.com/maps?q=25.1936751,55.2893419&amp;z=16&amp;hl=en&amp;output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
  <span class="om3-flag"><span class="om3-head"><img src="/wp-content/uploads/2026/09/cropped-brightlink-consulting-web-icon-192x192.png" alt="" width="34" height="34"></span><span class="om3-stem"></span><span class="om3-dot"></span></span></div>
  <div class="om3-card"><span class="om3-k">We are here</span><b>Crystal Tower, Office M08-27</b><span>M1 Floor, Millennium Central, Al Asayel St, Business Bay, Dubai</span>
    <div class="om3-act"><a class="om3-go" href="https://www.google.com/maps/dir/?api=1&amp;destination=25.1936751,55.2893419" target="_blank" rel="noopener">Get directions</a><a class="om3-ghost" href="https://maps.app.goo.gl/QFGXjvV6yqnNJ6vW7" target="_blank" rel="noopener">View on Google Maps</a></div>
    <span class="om3-hours">Mon–Sat · 9:00 am – 6:00 pm · Walk-ins welcome</span></div>
</div>"""


CONTACT_WAYS = [
    ('https://wa.me/971566556645', 'wa', 'WhatsApp', 'Fastest reply, usually within the hour.', '+971 56 655 6645',
     '<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3.2 3.1z"/><path d="M9 8.5c.2 2.8 2.6 5.3 5.5 5.6l1.3-1.3 2 .9-.4 1.8c-4.8.3-8.9-3.7-8.7-8.6l1.8-.4.9 2z"/>'),
    ('mailto:info@brightlinkconsulting.ae', 'em', 'Email us', 'For all general enquiries.', 'info@brightlinkconsulting.ae',
     '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>'),
    ('mailto:info@brightlinkconsulting.ae', 'vi', 'Visa enquiries', 'Golden Visa questions and documents.', 'info@brightlinkconsulting.ae',
     '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'),
    ('https://t.me/brightlinkgroup', 'tg', 'Telegram', 'Message us on Telegram anytime.', 't.me/brightlinkgroup',
     '<path d="m21 4-18 7 6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/>'),
]


def contact_ways():
    cards = ''.join(
        '<a class="cw-card cw-%s" href="%s"%s><span class="cw-ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg></span>'
        '<span class="cw-go" aria-hidden="true">→</span><b>%s</b><small>%s</small><span class="cw-v">%s</span></a>'
        % (k, h, '' if h.startswith('mailto') else ' target="_blank" rel="noopener"', ic, t, sub, v) for h, k, t, sub, v, ic in CONTACT_WAYS)
    return '<div class="cw-grid">' + cards + '</div>'


CI_ICONS = {
    'OPERATING HOURS': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    'ADDRESS': '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    'PHONE &amp; WHATSAPP': '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
}


def contact_info_icons(html, path):
    """contact page: the hours, address and phone cards each carry an icon"""
    if path.strip('/').lower() != 'contact-us':
        return html
    def card(m):
        label = m.group(2)
        ic = CI_ICONS.get(label.replace('&amp;', '&').replace('&', '&amp;'))
        if not ic:
            return m.group(0)
        return ('<div class="ci-card" style="padding: 16px 18px; border-radius: 18px; background: #fff"><span class="ci-ic" aria-hidden="true">'
                '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">%s</svg></span>'
                '<div class="ci-tx">%s</div></div>') % (ic, m.group(1) + m.group(3))
    return re.sub(r'<div style="padding: 16px 18px; border-radius: 18px; background: #fff">(<b style="display: block; font-size: 12px; letter-spacing: \.14em; color: #C4121F">([^<]+)</b>)(.*?)</div>', card, html, flags=re.S)


def contact_cards(html, path):
    """contact page: the four ways to reach us as clean cards (no office landline)"""
    if path.strip('/').lower() != 'contact-us':
        return html
    html = re.sub(r'<a href="https://wa\.me/971566556645" class="bl-card".*?t\.me/brightlinkgroup</b></span>\s*</a>', lambda m: contact_ways(), html, flags=re.S)
    return re.sub(r'<sc-for list="\{\{ channels \}\}".*?</sc-for>', lambda m: contact_ways(), html, flags=re.S)


FOOT_NOTE = (
    '<div class="bl-flegal">'
    '<p><b>Brightlink Management Consultancy L.L.C</b> is an independent private consultancy and third-party professional services provider, '
    'licensed by Dubai\u2019s Department of Economy and Tourism (DET) under <span class="bl-flegal-lic">Licence No. 1053387</span>. '
    'With the customer\u2019s authorisation, we assist with business setup, visa typing, document preparation, application completion, '
    'and submission through the relevant official channels, including GDRFA Dubai, ICP, DET, MOFA, and MOHRE. Government fees are determined '
    'by the relevant authorities and paid directly to them, while Brightlink\u2019s professional service fees are charged separately and clearly '
    'disclosed before the customer confirms the service. Applicants may also submit applications directly through the official government portals, including '
    '<a href="https://icp.gov.ae/" target="_blank" rel="noopener">ICP</a>, <a href="https://www.gdrfad.gov.ae/" target="_blank" rel="noopener">GDRFA Dubai</a>, '
    '<a href="https://www.mohre.gov.ae/" target="_blank" rel="noopener">MOHRE</a>, and the <a href="https://u.ae/" target="_blank" rel="noopener">UAE Government Portal</a>.</p>'
    '<p><b>Disclaimer:</b> Any prices, timelines, or eligibility information provided on this website are estimates for general guidance only and do not '
    'constitute legal advice or guarantee approval by any government authority.</p>'
    '<p class="bl-flegal-rev"><b>Content last reviewed:</b> %s.</p></div>'
)


FOOT_REF = (
    '<div class="bl-fref"><div class="bl-fref-in">'
    '<span class="bl-fref-k">B2B &amp; corporate partners</span>'
    '<h2>Grow together with our B2B Referral Program</h2>'
    '<p>Refer clients who need business setup, Golden Visa, residency, corporate tax, PRO or corporate services through our structured B2B and corporate referral program, '
    'and benefit from a transparent referral structure and long-term collaboration.</p>'
    '<a class="bl-fref-btn" href="/referral/"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/>'
    '<path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/></svg>Become a Referral Partner <span aria-hidden="true">→</span></a>'
    '</div></div>'
)


PARTNER_STRIP = ('<section class="bl-partners" data-bl-partners hidden aria-label="Our partners"><div class="bl-partners-in">'
                 '<span class="blc-kicker">Trusted network</span><h2>Our partners</h2><div class="bl-partners-row"></div></div></section>')


def partner_logos(html, path):
    """'Our partners' logo strip (logos approved in Admin → Referral partners) above the footer of the home and
    referral pages; it stays hidden until at least one logo is shown."""
    if path.strip('/') not in ('', 'referral') or 'data-bl-partners' in html:
        return html
    # the home page is drawn again from its template, so the strip goes before every footer (template and page)
    html = re.sub(r'(<footer [^>]*>)', lambda m: PARTNER_STRIP + m.group(1), html)
    return html.replace('</body>', '<script src="/blc/blc-partners.js?v=%s" defer></script></body>' % ASSETS_V, 1)


def footer_fix(html):
    """office landline taken off the footer; the address opens our exact Google Maps pin"""
    # company links: our team instead of careers, and real FAQ and policy pages
    html = re.sub(r'<a class="bl-flink" href="[^"]*"(?: onClick="[^"]*")?( style="[^"]*">)Careers</a>', r'<a class="bl-flink" href="/our-team/"\1Our team</a>', html)
    html = re.sub(r'<a class="bl-flink" href="[^"]*"(?: onClick="[^"]*")?( style="[^"]*">)FAQs</a>', r'<a class="bl-flink" href="/faq/"\1FAQs</a>', html)
    for label, url in (('Terms &amp; Conditions', '/terms-and-conditions/'), ('Refund Policy', '/refund-policy/'), ('Disclaimer', '/disclaimer/')):
        html = re.sub(r'href="/privacy-policy/"([^>]*>)%s</a>' % re.escape(label), r'href="%s"\1%s</a>' % (url, label), html)
    html = re.sub(r'<a href="tel:\+97146121810"(?:(?!<a ).)*?OFFICE</span><b>\+971 4 612 1810</b></span></a>\s*', '', html, flags=re.S)
    html = html.replace('https://maps.google.com/?q=Crystal+Tower+Business+Bay+Dubai', 'https://maps.app.goo.gl/QFGXjvV6yqnNJ6vW7')
    # social links move from the brand column to their own row after Visit us / Business Hours
    soc = re.search(r'<div style="display: flex; gap: 8px; margin-top: 22px; flex-wrap: wrap">(<a class="bl-soc".*?</a>)</div>', html, flags=re.S)
    if soc and 'class="bl-fsoc"' not in html:
        icons = soc.group(1)
        html = html.replace(soc.group(0), '')
        row = '<div class="bl-fsoc"><span class="bl-fsoc-k">Follow us</span><div class="bl-fsoc-i">' + icons + '</div></div>'
        _dl = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>'
        row += ('<div class="bl-fdocs-h"><span class="bl-fdocs-ic"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M12 11v6M9.5 14.5 12 17l2.5-2.5"/></svg></span>Download guides</div>')
        row += ('<div class="bl-fdocs">'
                '<a class="bl-fdoc" href="https://brightlink.ae/legal/company-profile.pdf" target="_blank" rel="noopener"><span>Company Profile</span>' + _dl + '</a>'
                '<a class="bl-fdoc" href="https://brightlink.ae/legal/golden-visa-guide.pdf" target="_blank" rel="noopener"><span>Golden Visa Guide</span>' + _dl + '</a></div>')
        html = re.sub(r'(<p class="bl-fdir-note">.*?</p>)', lambda m: m.group(1) + row, html, flags=re.S)
    # official portals: each name opens the authority's own website
    PORTALS = {'GDRFA Dubai': 'https://www.gdrfad.gov.ae/', 'ICP': 'https://icp.gov.ae/', 'u.ae': 'https://u.ae/', 'Dubai Land Dept.': 'https://dubailand.gov.ae/',
               'MOFA': 'https://www.mofa.gov.ae/', 'MOHRE': 'https://www.mohre.gov.ae/', 'Dubai DET': 'https://www.dubaidet.gov.ae/', 'Dubai Courts': 'https://www.dc.gov.ae/', 'DIFC Courts': 'https://www.difccourts.ae/'}
    def portal(m):
        u = PORTALS.get(H.unescape(m.group(2)))
        return '<a class="bl-portal" href="%s" target="_blank" rel="noopener"%s>%s</a>' % (u, m.group(1), m.group(2)) if u else m.group(0)
    html = re.sub(r'<span( style="padding: 6px 12px; border-radius: 999px; border: 1px solid rgba\(255,255,255,\.12\); font-size: 12px; font-weight: 700")>([^<]+)</span>', portal, html)
    # the B2B referral programme opens the footer
    if 'class="bl-fref"' not in html:
        html = re.sub(r'(<footer [^>]*>)', lambda m: m.group(1) + FOOT_REF, html)
    # the full company note and disclaimer under the copyright line
    when = datetime.now().strftime('%-d %B %Y')
    html = re.sub(r'<p style="font-size: 12px; color: rgba\(255,255,255,\.4\); margin: 0; padding-bottom: 30px; max-width: 900px">Brightlink is an independent private consultancy.*?</p>', lambda m: FOOT_NOTE % when, html, flags=re.S)
    # disclaimer box above, copyright row last
    html = re.sub(r'(<div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 26px 0 34px; font-size: 13px">\s*<span>©.*?</span>\s*</div>)\s*(<div class="bl-flegal">.*?</div>)', r'\2\1', html, flags=re.S)
    return html


def card_lists(html, path):
    """cards never stand with a title only: a card that ends with "This includes:" takes the list (and the
    note) that follow it, and a grid of title-only cards becomes a tidy numbered list"""
    def take(m):
        return m.group(1) + m.group(3) + (m.group(4) or '') + '</div>'
    html = re.sub(r'(<div class="blc-card">(?:<div class="blc-card-n">\d+</div>)?<h3>(?:(?!</h3>).)*</h3><p>[^<]{2,80}:</p>)(</div>)(<ul class="blc-list">.*?</ul>)(<p>(?:(?!<div|<h[1-6]).){20,600}?</p>)?', take, html, flags=re.S)
    if path.strip('/') == 'golden-visa/dubai-golden-visa':
        return html  # the route tree there shows the documents as its leaves
    card = r'<div class="blc-card blc-step"><div class="blc-card-n">\d+</div><h3>(.*?)</h3></div>'
    def grid(m):
        items = re.findall(card, m.group(0), flags=re.S)
        return '<ol class="blc-doclist">' + ''.join('<li>%s</li>' % t for t in items) + '</ol>'
    return re.sub(r'<div class="blc-steps-grid">(?:' + card + r'){2,}</div>', grid, html, flags=re.S)


TB_CALC = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="3.5"/><path d="M8 7h8"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M8.5 18.3h.01M12 18.3h.01"/><path d="M15.5 14.5v4"/></svg>'
TB_USER = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 20c.9-3.6 3.7-5.6 7.2-5.6s6.3 2 7.2 5.6"/></svg>'


def tabbar_fix(html):
    """phone app bar: the middle button opens the cost calculator, the Visas tab becomes the client account"""
    html = re.sub(r'<a href="/golden-visa/" aria-label="Golden Visa check"( style="[^"]*")><svg.*?</svg></a>',
                  lambda m: '<a href="/business-setup-cost-calculator-dubai/" class="tb-calc" aria-label="Cost calculator"%s>%s</a>' % (m.group(1), TB_CALC), html, flags=re.S)
    html = re.sub(r'<a href="/services/visa-services/"( style="display:flex;flex-direction:column[^"]*")><svg.*?</svg>Visas</a>',
                  lambda m: '<a href="/portal/" class="tb-acc"%s>%sAccount</a>' % (m.group(1), TB_USER), html, flags=re.S)
    return html


def mobile_submenus(html):
    """phone menu: Golden Visa, Business Setup, Services and Visas open their pages with the arrow; the words open the page"""
    from megamenu import TABS
    tabs = {t[0]: t for t in TABS}
    MAP = [('/golden-visa/', 'golden'), ('/business-setup/', 'company'), ('/services/', 'tax'), ('/services/visa-services/', 'visa')]
    chev = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
    for href, key in MAP:
        t = tabs.get(key)
        if not t:
            continue
        links = ''.join('<a href="%s">%s</a>' % (h, H.escape(n)) for _, _, items in t[3] for n, h, _ in items)
        # links that otherwise sit only in the desktop menu's picture tiles
        extra = {'golden': [('Property Valuation', '/golden-visa/property-valuation/')], 'company': [('Top Business Sectors', '/services/top-business-sectors-uae/')], 'visa': [('Emirates ID &amp; Medical', '/services/emirates-id-and-medical-typing/')]}.get(key, [])
        links += ''.join('<a href="%s">%s</a>' % (h, n) for n, h in extra if 'href="%s"' % h not in links)
        if key == 'tax':  # Services: every family of the menu
            links = ''.join('<p class="mob-sub-h">%s</p>' % H.escape(tt[1]) + ''.join('<a href="%s">%s</a>' % (h, H.escape(n)) for _, _, items in tt[3] for n, h, _ in items) for tt in TABS) + '<a class="mob-sub-all" href="/services/">All services →</a>'
        def rep(m, links=links, label=None):
            return ('<div class="mob-dd">%s<button type="button" class="mob-tg" aria-expanded="false" aria-label="Show pages">%s</button><div class="mob-sub">%s</div></div>') % (
                m.group(1) + m.group(2) + '</a>', chev, links)
        html = re.sub(r'(<a href="' + re.escape(href) + r'"[^>]*font-size: 26px[^>]*>)([^<]+)<span style="color: #EB2433">→</span></a>', rep, html)
        MOBSUB[key] = links
    return html


MOBSUB = {}


def write_library_m():
    """public/blc/w-library-m.js: the phone library, with the volumes of w-library.mjs"""
    base = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'blc')
    src = open(os.path.join(base, 'w-library.mjs')).read()
    i = src.index('const SERVICES = ['); j = src.index('\n];', i) + 3
    fn = src[src.index('function mountShelfMobile(host) {'):src.index('window.__mount3d = window.__mount3d || {};')]
    open(os.path.join(base, 'w-library-m.js'), 'w').write(
        '/* Service library on phones: readable volumes that open in place (no 3D download). Generated from w-library.mjs by the build. */\n'
        '(function () {\n  if (window.innerWidth > 760) return;\n  ' + src[i:j] + '\n  ' + fn +
        '\n  window.__mount3d = window.__mount3d || {};\n  window.__mount3d.shelf = mountShelfMobile;\n  if (window.__scan3d) window.__scan3d();\n})();\n')


def write_mobsub():
    """the same sub-pages for menus that the page script draws (home, about, contact…): public/blc/mobsub.js"""
    if not MOBSUB:
        mobile_submenus('')
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'blc', 'mobsub.js')
    from megamenu import TABS
    lists = {}
    for t in TABS:
        lists[t[0]] = [{'t': n, 'href': h} for _, _, items in t[3] for n, h, _ in items]
    lists['tax'] = [x for tt in TABS for x in ([{'h': tt[1]}] + [{'t': n, 'href': h} for _, _, items in tt[3] for n, h, _ in items])] + [{'t': 'All services →', 'href': '/services/'}]
    open(out, 'w').write('window.BL_MOBSUB_LIST=' + json.dumps(lists, ensure_ascii=False) + ';\n')


def office_map(html, path):
    """contact page: a 3D map of Dubai with our office pinned in Business Bay"""
    if path.strip('/') != 'contact-us':
        return html
    # the map is its own full-width section at the bottom of the page, just before the footer
    html = re.sub(r'<a href="https://maps\.google\.com/\?q=Crystal\+Tower\+Business\+Bay\+Dubai" class="bl-card"[^>]*>.*?</a>', '', html, flags=re.S)
    band = '<section class="om3-band" aria-label="Our office on the map">' + OFFICE_MAP.replace('<div class="om3" data-om3>', '<div class="om3 om3-wide" data-om3>', 1) + '</section>'
    return html.replace('<footer ', band + '<footer ')


def _reviews_data():
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'blc', 'reviews.js')).read()
    items = [dict(re.findall(r"(\w): '((?:[^'\\]|\\.)*)'", row)) for row in re.findall(r'\{ n: [^\n]*\}', src)]
    for it in items:
        for k in it:
            it[k] = re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1), 16)), it[k]).replace("\\'", "'")
    rating = re.search(r'rating: ([\d.]+)', src).group(1)
    count = re.search(r'count: (\d+)', src).group(1)
    url = re.search(r"url: '([^']+)'", src).group(1)
    return items, rating, count, url


STAR_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#f5b301" d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>'
G_SVG = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#4285F4" d="M45 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8a10 10 0 0 1-4.4 6.6v5.5h7.1C42.6 36.8 45 31.2 45 24.5z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.4l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7A22 22 0 0 0 24 46z"/><path fill="#FBBC05" d="M11.8 28.2a13 13 0 0 1 0-8.4v-5.7H4.5a22 22 0 0 0 0 19.8z"/><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3A22 22 0 0 0 4.5 14.1l7.3 5.7c1.7-5.2 6.5-9 12.2-9z"/></svg>'


def reviews_section(path):
    items, rating, count, url = _reviews_data()
    items = [x for x in items if not x.get('ns')]
    p = path.lower()
    topic = re.compile(r'famil|wife|visa', re.I) if re.search(r'famil|depend|spouse|child|parent|newborn', p) else re.compile(r'golden', re.I) if 'golden' in p else re.compile(r'pro|paper|business', re.I) if re.search(r'business|company|licen|pro|setup', p) else None
    if topic:
        items = sorted(items, key=lambda x: 0 if topic.search(x['s'] + x['t']) else 1)
    ini = lambda n: (''.join(w[0] for w in re.sub(r'[^\w ]', '', n).split()[:2]) or '*').upper()
    stars = '<span class="rv-st" aria-label="5 out of 5 stars">' + STAR_SVG * 5 + '</span>'
    e = lambda t: H.escape(t, quote=True)
    tabs = ''.join('<button type="button" role="tab" class="rv-tab%s" data-i="%d" data-n="%s" data-s="%s" data-w="%s" data-t="%s"><i>%s</i><span><b>%s</b><small>%s</small></span></button>' % (' on' if i == 0 else '', i, e(x['n']), e(x['s']), e(x['w']), e(x['t']), e(ini(x['n'])), e(x['n']), e(x['s'])) for i, x in enumerate(items))
    x = items[0]
    card = ('<div class="rv-top">%s<span class="rv-ok">✓ Verified Google review</span></div><blockquote>“%s”</blockquote><figcaption><i>%s</i><span><b>%s</b><small>%s · %s</small></span>'
            '<span class="rv-nav"><button type="button" class="rv-p" aria-label="Previous review">←</button><button type="button" class="rv-n" aria-label="Next review">→</button></span></figcaption><span class="rv-bar"><b></b></span>') % (stars, e(x['t']), e(ini(x['n'])), e(x['n']), e(x['s']), e(x['w']))
    faces = ''.join('<i>%s</i>' % e(ini(y['n'])) for y in items[:5])
    return ('<section class="rv-sec rv-static" aria-label="Google reviews"><div class="rv-wrap"><div class="rv-score"><span class="rv-g">%s Google reviews</span><b class="rv-big">%s</b>%s'
            '<p>From <strong>%s reviews</strong> on our Google Business profile</p><div class="rv-faces">%s</div><a class="rv-link" href="%s" target="_blank" rel="noopener">Read all reviews on Google →</a></div>'
            '<div class="rv-main"><p class="rv-eye">Clients in their own words</p><div class="rv-tw"><button type="button" class="rv-tl" aria-label="Previous client">\u2190</button><div class="rv-tabs" role="tablist">%s</div><button type="button" class="rv-tr" aria-label="Next client">\u2192</button></div><figure class="rv-card" aria-live="polite">%s</figure></div></div></section>') % (G_SVG, rating, stars, count, faces, e(url), tabs, card)


def static_reviews(html, path):
    """real Google reviews are part of the page itself (so the page engine keeps them)"""
    if 'rv-static' in html or '<html' not in html[:400].lower() and '<!doctype' not in html[:200].lower():
        return html
    sec = reviews_section(path)
    def put(part):
        if 'rv-static' in part:
            return part
        g = re.search(r'<section class="blc-sec[^"]*"[^>]*>(?:(?!</section>).)*?blc-gband', part, flags=re.S)
        if g:
            a = g.start(); b = part.find('</section>', a) + 10
            if part[a:b].count('<h2') <= 1:
                return part[:a] + sec + part[b:]
        for key in ('class="blc-sec blc-ctasec', 'Talk to an advisor today', 'Get UAE visa &amp; business updates'):
            k = part.find(key)
            if k > 0:
                a = part.rfind('<section', 0, k)
                if a > 0:
                    return part[:a] + sec + part[a:]
        return part
    i = html.find('<template id="dc-template">')
    if i < 0:
        return put(html)
    return put(html[:i]) + put(html[i:])


SVC_FAQ = [
    ('Which services does Brightlink handle?', 'Golden Visas and residence visas, family sponsorship, company setup on the mainland, in free zones and offshore, PRO and Amer work, corporate tax and VAT, bank accounts, attestation, legal translation, power of attorney and wills. Use the directory above to see every service.'),
    ('How do I know what it will cost?', 'Tell us what you need and an advisor sends one itemised quote: government fees at cost, and our service fee stated clearly. Nothing is charged before you agree to it.'),
    ('Do I need to visit the office?', 'Most work starts on WhatsApp or by phone. Some steps, such as medicals and Emirates ID biometrics, need you in person. You are also welcome at our office in Crystal Tower, Business Bay, Monday to Saturday, 9:00 am to 6:00 pm.'),
    ('Which documents should I prepare?', 'It depends on the service. Each service page has a checklist you can tick, and your advisor confirms the exact list for your case before anything is submitted.'),
    ('Can you help with more than one service at once?', 'Yes. Many clients combine a company setup with visas, a bank account and tax registration. One advisor coordinates every step so you are not passed between offices.'),
    ('How do I start?', 'Press Apply now and choose your service, or message us on WhatsApp. An advisor replies with your route, the documents and a fixed price.'),
]


def svc_faq_section():
    e = lambda t: H.escape(t, quote=True)
    q0, a0 = SVC_FAQ[0]
    wa = 'https://wa.me/971566556645?text=' + quote('Hi Brightlink, a question: ' + q0)
    btns = ''.join('<button type="button" class="kt-fq%s" data-i="%d" data-q="%s" data-a="%s"><i>0%d</i>%s</button>' % (' on' if i == 0 else '', i, e(q), e(a), i + 1, e(q)) for i, (q, a) in enumerate(SVC_FAQ))
    reader = ('<span class="kt-fbig">01</span><small>Question 1 of %d</small><h3>%s</h3><i class="kt-fbar"></i><div class="kt-fa"><p>%s</p></div>'
              '<p class="kt-fmore">Still unsure? <a target="_blank" rel="noopener" href="%s">Ask an advisor on WhatsApp</a></p>') % (len(SVC_FAQ), e(q0), e(a0), e(wa))
    accs = ''.join('<details class="blc-acc"><summary>%s</summary><div class="blc-acc-b"><p>%s</p></div></details>' % (e(q), e(a)) for q, a in SVC_FAQ)
    return ('<section class="kt-svcfaq"><div class="kt-svcfaq-in"><p class="pl-k">Questions</p><h2>Before you <em>get started</em></h2>'
            '<div class="kt-faq"><div class="kt-fl"><p class="kt-fh"><span></span>%d questions</p>%s</div><div class="kt-fr" aria-live="polite">%s</div></div>'
            '<div class="blc-accs kt-faq-alt">%s</div></div></section>') % (len(SVC_FAQ), btns, reader, accs)


CLOCK_HTML = ('<div class="ck-card" data-static="1"><div class="ck-face" aria-hidden="true">' +
              ''.join('<i style="transform:rotate(%ddeg)" class="%s"></i>' % (i * 6, '' if i % 5 else 'ck-h') for i in range(60)) +
              '<span class="ck-12">12</span><span class="ck-3">3</span><span class="ck-6">6</span><span class="ck-9">9</span><b class="ck-hr"></b><b class="ck-mn"></b><b class="ck-sc"></b><em></em></div>'
              '<div class="ck-info"><span class="ck-k">Dubai office · live</span><b class="ck-time">9:00 AM</b><span class="ck-day">Monday to Saturday · GST (UTC+4)</span>'
              '<span class="ck-st">Open 9:00 am – 6:00 pm</span><div class="ck-bar"><b></b></div><span class="ck-next">WhatsApp us anytime</span></div></div>')


def static_extras(html, path):
    """services FAQ and the office clock are part of the page itself, like the map"""
    p = path.strip('/').lower()
    def each(fn):
        i = html.find('<template id="dc-template">')
        return fn(html) if i < 0 else fn(html[:i]) + fn(html[i:])
    if p == 'services' and 'kt-svcfaq' not in html:
        sec = svc_faq_section()
        html = each(lambda part: part.replace('<section class="rv-sec', sec + '<section class="rv-sec', 1))
    if 'class="om3' in html and 'ck-card' not in html:
        def put(part):
            # the clock keeps its place under the ways to reach us, beside the form
            k = part.find('<div class="cw-grid">')
            if k >= 0:
                e = part.find('</a></div>', k)
                if e >= 0:
                    e += len('</a></div>')
                    return part[:e] + CLOCK_HTML + part[e:]
            k = part.find('class="om3')
            if k < 0:
                return part
            a = part.rfind('<', 0, k)
            return part[:a] + CLOCK_HTML + part[a:]
        html = each(put)
    return html


def only_needed_scripts(html):
    """each page loads only the widget scripts it actually uses (faster pages)"""
    used = set(re.findall(r'data-3d="([a-z0-9]+)"', prune_template(html)))
    need = {'w-book.js': {'docs'}, 'w-team.js': {'team'}, 'w-golden.js': {'cine', 'cyl'},
            'w-directory.js': {'herofx', 'svcdir', 'faqtabs', 'sand', 'sandcta'},
            'w-globe.mjs': {'globe', 'heroglobe'}, 'w-library.mjs': {'shelf'}}
    for name, kinds in need.items():
        if not used & kinds:
            html = re.sub(r'<script[^>]*src="/blc/%s\?v=[^"]*"[^>]*></script>\n?' % re.escape(name), '', html)
    if False and 'shelf' in used:
        # (off) phones used to get a light list instead of the 3D book; now every screen gets the same 3D book
        html = re.sub(r'<script type="module" src="/blc/w-library\.mjs\?v=([^"]*)"></script>',
                      lambda m: '<script src="/blc/w-library-m.js?v=%s"></script><script>if(innerWidth>760){var s=document.createElement("script");s.type="module";s.src="/blc/w-library.mjs?v=%s";document.head.appendChild(s)}</script>' % (m.group(1), m.group(1)), html)
    if not used & {'globe', 'heroglobe', 'shelf'}:
        html = re.sub(r'<script type="importmap">.*?</script>\n?', '', html, flags=re.S)
        html = re.sub(r'<link rel="preconnect" href="https://cdn.jsdelivr.net"[^>]*>\n?', '', html)
    # the mouse-following smoke: loaded only on desktop, after the page has finished loading (keeps first paint fast)
    loader = ('<script>(function(){if(matchMedia("(pointer: coarse)").matches||innerWidth<900||matchMedia("(prefers-reduced-motion: reduce)").matches)return;'
              'function go(){var s=document.createElement("script");s.src="/blc/blc-smoke.js?v=%s";s.async=1;document.body.appendChild(s)}'
              'function later(){setTimeout(function(){(window.requestIdleCallback||setTimeout)(go)},1200)}'
              'document.readyState=="complete"?later():addEventListener("load",later)})()</script>') % ASSETS_V
    html = re.sub(r'<script[^>]*src="/blc/blc-smoke.js\?v=[^"]*"[^>]*></script>\n?', lambda m: loader, html, count=1)
    html = re.sub(r'<script[^>]*src="/blc/blc-smoke.js\?v=[^"]*"[^>]*></script>\n?', '', html)
    return html


GICON = '<svg class="g-ico" viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2.1 5-4.4 6.6v5.5h7.1c4.2-3.9 6.6-9.6 6.6-16.1z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7A22 22 0 0 0 24 46z"/><path fill="#FBBC05" d="M11.8 28.2a13 13 0 0 1 0-8.4v-5.7H4.5a22 22 0 0 0 0 19.8z"/><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3A22 22 0 0 0 4.5 14.1l7.3 5.7c1.7-5.2 6.5-9 12.2-9z"/></svg>'
def google_badges(html):
    html = html.replace('animation: bl-float 6s ease-in-out infinite">★ 4.8 on Google<', 'animation: bl-float 6s ease-in-out infinite; display: inline-flex; align-items: center; gap: 6px">' + GICON + '4.8 on Google<')
    html = re.sub(r'<span class="fb fb1"><i>★</i>', '<span class="fb fb1"><i class="fb-g">' + GICON + '</i>', html)
    html = html.replace('<span style="font-weight: 800; color: #4285F4; background: #fff; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; font-size: 13px">G</span>',
                        '<span style="background: #fff; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center">' + GICON + '</span>')
    # the hero rating pill shows the real Google mark instead of a red star
    return re.sub(r'<span style="position: relative; width: 22px; height: 22px; border-radius: 50%; background: #EB2433;[^"]*">(?:(?!</span></span>).)*</span></span>(\s*4\.8 on Google)',
                  lambda m: '<span style="display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 0 0 1px #eee">' + GICON + '</span>' + m.group(1), html, flags=re.S)


GV_CAT = {'Property investors': '/golden-visa/property-golden-visa/', 'Entrepreneurs': '/golden-visa-uae-for-entrepreneurs/', 'Public investors': '/golden-visa-for-investor-in-public-investments/',
          'Skilled professionals': '/uae-golden-visa-for-skilled-professionals/', 'Creative &amp; cultural talent': '/uae-cultural-creative-visa/', 'Outstanding students': '/golden-visa-for-outstanding-students-and-graduates/',
          'Scientists &amp; researchers': '/golden-visa-uae-for-scientists-and-researchers/', 'Humanitarian pioneers': '/golden-visa-uae-for-humanitarian-pioneers/', 'Frontline heroes': '/golden-visa-uae-for-frontline-heroes/', 'Dependents': '/uae-golden-visa-for-dependents/'}
def gv_category_links(html):
    # the Golden Visa category tiles open their own pages
    def rep(m):
        url = GV_CAT.get(m.group(3).strip())
        if not url:
            return m.group(0)
        return '<a class="bl-card bl-rv gv-cat" href="%s" style="%s">%s<span class="gv-cat-t">%s</span><span class="gv-cat-go" aria-hidden="true">&rarr;</span></a>' % (url, m.group(1), m.group(2), m.group(3))
    html = re.sub(r'<div class="bl-card bl-rv" style="(display: flex; gap: 12px; align-items: center; padding: 18px;[^"]*)">(<span style="width: 40px; height: 40px;[^"]*">\d+</span>)([^<]+)</div>', rep, html)
    return re.sub(r'<div class="bl-card bl-rv" style="(display: flex; gap: 12px; align-items: center; padding: 18px;[^"]*)">(<span style="width: 40px; height: 40px;[^"]*">\{\{ g\.n \}\}</span>)\{\{ g\.t \}\}</div>', lambda m: '<a class="bl-card bl-rv gv-cat" href="{{ g.u }}" style="%s">%s<span class="gv-cat-t">{{ g.t }}</span><span class="gv-cat-go" aria-hidden="true">&rarr;</span></a>' % (m.group(1), m.group(2)), html)


def mark_docs(html):
    # document-list headings are marked so the checklist also works once a page is translated
    return re.sub(r'<h([23])((?:(?!data-docs)[^>])*)>((?:(?!</h[23]>).){0,120}?(?:[Dd]ocument|[Rr]equirement|[Ww]hat [Yy]ou [Nn]eed|[Cc]hecklist|[Pp]aperwork)(?:(?!</h[23]>).){0,120}?)</h\1>',
                  lambda m: '<h%s%s data-docs="1">%s</h%s>' % (m.group(1), m.group(2), m.group(3), m.group(1)), html, flags=re.S)


def new_header(html):
    html = google_badges(html)
    html = mark_docs(html)
    html = gv_category_links(html)
    """the header keeps its design; only its menu changes to the client's menu handoff (desktop links, drop-down and phone menu)"""
    import nav2
    out, i = [], 0
    for m in re.finditer(r'<div class="bl-nav"', html):
        if m.start() < i:
            continue
        out.append(html[i:m.start()]); out.append(nav2.nav_html_old_style()); i = div_end(html, m.start())
    out.append(html[i:])
    html = ''.join(out)
    # top bar: the handoff's utility links (Search, Check Visa Validity, Track Application, Contact Us) and Book a Consultation
    html = re.sub(r'<span class="bl-hide-sm" style="display: inline-flex; gap: 8px; align-items: center; padding: 3px 10px; border-radius: 999px; background: rgba\(235,36,51,.18\); color: #ff8a93; font-weight: 800; font-size: 12px"><span style="width: 7px; height: 7px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 0 3px rgba\(34,197,94,.25\)"></span>Free Golden Visa eligibility check</span>',
                  lambda m: nav2.topbar_util_html(), html)
    html = html.replace('<div style="max-width: 1240px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 8px 22px; align-items: center; justify-content: space-between">', '<div class="tb-in" style="max-width: 1240px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 8px 22px; align-items: center; justify-content: space-between">')
    # phone menu: same panel, new sections
    out, i = [], 0
    for m in re.finditer(r'<div style="display: grid; gap: 4px; margin-top: 34px">', html):
        if m.start() < i:
            continue
        end = div_end(html, m.start())
        lang = '<div class="mob-lang"></div>' if 'class="mob-lang"' in html[m.start():end] else ''
        out.append(html[i:m.start()]); out.append(m.group(0) + lang + nav2.mobile_list_html() + '</div>'); i = end
    out.append(html[i:])
    html = ''.join(out)
    # footer: the handoff's columns (Company, Popular Services, Quick Links, Travel & Relocation, Contact) next to the brand
    out, i = [], 0
    for m in re.finditer(r'<div class="bl-fgrid" style="[^"]*">', html):
        if m.start() < i:
            continue
        end = div_end(html, m.start())
        b = html.find('<div class="bl-fbrand"', m.end(), end)
        if b < 0:
            continue
        be = div_end(html, b)
        out.append(html[i:m.start()])
        out.append('<div class="bl-fgrid nv-fgrid" style="display: grid; grid-template-columns: 1.5fr repeat(5, minmax(0, 1fr)); gap: 34px; padding: 70px 0 50px">' + html[b:be] + nav2.footer_grid_cols() + '</div>')
        i = end
    out.append(html[i:])
    html = ''.join(out)
    # policy bar: Privacy, Terms of Service, Disclaimer, Refund, Accessibility, Sitemap and Cookie Settings
    html = re.sub(r'<span[^>]*>\s*<a class="bl-flink" href="/terms-and-conditions/"[^>]*>Terms &amp; Conditions</a>.*?</span>', lambda m: nav2.policy_html(), html, flags=re.S)
    return html


def write_nav_js():
    """public/blc/blc-nav.js: the menu data and the header script"""
    import nav2
    base = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'blc')
    js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'nav2.js')).read()
    open(os.path.join(base, 'blc-nav.js'), 'w').write('window.BL_NAV=' + nav2.data_json() + ';\n' + js)



# ---- homepage FAQ: Mainland / Freezone / Offshore tabs with search (questions from the live brightlinkconsulting.ae homepage)
from home_faq import F as HOME_FAQ_DATA, TABS as HOME_FAQ_TABS
def home_faq_html():
    import html as _h
    tabs = ''.join('<button type="button" class="hfq-tab%s" data-t="%s" role="tab" aria-selected="%s">%s<em>%d</em></button>' % (' on' if i == 0 else '', k, 'true' if i == 0 else 'false', t, sum(1 for x in HOME_FAQ_DATA if x[0] == k)) for i, (k, t) in enumerate(HOME_FAQ_TABS))
    items = []
    first = {}
    for t, q, lines in HOME_FAQ_DATA:
        body, ul = [], []
        for ln in lines:
            if ln.startswith('• '): ul.append('<li>%s</li>' % _h.escape(ln[2:]))
            else:
                if ul: body.append('<ul>' + ''.join(ul) + '</ul>'); ul = []
                body.append('<p>%s</p>' % _h.escape(ln))
        if ul: body.append('<ul>' + ''.join(ul) + '</ul>')
        op = ' open' if t not in first else ''
        first[t] = 1
        items.append('<details class="hfq-i" data-t="%s"%s%s><summary><span class="hfq-q">%s</span><i aria-hidden="true"></i></summary><div class="hfq-a">%s</div></details>' % (t, op, '' if t == 'mainland' else ' hidden', _h.escape(q), ''.join(body)))
    return ('<div class="bl-stick hfq" id="home-faq" data-mounted="1" style="flex: 2 1 520px; min-width: 0">'
            '<div class="hfq-top"><div class="hfq-tabs" role="tablist" aria-label="FAQ topics">' + tabs + '</div>'
            '<label class="hfq-s"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-3.5-3.5"/></svg><input type="search" placeholder="Search questions" aria-label="Search questions"></label></div>'
            '<div class="hfq-list">' + ''.join(items) + '</div>'
            '<p class="hfq-none" hidden>No matching question. Ask us on WhatsApp and we reply fast.</p></div>')
def home_faq_ld():
    import json as _j
    return '<script type="application/ld+json">' + _j.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": ' '.join(l[2:] if l.startswith('• ') else l for l in lines)}} for _, q, lines in HOME_FAQ_DATA]}, ensure_ascii=False) + '</script>'
def home_faq(html):
    out, pos, n = [], 0, 0
    while True:
        i = html.find('<section id="faq"', pos)
        if i < 0: break
        a = html.find('<div class="bl-stick" style="flex: 2 1 520px; min-width: 0">', i)
        e = html.find('\n    </div>\n  </div>\n</section>', a)
        if a < 0 or e < 0: break
        out.append(html[pos:a]); out.append(home_faq_html()); pos = e + len('\n    </div>'); n += 1
    out.append(html[pos:]); html = ''.join(out)
    html = html.replace("Our team replies fast — ask us directly.", "Find answers to common questions about UAE business setup, company formation, trade licences, visas and corporate services.")
    import re as _re
    html = _re.sub(r'<script type="application/ld\+json">(?:(?!</script>).)*"FAQPage"(?:(?!</script>).)*</script>', lambda m: home_faq_ld(), html, count=1, flags=_re.S)
    return html, n

CONTACT_FAQ = '<section class="ctx-sec cfq" id="contact-faq" data-mounted="1" aria-label="Contact questions"><div class="ctx-wrap cfq-grid"><div class="cfq-side"><p class="ctx-k">FAQ</p><h2 class="ctx-h">Have a question about <em>Brightlink?</em></h2><p class="ctx-lead">Quick answers about visiting our office, reaching our team and handling your documents.</p><div class="cfq-card"><b>Still have a question?</b><span>A consultant answers on WhatsApp, usually within minutes.</span><div class="cfq-btns"><a class="cfq-wa" href="https://wa.me/971566556645" target="_blank" rel="noopener">WhatsApp us</a><a class="cfq-call" href="tel:+971566556645">Call +971 56 655 6645</a></div></div></div><div class="cfq-main"><div class="cfq-chips" role="group" aria-label="Filter questions"><button type="button" class="cfq-chip on" data-f="all">All questions</button><button type="button" class="cfq-chip" data-f="visit">Visiting the office</button><button type="button" class="cfq-chip" data-f="process">Process & documents</button><button type="button" class="cfq-chip" data-f="trust">Fees & trust</button></div><div class="cfq-list"><details class="cfq-i" data-c="visit"><summary><span class="cfq-n">01</span><span class="cfq-q">Do you charge for a consultation?</span><i aria-hidden="true"></i></summary><div class="cfq-a"><p>No. Your first consultation is free. Before anything is filed you get a clear, itemized quote with every government fee and our service fee listed separately.</p></div></details><details class="cfq-i" data-c="process"><summary><span class="cfq-n">02</span><span class="cfq-q">Can I speak to a visa consultant before I apply?</span><i aria-hidden="true"></i></summary><div class="cfq-a"><p>Yes. Call or WhatsApp us and a consultant checks your eligibility, the documents you need and the expected timeline before you decide.</p></div></details><details class="cfq-i" data-c="trust"><summary><span class="cfq-n">03</span><span class="cfq-q">How long has Brightlink been in business?</span><i aria-hidden="true"></i></summary><div class="cfq-a"><p>Brightlink has helped clients across the UAE for more than 13 years with visas, business setup and documents.</p></div></details><details class="cfq-i" data-c="trust"><summary><span class="cfq-n">04</span><span class="cfq-q">Why should I trust you with my visa or business?</span><i aria-hidden="true"></i></summary><div class="cfq-a"><p>We are licensed by Dubai’s Department of Economy and Tourism, rated 4.8 on Google, and you get one named consultant, fixed itemized fees and WhatsApp updates at every step. We are an independent consultancy, not a government authority.</p></div></details><details class="cfq-i" data-c="visit"><summary><span class="cfq-n">05</span><span class="cfq-q">Do I have to visit your office?</span><i aria-hidden="true"></i></summary><div class="cfq-a"><p>No. Visiting is optional. Most clients finish the whole process without coming in.</p></div></details><details class="cfq-i" data-c="process"><summary><span class="cfq-n">06</span><span class="cfq-q">Can the whole process be done online?</span><i aria-hidden="true"></i></summary><div class="cfq-a"><p>In most cases, yes. We work with you over WhatsApp, Zoom or phone, and if an original document is needed our rider collects it.</p></div></details><details class="cfq-i" data-c="process"><summary><span class="cfq-n">07</span><span class="cfq-q">How do you collect and return my documents?</span><i aria-hidden="true"></i></summary><div class="cfq-a"><p>A rider picks up the originals from your home or office and brings them back once processing is complete.</p></div></details><details class="cfq-i" data-c="visit"><summary><span class="cfq-n">08</span><span class="cfq-q">Can someone visit the office on my behalf?</span><i aria-hidden="true"></i></summary><div class="cfq-a"><p>Usually yes. Message us first so we can tell you exactly what your representative needs to bring.</p></div></details><details class="cfq-i" data-c="visit"><summary><span class="cfq-n">09</span><span class="cfq-q">What documents should I bring to the office?</span><i aria-hidden="true"></i></summary><div class="cfq-a"><p>At minimum your passport, and your Emirates ID if you have one. We send the exact list for your service before you come.</p></div></details><details class="cfq-i" data-c="visit"><summary><span class="cfq-n">10</span><span class="cfq-q">Where exactly is your office?</span><i aria-hidden="true"></i></summary><div class="cfq-a"><p>Office M08-27, M1 Floor, Crystal Tower, Business Bay, Dubai. Use the directions link on this page to open it in Google Maps.</p></div></details><details class="cfq-i" data-c="visit"><summary><span class="cfq-n">11</span><span class="cfq-q">Do I need an appointment to visit?</span><i aria-hidden="true"></i></summary><div class="cfq-a"><p>Walk-ins are welcome, but booking ahead means a consultant is ready for you. We are open Monday to Saturday, 9:00 am to 6:00 pm (Dubai time).</p></div></details><details class="cfq-i" data-c="process"><summary><span class="cfq-n">12</span><span class="cfq-q">How fast do you reply on WhatsApp?</span><i aria-hidden="true"></i></summary><div class="cfq-a"><p>Usually within minutes during office hours, and quickly after hours too.</p></div></details><details class="cfq-i" data-c="visit"><summary><span class="cfq-n">13</span><span class="cfq-q">Is there parking at your office?</span><i aria-hidden="true"></i></summary><div class="cfq-a"><p>Yes. Free visitor parking is available at Crystal Tower.</p></div></details></div></div></div></section>'
CONTACT_FAQ_LD = '<script type="application/ld+json">{"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "Do you charge for a consultation?", "acceptedAnswer": {"@type": "Answer", "text": "No. Your first consultation is free. Before anything is filed you get a clear, itemized quote with every government fee and our service fee listed separately."}}, {"@type": "Question", "name": "Can I speak to a visa consultant before I apply?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Call or WhatsApp us and a consultant checks your eligibility, the documents you need and the expected timeline before you decide."}}, {"@type": "Question", "name": "How long has Brightlink been in business?", "acceptedAnswer": {"@type": "Answer", "text": "Brightlink has helped clients across the UAE for more than 13 years with visas, business setup and documents."}}, {"@type": "Question", "name": "Why should I trust you with my visa or business?", "acceptedAnswer": {"@type": "Answer", "text": "We are licensed by Dubai’s Department of Economy and Tourism, rated 4.8 on Google, and you get one named consultant, fixed itemized fees and WhatsApp updates at every step. We are an independent consultancy, not a government authority."}}, {"@type": "Question", "name": "Do I have to visit your office?", "acceptedAnswer": {"@type": "Answer", "text": "No. Visiting is optional. Most clients finish the whole process without coming in."}}, {"@type": "Question", "name": "Can the whole process be done online?", "acceptedAnswer": {"@type": "Answer", "text": "In most cases, yes. We work with you over WhatsApp, Zoom or phone, and if an original document is needed our rider collects it."}}, {"@type": "Question", "name": "How do you collect and return my documents?", "acceptedAnswer": {"@type": "Answer", "text": "A rider picks up the originals from your home or office and brings them back once processing is complete."}}, {"@type": "Question", "name": "Can someone visit the office on my behalf?", "acceptedAnswer": {"@type": "Answer", "text": "Usually yes. Message us first so we can tell you exactly what your representative needs to bring."}}, {"@type": "Question", "name": "What documents should I bring to the office?", "acceptedAnswer": {"@type": "Answer", "text": "At minimum your passport, and your Emirates ID if you have one. We send the exact list for your service before you come."}}, {"@type": "Question", "name": "Where exactly is your office?", "acceptedAnswer": {"@type": "Answer", "text": "Office M08-27, M1 Floor, Crystal Tower, Business Bay, Dubai. Use the directions link on this page to open it in Google Maps."}}, {"@type": "Question", "name": "Do I need an appointment to visit?", "acceptedAnswer": {"@type": "Answer", "text": "Walk-ins are welcome, but booking ahead means a consultant is ready for you. We are open Monday to Saturday, 9:00 am to 6:00 pm (Dubai time)."}}, {"@type": "Question", "name": "How fast do you reply on WhatsApp?", "acceptedAnswer": {"@type": "Answer", "text": "Usually within minutes during office hours, and quickly after hours too."}}, {"@type": "Question", "name": "Is there parking at your office?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Free visitor parking is available at Crystal Tower."}}]}</script>'
CONTACT_EXTRA = """<section class="ctx-sec ctx-home" aria-label="Complete your visa process from home"><div class="ctx-wrap">
<p class="ctx-k">From home, start to finish</p><h2 class="ctx-h">Complete Your Visa Process <em>From Home</em></h2>
<p class="ctx-lead">Most customers complete the entire process from home. We manage the application online, and if an original document is required, our rider collects it from your doorstep and returns it once the process is complete.</p>
<div class="ctx-flow"><div class="ctx-road" aria-hidden="true"><span class="ctx-lane"></span><span class="ctx-done"></span>
<span class="ctx-bike"><span class="ctx-box3"><i class="f1"></i><i class="f2"></i><i class="f3"></i></span><svg viewBox="0 0 64 40"><circle class="w" cx="14" cy="30" r="8"/><circle class="w" cx="50" cy="30" r="8"/><path class="fr" d="M14 30 26 14h14l10 16M26 14l-4-6h-6M40 14l4-6"/><circle class="hb" cx="14" cy="30" r="2"/><circle class="hb" cx="50" cy="30" r="2"/></svg></span></div>
<ol class="ctx-steps">
<li class="ctx-st"><span class="ctx-ic ic-a"><svg viewBox="0 0 24 24"><path d="M4 13v-1a8 8 0 0 1 16 0v1M4 13a2 2 0 0 0 2 2h1v-5H6a2 2 0 0 0-2 2zm16 0a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2zM17 15v1a3 3 0 0 1-3 3h-2"/></svg></span><small>Step 01</small><b>100% online</b><p>Apply, share documents and get every update over WhatsApp, Zoom or a quick call. The whole visa process is handled digitally — no need to visit the office.</p></li>
<li class="ctx-st"><span class="ctx-ic ic-b"><svg viewBox="0 0 24 24"><circle cx="5.5" cy="17" r="3"/><circle cx="18.5" cy="17" r="3"/><path d="M5.5 17 9 10h6l3.5 7M9 10 8 7H6M15 10l1.5-3H19"/></svg></span><small>Step 02</small><b>We collect from you</b><p>Need to hand over originals? Our bike rider comes to your home or office to pick them up, at a time that suits you.</p></li>
<li class="ctx-st"><span class="ctx-ic ic-c"><svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/></svg></span><small>Step 03</small><b>We deliver back</b><p>Once everything is processed, we return your originals and visas right to your door — you never have to chase paperwork.</p></li>
</ol></div>
<p class="ctx-note">Visiting the office is optional — you are always welcome at Crystal Tower, Business Bay.</p>
</div></section>
<section class="ctx-sec ctx-here" id="ctx-here" data-mounted="1" aria-label="Getting here"><div class="ctx-wrap ctx-grid">
<div class="ctx-map" aria-hidden="true"><div class="ctx-plane"><span class="ctx-grid-l"></span>
<svg class="ctx-city" viewBox="0 0 400 300" aria-hidden="true"><path class="cc-water" d="M200 -20 C 232 34, 312 62, 420 40"/><path class="cc-water-l" d="M200 -20 C 232 34, 312 62, 420 40"/><path class="cc-st-e" d="M150 -10 L 120 310"/><path class="cc-st-e" d="M-10 120 C 100 118, 180 112, 260 124"/><path class="cc-st-e" d="M352 -10 C 340 120, 372 200, 352 310"/><path class="cc-st-e" d="M-10 30 L 190 26"/><path class="cc-rd-e" d="M30 250 C 110 230, 140 170, 200 160 S 300 120, 300 95"/><path class="cc-rd-e" d="M370 260 C 330 220, 340 170, 320 140 S 305 110, 300 95"/><path class="cc-rd-e" d="M40 60 C 120 70, 200 60, 240 80 S 290 90, 300 95"/><path class="cc-rd-e" d="M290 273 C 312 246, 252 214, 262 168 S 292 116, 300 95"/><path class="cc-hw-e" d="M-20 196 C 90 186, 200 200, 420 168"/><path class="cc-st" d="M150 -10 L 120 310"/><path class="cc-st" d="M-10 120 C 100 118, 180 112, 260 124"/><path class="cc-st" d="M352 -10 C 340 120, 372 200, 352 310"/><path class="cc-st" d="M-10 30 L 190 26"/><path class="cc-rd" d="M30 250 C 110 230, 140 170, 200 160 S 300 120, 300 95"/><path class="cc-rd" d="M370 260 C 330 220, 340 170, 320 140 S 305 110, 300 95"/><path class="cc-rd" d="M40 60 C 120 70, 200 60, 240 80 S 290 90, 300 95"/><path class="cc-rd" d="M290 273 C 312 246, 252 214, 262 168 S 292 116, 300 95"/><path class="cc-hw" d="M-20 196 C 90 186, 200 200, 420 168"/><path class="cc-hw-c" d="M-20 196 C 90 186, 200 200, 420 168"/><g class="cc-bl"><rect class="s" x="216.0" y="43.6" width="14" height="10" rx="2"/><rect class="b b0" x="214.4" y="41.6" width="14" height="10" rx="2"/><rect class="s" x="43.7" y="165.9" width="22" height="12" rx="2"/><rect class="b b1" x="42.1" y="163.9" width="22" height="12" rx="2"/><rect class="s" x="313.6" y="247.9" width="16" height="12" rx="2"/><rect class="b b2" x="312.0" y="245.9" width="16" height="12" rx="2"/><rect class="s" x="376.5" y="194.4" width="16" height="16" rx="2"/><rect class="b b0" x="374.9" y="192.4" width="16" height="16" rx="2"/><rect class="s" x="5.699999999999999" y="48.7" width="12" height="10" rx="2"/><rect class="b b1" x="4.1" y="46.7" width="12" height="10" rx="2"/><rect class="s" x="61.800000000000004" y="75.6" width="14" height="16" rx="2"/><rect class="b b2" x="60.2" y="73.6" width="14" height="16" rx="2"/><rect class="s" x="183.9" y="38.1" width="16" height="14" rx="2"/><rect class="b b0" x="182.3" y="36.1" width="16" height="14" rx="2"/><rect class="s" x="185.29999999999998" y="92.1" width="18" height="16" rx="2"/><rect class="b b1" x="183.7" y="90.1" width="18" height="16" rx="2"/><rect class="s" x="314.90000000000003" y="213.2" width="14" height="12" rx="2"/><rect class="b b2" x="313.3" y="211.2" width="14" height="12" rx="2"/><rect class="s" x="306.70000000000005" y="280.0" width="16" height="10" rx="2"/><rect class="b b0" x="305.1" y="278.0" width="16" height="10" rx="2"/><rect class="s" x="381.0" y="13.7" width="14" height="12" rx="2"/><rect class="b b1" x="379.4" y="11.7" width="14" height="12" rx="2"/><rect class="s" x="100.8" y="88.6" width="14" height="10" rx="2"/><rect class="b b2" x="99.2" y="86.6" width="14" height="10" rx="2"/><rect class="s" x="233.2" y="223.3" width="18" height="12" rx="2"/><rect class="b b0" x="231.6" y="221.3" width="18" height="12" rx="2"/><rect class="s" x="381.40000000000003" y="117.5" width="14" height="16" rx="2"/><rect class="b b1" x="379.8" y="115.5" width="14" height="16" rx="2"/><rect class="s" x="47.4" y="265.0" width="22" height="10" rx="2"/><rect class="b b2" x="45.8" y="263.0" width="22" height="10" rx="2"/><rect class="s" x="37.4" y="82.7" width="14" height="10" rx="2"/><rect class="b b0" x="35.8" y="80.7" width="14" height="10" rx="2"/><rect class="s" x="105.6" y="40.3" width="14" height="10" rx="2"/><rect class="b b1" x="104.0" y="38.3" width="14" height="10" rx="2"/><rect class="s" x="11.4" y="212.7" width="16" height="10" rx="2"/><rect class="b b2" x="9.8" y="210.7" width="16" height="10" rx="2"/><rect class="s" x="368.5" y="90.9" width="18" height="16" rx="2"/><rect class="b b0" x="366.9" y="88.9" width="18" height="16" rx="2"/><rect class="s" x="379.6" y="277.0" width="14" height="16" rx="2"/><rect class="b b1" x="378.0" y="275.0" width="14" height="16" rx="2"/><rect class="s" x="32.3" y="214.9" width="14" height="10" rx="2"/><rect class="b b2" x="30.7" y="212.9" width="14" height="10" rx="2"/><rect class="s" x="147.2" y="133.3" width="16" height="10" rx="2"/><rect class="b b0" x="145.6" y="131.3" width="16" height="10" rx="2"/><rect class="s" x="6.800000000000001" y="227.8" width="18" height="14" rx="2"/><rect class="b b1" x="5.2" y="225.8" width="18" height="14" rx="2"/><rect class="s" x="180.29999999999998" y="135.6" width="16" height="14" rx="2"/><rect class="b b2" x="178.7" y="133.6" width="16" height="14" rx="2"/><rect class="s" x="7.0" y="143.7" width="12" height="12" rx="2"/><rect class="b b0" x="5.4" y="141.7" width="12" height="12" rx="2"/><rect class="s" x="235.6" y="44.2" width="18" height="16" rx="2"/><rect class="b b1" x="234.0" y="42.2" width="18" height="16" rx="2"/><rect class="s" x="24.0" y="261.8" width="16" height="16" rx="2"/><rect class="b b2" x="22.4" y="259.8" width="16" height="16" rx="2"/><rect class="s" x="195.79999999999998" y="233.3" width="12" height="12" rx="2"/><rect class="b b0" x="194.2" y="231.3" width="12" height="12" rx="2"/><rect class="s" x="103.3" y="164.4" width="14" height="14" rx="2"/><rect class="b b1" x="101.7" y="162.4" width="14" height="14" rx="2"/><rect class="s" x="151.1" y="211.9" width="12" height="16" rx="2"/><rect class="b b2" x="149.5" y="209.9" width="12" height="16" rx="2"/><rect class="s" x="9.5" y="91.0" width="22" height="10" rx="2"/><rect class="b b0" x="7.9" y="89.0" width="22" height="10" rx="2"/><rect class="s" x="210.29999999999998" y="130.1" width="14" height="14" rx="2"/><rect class="b b1" x="208.7" y="128.1" width="14" height="14" rx="2"/><rect class="s" x="43.9" y="139.9" width="18" height="10" rx="2"/><rect class="b b2" x="42.3" y="137.9" width="18" height="10" rx="2"/><rect class="s" x="11.2" y="160.4" width="14" height="12" rx="2"/><rect class="b b0" x="9.6" y="158.4" width="14" height="12" rx="2"/><rect class="s" x="14.0" y="6.7" width="14" height="10" rx="2"/><rect class="b b1" x="12.4" y="4.7" width="14" height="10" rx="2"/><rect class="s" x="359.6" y="74.7" width="14" height="10" rx="2"/><rect class="b b2" x="358.0" y="72.7" width="14" height="10" rx="2"/><rect class="s" x="171.7" y="210.3" width="12" height="10" rx="2"/><rect class="b b0" x="170.1" y="208.3" width="12" height="10" rx="2"/><rect class="s" x="66.1" y="97.2" width="16" height="14" rx="2"/><rect class="b b1" x="64.5" y="95.2" width="16" height="14" rx="2"/><rect class="s" x="373.6" y="228.6" width="18" height="12" rx="2"/><rect class="b b2" x="372.0" y="226.6" width="18" height="12" rx="2"/><rect class="s" x="205.79999999999998" y="204.0" width="22" height="16" rx="2"/><rect class="b b0" x="204.2" y="202.0" width="22" height="16" rx="2"/><rect class="s" x="242.1" y="239.8" width="22" height="10" rx="2"/><rect class="b b1" x="240.5" y="237.8" width="22" height="10" rx="2"/><rect class="s" x="167.0" y="8.6" width="14" height="10" rx="2"/><rect class="b b2" x="165.4" y="6.6" width="14" height="10" rx="2"/><rect class="s" x="88.5" y="40.2" width="12" height="10" rx="2"/><rect class="b b0" x="86.9" y="38.2" width="12" height="10" rx="2"/><rect class="s" x="382.0" y="248.5" width="12" height="12" rx="2"/><rect class="b b1" x="380.4" y="246.5" width="12" height="12" rx="2"/><rect class="s" x="378.5" y="68.1" width="16" height="12" rx="2"/><rect class="b b2" x="376.9" y="66.1" width="16" height="12" rx="2"/><rect class="s" x="363.20000000000005" y="22.5" width="12" height="14" rx="2"/><rect class="b b0" x="361.6" y="20.5" width="12" height="14" rx="2"/><rect class="s" x="169.5" y="227.1" width="22" height="12" rx="2"/><rect class="b b1" x="167.9" y="225.1" width="22" height="12" rx="2"/><rect class="s" x="364.3" y="145.5" width="16" height="10" rx="2"/><rect class="b b2" x="362.7" y="143.5" width="16" height="10" rx="2"/><rect class="s" x="76.6" y="158.9" width="16" height="12" rx="2"/><rect class="b b0" x="75.0" y="156.9" width="16" height="12" rx="2"/><rect class="s" x="234.6" y="104.1" width="14" height="10" rx="2"/><rect class="b b1" x="233.0" y="102.1" width="14" height="10" rx="2"/><rect class="s" x="328.70000000000005" y="273.3" width="16" height="10" rx="2"/><rect class="b b2" x="327.1" y="271.3" width="16" height="10" rx="2"/><rect class="s" x="269.5" y="7.6" width="18" height="12" rx="2"/><rect class="b b0" x="267.9" y="5.6" width="18" height="12" rx="2"/><rect class="s" x="89.19999999999999" y="242.1" width="14" height="10" rx="2"/><rect class="b b1" x="87.6" y="240.1" width="14" height="10" rx="2"/><rect class="s" x="54.4" y="8.5" width="22" height="14" rx="2"/><rect class="b b2" x="52.8" y="6.5" width="22" height="14" rx="2"/><rect class="s" x="150.5" y="237.3" width="12" height="14" rx="2"/><rect class="b b0" x="148.9" y="235.3" width="12" height="14" rx="2"/><rect class="s" x="81.3" y="138.7" width="16" height="10" rx="2"/><rect class="b b1" x="79.7" y="136.7" width="16" height="10" rx="2"/><rect class="s" x="280.20000000000005" y="155.7" width="14" height="12" rx="2"/><rect class="b b2" x="278.6" y="153.7" width="14" height="12" rx="2"/><rect class="s" x="159.2" y="88.7" width="18" height="16" rx="2"/><rect class="b b0" x="157.6" y="86.7" width="18" height="16" rx="2"/><rect class="s" x="111.6" y="138.3" width="16" height="12" rx="2"/><rect class="b b1" x="110.0" y="136.3" width="16" height="12" rx="2"/><rect class="s" x="50.6" y="283.5" width="16" height="10" rx="2"/><rect class="b b2" x="49.0" y="281.5" width="16" height="10" rx="2"/><rect class="s" x="328.0" y="109.7" width="16" height="10" rx="2"/><rect class="b b0" x="326.4" y="107.7" width="16" height="10" rx="2"/><rect class="s" x="155.29999999999998" y="38.8" width="12" height="12" rx="2"/><rect class="b b1" x="153.7" y="36.8" width="12" height="12" rx="2"/><rect class="s" x="209.4" y="100.2" width="14" height="12" rx="2"/><rect class="b b2" x="207.8" y="98.2" width="14" height="12" rx="2"/><rect class="s" x="10.4" y="62.8" width="22" height="12" rx="2"/><rect class="b b0" x="8.8" y="60.8" width="22" height="12" rx="2"/><rect class="s" x="232.29999999999998" y="202.7" width="12" height="10" rx="2"/><rect class="b b1" x="230.7" y="200.7" width="12" height="10" rx="2"/><rect class="s" x="80.89999999999999" y="78.7" width="12" height="12" rx="2"/><rect class="b b2" x="79.3" y="76.7" width="12" height="12" rx="2"/><rect class="s" x="48.5" y="96.8" width="12" height="10" rx="2"/><rect class="b b0" x="46.9" y="94.8" width="12" height="10" rx="2"/><rect class="s" x="146.1" y="148.9" width="16" height="12" rx="2"/><rect class="b b1" x="144.5" y="146.9" width="16" height="12" rx="2"/><rect class="s" x="32.3" y="39.2" width="16" height="10" rx="2"/><rect class="b b2" x="30.7" y="37.2" width="16" height="10" rx="2"/><rect class="s" x="290.5" y="205.2" width="14" height="12" rx="2"/><rect class="b b0" x="288.9" y="203.2" width="14" height="12" rx="2"/><rect class="s" x="323.5" y="6.5" width="16" height="10" rx="2"/><rect class="b b1" x="321.9" y="4.5" width="16" height="10" rx="2"/><rect class="s" x="87.5" y="7.4" width="12" height="12" rx="2"/><rect class="b b2" x="85.9" y="5.4" width="12" height="12" rx="2"/><rect class="s" x="56.9" y="39.9" width="22" height="12" rx="2"/><rect class="b b0" x="55.3" y="37.9" width="22" height="12" rx="2"/><rect class="s" x="323.40000000000003" y="230.8" width="14" height="10" rx="2"/><rect class="b b1" x="321.8" y="228.8" width="14" height="10" rx="2"/><rect class="s" x="216.6" y="226.2" width="12" height="16" rx="2"/><rect class="b b2" x="215.0" y="224.2" width="12" height="16" rx="2"/><rect class="s" x="58.2" y="205.4" width="12" height="12" rx="2"/><rect class="b b0" x="56.6" y="203.4" width="12" height="12" rx="2"/><rect class="s" x="300.6" y="152.6" width="12" height="10" rx="2"/><rect class="b b1" x="299.0" y="150.6" width="12" height="10" rx="2"/><rect class="s" x="364.40000000000003" y="112.3" width="12" height="14" rx="2"/><rect class="b b2" x="362.8" y="110.3" width="12" height="14" rx="2"/><rect class="s" x="74.69999999999999" y="270.0" width="14" height="14" rx="2"/><rect class="b b0" x="73.1" y="268.0" width="14" height="14" rx="2"/><rect class="s" x="259.5" y="106.7" width="14" height="10" rx="2"/><rect class="b b1" x="257.9" y="104.7" width="14" height="10" rx="2"/><rect class="s" x="364.6" y="8.3" width="12" height="10" rx="2"/><rect class="b b2" x="363.0" y="6.3" width="12" height="10" rx="2"/></g><g class="cc-tr"><circle cx="262.4" cy="225.4" r="3.2"/><circle cx="26.1" cy="149.3" r="3.2"/><circle cx="273.2" cy="245.7" r="3.2"/><circle cx="88.5" cy="96.9" r="3.2"/><circle cx="115.4" cy="236.4" r="3.2"/><circle cx="69.9" cy="127.3" r="3.2"/><circle cx="7.9" cy="108.3" r="3.2"/><circle cx="298.2" cy="224.4" r="3.2"/><circle cx="367.0" cy="214.7" r="3.2"/><circle cx="14.6" cy="285.3" r="3.2"/><circle cx="40.5" cy="290.6" r="3.2"/><circle cx="20.3" cy="130.9" r="3.2"/><circle cx="171.6" cy="146.3" r="3.2"/><circle cx="11.5" cy="274.2" r="3.2"/><circle cx="77.0" cy="176.2" r="3.2"/><circle cx="240.8" cy="169.4" r="3.2"/><circle cx="90.8" cy="127.3" r="3.2"/><circle cx="206.2" cy="171.5" r="3.2"/><circle cx="343.1" cy="146.6" r="3.2"/><circle cx="296.6" cy="139.2" r="3.2"/><circle cx="99.4" cy="104.9" r="3.2"/><circle cx="325.6" cy="199.0" r="3.2"/><circle cx="189.9" cy="16.7" r="3.2"/><circle cx="298.4" cy="15.7" r="3.2"/><circle cx="37.0" cy="15.1" r="3.2"/><circle cx="370.5" cy="291.0" r="3.2"/><circle cx="9.8" cy="130.3" r="3.2"/><circle cx="176.4" cy="246.8" r="3.2"/><circle cx="78.3" cy="255.1" r="3.2"/><circle cx="16.5" cy="247.8" r="3.2"/><circle cx="232.5" cy="173.2" r="3.2"/><circle cx="335.1" cy="136.6" r="3.2"/><circle cx="112.9" cy="126.3" r="3.2"/><circle cx="212.1" cy="88.8" r="3.2"/><circle cx="129.0" cy="98.1" r="3.2"/><circle cx="132.8" cy="12.5" r="3.2"/><circle cx="343.0" cy="264.2" r="3.2"/><circle cx="41.7" cy="232.8" r="3.2"/><circle cx="345.6" cy="159.6" r="3.2"/><circle cx="392.6" cy="58.8" r="3.2"/><circle cx="309.2" cy="13.4" r="3.2"/><circle cx="317.9" cy="199.9" r="3.2"/><circle cx="138.4" cy="228.9" r="3.2"/><circle cx="28.7" cy="136.3" r="3.2"/><circle cx="127.0" cy="89.5" r="3.2"/><circle cx="140.7" cy="238.4" r="3.2"/><circle cx="367.0" cy="60.7" r="3.2"/><circle cx="80.1" cy="129.5" r="3.2"/><circle cx="26.9" cy="80.3" r="3.2"/><circle cx="76.7" cy="293.4" r="3.2"/><circle cx="108.8" cy="77.8" r="3.2"/><circle cx="121.1" cy="96.4" r="3.2"/><circle cx="386.0" cy="149.8" r="3.2"/><circle cx="247.8" cy="164.0" r="3.2"/><circle cx="328.5" cy="126.3" r="3.2"/><circle cx="306.1" cy="228.7" r="3.2"/><circle cx="47.6" cy="128.6" r="3.2"/><circle cx="17.7" cy="81.7" r="3.2"/><circle cx="217.7" cy="24.2" r="3.2"/><circle cx="366.3" cy="203.1" r="3.2"/><circle cx="232.6" cy="247.5" r="3.2"/><circle cx="206.7" cy="32.6" r="3.2"/><circle cx="384.7" cy="267.1" r="3.2"/><circle cx="108.1" cy="17.0" r="3.2"/><circle cx="87.9" cy="107.9" r="3.2"/><circle cx="368.9" cy="274.3" r="3.2"/><circle cx="124.0" cy="9.5" r="3.2"/><circle cx="84.9" cy="177.9" r="3.2"/><circle cx="23.4" cy="287.0" r="3.2"/><circle cx="38.2" cy="110.3" r="3.2"/></g><path id="ccSzr" d="M-20 190 C 90 180, 200 194, 420 162" fill="none"/><text class="cc-lbl"><textPath href="#ccSzr" startOffset="8%">SHEIKH ZAYED RD</textPath></text><path id="ccCnl" d="M200 -20 C 232 34, 312 62, 420 40" fill="none"/><text class="cc-lbl cc-lbl-w" dy="3"><textPath href="#ccCnl" startOffset="66%">DUBAI CANAL</textPath></text><text class="cc-lbl cc-area" x="226" y="112">BUSINESS BAY</text></svg><svg class="ctx-routes" viewBox="0 0 400 300"><path class="rt rt-metro" d="M30 250 C 110 230, 140 170, 200 160 S 300 120, 300 95"/><path class="rt rt-car" d="M370 260 C 330 220, 340 170, 320 140 S 305 110, 300 95"/><path class="rt rt-taxi" d="M40 60 C 120 70, 200 60, 240 80 S 290 90, 300 95"/><path class="rt rt-air" d="M290 273 C 312 246, 252 214, 262 168 S 292 116, 300 95"/></svg><svg class="ctx-scene" viewBox="0 0 400 300"><defs><linearGradient id="cvBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5b67"/><stop offset=".55" stop-color="#e01f2e"/><stop offset="1" stop-color="#a50f1b"/></linearGradient><linearGradient id="cvTaxi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6e0"/><stop offset="1" stop-color="#e5d3a8"/></linearGradient><linearGradient id="cvJet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef1f5"/><stop offset="1" stop-color="#c7ced8"/></linearGradient><linearGradient id="cvSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7fb"/><stop offset="1" stop-color="#aebccd"/></linearGradient><linearGradient id="cvBeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff6c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff6c4" stop-opacity="0"/></linearGradient></defs><g class="cv-air"><rect class="cv-rw" x="96" y="260" width="200" height="26" rx="4"/><path class="cv-rw-c" d="M118 273H284"/><path class="cv-rw-t" d="M101 264v18M105 264v18M109 264v18M113 264v18"/><g class="cv-rw-l"><circle cx="100" cy="258" r="1.3"/><circle cx="130" cy="258" r="1.3"/><circle cx="160" cy="258" r="1.3"/><circle cx="190" cy="258" r="1.3"/><circle cx="220" cy="258" r="1.3"/><circle cx="250" cy="258" r="1.3"/><circle cx="280" cy="258" r="1.3"/><circle cx="100" cy="288" r="1.3"/><circle cx="130" cy="288" r="1.3"/><circle cx="160" cy="288" r="1.3"/><circle cx="190" cy="288" r="1.3"/><circle cx="220" cy="288" r="1.3"/><circle cx="250" cy="288" r="1.3"/><circle cx="280" cy="288" r="1.3"/></g><text class="cv-rw-n" x="290" y="297">DXB</text><circle class="cv-pick" cx="290" cy="273" r="9"/></g><g class="cv-psh" transform="translate(246 273)"><path d="M-22 0C-22-3.2-18-4-12-4H14C20-4 24.5-2.2 26.5 0 24.5 2.2 20 4 14 4H-12C-18 4-22 3.2-22 0Z"/><path d="M1-4-9-23H-3.6L13-4ZM1 4-9 23H-3.6L13 4Z"/><path d="M-15-3.2-21.5-11.5H-18.3L-11-3.2ZM-15 3.2-21.5 11.5H-18.3L-11 3.2Z"/></g><g class="cv-plane" transform="translate(246 273)"><g class="cv-jet"><path d="M-22 0C-22-3.2-18-4-12-4H14C20-4 24.5-2.2 26.5 0 24.5 2.2 20 4 14 4H-12C-18 4-22 3.2-22 0Z"/><path d="M1-4-9-23H-3.6L13-4ZM1 4-9 23H-3.6L13 4Z"/><path d="M-15-3.2-21.5-11.5H-18.3L-11-3.2ZM-15 3.2-21.5 11.5H-18.3L-11 3.2Z"/></g><rect class="cv-eng" x="-1" y="-15" width="7" height="3.2" rx="1.6"/><rect class="cv-eng" x="-1" y="11.8" width="7" height="3.2" rx="1.6"/><path class="cv-tailc" d="M-15-3.2-21.5-11.5H-18.3L-11-3.2ZM-15 3.2-21.5 11.5H-18.3L-11 3.2Z"/><path class="cv-cock" d="M19.6-2.4Q23.6 0 19.6 2.4"/><circle class="cv-bcn" cx="-4" cy="0" r="1.3"/></g><circle class="cv-man" cx="246" cy="281" r="2.2"/><g class="cv-v cv-v-air" transform="translate(290 273) rotate(-60)"><g class="cv-car-b"><rect class="cv-sh" x="-12" y="-5.5" width="26" height="13" rx="4.5"/><rect class="cv-body" x="-13" y="-6.5" width="26" height="13" rx="4.2"/><rect class="cv-roof" x="-5.6" y="-5" width="9" height="10" rx="2.2"/><path class="cv-glass" d="M3.4 -5 L7.6 -4.3 Q8.8 0 7.6 4.3 L3.4 5 Q4.4 0 3.4 -5Z"/><path class="cv-glass" d="M-8.6 -4.5 L-5.6 -5 Q-6.4 0 -5.6 5 L-8.6 4.5 Q-9.4 0 -8.6 -4.5Z"/><rect class="cv-mir" x="3.6" y="-7.6" width="2" height="1.4" rx=".6"/><rect class="cv-mir" x="3.6" y="6.2" width="2" height="1.4" rx=".6"/><rect class="cv-hl" x="11.6" y="-5.2" width="1.5" height="2.4" rx=".6"/><rect class="cv-hl" x="11.6" y="2.8" width="1.5" height="2.4" rx=".6"/><rect class="cv-tl" x="-13.1" y="-5" width="1.2" height="2.2" rx=".5"/><rect class="cv-tl" x="-13.1" y="2.8" width="1.2" height="2.2" rx=".5"/><path class="cv-beam" d="M13 -4 L34 -10 L34 10 L13 4Z"/></g></g><g class="cv-v cv-v-car" transform="translate(370 260)"><g class="cv-car-b"><rect class="cv-sh" x="-12" y="-5.5" width="26" height="13" rx="4.5"/><rect class="cv-body" x="-13" y="-6.5" width="26" height="13" rx="4.2"/><rect class="cv-roof" x="-5.6" y="-5" width="9" height="10" rx="2.2"/><path class="cv-glass" d="M3.4 -5 L7.6 -4.3 Q8.8 0 7.6 4.3 L3.4 5 Q4.4 0 3.4 -5Z"/><path class="cv-glass" d="M-8.6 -4.5 L-5.6 -5 Q-6.4 0 -5.6 5 L-8.6 4.5 Q-9.4 0 -8.6 -4.5Z"/><rect class="cv-mir" x="3.6" y="-7.6" width="2" height="1.4" rx=".6"/><rect class="cv-mir" x="3.6" y="6.2" width="2" height="1.4" rx=".6"/><rect class="cv-hl" x="11.6" y="-5.2" width="1.5" height="2.4" rx=".6"/><rect class="cv-hl" x="11.6" y="2.8" width="1.5" height="2.4" rx=".6"/><rect class="cv-tl" x="-13.1" y="-5" width="1.2" height="2.2" rx=".5"/><rect class="cv-tl" x="-13.1" y="2.8" width="1.2" height="2.2" rx=".5"/><path class="cv-beam" d="M13 -4 L34 -10 L34 10 L13 4Z"/></g></g><g class="cv-v cv-v-taxi cv-taxi" transform="translate(40 60)"><g class="cv-car-b"><rect class="cv-sh" x="-12" y="-5.5" width="26" height="13" rx="4.5"/><rect class="cv-body" x="-13" y="-6.5" width="26" height="13" rx="4.2"/><rect class="cv-sign" x="-2.4" y="-2" width="4" height="4" rx="1"/><rect class="cv-roof" x="-5.6" y="-5" width="9" height="10" rx="2.2"/><path class="cv-glass" d="M3.4 -5 L7.6 -4.3 Q8.8 0 7.6 4.3 L3.4 5 Q4.4 0 3.4 -5Z"/><path class="cv-glass" d="M-8.6 -4.5 L-5.6 -5 Q-6.4 0 -5.6 5 L-8.6 4.5 Q-9.4 0 -8.6 -4.5Z"/><rect class="cv-mir" x="3.6" y="-7.6" width="2" height="1.4" rx=".6"/><rect class="cv-mir" x="3.6" y="6.2" width="2" height="1.4" rx=".6"/><rect class="cv-hl" x="11.6" y="-5.2" width="1.5" height="2.4" rx=".6"/><rect class="cv-hl" x="11.6" y="2.8" width="1.5" height="2.4" rx=".6"/><rect class="cv-tl" x="-13.1" y="-5" width="1.2" height="2.2" rx=".5"/><rect class="cv-tl" x="-13.1" y="2.8" width="1.2" height="2.2" rx=".5"/><path class="cv-beam" d="M13 -4 L34 -10 L34 10 L13 4Z"/></g></g><g class="cv-v cv-v-metro"><g class="cv-tcar" data-i="0"><rect class="cv-sh" x="-10" y="-3.2" width="21" height="8.4" rx="3"/><rect class="cv-tbody" x="-10.5" y="-4.2" width="21" height="8.4" rx="4.2"/><rect class="cv-tstripe" x="-10.5" y="-.7" width="21" height="1.4"/><rect class="cv-twin" x="-8" y="-3" width="16" height="1.4" rx=".6"/><rect class="cv-twin" x="-8" y="1.6" width="16" height="1.4" rx=".6"/></g><g class="cv-tcar" data-i="1"><rect class="cv-sh" x="-10" y="-3.2" width="21" height="8.4" rx="3"/><rect class="cv-tbody" x="-10.5" y="-4.2" width="21" height="8.4" rx="2"/><rect class="cv-tstripe" x="-10.5" y="-.7" width="21" height="1.4"/><rect class="cv-twin" x="-8" y="-3" width="16" height="1.4" rx=".6"/><rect class="cv-twin" x="-8" y="1.6" width="16" height="1.4" rx=".6"/></g><g class="cv-tcar" data-i="2"><rect class="cv-sh" x="-10" y="-3.2" width="21" height="8.4" rx="3"/><rect class="cv-tbody" x="-10.5" y="-4.2" width="21" height="8.4" rx="2"/><rect class="cv-tstripe" x="-10.5" y="-.7" width="21" height="1.4"/><rect class="cv-twin" x="-8" y="-3" width="16" height="1.4" rx=".6"/><rect class="cv-twin" x="-8" y="1.6" width="16" height="1.4" rx=".6"/></g></g></svg>
<span class="ctx-tower"><i></i><i></i><i></i><b>Crystal Tower</b></span>
<span class="ctx-dot d-metro">M</span><span class="ctx-dot d-car">P</span><span class="ctx-dot d-taxi">T</span></div></div>
<div><p class="ctx-k">Visit our office</p><h2 class="ctx-h">Getting <em>here</em></h2>
<p class="ctx-lead">Office M08-27, M1 Floor, Crystal Tower, Business Bay, Dubai. Tap a way to travel to see the route.</p>
<div class="ctx-ways">
<button type="button" class="ctx-way on" data-r="air"><span class="ctx-ic ic-d"><svg viewBox="0 0 24 24"><path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0v5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z"/></svg></span><span><b>From the airport (DXB)</b><small>Landing at DXB? Take a taxi, Uber or Careem from Arrivals and you reach Crystal Tower in about 20 minutes, depending on traffic.</small></span></button><button type="button" class="ctx-way" data-r="metro"><span class="ctx-ic ic-a"><svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 21l-2-4M15 21l2-4"/><circle cx="9" cy="14" r=".8"/><circle cx="15" cy="14" r=".8"/></svg></span><span><b>By Metro</b><small>From Business Bay Metro, take the F14 bus towards Bay Square, get off near Empire Heights or Bay Square, and walk 2–3 minutes to Crystal Tower.</small></span></button>
<button type="button" class="ctx-way" data-r="car"><span class="ctx-ic ic-b"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3"/></svg></span><span><b>By Car</b><small>Free, dedicated visitor parking is available at Crystal Tower, so there's no hassle searching for a space.</small></span></button>
<button type="button" class="ctx-way" data-r="taxi"><span class="ctx-ic ic-c"><svg viewBox="0 0 24 24"><path d="M5 16V11l2-5h10l2 5v5M3 16h18v3H3zM9 6V4h6v2"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/></svg></span><span><b>Taxi, Uber &amp; Careem</b><small>We're saved in all of them — just set your destination to Brightlink Management Consultancy and your driver will bring you right to the door.</small></span></button>
</div><a class="ctx-btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=Brightlink+Management+Consultancy+Crystal+Tower+Business+Bay+Dubai">Get live directions</a></div>
</div></section>"""


ABOUT_EXTRA = """<section class="ctx-sec abx-adv" aria-label="The Brightlink advantage"><div class="ctx-wrap">
<p class="ctx-k">The Brightlink advantage</p><h2 class="ctx-h">Four things you <em>feel</em> from day one</h2>
<div class="abx-tiles">
<div class="abx-t"><span class="abx-cube"><i></i><i></i><i></i><i></i><i></i><i></i></span><b>Dedicated office</b><p>A real office in Crystal Tower, Business Bay, with one advisor who knows your file.</p></div>
<div class="abx-t"><span class="abx-cube c2"><i></i><i></i><i></i><i></i><i></i><i></i></span><b>Lightning fast</b><p>Applications filed online, fast-track and VIP options when time matters.</p></div>
<div class="abx-t"><span class="abx-cube c3"><i></i><i></i><i></i><i></i><i></i><i></i></span><b>Expert review</b><p>Every document is checked before filing, so small mistakes never cause a rejection.</p></div>
<div class="abx-t"><span class="abx-cube c4"><i></i><i></i><i></i><i></i><i></i><i></i></span><b>Data privacy</b><p>Your passports and certificates are handled securely and shared only with the authority.</p></div>
</div></div></section>
<section class="ctx-sec abx-lic" aria-label="Officially licensed"><div class="ctx-wrap ctx-grid">
<div class="abx-card3d" aria-hidden="true"><div class="abx-slip"><div class="slip-top"><img src="/blc/img/bl-mark.png" alt="" width="40" height="40" loading="lazy"><span class="slip-brand"><b>Brightlink</b><small>Management Consultancy L.L.C</small></span><span class="slip-st"><i></i>Active</span></div><div class="slip-head"><small>Government of Dubai · DET</small><b>Commercial Licence</b></div><div class="slip-no"><span>Licence No.</span><strong>1053387</strong></div><dl class="slip-rows"><div><dt>Name</dt><dd>Brightlink Management Consultancy L.L.C</dd></div><div><dt>Registered</dt><dd>10 April 2022</dd></div><div><dt>Legal form</dt><dd>Limited Liability Company (single owner)</dd></div><div><dt>Issued by</dt><dd>Department of Economy and Tourism, Dubai</dd></div></dl><div class="slip-foot"><span class="slip-code"><span class="slip-bar"></span><span class="slip-ref">DET · 1053387</span></span><span class="slip-stamp"><b>VERIFIED</b><small>Brightlink</small></span></div></div></div>
<div><p class="ctx-k">Officially licensed</p><h2 class="ctx-h">Licensed for <em>government applications</em></h2>
<p class="ctx-lead">Brightlink Management Consultancy L.L.C holds Dubai DET licence No. 1053387 for these activities:</p>
<ul class="abx-acts"><li>Management consultancies</li><li>Document clearing services</li><li>Project development consultant</li><li>Marketing research consultancies</li></ul>
<div class="abx-days"><span class="abx-live"><i></i>Active</span><b class="abx-dn" data-since="2022-04-10">__ABX_DAYS__</b><span>days of making an impact since the licence was issued</span></div>
</div></div></section>
<section class="ctx-sec abx-fz" aria-label="Free zones we work with"><div class="ctx-wrap">
<p class="ctx-k">Across the UAE</p><h2 class="ctx-h">Free zones we <em>work with</em></h2>
<p class="ctx-lead">We set up and renew companies in the main free zones of every emirate.</p></div>
<div class="abx-marq"><div class="abx-track">
<span><b>KIZAD</b><small>Abu Dhabi</small></span><span><b>Dubai CommerCity</b><small>Dubai</small></span><span><b>DMCC</b><small>Dubai</small></span><span><b>Dubai South</b><small>Dubai</small></span><span><b>DWTC</b><small>Dubai</small></span><span><b>DUQE</b><small>Dubai</small></span><span><b>DWC</b><small>Dubai</small></span><span><b>IFZA</b><small>Dubai</small></span><span><b>Meydan</b><small>Dubai</small></span><span><b>RAKEZ</b><small>Ras Al Khaimah</small></span><span><b>Hamriyah</b><small>Sharjah</small></span><span><b>UAQ Free Trade Zone</b><small>Umm Al Quwain</small></span><span aria-hidden="true"><b>KIZAD</b><small>Abu Dhabi</small></span><span aria-hidden="true"><b>Dubai CommerCity</b><small>Dubai</small></span><span aria-hidden="true"><b>DMCC</b><small>Dubai</small></span><span aria-hidden="true"><b>Dubai South</b><small>Dubai</small></span><span aria-hidden="true"><b>DWTC</b><small>Dubai</small></span><span aria-hidden="true"><b>DUQE</b><small>Dubai</small></span><span aria-hidden="true"><b>DWC</b><small>Dubai</small></span><span aria-hidden="true"><b>IFZA</b><small>Dubai</small></span><span aria-hidden="true"><b>Meydan</b><small>Dubai</small></span><span aria-hidden="true"><b>RAKEZ</b><small>Ras Al Khaimah</small></span><span aria-hidden="true"><b>Hamriyah</b><small>Sharjah</small></span><span aria-hidden="true"><b>UAQ Free Trade Zone</b><small>Umm Al Quwain</small></span>
</div></div></section>"""


def write(path, html):
    # content pages: start the footer's moving brand name (the main HTML pages start it with their own engine)
    if '/blc/dc-runtime.js' not in html and 'data-3d=' in html and '/blc/dc-static.js' not in html:
        html = html.replace('<script src="/blc/w-motion.js', '<script src="/blc/dc-static.js?v=%s" defer></script><script src="/blc/w-motion.js' % ASSETS_V, 1)
    html = chapters(html)
    html = dedupe_lists(html)
    # page tools (cost calculator, estimator, eligibility, checklist) only where the page has the tables or lists
    if re.search(r'<table|>Property Eligibility<|>Documents? Checklist<', html) and 'w-tools.js' not in html:
        html = html.replace('</body>', '<script src="/blc/w-tools.js?v=%s" defer></script></body>' % ASSETS_V, 1)
    # footer: glossary and sitemap links (every page)
    html = html.replace('>FAQs</a></div>', '>FAQs</a><a class="bl-flink" href="/glossary/" style="display: flex; align-items: center; gap: 8px">Glossary</a><a class="bl-flink" href="/sitemap/" style="display: flex; align-items: center; gap: 8px">Sitemap</a></div>')
    if 'blc-sec' in html:
        html = rhythm(html, path)
    html = html.replace('<body class="blc blc-content">', '<body class="blc blc-content pv pv-%d">' % page_style(path), 1)
    # the Services menu item opens every service on hover
    # every "Apply" button opens the application form (not the contact page)
    def apply_fix(m):
        a = re.sub(r'\s+onClick="\{\{[^}]*\}\}"', '', m.group(1))
        a = re.sub(r'href="[^"]*"', 'href="/portal/apply"', a, count=1)
        return a + m.group(2)
    html = re.sub(r'(<a [^>]*href="(?:/contact-us/|#contact|/contact/)"[^>]*>)((?:<span[^>]*>)?\s*(?:Apply now|Apply →|Apply online|Apply)\b)', apply_fix, html)
    CHEV = ' <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -1px"><path d="m6 9 6 6 6-6"/></svg>'
    html = re.sub(r'(<a href="/services/"(?: onClick="\{\{ go\.services \}\}")? style="[^"]*">Services)(</a>)', lambda m: '<div class="bl-dd blc-svc-dd">%s%s%s%s</div>' % (m.group(1), CHEV, m.group(2), mega_panel('company')), html)
    html = re.sub(r'(<a href="/services/visa-services/"(?: onClick="\{\{ go\.visas \}\}")? style="[^"]*">UAE Visas)(</a>)', lambda m: '<div class="bl-dd">%s%s%s%s</div>' % (m.group(1), CHEV, m.group(2), mega_panel('visa')), html)
    # the Golden Visa and Business Setup drop-downs open the same panel at their family
    def swap(m, tab):
        return m.group(1) + mega_panel(tab)
    for href, tab in (('/golden-visa/', 'golden'), ('/business-setup/', 'company')):
        pat = r'(<div class="bl-dd" style="position: relative">\s*<a href="%s"[^>]*>[^<]*<svg(?:(?!</svg>).)*</svg></a>\s*)<div class="bl-ddm" style="[^"]*">' % re.escape(href)
        for mm in list(re.finditer(pat, html, flags=re.S))[::-1]:
            st = mm.end() - len(re.search(r'<div class="bl-ddm" style="[^"]*">$', mm.group(0)).group(0))
            en = div_end(html, st)
            html = html[:st] + mega_panel(tab) + html[en:]
    # notes the design template left for its author
    html = re.sub(r'<p[^>]*>\s*Milestone years are placeholders[^<]*</p>', '', html)
    html = re.sub(r'>[^<>]{0,80}\(live in HTML\)<', '><', html)
    html = html.replace('[NAME]', 'Brightlink advisor')
    html = local_pictures(html)
    for _ in range(6):
        html = re.sub(r'<mark>\s*<mark>(.*?)</mark>\s*</mark>', r'<mark>\1</mark>', html, flags=re.S)
    html = re.sub(r'<figure class="blc-fig"><a href="(https://wa\.me/[^"]*)"><img [^>]*(?:whatsapp|chat)[^>]*></a></figure>', lambda m: '<div class="blc-btns"><a class="blc-btn blc-btn-wa" href="%s" target="_blank" rel="noopener">%s Chat on WhatsApp</a></div>' % (m.group(1), WA_SVG), html, flags=re.I)
    html = cta_bands(html)
    html = re.sub(r'<div class="blc-card-m"><img class="blc-card-i" src="https://visahouse\.ae/[^"]*Google[^"]*"[^>]*></div>', '<div class="blc-card-ic blc-google">%s</div>' % GOOGLE_G, html)
    html = iconize(resolve_paths(resolve_anchors(resolve_empty(html, path))))
    html = long_titles(editorial(merge_title_cols(group_cards(title_cards(unwrap_mixed_grids(tidy_visuals(number_rows(people(visual_panels(html, path))))))))))
    html = office_section(html)
    if re.match(r'^/?(services/|golden-visa|business-setup/|uae-golden-visa)', path or ''):
        html = re.sub(r'<section class="blc-sec blc-office".*?</div></div></section>', '', html, flags=re.S)
    html = empty_reviews(html)
    html = balance_cols(html)
    html = dedupe_ctas(html)
    html = more_drawings(html, path)
    html = tidy_boxes(html, path)
    html = showcase(html, path)
    html = size_cards(html)
    html = review_band(html)
    html = doc_checklist(html, path)
    html = fill_icons(html)
    html = apply_links(html, path)
    html = gv_calculator(html, path)
    html = no_outside_pictures(html, path)
    html = footer_extras(html)
    html = real_documents(html)
    html = calc_links(html, path)
    html = text_side(html, path)
    html = feel_labels(html, path)
    html = clean_words(html)
    html = tile_photos(html)
    html = table_labels(html)
    html = boot_icon(html)
    html = dedupe_nested(html)
    html = tidy_labels(html)
    html = real_rating(html)
    html = fill_compare(html)
    html = team_page(html, path)
    html = stat_cards(html)
    html = hide_uncategorized(html)
    html = office_map(html, path)
    html = mobile_submenus(html)
    if '<template id="dc-template">' not in html and 'class="mob-lang"' not in html:
        html = html.replace('<div style="display: grid; gap: 4px; margin-top: 34px">', '<div style="display: grid; gap: 4px; margin-top: 34px"><div class="mob-lang"></div>', 1)
    html = tabbar_fix(html)
    html = contact_info_icons(html, path)
    html = card_lists(html, path)
    html = footer_fix(html)
    html = partner_logos(html, path)
    html = contact_cards(html, path)
    html = prune_template(html)
    html = static_reviews(html, path)
    html = static_extras(html, path)
    html = keep_dirs(html)
    html = only_needed_scripts(html)
    for _ in range(6):
        html = re.sub(r'<mark>(\s*)<mark>((?:(?!<mark>).)*?)</mark>(\s*)</mark>', r'<mark>\1\2\3</mark>', html, flags=re.S)
    if path.strip('/') == 'about-us' and 'abx-adv' not in html:
        import datetime
        _days = (datetime.date.today() - datetime.date(2022, 4, 10)).days
        html = html.replace('<section class="rv-sec rv-static"', ABOUT_EXTRA.replace('__ABX_DAYS__', '{:,}+'.format(_days)) + '<section class="rv-sec rv-static"')
    if path.strip('/') == 'contact-us' and 'ctx-home' not in html:
        html = html.replace('<section class="rv-sec rv-static"', CONTACT_EXTRA + CONTACT_FAQ + '<section class="rv-sec rv-static"')
        html = html.replace('</head>', CONTACT_FAQ_LD + '</head>', 1)
    _slug = path.strip('/')
    # policy pages: a small 3D paper object on the empty right side of the title area, chosen by policy
    _LGA = {
        'privacy-policy': ('M12 3 5 6v5c0 4.5 3 8.3 7 9.5 4-1.2 7-5 7-9.5V6l-7-3Z', 'M9.5 11V9.5a2.5 2.5 0 0 1 5 0V11M8.5 11h7v5h-7z'),
        'terms-and-conditions': ('M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z', 'M14 3v5h5M8.5 13h7M8.5 16.5h4M15 17.5l2.5-2.5 1.5 1.5-2.5 2.5H15z'),
        'refund-policy': ('M3 12a9 9 0 1 0 3-6.7', 'M3 4v4.5h4.5M12 7.5v9M14.5 9.5c0-1.1-1.1-2-2.5-2s-2.5.9-2.5 2 1.1 1.7 2.5 2 2.5.9 2.5 2-1.1 2-2.5 2-2.5-.9-2.5-2'),
        'disclaimer': ('M12 3 2 20h20L12 3Z', 'M12 9.5v5M12 17.5h.01'),
        'accessibility': ('M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19Z', 'M12 7.2h.01M7.5 9.5l4.5 1 4.5-1M12 10.5v3.5l-2.5 4.5M12 14l2.5 4.5'),
        'check-visa-validity': ('M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z', 'M12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM9 17h6M9.5 14.5l1.7 1.7 3.3-3.3'),
    }
    if _slug in _LGA and '<section class="lg-hero"><div class="lg-in">' in html:
        _a, _b = _LGA[_slug]
        _ic = lambda sz: '<svg viewBox="0 0 24 24" width="%d" height="%d" aria-hidden="true"><path d="%s"/><path d="%s"/></svg>' % (sz, sz, _a, _b)
        _art = ('<div class="lg-art" aria-hidden="true"><div class="lga-stack"><i class="lga-sheet s3"></i><i class="lga-sheet s2"></i>'
                '<div class="lga-sheet s1"><b class="lga-head"></b><i class="lga-l w1"></i><i class="lga-l w2"></i><i class="lga-l w3"></i><i class="lga-l w1"></i><i class="lga-l w4"></i><i class="lga-l w2"></i>'
                '<span class="lga-seal">%s</span><i class="lga-sign"></i></div></div><div class="lga-badge">%s</div><i class="lga-pin"></i></div>') % (_ic(22), _ic(46))
        html = html.replace('<section class="lg-hero"><div class="lg-in">', '<section class="lg-hero">' + _art + '<div class="lg-in">')
    # our ventures: a proper heading and four venture cards instead of the red link line
    if path.strip('/') == 'our-ventures':
        _ven = [('#br', 'Brightlink Premium Properties', 'Real estate · Dubai', 'M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6'),
                ('#pm', 'Brightlink Management Consultancy', 'Business & residency services · Dubai', 'M4 7h16v13H4zM9 7V4h6v3M4 12h16'),
                ('#va', 'Brightlink Education & Immigration Consultants', 'Study & immigration · Pakistan', 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5'),
                ('#lb', 'Brightlink Travel & Tours', 'Travel · Pakistan', 'M10.5 21 13 14l7-2.5c1-.4 1-1.6 0-2L5 4c-1-.4-2 .6-1.6 1.6l5.5 15c.4 1 1.6 1 2 0Z')]
        _cards = ''.join('<a class="ven-card" href="%s"><span class="ven-ic"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="%s"/></svg></span><b>%s</b><small>%s</small><i aria-hidden="true">→</i></a>' % (h, ic, H.escape(t), H.escape(sub)) for h, t, sub, ic in _ven)
        html = re.sub(r'<div class="blc-wrap"><p><strong><a href="#br">Brightlink Premium Properties</a></strong>.*?</p></div>',
                      lambda m: '<div class="blc-wrap"><span class="blc-kicker">The Brightlink group</span><h2>Our Ventures</h2><div class="ven-grid">' + _cards + '</div></div>', html, count=2, flags=re.S)
    # Google reviews always sit at the end of the page, just before the closing call-to-action and the footer
    if 'dc-template' not in html:
        _ri = html.find('<section class="rv-sec rv-static"')
        _ci = html.rfind('<section class="blc-cta-s"')
        if _ri >= 0 and _ci > _ri:
            _d, _k = 0, _ri
            for _m in re.finditer(r'<(/?)section\b', html[_ri:]):
                _d += -1 if _m.group(1) else 1
                if _d == 0: _k = _ri + _m.end() + html[_ri + _m.end():].find('>') + 1; break
            _rv = html[_ri:_k]
            if html[_k:_ci].strip():
                html = html[:_ri] + html[_k:]
                _ci = html.rfind('<section class="blc-cta-s"')
                html = html[:_ci] + _rv + html[_ci:]
    # success stories: every Google review in a grid
    if path.strip('/') == 'success-stories' and 'ss-grid' not in html:
        _it, _rt, _ct, _url = _reviews_data()
        _e = lambda t: H.escape(t, quote=True)
        _ini = lambda n: (''.join(w[0] for w in re.sub(r'[^\w ]', '', n).split()[:2]) or '*').upper()
        _cat = lambda x: 'golden' if re.search(r'golden', x['s'] + x['t'], re.I) else 'family' if re.search(r'famil|wife|child|spouse|parent', x['s'] + x['t'], re.I) else 'business'
        _hues = ['#EB2433', '#141012', '#B30F1C', '#6B2A33', '#D9475A']
        _rsrc = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'blc', 'reviews.js'), encoding='utf-8').read()
        _rn = json.loads(re.search(r'rated: (\[.*?\]),', _rsrc).group(1)) if 'rated:' in _rsrc else []
        _rated = ('<div class="ss-rated"><b>Also rated us on Google without a written comment</b><div>%s</div></div>' % ''.join('<span><i>%s</i>%s</span>' % (_e(_ini(n)), _e(n)) for n in _rn)) if _rn else ''
        _cards = ''.join(('<article class="ss-card" data-c="%s"><header><span class="ss-av" style="--h:%s">%s</span><span class="ss-who"><b>%s</b><small>%s</small></span><span class="ss-g" aria-hidden="true">%s</span></header>'
                          '%s<p>%s</p><footer><span class="ss-tag">%s</span><span class="ss-ok">✓ Verified Google review</span></footer></article>') % (
            _cat(x), _hues[i % len(_hues)], _e(_ini(x['n'])), _e(x['n']), _e(x['w']), G_SVG, ('' if x.get('ns') else '<div class="ss-st" aria-label="5 out of 5 stars">%s</div>' % (STAR_SVG * 5)), _e(x['t']), _e(x['s'])) for i, x in enumerate(_it))
        _f = ''.join('<button type="button" class="ss-f%s" data-f="%s">%s</button>' % (' on' if k == 'all' else '', k, t) for k, t in [('all', 'All reviews'), ('golden', 'Golden Visa'), ('family', 'Family visas'), ('business', 'Business & PRO')])
        _sec = ('<section class="blc-sec ss-sec" id="ss-reviews" data-mounted="1" style="background:#FAF7F5"><div class="blc-wrap"><div class="ss-head"><div><span class="blc-kicker">Google reviews</span><h2>Every review, in our clients&#39; words</h2>'
                '<p>%s reviews on Google with an average of %s out of 5. Here are the ones our clients wrote in full.</p></div><a class="ss-all" href="%s" target="_blank" rel="noopener">%s Read them on Google</a></div>'
                '<div class="ss-fl" role="group" aria-label="Filter reviews">%s</div><div class="ss-grid">%s</div>%s</div></section>') % (_ct, _rt, _e(_url), G_SVG, _f, _cards, _rated)
        html = re.sub(r'(<section class="blc-sec" data-n="02")', lambda m: _sec + m.group(1), html, count=1)
        html = html.replace('</body>', '<script>document.addEventListener("click",function(e){var b=e.target.closest(".ss-f");if(!b)return;document.querySelectorAll(".ss-f").forEach(function(x){x.classList.toggle("on",x===b)});document.querySelectorAll(".ss-card").forEach(function(c){c.hidden=!(b.dataset.f==="all"||c.dataset.c===b.dataset.f)})});</script></body>', 1)
    # visa validity: the days-left checker, WhatsApp check, rules, portals, status words and FAQ
    if path.strip('/') == 'check-visa-validity' and 'vv-tool' not in html:
        import visa_tool
        html = html.replace('<section class="lg-main">', visa_tool.tool_html() + '<section class="lg-main">', 1)
        html = html.replace('</body>', visa_tool.SCRIPT + '</body>', 1)
    # referral programme: hero buttons point to the form and the dashboard; page script
    if path.strip('/') in ('referral', 'referral/dashboard') and ('rf-reg' in html or 'rd-sec' in html) and 'rf-script' not in html:
        _dash = path.strip('/') == 'referral/dashboard'
        html = re.sub(r'<a class="blc-btn" href="/portal/apply[^"]*">Apply online</a><a class="blc-btn blc-btn-2" href="https://wa\.me/971566556645" target="_blank" rel="noopener">WhatsApp an advisor</a>',
                      ('<a class="blc-btn" href="#dashboard">Open my dashboard ↓</a><a class="blc-btn blc-btn-2" href="/referral/">Referral programme</a>' if _dash else
                       '<a class="blc-btn" href="#register">Become a referral partner ↓</a><a class="blc-btn blc-btn-2 rf-dash-link" href="/referral/dashboard/">Partner login</a>'), html)
        html = html.replace('</body>', referral_page.SCRIPT.replace('<script>', '<script id="rf-script">', 1) + '</body>', 1)
    # content-page heroes: text on the left, the page's own 3D object on the right
    _bm = re.search(r'<body[^>]*class="([^"]*)"', html)
    if (_bm and not re.search(r'class="[^"]*(?<![\w-])blc-article(?=[\s"])', html) and path.strip('/') not in ('', 'about-us', 'contact-us', 'services', 'articles', 'golden-visa', 'services/visa-services')
            and 'class="hx blc-hero' in html and 'class="h3d' not in html):
        _obj = hero3d.hero3d(path)
        html, _n3 = re.subn(r'<section class="hx blc-hero([^"]*)"((?:(?!>).)*)>', lambda m: '<section class="hx blc-hero%s h3-on"%s>' % (m.group(1), m.group(2)) + _obj, html, count=2)
        if _n3:
            html = html.replace('</body>', '<script src="/blc/blc-hero3d.js?v=%s" defer></script></body>' % ASSETS_V, 1)
    # how to invest: journey cards instead of the plain list, investor FAQs instead of the copied mainland FAQ
    if path.strip('/') == 'how-to-invest-in-uae' and 'iv-grid' not in html:
        html = re.sub(r'<section class="blc-sec" data-n="01" id="blc-main"[^>]*><div class="blc-wrap"><div class="blc-cols blc-cols-2"><div class="blc-col"><h3 class="blc-subhead">How to Invest</h3>.*?</section>',
                      lambda m: invest_page.journey(), html, count=1, flags=re.S)
        html = re.sub(r'(<h2 id="frequently-asked-questions">Frequently Asked Questions</h2><div class="blc-accs">).*?(</div></div></section>)',
                      lambda m: m.group(1) + invest_page.faq_html() + m.group(2), html, count=2, flags=re.S)
        html = re.sub(r'<script type="application/ld\+json">\{"@context":"https://schema.org","@type":"FAQPage".*?</script>',
                      lambda m: '<script type="application/ld+json">' + invest_page.faq_ld() + '</script>', html, count=1, flags=re.S)
    # calculators: branded PDF estimate
    if 'gv-calc.js' in html and 'blc-receipt.js' not in html:
        html = html.replace('</body>', '<script src="/blc/blc-receipt.js?v=%s" defer></script></body>' % ASSETS_V, 1)
    # why dubai: the featured page (client brief) in the site theme; hero keeps the 3D object on the right
    if path.strip('/') == 'why-dubai' and 'wd-stats' not in html:
        html = re.sub(r'(<h1 class="blc-h1"[^>]*>)Why Dubai(</h1>)', r'\1Invest in Dubai. <em>Build your future.</em>\2', html, count=2)
        html = html.replace('<p>Dubai combines a central location, simple company setup and long-term residency options. Here is what draws founders, investors and families.</p>',
                            '<p>A global business destination, a connected investment market and a place to call home. Discover how Brightlink can help you turn your UAE ambitions into reality.</p>')
        html = re.sub(r'<a class="blc-btn" href="/portal/apply\?service=why-dubai">Apply online</a><a class="blc-btn blc-btn-2" href="https://wa\.me/971566556645" target="_blank" rel="noopener">WhatsApp an advisor</a>',
                      '<a class="blc-btn" href="#consult">Plan your investment →</a><a class="blc-btn blc-btn-2" href="#advantages">Discover Dubai</a>', html)
        _a = html.find('<section class="blc-sec" data-n="01"')
        _b = html.find('<section class="blc-dir blc-rel">')
        if _a > 0 and _b > _a:
            html = html[:_a] + why_dubai.body() + html[_b:]
            html = html.replace('</body>', why_dubai.SCRIPT + '</body>', 1)
    # investment options: the featured page (client brief) in the site theme
    if path.strip('/') == 'investment-options-uae' and 'io-stats' not in html:
        html = html.replace('<p>Your investment can also be your route to residence. Here are the main options and the visas linked to them.</p>',
                            '<p>Explore opportunities. Understand the requirements. Build your next chapter with a clear investment strategy.</p>')
        html = re.sub(r'<a class="blc-btn" href="/portal/apply\?service=investment-options-uae">Apply online</a><a class="blc-btn blc-btn-2" href="https://wa\.me/971566556645" target="_blank" rel="noopener">WhatsApp an advisor</a>',
                      '<a class="blc-btn" href="#bl-explore">Explore investment options ↓</a><a class="blc-btn blc-btn-2" href="#consult">Talk to an advisor</a>', html)
        _a = html.find('<section class="blc-sec" data-n="01"')
        _b = html.find('<section class="blc-dir blc-rel">')
        if _a > 0 and _b > _a:
            html = html[:_a] + invest_options.body() + html[_b:]
            html = html.replace('</body>', invest_options.SCRIPT + '</body>', 1)
    # founder photo is served from this site, not from another domain
    html = html.replace('https://propertyvisadubai.com/blc/img/ceo-bilal.webp', '/blc/img/ceo-bilal.webp')
    # dubai neighbourhoods: hero buttons and page script
    if path.strip('/') == 'dubai-neighbourhoods' and 'nb-cards' in html and 'nb-script' not in html:
        html = re.sub(r'<a class="blc-btn" href="/portal/apply[^"]*">Apply online</a><a class="blc-btn blc-btn-2" href="https://wa\.me/971566556645" target="_blank" rel="noopener">WhatsApp an advisor</a>',
                      '<a class="blc-btn" href="#nb-explore">Explore neighbourhoods ↓</a><a class="blc-btn blc-btn-2" href="#consult">Plan your relocation</a>', html)
        html = re.sub(r'(<h1 class="blc-h1"[^>]*>)[^<]*(</h1>)', r'\1Find your place in <em>Dubai.</em>\2', html, count=2)
        html = html.replace('</body>', neighbourhoods.SCRIPT.replace('<script>', '<script id="nb-script">', 1) + '</body>', 1)
    # invest in the UAE: clean sections with the page's own facts
    if path.strip('/') == 'invest-in-uae' and 'iu-stats' not in html:
        _a = html.find('<section class="blc-sec" data-n="01"')
        _b = html.find('<section class="blc-dir blc-rel">')
        if _a > 0 and _b > _a:
            html = html[:_a] + invest_uae.body() + html[_b:]
        html = re.sub(r'<script type="application/ld\+json">\{"@context":"https://schema.org","@type":"FAQPage".*?</script>',
                      lambda m: '<script type="application/ld+json">' + invest_page.faq_ld() + '</script>', html, count=1, flags=re.S)
    # service pages: highlighted key points (from the page's own answers) right after the hero
    if re.match(r'^services/[^/]+$', path.strip('/')) and 'id="key-points"' not in html:
        _a = html.find('<section class="blc-sec" data-n="01"')
        _kp = key_points.build(html) if _a > 0 else ''
        if _kp:
            html = html[:_a] + _kp + html[_a:]
    # live and work in Dubai: relocation guide
    if path.strip('/') == 'live-and-work-in-dubai' and 'lw-arts' not in html:
        _a = html.find('<section class="blc-sec" data-n="01"')
        _b = html.find('<section class="blc-dir blc-rel">')
        if _a > 0 and _b > _a:
            html = html[:_a] + live_work.body() + html[_b:]
    # living guides: public transport, useful apps, and the virtual work visa additions
    _lv = {'public-transport-dubai': (living_pages.transport, 'tr-cards', '#tr-modes', 'Explore transport options ↓', None),
           'useful-uae-apps': (living_pages.apps, 'ap-grid', '#ap-dir', 'Explore useful apps ↓', 'Your UAE life. <em>One tap away.</em>'),
           'practical-information-dubai': (living_pages.practical, 'pi-grid', '#pi-explore', 'Explore essentials ↓', 'Arrive prepared. <em>Live confidently.</em>'),
           'uae-visa-guide': (lambda: ('', visa_guide.SCRIPT), 'vg-c', '#vg-check', 'Find your visa pathway ↓', 'Your journey <em>starts here.</em>'),
           'uae-driving-licence': (lambda: ('', driving.SCRIPT), 'dl-go', '#eligibility', 'Check my pathway ↓', 'UAE Driving Licence: <em>roads &amp; driving</em>'),
           'live-and-work-in-dubai': (lambda: ('', live_work.SCRIPT), 'lw-arts', '#lw-topics', 'Explore life in Dubai ↓', 'Live. Work. <em>Belong.</em>'),
           'places-to-stay-dubai': (living_pages.stay, 'st-grid', '#st-explore', 'Explore accommodation ↓', 'Find your perfect <em>Dubai stay.</em>')}
    if path.strip('/') in _lv and 'lv-done' not in html:
        _fn, _id, _anc, _btn, _h1 = _lv[path.strip('/')]
        html = re.sub(r'<a class="blc-btn" href="/portal/apply[^"]*">Apply online</a><a class="blc-btn blc-btn-2" href="https://wa\.me/971566556645" target="_blank" rel="noopener">WhatsApp an advisor</a>',
                      '<a class="blc-btn" href="%s">%s</a><a class="blc-btn blc-btn-2" href="https://wa.me/971566556645" target="_blank" rel="noopener">Talk to an advisor</a>' % (_anc, _btn), html)
        if _h1:
            html = re.sub(r'(<h1 class="blc-h1"[^>]*>).*?(</h1>)', lambda m: m.group(1) + _h1 + m.group(2), html, count=2, flags=re.S)
        html = html.replace('</body>', _fn()[1].replace('<script>', '<script class="lv-done">', 1) + '</body>', 1)
    if path.strip('/') == 'services/virtual-work-visa-uae' and 'vw-stats' not in html and 'hpx-sec' not in html:
        _b = html.find('<section class="blc-dir blc-rel">')
        if _b > 0:
            _body, _js = living_pages.remote()
            html = html[:_b] + _body + html[_b:]
            html = html.replace('</body>', _js + '</body>', 1)
    # travel guide: notice before leaving for an official government portal
    if path.strip('/') == 'dubai-travel-guide' and 'blc-portal.js' not in html:
        html = html.replace('</body>', '<script src="/blc/blc-portal.js?v=%s" defer></script></body>' % ASSETS_V, 1)
    # previous / next page at the end of the company and policy pages
    _PG = [('about-us', 'About Us'), ('contact-us', 'Contact Us'), ('privacy-policy', 'Privacy Policy'), ('terms-and-conditions', 'Terms and Conditions'), ('refund-policy', 'Refund Policy'), ('disclaimer', 'Disclaimer'), ('accessibility', 'Accessibility')]
    _slug = path.strip('/')
    _ix = [k for k, _ in _PG].index(_slug) if _slug in [k for k, _ in _PG] else -1
    if _ix >= 0 and 'class="pgn-sec"' not in html:
        _pv, _nx = _PG[_ix - 1], _PG[(_ix + 1) % len(_PG)]
        _ar = lambda d: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="%s"/></svg>' % ('M15 6l-6 6 6 6' if d < 0 else 'M9 6l6 6-6 6')
        _nav = ('<section class="pgn-sec" id="pgn-%s" data-mounted="1" aria-label="More pages"><nav class="pgn">'
                '<a class="pgn-a pgn-prev" href="/%s/"><i>%s</i><span><small>Previous page</small><b>%s</b></span></a>'
                '<a class="pgn-a pgn-next" href="/%s/"><span><small>Next page</small><b>%s</b></span><i>%s</i></a></nav></section>') % (_slug, _pv[0], _ar(-1), _pv[1], _nx[0], _nx[1], _ar(1))
        html = re.sub(r'(<footer\b)', lambda m: _nav + m.group(1), html)
    if path.strip('/') == '':
        html, _nf = home_faq(html)
        if _nf != 2: print('WARN home faq blocks', _nf)
    # top bar phone: a call icon in front of the number
    html = html.replace('<a href="tel:+971566556645" class="bl-flink" style="font-weight: 800">+971 56 655 6645</a>', '<a href="tel:+971566556645" class="bl-flink tb-call" style="font-weight: 800"><span class="tb-call-ic"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/></svg></span>+971 56 655 6645</a>')
    # speed: the small mono font loads without holding back the first paint (text shows at once, then swaps)
    html = html.replace('<link href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&amp;display=swap" rel="stylesheet">', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&amp;display=swap" rel="stylesheet" media="print" onload="this.media=\'all\'"><noscript><link href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&amp;display=swap" rel="stylesheet"></noscript>', 1)
    # speed: page-type classes on <body> instead of body:has(...) rules, which re-check the whole page on every change
    _bx = [c for c, pat in (('b-art', r'class="[^"]*(?<![\w-])blc-article(?=[\s"])'), ('b-posts', r'class="[^"]*(?<![\w-])blc-post-s(?=[\s"])')) if re.search(pat, html)]
    if _bx: html = re.sub(r'<body class="', '<body class="' + ' '.join(_bx) + ' ', html, count=1)
    html = new_header(html)
    d = os.path.join(EN, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    html_port.V = ASSETS_V
    html = html_port.apply(path, html)
    html = link_chips(html)
    html = html.replace('</body>', '<script src="/blc/blc-forms.js?v=%s" defer></script></body>' % ASSETS_V, 1)
    if path.strip('/') == 'referral/dashboard':
        html = referral_page.standalone(html, ASSETS_V)
    html = full_sentence(html)
    html = moved_links(html)
    if path in MOVED:
        import shutil
        shutil.rmtree(d, ignore_errors=True)   # the old address is served by the redirect, not by an old copy of the page
        d = os.path.join(EN, MOVED[path].strip('/')); os.makedirs(d, exist_ok=True)
    if 'wa-msg.js' not in html:
        html = html.replace('</body>', '<script src="/blc/wa-msg.js?v=1" defer></script></body>', 1)  # WhatsApp buttons get a ready message
    open(os.path.join(d, 'index.html'), 'w').write(ldfix.fix(metadesc.add(html, path)))
    if path.strip('/') in BLOG_AS_SERVICE:
        service_copy(path, html)


# blog posts the menu sends people to: the post stays in the blog as it is, and a service page with the same content is
# made at its own address (service hero with the cost calculator, "How to apply online" and the client dashboard).
# blog path -> (service path, breadcrumb parent, parent link, short name)
BLOG_AS_SERVICE = {
    'dubai-mainland-vs-free-zone-company-setup-in-2025': ('/business-setup/mainland-vs-free-zone/', 'Business Setup', '/business-setup/', 'Mainland vs Free Zone'),
    'how-to-qualify-for-a-uae-golden-visa-through-salary-in-2026': ('/golden-visa/managers-and-executives/', 'Golden Visa', '/golden-visa/', 'Managers & Executives'),
    'newborn-baby-visa-in-the-uae-complete-guide-for-2025': ('/services/newborn-baby-visa-uae/', 'Visas & Immigration', '/services/visa-services/', 'Newborn Visa'),
    'property-valuation-golden-visa-uae': ('/golden-visa/property-valuation/', 'Golden Visa', '/golden-visa/', 'Property Valuation'),
    'the-top-business-sectors-thriving-in-the-uae-opportunities-for-entrepreneurs': ('/services/top-business-sectors-uae/', 'Business Setup', '/business-setup/', 'Top Business Sectors'),
}


# a service copy whose blog headline does not read as a service: its own heading and page title
SERVICE_H1 = {'/services/newborn-baby-visa-uae/': ('Newborn Baby Visa <em>in the UAE</em>', 'Newborn Baby Visa in the UAE | Brightlink')}


def service_copy(path, html):
    old = '/' + path.strip('/') + '/'
    new, parent, href, name = BLOG_AS_SERVICE[path.strip('/')]
    hs = html.find('<section class="hx blc-hero')
    he = hs + len(html_port._element(html, hs))
    hero = html[hs:he]
    for cls in ('blc-post-meta', 'hx-img'):
        i = hero.find('<div class="%s' % cls)
        if i > 0:
            hero = hero[:i] + hero[i + len(html_port._element(hero, i)):]
    i = hero.find('<div class="blc-crumbs"')
    if i > 0:
        el = html_port._element(hero, i)
        hero = hero[:i] + re.sub(r'(<div class="blc-crumbs"[^>]*>).*(</div>)$', lambda m: m.group(1) + '<a href="/" class="bl-flink">Home</a><span>/</span><a href="%s" class="bl-flink">%s</a><span>/</span><span style="color: #ff6b76">%s</span>' % (href, parent, html_port.H.escape(name)) + m.group(2), el, flags=re.S) + hero[i + len(el):]
    if new in SERVICE_H1:
        hero = re.sub(r'(<h1 class="blc-h1"[^>]*>).*?(</h1>)', lambda m: m.group(1) + SERVICE_H1[new][0] + m.group(2), hero, count=1, flags=re.S)
    out = html[:hs] + hero + html[he:]
    if new in SERVICE_H1:
        out = re.sub(r'<title>.*?</title>', '<title>%s</title>' % SERVICE_H1[new][1], out, count=1, flags=re.S)
    # no previous / next blog links on a service page
    i = out.find('<section class="blc-sec blc-pn"')
    if i > 0:
        out = out[:i] + out[i + len(html_port._element(out, i)):]
    if 'class="hp-root' in out:
        out = re.sub(r'(<div id="[^"]*" class="hp-root[^"]*")', r'\1 data-keep="jr dash"', out, count=1)
    else:
        # mark where the guide ends: "How to apply online" and the dashboard go there
        mark = '<section class="hpx-sec hpx-mark" aria-hidden="true"><div class="hpx" data-keep="jr dash"></div></section>'
        j = min([k for k in (out.find('<section class="blc-sec"', he), out.find('<section class="rv-sec', he), out.find('<section class="blc-cta-s"', he)) if k > 0])
        out = out[:j] + mark + out[j:]
    out = re.sub(r'(<body[^>]*class="[^"]*)\bb-posts\b', r'\1b-svc', out, count=1)
    out = out.replace('"@type":"BlogPosting"', '"@type":"Service"').replace("'@type': 'BlogPosting'", "'@type': 'Service'")
    # its own address in the head (canonical, social and language links)
    k = out.find('</head>')
    out = out[:k].replace(old, new) + out[k:]
    if new.strip('/') in html_port.SVC:
        out = html_port.apply(new, out)
    d = os.path.join(EN, new.strip('/'))
    os.makedirs(d, exist_ok=True)
    if 'wa-msg.js' not in out:
        out = out.replace('</body>', '<script src="/blc/wa-msg.js?v=1" defer></script></body>', 1)
    open(os.path.join(d, 'index.html'), 'w').write(ldfix.fix(metadesc.add(out, new)))



DEAD_TO = [
    (r'info@brightlinkconsulting\.ae', 'mailto:info@brightlinkconsulting.ae', False),
    (r'Brightlink Management Consultancy', '/about-us/', False),
    (r'Brightlink Education &amp; Immigration', 'https://brightlinkeducation.com/', True),
    (r'Brightlink Travel &amp; Tours', 'https://brightlinktours.com/', True),
    (r'Brightlink Premium Properties', 'https://brightlinkproperties.ae/', True),
    (r'professional business setup consultant', '/business-setup/', False),
    (r'PRO team', '/services/pro-services-in-dubai/', False),
    (r'call now|\+971 ?566 ?556 ?645', 'tel:+971566556645', False),
    (r'^contact$', '/contact-us/', False),
    (r'^https?://\S+$', None, True),
    (r'Brightlink', '/about-us/', False),
]


def fix_dead_links(html):
    """every link goes somewhere: empty or missing addresses get the address their text names"""
    def rep(m):
        attrs, inner = m.group(1), m.group(2)
        hv = re.search(r'\bhref="([^"]*)"', attrs)
        if hv and hv.group(1) not in ('', '#'):
            return m.group(0)
        if 'onClick' in attrs or 'onclick' in attrs:
            return m.group(0)
        txt = re.sub(r'<[^>]+>', '', inner).strip()
        for pat, to, ext in DEAD_TO:
            if re.search(pat, txt, re.I):
                url = to or txt
                a = re.sub(r'\s*\bhref="[^"]*"', '', attrs)
                extra = ' target="_blank" rel="noopener"' if ext and 'target=' not in a else ''
                return '<a href="%s"%s%s>%s</a>' % (url, a, extra, inner)
        return m.group(0)
    return re.sub(r'<a\b((?:(?!>)[^<])*)>((?:(?!</a>).){0,400}?)</a>', rep, html, flags=re.S)

def referral_links():
    """the referral programme has its own page: footer links, the About button and the side gift point there"""
    import glob
    for f in glob.glob(os.path.join(EN, '**', 'index.html'), recursive=True):
        orig = open(f).read()
        html = fix_dead_links(orig)
        new = re.sub(r'href="/contact-us/"((?:(?!>).)*>)(\s*Referral programme)', r'href="/referral/"\1\2', html)
        new = re.sub(r'href="https://wa\.me/971566556645"((?:(?!>).)*>)(\s*Become a referral partner)', r'href="/referral/"\1\2', new)
        new = new.replace('href="/referral/" target="_blank" rel="noopener"', 'href="/referral/"')
        # enquiry links become Apply now (into the application); the new advisor photo gets a fresh cache key
        new = re.sub(r'href="/contact-us/"((?:(?!>).)*>)\s*(?:Enquire now|Send an enquiry|Send Enquiry|Make an enquiry)\s*(→?)\s*</a>', lambda m: 'href="/portal/apply"' + m.group(1) + 'Apply now ' + (m.group(2) or '') + '</a>', new)
        new = new.replace('/blc/img/f3ca67e06882.jpg"', '/blc/img/f3ca67e06882.jpg?v=red"').replace("/blc/img/f3ca67e06882.jpg'", "/blc/img/f3ca67e06882.jpg?v=red'").replace('/blc/img/f3ca67e06882.jpg)', '/blc/img/f3ca67e06882.jpg?v=red)')
        if f.replace(os.sep, '/').endswith('/referral-program/index.html'):
            new = re.sub(r'<a ([^>]*)href="/portal/apply[^"]*"([^>]*)>Apply online</a>', lambda m: '<a %shref="https://wa.me/971566556645?text=%s" target="_blank" rel="noopener"%s>Become a referral partner</a>' % (m.group(1), 'Hi%20Brightlink%2C%20I%20would%20like%20to%20join%20the%20referral%20programme.', m.group(2)), new)
        if new != orig:
            open(f, 'w').write(new)


def unique_titles():
    """pages that share a title get their own, from their main heading (better for Google)"""
    import glob
    files = sorted(glob.glob(os.path.join(EN, '**', 'index.html'), recursive=True))
    by = {}
    for f in files:
        t = re.search(r'<title>([^<]*)</title>', open(f).read())
        if t:
            by.setdefault(t.group(1), []).append(f)
    for title, fs in by.items():
        if len(fs) < 2:
            continue
        fs.sort(key=lambda f: (f.count(os.sep), len(f)))
        for f in fs[1:]:
            html = open(f).read()
            i = html.find('<template id="dc-template">')
            h = re.search(r'<h1[^>]*>(.*?)</h1>', html if i < 0 else html[:i], flags=re.S)
            if not h:
                continue
            new = re.sub(r'\s+', ' ', plain(h.group(1))).strip()
            if not new:
                continue
            new = H.escape((new if len(new) <= 60 else new[:57].rsplit(' ', 1)[0]) + ' | Brightlink', quote=False)
            html = html.replace('<title>%s</title>' % title, '<title>%s</title>' % new)
            html = re.sub(r'(<meta property="og:title" content=")%s(")' % re.escape(title), lambda m: m.group(1) + new + m.group(2), html)
            open(f, 'w').write(html)


def page_meta(path, fallback_title, fallback_desc=''):
    m = dict(seo.get(path) or {})
    if path == '/articles/':
        m = {'title': 'UAE Visa & Business Setup Guides | Brightlink Insights', 'description': 'Practical UAE guides on Golden Visas, business setup, company costs, tax, attestation and residency — written by the Brightlink team in Dubai.'}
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


RATIO = {}


def img_ratio_style(src):
    """the picture's own shape, so the hero frame never cuts it"""
    if src not in RATIO:
        RATIO[src] = None
        try:
            from PIL import Image
            fp = os.path.join(ROOT, 'public') + src.split('?')[0]
            if os.path.exists(fp):
                w, h = Image.open(fp).size
                if w and h:
                    RATIO[src] = w / h
        except Exception:
            pass
    r = RATIO[src]
    return (' style="aspect-ratio:%.4f;width:min(%dvw,%dpx)"' % (r, 40 if r > 1.3 else 32, 560 if r > 1.3 else 440)) if r else ''


GROUP_IMG = {'golden': '/blc/img/cover-golden-c6f7e524.webp', 'setup': '/blc/img/cover-setup-c84f6862.webp', 'visa': '/blc/img/0e5fad054ac6.webp',
             'tax': '/blc/img/cover-tax-938bdd29.webp', 'legal': '/blc/img/cover-legal-bd0e20aa.webp', 'pro': '/blc/img/cover-pro-89342fa3.webp'}


def default_img(path, title=''):
    t = (path + ' ' + title).lower()
    if re.search(r'bank', t):
        return '/blc/img/cover-bank-4028cf49.webp'
    if re.search(r'podcast|uncategor|articles|sitemap', t):
        return '/blc/img/c010a5cf238c.webp'
    return GROUP_IMG.get(group_of(path), '/blc/img/c010a5cf238c.webp')


def hero(title_html, lead_html, crumb_items, image=None, extra=''):
    img = ''
    if not image and crumb_items:
        # no picture of its own: a light drawing that fits the topic (not a dark stock poster)
        from illus import KINDS, kind_for
        img = '<div class="hx-img hx-photo hx-draw blc-ill" aria-hidden="true">%s</div>' % KINDS[kind_for(crumb_items[-1][1] + ' ' + plain(title_html))[0]]()
    elif image:
        img = '<div class="hx-img hx-photo" aria-hidden="true"%s><img src="%s" alt=""><span class="hx-tag">Brightlink · Business Bay, Dubai</span></div>' % (img_ratio_style(image), attr(image))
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


CUSTOM_IMG = {'dubai-company-first-year-costs': '/blc/img/tiles/office.webp', 'company-formation-mistakes-dubai': '/blc/img/tiles/licence.webp',
              'uae-corporate-tax-decisions-at-setup': '/wp-content/uploads/2026/08/corporate-tax-registration-in-the-uae-1.webp',
              'dubai-employment-visa-cost-for-employers': '/blc/img/tiles/worldwide.webp', 'emirates-id-renewal-guide': '/blc/img/tiles/family.webp',
              'uae-vat-changes-2026-small-business': '/blc/img/tiles/bank.webp'}


def featured(x):
    if x.get('custom') and x.get('slug') in CUSTOM_IMG:
        return CUSTOM_IMG[x['slug']]
    m = media.get(str(x.get('featured_media'))) if x.get('featured_media') else None
    return local_url(m['url']) if m else ''


def featured_ratio(x):
    m = media.get(str(x.get('featured_media'))) if x.get('featured_media') else None
    return '%d / %d' % (m['w'], m['h']) if m and m.get('w') and m.get('h') else '3 / 2'


def reading_time(html):
    words = len(plain(html).split())
    return max(1, int(math.ceil(words / 220)))


def date_str(s):
    try:
        return datetime.fromisoformat(s.replace('Z', '')).strftime('%B %-d, %Y')
    except Exception:
        return ''


GRADS = ['linear-gradient(145deg, #ff5c68, #C4121F)', 'linear-gradient(145deg, #4a3f43, #141012)', 'linear-gradient(145deg, #ff8a93, #d0263a)']


def in_blog(p):
    """the blog lists only blog posts: guides that became service pages (moved under /services/, or rebuilt as a page) are pages"""
    path = p.get('path') or ''
    return path not in MOVED and path.strip('/') not in html_port.SVC_FROM_BLOG


def post_card(p, i=0):
    """blog card: the whole picture on top (never cut), then category, title, summary, date, author and reading time"""
    from icons import svg as ic
    img = featured(p) or '/blc/img/c010a5cf238c.webp'
    cat = cat_by_id.get((p.get('categories') or [0])[0], {}).get('name', 'Insights')
    full = plain(p.get('excerpt'))
    ex = full[:150]
    slugs = ' '.join(cat_by_id[c]['slug'] for c in p.get('categories') or [] if c in cat_by_id)
    mins = reading_time(p.get('content') or p.get('excerpt') or '')
    return ('<article class="bl-rv blc-post-card blc-post-tile" data-cats="%s">'
            '<a href="%s" class="pt-img" tabindex="-1" aria-hidden="true">'
            '<img src="%s" alt="" loading="lazy" class="pt-main" style="display:block!important;width:100%%!important;height:100%%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;object-position:center top!important;transform:none!important;padding:0!important;margin:0!important;border-radius:0!important;aspect-ratio:auto!important">'
            '</a>'
            '<div class="pt-txt"><div class="pt-meta"><span class="pt-cat">%s</span><span>%s%s</span><span>%s%d min read</span></div>'
            '<h3 class="pt-t"><a href="%s">%s</a></h3>'
            '<p class="pt-ex">%s</p>'
            '<div class="pt-foot"><span><img class="bl-av" src="/wp-content/uploads/2026/09/cropped-brightlink-consulting-web-icon-192x192.png" alt="" width="18" height="18" loading="lazy" style="width:18px!important;height:18px!important;max-width:18px!important;border-radius:5px;flex:none">Brightlink team</span><a class="pt-go" href="%s">Read article <i>%s</i></a></div></div></article>') % (
        attr(slugs), attr(p['path']), attr(img), esc(u(cat)),
        ic('calendar', 15), esc(date_str(p.get('date', ''))), ic('clock', 15), mins,
        attr(p['path']), esc(plain(p['title'])), esc(ex + ('…' if len(full) > 150 else '')),
        attr(p['path']), ic('arrow', 15))


def cards_grid(items, extra_cls=''):
    return '<section class="blc-cards-s" style="padding: 90px 4vw 110px; background: #FAF7F5"><div class="blc-post-grid blc-post-tiles %s" style="max-width: 1240px; margin: 0 auto">%s</div></section>' % (extra_cls, ''.join(post_card(p, i) for i, p in enumerate(items)))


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
        out.append('<section class="blc-sec"%s style="background:%s"><div class="blc-wrap">%s</div></section>' % (' id="blc-main"' if i == 0 else '', bg, s))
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
    ps = re.findall(r'<p(?: class="[^"]*")?>.*?</p>', rest, re.S)[:2]
    lead = ''.join(ps)
    bl = re.findall(r'<div class="blc-btns">.*?</div>', rest, re.S)[:1]
    btns = ''.join(bl)
    # whatever else the first row held (benefit lists, cards, more text) stays on the page under the hero
    left = s[:m.start()] + s[m.end():]
    for part in ps + bl:
        left = left.replace(part, '', 1)
    left = re.sub(r'<img [^>]*>', '', left, count=1) if img else left
    # a run of short title-only items (key highlights) reads as one tick list, not separate headings
    def _run(mm):
        items = re.findall(r'<h3 class="blc-subhead">(.*?)</h3>', mm.group(0), re.S)
        return '<ul class="blc-list blc-hl">' + ''.join('<li>%s</li>' % x for x in items) + '</ul>'
    left = re.sub(r'(?:<h3 class="blc-subhead">(?:(?!</h3>).)*</h3>\s*){2,}', _run, left, flags=re.S)
    CARD = r'<div class="blc-card"><div class="blc-card-ic">(?:(?!</div>).)*</div><h3>((?:(?!</h3>).)*)</h3></div>(?:<!--/card-->)?'
    left = re.sub(r'(?:%s\s*){2,}' % CARD, lambda mm: '<ul class="blc-list blc-hl">' + ''.join('<li>%s</li>' % x for x in re.findall(CARD, mm.group(0), re.S)) + '</ul>', left, flags=re.S)
    left = re.sub(r'<h5>\s*•?\s*<strong>(.*?)</strong>\s*</h5>', r'<h3>\1</h3>', left, flags=re.S)
    keep = [left] if len(plain(left).strip()) > 20 else []
    return {'h1': h1, 'lead': lead + btns, 'img': img.group(1) if img else None}, keep + sections[1:]


def faq_schema(faq):
    if not faq:
        return None
    return {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': clean_text(a).strip()[:1500]}} for q, a in faq[:30]]}


def related(p):
    if p['path'] in SKIP_DIR:
        return ''
    g = group_of(p['path'])
    its = [q for gg, q in dir_items([g]) if q['id'] != p['id'] and q['path'] != '/referral/'][:6]
    if not its:
        return ''
    name = next(n for k, n, *_ in GROUPS if k == g)
    return '<section class="blc-dir blc-rel"><div class="blc-wrap"><div class="blc-dir-head"><div><span class="blc-kicker">Related</span><h2>More %s</h2></div><a class="blc-btn blc-btn-2" href="/services/#all-services">All services</a></div><div class="rc-grid">%s</div></div></section>' % (esc(name), ''.join(rel_card(q) for q in its))


def rel_card(q):
    """related service: details link and an Apply now button that opens the application for this service"""
    t = plain(q['title'])
    slug = q['path'].strip('/').split('/')[-1]
    return ('<div class="rc-card bl-rv"><a class="rc-main" href="%s"><span class="rc-ic">%s</span><span class="rc-b"><b>%s</b><small>%s</small></span></a>'
            '<div class="rc-act"><a class="rc-apply" href="/portal/apply?service=%s">Apply now <span aria-hidden="true">→</span></a><a class="rc-more" href="%s">Details</a></div></div>') % (
        attr(q['path']), svg(pick(t + ' ' + q['path'].replace('-', ' '))), esc(t), esc(short_desc(q)), quote(slug), attr(q['path']))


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
        body += '<section class="blc-sec" style="background:#FAF7F5"><div class="blc-wrap"><h2>More in %s</h2><div class="blc-cards">%s</div></div></section>' % (esc(title), ''.join('<div class="blc-card"><div class="blc-card-ic">%s</div><h3>%s</h3><a class="blc-more" href="%s">Learn more →</a></div>' % (svg(pick(t)), esc(t), attr(h)) for t, h in kids))
    meta = page_meta(path, title, plain(p.get('excerpt'))[:160])
    meta['extraSchema'] = faq_schema(ctx.faq) if not any('FAQPage' in s for s in meta.get('schema') or []) else None
    write(path, page_html(path, meta, top + body + related(p) + CTA))


def build_post(p):
    path = p['path']
    sections, ctx = convert(p['content'])
    title = plain(p['title'])
    c0 = cat_by_id.get((p.get('categories') or [0])[0])
    crumb = [('Home', '/'), ('Insights', '/articles/')] + ([(u(c0['name']), c0['path'])] if c0 else []) + [(title, path)]
    img = featured(p)
    from icons import svg as _ic
    meta_line = '<div class="blc-post-meta pm-icons"><span>%s%s</span><span>%s%d min read</span><span>%s%s</span></div>' % (_ic('calendar', 15), esc(date_str(p.get('date', ''))), _ic('clock', 15), reading_time(p['content']), '<img class="bl-av" src="/wp-content/uploads/2026/09/cropped-brightlink-consulting-web-icon-192x192.png" alt="" width="18" height="18" loading="lazy" style="width:18px!important;height:18px!important;max-width:18px!important;border-radius:5px;flex:none">', esc(authors.get(p.get('author'), 'Brightlink team')))
    top = hero(esc(title), meta_line, crumb, img)
    toc = ''
    if len(ctx.headings) >= 3:
        toc = '<nav class="blc-toc" aria-label="On this page"><b>On this page</b><ol>%s</ol></nav>' % ''.join('<li><a href="#%s">%s</a></li>' % (i, esc(t)) for i, t in ctx.headings[:14])
    article = '<article class="blc-article">%s</article>' % ''.join(sections)
    same = [q for q in posts if in_blog(q) and q['id'] != p['id'] and set(q.get('categories') or []) & set(p.get('categories') or [])][:3]
    rel = ('<section class="blc-sec" style="background:#FAF7F5"><div class="blc-wrap"><h2>Related guides</h2><div class="blc-post-tiles">%s</div></div></section>' % ''.join(post_card(q, i) for i, q in enumerate(same))) if same else ''
    body = '<section class="blc-sec blc-post-s" id="blc-main"><div class="blc-wrap blc-with-side">%s%s</div></section>' % (article, SIDE % toc)
    # previous and next guide, by date
    order = sorted(posts, key=lambda q: q.get('date', ''), reverse=True)
    k = next((i for i, q in enumerate(order) if q['id'] == p['id']), None)
    if k is not None:
        newer = order[k - 1] if k > 0 else None
        older = order[k + 1] if k + 1 < len(order) else None
        def pn(q, cls, lab):
            if not q:
                return '<span class="pn-empty"></span>'
            im = featured(q) or '/blc/img/c010a5cf238c.webp'
            return '<a class="pn-card %s" href="%s"><span class="pn-img"><img src="%s" alt="" loading="lazy"></span><span class="pn-t"><small>%s</small><b>%s</b></span></a>' % (cls, q['path'], im, lab, esc(plain(q['title'])))
        body += '<section class="blc-sec blc-pn"><div class="blc-wrap"><nav class="pn-nav" aria-label="More guides">%s%s</nav></div></section>' % (pn(older, 'pn-prev', '← Previous guide'), pn(newer, 'pn-next', 'Next guide →'))
    meta = page_meta(path, title, plain(p.get('excerpt'))[:160])
    meta['ogType'] = meta.get('ogType') or 'article'
    if not meta.get('schema'):
        meta['extraSchema'] = {'@context': 'https://schema.org', '@type': 'BlogPosting', 'headline': title, 'datePublished': p.get('date'), 'dateModified': p.get('modified'), 'image': (SITE_URL + img) if img else None, 'author': {'@type': 'Organization', 'name': 'Brightlink Consulting'}, 'mainEntityOfPage': SITE_URL + path}
    write(path, page_html(path, meta, top + body + rel + CTA))


# ---------------- the directory of every service (real pages of brightlinkconsulting.ae) ----------------
GROUPS = [
    ('golden', 'Golden Visa', 'crown', r'golden|retire|property-(golden|visa|investor)|outstanding-student|dependents|skilled-professionals|frontline|humanitarian|scientists|innovators|creative|athletes|artists|influencers|entrepreneurs|investor-in|tax-investors|fixed-term|graduates'),
    ('setup', 'Business Setup', 'building', r'business-setup|company-formation|mainland|free-?zone|liquidation|trade-license|office|ejari|legal-structures|unified-licen|start-a-business|invest-in-uae|how-to-invest'),
    ('visa', 'Visa Services', 'passport', r'visa|emirates-id|labor-and-immigration|employment|medical-fitness'),
    ('tax', 'Tax, Banking & Compliance', 'receipt', r'tax|vat|trc|ubo|regulations|bank-account'),
    ('legal', 'Attestation & Legal', 'stamp', r'attestation|notary|poa|trademark|legalization|moa|translat'),
    ('pro', 'PRO & Government Services', 'shield', r'pro-|document-clearance|dubai-economy|iloe|sponsor|nominee'),
]
SKIP_DIR = {'/glossary/', '/', '/sitemap/', '/privacy-policy/', '/contact-us/', '/about-us/', '/articles/', '/our-team/', '/our-ventures/', '/cost-calculator2/'}


def group_of(path):
    for key, _, _, rx in GROUPS:
        if re.search(rx, path):
            return key
    return 'pro'


def short_desc(p):
    d = (seo.get(p['path']) or {}).get('description') or plain(p.get('excerpt'))
    d = re.sub(r'\s+', ' ', d or '').strip()
    return (d[:118].rsplit(' ', 1)[0] + '…') if len(d) > 120 else d


def dir_items(keys=None):
    out = []
    for q in pages:
        if q['path'] in SKIP_DIR or q['path'] in set(VIEW_PATH.values()) or 'calculator' in q['path'] and keys and 'tools' not in keys:
            continue
        g = group_of(q['path'])
        if keys and g not in keys:
            continue
        out.append((g, q))
    return sorted(out, key=lambda x: ([k for k, *_ in GROUPS].index(x[0]), plain(x[1]['title'])))


def dir_card(g, q):
    t = plain(q['title'])
    return ('<a class="blc-dcard bl-rv" href="%s" data-g="%s" data-q="%s"><span class="blc-dcard-ic">%s</span>'
            '<span class="blc-dcard-b"><b>%s</b><small>%s</small></span><span class="blc-dcard-go" aria-hidden="true">%s</span></a>') % (
        attr(q['path']), g, attr((t + ' ' + short_desc(q)).lower()), svg(pick(t + ' ' + q['path'].replace('-', ' '))), esc(t), esc(short_desc(q)), svg('arrow', 18))


def directory(title_html, sub, keys=None):
    items = dir_items(keys)
    groups = [g for g in GROUPS if any(x[0] == g[0] for x in items)]
    tabs = ''
    if len(groups) > 1:
        tabs = '<div class="blc-dtabs" role="tablist"><button class="on" data-g="">All <i>%d</i></button>%s</div>' % (len(items), ''.join('<button data-g="%s">%s <i>%d</i></button>' % (k, esc(n), sum(1 for x in items if x[0] == k)) for k, n, _, _ in groups))
    return ('<section class="blc-dir" id="all-services"><div class="blc-wrap"><div class="blc-dir-head"><div><span class="blc-kicker">%s</span><h2>%s</h2></div>'
            '<label class="blc-dsearch">%s<input type="search" placeholder="Search services…" aria-label="Search services"></label></div>%s'
            '<div class="blc-dgrid">%s</div><p class="blc-dnone" hidden>No service matches your search — <a href="/contact-us/">ask an advisor</a>.</p></div></section>') % (
        esc(sub), title_html, svg('search', 20), tabs, ''.join(dir_card(g, q) for g, q in items))


def hub():
    """home: one tile per service family, with its count and top pages"""
    items = dir_items()
    tiles = []
    land = {'golden': '/golden-visa/', 'setup': '/business-setup/', 'visa': '/services/visa-services/', 'tax': '/services/tax-and-vat-consultancy/', 'legal': '/services/legalization-and-attestation-services/', 'pro': '/services/pro-services-in-dubai/'}
    for k, n, ic, _ in GROUPS:
        its = [q for g, q in items if g == k]
        if not its:
            continue
        links = ''.join('<li><a href="%s">%s</a></li>' % (attr(q['path']), esc(plain(q['title']))) for q in its[:5])
        pic = {'golden': 'golden-passport', 'setup': 'company', 'visa': 'family', 'pro': 'id-card', 'tax': 'tax-bank', 'legal': 'attest-legal'}.get(k)
        tiles.append(('<img class="blc-hub-3d" src="/blc/img/%s.webp" alt="" width="120" height="120" loading="lazy">' % pic if pic else '') + '')
        tiles[-1] = tiles[-1].replace('<img', '<img', 1)
        pre = tiles.pop()
        tiles.append(('<div class="blc-hub-t bl-rv%s">' % (' has-3d' if pic else '')) + pre + '<span class="blc-hub-ic">%s</span><h3><a href="%s">%s</a></h3><span class="blc-hub-n">%d services</span><ul>%s</ul><a class="blc-more" href="%s">View all %s →</a></div>' % (
            svg(ic, 28), attr(land[k]), esc(n), len(its), links, attr(land[k] if k in ('golden', 'setup', 'visa') else '/services/#all-services'), esc(n)))
    return ('<section class="blc-dir blc-hub-s"><div class="blc-wrap"><div class="blc-dir-head"><div><span class="blc-kicker">Everything we do</span><h2>%d services, one trusted team</h2></div>'
            '<a class="blc-btn" href="/services/#all-services">Browse all services</a></div><div class="blc-hub">%s</div></div></section>') % (len(items), ''.join(tiles))


DIR_FOR = {
    'services': lambda: directory('All our <em>services</em>', 'Full directory', None),
    'setup': lambda: directory('Business setup <em>services</em>', 'Mainland · free zone · offshore', ['setup', 'tax', 'pro']),
    'golden': lambda: directory('Every <em>Golden Visa</em> route', '10-year residency', ['golden']),
    'visas': lambda: directory('All UAE <em>visa</em> services', 'Residence · work · family', ['visa']),
    'home': hub,
}


def after_first_section(body, extra):
    i = body.find('</section>')
    if i < 0:
        return body + extra
    i += len('</section>')
    return body[:i] + extra + body[i:]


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
        allposts = sorted([q for q in posts if in_blog(q)], key=lambda x: x.get('date', ''), reverse=True)
        grid = cards_grid(allposts, 'blc-filter')
        search = ('<div class="bs-bar"><label class="bs-box"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'
                  '<input type="search" class="bs-in" placeholder="Search %d guides…" aria-label="Search the guides"><button type="button" class="bs-x" aria-label="Clear search" hidden>\u00d7</button></label>'
                  '<p class="bs-count" aria-live="polite"><b>%d</b> guides</p></div><p class="bs-none" hidden>No guide matches that yet. <a href="https://wa.me/971566556645" target="_blank" rel="noopener">Ask an advisor on WhatsApp</a></p>') % (len(allposts), len(allposts))
        grid = grid.replace('<div class="blc-post-grid', '<div class="blc-wrap" style="padding:0 0 26px">%s%s</div><div class="blc-post-grid' % (search, chips), 1)
        body = body[:i] + grid + body[j:]
        VIEW_EXTRA.setdefault(v, {})['replace'] = ('<section style="padding: 90px 4vw 110px; background: #FAF7F5">', grid)
    if v in DIR_FOR:
        d = DIR_FOR[v]()
        body = after_first_section(body, d)
        VIEW_EXTRA.setdefault(v, {})['extra'] = d
    write(path, page_html(path, meta, body, v))


def build_category(c):
    path = c['path']
    items = sorted([p for p in posts if in_blog(p) and c['id'] in (p.get('categories') or [])], key=lambda x: x.get('date', ''), reverse=True)
    top = hero(esc(u(c['name'])), '<p>%s</p>' % esc(plain(c.get('description')) or ('Guides and news on %s from Brightlink Consulting.' % u(c['name']))), [('Home', '/'), ('Insights', '/articles/'), (u(c['name']), path)])
    meta = page_meta(path, u(c['name']), plain(c.get('description')))
    write(path, page_html(path, meta, top + cards_grid(items) + CTA))


PH = '/blc/placeholder.svg'


def custom_block(b, i):
    kind = b[0]
    bg = '#fff' if i % 2 == 0 else '#FAF7F5'
    if kind == 'split':
        _, h, paras, items = b
        txt = ''.join('<p>%s</p>' % esc(x) for x in paras) + ('<ul>%s</ul>' % ''.join('<li>%s</li>' % esc(x) for x in items) if items else '')
        img = '<div class="blc-col"><figure class="blc-fig"><img class="blc-img" src="%s" alt="%s" width="1200" height="800" loading="lazy"></figure></div>' % (PH, attr(h))
        cols = ('<div class="blc-col"><h2>%s</h2>%s</div>' % (esc(h), txt)) + img
        return '<section class="blc-sec" style="background:%s"><div class="blc-wrap"><div class="blc-cols blc-cols-2">%s</div></div></section>' % (bg, cols)
    if kind == 'cards':
        _, h, cards = b
        inner = ''.join('<div class="blc-card"><div class="blc-card-ic">%s</div><h3>%s</h3><p>%s</p></div>' % (svg(ic), esc(t), esc(d)) for ic, t, d in cards)
        return '<section class="blc-sec" style="background:%s"><div class="blc-wrap"><h2>%s</h2><div class="blc-cards">%s</div></div></section>' % (bg, esc(h), inner)
    if kind == 'steps':
        _, h, steps = b
        inner = ''.join('<div class="blc-card blc-step"><div class="blc-card-n">%d</div><h3>%s</h3><p>%s</p></div>' % (k + 1, esc(t), esc(d)) for k, (t, d) in enumerate(steps))
        return '<section class="blc-sec" style="background:%s"><div class="blc-wrap"><h2>%s</h2><div class="blc-steps-grid">%s</div></div></section>' % (bg, esc(h), inner)
    if kind == 'docs':
        _, h, items = b
        return ('<section class="blc-sec" style="background:%s"><div class="blc-wrap"><div class="blc-cols blc-cols-2"><div class="blc-col"><h2>%s</h2>'
                '<p>Every case is a little different — after a short call we send you the exact list for your situation.</p>'
                '<div class="blc-btns"><a class="blc-btn" href="/portal/apply">Apply online</a><a class="blc-btn blc-btn-2" href="https://wa.me/971566556645" target="_blank" rel="noopener">Ask on WhatsApp</a></div></div>'
                '<div class="blc-col"><ul>%s</ul></div></div></div></section>') % (bg, esc(h), ''.join('<li>%s</li>' % esc(x) for x in items))
    if kind == 'notice':
        _, h, sub, items = b
        lis = ''.join('<li><i>%d</i>%s</li>' % (k + 1, esc(x)) for k, x in enumerate(items))
        wa = 'https://wa.me/971566556645?text=' + quote('Hi Brightlink, I received an FTA notice and need help.')
        return ('<section class="nt-sec"><div class="blc-wrap"><div class="nt-card"><div class="nt-l"><span class="nt-k"><b></b>Time matters</span><h2>%s</h2><p>%s</p>'
                '<div class="nt-btns"><a class="nt-go" href="%s" target="_blank" rel="noopener">Send us the notice on WhatsApp</a><a class="nt-ghost" href="/portal/apply">Book a review</a></div></div>'
                '<ol class="nt-list">%s</ol></div></div></section>') % (esc(h), esc(sub), wa, lis)
    if kind == 'docfinder':
        _, h, groups = b
        tabs = ''.join('<button type="button" class="df-t on" data-t="%s" aria-pressed="true">%s</button>' % (g[0], esc(g[1])) for g in groups if g[0] != 'all')
        lis = ''.join('<li data-t="%s"%s><label><input type="checkbox"><span></span>%s</label><small>%s</small></li>' % (g[0], '', esc(x), esc(g[1])) for k, g in enumerate(groups) for x in g[2])
        return ('<section class="blc-sec df-sec" style="background:%s"><div class="blc-wrap"><div class="df-head"><h2>%s</h2><p>Pick the taxes you are registered for. Tick what you already have, so you can see what is missing.</p></div>'
                '<div class="df-box"><div class="df-tabs" role="group" aria-label="Taxes">%s</div><div class="df-prog"><b class="df-n">0</b> of <b class="df-all">0</b> ready<i><u></u></i></div><ul class="df-list">%s</ul></div></div></section>') % (bg, esc(h), tabs, lis)
    if kind == 'raw':
        return {'nb': neighbourhoods.body, 'tr': lambda: living_pages.transport()[0], 'ap': lambda: living_pages.apps()[0], 'pi': lambda: living_pages.practical()[0], 'st': lambda: living_pages.stay()[0], 'vg': visa_guide.body, 'dl': driving.body, 'rd': referral_page.dashboard, 'hp': lambda: ''}.get(b[1], referral_page.blocks)()
    if kind == 'faq':
        _, qa = b
        inner = ''.join('<details class="blc-acc"><summary>%s</summary><div class="blc-acc-b"><p>%s</p></div></details>' % (esc(q), esc(a)) for q, a in qa)
        return '<section class="blc-sec" style="background:%s"><div class="blc-wrap"><h2>Questions we hear often</h2><div class="blc-accs">%s</div></div></section>' % (bg, inner)
    return ''


def build_custom(c):
    path = c['path']
    crumb = [('Home', '/'), c['crumb'], (c['title'], path)]
    chips = '<div class="blc-chipsrow">%s</div>' % ''.join('<span>%s %s</span>' % (svg('check', 16), esc(x)) for x in c.get('chips', []))
    lead = '<div class="blc-hero-lead"><p>%s</p><div class="blc-btns"><a class="blc-btn" href="/portal/apply">Apply online</a><a class="blc-btn blc-btn-2" href="https://wa.me/971566556645" target="_blank" rel="noopener">WhatsApp an advisor</a></div>%s</div>' % (esc(c['lead']), chips)
    words = c['title'].split(' ')
    h1 = '%s <em>%s</em>' % (esc(' '.join(words[:-2])), esc(' '.join(words[-2:]))) if len(words) > 3 else esc(c['title'])
    top = hero(h1, lead, crumb, None)
    body = ''.join(custom_block(b, i) for i, b in enumerate(c['blocks']))
    qa = [b[1] for b in c['blocks'] if b[0] == 'faq']
    meta = {'title': c['seo_title'] + ' | Brightlink', 'description': c['desc']}
    if c.get('robots'):
        meta['robots'] = c['robots']
    if qa:
        meta['extraSchema'] = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in qa[0]]}
    pseudo = next(q for q in pages if q['path'] == path)
    write(path, page_html(path, meta, top + body + related(pseudo) + CTA))


def build_glossary():
    path = '/glossary/'
    by_link = {}
    terms = sorted(GLOSSARY, key=lambda t: t[0].lower())
    letters = sorted(set(t[0][0].upper() for t in terms))
    ptitles = [(plain(p['title']), p['path']) for p in posts]
    def guide_for(term, short):
        keys = [k for k in [term.split(' / ')[0], short] if k and len(k) > 2]
        for k in keys:
            rx = re.compile(r'(?<![A-Za-z])' + re.escape(k) + r'(?![A-Za-z])', re.I if len(k) > 4 else 0)
            for t, pth in ptitles:
                if rx.search(t):
                    return pth
        return None
    cat_name = dict(GLOSSARY_CATS)
    def slug(t):
        return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')
    rows = []
    for L in letters:
        items = []
        for term, short, cat, d, link in terms:
            if term[0].upper() != L:
                continue
            more = ('<a class="gs-more" href="%s">Our service %s</a>' % (attr(link), svg('arrow', 14))) if link else ''
            g = guide_for(term, short)
            if g:
                more += '<a class="gs-more gs-guide" href="%s">Read the guide %s</a>' % (attr(g), svg('arrow', 14))
            more = '<div class="gs-links">%s<a class="gs-copy" href="#%s" data-copy="1">Copy link</a></div>' % (more, slug(term))
            items.append('<article class="gs-item" id="%s" data-cat="%s" data-q="%s"><div class="gs-h"><h3>%s%s</h3><span class="gs-cat">%s</span></div><p>%s</p>%s</article>' % (
                slug(term), cat, attr((term + ' ' + short + ' ' + d).lower()), esc(term), (' <small>(%s)</small>' % esc(short)) if short and short not in term else '', esc(cat_name[cat]), esc(d), more))
        rows.append('<div class="gs-letter" id="letter-%s"><div class="gs-L">%s</div><div class="gs-list">%s</div></div>' % (L.lower(), L, ''.join(items)))
    az = ''.join('<a href="#letter-%s">%s</a>' % (L.lower(), L) for L in letters)
    tabs = '<button class="on" data-cat="">All <i>%d</i></button>' % len(terms) + ''.join('<button data-cat="%s">%s <i>%d</i></button>' % (k, esc(n), sum(1 for t in terms if t[2] == k)) for k, n in GLOSSARY_CATS)
    lead = '<div class="blc-hero-lead"><p>The words you meet when you set up a company, apply for a visa or file tax in the UAE — explained in plain English by our advisors. %d terms, with links to the service behind each one.</p></div>' % len(terms)
    top = hero('UAE business <em>glossary</em>', lead, [('Home', '/'), ('Glossary', path)], '/blc/img/c010a5cf238c.webp')
    pop = ['Emirates ID', 'Golden Visa', 'Trade License', 'Ejari', 'VAT', 'Corporate Tax', 'MOHRE', 'GDRFA', 'Free Zone', 'Attestation', 'UAE Pass', 'Entry Permit']
    POPULAR_GS = ('<div class="gs-pop"><span>Popular terms</span>%s</div>' % ''.join('<a href="#%s">%s</a>' % (slug(x), esc(x)) for x in pop if any(t[0] == x for t in terms)))
    body = ('<section class="blc-sec gs" style="background:#fff"><div class="blc-wrap">'
            + POPULAR_GS +
            '<div class="gs-bar"><label class="blc-dsearch">%s<input type="search" id="gs-q" placeholder="Search a term — e.g. Ejari, QFZP, MOHRE" aria-label="Search the glossary"></label>'
            '<div class="blc-dtabs gs-tabs">%s</div><nav class="gs-az" aria-label="A to Z">%s</nav><p class="gs-count"><b id="gs-n">%d</b> of %d terms</p></div>'
            '<div class="gs-body">%s</div><p class="gs-none" hidden>No term matches — <a href="/contact-us/">ask an advisor</a>.</p>'
            '<div class="gs-note"><b>How we write these definitions</b><p>Each term is explained in plain English by Brightlink advisors, from the way it is used in real applications. Definitions are guidance, not legal advice; the responsible authority always has the final word. Last reviewed 9 December 2026.</p></div></div></section>') % (svg('search', 20), tabs, az, len(terms), len(terms), ''.join(rows))
    schema = {'@context': 'https://schema.org', '@type': 'DefinedTermSet', 'name': 'UAE business glossary', 'hasDefinedTerm': [{'@type': 'DefinedTerm', 'name': t[0], 'description': t[3]} for t in terms]}
    meta = {'title': 'UAE Business Glossary: Company, Visa & Tax Terms Explained | Brightlink', 'description': 'Plain-language definitions of %d UAE business terms: trade licences, free zones, visas, Emirates ID, VAT, corporate tax, attestation and banking.' % len(terms), 'extraSchema': schema}
    write(path, page_html(path, meta, top + body + CTA))


FAQ_GENERAL = [
    ('Who is Brightlink?', 'Brightlink Management Consultancy L.L.C is a Dubai consultancy, licensed by Dubai DET, that helps people and companies with business setup, visas, Golden Visas, tax, attestation and government paperwork.'),
    ('Where is your office?', 'Crystal Tower, Office M08-27, M1 Floor, Millennium Central, Al Asayel Street, Business Bay, Dubai. We are open Monday to Saturday, 9:00 am to 6:00 pm.'),
    ('How do I contact an advisor?', 'WhatsApp us on +971 56 655 6645, email info@brightlinkconsulting.ae, or book a free consultation on the contact page.'),
    ('Do you charge for the first consultation?', 'No. The first consultation is free. After it you receive a written quote, and nothing is charged before you agree to it.'),
]
FAQ_CAT_OF = [('golden|visa|emirates-id|medical|translation', 'visas', 'Visas & residency'), ('tax|vat|fta|audit|account|aml', 'tax', 'Tax, accounting & compliance'), ('licen|setup|company|mainland|free-zone|intellectual', 'setup', 'Company setup & licences')]
FAQ_CATS = [('general', 'General'), ('setup', 'Company setup & licences'), ('visas', 'Visas & residency'), ('tax', 'Tax, accounting & compliance')]


def faq_items():
    items = [('general', q, a, '/contact-us/', 'Contact us') for q, a in FAQ_GENERAL]
    items += [('general', q, a, '/services/', 'All services') for q, a in SVC_FAQ]
    for c in CUSTOM_PAGES:
        cat = next((k for rx, k, _ in FAQ_CAT_OF if re.search(rx, c['path'])), 'general')
        for b in c['blocks']:
            if b[0] == 'faq':
                items += [(cat, q, a, c['path'], c['title']) for q, a in b[1]]
    seen, out = set(), []
    for it in items:
        if it[1] not in seen:
            seen.add(it[1]); out.append(it)
    return out


def build_faq():
    path = '/faq/'
    items = faq_items()
    tabs = '<button class="on" data-cat="">All <i>%d</i></button>' % len(items) + ''.join('<button data-cat="%s">%s <i>%d</i></button>' % (k, esc(n), sum(1 for x in items if x[0] == k)) for k, n in FAQ_CATS if any(x[0] == k for x in items))
    rows = ''.join('<article class="gs-item fq-item" data-cat="%s" data-q="%s"><details class="blc-acc"><summary>%s</summary><div class="blc-acc-b"><p>%s</p><a class="gs-more" href="%s">%s %s</a></div></details></article>' % (
        k, attr((q + ' ' + a).lower()), esc(q), esc(a), attr(link), esc(lt), svg('arrow', 14)) for k, q, a, link, lt in items)
    lead = '<div class="blc-hero-lead"><p>Straight answers to what people ask us most about company setup, visas, Golden Visas, tax and paperwork in the UAE. Can\'t find yours? Ask us on WhatsApp.</p></div>'
    top = hero('Frequently asked <em>questions</em>', lead, [('Home', '/'), ('FAQ', path)], None)
    body = ('<section class="blc-sec gs" style="background:#fff"><div class="blc-wrap">'
            '<div class="gs-bar"><label class="blc-dsearch">%s<input type="search" id="gs-q" placeholder="Search a question, e.g. Golden Visa, VAT, licence" aria-label="Search the questions"></label>'
            '<div class="blc-dtabs gs-tabs">%s</div><p class="gs-count"><b id="gs-n">%d</b> of %d questions</p></div>'
            '<div class="fq-list">%s</div><p class="gs-none" hidden>No question matches. <a href="https://wa.me/971566556645" target="_blank" rel="noopener">Ask an advisor on WhatsApp</a>.</p></div></section>') % (svg('search', 20), tabs, len(items), len(items), rows)
    meta = {'title': 'FAQ: UAE Business Setup, Visas & Tax Questions Answered | Brightlink', 'description': 'Answers to common questions about UAE company setup, Golden Visas, residence visas, VAT, corporate tax and document attestation, from Brightlink\'s advisors.',
            'extraSchema': {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for _, q, a, _, _ in items]}}
    write(path, page_html(path, meta, top + body + CTA))


LEGAL = {
    '/terms-and-conditions/': ('Terms & <em>Conditions</em>', 'Terms & Conditions', 'The terms that apply when you use this website and our consultancy services.', [
        ('Who we are', ['Brightlink Management Consultancy L.L.C is a consultancy based in Business Bay, Dubai, licensed by the Dubai Department of Economy and Tourism. "We" and "us" in these terms mean Brightlink.']),
        ('Our services', ['We advise on and prepare applications for business setup, visas, residency, tax and documents. Government authorities make the final decision on every application. We cannot guarantee an approval, a processing time or a fee set by an authority.']),
        ('Quotes and payment', ['Before we start, you receive a written quote that separates our service fee from government fees. Work begins once you accept the quote. Government fees are paid to the authority on your behalf and are charged at cost.']),
        ('Your information', ['You agree to give us complete and accurate information and documents. Delays or refusals caused by missing or incorrect information are not our responsibility. We handle your data as described in our Privacy Policy.']),
        ('Website content', ['The guides on this website are general information, kept as current as we can, and are not legal or tax advice for your situation. Rules and fees change; always confirm with an advisor before you act.']),
        ('Changes and governing law', ['We may update these terms from time to time; the version on this page applies. These terms are governed by the laws of the UAE and the Emirate of Dubai.']),
    ]),
    '/refund-policy/': ('Refund <em>Policy</em>', 'Refund Policy', 'How refunds work for our services and for government fees paid on your behalf.', [
        ('Government fees', ['Fees paid to a government authority, free zone or third party (for example medical tests, typing centres or translators) are set and kept by that authority. Once paid, they can only be refunded if the authority itself refunds them.']),
        ('Our service fee', ['If you cancel before we have started work on your file, contact us and we will discuss a refund of the service fee. Once work has started, any refund depends on the work already done and is agreed with you in writing.']),
        ('Refused applications', ['Authorities decide every application. A refusal does not on its own make the service fee refundable, but we will always look at what can be done next, such as an appeal or a different route.']),
        ('How to ask for a refund', ['Write to info@brightlinkconsulting.ae with your name, the service and the reason. We reply within a few working days. Approved refunds are paid back to the original payment method.']),
    ]),
    '/disclaimer/': ('<em>Disclaimer</em>', 'Disclaimer', 'Important information about the content on this website.', [
        ('General information only', ['The articles, calculators, estimates and guides on this website are for general information. They are not legal, tax, immigration or financial advice for your personal situation.']),
        ('Fees, rules and timings', ['UAE laws, government fees and processing times change often. Figures on this website come from our published guides at the time of writing and may have changed. Your advisor confirms the current position before you pay anything.']),
        ('Third-party links', ['Links to government and other websites are provided for convenience. We are not responsible for their content or availability.']),
        ('No guarantee of approval', ['Visa, licence and residency decisions are made by the authorities. Using our services does not guarantee that an application will be approved.']),
    ]),
}


def build_legal():
    for path, (h1, title, desc, parts) in LEGAL.items():
        lead = '<div class="blc-hero-lead"><p>%s</p></div>' % esc(desc)
        top = hero(h1, lead, [('Home', '/'), (title, path)], None)
        inner = ''.join('<h2>%s</h2>%s' % (esc(h), ''.join('<p>%s</p>' % esc(p) for p in ps)) for h, ps in parts)
        body = '<section class="blc-sec lg-sec" style="background:#fff"><div class="blc-wrap"><div class="lg-doc"><p class="lg-up">Last updated: December 2026</p>%s<p class="lg-q">Questions about this page? Email <a href="mailto:info@brightlinkconsulting.ae">info@brightlinkconsulting.ae</a>.</p></div></div></section>' % inner
        write(path, page_html(path, {'title': title + ' | Brightlink Consulting', 'description': desc}, top + body + CTA))


def build_sitemap_page():
    path = '/sitemap/'
    main_titles = {'/': 'Home', '/about-us/': 'About us', '/services/': 'All services', '/golden-visa/': 'Golden Visa', '/business-setup/': 'Business setup', '/services/visa-services/': 'UAE visas', '/articles/': 'Insights', '/contact-us/': 'Contact us', '/glossary/': 'Glossary'}
    sections = [('Main pages', 'home', [(t, p) for p, t in main_titles.items()])]
    names = {'golden': ('Golden Visa', 'crown'), 'setup': ('Business setup', 'building'), 'visa': ('Visas', 'passport'), 'tax': ('Tax & banking', 'receipt'), 'legal': ('Attestation & legal', 'stamp'), 'pro': ('PRO & other services', 'shield')}
    items = dir_items()
    for k, (n, ic) in names.items():
        sections.append((n, ic, [(plain(q['title']), q['path']) for g, q in items if g == k]))
    sections.append(('Insights by topic', 'list', [(u(c['name']), c['path']) for c in cats if c['count']]))
    sections.append(('Latest articles', 'document', [(plain(p['title']), p['path']) for p in sorted(posts, key=lambda x: x.get('date', ''), reverse=True)]))
    total = sum(len(x[2]) for x in sections)
    blocks = ''.join('<div class="sm-g%s"><h2 class="sm-h"><span class="sm-ic">%s</span>%s <i>%d</i></h2><ul>%s</ul></div>' % (' sm-wide' if len(lst) > 40 else '', svg(ic, 18), esc(n), len(lst), ''.join('<li><a href="%s">%s</a></li>' % (attr(h), esc(t)) for t, h in lst)) for n, ic, lst in sections if lst).replace('<ul>', '<ul class="sm-ul">')
    lead = '<div class="blc-hero-lead"><p>Every page of the website in one place — %d pages, grouped by service.</p></div>' % total
    top = hero('Site<em>map</em>', lead, [('Home', '/'), ('Sitemap', path)], None)
    body = '<section class="blc-sec sm" style="background:#fff"><div class="blc-wrap"><div class="sm-grid">%s</div></div></section>' % blocks
    write(path, page_html(path, {'title': 'Sitemap — All Pages | Brightlink Consulting', 'description': 'All pages of brightlinkconsulting.ae: Golden Visa, business setup, visas, tax, attestation and insights.'}, top + body + CTA))


def build_404():
    """the page shown for an address that does not exist: search over every page + the main routes"""
    kind = {'golden': 'Golden Visa', 'setup': 'Business Setup', 'visa': 'Visa', 'tax': 'Tax & Banking', 'legal': 'Attestation', 'pro': 'PRO Services'}
    idx = [[plain(q['title']), q['path'], kind[group_of(q['path'])]] for q in pages if q['path'] not in SKIP_DIR] + [[plain(q['title']), q['path'], 'Article'] for q in posts]
    json.dump(idx, open(os.path.join(ROOT, 'public', 'blc', 'search.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    quick = [('crown', 'Golden Visa', '/golden-visa/', '10-year UAE residency'), ('building', 'Business Setup', '/business-setup/', 'Mainland, free zone & offshore'),
             ('passport', 'Visa Services', '/services/visa-services/', 'Work, family & investor visas'), ('layers', 'All Services', '/services/', 'The full directory'),
             ('document', 'Insights', '/articles/', 'Guides & latest news'), ('chat', 'Contact Us', '/contact-us/', 'Talk to an advisor')]
    tiles = ''.join('<a class="nf-tile" href="%s"><span class="nf-tile-ic">%s</span><b>%s</b><small>%s</small><span class="nf-go">%s</span></a>' % (h, svg(ic), esc(t), esc(d), svg('arrow', 18)) for ic, t, h, d in quick)
    body = ('<section class="nf"><div class="nf-bg" aria-hidden="true"><span></span><span></span><span></span></div><div class="nf-in">'
            '<div class="nf-code" aria-hidden="true"><span>4</span><span class="nf-o">%s</span><span>4</span></div>'
            '<span class="blc-kicker">Error 404 · Page not found</span>'
            '<h1>This page took a <em>different route</em></h1>'
            '<p>The address may have changed or the page was moved. Search below, or jump straight to what most visitors need.</p>'
            '<form class="nf-search" role="search" action="/services/" onsubmit="return false"><label class="blc-dsearch">%s<input id="nf-q" type="search" placeholder="Search Golden Visa, free zones, attestation…" aria-label="Search the website" autocomplete="off"></label><ul id="nf-res" class="nf-res" hidden></ul></form>'
            '<div class="blc-btns" style="justify-content:center"><a class="blc-btn" href="/">%s Back to homepage</a><a class="blc-btn blc-btn-wa" href="https://wa.me/971566556645" target="_blank" rel="noopener">WhatsApp an advisor</a></div>'
            '</div></section><section class="nf-quick"><div class="blc-wrap"><div class="nf-grid">%s</div></div></section>') % (svg('globe', 120), svg('search', 20), svg('home', 18), tiles)
    meta = {'title': 'Page not found | Brightlink Consulting', 'description': '', 'robots': 'noindex, follow'}
    html = page_html('/404/', meta, body)
    # the same header, phone menu and footer as every other page
    html = new_header(html)
    html_port.V = ASSETS_V
    html = html_port.apply('/404/', html)
    html = moved_links(html)
    html = resolve_paths(html)
    html = re.sub(r'<link rel="(canonical|alternate)"[^>]*>\n?', '', html)
    html = re.sub(r'<script type="application/ld\+json">.*?</script>\n?', '', html, flags=re.S)
    open(os.path.join(OUT, '404.html'), 'w').write(html)


def sitemap():
    urls = sorted(set([p['path'] for p in pages] + [p['path'] for p in posts] + [c['path'] for c in cats if c['count']] + list(VIEW_PATH.values())))
    urls = sorted(set([MOVED.get(u, u) for u in urls] + [v[0] for v in BLOG_AS_SERVICE.values()]))
    mod = {MOVED.get(p['path'], p['path']): p.get('modified', '')[:10] for p in pages + posts}
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for p in urls:
        if p.startswith('/referral/dashboard'):
            continue
        xml.append('<url><loc>%s%s</loc>%s</url>' % (SITE_URL, p, ('<lastmod>%s</lastmod>' % mod[p]) if mod.get(p) else ''))
    xml.append('</urlset>')
    open(os.path.join(OUT, 'sitemap.xml'), 'w').write('\n'.join(xml))
    return len(urls)


LEGAL_FILES = [('/privacy-policy/', 'privacy', 'Your data, handled with care', 'Privacy Policy | Brightlink Management Consultancy'),
               ('/terms-and-conditions/', 'terms', 'Clear terms for every service', 'Terms and Conditions | Brightlink Management Consultancy'),
               ('/refund-policy/', 'refund', 'Fair and clear refunds', 'Refund Policy | Brightlink Management Consultancy'),
               ('/disclaimer/', 'disclaimer', 'Independent and transparent', 'Disclaimer | Brightlink Management Consultancy'),
               ('/check-visa-validity/', 'visa-validity', 'Official checking options', 'Check UAE Visa Validity | Brightlink Management Consultancy'),
               ('/accessibility/', 'accessibility', 'A website for everyone', 'Accessibility | Brightlink Management Consultancy')]


def build_legal_pages():
    """legal pages in the familyvisauae layout: intro, key points, numbered sections and a contact card"""
    from icons import svg as ic
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'legal')
    for path, key, kicker, title in LEGAL_FILES:
        rows = [l.split('|', 1) for l in open(os.path.join(here, key + '.txt'), encoding='utf-8').read().splitlines() if '|' in l]
        h1 = next(t for k, t in rows if k == 'H1')
        intro, meta, cards, secs = [], [], [], []
        cur = None
        for k, t in rows:
            if k == 'H1':
                continue
            if k == 'META':
                meta = t.split('|')
            elif k == 'CARD':
                cards.append(t.split('|', 1))
            elif k == 'H2':
                cur = {'t': t, 'b': []}
                secs.append(cur)
            elif cur is None and k == 'P':
                intro.append(t)
            elif cur is not None:
                cur['b'].append((k, t))
        def body(items):
            out, ul, dl = [], [], []
            def flush():
                if ul:
                    out.append('<ul class="lg-ul">%s</ul>' % ''.join('<li>%s</li>' % esc(x) for x in ul)); ul.clear()
                if dl:
                    out.append('<dl class="lg-dl">%s</dl>' % ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % (esc(a), esc(b)) for a, b in dl)); dl.clear()
            pend = None
            for k, t in items:
                if k != 'LI' and ul: flush()
                if k not in ('DT', 'DD') and dl: flush()
                if k == 'P': out.append('<p>%s</p>' % esc(t))
                elif k == 'H3': out.append('<h3>%s</h3>' % esc(t))
                elif k == 'LINK':
                    a, b = t.split('|', 1)
                    ext = b.startswith('http')
                    out.append('<p class="lg-linkp"><a class="lg-link" href="%s"%s>%s →</a></p>' % (esc(b), ' target="_blank" rel="noopener"' if ext else '', esc(a)))
                elif k == 'LI': ul.append(t)
                elif k == 'DT': pend = t
                elif k == 'DD': dl.append((pend or '', t)); pend = None
                elif k == 'CONTACT':
                    out.append('<div class="lg-contact">'
                               '<div><small>Company</small><b>Brightlink Management Consultancy L.L.C.</b></div>'
                               '<div><small>DET licence</small><b>Licence No. 1053387</b></div>'
                               '<div><small>Email</small><a href="mailto:info@brightlinkconsulting.ae">info@brightlinkconsulting.ae</a></div>'
                               '<div><small>Phone and WhatsApp</small><a href="https://wa.me/971566556645" target="_blank" rel="noopener">+971 56 655 6645</a></div>'
                               '<div><small>Office hours</small><b>Monday to Saturday: 9 AM to 6 PM · Sunday: Closed</b></div>'
                               '<div><small>Office</small><b>Office M08-27, M1 Floor, Crystal Tower, Business Bay, Dubai, UAE</b></div>'
                               '<p class="lg-note">Brightlink Management Consultancy L.L.C. is a private consultancy licensed in Dubai. We are not a government authority.</p></div>')
            flush()
            return ''.join(out)
        sl = lambda t: re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')
        chips = ''.join('<li>%s%s</li>' % (ic(n, 14), esc(m)) for n, m in zip(['calendar', 'clock', 'shield'], meta))
        cardh = ''.join('<div class="lg-card"><b>%s</b><p>%s</p></div>' % (esc(a), esc(b)) for a, b in cards)
        top = ('<section class="lg-hero"><div class="lg-in">'
               '<nav class="lg-crumb" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><b>%s</b></nav>'
               '<span class="lg-kick">%s</span><h1>%s</h1>%s<ul class="lg-meta">%s</ul><div class="lg-cards">%s</div></div></section>') % (
            esc(h1), esc(kicker), esc(h1), ''.join('<p class="lg-lead">%s</p>' % esc(x) for x in intro), chips, cardh)
        toc = '<details class="lg-toc" open><summary>On this page</summary><ol>%s</ol></details>' % ''.join('<li><a href="#%s">%s</a></li>' % (sl(x['t']), esc(x['t'])) for x in secs)
        art = ''.join('<section class="lg-sec" id="%s"><h2><span>%02d</span>%s</h2>%s</section>' % (sl(x['t']), i + 1, esc(x['t']), body(x['b'])) for i, x in enumerate(secs))
        main = '<section class="lg-main"><div class="lg-in lg-grid"><aside class="lg-side">%s</aside><article class="lg-doc">%s</article></div></section>' % (toc, art)
        meta_d = {'title': title, 'description': (intro[0] if intro else h1)[:158]}
        write(path, page_html(path, meta_d, top + main + CTA))


def build_resources():
    """/resources/: the Resources hub of the menu handoff (learn, tools, latest guides, official portals, travel)"""
    path = '/resources/'
    ic = svg
    tools = [('calculator', 'Visa Cost Calculator', 'Government fees for family, Golden, property and work visas, emirate by emirate.', '/golden-visa-cost-calculator/'),
             ('building', 'Business Setup Cost Calculator', 'Licence, visas and add-ons for mainland or free zone, in one minute.', '/business-setup-cost-calculator-dubai/'),
             ('crown', 'Golden Visa Eligibility Check', 'See which 10-year route fits your property, salary or talent.', '/check-uae-golden-visa-eligibility-online/'),
             ('passport', 'Check Visa Validity', 'The official ways to check a UAE visa or residence permit.', '/check-visa-validity/'),
             ('search', 'Track Application', 'Follow your Brightlink application in your client account.', '/portal/')]
    learn = [('document', 'Blog & guides', '%d plain-English guides on visas, company setup, property and tax.' % len(posts), '/articles/'),
             ('users', 'FAQs', 'Short answers to the questions clients ask us most.', '/faq/'),
             ('translate', 'Glossary', '%d UAE business, visa and tax terms explained.' % len(GLOSSARY), '/glossary/')]
    portals = [('GDRFA Dubai', 'Dubai visas and residence', 'https://gdrfad.gov.ae/en'), ('ICP', 'Federal identity and residence', 'https://icp.gov.ae/'),
               ('UAE Government Portal', 'Official information and services', 'https://u.ae/'), ('MOHRE', 'Work permits and labour', 'https://www.mohre.gov.ae/'),
               ('Federal Tax Authority', 'VAT and corporate tax', 'https://tax.gov.ae/'), ('Dubai Land Department', 'Property and title deeds', 'https://dubailand.gov.ae/'),
               ('MOFA', 'Document attestation', 'https://www.mofa.gov.ae/'), ('Dubai DET', 'Dubai trade licences', 'https://www.dubaidet.gov.ae/')]
    latest = sorted([p for p in posts if p.get('path') and in_blog(p)], key=lambda x: x.get('date', ''), reverse=True)[:6]
    card = lambda i, t, x, h: '<a class="rs-card" href="%s"%s><span class="rs-ic">%s</span><span class="rs-t">%s</span><span class="rs-x">%s</span><span class="rs-go">%s</span></a>' % (attr(h), ' target="_blank" rel="noopener"' if h.startswith('http') else '', ic(i, 20), esc(t), esc(x), ic('arrow', 16))
    sec = lambda k, t, inner, bg='#fff': '<section class="rs-sec" style="background:%s"><div class="rs-wrap"><span class="rs-k">%s</span><span class="rs-h" role="heading" aria-level="2">%s</span>%s</div></section>' % (bg, esc(k), t, inner)
    lead = '<div class="blc-hero-lead"><p>Guides, calculators and official links for living, working and doing business in the UAE, gathered in one place by our advisors.</p></div>'
    top = hero('UAE <em>resources</em>', lead, [('Home', '/'), ('Resources', path)])
    body = sec('Tools', 'Work it out before you apply', '<div class="rs-grid">%s</div>' % ''.join(card(*t) for t in tools))
    body += sec('Learn', 'Read, search and understand', '<div class="rs-grid rs-3">%s</div>' % ''.join(card(*t) for t in learn), '#faf6f5')
    body += sec('Latest guides', 'Fresh from the blog', '<div class="rs-posts">%s</div><div class="rs-more"><a href="/articles/">All guides %s</a></div>' % (''.join(
        '<a class="rs-post" href="%s"><span class="rs-d">%s</span><span class="rs-t">%s</span></a>' % (attr(p['path']), esc(date_str(p.get('date', ''))), esc(plain(p['title']))) for p in latest), ic('arrow', 15)))
    body += sec('Official portals', 'Go straight to the authority', '<div class="rs-portals">%s</div><div class="rs-fine">Brightlink is a private consultancy. These are the official government websites; you can always apply through them yourself.</div>' % ''.join(
        '<a class="rs-portal" href="%s" target="_blank" rel="noopener"><span class="rs-t">%s</span><span class="rs-x">%s</span></a>' % (attr(h), esc(t), esc(x)) for t, x, h in portals), '#faf6f5')
    body += sec('Travel', 'Visit the UAE or Saudi Arabia', '<div class="rs-grid rs-3">%s</div>' % ''.join(card(*t) for t in [
        ('plane', 'UAE tourist and transit visas', '30 and 60-day tourist visas and 48 or 96-hour transit visas, compared side by side.', '/services/dubai-visa-types/'),
        ('globe', 'Saudi Arabia visas', '1-year and 90-day multiple-entry visas for UAE residents and visitors.', '/services/saudi-one-year-visa/'),
        ('passport', 'UAE Tourist Visa guide', 'What each visit visa allows and how to apply with us.', '/services/tourist-visa-uae/')]))
    meta = {'title': 'UAE Resources: Guides, Calculators & Official Links | Brightlink', 'description': 'Visa and business setup calculators, plain-English guides, FAQs, a UAE glossary and links to the official government portals, in one place.'}
    write(path, page_html(path, meta, top + body + CTA))


VD = 'https://www.visitdubai.com/en'
TRAVEL = [
    ('Explore Dubai', 'map-pin', [('About Dubai', '/explore-dubai/about-dubai'), ('Interactive Map', '/explore-dubai/dubai-interactive-map'), ('Neighbourhoods', '/explore-dubai/dubai-neighbourhoods'),
                                  ('Local Culture', '/explore-dubai/local-culture-and-heritage'), ('Weddings & Celebrations', '/explore-dubai/weddings-in-dubai'),
                                  ('Hatta', '/beyond-dubai/nature-adventures-in-hatta'), ('Al Marmoom', '/beyond-dubai/bedouin-experience-in-al-marmoom')]),
    ('Things to Do', 'sparkle', [('Arts & Culture', '/things-to-do/arts-and-culture'), ('Experiences', '/things-to-do/experiences'), ('Food & Drink', '/things-to-do/eat-and-drink'),
                                 ('New & Trending', '/things-to-do/new-and-trending'), ('Shopping', '/things-to-do/shopping'), ('Attractions', '/things-to-do/dubai-attractions'),
                                 ('Wellness', '/things-to-do/wellness-in-dubai'), ('Itineraries', '/things-to-do/itineraries')]),
    ('Plan Your Trip', 'plane', [('Visa Guide', '/plan-your-trip/visa-information'), ('Travel Essentials', '/plan-your-trip/practical-information'), ('Flights', '/plan-your-trip/book-your-flight'),
                                 ('Accommodation', '/plan-your-trip/places-to-stay'), ('Getting to Dubai', '/plan-your-trip/getting-to-dubai'), ('Getting Around', '/plan-your-trip/getting-around-dubai'),
                                 ('Safety', '/plan-your-trip/safety-in-dubai'), ('Weather', '/plan-your-trip/weather-in-dubai'), ('Currency', '/plan-your-trip/currency'),
                                 ('Accessibility', '/plan-your-trip/travel-accessibility'), ('Attraction Passes', '/plan-your-trip/dubai-pass'), ('Dubai Apps', '/plan-your-trip/dubai-apps')]),
]


def build_travel_guide():
    """/dubai-travel-guide/: one landing page for Explore Dubai, Things to Do and Plan Your Trip (menu handoff), linking to the official tourism guide"""
    path = '/dubai-travel-guide/'
    ic = svg
    sec = lambda k, t, inner, bg='#fff': '<section class="rs-sec" style="background:%s"><div class="rs-wrap"><span class="rs-k">%s</span><span class="rs-h" role="heading" aria-level="2">%s</span>%s</div></section>' % (bg, esc(k), t, inner)
    lead = '<div class="blc-hero-lead"><p>Everything a visitor or new resident looks up first: places, things to do and the practical side of a trip. Each topic opens the official Dubai tourism guide; visas and residency are handled by our team.</p></div>'
    top = hero('Dubai <em>travel guide</em>', lead, [('Home', '/'), ('Resources', '/resources/'), ('Dubai Travel Guide', path)])
    body = ''
    for i, (title, icn, items) in enumerate(TRAVEL):
        body += sec(title, esc(title), '<div class="rs-portals">%s</div>' % ''.join(
            '<a class="rs-portal" href="%s%s" target="_blank" rel="noopener"><span class="rs-t">%s</span><span class="rs-x">Official guide · visitdubai.com ↗</span></a>' % (VD, h, esc(t)) for t, h in items), '#faf6f5' if i % 2 else '#fff')
    card = lambda i, t, x, h: '<a class="rs-card" href="%s"%s><span class="rs-ic">%s</span><span class="rs-t">%s</span><span class="rs-x">%s</span><span class="rs-go">%s</span></a>' % (attr(h), ' target="_blank" rel="noopener"' if h.startswith('http') else '', ic(i, 20), esc(t), esc(x), ic('arrow', 16))
    body += sec('Visas for your trip', 'Arrive with the right visa', '<div class="rs-grid rs-3">%s</div><div class="rs-fine">Topic links open Visit Dubai, the official tourism website of Dubai\'s Department of Economy and Tourism. Brightlink is not affiliated with it.</div>' % ''.join(card(*t) for t in [
        ('passport', 'UAE Tourist Visa', 'Which visit visa fits your stay and how to apply with us.', '/services/tourist-visa-uae/'),
        ('plane', 'Tourist and transit visas online', '30 and 60-day tourist visas and 48 or 96-hour transit visas, compared side by side.', '/services/dubai-visa-types/'),
        ('crown', 'Staying longer?', 'Residence, Golden Visa and family visas for people moving to Dubai.', '/services/visa-services/')]))
    meta = {'title': 'Dubai Travel Guide: Places, Things to Do & Trip Planning | Brightlink', 'description': 'Explore Dubai, things to do and practical trip planning in one place, with links to the official Dubai tourism guide and help with your UAE visa.'}
    write(path, page_html(path, meta, top + body + CTA))


INDUSTRIES = [
    ('building', 'Construction & Real Estate', 'Contracting, property development, brokerage and facilities management, from mainland licences with the right approvals to RERA broker registration.', '/business-setup/mainland-company-formation-in-uae/'),
    ('factory', 'Manufacturing', 'Industrial licences in mainland industrial areas or free zones, with land, warehousing and customs set up around production.', '/business-setup/dubai-industrial-areas/'),
    ('bolt', 'Energy & Cleantech', 'Renewable energy, sustainability services and engineering consultancies, usually on professional or industrial licences.', '/business-setup/'),
    ('coins', 'Finance & Wealth', 'Advisory, family office and holding structures, with regulated activities licensed through DIFC, ADGM or the Central Bank where required.', '/establishing-a-foundation-in-the-uae-a-strategic-move-for-wealth-protection/'),
    ('heart', 'Food & Agriculture', 'Restaurants, food trading and agritech, with the municipality and food safety approvals each activity needs.', '/business-setup/'),
    ('cart', 'Retail & E-commerce', 'Shops, online stores and e-trader licences, plus the payment, customs and VAT setup that selling needs.', '/how-to-start-an-e-commerce-license-in-dubai/'),
    ('lightbulb', 'Technology & ICT', 'Software, IT services and startups, often in free zones with full foreign ownership and flexible desks.', '/business-setup/free-zone-company-formation/'),
    ('globe', 'Trade & Logistics', 'General trading, import and export, freight and warehousing, with customs codes and free zone or mainland routes.', '/how-to-start-a-logistics-company-in-dubai-complete-2025-guide/'),
    ('medical', 'Healthcare & Pharmaceuticals', 'Clinics, medical trading and pharmacies, licensed together with the health authority of the emirate.', '/business-setup/'),
    ('palette', 'Design, Media & Entertainment', 'Creative agencies, production companies and content creators, including media free zones and creative visas.', '/guiding-film-industry-success-how-brightlink-consulting-supports-media-production-companies-in-2025/'),
]


def build_industries():
    """/industries/: one landing page with a card for each sector (menu handoff, Invest & Relocate)"""
    path = '/industries/'
    sec = lambda k, t, inner, bg='#fff': '<section class="rs-sec" style="background:%s"><div class="rs-wrap"><span class="rs-k">%s</span><span class="rs-h" role="heading" aria-level="2">%s</span>%s</div></section>' % (bg, esc(k), t, inner)
    card = lambda i, t, x, h: '<a class="rs-card" href="%s"><span class="rs-ic">%s</span><span class="rs-t">%s</span><span class="rs-x">%s</span><span class="rs-go">%s</span></a>' % (attr(h), svg(i, 20), esc(t), esc(x), svg('arrow', 16))
    lead = '<div class="blc-hero-lead"><p>Every sector has its own licence, approvals and best place to set up. Pick yours to see how we usually structure a company in it.</p></div>'
    top = hero('Industries we <em>set up</em>', lead, [('Home', '/'), ('Invest in the UAE', '/invest-in-uae/'), ('Industries', path)])
    body = sec('Sectors', 'Choose your industry', '<div class="rs-grid rs-3">%s</div>' % ''.join(card(*x) for x in INDUSTRIES))
    body += sec('Next step', 'Not sure which licence your activity needs?', '<div class="rs-grid rs-3">%s</div>' % ''.join(card(*x) for x in [
        ('calculator', 'Business Setup Cost Calculator', 'See the licence, visas and add-ons for your activity in one minute.', '/business-setup-cost-calculator-dubai/'),
        ('scale', 'Mainland or free zone?', 'How the two routes compare for ownership, trading area and cost.', '/dubai-mainland-vs-free-zone-company-setup-in-2025/'),
        ('chat', 'Talk to an advisor', 'Tell us your activity and we confirm the licence and approvals in writing.', '/contact-us/')]), '#faf6f5')
    meta = {'title': 'Industries: Company Setup by Sector in the UAE | Brightlink', 'description': 'Company setup in the UAE by industry: construction, manufacturing, energy, finance, food, retail, technology, logistics, healthcare and media.'}
    write(path, page_html(path, meta, top + body + CTA))


def main():
    if os.path.isdir(EN):
        shutil.rmtree(EN)
    os.makedirs(EN, exist_ok=True)
    main_paths = set(VIEW_PATH.values())
    n = 0
    for p in pages:
        if p['path'] in main_paths or p.get('custom') or p['path'] == '/sitemap/':
            continue
        build_wp_page(p)
        n += 1
    for c in CUSTOM_PAGES:
        build_custom(c)
        n += 1
    build_glossary()
    build_faq()
    build_legal()
    build_legal_pages()
    build_resources()
    build_travel_guide()
    build_industries()
    build_sitemap_page()
    n += 2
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
    build_404()
    open(os.path.join(ROOT, 'content', 'wp', 'missing-media.txt'), 'w').write(''.join('%s|%s\n' % (u, d) for u, d in sorted(MISSING.items())))
    json.dump({k.rstrip('/'): v for k, v in ALIASES.items()}, open(os.path.join(OUT, 'redirects.json'), 'w'), indent=0)
    man = []
    for p in posts:
        c0 = cat_by_id.get((p.get('categories') or [0])[0])
        man.append({'slug': p['slug'], 'path': p['path'], 'title': plain(p['title']), 'excerpt': plain(p.get('excerpt'))[:220], 'cat': u(c0['name']) if c0 else '', 'image': featured(p)})
    json.dump(man, open(os.path.join(OUT, 'posts.json'), 'w'), ensure_ascii=False)
    open(os.path.join(OUT, 'robots.txt'), 'w').write('User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /portal\nAllow: /\n\nSitemap: %s/sitemap.xml\n' % SITE_URL)
    # the whole sentences of word-split headings are translated as one text (page script translations)
    try:
        _kf = os.path.join(ROOT, 'public/blc/i18n-keys.json'); _raw = open(_kf).read(); _keys = json.loads(_raw)
        _new = [x for x in sorted(FULL_SENTENCES) if x not in set(_keys)]
        if _new:
            _keys += _new
            json.dump(_keys, open(_kf, 'w'), ensure_ascii=False, indent=0 if '\n"' in _raw else None)
    except Exception as _e:
        print('full sentences not saved', _e)
    unique_titles()
    referral_links()
    import prices
    prices.write(os.path.join(ROOT, 'public'))
    write_mobsub()
    write_nav_js()
    write_library_m()
    hp = os.path.join(EN, 'index.html')
    h = open(hp).read()
    if 'blc-prices.js' not in h:
        h = h.replace('</body>', '<script src="/blc/blc-prices.js?v=%s" defer></script><script src="/blc/blc-home.js?v=%s" defer></script></body>' % (ASSETS_V, ASSETS_V), 1)
        open(hp, 'w').write(h)
    print('pages written', n, 'sitemap urls', sitemap())


if __name__ == '__main__':
    main()
