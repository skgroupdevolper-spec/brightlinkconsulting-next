"""The drop-down menus: one big panel (left: service families, middle: their pages, right: an offer card),
opened from Golden Visa, Business Setup, Services and UAE Visas with the matching family shown first."""
import html as H

from icons import svg

E = H.escape

TABS = [
    ('golden', 'Golden Visa', 'crown', [
        ('10-year residency', 'crown', [
            ('Dubai Golden Visa', '/golden-visa/dubai-golden-visa/', 'Popular'),
            ('Property Golden Visa', '/golden-visa/property-golden-visa/', ''),
            ('Abu Dhabi Golden Visa', '/golden-visa/abu-dhabi-golden-visa/', ''),
            ('RAK Golden Visa', '/golden-visa/rak-golden-visa/', ''),
        ]),
        ('Other routes', 'star', [
            ('Skilled Professionals', '/uae-golden-visa-for-skilled-professionals/', ''),
            ('Entrepreneurs', '/golden-visa-uae-for-entrepreneurs/', ''),
            ('Outstanding Students', '/golden-visa-for-outstanding-students-and-graduates/', ''),
            ('Dependents & Family', '/uae-golden-visa-for-dependents/', ''),
        ]),
        ('5 & 2 year visas', 'clock', [
            ('Retirement Visa 5 Years', '/golden-visa/five-year-retirement-visa/', ''),
            ('Property Investor 2 Years', '/golden-visa/property-investor-visa/', ''),
            ('Golden Visa Cost Calculator', '/golden-visa-cost-calculator/', ''),
        ]),
    ], ('Free check', 'Am I eligible for a Golden Visa?', 'Answer a few questions about property, salary or talent — we tell you which route fits and what it costs.', ('10', 'Years'), ('0', 'Sponsor needed'), 'Check my eligibility', '/contact-us/')),
    ('company', 'Company Formation', 'building', [
        ('Setup services', 'home', [
            ('Mainland Licence', '/business-setup/mainland-company-formation-in-uae/', ''),
            ('Free Zone Licence', '/business-setup/free-zone-company-formation/', ''),
            ('Offshore Company Setup', '/business-setup/offshore-company-formation-in-uae/', ''),
        ]),
        ('Licence management', 'pen', [
            ('Trade Licence Renewal', '/services/trade-license-renewal/', ''),
            ('Trade Licence Amendment', '/services/trade-license-amendment-uae/', 'New'),
            ('Company Liquidation', '/services/company-liquidation-in-uae/', ''),
        ]),
        ('Business support', 'briefcase', [
            ('Business Bank Account', '/services/corporate-bank-account-opening-uae/', ''),
            ('Office Setup', '/services/office-space-solutions/', ''),
            ('Trademark, Copyright & Patents', '/services/intellectual-property-uae/', 'New'),
            ('AML & Compliance', '/services/aml-compliance-uae/', 'New'),
        ]),
    ], ('Setup cost', 'What will your company cost?', 'Pick the emirate, licence and visas — see the full price in one minute, before you speak to anyone.', ('Free', 'Estimate'), ('2 min', 'To answer'), 'Open the calculator', '/business-setup-cost-calculator-dubai/')),
    ('tax', 'Corporate Taxation', 'receipt', [
        ('Taxation services', 'coins', [
            ('Tax Registration & Returns', '/services/corporate-tax-registration-in-uae/', ''),
            ('Tax Advisory & Refund', '/services/vat-refund-tax-advisory-uae/', ''),
            ('FTA Tax Audit Support', '/services/fta-tax-audit-support/', 'New'),
            ('VAT Services', '/services/vat-registration-de-registration-uae/', 'New'),
            ('VAT Return Filing', '/services/vat-return-filing-uae/', ''),
            ('Tax Residency Certificate', '/services/tax-residency-certificate-trc-uae/', ''),
        ]),
        ('Accounting & audit', 'chart', [
            ('Accounting & Bookkeeping', '/services/accounting-bookkeeping-uae/', 'New'),
            ('Audit Services', '/services/audit-services-uae/', 'New'),
        ]),
    ], ('VAT expert', 'VAT registration & filing', 'Registration, quarterly returns and de-registration on EmaraTax, prepared and filed for you.', ('5%', 'VAT rate'), ('9%', 'Corporate tax'), 'Get VAT help', '/services/vat-registration-de-registration-uae/')),
    ('visa', 'Visa & Immigration', 'passport', [
        ('Residency & work', 'calendar', [
            ('UAE Residence Visa', '/services/uae-residence-visa/', ''),
            ('UAE Golden Visa', '/golden-visa/', 'Popular'),
            ('Work Permit', '/services/employment-visas/', ''),
            ('Visa Cancellation', '/services/visa-renewal-and-cancellation/', ''),
        ]),
        ('Legalisation', 'document', [
            ('MOFA & Embassy Attestation', '/services/embassy-and-mofa-attestation-uae/', ''),
            ('Notary & Power of Attorney', '/services/poa-services-uae/', ''),
            ('Document Clearing', '/services/document-clearance-and-government-liaison/', ''),
            ('Legal Translation', '/services/legal-translation-dubai/', ''),
        ]),
        ('ID & medical', 'users', [
            ('Emirates ID Application', '/services/emirates-id-and-medical-typing/', ''),
            ('Medical Fitness Test', '/services/medical-fitness-test-uae/', ''),
        ]),
    ], ('Visa check', 'Not sure which visa fits you?', 'Tell us your nationality and plans — an advisor replies with the right visa, the papers and the real cost.', ('Same day', 'Reply'), ('21', 'Languages'), 'Ask an advisor', '/contact-us/')),
]
FEAT = [('Golden Visa', '/golden-visa/', 'crown'), ('Family Visa', '/services/dependent-and-family-visas/', 'family'), ('Mainland Company', '/business-setup/mainland-company-formation-in-uae/', 'building'),
        ('Free Zone Company', '/business-setup/free-zone-company-formation/', 'globe'), ('Work Visa', '/services/employment-visas/', 'briefcase'), ('Emirates ID & Medical', '/services/emirates-id-and-medical-typing/', 'idcard'),
        ('Attestation', '/services/embassy-and-mofa-attestation-uae/', 'stamp'), ('VAT & Tax', '/services/vat-registration-de-registration-uae/', 'receipt')]
QUICK = [('Home', '/'), ('About us', '/about-us/'), ('Contact', '/contact-us/'), ('Insights', '/articles/'), ('Glossary', '/glossary/'), ('Sitemap', '/sitemap/')]


def panel(active):
    rail = ''.join(
        '<button type="button" class="mm-tab%s" data-tab="%s"><span class="mm-tab-ic">%s</span><span>%s</span></button>' % (' on' if k == active else '', k, svg(ic, 18), E(n))
        for k, n, ic, _, _ in TABS)
    quick = ''.join('<a href="%s">%s</a>' % (h, E(t)) for t, h in QUICK)
    panes = []
    for k, n, ic, groups, card in TABS:
        cols = ''.join(
            '<div class="mm-col"><div class="mm-gh"><span class="mm-gi">%s</span>%s</div>%s</div>' % (
                svg(gi, 15), E(g), ''.join('<a href="%s" class="mm-link"><span>%s</span>%s</a>' % (h, E(t), ('<i class="mm-badge">%s</i>' % E(b)) if b else '') for t, h, b in items))
            for g, gi, items in groups)
        kick, title, text, s1, s2, btn, href = card
        panes.append(
            '<div class="mm-pane%s" data-pane="%s"><div class="mm-cols">%s</div>'
            '<div class="mm-card"><span class="mm-card-k">%s %s</span><b class="mm-card-t">%s</b><p>%s</p>'
            '<div class="mm-stats"><div><b>%s</b><small>%s</small></div><div><b>%s</b><small>%s</small></div></div>'
            '<a class="mm-card-btn" href="%s">%s %s</a><small class="mm-card-f">Free consultation with a specialist</small></div></div>' % (
                ' on' if k == active else '', k, cols, svg('shield', 13), E(kick), E(title), E(text), E(s1[0]), E(s1[1]), E(s2[0]), E(s2[1]), href, E(btn), svg('arrow', 16)))
    PIC = {'Golden Visa': 'golden-passport', 'Family Visa': 'family', 'Mainland Company': 'company', 'Free Zone Company': 'company', 'Emirates ID & Medical': 'id-card'}
    def _ic(t, ic):
        return ('<img class="mm-ft-3d" src="/blc/img/%s.webp" alt="" width="40" height="40" loading="lazy">' % PIC[t]) if t in PIC else svg(ic, 20)
    tiles = ''.join('<a class="mm-ft" href="%s"><span class="mm-ft-ic%s">%s</span><span>%s</span></a>' % (h, ' has-3d' if t in PIC else '', _ic(t, ic), E(t)) for t, h, ic in FEAT)
    return ('<div class="bl-ddm mm mm-dark" data-active="%s"><div class="mm-feat"><span class="mm-cap">Featured services</span><div class="mm-fts">' % active + tiles + '</div></div><div class="mm-in">' +
            ''
            '<aside class="mm-rail"><span class="mm-cap">Our services</span>%s<span class="mm-cap mm-cap2">Quick links</span><div class="mm-quick">%s</div></aside>'
            '<div class="mm-main">%s<div class="mm-foot"><div><small>Email</small><a href="mailto:visa@brightlinkconsulting.ae">visa@brightlinkconsulting.ae</a></div>'
            '<div><small>Phone</small><a href="tel:+971566556645">+971 56 655 6645</a></div>'
            '<div class="mm-trust"><span class="mm-g">G</span><span><b>4.9 on Google</b><small>Trusted by founders &amp; families</small></span></div></div></div>'
            '</div></div>') % (rail, quick, ''.join(panes))


# ---- the menus of the client's menu handoff, drawn in the same panel design ----
TAB_ICON = ['building', 'passport', 'document', 'receipt', 'chart', 'plane', 'star']
GROUP_ICON = {'Company Formation': 'building', 'Setup by Emirate': 'globe', 'Licence Management': 'pen', 'Business Support': 'briefcase',
              'Golden Visa': 'crown', 'Golden Visa by Emirate': 'star', 'Family & Domestic Workers': 'users', 'Residency & Work': 'calendar',
              'Visa Management': 'clock', 'ID, Medical & Insurance': 'shield', 'Shortcuts': 'arrow', 'Attestation & Legalisation': 'document',
              'Translation': 'document', 'Notary & Legal Documents': 'pen', 'Government Transactions': 'briefcase', 'Corporate Tax & VAT': 'coins',
              'Accounting': 'chart', 'Audit & Compliance': 'shield', 'Intellectual Property': 'star', 'Invest in the UAE': 'chart',
              'Property Support': 'home', 'Live & Work': 'users', 'UAE': 'plane', 'Saudi Arabia': 'plane', 'Learn': 'document', 'Tools': 'clock', 'Company': 'users'}


def panel2(active):
    """the one drop-down panel for the seven handoff menus: rail of menus, their groups, an offer card"""
    import nav2
    ext = lambda h: ' target="_blank" rel="noopener"' if h.startswith('http') else ''
    rail = ''.join('<button type="button" class="mm-tab%s" data-tab="m%d"><span class="mm-tab-ic">%s</span><span>%s</span></button>' % (
        ' on' if i == active else '', i, svg(TAB_ICON[i], 18), E(m[0])) for i, m in enumerate(nav2.MENUS))
    quick = ''.join('<a href="%s">%s</a>' % (h, E(t)) for t, h in QUICK)
    panes = []
    for i, (label, href, groups, card) in enumerate(nav2.MENUS):
        cols = ''.join('<div class="mm-col"><div class="mm-gh"><span class="mm-gi">%s</span>%s</div>%s</div>' % (
            svg(GROUP_ICON.get(g, 'star'), 15), E(g), ''.join('<a href="%s" class="mm-link"%s><span>%s</span></a>' % (E(h), ext(h), E(t)) for t, h in items)) for g, items in groups)
        k, t, x, b, bh = card
        panes.append('<div class="mm-pane%s" data-pane="m%d"><div class="mm-cols">%s</div>'
                     '<div class="mm-card"><span class="mm-card-k">%s %s</span><b class="mm-card-t">%s</b><p>%s</p>'
                     '<a class="mm-card-btn" href="%s"%s>%s %s</a><a class="mm-card-all" href="%s">View all %s</a></div></div>' % (
                         ' on' if i == active else '', i, cols, svg('shield', 13), E(k), E(t), E(x), E(bh), ext(bh), E(b), svg('arrow', 16), E(href), E(label)))
    PIC = {'Golden Visa': 'golden-passport', 'Family Visa': 'family', 'Mainland Company': 'company', 'Free Zone Company': 'company', 'Emirates ID & Medical': 'id-card'}
    def _ic(t, ic):
        return ('<img class="mm-ft-3d" src="/blc/img/%s.webp" alt="" width="40" height="40" loading="lazy">' % PIC[t]) if t in PIC else svg(ic, 20)
    tiles = ''.join('<a class="mm-ft" href="%s"><span class="mm-ft-ic%s">%s</span><span>%s</span></a>' % (h, ' has-3d' if t in PIC else '', _ic(t, ic), E(t)) for t, h, ic in FEAT)
    return ('<div class="bl-ddm mm mm-dark mm2" data-active="m%d"><div class="mm-feat"><span class="mm-cap">Featured services</span><div class="mm-fts">' % active + tiles + '</div></div><div class="mm-in">'
            '<aside class="mm-rail"><span class="mm-cap">Our menus</span>%s<span class="mm-cap mm-cap2">Quick links</span><div class="mm-quick">%s</div></aside>'
            '<div class="mm-main">%s<div class="mm-foot"><div><small>Email</small><a href="mailto:visa@brightlinkconsulting.ae">visa@brightlinkconsulting.ae</a></div>'
            '<div><small>Phone</small><a href="tel:+971566556645">+971 56 655 6645</a></div>'
            '<div class="mm-trust"><span class="mm-g">G</span><span><b>4.9 on Google</b><small>Trusted by founders &amp; families</small></span></div></div></div>'
            '</div></div>') % (rail, quick, ''.join(panes))
