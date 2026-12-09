"""How to Invest in UAE: journey cards and investor FAQs (replace the copied mainland-company FAQ)."""
import html as H
import json

STEPS = [('Identify your investment opportunity', 'Find the sector, market and model that fit your goals.'),
         ('Choose your UAE business route', 'Mainland, free zone, branch or partnership.'),
         ('Understand the legal framework', 'Licensing, ownership, tax and visa rules.'),
         ('Establish your operations', 'Licence, office, bank account and visas.'),
         ('Grow and expand internationally', 'New emirates, new markets, new partners.')]

FAQ = [('Can foreigners invest in the UAE?', 'Yes. Foreign investors can own 100% of most mainland and free zone companies, buy freehold property and invest through banks and funds. A few strategic activities still have ownership rules.'),
       ('What is the minimum investment to start a company?', 'There is no single minimum. The cost depends on the emirate, mainland or free zone, the activity and the office type. We give you a written quote with every government fee before you start.'),
       ('Mainland or free zone: which is better for investors?', 'Mainland companies can trade anywhere in the UAE and with government clients. Free zone companies suit international trade and services and are often quicker to open. We compare both for your activity.'),
       ('Can my investment give me a residence visa?', 'Yes. Company owners and partners can get an investor or partner visa, and larger investments in a company, property or a qualifying deposit can lead to a 10-year Golden Visa.'),
       ('Do I pay tax on my profits?', 'Companies pay corporate tax at 9% on taxable profit above the threshold, with relief for small businesses and qualifying free zone income. There is no personal income tax. VAT applies to most goods and services.'),
       ('Can I invest without living in the UAE?', 'Yes. Many owners run their company from abroad. Some steps need a visit or a power of attorney, and a residence visa must be kept active by entering the UAE from time to time.'),
       ('How long does it take to set up?', 'Many companies are licensed within days to a few weeks, depending on the activity and approvals. Visas and the bank account follow after the licence.'),
       ('Do I need a local partner?', 'Not for most activities. Since the 2021 Commercial Companies Law, most mainland activities allow 100% foreign ownership. Some regulated activities still need a local partner or a service agent.'),
       ('Can I open a UAE bank account for my company?', 'Yes. Banks review your licence, business plan, source of funds and the owners. We prepare the file and match you with banks that suit your activity.'),
       ('How does Brightlink help investors?', 'We help you choose the route, open the company, arrange visas and the bank account, and keep your licence, tax and compliance up to date, with one advisor for your file.')]


def e(t):
    return H.escape(t, quote=True)


def journey():
    cards = ''.join('<a class="iv-card" href="#the-investor-journey"><b>%02d</b><span><strong>%s</strong><small>%s</small></span><i aria-hidden="true">→</i></a>' % (i + 1, e(t), e(s)) for i, (t, s) in enumerate(STEPS))
    return ('<section class="blc-sec iv-sec" data-n="01" id="blc-main" style="background:#fff"><div class="blc-wrap"><span class="blc-kicker">How to invest</span><h2>Five steps from idea to a running UAE business</h2>'
            '<div class="iv-grid">%s</div></div></section>') % cards


def faq_html():
    return ''.join('<details class="blc-acc"><summary>%s</summary><div class="blc-acc-b"><p>%s</p></div></details>' % (e(q), e(a)) for q, a in FAQ)


def faq_ld():
    return json.dumps({'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in FAQ]}, ensure_ascii=False)
