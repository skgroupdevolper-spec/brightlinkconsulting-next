"""/invest-in-uae/ rebuilt into clear sections with the page's own facts (Brightlink's existing wording)."""
import html as H
from why_dubai import head, ic
import invest_page

def e(t): return H.escape(t, quote=True)
U = '/wp-content/uploads/2026/09/'

STATS = [('AED 3T', 'National economy targeted by the We the UAE 2031 vision'), ('AED 240B', 'Annual FDI inflows targeted by the National Investment Strategy 2031'),
         ('US$550B', 'Approximate GDP of the UAE'), ('77%', 'Of the economy driven by non-oil sectors')]
WHY = [('chart', 'A clear vision for long-term investment', ['We the UAE 2031 targets an AED 3 trillion national economy', 'The National Investment Strategy 2031 aims for AED 240 billion in annual FDI']),
       ('coins', 'Business-friendly policies', ['0% personal income tax and 9% corporate tax above AED 375,000', 'Up to 100% foreign ownership across most activities', 'More than 45 specialised economic zones']),
       ('globe', 'World-class connectivity', ['10 international airports and 12 commercial seaports', 'More than 4,500 weekly flights by UAE flag carriers', 'Two-thirds of the world within an eight-hour flight']),
       ('star', 'Global partnerships', ['More than 120 Bilateral Investment Treaties', 'More than 140 Double Taxation Avoidance Agreements']),
       ('heart', 'Talent and lifestyle', ['Long-term residency for eligible investors and professionals', '#2 globally for digital and technology talent', '#7 globally for health infrastructure']),
       ('home', 'Simple to set up', ['Streamlined licensing procedures', 'Flexible company structures', 'Intellectual property laws aligned with international standards'])]
EMI = [('Abu Dhabi', 'abudhabi-1.webp', 'The federal capital, with deep public and private investment capacity, energy resources, sovereign institutions and support for priority sectors.', 'Abu Dhabi Investment Office', 'https://adio.abudhabi/'),
       ('Dubai', 'dubai-1.webp', 'A global hub for trade, logistics, finance, tourism and professional services, with world-class air and sea links and a mature free-zone ecosystem.', 'Dubai FDI', 'https://www.dubaifdimonitor.ae/'),
       ('Sharjah', 'sharjah-1.webp', 'A competitive base for industry, manufacturing and logistics, with established supply chains and cost-efficient operations.', 'Invest in Sharjah', 'https://investinsharjah.ae/'),
       ('Ajman', 'ajman-1.webp', 'Central, accessible and cost-effective, with a strong focus on SMEs, manufacturing and trade.', 'Ajman Free Zone', 'https://ajmanfreezone.afz.gov.ae/'),
       ('Umm Al Quwain', 'umm-al-quwain-1.webp', 'A practical logistics and industrial gateway with competitive operating and labour costs.', 'Umm Al Quwain Free Trade Zone', 'https://uaqftz.gov.ae/umm-al-quwain'),
       ('Ras Al Khaimah', 'ras-al-khaimah-1.webp', 'An industrial and manufacturing hub known for ceramics, pharmaceuticals, chemicals and heavy industry.', 'RAK Investment & Development Office', 'https://ido.ae/'),
       ('Fujairah', 'fujairah-1.webp', 'A strategic east-coast gateway for trade, energy and logistics, with a major port outside the Strait of Hormuz.', 'Fujairah Free Zone', 'https://freezone.fujairah.ae/en')]
SECT = [('Manufacturing', ['Second-largest contributor to non-oil GDP', '7% of the UAE’s FDI stock', 'Backed by Operation 300bn and Make it in the Emirates']),
        ('Financial services', ['Third-largest non-oil sector', '21% of the UAE’s FDI stock', 'Two international financial centres, in Abu Dhabi and Dubai']),
        ('Transport & logistics', ['4.3% of the global logistics market in 2024', 'Market expected to reach US$241 billion by 2030']),
        ('Renewable energy', ['UAE Net Zero 2050 and Energy Strategy 2050', 'Clean-energy capacity from 14.2 GW to 19.8 GW by 2030']),
        ('ICT & digital economy', ['ICT market expected to reach US$83 billion by 2030', 'Driven by the UAE AI Strategy 2031'])]


def body():
    stats = ''.join('<div><b>%s</b><p>%s</p></div>' % (e(a), e(b)) for a, b in STATS)
    why = ''.join('<article class="wd-card iu-why"><i>%s</i><h3>%s</h3><ul>%s</ul></article>' % (ic(k), e(t), ''.join('<li>%s</li>' % e(x) for x in xs)) for k, t, xs in WHY)
    emi = ''.join('<article class="iu-em"><img src="%s%s" alt="%s" loading="lazy" decoding="async" width="600" height="380"><div><h3>%s</h3><p>%s</p><a href="%s" target="_blank" rel="noopener noreferrer">%s ↗</a></div></article>' % (
        U, img, e(n), e(n), e(d), url, e(ag)) for n, img, d, ag, url in EMI)
    sect = ''.join('<article class="wd-card wd-s"><b class="wd-num">%02d</b><h3>%s</h3><ul>%s</ul></article>' % (i + 1, e(t), ''.join('<li>%s</li>' % e(x) for x in xs)) for i, (t, xs) in enumerate(SECT))
    return (
        '<section class="wd-stats-s" data-mounted="1" id="iu-stats"><div class="blc-wrap"><div class="wd-stats">%s</div></div></section>'
        '<section class="blc-sec wd-sec" id="why-uae"><div class="blc-wrap">%s<div class="wd-grid3">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="confidence"><div class="blc-wrap wd-split iu-conf"><figure class="iu-fig"><img src="%sInvest-in-uae.webp" alt="Investors meeting in Dubai" loading="lazy" decoding="async" width="900" height="700"></figure>'
        '<div><span class="blc-kicker">Invest with confidence</span><h2>A dynamic investment environment, <em>built to last.</em></h2>'
        '<p>Driven by a clear commitment to economic diversification, the UAE brings ambition, stability and opportunity together. Its long-term vision gives investors clarity, while progressive policies, transparent regulations and a supportive business framework help companies establish, expand and succeed.</p>'
        '<p>World-class infrastructure, access to global markets, strong international partnerships and a diverse talent pool make it a platform for businesses of every size.</p>'
        '<a class="wd-btn" href="/how-to-invest-in-uae/">See how to invest, step by step</a></div></div></section>'
        '<section class="blc-sec wd-sec" id="emirates"><div class="blc-wrap">%s<div class="iu-em-g">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="sectors"><div class="blc-wrap">%s<div class="iu-sect">%s</div></div></section>'
        '<section class="wd-dark" id="strategy"><div class="blc-wrap wd-split"><div><span class="blc-kicker">National Investment Strategy 2031</span><h2>Clear ambitions for the next phase of growth.</h2>'
        '<p>The strategy aims to double annual FDI inflows from 2023 levels to US$65 billion and triple the UAE’s FDI stock to US$600 billion by 2031.</p>'
        '<a class="wd-btn" href="#faq">Questions investors ask</a></div><div class="io-res iu-res"><div><b>US$65B</b><h3>Annual FDI inflows</h3><p>Target by 2031</p></div><div><b>US$600B</b><h3>FDI stock</h3><p>Target by 2031</p></div><div><b>45+</b><h3>Economic zones</h3><p>Sector-focused jurisdictions</p></div></div></div></section>'
        '<section class="blc-sec wd-sec" id="faq"><div class="blc-wrap">%s<div class="blc-accs">%s</div></div></section>'
    ) % (stats,
         head('Why the UAE', 'Built for investors, <em>connected to the world.</em>', 'The facts that make the UAE one of the most attractive places to invest and do business.'), why, U,
         head('Seven emirates', 'One country, <em>seven distinct opportunities.</em>', 'Each emirate offers its own strengths and investment agencies, together forming one integrated destination.'), emi,
         head('Priority sectors', 'Invest in the industries <em>shaping the UAE’s future</em>', 'Sectors the Ministry of Investment has identified for long-term national focus and global investment.'), sect,
         head('Your questions, answered', 'Investing in the UAE: <em>common questions</em>'), invest_page.faq_html())
