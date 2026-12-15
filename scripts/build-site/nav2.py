"""The header menus from the client's menu handoff (Brightlink-Website-Menu.md): seven drop-downs, utility links,
the Book a Consultation button, the phone menu with expandable sections and the footer columns.
Only pages that exist on the site (or the tested partner portals) are linked."""
import html as H
import json

E = H.escape
DVP = 'https://dubaivisaportal.ae'
KSA = 'https://visit-saudi.ae'

# (label, overview href, [(group heading, [(label, href)])], (card kicker, card title, card text, button, href))
MENUS = [
    ('Business Setup', '/business-setup/', [
        ('Company Formation', [('Mainland Company Setup', '/business-setup/mainland-company-formation-in-uae/'), ('Free Zone Company Setup', '/business-setup/free-zone-company-formation/'),
                               ('Offshore Company Setup', '/business-setup/offshore-company-formation-in-uae/'), ('Compare Setup Options', '/business-setup/mainland-vs-free-zone/'),
                               ('Company Legal Structures', '/business-setup/company-legal-structures-dubai/'),
                               ('How to Start a Business in Dubai', '/business-setup/how-to-start-a-business-in-dubai/'), ('Free Zone Setup Costs', '/business-setup/free-zone-set-up-costs/')]),
        ('Free Zones by Emirate', [('All UAE Free Zones', '/free-zones/'), ('Dubai Free Zones', '/free-zones/dubai/'), ('Abu Dhabi Free Zones', '/free-zones/abu-dhabi/'),
                                   ('Sharjah Free Zones', '/free-zones/sharjah/'), ('Ajman Free Zones', '/free-zones/ajman/'), ('Ras Al Khaimah Free Zones', '/free-zones/ras-al-khaimah/'),
                                   ('Fujairah Free Zones', '/free-zones/fujairah/'), ('Umm Al Quwain Free Zones', '/free-zones/umm-al-quwain/'), ('Compare Free Zones', '/free-zones/compare/'), ('Dubai Free Zone List', '/business-setup/dubai-free-zone-list-uae/')]),
        ('Popular Free Zones', [('DMCC', '/free-zones/dubai/dubai-multi-commodities-centre-dmcc/'), ('IFZA', '/free-zones/dubai/ifza/'), ('Meydan Free Zone', '/free-zones/dubai/meydan-free-zone/'),
                                ('JAFZA', '/free-zones/dubai/jebel-ali-free-zone-jafza/'), ('Dubai Airport Freezone (DAFZ)', '/free-zones/dubai/dubai-airport-freezone-dafz/'), ('DIFC', '/free-zones/dubai/dubai-international-financial-centre-difc/'),
                                ('Dubai Silicon Oasis', '/free-zones/dubai/dubai-silicon-oasis/'), ('Dubai South', '/free-zones/dubai/dubai-south/'), ('ADGM', '/free-zones/abu-dhabi/abu-dhabi-global-market-adgm/'),
                                ('KEZAD', '/free-zones/abu-dhabi/kezad-formerly-kizad/'), ('SAIF Zone', '/free-zones/sharjah/saif-zone/'), ('SPC Free Zone', '/free-zones/sharjah/spc-free-zone/'),
                                ('Shams (Sharjah Media City)', '/free-zones/sharjah/sharjah-media-city-shams/'), ('RAKEZ', '/free-zones/ras-al-khaimah/rakez/'), ('Ajman Free Zone', '/free-zones/ajman/ajman-free-zone/'),
                                ('Fujairah Free Zone', '/free-zones/fujairah/fujairah-free-zone/'), ('Creative City Fujairah', '/free-zones/fujairah/creative-city-fujairah/'), ('UAQ Free Trade Zone', '/free-zones/umm-al-quwain/uaq-free-trade-zone/')]),
        ('More Free Zones', [('Abu Dhabi Airports Free Zone', '/free-zones/abu-dhabi/abu-dhabi-airports-free-zone/'), ('Masdar City Free Zone', '/free-zones/abu-dhabi/masdar-city-free-zone/'), ('twofour54', '/free-zones/abu-dhabi/twofour54/'), ('Ajman Media City', '/free-zones/ajman/ajman-media-city/'), ('Dubai Auto Zone', '/free-zones/dubai/dubai-auto-zone/'), ('Dubai CommerCity', '/free-zones/dubai/dubai-commercity/'), ('Dubai Design District (d3)', '/free-zones/dubai/dubai-design-district-d3/'), ('Dubai Healthcare City', '/free-zones/dubai/dubai-healthcare-city/'), ('Dubai Humanitarian', '/free-zones/dubai/dubai-humanitarian/'), ('Dubai Industrial City', '/free-zones/dubai/dubai-industrial-city/'), ('Dubai International Academic City', '/free-zones/dubai/dubai-international-academic-city/'), ('Dubai Internet City', '/free-zones/dubai/dubai-internet-city/'), ('Dubai Knowledge Park', '/free-zones/dubai/dubai-knowledge-park/'), ('Dubai Maritime City', '/free-zones/dubai/dubai-maritime-city/'), ('Dubai Media City', '/free-zones/dubai/dubai-media-city/'), ('Dubai Outsource City', '/free-zones/dubai/dubai-outsource-city/'), ('Dubai Production City', '/free-zones/dubai/dubai-production-city/'), ('Dubai Science Park', '/free-zones/dubai/dubai-science-park/'), ('Dubai Studio City', '/free-zones/dubai/dubai-studio-city/'), ('Dubai Textile City', '/free-zones/dubai/dubai-textile-city/'), ('Dubai Wholesale City', '/free-zones/dubai/dubai-wholesale-city/'), ('Dubai World Trade Centre Free Zone', '/free-zones/dubai/dubai-world-trade-centre-free-zone/'), ('Expo City Dubai', '/free-zones/dubai/expo-city-dubai/'), ('Gold and Diamond Park', '/free-zones/dubai/gold-and-diamond-park/'), ('Trakhees (PCFC)', '/free-zones/dubai/trakhees-pcfc-jurisdiction/'), ('Innovation City', '/free-zones/ras-al-khaimah/innovation-city/'), ('Ras Al Khaimah Maritime', '/free-zones/ras-al-khaimah/ras-al-khaimah-maritime/'), ('Hamriyah Free Zone', '/free-zones/sharjah/hamriyah-free-zone/'), ('Sharjah Research & Innovation Park (SRTIP)', '/free-zones/sharjah/sharjah-research-technology-and-innovation-park/')]),
        ('Setup by Emirate', [('Dubai Mainland', '/services/dubai-mainland-company-formation/'), ('Dubai Free Zones', '/business-setup/dubai-free-zone-business-setup/'),
                              ('Abu Dhabi Mainland', '/services/business-setup-in-abu-dhabi-mainland/'), ('Sharjah Mainland', '/services/business-setup-in-sharjah-mainland/'),
                              ('Ajman Mainland', '/services/business-setup-in-ajman-mainland/'), ('Dubai Industrial Areas', '/business-setup/dubai-industrial-areas/')]),
        ('Licence Management', [('Trade Licence Renewal', '/services/trade-license-renewal/'), ('Trade Licence Amendment', '/services/trade-license-amendment-uae/'),
                                ('Company Liquidation', '/services/company-liquidation-in-uae/'), ('Establishment Card Services', '/services/establishment-card-services/'), ('Dubai Unified Licence', '/business-setup/dubai-unified-licence/'),
                                ('Foreign Ownership Rules', '/business-setup/foreign-ownership-restrictions-list/')]),
        ('Business Support', [('Corporate Bank Account Assistance', '/services/corporate-bank-account-opening-uae/'), ('Office Setup', '/services/office-space-solutions/'),
                              ('Virtual Office', '/services/virtual-office-uae/'), ('Ejari Registration', '/services/ejari-registration-uae/'), ('HR, Payroll & Admin', '/services/hr-payroll-admin/'), ('Website Design', '/services/website-design/'), ('Media & Marketing', '/services/media-marketing/'), ('Local Sponsor', '/services/local-sponsor-uae/'), ('Corporate Sponsorship', '/services/corporate-sponsorship-in-uae/'), ('Corporate Nominee Sponsorship', '/services/corporate-nominee-sponsorship-uae/')]),
    ], ('Setup cost', 'What will your company cost?', 'Pick the emirate, licence and visas and see the full price before you speak to anyone.', 'Open the cost planner', '/business-setup-cost-calculator-dubai/')),
    ('Visas & Immigration', '/services/visa-services/', [
        ('Golden Visa', [('Golden Visa Overview', '/golden-visa/'), ('Golden Residency UAE', '/golden-residency-uae/'), ('Property Investor', '/golden-visa/property-golden-visa/'), ('Golden Visa for Property Owners', '/golden-visa/property-visa/'), ('Fixed Deposit', '/golden-visa-through-fixed-term-bank-deposit/'),
                         ('Company Owner or Partner', '/golden-visa-uae-for-entrepreneurs/'), ('Skilled Professionals', '/uae-golden-visa-for-skilled-professionals/'),
                         ('Managers & Executives', '/golden-visa/managers-and-executives/'), ('Creative Talent', '/uae-cultural-creative-visa/'),
                         ('Scientists & Researchers', '/golden-visa-uae-for-scientists-and-researchers/'), ('Outstanding Students & Graduates', '/golden-visa-for-outstanding-students-and-graduates/'),
                         ('Humanitarian Pioneers', '/golden-visa-uae-for-humanitarian-pioneers/'), ('Frontline Heroes', '/golden-visa-uae-for-frontline-heroes/'),
                         ('Golden Visa Dependents', '/uae-golden-visa-for-dependents/'), ('Golden Visa for Newborns', '/services/golden-visa-for-newborns/')]),
        ('Golden Visa by Emirate', [('Dubai', '/golden-visa/dubai-golden-visa/'), ('Abu Dhabi', '/golden-visa/abu-dhabi-golden-visa/'), ('Ras Al Khaimah', '/golden-visa/rak-golden-visa/'), ('Ras Al Khaimah Property', '/golden-visa/ras-al-khaimah-property-golden-visa/')]),
        ('Family & Domestic Workers', [('Family Visa Overview', '/services/dependent-and-family-visas/'), ('Spouse Visa', '/services/spouse-visa-uae/'), ('Child Visa', '/services/child-visa-uae/'), ('Parent Visa', '/services/parent-visa-uae/'),
                                       ('Newborn Residence Visa', '/services/newborn-baby-visa-uae/'), ('Domestic Worker or Maid Visa', '/services/domestic-worker-visa-uae/')]),
        ('Residency & Work', [('UAE Residence Visa Overview', '/services/uae-residence-visa/'), ('Types of UAE Visas', '/services/types-of-visas-in-dubai-uae/'), ('2-Year Property Investor Visa', '/golden-visa/property-investor-visa/'),
                              ('Company Investor or Partner Visa', '/services/investor-and-partner-visa/'), ('5-Year Retirement Visa', '/golden-visa/five-year-retirement-visa/'),
                              ('Employment Visa', '/services/employment-visas/'), ('Work Permit Services', '/services/labor-and-immigration-services/'),
                              ('Freelance Licence & Visa', '/services/freelancer-visa-uae/'), ('Virtual Work Visa', '/services/virtual-work-visa-uae/'), ('Green Visa', '/services/green-visa-uae/'),
                              ('Blue Visa', '/services/blue-visa-uae/'), ('Silver Visa', '/services/silver-visa-uae/'), ('Student Visa', '/services/student-visa-uae/'), ('Job Seeker Visa', '/services/job-seeker-visa-uae/')]),
        ('Visa Management', [('Visa Renewal', '/services/visa-renewal-and-cancellation/'), ('Visa Cancellation', '/services/visa-cancellation-uae/'), ('Change of Status', '/services/change-of-status-uae/'),
                             ('Passport, Nationality & Personal Details Updates', '/services/passport-nationality-details-update/')]),
        ('ID, Medical & Insurance', [('Emirates ID Services', '/services/emirates-id-typing/'), ('Medical Fitness Test', '/services/medical-fitness-test-uae/'),
                                     ('VIP Medical & Emirates ID Assistance', '/services/vip-medical-emirates-id/'), ('Health Insurance Assistance', '/services/health-insurance-assistance/'),
                                     ('ILOE Insurance Assistance', '/services/involuntary-loss-of-employment-iloe/'), ('Medical & Emirates ID Centres', '/medical-emirates-id-centres/')]),
    ], ('Free check', 'Which visa fits you?', 'Tell us your plans. An advisor replies with the right visa, the documents and the real cost.', 'Check my eligibility', '/check-uae-golden-visa-eligibility-online/')),
    ('Documents & PRO', '/services/legalization-and-attestation-services/', [
        ('Attestation & Legalisation', [('MOFA Attestation', '/services/embassy-and-mofa-attestation-uae/'), ('Embassy Legalisation', '/services/legalization-and-attestation-services/'), ('MEA Attestation (India)', '/services/ministry-of-external-affairs-mea-attestation/'),
                                        ('Marriage & Birth Certificate Attestation', '/services/marriage-and-birth-certificate-attestation/'),
                                        ('Educational Document Attestation', '/services/educational-document-attestation/'), ('Commercial Document Attestation', '/services/commercial-document-attestation/')]),
        ('Translation & Credentials', [('Certified Legal Translation', '/services/legal-translation-dubai/'), ('Degree Equivalency', '/services/degree-equivalency-uae/'), ('Police Clearance Certificate Assistance', '/services/police-clearance-certificate/')]),
        ('Notary & Legal Documents', [('Notary Services', '/services/notary-public-court-attestation-services-uae/'), ('Personal & Corporate Powers of Attorney', '/services/poa-services-uae/'), ('Remote Notarisation', '/services/remote-notarisation/'), ('DIFC Wills', '/services/difc-wills/'),
                                      ('MOA & Service Agent Agreements', '/services/moa-and-local-service-agent-agreement-typing/')]),
        ('Government Transactions', [('Document Clearing & PRO Services', '/services/document-clearance-and-government-liaison/'), ('PRO Services in Dubai', '/services/pro-services-in-dubai/'),
                                     ('Amer Transaction Assistance', '/services/amer-transaction-assistance/'), ('Government Approvals', '/services/government-approvals/'),
                                     ('Economy & Free Zone PRO Support', '/services/dubai-economy-and-free-zone-pro-support/')]),
    ], ('Attestation', 'Documents ready for the UAE', 'From your home country to MOFA, checked first and collected from your door.', 'Documents attested', '/services/embassy-and-mofa-attestation-uae/')),
    ('Tax, Audit & Compliance', '/services/tax-and-vat-consultancy/', [
        ('Corporate Tax & VAT', [('Corporate Tax Registration', '/services/corporate-tax-registration-in-uae/'), ('Corporate Tax Returns', '/services/corporate-tax-registration-in-uae/'),
                                 ('Tax Advisory', '/services/tax-and-vat-consultancy/'), ('VAT Registration', '/services/vat-registration-de-registration-uae/'), ('VAT Returns', '/services/vat-return-filing-uae/'),
                                 ('VAT Refund Assistance', '/services/vat-refund-tax-advisory-uae/'), ('Corporate Tax Refund', '/services/tax-refund-in-uae/'), ('Tax Residency Certificate', '/services/tax-residency-certificate-trc-uae/')]),
        ('Accounting', [('Accounting Services', '/services/accounting-bookkeeping-uae/'), ('Bookkeeping', '/services/bookkeeping-services-uae/'), ('Bank Reconciliation', '/services/bank-reconciliation-uae/'),
                        ('Financial Statements', '/services/financial-statements-uae/')]),
        ('Audit & Compliance', [('Internal Audit', '/services/audit-services-uae/'), ('External Audit', '/services/audit-services-uae/'), ('FTA Tax Audit Support', '/services/fta-tax-audit-support/'),
                                ('AML Compliance', '/services/aml-compliance-uae/'), ('UBO Compliance', '/services/ultimate-beneficial-owner-ubo-uae/'),
                                ('Corporate Legal Advisory', '/services/regulations-legal-compliance-and-taxation/'), ('ESR Guidance for Historical Obligations', '/services/esr-guidance/')]),
        ('Intellectual Property', [('Trademark Registration', '/services/trademark-registration-in-uae/'), ('Copyright Services', '/services/intellectual-property-uae/'), ('Patent Registration', '/services/patent-registration-uae/')]),
    ], ('Tax deadlines', 'VAT and corporate tax, handled', 'Registration, returns and FTA audits prepared and filed for you on EmaraTax.', 'Talk to a tax advisor', '/services/tax-and-vat-consultancy/')),
    ('Invest & Relocate', '/invest-in-uae/', [
        ('Invest in the UAE', [('Why the UAE', '/invest-in-uae/'), ('Why Dubai', '/why-dubai/'), ('How to Invest', '/how-to-invest-in-uae/'), ('Investment Options', '/investment-options-uae/'),
                               ('Regulations & Legislation', '/regulations-and-legislation/'), ('Success Stories', '/success-stories/')]),
        ('Industries', [('All Industries', '/industries/'), ('Construction & Real Estate', '/industries/construction-real-estate/'), ('Manufacturing', '/industries/manufacturing/'), ('Technology & ICT', '/industries/technology-ict/'), ('Trade & Logistics', '/industries/trade-logistics/'), ('Healthcare & Pharmaceuticals', '/industries/healthcare-pharmaceuticals/'), ('Finance & Wealth', '/industries/finance-wealth/'), ('Design, Media & Entertainment', '/industries/design-media-entertainment/'), ('Retail & E-commerce', '/industries/retail-ecommerce/')]),
        ('Property Support', [('DLD Trustee Services', '/services/dld-trustee-services/'), ('Property Valuation & Revaluation', '/services/property-valuation-revaluation/'),
                              ('Property Transfer & Registration', '/services/dld-trustee-services/'), ('Gift (Hiba) Transfers', '/services/gift-hiba-transfer-dubai/'),
                              ('Mortgage Registration & Release', '/services/mortgage-registration-release/'), ('Bank NOC Assistance', '/services/bank-noc-for-dubai-golden-visa/')]),
        ('Live & Work', [('Live & Work in Dubai Guide', '/live-and-work-in-dubai/'), ('Visa Guide', '/uae-visa-guide/'), ('Personal Bank Account Assistance', '/services/bank-account-opening-in-uae/'),
                         ('Dubai Neighbourhoods', '/dubai-neighbourhoods/'), ('UAE Driving License', '/services/uae-driving-licence/'),
                         ('Public Transport', '/public-transport-dubai/'), ('Useful UAE Apps', '/useful-uae-apps/'),
                         ('Work Remotely', '/services/virtual-work-visa-uae/'), ('Practical Information', '/practical-information-dubai/'),
                         ('Accommodation', '/places-to-stay-dubai/')]),
    ], ('Relocate', 'Moving to the UAE?', 'Visa, company, bank account and home: one advisor plans the whole move with you.', 'Plan my move', '/contact-us/')),
    ('Travel Visas', '/services/tourist-visa-uae/', [
        ('UAE', [('UAE Tourist Visa', '/services/tourist-visa-uae/'), ('Explore UAE Visa Types', '/services/dubai-visa-types/'),
                 ('30-Day Tourist Visa · Single Entry', '/services/30-day-tourist-visa-single-entry/'), ('30-Day Tourist Visa · Multiple Entry', '/services/30-day-tourist-visa-multiple-entry/'),
                 ('60-Day Tourist Visa · Single Entry', '/services/60-day-tourist-visa-single-entry/'), ('60-Day Tourist Visa · Multiple Entry', '/services/60-day-tourist-visa-multiple-entry/'),
                 ('48-Hour Transit Visa', '/services/48-hour-transit-visa-uae/'), ('96-Hour Transit Visa', '/services/96-hour-transit-visa-uae/'), ('UAE Tourist Visa Extension', '/services/uae-tourist-visa-extension/')]),
        ('Saudi Arabia', [('Saudi 1-Year Visa', '/services/saudi-one-year-visa/'), ('Saudi 90-Day Visa', '/services/saudi-90-day-visa/')]),
    ], ('Travel', 'Visit the UAE or Saudi Arabia', 'Compare every tourist and transit visa, then apply with our travel desk.', 'See UAE visa types', '/services/dubai-visa-types/')),
    ('Resources', '/resources/', [
        ('Company', [('About Us', '/about-us/'), ('Our Team', '/our-team/'), ('Our Ventures', '/our-ventures/'), ('Referral Program', '/referral/'), ('Contact Us', '/contact-us/')]),
        ('Learn', [('Blog', '/articles/'), ('FAQs', '/faq/'), ('Glossary', '/glossary/')]),
        ('Tools', [('Visa Cost Calculator', '/golden-visa-cost-calculator/'), ('Business Setup Cost Calculator', '/business-setup-cost-calculator-dubai/'),
                   ('Golden Visa Eligibility Check', '/check-uae-golden-visa-eligibility-online/'), ('Check Visa Validity', '/check-visa-validity/'), ('Track Application', '/portal/')]),
        ('Explore Dubai', [('Dubai Travel Guide', '/dubai-travel-guide/'), ('Things to Do', '/dubai-travel-guide/things-to-do/'), ('Plan Your Trip', '/dubai-travel-guide/plan-your-trip/')]),
    ], ('Guides', 'Read before you apply', 'Plain-English guides on visas, company setup and tax, updated for 2026.', 'Browse the blog', '/articles/')),
]

UTIL = [('Check Visa Validity', '/check-visa-validity/'), ('Track Application', '/portal/'), ('Contact Us', '/contact-us/')]
BOOK = ('Book a Consultation', '/contact-us/')

FOOTER_CONTACT = ('Contact', [('Book a Consultation', '/contact-us/'), ('WhatsApp', 'https://wa.me/971566556645'), ('Office Location', 'https://maps.app.goo.gl/QFGXjvV6yqnNJ6vW7')])
FOOTER = [
    ('Company', [('Home', '/'), ('About Us', '/about-us/'), ('Success Stories', '/success-stories/'), ('Contact Us', '/contact-us/')]),
    ('Popular Services', [('Company Formation', '/business-setup/'), ('Golden Visa', '/golden-visa/'), ('Family Visa', '/services/dependent-and-family-visas/'),
                          ('Property Investor Visa', '/golden-visa/property-investor-visa/'), ('Employment Visa', '/services/employment-visas/'),
                          ('Attestation', '/services/legalization-and-attestation-services/'), ('Corporate Tax & VAT', '/services/tax-and-vat-consultancy/')]),
    ('Quick Links', [('All Services', '/services/'), ('Check Visa Validity', '/check-visa-validity/'), ('Track Application', '/portal/'), ('FAQs', '/faq/'), ('Blog', '/articles/'), ('Glossary', '/glossary/')]),
    ('Travel & Relocation', [('UAE Tourist Visas', '/services/tourist-visa-uae/'), ('Saudi Visas', '/services/saudi-one-year-visa/'), ('Live & Work', '/services/uae-residence-visa/'), ('Invest in the UAE', '/invest-in-uae/'), ('Dubai Travel Guide', '/dubai-travel-guide/')]),
]
POLICY = [('Privacy Policy', '/privacy-policy/'), ('Terms of Service', '/terms-and-conditions/'), ('Disclaimer', '/disclaimer/'), ('Refund Policy', '/refund-policy/'), ('Accessibility', '/accessibility/'), ('Sitemap', '/sitemap/')]

CHEV = '<svg class="nv-chev" aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>'
ARROW = '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
EXT = '<svg class="nv-ext" aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>'


def _a(label, href, cls=''):
    ext = href.startswith('http')
    return '<a%s href="%s"%s>%s%s</a>' % (' class="%s"' % cls if cls else '', E(href), ' target="_blank" rel="noopener"' if ext else '', E(label), EXT if ext else '')


CHEV_OLD = ' <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -1px"><path d="m6 9 6 6 6-6"/></svg>'


def nav_html_old_style():
    """the header's own links (same look as before), now the seven menus of the handoff; one shared drop-down panel"""
    from megamenu import panel2
    out = []
    for i, (label, href, _g, _c) in enumerate(MENUS):
        out.append('<div class="bl-dd nv-dd" data-m="%d" style="position: relative"><a href="%s" style="">%s%s</a>%s</div>' % (
            i, E(href), E(label), CHEV_OLD, panel2(0) if i == 0 else ''))
    return '<div class="bl-nav nv2" style="display: flex; gap: 2px; align-items: center">%s</div>' % ''.join(out)


MOB_A = 'display: flex; justify-content: space-between; align-items: center; padding: 16px 4px; border-bottom: 1px solid rgba(255,255,255,.1); text-decoration: none; font-family: Geist, sans-serif; font-weight: 800; font-size: 26px; color: #fff'
MOB_CHEV = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'


def mobile_list_html():
    """the phone menu (same look): Home, the seven menus as expandable sections, Contact"""
    def sub(groups):
        return ''.join('<p class="mob-sub-h">%s</p>' % E(g) + ''.join('<a href="%s"%s>%s</a>' % (E(h), ' target="_blank" rel="noopener"' if h.startswith('http') else '', E(t)) for t, h in items) for g, items in groups)
    out = ['<a href="/" style="%s">Home<span style="color: #EB2433">→</span></a>' % MOB_A]
    for label, href, groups, _c in MENUS:
        out.append('<div class="mob-dd"><a href="%s" style="%s">%s</a><button type="button" class="mob-tg" aria-expanded="false" aria-label="Show pages">%s</button><div class="mob-sub">%s</div></div>' % (
            E(href), MOB_A, E(label), MOB_CHEV, sub(groups)))
    out.append('<a href="/contact-us/" style="%s">Contact<span style="color: #EB2433">→</span></a>' % MOB_A)
    return ''.join(out)


def nav_html():
    out = []
    for i, (label, href, groups, card) in enumerate(MENUS):
        n = sum(len(g[1]) for g in groups)
        cols = ''.join('<div class="nv-g"><p class="nv-gh">%s</p>%s</div>' % (E(g), ''.join(_a(t, h, 'nv-l') for t, h in items)) for g, items in groups)
        k, t, x, b, bh = card
        side = ('<div class="nv-card"><span class="nv-k">%s</span><b>%s</b><p>%s</p>%s</div>' % (E(k), E(t), E(x), _a(b, bh, 'nv-cbtn')))
        out.append('<div class="bl-dd nv-dd"><a href="%s" class="nv-top" aria-haspopup="true" aria-expanded="false">%s%s</a>'
                   '<div class="bl-ddm nv-panel%s" role="region" aria-label="%s"><div class="nv-in"><div class="nv-cols c%d">%s</div><div class="nv-side">%s'
                   '<a class="nv-all" href="%s">View all %s %s</a></div></div></div></div>' % (
                       E(href), E(label), CHEV, ' wide' if n > 14 else '', E(label), min(len(groups), 4), cols, side, E(href), E(label), ARROW))
    return '<div class="bl-nav nv2">%s</div>' % ''.join(out)


def util_html():
    links = ''.join('<a href="%s">%s</a>' % (E(h), E(t)) for t, h in UTIL)
    return ('<div class="nv-util"><div class="nv-util-in"><button type="button" class="nv-search-btn" aria-label="Search the website">'
            '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>Search</span></button>'
            '%s</div></div>') % links


def data_json():
    return json.dumps({'menus': [{'t': l, 'h': h, 'g': [{'t': g, 'l': [[a, b] for a, b in items]} for g, items in groups]} for l, h, groups, _ in MENUS],
                       'util': [[a, b] for a, b in UTIL], 'book': list(BOOK)}, ensure_ascii=False)


def footer_cols_html():
    return ''.join('<div class="nv-fcol"><h3>%s</h3><ul>%s</ul></div>' % (E(t), ''.join('<li>%s</li>' % _a(a, b, 'bl-flink') for a, b in links)) for t, links in FOOTER)


def policy_html():
    return ('<nav class="nv-policy" aria-label="Policies">%s<button type="button" class="nv-cookie">Cookie Settings</button></nav>' %
            ''.join('<a href="%s">%s</a>' % (E(h), E(t)) for t, h in POLICY))


def footer_grid_cols():
    """the footer link columns in the footer's own style"""
    out = []
    for t, links in FOOTER + [FOOTER_CONTACT]:
        out.append('<div><h3 style="color: #fff; font-family: \'Geist\', sans-serif; font-size: 17px; margin: 0 0 18px; display: flex; align-items: center; gap: 10px"><span style="width: 18px; height: 2px; background: #EB2433"></span>%s</h3>'
                   '<div style="display: grid; gap: 11px; font-size: 14px">%s</div></div>' % (E(t), ''.join(
                       '<a class="bl-flink" href="%s"%s style="display: flex; align-items: center; gap: 8px">%s</a>' % (E(h), ' target="_blank" rel="noopener"' if h.startswith('http') else '', E(a)) for a, h in links)))
    return ''.join(out)


SEARCH_SVG = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'


def topbar_util_html():
    """the dark top bar: Search, the utility links and the Book a Consultation button"""
    # top bar: only the Track Application button (search, visa validity and contact links removed); the phone gets a call icon in build.py
    return '<a class="tb-book" href="/portal/">Track Application</a>'

