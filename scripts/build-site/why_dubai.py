"""/why-dubai/ featured page (client's design brief, Brightlink theme). Forms open WhatsApp; the budget tool is the visitor's own figures."""
import html as H

def e(t): return H.escape(t, quote=True)

STATS = [('100%', 'Foreign ownership available for many business activities'), ('0%', 'UAE personal income tax on salaries'),
         ('10 years', 'Golden Visa for qualifying applicants'), ('AED 2M', 'Qualifying property investment for a property Golden Visa')]
ADV = [('globe', 'Global connectivity', 'Access markets across Asia, Europe, Africa and the Middle East through major aviation and logistics networks.'),
       ('chart', 'Business-friendly environment', 'Choose from mainland and free zone structures suited to different activities and expansion plans.'),
       ('home', 'Property opportunities', 'Explore residential, commercial and off-plan property, with ownership rules varying by location.'),
       ('coins', 'Competitive tax framework', 'The UAE has no personal income tax on salaries. Corporate tax and VAT obligations may apply.'),
       ('heart', 'Quality of life', 'International schools, healthcare, leisure and a multicultural community support family relocation.'),
       ('star', 'Long-term residency', 'Explore Golden Visa, investor, employment and family residency pathways based on your eligibility.')]
ICON = {'globe': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18', 'chart': 'M3 3v18h18M7 15l4-4 3 3 6-7',
        'home': 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6', 'coins': 'M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3ZM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',
        'heart': 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z', 'star': 'm12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z'}
TABS = [('Start a business', 'Launch your UAE company', 'Choose a jurisdiction and licence that match your activity, ownership and day-to-day needs.',
         ['Mainland, free zone and offshore structure guidance', 'Trade licensing and corporate bank account assistance', 'Tax registration, accounting and ongoing compliance'], 'Discuss company formation'),
        ('Invest in property', 'Invest in Dubai real estate', 'Check ownership eligibility, costs, developer terms and residency options before you commit.',
         ['Ready and off-plan property considerations', 'Property investor and Golden Visa eligibility review', 'Valuation and documentation support'], 'Discuss property investment'),
        ('Relocate with family', 'Make Dubai your home', 'Plan your residency and your family’s move with a dedicated advisor.',
         ['Family and dependent visas', 'Document attestation and legal translation', 'Medical, Emirates ID and residency assistance'], 'Plan your relocation'),
        ('Expand globally', 'Build an international business base', 'Find the right structure for trading, consulting, technology or international operations.',
         ['Jurisdiction and activity assessment', 'Banking and compliance preparation', 'Corporate administration and PRO support'], 'Discuss expansion')]
CMP = [('Typical purpose', 'UAE market operations', 'Sector-focused or international business', 'Holding or international structures'),
       ('Local operations', 'Subject to licensed activity', 'May need additional permissions', 'Generally not for local trading'),
       ('Residency', 'Subject to eligibility and quota', 'Depends on package and eligibility', 'Generally no direct visa entitlement'),
       ('Tax treatment', 'Standard UAE tax rules', 'Qualifying income can be treated differently', 'Depends on structure and tax status')]
LIFE = [('01 / Family', 'Make room for your future.', 'Residential communities, international schools, healthcare and family sponsorship options.'),
        ('02 / Talent', 'Build a global career.', 'Professional networks, employment pathways and an internationally connected workforce.'),
        ('03 / Lifestyle', 'Live beyond the office.', 'From waterfront neighbourhoods to cultural destinations, Dubai offers many ways to live.')]
SECTORS = [('Real estate', 'Residential, commercial and development opportunities.'), ('Trade & logistics', 'Regional distribution, import, export and international commerce.'),
           ('Technology', 'Digital services, software and innovation-led businesses.'), ('Tourism & hospitality', 'Travel, accommodation, experiences and visitor services.'),
           ('Professional services', 'Consulting, financial support and specialist business services.'), ('E-commerce', 'Online retail and cross-border business models.')]
COSTS = [('Business costs', 'Licence, office, visas, banking and annual compliance.'), ('Property costs', 'Purchase price, registration, financing, service charges and maintenance.'),
         ('Residency costs', 'Government fees, medical, Emirates ID, insurance where required and professional support.')]
PATH = [('Consultation', 'Understand your goals and circumstances.'), ('Personalised plan', 'Review options, requirements and estimated costs.'),
        ('Application support', 'Prepare documents and coordinate the procedures.'), ('Ongoing assistance', 'Renewals, compliance and family needs.')]
FAQ = [('Can I obtain residency by purchasing property?', 'Qualifying property ownership may support a residency application. Golden Visa eligibility generally requires qualifying property investment of at least AED 2 million, subject to authority requirements.'),
       ('Can foreigners own a company in Dubai?', 'Full foreign ownership is available for many mainland and free zone activities. Restrictions and approvals may apply to certain activities.'),
       ('Is Dubai tax-free?', 'The UAE does not tax personal salaries. Corporate tax, VAT and other obligations may apply, including tax obligations in your home country.'),
       ('Can I get residency by buying property?', 'Qualifying property can support a residency application. A property Golden Visa generally needs a qualifying investment of at least AED 2 million, subject to the authorities’ requirements.'),
       ('Can I bring my family to Dubai?', 'Eligible residents can sponsor family members, subject to the immigration requirements for income or housing.'),
       ('Can I set up a company without living in Dubai?', 'Some structures allow non-resident shareholders. Banking, operational and licensing requirements are assessed separately.'),
       ('Which visa lets me stay the longest?', 'The Golden Visa runs for 10 years and is renewable. Investor, partner, employment and family visas are usually issued for two years.'),
       ('Mainland or free zone: which is better?', 'Mainland companies can trade anywhere in the UAE. Free zone companies suit international trade and services and are often quicker to open.'),
       ('How long does it take to move?', 'Many people have a licence and residence visa within a few weeks, depending on the route and approvals. We give you a timeline before you start.'),
       ('Does Brightlink guarantee approvals or returns?', 'No. Approvals are decided by the authorities, and investment performance depends on the market and your circumstances.'),
       ('Can Brightlink handle everything for me?', 'Yes. We look after the licence, visas, Emirates ID, bank account support and family visas, with one advisor following your file.')]


def ic(k, s=24):
    return '<svg viewBox="0 0 24 24" width="%d" height="%d" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="%s"/></svg>' % (s, s, ICON[k])


def head(k, h, p=''):
    return '<div class="wd-head"><span class="blc-kicker">%s</span><h2>%s</h2>%s</div>' % (e(k), h, '<p>%s</p>' % e(p) if p else '')


def body():
    stats = ''.join('<div><b>%s</b><p>%s</p></div>' % (e(a), e(b)) for a, b in STATS)
    adv = ''.join('<article class="wd-card"><i>%s</i><h3>%s</h3><p>%s</p></article>' % (ic(k), e(t), e(p)) for k, t, p in ADV)
    tabs = ''.join('<button type="button" role="tab" id="wdt%d" aria-controls="wdp%d" aria-selected="%s"%s>%s</button>' % (i, i, 'true' if i == 0 else 'false', '' if i == 0 else ' tabindex="-1"', e(t[0])) for i, t in enumerate(TABS))
    pans = ''.join('<div class="wd-panel" role="tabpanel" id="wdp%d" aria-labelledby="wdt%d"%s><div><h3>%s</h3><p>%s</p><a class="wd-link" href="#consult">%s →</a></div><ul>%s</ul></div>' % (
        i, i, '' if i == 0 else ' hidden', e(t[1]), e(t[2]), e(t[4]), ''.join('<li>%s</li>' % e(x) for x in t[3])) for i, t in enumerate(TABS))
    cmp_rows = ''.join('<tr><th scope="row">%s</th><td>%s</td><td>%s</td><td>%s</td></tr>' % tuple(e(x) for x in r) for r in CMP)
    life = ''.join('<article><span>%s</span><h3>%s</h3><p>%s</p></article>' % (e(a), e(b), e(c)) for a, b, c in LIFE)
    sec = ''.join('<article class="wd-card wd-s"><h3>%s</h3><p>%s</p></article>' % (e(a), e(b)) for a, b in SECTORS)
    costs = ''.join('<article class="wd-card"><b class="wd-num">%02d</b><h3>%s</h3><p>%s</p></article>' % (i + 1, e(a), e(b)) for i, (a, b) in enumerate(COSTS))
    path = ''.join('<div class="wd-step"><b class="wd-num">%02d</b><h3>%s</h3><p>%s</p></div>' % (i + 1, e(a), e(b)) for i, (a, b) in enumerate(PATH))
    faq = ''.join('<details class="blc-acc"><summary>%s</summary><div class="blc-acc-b"><p>%s</p></div></details>' % (e(q), e(a)) for q, a in FAQ)
    inp = lambda i, l, v: '<label class="wd-f"><span>%s</span><input id="%s" type="number" min="0" step="1000" value="%s" inputmode="numeric"></label>' % (e(l), i, v)
    return (
        '<section class="wd-stats-s" data-mounted="1" id="wd-stats"><div class="blc-wrap"><div class="wd-stats">%s</div></div></section>'
        '<section class="blc-sec wd-sec" id="advantages"><div class="blc-wrap">%s<div class="wd-grid3">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="opportunities"><div class="blc-wrap">%s<div class="wd-tabs" role="tablist" aria-label="What brings you to Dubai">%s</div>%s</div></section>'
        '<section class="blc-sec wd-sec" id="compare"><div class="blc-wrap">%s<div class="wd-tw"><table class="wd-table"><thead><tr><th scope="col">Consideration</th><th scope="col">Mainland</th><th scope="col">Free zone</th><th scope="col">Offshore</th></tr></thead><tbody>%s</tbody></table></div>'
        '<a class="wd-btn" href="#consult">Compare options with an advisor →</a></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="planner"><div class="blc-wrap">%s<div class="wd-plan"><div class="wd-card wd-in">%s%s%s%s</div>'
        '<div class="wd-budget"><span class="blc-kicker">Estimated first-year budget</span><output id="wd-total">AED 2,000,000</output><div class="wd-bar" id="wd-bar" aria-hidden="true"></div><div id="wd-lines"></div>'
        '<small>Your own figures only. Excludes anything you have not entered. Confirm fees, financing and tax separately.</small></div></div></div></section>'
        '<section class="blc-sec wd-sec" id="lifestyle"><div class="blc-wrap">%s<div class="wd-life">%s</div></div></section>'
        '<section class="wd-dark" id="residency"><div class="blc-wrap wd-split"><div><span class="blc-kicker">Invest today. Stay for tomorrow.</span><h2>More than an investment.<br>A place to belong.</h2>'
        '<p>Dubai offers several residency pathways for eligible investors, entrepreneurs, professionals and families. Brightlink helps you find the route that fits you.</p>'
        '<a class="wd-btn" href="/check-uae-golden-visa-eligibility-online/">Check your visa eligibility</a></div><div class="wd-res">'
        '<div><h3>10-year Golden Visa</h3><p>Long-term residency for qualifying property investors and other eligible categories.</p></div>'
        '<div><h3>Property investor residency</h3><p>Shorter-term residence options based on property ownership and the current requirements.</p></div>'
        '<div><h3>Business &amp; family residency</h3><p>Company-linked residence, employment and dependent sponsorship options.</p></div></div></div></section>'
        '<section class="blc-sec wd-sec" id="sectors"><div class="blc-wrap">%s<div class="wd-grid3">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="costs"><div class="blc-wrap">%s<div class="wd-grid3">%s</div><p class="wd-fine">Investment returns are not guaranteed. Review market risks, liquidity, legal obligations and total ownership costs independently.</p></div></section>'
        '<section class="blc-sec wd-sec" id="journey"><div class="blc-wrap">%s<div class="wd-path">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="faq"><div class="blc-wrap">%s<div class="blc-accs">%s</div></div></section>'
        '<section class="blc-sec wd-sec" id="consult"><div class="blc-wrap wd-split"><div><span class="blc-kicker">Start your Dubai journey</span><h2>Let’s build your UAE plan.</h2>'
        '<p>Tell us what you want to achieve. Our team will help you understand the options, requirements and next steps.</p><a class="wd-btn wd-ghost" href="https://wa.me/971566556645" target="_blank" rel="noopener">WhatsApp an advisor</a></div>'
        '<form class="wd-card wd-form" id="wd-enq" novalidate><h3>Request a consultation</h3><div class="wd-fg">'
        '<label class="wd-f"><span>Full name *</span><input name="Name" autocomplete="name" required></label><label class="wd-f"><span>Email *</span><input name="Email" type="email" autocomplete="email" required></label>'
        '<label class="wd-f"><span>WhatsApp / phone *</span><input name="Phone" type="tel" autocomplete="tel" required></label><label class="wd-f"><span>Country of residence</span><input name="Country" autocomplete="country-name"></label>'
        '<label class="wd-f wd-wide"><span>I am interested in *</span><select name="Interest" required><option value="">Select an option</option><option>Company formation</option><option>Property investment</option><option>Golden Visa</option><option>Family relocation</option><option>Tax and banking</option><option>Other</option></select></label>'
        '<label class="wd-f wd-wide"><span>Additional information</span><textarea name="Message" rows="3"></textarea></label>'
        '<label class="wd-ok wd-wide"><input type="checkbox" name="ok"><span>I agree to share these details with Brightlink on WhatsApp for this enquiry.</span></label>'
        '<p class="wd-err wd-wide" role="alert" hidden></p><button type="submit" class="wd-btn wd-wide">Continue to WhatsApp →</button></div>'
        '<p class="wd-fine">This opens a prefilled WhatsApp message for you to review and send. Nothing is stored on this page.</p></form></div></section>'
        '<section class="blc-sec wd-sec wd-soft wd-src"><div class="blc-wrap"><h3>Official information &amp; further reading</h3><p>Check current requirements with the '
        '<a href="https://u.ae/" target="_blank" rel="noopener noreferrer">UAE Government portal</a>, the <a href="https://tax.gov.ae/" target="_blank" rel="noopener noreferrer">Federal Tax Authority</a>, '
        'the <a href="https://dubailand.gov.ae/" target="_blank" rel="noopener noreferrer">Dubai Land Department</a> and <a href="https://www.investindubai.gov.ae/" target="_blank" rel="noopener noreferrer">Invest in Dubai</a>. Eligibility and regulations can change.</p></div></section>'
    ) % (stats,
         head('The Dubai advantage', 'Built for ambition. <em>Connected to the world.</em>', 'Dubai brings together international connectivity, modern infrastructure and a diverse economy, making it an attractive base for business and family life.'), adv,
         head('Find your opportunity', 'What brings you to <em>Dubai?</em>', 'Select your objective to explore the right starting point.'), tabs, pans,
         head('Choose your foundation', 'Three ways to establish <em>your presence.</em>', 'Compare the structures before committing to a licence or investment.'), cmp_rows,
         head('Interactive planning tool', 'Build your preliminary <em>investment budget.</em>', 'Enter your own estimated amounts. This is a planning tool, not a quotation or a return forecast.'),
         inp('wd-cap', 'Property purchase or business capital (AED)', '2000000'), inp('wd-set', 'One-time setup and transaction costs (AED)', '0'),
         inp('wd-ann', 'Annual operating and holding costs (AED)', '0'), inp('wd-res', 'Contingency reserve (AED)', '0'),
         head('Beyond business', 'A city for every <em>chapter of life.</em>'), life,
         head('Investment sectors', 'Explore a <em>diversified economy</em>'), sec,
         head('Plan with confidence', 'Understand the costs <em>before you invest</em>'), costs,
         head('Your partner on the ground', 'From your first question to <em>your next chapter.</em>', 'Brightlink brings business setup, immigration, document clearing and corporate support together under one point of contact.'), path,
         head('Frequently asked questions', 'Before you <em>make your move</em>'), faq)


SCRIPT = r'''<script>(function(){var T=[].slice.call(document.querySelectorAll('.wd-tabs [role=tab]'));if(!T.length)return;
function act(i,f){T.forEach(function(t,j){t.setAttribute('aria-selected',i===j);t.tabIndex=i===j?0:-1;document.getElementById('wdp'+j).hidden=i!==j});if(f)T[i].focus()}
T.forEach(function(t,i){t.addEventListener('click',function(){act(i)});t.addEventListener('keydown',function(e){var j=e.key==='ArrowRight'?(i+1)%T.length:e.key==='ArrowLeft'?(i+T.length-1)%T.length:null;if(j!==null){e.preventDefault();act(j,1)}})});
var ids=['wd-cap','wd-set','wd-ann','wd-res'],nm=['Capital','Setup','Annual costs','Reserve'],cl=['#EB2433','#141012','#ff8c95','#e7b84c'],fm=function(n){return 'AED '+n.toLocaleString('en-AE',{maximumFractionDigits:0})};
function up(){var v=ids.map(function(i){return Math.max(0,+document.getElementById(i).value||0)}),t=v.reduce(function(a,b){return a+b},0);document.getElementById('wd-total').textContent=fm(t);
document.getElementById('wd-bar').innerHTML=v.map(function(x,i){return '<span style="width:'+(t?x/t*100:0)+'%;background:'+cl[i]+'"></span>'}).join('');
document.getElementById('wd-lines').innerHTML=v.map(function(x,i){return '<div class="wd-line"><span><i style="background:'+cl[i]+'"></i>'+nm[i]+'</span><b>'+fm(x)+'</b></div>'}).join('')}
ids.forEach(function(i){document.getElementById(i).addEventListener('input',up)});up();
var f=document.getElementById('wd-enq');f.addEventListener('submit',function(ev){ev.preventDefault();var er=f.querySelector('.wd-err'),bad=null;
[].forEach.call(f.querySelectorAll('[required]'),function(x){var ok=x.value.trim()&&(x.type!=='email'||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.value));x.classList.toggle('bad',!ok);if(!ok&&!bad)bad=x});
if(bad){er.textContent='Please fill in the fields marked *.';er.hidden=false;bad.focus();return}if(!f.ok.checked){er.textContent='Please tick the consent box to continue.';er.hidden=false;return}er.hidden=true;
var m=['Hello Brightlink, I would like a Dubai consultation.'];[].forEach.call(f.querySelectorAll('input[name]:not([type=checkbox]),select,textarea'),function(x){if(x.value.trim())m.push(x.name+': '+x.value.trim())});
window.open('https://wa.me/971566556645?text='+encodeURIComponent(m.join('\n')),'_blank','noopener')})})();</script>'''
