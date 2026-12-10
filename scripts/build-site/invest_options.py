"""/investment-options-uae/ featured page (client brief, Brightlink theme). Reuses the Why Dubai (wd-) styles.
The budget tool uses the visitor's own figures; nothing is sent or stored."""
import html as H
from why_dubai import head, ic

def e(t): return H.escape(t, quote=True)

STATS = [('7', 'Emirates, each with distinct opportunities'), ('100%', 'Foreign ownership in many business activities'),
         ('AED 2M', 'Qualifying property investment for a Golden Visa'), ('10 years', 'Golden Visa for eligible investors')]
PATHS = [('Real estate', 'Residential, commercial and off-plan property', 'Compare location, title, developer track record, service charges and rental demand.', 'Property documentation and residency assistance'),
         ('Business', 'Mainland, free zone and offshore structures', 'Choose a permitted activity, jurisdiction, ownership structure and operating model.', 'Company formation, licensing and PRO support'),
         ('Fixed deposits', 'Bank deposits and qualifying investment routes', 'Check bank eligibility, lock-in, currency and withdrawal conditions.', 'Banking assistance and residency documentation'),
         ('Financial markets', 'Equities, bonds, sukuk, ETFs and funds', 'Use licensed intermediaries, and weigh fees, volatility and liquidity.', 'Administrative support and referral to licensed professionals'),
         ('Startups & technology', 'Innovation, fintech and digital ventures', 'Assess funding needs, intellectual property and regulatory approvals.', 'Company setup and compliance coordination'),
         ('Trade & e-commerce', 'Import, export, logistics and online retail', 'Review customs, product approvals, VAT and fulfilment costs.', 'Trading licences and corporate support'),
         ('Hospitality & tourism', 'Hotels, holiday homes and tourism businesses', 'Review permits, occupancy assumptions and management costs.', 'Licensing and documentation support'),
         ('Industrial', 'Manufacturing and warehousing', 'Evaluate land, utilities, logistics and environmental approvals.', 'Industrial setup coordination')]
EVAL = ['Capital commitment and liquidity', 'Ownership and licensing requirements', 'Operating costs and tax obligations', 'Residency eligibility, if relevant', 'Exit strategy and independent due diligence']
# what to check for each pathway (same order as PATHS)
EVALS = [
    ['Freehold area and title deed status', 'Developer track record and escrow for off-plan', 'Service charges, DLD fees and maintenance', 'Rental demand and vacancy in the area', 'Golden Visa value rules, if relevant'],
    ['Permitted activity and licensing authority', 'Mainland, free zone or offshore structure', 'Office, Ejari and visa quota needs', 'Corporate tax, VAT and bookkeeping', 'Bank account requirements for the company'],
    ['Bank eligibility and minimum deposit', 'Lock-in period and early withdrawal terms', 'Currency and interest rate risk', 'Deposit route rules for residency, if relevant', 'Documents the bank will ask for'],
    ['Licensed broker or fund manager', 'Fees, volatility and liquidity', 'Product approval by the regulator', 'Tax treatment in your home country', 'Independent advice before committing funds'],
    ['Funding needs and cash runway', 'Intellectual property protection', 'Sector approvals and regulatory sandboxes', 'Free zone or mainland setup for the venture', 'Visas for founders and early staff'],
    ['Customs registration and import codes', 'Product approvals and labelling rules', 'VAT on imports and online sales', 'Warehousing, fulfilment and shipping costs', 'Marketplace and payment provider requirements'],
    ['Tourism and holiday home permits', 'Occupancy and seasonality assumptions', 'Management, staffing and maintenance costs', 'Location rules and building approvals', 'Insurance and guest safety obligations'],
    ['Industrial land or warehouse availability', 'Utilities, power and water connections', 'Environmental and civil defence approvals', 'Logistics links to ports and roads', 'Industrial licence and staffing needs'],
]
CMP = [('Property', 'Purchase price, fees, maintenance', 'Low to active', 'Qualifying property routes', 'Vacancy, price changes, developer delays'),
       ('Company', 'Licence, premises, working capital', 'Active', 'Eligible investor or partner routes', 'Operating losses, compliance'),
       ('Fixed deposit', 'Deposit size and lock-in', 'Low', 'Qualifying public investment route', 'Liquidity, bank and currency risk'),
       ('Financial markets', 'Instrument and broker requirements', 'Varies', 'Not automatic', 'Market volatility, loss of capital'),
       ('Startup', 'Funding and cash runway', 'Active or passive', 'Separate entrepreneur criteria', 'High failure and illiquidity risk')]
EMIRATES = [('Dubai', 'Property, trade, technology and professional services'), ('Abu Dhabi', 'Industry, finance, energy and innovation'),
            ('Sharjah', 'Manufacturing, education and creative industries'), ('Ras Al Khaimah', 'Industrial operations, tourism and property'),
            ('Ajman', 'SMEs, trading and manufacturing'), ('Fujairah', 'Logistics, maritime trade and tourism'), ('Umm Al Quwain', 'Small businesses and industrial activities')]
STEPS = [('Consultation', 'Define your objectives and budget.'), ('Structure', 'Review suitable routes and requirements.'),
         ('Due diligence', 'Coordinate independent checks and documentation.'), ('Implementation', 'Assist with applications and ongoing compliance.')]
FAQ = [('Can foreigners invest in the UAE?', 'Yes, subject to sector, ownership, licensing and property location rules.'),
       ('Do I need a UAE residence visa to invest?', 'Not necessarily. Some property and company investments are open to non-residents, but banking and operational requirements vary.'),
       ('Is the UAE tax-free?', 'No. Corporate tax, VAT and other obligations may apply. Free zone tax treatment is conditional.'),
       ('Are investment returns guaranteed?', 'No. Returns and capital values can change. Get independent advice and assess the risks before committing funds.'),
       ('Can Brightlink help with my Golden Visa?', 'Yes. We help with eligibility checks, documents and the application, subject to government approval.'),
       ('Which investment can lead to a Golden Visa?', 'Qualifying property, a qualifying bank deposit or other public investment, and company investment above the thresholds set by the authorities.'),
       ('Can I invest in property off-plan?', 'Yes. Off-plan property can be bought in freehold areas. Residency eligibility for off-plan property depends on the current rules and payment status.'),
       ('Which emirate is best for my investment?', 'It depends on your sector, budget and plans. Dubai suits property, trade and services; other emirates offer industrial, tourism and lower-cost options.'),
       ('Can I own 100% of a company?', 'For most mainland and free zone activities, yes. A few regulated activities still need a local partner or extra approvals.'),
       ('Does Brightlink give investment advice?', 'No. We handle company setup, residency, banking support and compliance. For regulated financial products, speak to a licensed adviser.')]


def body():
    stats = ''.join('<div><b>%s</b><p>%s</p></div>' % (e(a), e(b)) for a, b in STATS)
    tabs = ''.join('<button type="button" role="tab" id="iot%d" aria-controls="iop%d" aria-selected="%s"%s>%s</button>' % (i, i, 'true' if i == 0 else 'false', '' if i == 0 else ' tabindex="-1"', e(p[0])) for i, p in enumerate(PATHS))
    pans = ''.join('<div class="wd-panel io-panel" role="tabpanel" id="iop%d" aria-labelledby="iot%d"%s><div><span class="blc-kicker">Investment pathway %02d</span><h3>%s</h3><p><strong>%s</strong></p><p>%s</p>'
                   '<p class="io-help"><b>How Brightlink can help</b><br>%s</p></div><div class="io-eval"><h4>What to check for %s</h4><ul>%s</ul><a class="wd-btn" href="#consult">Discuss your objectives</a></div></div>' % (
                       i, i, '' if i == 0 else ' hidden', i + 1, e(p[0]), e(p[1]), e(p[2]), e(p[3]), e(p[0].lower()), ''.join('<li>%s</li>' % e(x) for x in (EVALS[i] if i < len(EVALS) else EVAL))) for i, p in enumerate(PATHS))
    rows = ''.join('<tr><th scope="row">%s</th><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>' % tuple(e(x) for x in r) for r in CMP)
    emi = ''.join('<article class="wd-card io-em"><b class="wd-num">%02d</b><h3>%s</h3><p>%s</p></article>' % (i + 1, e(a), e(b)) for i, (a, b) in enumerate(EMIRATES))
    steps = ''.join('<div class="wd-step"><b class="wd-num">%02d</b><h3>%s</h3><p>%s</p></div>' % (i + 1, e(a), e(b)) for i, (a, b) in enumerate(STEPS))
    faq = ''.join('<details class="blc-acc"><summary>%s</summary><div class="blc-acc-b"><p>%s</p></div></details>' % (e(q), e(a)) for q, a in FAQ)
    inp = lambda i, l, v: '<label class="wd-f"><span>%s</span><input id="%s" type="number" min="0" step="1000" value="%s" inputmode="numeric"></label>' % (e(l), i, v)
    return (
        '<section class="wd-stats-s" data-mounted="1" id="io-stats"><div class="blc-wrap"><div class="wd-stats">%s</div><p class="wd-fine">Ownership and residency depend on the activity, the authority and your eligibility.</p></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="bl-explore"><div class="blc-wrap">%s<div class="wd-tabs io-tabs" role="tablist" aria-label="Investment categories">%s</div>%s</div></section>'
        '<section class="blc-sec wd-sec" id="compare"><div class="blc-wrap">%s<div class="wd-tw"><table class="wd-table"><thead><tr><th scope="col">Route</th><th scope="col">Capital considerations</th><th scope="col">Involvement</th><th scope="col">Residency potential</th><th scope="col">Key risks</th></tr></thead><tbody>%s</tbody></table></div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="planner"><div class="blc-wrap">%s<div class="wd-plan"><div class="wd-card wd-in">%s%s%s%s</div>'
        '<div class="wd-budget"><span class="blc-kicker">Estimated first-year budget</span><output id="wd-total"></output><div class="wd-bar" id="wd-bar" aria-hidden="true"></div><div id="wd-lines"></div>'
        '<small>Example figures you can change. Not a quotation or a return forecast.</small></div></div></div></section>'
        '<section class="blc-sec wd-sec" id="emirates"><div class="blc-wrap">%s<div class="wd-grid3 io-em-g">%s</div></div></section>'
        '<section class="wd-dark" id="residency"><div class="blc-wrap"><span class="blc-kicker">05 / Residency</span><h2>Invest today. Explore long-term residency.</h2><div class="io-res">'
        '<div><h3>Property Golden Visa</h3><b>AED 2M</b><p>Qualifying registered property investment, subject to the authority’s assessment and documents.</p></div>'
        '<div><h3>Public investment Golden Visa</h3><b>AED 2M</b><p>Eligible deposits or other qualifying public investments, subject to approved evidence and conditions.</p></div>'
        '<div><h3>Business &amp; entrepreneur residency</h3><b>Partner &amp; investor</b><p>Investor, partner or entrepreneur routes based on the company structure and the criteria that apply.</p></div></div>'
        '<p class="io-note">Investment alone does not guarantee residency approval. Brightlink checks the requirements that apply to you.</p>'
        '<a class="wd-btn" href="/check-uae-golden-visa-eligibility-online/">Check your eligibility</a></div></section>'
        '<section class="blc-sec wd-sec" id="journey"><div class="blc-wrap">%s<div class="wd-path">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="faq"><div class="blc-wrap">%s<div class="blc-accs">%s</div></div></section>'
        '<section class="blc-sec wd-sec" id="consult"><div class="blc-wrap wd-split"><div><span class="blc-kicker">08 / Get started</span><h2>Make your next move with <em>Brightlink.</em></h2>'
        '<p>Speak with our team about company formation, property documents, residency, banking assistance and compliance support.</p><p class="wd-fine">For regulated financial products, get advice from a suitably licensed professional.</p></div>'
        '<form class="wd-card wd-form" id="wd-enq" novalidate><h3>Tell us what you are planning</h3><div class="wd-fg">'
        '<label class="wd-f"><span>Full name *</span><input name="Name" autocomplete="name" required></label>'
        '<label class="wd-f"><span>Investment interest</span><select name="Interest"><option>Real estate</option><option>Company formation</option><option>Fixed deposits</option><option>Financial markets</option><option>Other / exploring</option></select></label>'
        '<label class="wd-f wd-wide"><span>Indicative budget (optional)</span><input name="Budget" placeholder="AED"></label>'
        '<label class="wd-f wd-wide"><span>Your requirements</span><textarea name="Requirements" rows="3"></textarea></label>'
        '<label class="wd-ok wd-wide"><input type="checkbox" name="ok"><span>I agree to share these details with Brightlink on WhatsApp.</span></label>'
        '<p class="wd-err wd-wide" role="alert" hidden></p><button type="submit" class="wd-btn wd-wide">Continue on WhatsApp ↗</button></div>'
        '<p class="wd-fine">This opens WhatsApp with your enquiry. Nothing is stored on this page.</p></form></div></section>'
    ) % (stats,
         head('01 / Discover', 'Find your <em>investment direction.</em>', 'Explore the routes that match your objectives, capital and preferred level of involvement.'), tabs, pans,
         head('02 / Compare', 'Investment routes <em>at a glance</em>'), rows,
         head('03 / Plan', 'Build your <em>investment budget.</em>', 'Change the example figures to your own. This is a planning tool, not a quotation.'),
         inp('wd-cap', 'Investment capital (AED)', '2000000'), inp('wd-set', 'Transaction and setup costs (AED)', '40000'),
         inp('wd-ann', 'First-year operating costs (AED)', '25000'), inp('wd-res', 'Contingency reserve (AED)', '35000'),
         head('04 / Location', 'Explore opportunities <em>across the Emirates.</em>'), emi,
         head('06 / Your journey', 'From ambition <em>to establishment.</em>'), steps,
         head('07 / Questions', 'Frequently asked <em>questions</em>'), faq)


SCRIPT = r'''<script>(function(){var T=[].slice.call(document.querySelectorAll('.io-tabs [role=tab]'));
function act(i,f){T.forEach(function(t,j){t.setAttribute('aria-selected',i===j);t.tabIndex=i===j?0:-1;document.getElementById('iop'+j).hidden=i!==j});if(f)T[i].focus()}
T.forEach(function(t,i){t.addEventListener('click',function(){act(i)});t.addEventListener('keydown',function(e){var j=e.key==='ArrowRight'?(i+1)%T.length:e.key==='ArrowLeft'?(i+T.length-1)%T.length:null;if(j!==null){e.preventDefault();act(j,1)}})});
var ids=['wd-cap','wd-set','wd-ann','wd-res'],nm=['Capital','Setup costs','Operating costs','Reserve'],cl=['#EB2433','#141012','#ff8c95','#e7b84c'],fm=function(n){return 'AED '+n.toLocaleString('en-AE',{maximumFractionDigits:0})};
function up(){var v=ids.map(function(i){return Math.max(0,+document.getElementById(i).value||0)}),t=v.reduce(function(a,b){return a+b},0);document.getElementById('wd-total').textContent=fm(t);
document.getElementById('wd-bar').innerHTML=v.map(function(x,i){return '<span style="width:'+(t?x/t*100:0)+'%;background:'+cl[i]+'"></span>'}).join('');
document.getElementById('wd-lines').innerHTML=v.map(function(x,i){return '<div class="wd-line"><span><i style="background:'+cl[i]+'"></i>'+nm[i]+'</span><b>'+fm(x)+'</b></div>'}).join('')}
ids.forEach(function(i){document.getElementById(i).addEventListener('input',up)});up();
var f=document.getElementById('wd-enq');f.addEventListener('submit',function(ev){ev.preventDefault();var er=f.querySelector('.wd-err'),n=f.querySelector('[name=Name]');
if(!n.value.trim()){n.classList.add('bad');er.textContent='Please enter your name.';er.hidden=false;n.focus();return}n.classList.remove('bad');if(!f.ok.checked){er.textContent='Please tick the consent box to continue.';er.hidden=false;return}er.hidden=true;
var m=['Hello Brightlink, I would like to discuss UAE investment options.'];[].forEach.call(f.querySelectorAll('input[name]:not([type=checkbox]),select,textarea'),function(x){if(x.value.trim())m.push(x.name+': '+x.value.trim())});
window.open('https://wa.me/971566556645?text='+encodeURIComponent(m.join('\n')),'_blank','noopener')})})();</script>'''
