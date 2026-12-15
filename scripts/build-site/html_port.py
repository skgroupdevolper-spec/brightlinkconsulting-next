"""Pages supplied by the client as standalone HTML (scripts/build-site/ports/*.html), shown inside the site.

The client's sections, tools and scripts are kept as they are; their own styles are replaced by the site's
look (.hp-root rules in blc.css), their hero becomes the site hero (title, lead and first button) and their
breadcrumb is dropped because the site has its own."""
import html as H
import os
import re

DIR = os.path.join(os.path.dirname(__file__), 'ports')

# site path -> (file, new page?, breadcrumb parent for new pages)
PORTS = {
    'industries': ('industries.html', False, None),
    'industries/construction-real-estate': ('construction.html', True, ('Industries', '/industries/')),
    'industries/manufacturing': ('manufacturing.html', True, ('Industries', '/industries/')),
    'industries/trade-logistics': ('trade.html', True, ('Industries', '/industries/')),
    'industries/technology-ict': ('technology.html', True, ('Industries', '/industries/')),
    'industries/healthcare-pharmaceuticals': ('healthcare.html', True, ('Industries', '/industries/')),
    'industries/finance-wealth': ('finance.html', True, ('Industries', '/industries/')),
    'industries/design-media-entertainment': ('media.html', True, ('Industries', '/industries/')),
    'industries/retail-ecommerce': ('retail.html', True, ('Industries', '/industries/')),
    'services/bank-account-opening-in-uae': ('bank.html', False, None),
    'regulations-and-legislation': ('regulations.html', False, None),
    'the-top-business-sectors-thriving-in-the-uae-opportunities-for-entrepreneurs': ('sectors.html', False, None),
    'services/property-valuation-revaluation': ('valuation.html', False, None),
    'gift-hiba-transfer-dubai': ('gift.html', False, None),
    'services/mortgage-registration-release': ('mortgage.html', False, None),
    'bank-noc-for-dubai-golden-visa': ('banknoc.html', False, None),
    'dubai-travel-guide': ('travel.html', False, None),
    'dubai-travel-guide/things-to-do': ('thingstodo.html', True, ('Dubai Travel Guide', '/dubai-travel-guide/')),
    'dubai-travel-guide/plan-your-trip': ('plantrip.html', True, ('Dubai Travel Guide', '/dubai-travel-guide/')),
}
# service pages rebuilt from the client's HTML: the site hero stays exactly as it was, the old body is replaced by the
# client's sections, and blc-v2.js adds "How to apply online" and "Your client dashboard" back (on the free zone page also
# the sections the client asked to keep).  path -> (file, kept sections, breadcrumb parent for new pages)
_JD = 'jr dash'
SVC = {
    'services/vat-registration-de-registration-uae': ('vat.html', _JD, None),
    'services/corporate-tax-registration-in-uae': ('ctreg.html', _JD, None),
    'services/tax-refund-in-uae': ('ctrefund.html', _JD, ('Services', '/services/')),
    'business-setup/mainland-company-formation-in-uae': ('mainland.html', _JD, None),
    'services/trade-license-renewal': ('renewal.html', _JD, None),
    'business-setup/free-zone-company-formation': ('freezone.html', 'risk vs need plan zones jr dash', None),
    'business-setup/offshore-company-formation-in-uae': ('offshore.html', _JD, None),
    'services/trade-license-amendment-uae': ('amendment.html', _JD, None),
    'services/company-liquidation-in-uae': ('liquidation.html', _JD, None),
    'services/corporate-bank-account-opening-uae': ('bizbank.html', _JD, None),
    'services/office-space-solutions': ('office.html', _JD, None),
    'golden-residency-uae': ('goldenres.html', _JD, ('Golden Visa', '/golden-visa/')),
    'services/labor-and-immigration-services': ('workpermit.html', _JD, None),
    'services/visa-cancellation-uae': ('visacancel.html', _JD, ('Services', '/services/')),
    'services/embassy-and-mofa-attestation-uae': ('attestation.html', _JD, None),
    'services/notary-public-court-attestation-services-uae': ('notary.html', _JD, None),
    'services/medical-fitness-test-uae': ('medical.html', _JD, None),
    'services/emirates-id-typing': ('eid.html', _JD, ('Services', '/services/')),
    'services/document-clearance-and-government-liaison': ('docclear.html', _JD, None),
    'services/legal-translation-dubai': ('legaltr.html', _JD, None),
    'services/accounting-bookkeeping-uae': ('accounting.html', _JD, None),
    'services/bookkeeping-services-uae': ('bookkeeping.html', _JD, ('Services', '/services/')),
    'services/bank-reconciliation-uae': ('bankrec.html', _JD, ('Services', '/services/')),
    'services/financial-statements-uae': ('finstat.html', _JD, ('Services', '/services/')),
    'check-uae-golden-visa-eligibility-online': ('gveligible.html', _JD, None),
    'services/intellectual-property-uae': ('copyright.html', _JD, None),
    'services/patent-registration-uae': ('patent.html', _JD, ('Services', '/services/')),
    'services/trademark-registration-in-uae': ('trademark.html', _JD, None),
    'services/audit-services-uae': ('audit.html', _JD, None),
    'services/fta-tax-audit-support': ('ftaaudit.html', _JD, None),
    'services/ultimate-beneficial-owner-ubo-uae': ('ubo.html', _JD, None),
    'services/aml-compliance-uae': ('aml.html', _JD, None),
    'services/esr-guidance': ('esr.html', _JD, None),
    'services/tax-and-vat-consultancy': ('taxhub.html', _JD, None),
    'services/tax-residency-certificate-trc-uae': ('trc.html', _JD, None),
    'services/regulations-legal-compliance-and-taxation': ('regs.html', _JD, None),
    'services/marriage-and-birth-certificate-attestation': ('marriage.html', _JD, None),
    'services/legalization-and-attestation-services': ('embassy.html', _JD, None),
    'services/educational-document-attestation': ('education.html', _JD, None),
    'services/commercial-document-attestation': ('commercial.html', _JD, None),
    'services/degree-equivalency-uae': ('degree.html', _JD, None),
    'services/police-clearance-certificate': ('pcc.html', _JD, None),
    'services/ministry-of-external-affairs-mea-attestation': ('mea.html', _JD, None),
    'services/virtual-work-visa-uae': ('remote.html', _JD, None),
    'services/government-approvals': ('approvals.html', _JD, None),
    'services/difc-wills': ('wills.html', _JD, None),
    'services/poa-services-uae': ('poa.html', _JD, None),
    'services/dubai-economy-and-free-zone-pro-support': ('dedpro.html', _JD, None),
    'services/pro-services-in-dubai': ('prosvc.html', _JD, None),
    'services/moa-and-local-service-agent-agreement-typing': ('moa.html', _JD, None),
    'services/remote-notarisation': ('remotenot.html', _JD, None),
    'services/amer-transaction-assistance': ('amer.html', _JD, None),
    'services/employment-visas': ('fv_employment.html', _JD, None),
    'services/investor-and-partner-visa': ('fv_investor.html', _JD, None),
    'golden-visa/dubai-golden-visa': ('fv_golden.html', _JD, None),
    'golden-visa/abu-dhabi-golden-visa': ('fv_adgolden.html', _JD, None),
    'golden-visa/rak-golden-visa': ('fv_rakgolden.html', _JD, None),
    'services/domestic-worker-visa-uae': ('fv_maid.html', _JD, None),
    'services/newborn-baby-visa-uae': ('fv_newborn.html', _JD, None),
    'services/dependent-and-family-visas': ('fv_family.html', _JD, None),
    'services/uae-residence-visa': ('fv_residence.html', _JD, None),
    'services/freelancer-visa-uae': ('fv_freelance.html', _JD, None),
    'services/involuntary-loss-of-employment-iloe': ('fv_iloe.html', _JD, None),
    'services/website-design': ('webdesign.html', _JD, None),
    'services/ejari-registration-uae': ('ejari.html', _JD, None),
    'business-setup/company-legal-structures-dubai': ('legalstruct.html', _JD, None),
    'services/establishment-card-services': ('estcard.html', _JD, None),
    'business-setup/dubai-unified-licence': ('dul.html', _JD, None),
    'services/virtual-office-uae': ('voffice.html', _JD, None),
    'business-setup/foreign-ownership-restrictions-list': ('foreignown.html', _JD, None),
    'services/hr-payroll-admin': ('hrpayroll.html', _JD, None),
    'services/media-marketing': ('media.html', _JD, None),
    'business-setup/mainland-vs-free-zone': ('mvfz.html', _JD, None),
    'services/local-sponsor-uae': ('localsponsor.html', _JD, None),
    'services/uae-tourist-visa-extension': ('tvext.html', _JD, None),
    'services/tourist-visa-uae': ('tourist.html', _JD, None),
    'services/saudi-one-year-visa': ('saudi1y.html', _JD, ('Travel Visas', '/services/tourist-visa-uae/')),
    'services/saudi-90-day-visa': ('saudi90.html', _JD, ('Travel Visas', '/services/tourist-visa-uae/')),
    'services/48-hour-transit-visa-uae': ('transit48.html', _JD, ('Travel Visas', '/services/tourist-visa-uae/')),
    'services/96-hour-transit-visa-uae': ('transit96.html', _JD, ('Travel Visas', '/services/tourist-visa-uae/')),
    'services/60-day-tourist-visa-single-entry': ('tv60s.html', _JD, ('Travel Visas', '/services/tourist-visa-uae/')),
    'services/60-day-tourist-visa-multiple-entry': ('tv60m.html', _JD, ('Travel Visas', '/services/tourist-visa-uae/')),
    'services/30-day-tourist-visa-single-entry': ('tv30s.html', _JD, ('Travel Visas', '/services/tourist-visa-uae/')),
    'services/30-day-tourist-visa-multiple-entry': ('tv30m.html', _JD, ('Travel Visas', '/services/tourist-visa-uae/')),
    'services/dubai-visa-types': ('visatypes.html', _JD, ('Travel Visas', '/services/tourist-visa-uae/')),
    'medical-emirates-id-centres': ('fv_centres.html', _JD, ('Visas & Immigration', '/services/visa-services/')),
}
# free zones directory (index, compare, 7 emirates, 47 zones), generated from the client's set by prep
import json as _json
for _k, (_f, _c) in _json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fz_ports.json'))).items():
    SVC[_k] = (_f, _JD, tuple(_c))
# blog posts rebuilt as service pages: service body class, no date / author / reading time, service crumbs
SVC_FROM_BLOG = {'check-uae-golden-visa-eligibility-online': ('Golden Visa', '/golden-visa/', 'Eligibility Check')}
for _k, (_f, _keep, _crumb) in SVC.items():
    PORTS[_k] = (_f, _crumb is not None, _crumb)
LINKS = {'/services/investor-visa/': '/services/investor-and-partner-visa/', '/business-setup/e-trader-license-dubai-guide-2026/': '/e-trader-license-dubai-guide-2026/', 'dubai-travel-guide.html': '/dubai-travel-guide/', 'dubai-things-to-do.html': '/dubai-travel-guide/things-to-do/', 'dubai-plan-your-trip.html': '/dubai-travel-guide/plan-your-trip/'}


def _txt(h):
    return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', h))).strip()


def _element(s, start):
    """the whole element that starts at s[start] ('<tag ...'), matched by depth"""
    tag = re.match(r'<([a-zA-Z0-9]+)', s[start:]).group(1)
    depth, i = 0, start
    rx = re.compile(r'<(/?)%s\b[^>]*>' % tag, re.I)
    for m in rx.finditer(s, start):
        if m.group(0).endswith('/>'):
            continue
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return s[start:m.end()]
    return s[start:]


def _balance(h):
    """drop closing tags left over from a wrapper that held the client's hero, and close anything left open,
    so the client's sections stay inside their own root (and the page around them stays whole)"""
    out, stack, pos = [], [], 0
    for m in re.finditer(r'<(/?)(div|section|header|footer|main|nav|article|aside|form|fieldset|details|ul|ol|table)\b[^>]*?(/?)>', h, re.I):
        tag = m.group(2).lower()
        if m.group(3):
            continue
        if m.group(1):
            if tag in stack:
                while stack and stack[-1] != tag:
                    stack.pop()
                stack.pop()
            else:
                out.append(h[pos:m.start()]); pos = m.end()
                continue
        else:
            stack.append(tag)
    out.append(h[pos:])
    return ''.join(out) + ''.join('</%s>' % t for t in reversed(stack))


# client colours -> site colours (dark, red, soft backgrounds, borders, muted text)
_COLOURS = [
    (('#13203a',), '#141012'), (('#263d60', '#263957', '#35476a', '#263c60', '#30466a'), '#2a1519'),
    (('#b8141b',), '#EB2433'),
    (('#d7b36c', '#d6b36c', '#e5c67d', '#d89a36', '#e5a947'), '#ff6b76'), (('#f4d99d', '#f5dca5'), '#ffb1b8'),
    (('#f8f5ef', '#f8fafc', '#f5f7fa', '#faf9f6'), '#FAF7F5'),
    (('#dce2ea', '#e1e3e8', '#dce1e8', '#e3e0da', '#e2ded7', '#e8e3dc', '#e1dcd3', '#d9dfe7', '#e5e1da', '#e4e8ed', '#e3e7ee', '#e8edf3', '#e9edf3'), '#f0e3e6'),
    (('#aeb9c8', '#b9c2d0', '#b8c1ce', '#aab5c4', '#c9ced6', '#c9cbd0', '#b9bdc5', '#ccd2db', '#ccd3df'), '#e3d3d6'),
    (('#526176', '#536176', '#596579', '#52627a'), '#5b4f52'), (('#d5dce7', '#dce1e8'), '#e9dfe1'),
    (('#aab9ce', '#a7b5c9', '#a7b6cb'), '#e6d5d8'), (('#8298b9', '#8193ad', '#8198b8', '#8399b5', '#526c95'), '#c79aa1'),
    (('#648f88', '#62978c'), '#8a7c80'), (('#a987ac',), '#f5a524'),
    (('#26334a',), '#2b2326'), (('#586579', '#566174'), '#5b4f52'), (('#f3f6fa',), '#FAF7F5'), (('#315d9a',), '#C4121F'), (('#edf4ff', '#fff9e9', '#f3ead8'), '#fff4f5'),
    (('#e1e7ef', '#ddd8ce', '#ded8cc', '#dedfe3'), '#f0e3e6'), (('#c8ccd4',), '#e3d3d6'), (('#304766',), '#2a1519'), (('#c18c25',), '#ff6b76'),
    (('#263b60', '#344c70'), '#2a1519'), (('#dce3ec', '#dce2eb', '#e0e6ee', '#e9eef5', '#edf1f7', '#c9c9c9'), '#f0e3e6'), (('#aab7c8', '#aeb9c9'), '#e3d3d6'),
    (('#536278',), '#5b4f52'), (('#f4f6fa',), '#FAF7F5'), (('#fff5f5', '#fff4f3', '#fff0ef'), '#fff4f5'), (('#ffb5b9', '#ffb4b7'), '#ffb1b8'), (('#e58a20', '#e68b32'), '#EB2433'),
    (('#354968', '#243858'), '#2a1519'), (('#aab6c7',), '#e3d3d6'), (('#fff4f4',), '#fff4f5'), (('#eef2f8',), '#f0e3e6'), (('#d88b23', '#e68b24'), '#EB2433'), (('#26354a',), '#2b2326'), (('#ffb8bc',), '#ffb1b8'),
    (('#e77d84',), '#ff6b76'), (('#eaf0f7', '#e8edf5'), '#f0e3e6'), (('#d38a32',), '#EB2433'),
    (('#263b5c',), '#2a1519'), (('#dce3ed', '#e9edf4', '#e1e7ef', '#b7c3d3'), '#f0e3e6'), (('#aab8c9', '#aab5c5'), '#e3d3d6'), (('#e99b35', '#e99a28', '#d99a24'), '#EB2433'), (('#dbe4f1',), '#f0e3e6'), (('#f5f7fa',), '#FAF7F5'), (('#ffb5ba',), '#ffb1b8'),
    (('#263b59', '#304664', '#243653'), '#2a1519'), (('#fff3f3', '#fff7e5'), '#fff4f5'), (('#e69b34', '#e79b36'), '#EB2433'), (('#9aaec8',), '#c79aa1'), (('#aab0b8',), '#e3d3d6'), (('#d5dce8',), '#f0e3e6'), (('#a20e18',), '#C4121F'), (('#ffb4b8',), '#ffb1b8'),
    (('#243853',), '#2a1519'), (('#671c2c',), '#4a3f43'), (('#fff8eb',), '#fff4f5'), (('#c6a36a',), '#ff6b76'), (('#e2e8f0',), '#f0e3e6'), (('#d18b26',), '#EB2433'),
    (('#301c2b', '#233450'), '#2a1519'),
    (('#243955', '#304766', '#3d465a', '#351820'), '#2a1519'), (('#c5a36a', '#e6c88b', '#b99757'), '#ff6b76'), (('#eee7db',), '#FAF7F5'),
    (('#101a2c', '#233753', '#324b73'), '#2a1519'), (('#879bb8', '#9eafc6', '#a8b9ce', '#bac4d2'), '#c79aa1'), (('#d1daea', '#d9dfe8', '#dce1e9', '#dce5f0', '#e0e5ed'), '#f0e3e6'), (('#e59c91', '#ff8e92', '#ff9da0', '#ffd5b5'), '#ffb1b8'), (('#e94a50',), '#EB2433'), (('#f2f5fa', '#f3f5f9'), '#FAF7F5'),
    (('#18243a',), '#141012'), (('#263c59', '#29354d', '#302038', '#321b2b', '#3a1418', '#40516a'), '#2a1519'), (('#651c2a', '#861820'), '#4a3f43'), (('#aeb8c8', '#aab6c6', '#b9bec7'), '#e3d3d6'), (('#b58b40', '#b88730', '#c59a4c'), '#EB2433'), (('#dce0e8', '#dce2ea', '#dce2eb'), '#f0e3e6'), (('#e5e7eb',), '#f0e3e6'), (('#f5f6f9',), '#FAF7F5'), (('#fff8e8', '#fff9ed', '#fffaf0'), '#fff4f5'),
]


def _recolour(t):
    for olds, new in _COLOURS:
        for o in olds:
            t = re.sub(re.escape(o) + r'(?![0-9a-fA-F])', new, t, flags=re.I)
    return t


_cache = {}
V = '0'


def parse(key):
    if key in _cache:
        return _cache[key]
    f = PORTS[key][0]
    src = open(os.path.join(DIR, f), encoding='utf-8').read()
    for a, b in LINKS.items():
        src = src.replace('href="%s"' % a, 'href="%s"' % b)
    m = re.search(r'<main id="([^"]+)"[^>]*>(.*)</main>', src, re.S)
    root, inner = m.group(1), m.group(2)
    scripts = ''.join(re.findall(r'<script>(.*?)</script>', src, re.S))
    title = _txt(re.search(r'<title>(.*?)</title>', src, re.S).group(1))
    desc = re.search(r'<meta name="description" content="([^"]*)"', src)
    desc = H.unescape(desc.group(1)) if desc else ''
    hm = re.search(r'<(section|header|div)\b[^>]*class="[^"]*\bhero\b[^"]*"', inner)
    if not hm and key in SVC:
        # no "hero" class: the first top-level block that holds the h1
        hm = next(mm for mm in re.finditer(r'<(section|header|div)\b[^>]*>', inner) if '<h1' in _element(inner, mm.start()))
    hero = _element(inner, hm.start())
    rest = inner[hm.start() + len(hero):]
    h1 = re.search(r'<h1[^>]*>(.*?)</h1>', hero, re.S).group(1)
    h1 = re.sub(r'<br\s*/?>', ' ', h1)
    h1 = re.sub(r'<span[^>]*>(.*?)</span>', r'<em>\1</em>', h1, flags=re.S)
    if '<em>' not in h1:
        w = _txt(h1).split(' ')
        h1 = H.escape(' '.join(w[:-2])) + ' <em>' + H.escape(' '.join(w[-2:])) + '</em>' if len(w) > 3 else H.escape(_txt(h1))
    after = hero[hero.find('</h1>'):]
    lead = re.search(r'<p\b[^>]*>(.*?)</p>', after, re.S)
    lead = _txt(lead.group(1)) if lead else ''
    btn = next(((a, _txt(t)) for a, t in re.findall(r'<a\b[^>]*href="([#/][^"]*)"[^>]*>(.*?)</a>', after, re.S)), None)
    # the page's own contents bar becomes a row of chips
    if key not in SVC:
        rest = re.sub(r'^\s*<(nav|div)\b([^>]*)>', lambda mm: '<%s%s data-hpnav>' % (mm.group(1), mm.group(2)), rest, count=1) if re.match(r'\s*<(nav|div class="wrap nav")', rest) else rest
    rest = rest.replace('https://preview.brightlinkconsulting.ae/', '/')
    if key in SVC:
        rest = re.sub(r'<script\b[^>]*>.*?</script>', '', rest, flags=re.S)  # they run once, from the page script below
        rest = _balance(rest)
        # the application status / tracking framework belongs to the client portal, not to the public page
        pos = 0
        while True:
            mm = re.compile(r'<section\b[^>]*>').search(rest, pos)
            if not mm:
                break
            pos = mm.end()
            el = _element(rest, mm.start())
            h2 = re.search(r'<h2[^>]*>(.*?)</h2>', el, re.S)
            if h2 and (re.search(r'status framework|tracking status|application tracking|application status|track(?:ing)? your application|CRM status|status journey|statuses', _txt(h2.group(1)), re.I) or re.search(r'Proposed CRM|not live tracking|future portal integration|Proposed workflow, not live|no live tracking', _txt(el), re.I) and re.search(r'status|track|workflow', _txt(h2.group(1)), re.I)):
                rest = rest[:mm.start()] + rest[mm.start() + len(el):]
                pos = mm.start()
                sid = re.search(r'\bid="([^"]+)"', mm.group(0))
                if sid:
                    rest = re.sub(r'<a\b[^>]*href="#%s"[^>]*>.*?</a>' % re.escape(sid.group(1)), '', rest, flags=re.S)
        # the warning line under a form ("Do not submit passport numbers...") is not shown
        rest = re.sub(r'<(p|small|aside)\b[^>]*>(?:(?!</\1>).){0,40}Do not (?:send|submit|enter|include|share) (?:passport numbers|confidential|sensitive)(?:(?!</\1>).)*</\1>', '', rest, flags=re.S | re.I)
        rest = re.sub(r'(</form>)\s*<(aside|p|small|div)\b[^>]*>(?:(?!</\2>).)*?(?:passport number|confidential|authentication code|Do not (?:enter|submit|include|send|share)|nothing is (?:sent|stored)|not stored by this page)(?:(?!</\2>).)*</\2>', r'\1', rest, flags=re.S | re.I)
        # status chains ("Enquiry received → Documents under review → ...") and exception status lists belong to the portal
        rest = re.sub(r'<(p|div|small)\b[^>]*>(?:[^<]|<(?!/?(?:a|div|p|section)\b)[^>]*>)*?(?:→(?:[^<]|<(?!/?(?:a|div|p|section)\b)[^>]*>)*?){5,}</\1>', '', rest)
        # "I agree to send these details via WhatsApp" ticks: the site's own policy box is the only consent; keep a hidden ticked input so the page script still validates
        def _wa_ok(mm):
            inp = re.search(r'<input\b[^>]*>', mm.group(0))
            if not inp: return ''
            t = re.sub(r'\s(required|hidden)(=""|="[^"]*")?', '', inp.group(0))
            return t.replace('<input', '<input hidden checked', 1)
        rest = re.sub(r'<label\b[^>]*>(?:(?!</label>).){0,300}?I agree to (?:send|share)(?:(?!</label>).){0,220}?WhatsApp(?:(?!</label>).){0,200}?</label>', _wa_ok, rest, flags=re.S | re.I)
        rest = re.sub(r'<(p|div|small)\b[^>]*>\s*(?:<[^>]+>)*\s*Exception statuses(?:(?!</\1>).)*</\1>', '', rest, flags=re.S | re.I)
        # FAQ answers about the proposed status framework go with it
        rest = re.sub(r'<details>(?:(?!</details>).)*?(?:status framework|live tracking|track online)(?:(?!</details>).)*</details>', '', rest, flags=re.S | re.I)
        # plain disclaimer lines ("Illustrative scenarios...", "These are ... estimates...") read as notes
        # options without a value take their English text as value, so the page script still works when the text is translated
        rest = re.sub(r'<option(?![^>]*\bvalue=)([^>]*)>([^<]*)</option>', lambda m: '<option value="%s"%s>%s</option>' % (H.escape(H.unescape(m.group(2).strip()), quote=True), m.group(1), m.group(2)), rest)
        rest = re.sub(r'<p>(?=(?:Illustrative|These are|This is an|Published|Do not|No documents|No data|Enter confirmed|Enter quoted|Requirements vary|Requirements and|Brightlink is an independent|Independent consultancy|Not a live|Suggested|Government references|Sources consulted|Guidance reviewed|Opens WhatsApp|Appointment and result|Attestation verifies|Confirm the visa|Preliminary|Planning estimate|Illustrative)\b)', '<p class="note">', rest)
        rest = re.sub(r'<small>(?=(?:Illustrative|Independent consultancy|Brightlink is an independent|Government references|Guidance reviewed|Suggested|Do not|Assumes)\b)', '<small class="note">', rest)
        # a section that shares its id with a field or list: the page script means the field, so the section is renamed
        ids = re.findall(r'\bid="([^"]+)"', rest)
        for i in sorted({x for x in ids if ids.count(x) > 1}):
            if re.search(r'<section\b[^>]*\bid="%s"' % re.escape(i), rest):
                rest = re.sub(r'(<section\b[^>]*\bid=")%s(")' % re.escape(i), r'\g<1>%s-sec\2' % i, rest, count=1)
                rest = rest.replace('href="#%s"' % i, 'href="#%s-sec"' % i)
    css = ''
    if key in SVC:
        # the client's own layout is kept as it is: only the colours and the font become the site's
        css = ''.join(re.findall(r'<style[^>]*>(.*?)</style>', src, re.S))
        css = re.sub(r'(^|})\s*(?:html|body)\b[^{}]*\{[^{}]*\}', r'\1', css)
        css = re.sub(r'position:\s*sticky;\s*top:\s*0\b', 'position:sticky;top:84px', css)
        css = re.sub(r'(system-ui,\s*sans-serif|Georgia,\s*serif|Arial,\s*sans-serif)', 'Geist,system-ui,sans-serif', css)
        css = re.sub(r'(font:\s*\d+\s+\d+px)\s+system-ui\b', r'\1 Geist,system-ui', css)
        css += ('#%(r)s{font-family:Geist,system-ui,sans-serif;-webkit-font-smoothing:antialiased}#%(r)s [hidden]{display:none!important}'
                '#%(r)s h1,#%(r)s h2,#%(r)s h3,#%(r)s h4{font-family:inherit;letter-spacing:-.01em}#%(r)s em{font-style:normal}') % {'r': root}
        css, rest, scripts = (_recolour(x) for x in (css, rest, scripts))
    if key in SVC:
        # functions the page's own buttons call (onclick="...") were global in the client's file: keep them reachable
        called = set(re.findall(r'\b([A-Za-z_$][\w$]*)\(', ' '.join(re.findall(r'\son[a-z]+="([^"]*)"', rest))))
        names = [n for n in sorted(called) if re.search(r'(?:function\s+%s\s*\(|(?:const|let|var)\s+%s\s*=)' % (re.escape(n), re.escape(n)), scripts) and 'window.%s=' % n not in scripts]
        scripts += ''.join('\ntry{window.%s=%s}catch(e){}' % (n, n) for n in names)
    scripts = scripts.replace('document.getElementById(', '__hpG(')
    # helpers like $=id=>r.querySelector('#'+id): an element the page no longer has must not stop the script
    scripts = re.sub(r"\b(\w+)\.querySelector\((['\"])#\2\+(\w+)\)", lambda m: "(%s.querySelector(%s#%s+%s)||document.createElement('div'))" % (m.group(1), m.group(2), m.group(2), m.group(3)), scripts)
    js = ('<script class="hp-js">(function(){var __hpR=document.getElementById(%r);function __hpG(i){return (__hpR&&__hpR.querySelector("#"+CSS.escape(i)))||document.getElementById(i)||document.createElement("div")}\n%s\n})();</script>'
          % (root, scripts))
    keep = (' data-keep="%s"' % SVC[key][1]) if key in SVC else (' data-keep="jr dash"' if key in SERVICE_LIKE_STEPS else '')
    if key in SVC:
        body = '<section class="hpx-sec" data-mounted="1"><style>%s</style><div id="%s" class="hpx hpx-%s"%s>%s</div></section>' % (css, root, re.sub(r'[^a-z]', '', f[:-5]), keep, rest)
    else:
        body = '<section class="hp-sec" data-mounted="1"><div id="%s" class="hp-root hp-%s"%s>%s</div></section>' % (root, re.sub(r'[^a-z]', '', f[:-5]), keep, rest)
    out = {'root': root, 'title': title, 'desc': desc, 'h1': h1, 'lead': lead, 'btn': btn, 'body': body, 'js': js}
    _cache[key] = out
    return out


def custom_pages():
    """new pages for build.py's CUSTOM_PAGES"""
    out = []
    for key, (f, new, crumb) in PORTS.items():
        if not new:
            continue
        p = parse(key)
        name = re.sub(r'\s*\|.*$', '', p['title'])
        name = re.sub(r'\s+in Dubai$', '', name)
        out.append({'path': '/%s/' % key, 'crumb': crumb, 'title': name, 'seo_title': re.sub(r'\s*\|\s*Brightlink\s*$', '', p['title']),
                    'desc': p['desc'], 'lead': p['lead'], 'chips': [], 'blocks': [('raw', 'hp')]})
    return out


def apply(path, html):
    """put the client's page into a built page: hero text and button, content, script"""
    key = path.strip('/')
    if key not in PORTS or 'class="hp-sec"' in html:
        return html
    p = parse(key)
    hs = html.find('<section class="hx blc-hero')
    if hs < 0:
        return html
    hero = _element(html, hs)
    he = hs + len(hero)
    ends = [i for i in (html.find(t, he) for t in ('<section class="blc-dir blc-rel"', '<section class="rv-sec', '<section class="blc-cta-s"')) if i > 0]
    if not ends:
        return html
    if key in SVC:
        # the hero is left exactly as it was; only the body below it changes
        if key in SVC_FROM_BLOG:
            parent, href, name = SVC_FROM_BLOG[key]
            h2 = hero
            for cls in ('blc-post-meta', 'hx-img'):
                i = h2.find('<div class="%s' % cls)
                if i > 0:
                    h2 = h2[:i] + h2[i + len(_element(h2, i)):]
            i = h2.find('<div class="blc-crumbs"')
            if i > 0:
                el = _element(h2, i)
                h2 = h2[:i] + re.sub(r'(<div class="blc-crumbs"[^>]*>).*(</div>)$', lambda m: m.group(1) + '<a href="/" class="bl-flink">Home</a><span>/</span><a href="%s" class="bl-flink">%s</a><span>/</span><span style="color: #ff6b76">%s</span>' % (href, parent, name) + m.group(2), el, flags=re.S) + h2[i + len(el):]
            html = re.sub(r'(<body[^>]*class="[^"]*)\bb-art b-posts\b', r'\1b-svc', html[:hs] + h2 + html[he:], count=1)
            he = html.find(h2) + len(h2)
            ends = [i for i in (html.find(t, he) for t in ('<section class="blc-dir blc-rel"', '<section class="rv-sec', '<section class="blc-cta-s"')) if i > 0]
        html = html[:he] + p['body'] + html[min(ends):]
        # the site's theme for these pages: bands, boxes, cards, timelines, tables, forms, 3D icons
        html = html.replace('</head>', '<link rel="stylesheet" href="/blc/hpx-theme.css?v=%s"></head>' % V, 1)
        return html.replace('</body>', p['js'] + '<script src="/blc/blc-hp.js?v=%s" defer></script><script src="/blc/hpx-theme.js?v=%s" defer></script></body>' % (V, V), 1)
    new_hero = re.sub(r'(<h1 class="blc-h1"[^>]*>).*?(</h1>)', lambda m: m.group(1) + p['h1'] + m.group(2), hero, count=1, flags=re.S)
    btns = '<div class="blc-btns">%s<a class="blc-btn blc-btn-2" href="https://wa.me/971566556645" target="_blank" rel="noopener">Talk to an advisor</a></div>' % (
        ('<a class="blc-btn" href="%s">%s %s</a>' % (p['btn'][0], H.escape(p['btn'][1].rstrip(' →')), '↓' if p['btn'][0].startswith('#') else '→')) if p['btn'] else '')
    if '<div class="blc-btns">' in new_hero:
        bi = new_hero.find('<div class="blc-btns">')
        new_hero = new_hero[:bi] + btns + new_hero[bi + len(_element(new_hero, bi)):]
    lead_rx = re.compile(r'(<div class="blc-hero-lead">(?:<div class="blc-hero-lead">)?<p>).*?(</p>)', re.S)
    if lead_rx.search(new_hero):
        new_hero = lead_rx.sub(lambda m: m.group(1) + H.escape(p['lead']) + m.group(2), new_hero, count=1)
    elif p['lead']:
        bi = new_hero.find('<div class="blc-btns">')
        if bi > 0:
            new_hero = new_hero[:bi] + '<p class="hp-lead">%s</p>' % H.escape(p['lead']) + new_hero[bi:]
    if '<div class="blc-btns">' not in new_hero:
        li = new_hero.find('</p>', new_hero.find('blc-hero-lead'))
        if li > 0:
            new_hero = new_hero[:li + 4] + btns + new_hero[li + 4:]
    if key in SERVICE_LIKE:
        new_hero = _as_service(key, new_hero, p, btns)
    body = re.sub(r'<option(?![^>]*\bvalue=)([^>]*)>([^<]*)</option>', lambda m: '<option value="%s"%s>%s</option>' % (H.escape(H.unescape(m.group(2).strip()), quote=True), m.group(1), m.group(2)), p['body'])
    html = html[:hs] + new_hero + body + html[min(ends):]
    if key in SERVICE_LIKE:
        html = re.sub(r'(<body[^>]*class="[^"]*)\bb-art b-posts\b', r'\1b-svc', html, count=1)
        html = html.replace('</body>', '<script src="/blc/blc-hero3d.js?v=%s" defer></script></body>' % V, 1)
        html = html.replace('"@type":"BlogPosting"', '"@type":"Service"').replace('"@type": "BlogPosting"', '"@type": "Service"')
    html = html.replace('</head>', '<link rel="stylesheet" href="/blc/hpx-theme.css?v=%s"></head>' % V, 1)
    html = html.replace('</body>', p['js'] + '<script src="/blc/blc-hp.js?v=%s" defer></script><script src="/blc/hpx-theme.js?v=%s" defer></script></body>' % (V, V), 1)
    return html


# pages that came from the blog but are services: no date, reading time or author; the service crumbs and a 3D hero object
SERVICE_LIKE = {'bank-noc-for-dubai-golden-visa': ('Golden Visa', '/golden-visa/', 'Bank NOC'), 'gift-hiba-transfer-dubai': ('Invest & Relocate', '/invest-in-uae/', 'Gift / Hiba Transfer')}


# service-like pages that also show "How to apply online" and the client dashboard after their own sections
SERVICE_LIKE_STEPS = {'gift-hiba-transfer-dubai'}


def _as_service(key, hero, p, btns):
    import hero3d
    parent, href, name = SERVICE_LIKE[key]
    for cls in ('blc-post-meta', 'hx-img'):
        i = hero.find('<div class="%s' % cls)
        if i > 0:
            hero = hero[:i] + hero[i + len(_element(hero, i)):]
    i = hero.find('<div class="blc-crumbs"')
    if i > 0:
        el = _element(hero, i)
        crumbs = re.sub(r'(<div class="blc-crumbs"[^>]*>).*(</div>)$', lambda m: m.group(1) + '<a href="/" class="bl-flink">Home</a><span>/</span><a href="%s" class="bl-flink">%s</a><span>/</span><span style="color: #ff6b76">%s</span>' % (href, parent, name) + m.group(2), el, flags=re.S)
        hero = hero[:i] + crumbs + hero[i + len(el):]
    if 'class="blc-btns"' not in hero:
        i = hero.find('<div class="blc-hero-lead">')
        if i > 0:
            el = _element(hero, i)
            hero = hero[:i] + '<div class="blc-hero-lead"><p>%s</p>%s</div>' % (H.escape(p['lead']), btns) + hero[i + len(el):]
    if 'class="h3d' not in hero:
        hero = re.sub(r'<section class="hx blc-hero([^"]*)"((?:(?!>).)*)>', lambda m: '<section class="hx blc-hero%s h3-on"%s>' % (m.group(1), m.group(2)) + hero3d.hero3d('/' + key + '/'), hero, count=1)
    return hero
