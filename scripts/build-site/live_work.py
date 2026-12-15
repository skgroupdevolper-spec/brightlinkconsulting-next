"""/live-and-work-in-dubai/ : relocation guide (client brief, Brightlink theme)."""
import html as H
from why_dubai import head
from living_pages import faq, cta, wa_form

def e(t): return H.escape(t, quote=True)

TOPICS = [('residency', 'Residency & entry', 'Start with the right legal status',
           ['A visit visa is for temporary stays, not work. Residents need the right residence route and, where applicable, separate permission to work. Your route depends on your purpose, qualifications, investment and family.',
            'Compare employment residency, Golden Visa, Green Visa, investor residency, family sponsorship and virtual work residency. Check whether degrees or civil certificates need attestation. Medical tests and Emirates ID usually follow.'],
           'Confirm eligibility before booking a permanent move.', ('GDRFA Dubai', 'https://www.gdrfad.gov.ae/'), ('Visa Guide', '/uae-visa-guide/')),
          ('career', 'Employment & careers', 'Build your professional future',
           ['Dubai’s economy spans trade, logistics, technology, finance, hospitality, healthcare and professional services. Research employers, tailor your CV and compare the whole package, not just the salary.',
            'Review your offer, work permit, probation, leave, notice and health insurance. Mainland private-sector jobs follow federal labour law; some free zones have their own rules. Do not start work until your permit is in place.'],
           'Check the employer and contract with the relevant authority.', ('MOHRE', 'https://www.mohre.gov.ae/'), ('Employment visa', '/services/employment-visas/')),
          ('business', 'Business & remote work', 'Choose how you earn',
           ['Entrepreneurs can choose mainland or free zone structures depending on activity, customers and premises. Remote employees of overseas companies can look at the virtual work residence.',
            'A residence visa is not a trade licence or work permit. Plan banking, accounting, corporate tax, VAT and any sector approvals before you set up. Freelancers should confirm the permit for their activity.'],
           'Budget for annual renewals as well as the initial setup.', ('Invest in Dubai', 'https://www.investindubai.gov.ae/'), ('Business setup', '/business-setup/')),
          ('housing', 'Housing & neighbourhoods', 'Find a place that fits your life',
           ['Choose a neighbourhood by commute, schools, space and budget. Apartments, villas and serviced stays offer different flexibility. A temporary stay lets you explore before signing a long lease.',
            'Compare the full cost: deposit, agency fee, utilities, cooling and parking. Review the tenancy contract and register it through Ejari. Check the landlord or agent before paying.'],
           'Visit the property and test the commute at rush hour.', ('Dubai Land Department', 'https://dubailand.gov.ae/'), ('Dubai neighbourhoods', '/dubai-neighbourhoods/')),
          ('banking', 'Banking & money', 'Organise your finances',
           ['The UAE dirham (AED) is the local currency, and cards and digital payments are widely used. Personal accounts depend on each bank’s identity, residency and financial checks.',
            'Have your passport, Emirates ID, residence details and proof of income or source of funds ready. Compare minimum balances, transfer charges and terms. Never share one-time passwords.'],
           'Keep a reserve for deposits and first relocation costs.', ('Central Bank', 'https://www.centralbank.ae/'), ('Bank account help', '/services/bank-account-opening-in-uae/')),
          ('health', 'Healthcare & insurance', 'Protect your wellbeing',
           ['Dubai has public and private healthcare. Health insurance is mandatory for Dubai residents; confirm who arranges cover for you and your dependants.',
            'Compare provider networks, exclusions, co-payments, maternity and chronic condition cover. Bring prescriptions and records, and check UAE rules on restricted medicines. Ambulance: 998.'],
           'Confirm your cover before choosing a clinic.', ('DHA', 'https://www.dha.gov.ae/'), ('Health insurance help', '/services/health-insurance-assistance/')),
          ('education', 'Education & family', 'Plan for every family member',
           ['Dubai has schools with many international curricula, plus nurseries and universities. Places, fees and transport vary by school and year.',
            'Compare KHDA inspection reports, curriculum, location and total fees including transport, uniforms and activities. Prepare school records and attest birth and marriage certificates for family residency.'],
           'Contact schools early, especially before the academic year.', ('KHDA', 'https://www.khda.gov.ae/'), ('Family visas', '/services/dependent-and-family-visas/')),
          ('transport', 'Transport & driving', 'Move around with confidence',
           ['Metro, tram, buses and taxis are alternatives to driving, and a nol card works across much of the network. Think about station access when choosing a home.',
            'To drive, residents need a UAE licence. Eligible foreign licences can be exchanged; others need training or tests. Budget for insurance, parking, fuel and Salik tolls if you own a car.'],
           'Check licence exchange eligibility with RTA.', ('RTA', 'https://www.rta.ae/'), ('UAE Driving Licence', '/services/uae-driving-licence/')),
          ('essentials', 'Digital & household essentials', 'Set up your everyday life',
           ['Get a mobile plan, activate UAE PASS when eligible and learn the government apps. Emirates ID is used widely to verify residents.',
            'For a long-term home, set up electricity and water with DEWA and check whether cooling is billed separately. Compare internet contracts, installation and cancellation terms.'],
           'Keep secure digital copies of important documents.', ('DEWA', 'https://www.dewa.gov.ae/'), ('Useful UAE apps', '/useful-uae-apps/')),
          ('culture', 'Culture & community', 'Feel at home in a diverse city',
           ['Arabic is the official language and English is widely used. Dubai brings many cultures together. Respect local customs, privacy and public conduct rules.',
            'Dress for the setting, ask before photographing people and follow local guidance during Ramadan. Summer heat changes outdoor routines; plan around the weather.'],
           'Explore community groups, libraries, parks and cultural venues.', ('UAE Government', 'https://u.ae/'), ('Practical information', '/practical-information-dubai/')),
          ('tax', 'Tax & financial planning', 'Understand your obligations',
           ['The UAE generally does not tax employment salaries. Business activity can bring corporate tax, and VAT applies to many goods and services.',
            'Your home country may still tax you or require reporting. Business owners should review registration, accounting and filing with a qualified adviser.'],
           'Do not assume a residence visa makes you a UAE tax resident automatically.', ('Federal Tax Authority', 'https://tax.gov.ae/'), ('Tax services', '/services/tax-and-vat-consultancy/'))]
FAQ = [('Can I work on a tourist visa?', 'No. Get the right work permit and residence visa before you start a job.'),
       ('Can I move without a job offer?', 'Yes, some routes do not need a UAE employer (Golden, Green, investor, virtual work, retirement), but each has its own conditions.'),
       ('Can I sponsor my family?', 'Eligible residents can sponsor qualifying family members under the current income or housing rules.'),
       ('Do I need a car?', 'Not always. Check public transport access and your commute before deciding.'),
       ('Is Dubai tax-free?', 'Salaries are generally not taxed in the UAE, but business taxes, VAT and overseas obligations may apply.'),
       ('How much money should I bring?', 'Budget for temporary housing, deposits, living costs, residency and a reserve. Use the budget planner on this page.')]
CHECKS = ['Confirm entry and residency route', 'Prepare passport and supporting documents', 'Confirm work or business authorisation', 'Arrange temporary accommodation', 'Review insurance and healthcare',
          'Plan school and family arrangements if needed', 'Prepare banking and the relocation budget', 'Review transport and driving requirements']
COSTS = [('Annual rent', 1), ('Monthly groceries', 12), ('Monthly transport', 12), ('Monthly utilities & internet', 12), ('Annual school fees', 1), ('Annual health insurance', 1), ('One-time relocation & visa costs', 1), ('Other annual expenses', 1)]


def body():
    nav = ''.join('<a href="#lw-%s"><b>%02d</b>%s</a>' % (k, i + 1, e(t)) for i, (k, t, *_) in enumerate(TOPICS))
    arts = ''.join(('<article class="lw-art" id="lw-%s"><span class="blc-kicker">%02d / %s</span><h3>%s</h3>%s<p class="lw-tip"><b>Brightlink tip:</b> %s</p>'
                    '<div class="lw-links"><a href="%s" target="_blank" rel="noopener noreferrer">%s ↗</a><a href="%s">%s →</a></div></article>') % (
        k, i + 1, e(t), e(h), ''.join('<p>%s</p>' % e(p) for p in ps), e(tip), o[1], e(o[0]), l[1], e(l[0])) for i, (k, t, h, ps, tip, o, l) in enumerate(TOPICS))
    chk = ''.join('<label class="wd-ok lv-chk"><input type="checkbox"><span>%s</span></label>' % e(c) for c in CHECKS)
    costs = ''.join('<label class="wd-f"><span>%s (AED)</span><input class="lw-cost" data-m="%d" data-l="%s" type="number" min="0" value="0" inputmode="numeric"></label>' % (e(n), m, e(n)) for n, m in COSTS)
    return (
        '<section class="wd-stats-s" data-mounted="1" id="lw-stats"><div class="blc-wrap"><div class="wd-stats"><div><b>AED</b><p>UAE dirham</p></div><div><b>UTC+4</b><p>Gulf Standard Time</p></div>'
        '<div><b>Arabic</b><p>Official language, English widely used</p></div><div><b>999 / 998</b><p>Police / ambulance</p></div></div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="lw-topics"><div class="blc-wrap">%s<div class="lw-layout"><nav class="lw-nav" aria-label="Guide contents"><span>On this page</span>%s</nav><div class="lw-arts">%s</div></div></div></section>'
        '<section class="blc-sec wd-sec" id="lw-90"><div class="blc-wrap">%s<div class="wd-path">'
        '<div class="wd-step"><b class="wd-num">01</b><h3>Before arrival</h3><p>Confirm your entry and residence route, prepare documents, book temporary housing and build a cash reserve.</p></div>'
        '<div class="wd-step"><b class="wd-num">02</b><h3>Days 1–30</h3><p>Complete residency and Emirates ID steps, get a mobile plan, insurance and start banking.</p></div>'
        '<div class="wd-step"><b class="wd-num">03</b><h3>Days 31–60</h3><p>Compare long-term homes, register the tenancy and organise transport and utilities.</p></div>'
        '<div class="wd-step"><b class="wd-num">04</b><h3>Days 61–90</h3><p>Review the household budget, schools, work or business compliance and community links.</p></div></div>'
        '<p class="wd-fine">An example relocation schedule, not an official processing timeline.</p></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="lw-plan"><div class="blc-wrap">%s<div class="wd-plan"><div class="wd-card wd-in">'
        '<label class="wd-f"><span>Moving as</span><select id="lw-p"><option>Employee</option><option>Business owner</option><option>Remote worker</option><option>Family member</option><option>Investor or retiree</option></select></label>'
        '<label class="wd-f"><span>Household members</span><input id="lw-h" type="number" min="1" max="50" value="1" inputmode="numeric"></label>'
        '<label class="wd-f"><span>Expected move</span><select id="lw-d"><option>Within 30 days</option><option>Within 3 months</option><option>Within 6 months</option><option>Still exploring</option></select></label></div>'
        '<div class="wd-budget" aria-live="polite"><span class="blc-kicker">Your plan</span><p class="lv-adv" id="lw-r"></p><a class="wd-btn" id="lw-wa" href="https://wa.me/971566556645" target="_blank" rel="noopener">Discuss my plan</a></div></div></div></section>'
        '<section class="blc-sec wd-sec" id="lw-budget"><div class="blc-wrap">%s<div class="wd-plan"><div class="wd-card wd-in lw-costs">%s</div>'
        '<div class="wd-budget"><span class="blc-kicker">Your estimated first-year budget</span><output id="lw-total">AED 0</output><p class="lv-adv" id="lw-month"></p><div id="lw-lines"></div>'
        '<small>Planning tool only; no live market prices. One-time costs are included in the monthly equivalent.</small></div></div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="lw-check"><div class="blc-wrap wd-split"><div>%s<div class="lv-prog"><i><u id="lw-bar"></u></i><b id="lw-pt" role="status">0 of 8 reviewed</b></div>'
        '<button type="button" class="wd-btn wd-ghost" id="lw-reset">Reset checklist</button></div><div class="wd-card lv-checks" id="lw-checks">%s</div></div></section>'
        '<section class="blc-sec wd-sec" id="faq"><div class="blc-wrap">%s<div class="blc-accs">%s</div><p class="wd-fine">General information, not legal, tax or immigration advice. Requirements change; confirm with the relevant authority before acting.</p></div></section>%s'
    ) % (head('The essential guide', 'Everything you need to know <em>before moving</em>', 'Eleven topics, from your visa to your first payslip. Each links to the official source and to the help we offer.'), nav, arts,
         head('Your first 90 days', 'From planning <em>to feeling at home</em>'),
         head('Interactive relocation planner', 'Make a plan <em>for your circumstances</em>'),
         head('Budget planner', 'Estimate your <em>first-year living costs</em>', 'Enter your own household estimates in AED. Monthly items are multiplied by 12.'), costs,
         head('Readiness', 'Relocation readiness <em>checklist</em>'), chk,
         head('Questions', 'Frequently asked <em>questions</em>'), faq(FAQ),
         wa_form('Brightlink relocation support', 'Make Dubai <em>your next chapter.</em>', 'Our team can assist with residency, company formation, document attestation and related administrative services.', [('Full name', 'name', 'text', ''), ('Email', 'email', 'email', ''), ('Tell us about your plans', 'plans', 'textarea', '')], 'Continue to WhatsApp', 'Hello Brightlink, I need relocation assistance.'))


SCRIPT = r'''<script>(function(){var q=function(s){return document.getElementById(s)};if(!q('lw-p'))return;var fm=function(n){return 'AED '+Math.round(n).toLocaleString('en-AE')};
var P={'Employee':'Confirm your job offer, work permit and residence visa.','Business owner':'Compare licence jurisdictions, activities, banking and compliance.','Remote worker':'Check virtual work residency eligibility and your overseas income evidence.','Family member':'Check sponsorship eligibility and attest your civil certificates.','Investor or retiree':'Check the investment or retirement residency requirements.'};
function plan(){var p=q('lw-p').value,h=Math.max(1,+q('lw-h').value||1),d=q('lw-d').value;q('lw-r').textContent=P[p]+' Plan housing and costs for '+h+' household member'+(h>1?'s':'')+'. '+(d==='Within 30 days'?'Prioritise entry documents and temporary accommodation.':'Allow time to prepare and attest documents.');
q('lw-wa').href='https://wa.me/971566556645?text='+encodeURIComponent('Hello Brightlink, I need relocation assistance. Profile: '+p+'; household: '+h+'; timing: '+d)}
['lw-p','lw-h','lw-d'].forEach(function(i){q(i).addEventListener('input',plan);q(i).addEventListener('change',plan)});plan();
var cs=[].slice.call(document.querySelectorAll('.lw-cost'));function bud(){var a=cs.map(function(x){return [x.dataset.l,Math.max(0,+x.value||0)*(+x.dataset.m)]}),t=a.reduce(function(s,x){return s+x[1]},0);q('lw-total').textContent=fm(t);q('lw-month').textContent=fm(t/12)+' monthly equivalent';
q('lw-lines').innerHTML=a.filter(function(x){return x[1]>0}).map(function(x){return '<div class="wd-line"><span>'+x[0]+'</span><b>'+fm(x[1])+'</b></div>'}).join('')}cs.forEach(function(x){x.addEventListener('input',bud)});bud();
var ch=[].slice.call(document.querySelectorAll('#lw-checks input'));function pr(){var n=ch.filter(function(x){return x.checked}).length;q('lw-bar').style.width=(n/ch.length*100)+'%';q('lw-pt').textContent=n+' of '+ch.length+' reviewed'}ch.forEach(function(x){x.addEventListener('change',pr)});q('lw-reset').addEventListener('click',function(){ch.forEach(function(x){x.checked=false});pr()});pr();
var links=[].slice.call(document.querySelectorAll('.lw-nav a'));if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting)links.forEach(function(l){l.classList.toggle('on',l.getAttribute('href')==='#'+en.target.id)})})},{rootMargin:'-40% 0px -55% 0px'});document.querySelectorAll('.lw-art').forEach(function(a){io.observe(a)})}})();</script>'''
