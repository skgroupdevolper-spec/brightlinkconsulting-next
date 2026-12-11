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
        ('Free Zone Company', '/business-setup/free-zone-company-formation/', 'globe'), ('Work Visa', '/services/employment-visas/', '@work-visa'), ('Emirates ID & Medical', '/services/emirates-id-and-medical-typing/', 'idcard'),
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
    PIC = {'Golden Visa': 'golden-passport', 'Family Visa': 'family', 'Mainland Company': 'company', 'Free Zone Company': 'company', 'Emirates ID & Medical': 'id-card', 'Work Visa': 'work-visa'}
    def _ic(t, ic):
        return ('<img class="mm-ft-3d" src="/blc/img/%s.webp" alt="" width="40" height="40" loading="lazy">' % PIC[t]) if t in PIC else svg(ic, 20)
    tiles = ''.join('<a class="mm-ft" href="%s"><span class="mm-ft-ic%s">%s</span><span>%s</span></a>' % (h, ' has-3d' if t in PIC else '', _ic(t, ic), E(t)) for t, h, ic in FEAT)
    return ('<div class="bl-ddm mm mm-dark" data-active="%s"><div class="mm-feat"><span class="mm-cap">Featured services</span>' % active + tiles + '</div><div class="mm-in">' +
            ''
            '<aside class="mm-rail"><span class="mm-cap">Our services</span>%s<span class="mm-cap mm-cap2">Quick links</span><div class="mm-quick">%s</div></aside>'
            '<div class="mm-main">%s<div class="mm-foot"><a class="mm-chip" href="mailto:info@brightlinkconsulting.ae"><i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/></svg></i><span><small>Email</small><b>info@brightlinkconsulting.ae</b></span></a>'
            '<a class="mm-chip" href="tel:+971566556645"><i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.4-1.3a2 2 0 0 1 2.1-.4c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.7 2z"/></svg></i><span><small>Phone</small><b>+971 56 655 6645</b></span></a>'
            '<div class="mm-trust"><span class="mm-g"><svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2.1 5-4.4 6.6v5.5h7.1c4.2-3.9 6.6-9.6 6.6-16.1z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7A22 22 0 0 0 24 46z"/><path fill="#FBBC05" d="M11.8 28.2a13 13 0 0 1 0-8.4v-5.7H4.5a22 22 0 0 0 0 19.8z"/><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3A22 22 0 0 0 4.5 14.1l7.3 5.7c1.7-5.2 6.5-9 12.2-9z"/></svg></span><span><b>4.8 on Google · 46 reviews</b><small>Trusted by founders &amp; families</small></span></div></div></div>'
            '</div></div>') % (rail, quick, ''.join(panes))


# ---- the menus of the client's menu handoff, drawn in the same panel design ----
TAB_ICON = ['building', 'passport', 'document', 'receipt', 'chart', 'plane', 'star']
GROUP_ICON = {'Company Formation': 'building', 'Setup by Emirate': 'globe', 'Licence Management': 'pen', 'Business Support': 'briefcase',
              'Golden Visa': 'crown', 'Golden Visa by Emirate': 'star', 'Family & Domestic Workers': 'users', 'Residency & Work': 'calendar',
              'Visa Management': 'clock', 'ID, Medical & Insurance': 'shield', 'Shortcuts': 'arrow', 'Attestation & Legalisation': 'document',
              'Translation': 'document', 'Notary & Legal Documents': 'pen', 'Government Transactions': 'briefcase', 'Corporate Tax & VAT': 'coins',
              'Accounting': 'chart', 'Audit & Compliance': 'shield', 'Intellectual Property': 'star', 'Invest in the UAE': 'chart',
              'Property Support': 'home', 'Live & Work': 'users', 'UAE': 'plane', 'Saudi Arabia': 'plane', 'Learn': 'document', 'Tools': 'clock', 'Company': 'users', 'Explore Dubai': 'globe'}


# featured tiles of each menu (label, page, 3D picture or icon)
FEAT2 = [
    [('Mainland Company', '/business-setup/mainland-company-formation-in-uae/', '@mm-mainland-company'), ('Free Zone Company', '/business-setup/free-zone-company-formation/', '@mm-free-zone-company'),
     ('Offshore Company', '/business-setup/offshore-company-formation-in-uae/', '@mm-offshore-company'), ('Licence Renewal', '/services/trade-license-renewal/', '@mm-licence-renewal'),
     ('Bank Account', '/services/corporate-bank-account-opening-uae/', '@mm-bank-account'), ('Office Setup', '/services/office-space-solutions/', '@mm-office-setup'),
     ('Unified Licence', '/business-setup/dubai-unified-licence/', '@mm-unified-licence'), ('Setup Cost Planner', '/business-setup-cost-calculator-dubai/', '@mm-setup-cost-planner')],
    [('Golden Visa', '/golden-visa/', '@golden-passport'), ('Family Visa', '/services/dependent-and-family-visas/', '@family'), ('Newborn Visa', '/newborn-baby-visa-in-the-uae-complete-guide-for-2025/', '@newborn'),
     ('Maid Visa', '/services/domestic-worker-visa-uae/', '@maid'), ('Emirates ID & Medical', '/services/emirates-id-and-medical-typing/', '@id-card'), ('Work Visa', '/services/employment-visas/', '@work-visa'),
     ('Investor Visa', '/services/investor-and-partner-visa/', '@investor-visa'), ('Visa Cost Calculator', '/golden-visa-cost-calculator/', '@cost-calc')],
    [('MOFA Attestation', '/services/embassy-and-mofa-attestation-uae/', '@mm-mofa-attestation'), ('Marriage & Birth', '/services/marriage-and-birth-certificate-attestation/', '@mm-marriage-birth'),
     ('Educational', '/services/educational-document-attestation/', '@mm-educational'), ('Legal Translation', '/services/legal-translation-dubai/', '@mm-legal-translation'),
     ('Power of Attorney', '/services/poa-services-uae/', '@mm-power-of-attorney'), ('Notary', '/services/notary-public-court-attestation-services-uae/', '@mm-notary-services'),
     ('PRO Services', '/services/pro-services-in-dubai/', '@mm-pro-services'), ('Document Clearing', '/services/document-clearance-and-government-liaison/', '@mm-document-clearing')],
    [('Corporate Tax', '/services/corporate-tax-registration-in-uae/', '@mm-corporate-tax'), ('VAT Registration', '/services/vat-registration-de-registration-uae/', '@mm-vat-registration'),
     ('VAT Returns', '/services/vat-return-filing-uae/', '@mm-vat-returns'), ('Accounting', '/services/accounting-bookkeeping-uae/', '@mm-accounting'),
     ('Audit', '/services/audit-services-uae/', '@mm-audit'), ('AML Compliance', '/services/aml-compliance-uae/', '@mm-aml-compliance'),
     ('Trademark', '/services/trademark-registration-in-uae/', '@mm-trademark'), ('Tax Residency', '/services/tax-residency-certificate-trc-uae/', '@mm-tax-residency')],
    [('Why the UAE', '/invest-in-uae/', '@mm-why-the-uae'), ('How to Invest', '/how-to-invest-in-uae/', '@mm-how-to-invest'), ('Top Business Sectors', '/the-top-business-sectors-thriving-in-the-uae-opportunities-for-entrepreneurs/', '@mm-top-business-sectors'),
     ('Property Valuation', '/property-valuation-golden-visa-uae/', '@mm-property-valuation'), ('Gift Transfer', '/gift-hiba-transfer-dubai/', '@mm-gift-transfer'), ('Bank NOC', '/bank-noc-for-dubai-golden-visa/', '@mm-bank-noc'),
     ('Personal Bank Account', '/services/bank-account-opening-in-uae/', '@mm-personal-bank-account'), ('Work Remotely', '/services/virtual-work-visa-uae/', '@mm-work-remotely')],
    [('UAE Tourist Visa', '/services/tourist-visa-uae/', '@mm-uae-tourist-visa'), ('UAE Visa Types', 'https://dubaivisaportal.ae/visa-types', '@mm-uae-visa-types'),
     ('30-Day Tourist Visa', 'https://dubaivisaportal.ae/visa/30-day-single-entry-tourist-visa', '@mm-30-day-tourist-visa'), ('60-Day Tourist Visa', 'https://dubaivisaportal.ae/visa/60-day-single-entry-tourist-visa', '@mm-60-day-tourist-visa'),
     ('48-Hour Transit', 'https://dubaivisaportal.ae/visa/48-hour-transit-visa', '@mm-48-hour-transit'), ('96-Hour Transit', 'https://dubaivisaportal.ae/visa/96-hour-transit-visa', '@mm-96-hour-transit'),
     ('Saudi 1-Year Visa', 'https://visit-saudi.ae/visa/one-year-multiple', '@mm-saudi-1-year-visa'), ('Saudi 90-Day Visa', 'https://visit-saudi.ae/visa/ninety-day-multiple', '@mm-saudi-90-day-visa')],
    [('Blog', '/articles/', '@mm-res-blog'), ('FAQs', '/faq/', '@mm-res-faqs'), ('Glossary', '/glossary/', '@mm-res-glossary'), ('Resources', '/resources/', '@mm-res-resources'),
     ('Visa Cost Calculator', '/golden-visa-cost-calculator/', '@mm-res-cost-calc'), ('Eligibility Check', '/check-uae-golden-visa-eligibility-online/', '@mm-res-eligibility'),
     ('Check Visa Validity', '/check-visa-validity/', '@mm-res-visa-validity'), ('Track Application', '/portal/', '@mm-res-track')],
]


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
                     '<div class="mm-card" data-card="%s"><span class="mm-card-k">%s %s</span><b class="mm-card-t">%s</b><p>%s</p>'
                     '<a class="mm-card-btn" href="%s"%s>%s %s</a><a class="mm-card-all" href="%s">View all %s</a></div></div>' % (
                         ' on' if i == active else '', i, cols, E(label), svg('shield', 13), E(k), E(t), E(x), E(bh), ext(bh), E(b), svg('arrow', 16), E(href), E(label)))
    def tile(t, h, ic):
        pic = ic.startswith('@')
        img = ('<img class="mm-ft-3d" src="/blc/img/%s.webp" alt="" width="40" height="40" loading="lazy">' % ic[1:]) if pic else svg(ic, 20)
        return '<a class="mm-ft" href="%s"%s><span class="mm-ft-ic%s">%s</span><span class="mm-ft-t">%s</span></a>' % (E(h), ext(h), ' has-3d' if pic else '', img, E(t))
    tiles = ''.join('<div class="mm-fts" data-feat="m%d"%s>%s</div>' % (i, '' if i == active else ' hidden', ''.join(tile(*x) for x in row)) for i, row in enumerate(FEAT2))
    return ('<div class="bl-ddm mm mm-dark mm2" data-active="m%d"><div class="mm-feat"><span class="mm-cap">Featured services</span>' % active + tiles + '</div><div class="mm-in">'
            '<aside class="mm-rail"><span class="mm-cap">Our menus</span>%s<span class="mm-cap mm-cap2">Quick links</span><div class="mm-quick">%s</div></aside>'
            '<div class="mm-main">%s<div class="mm-foot"><a class="mm-chip" href="mailto:info@brightlinkconsulting.ae"><i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/></svg></i><span><small>Email</small><b>info@brightlinkconsulting.ae</b></span></a>'
            '<a class="mm-chip" href="tel:+971566556645"><i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.4-1.3a2 2 0 0 1 2.1-.4c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.7 2z"/></svg></i><span><small>Phone</small><b>+971 56 655 6645</b></span></a>'
            '<div class="mm-trust"><span class="mm-g"><svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2.1 5-4.4 6.6v5.5h7.1c4.2-3.9 6.6-9.6 6.6-16.1z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7A22 22 0 0 0 24 46z"/><path fill="#FBBC05" d="M11.8 28.2a13 13 0 0 1 0-8.4v-5.7H4.5a22 22 0 0 0 0 19.8z"/><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3A22 22 0 0 0 4.5 14.1l7.3 5.7c1.7-5.2 6.5-9 12.2-9z"/></svg></span><span><b>4.8 on Google · 46 reviews</b><small>Trusted by founders &amp; families</small></span></div></div></div>'
            '</div></div>') % (rail, quick, ''.join(panes))
