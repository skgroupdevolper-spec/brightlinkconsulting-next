"""Dubai living guides from the client's briefs (Brightlink theme): Public Transport, Useful UAE Apps,
and the extra sections for the Virtual Work Visa page. Tools run in the browser only; nothing is stored."""
import html as H
import json
from why_dubai import head

def e(t): return H.escape(t, quote=True)
WA = 'https://wa.me/971566556645?text='

def cards(items, cls='wd-card'):
    return ''.join('<article class="%s"><b class="wd-num">%02d</b><h3>%s</h3><p>%s</p></article>' % (cls, i + 1, e(t), e(p)) for i, (t, p) in enumerate(items))

def wa_form(kick, h, p, fields, btn, intro, note='Opens WhatsApp with your message for you to review and send. Nothing is stored by this page.'):
    """an enquiry form that opens WhatsApp (fields: (label, name, kind, options))"""
    f = ''
    for lab, name, kind, opts in fields:
        if kind == 'select':
            ctl = '<select name="%s">%s</select>' % (name, ''.join('<option>%s</option>' % e(o) for o in opts))
        elif kind == 'textarea':
            ctl = '<textarea name="%s" rows="4" required></textarea>' % name
        else:
            ctl = '<input name="%s" type="%s" required%s%s>' % (name, kind, ' autocomplete="name"' if name == 'name' else ' autocomplete="email"' if kind == 'email' else '', (' placeholder="%s"' % e(opts)) if opts else '')
        f += '<label class="wd-f%s"><span>%s</span>%s</label>' % (' wd-wide' if kind == 'textarea' else '', e(lab), ctl)
    return ('<section class="blc-sec wd-sec wd-soft lv-enq"><div class="blc-wrap wd-split"><div><span class="blc-kicker">%s</span><h2>%s</h2><p class="lv-adv">%s</p></div>'
            '<form class="wd-card wd-form lv-waf" data-wa="%s" novalidate>%s<button type="submit" class="wd-btn">%s</button><small class="wd-fine">%s</small></form></div></section>') % (e(kick), h, e(p), e(intro), f, e(btn), e(note))


def faq(items):
    return ''.join('<details class="blc-acc"><summary>%s</summary><div class="blc-acc-b"><p>%s</p></div></details>' % (e(q), e(a)) for q, a in items)

def cta(k, h, p, msg, btn='Speak to an advisor'):
    return ('<section class="wd-dark"><div class="blc-wrap wd-split"><div><span class="blc-kicker">%s</span><h2>%s</h2><p>%s</p></div>'
            '<div><a class="wd-btn" href="%s%s" target="_blank" rel="noopener">%s ↗</a></div></div></section>') % (e(k), e(h), e(p), WA, msg, e(btn))

# ---------------------------------------------------------------- Public transport
MODES = [['Metro', 'public', 'Rail connections', 'Red and Green lines serve the main corridors. Check your nearest station and the last train.'],
         ['Public buses', 'public', 'Local connections', 'Reach communities beyond the rail lines and connect to stations.'],
         ['Dubai Tram', 'public', 'Waterfront districts', 'Useful around Dubai Marina and nearby districts; check the interchange points.'],
         ['Taxis & ride-hailing', 'road', 'Door to door', 'Use licensed taxis or approved booking apps; fares vary.'],
         ['Abra & marine transport', 'water', 'Creek and waterfront', 'Traditional creek crossings and scheduled marine routes.'],
         ['Car rental', 'road', 'Flexible travel', 'Check driving licence eligibility, insurance, Salik tolls and parking.'],
         ['Walking & cycling', 'road', 'Short local trips', 'Use designated paths and plan for the heat and safe crossings.'],
         ['Palm Monorail', 'public', 'Island connections', 'A separate service; check current operations and ticketing.']]
ADVICE = {'work': 'Compare Metro and bus connections to your workplace, including walking time and transfers.',
          'airport': 'Check rail access at your terminal. A licensed taxi may be easier with heavy luggage.',
          'family': 'Compare public transport with a licensed taxi, thinking about group size and accessibility.',
          'heritage': 'Use Metro and bus connections to the older districts, and try an abra across the creek.'}
TR_FAQ = [('Can I use one card for Metro and buses?', 'Yes. Eligible nol cards work across participating Metro, bus, tram and some marine services. Check the fare rules for your card.'),
          ('Is public transport available around the clock?', 'Operating hours vary by route, day and service. Check the current timetable before you travel.'),
          ('Can visitors rent a car?', 'It depends on where your licence was issued, your visitor status and the rental company. Check whether you need an international driving permit.'),
          ('How do I plan a commute before renting a home?', 'Compare door-to-door routes at the hours you will travel, including walking and transfers.'),
          ('Which airport terminals have Metro access?', 'Dubai International (DXB) Terminals 1 and 3 have Metro stations on the Red Line.'),
          ('Does Brightlink help with relocation?', 'Yes, with residency, family visas, Emirates ID, company setup and documents. Transport bookings and fares are handled by the operators.')]

def transport():
    modes_js = json.dumps(MODES)
    return (
        '<section class="blc-sec wd-sec" id="tr-intro"><div class="blc-wrap">%s<div class="wd-grid3">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="tr-modes"><div class="blc-wrap">%s<div class="wd-tabs" id="tr-f" role="group" aria-label="Transport filters">'
        '<button type="button" data-f="all" aria-pressed="true">All options</button><button type="button" data-f="public" aria-pressed="false">Public transport</button>'
        '<button type="button" data-f="road" aria-pressed="false">Road travel</button><button type="button" data-f="water" aria-pressed="false">Water travel</button></div>'
        '<div class="wd-grid3 lv-g4" id="tr-cards"></div></div></section>'
        '<section class="blc-sec wd-sec" id="tr-plan"><div class="blc-wrap wd-split"><div>%s<label class="wd-f"><span>Choose your situation</span><select id="tr-sc">'
        '<option value="work">Daily office commute</option><option value="airport">Airport arrival with luggage</option><option value="family">Family outing</option><option value="heritage">Exploring historic Dubai</option></select></label></div>'
        '<div class="wd-budget"><span class="blc-kicker">Our suggestion</span><p class="lv-adv" id="tr-adv" aria-live="polite"></p><a class="lv-ext" href="https://www.rta.ae/" target="_blank" rel="noopener noreferrer">Check official routes on RTA ↗</a></div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="tr-compare"><div class="blc-wrap">%s<div class="wd-tw"><table class="wd-table"><thead><tr><th scope="col">Mode</th><th scope="col">Useful for</th><th scope="col">Payment</th><th scope="col">Considerations</th></tr></thead><tbody>'
        '<tr><th scope="row">Metro / tram</th><td>Regular corridor travel</td><td>nol</td><td>Station access and operating hours</td></tr>'
        '<tr><th scope="row">Bus</th><td>Local connections</td><td>nol</td><td>Traffic and timetable</td></tr>'
        '<tr><th scope="row">Taxi</th><td>Door-to-door trips</td><td>Meter or app quote</td><td>Traffic and surcharges</td></tr>'
        '<tr><th scope="row">Marine</th><td>Creek and waterfront journeys</td><td>Varies by service</td><td>Route and sailing times</td></tr>'
        '<tr><th scope="row">Rental car</th><td>Flexible multi-stop travel</td><td>Rental agreement</td><td>Parking, tolls, insurance</td></tr></tbody></table></div></div></section>'
        '<section class="blc-sec wd-sec" id="tr-budget"><div class="blc-wrap">%s<div class="wd-plan"><div class="wd-card wd-in">'
        '<label class="wd-f"><span>Travel days per month</span><input id="tr-days" type="number" min="0" max="31" value="22" inputmode="numeric"></label>'
        '<label class="wd-f"><span>Paid trips per day</span><input id="tr-trips" type="number" min="0" value="2" inputmode="numeric"></label>'
        '<label class="wd-f"><span>Average fare per trip (AED)</span><input id="tr-fare" type="number" min="0" step="0.5" value="5" inputmode="decimal"></label>'
        '<label class="wd-f"><span>Additional monthly travel (AED)</span><input id="tr-extra" type="number" min="0" value="200" inputmode="numeric"></label></div>'
        '<div class="wd-budget"><span class="blc-kicker">Estimated monthly budget</span><output id="tr-total"></output><div class="wd-bar" aria-hidden="true"><span id="tr-bar" style="background:#EB2433"></span><span id="tr-bar2" style="background:#e7b84c"></span></div><div id="tr-lines"></div>'
        '<small>Example figures you can change. Not official fares or live quotes.</small></div></div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="tr-nol"><div class="blc-wrap">%s<div class="wd-grid3 lv-g4">%s</div>'
        '<p class="wd-fine">Check current card prices, top-up rules and fare zones on <a href="https://www.rta.ae/" target="_blank" rel="noopener noreferrer">RTA’s official website</a>. Tap in and out where required.</p></div></section>'
        '<section class="blc-sec wd-sec" id="tr-arrive"><div class="blc-wrap">%s<div class="wd-grid3">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="tr-ess"><div class="blc-wrap">%s<div class="wd-grid3 lv-g4">%s</div>'
        '<p class="wd-fine"><a href="https://www.rta.ae/" target="_blank" rel="noopener noreferrer">RTA</a> · <a href="https://www.salik.ae/" target="_blank" rel="noopener noreferrer">Salik</a> · <a href="https://www.dubaiairports.ae/" target="_blank" rel="noopener noreferrer">Dubai Airports</a></p></div></section>'
        '<section class="blc-sec wd-sec" id="faq"><div class="blc-wrap">%s<div class="blc-accs">%s</div></div></section>%s'
    ) % (head('Getting around', 'Getting around the city, <em>made simpler.</em>', 'From your first airport arrival to the daily commute, these are the ways Dubai’s communities, business districts and leisure spots connect.'),
         cards([('One payment system', 'Use nol on participating public transport services.'), ('Connected districts', 'Combine rail, bus and walking for everyday journeys.'), ('Flexible travel', 'Choose taxis, rental cars or marine services when they suit you.')]),
         head('Explore your options', 'Find your way <em>around Dubai</em>'),
         head('Your daily commute', 'Which transport <em>suits your journey?</em>', 'Pick your situation and see where to start.'),
         head('Compare', 'Compare <em>transport choices</em>'),
         head('Budget tool', 'Estimate your <em>monthly transport costs</em>'),
         head('nol card', 'Understanding <em>your nol card</em>'),
         cards([('Silver', 'Stored-value card for regular standard-class travel.'), ('Gold', 'Access to Gold Class cabins at the Gold fare.'), ('Personalised', 'Registered card with eligible concession categories.'), ('Red Ticket', 'Paper ticket for occasional travel, subject to product rules.')]),
         head('Arriving in Dubai', 'From the airport <em>to your door</em>'),
         cards([('Dubai International (DXB)', 'Metro stations at Terminals 1 and 3. Taxis and other road links serve every terminal; check yours before you travel.'), ('Al Maktoum International (DWC)', 'Plan onward road transport in advance and check current bus links with the airport or RTA.'), ('Living near transport', 'When choosing a home, check the real walk to stations, shade, accessibility and the link to your workplace.')]),
         head('Travel essentials', 'Useful to <em>know before you go</em>'),
         cards([('Journey planning', 'Check RTA and S’hail for routes, schedules and disruptions.'), ('Driving and parking', 'Confirm licence eligibility, insurance, Salik tolls and parking charges.'), ('Accessible travel', 'Check station lifts, accessible vehicles and assistance before you travel.'), ('Travel etiquette', 'Follow cabin signs, priority seating and the rules on eating and drinking.')]),
         head('Questions', 'Frequently asked <em>questions</em>'), faq(TR_FAQ),
         cta('Make Dubai your home', 'Planning your next chapter in Dubai?', 'Talk to Brightlink about residency, family visas, company setup and relocation.', 'Hello%20Brightlink%2C%20I%20would%20like%20relocation%20assistance.')
    ), ('<script>(function(){var M=' + modes_js + ',A=' + json.dumps(ADVICE) + r''',q=function(s){return document.querySelector(s)};if(!q('#tr-cards'))return;
function draw(f){q('#tr-cards').innerHTML=M.filter(function(x){return f==='all'||x[1]===f}).map(function(x){return '<article class="wd-card"><span class="blc-kicker">'+x[2]+'</span><h3>'+x[0]+'</h3><p>'+x[3]+'</p></article>'}).join('')}
q('#tr-f').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;[].forEach.call(q('#tr-f').querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',String(x===b))});draw(b.dataset.f)});draw('all');
function sc(){q('#tr-adv').textContent=A[q('#tr-sc').value]}q('#tr-sc').addEventListener('change',sc);sc();
var n=function(i){return Math.max(0,+q(i).value||0)},fm=function(v){return 'AED '+v.toLocaleString('en-AE',{maximumFractionDigits:2})};
function calc(){var base=Math.min(31,n('#tr-days'))*n('#tr-trips')*n('#tr-fare'),ex=n('#tr-extra'),t=base+ex;q('#tr-total').textContent=fm(t);q('#tr-bar').style.width=(t?base/t*100:0)+'%';q('#tr-bar2').style.width=(t?ex/t*100:0)+'%';
q('#tr-lines').innerHTML='<div class="wd-line"><span><i style="background:#EB2433"></i>Regular trips</span><b>'+fm(base)+'</b></div><div class="wd-line"><span><i style="background:#e7b84c"></i>Other travel</span><b>'+fm(ex)+'</b></div><div class="wd-line"><span>Yearly estimate</span><b>'+fm(t*12)+'</b></div>'}
['#tr-days','#tr-trips','#tr-fare','#tr-extra'].forEach(function(i){q(i).addEventListener('input',calc)});calc()})();</script>''')

# ---------------------------------------------------------------- Useful UAE apps
APPS = [['UAE PASS', 'Government', 'Digital identity and access to participating government and private services.', 'https://uaepass.ae/'],
        ['DubaiNow', 'Government', 'Participating Dubai government and city services in one place.', 'https://www.digitaldubai.ae/'],
        ['UAEICP', 'Government', 'Federal identity, citizenship and residency services.', 'https://icp.gov.ae/'],
        ['Dubai Police', 'Government', 'Police services, traffic information and reporting.', 'https://www.dubaipolice.gov.ae/'],
        ['MOHRE', 'Business', 'Employment and labour services for eligible users.', 'https://www.mohre.gov.ae/'],
        ['EmaraTax', 'Business', 'Federal tax registration, filings and account services (web portal).', 'https://tax.gov.ae/'],
        ['RTA Dubai', 'Transport', 'Dubai transport and road services.', 'https://www.rta.ae/'],
        ['S’hail', 'Transport', 'Plan journeys across Dubai with the available transport options.', 'https://www.rta.ae/'],
        ['nol Pay', 'Transport', 'Manage supported nol card services on compatible phones.', 'https://www.rta.ae/'],
        ['Careem', 'Transport', 'Book rides and other everyday services.', 'https://www.careem.com/'],
        ['Salik', 'Transport', 'Manage Dubai road toll accounts.', 'https://www.salik.ae/'],
        ['DEWA', 'Home', 'Manage Dubai electricity and water accounts and bills.', 'https://www.dewa.gov.ae/'],
        ['Dubai REST', 'Home', 'Dubai Land Department property services.', 'https://dubailand.gov.ae/'],
        ['Bayut', 'Home', 'Browse property for sale and rent.', 'https://www.bayut.com/'],
        ['Property Finder', 'Home', 'Explore property listings and housing options.', 'https://www.propertyfinder.ae/'],
        ['Dubai Health', 'Health', 'Dubai Health facilities and patient services.', 'https://dubaihealth.ae/'],
        ['DHA', 'Health', 'Dubai Health Authority information and digital services.', 'https://www.dha.gov.ae/'],
        ['Talabat', 'Everyday', 'Order meals and groceries.', 'https://www.talabat.com/uae'],
        ['noon', 'Everyday', 'Shop online and get deliveries.', 'https://www.noon.com/uae-en/'],
        ['Carrefour UAE', 'Everyday', 'Groceries and household essentials.', 'https://www.carrefouruae.com/'],
        ['Visit Dubai', 'Explore', 'Attractions and ideas for exploring the city.', 'https://www.visitdubai.com/'],
        ['Dubai Calendar', 'Explore', 'Events and entertainment.', 'https://www.visitdubai.com/en/whats-on/dubai-events-calendar'],
        ['Emirates', 'Explore', 'Manage flight bookings and travel information.', 'https://www.emirates.com/'],
        ['e& UAE', 'Connectivity', 'Manage mobile and internet services.', 'https://www.etisalat.ae/'],
        ['du', 'Connectivity', 'Manage telecom accounts and plans.', 'https://www.du.ae/']]
APP_FAQ = [('Can tourists use UAE apps?', 'Many travel, shopping and transport apps accept visitors. Identity-linked government services may need residency or other verification.'),
           ('Do I need UAE PASS?', 'It is useful for participating digital services. Registration and verification depend on your status and the service.'),
           ('Are all apps free?', 'Many are free to install, but transactions, subscriptions and deliveries may carry fees.'),
           ('Do Dubai apps work in other emirates?', 'Federal services cover all emirates; local utilities, transport and municipal services may be specific to one emirate.'),
           ('Which apps should I set up first?', 'Usually a UAE mobile number, UAE PASS once you have an Emirates ID, your immigration portal, a transport app and your utility account.'),
           ('Can Brightlink help me settle in?', 'Yes. We help with residency, company setup, document clearing and related government procedures.')]
CHECKS = ['Set up a UAE mobile number', 'Register UAE PASS when eligible', 'Find your immigration service portal', 'Install your preferred transport app', 'Set up utility and housing accounts if needed', 'Save official health and emergency contacts']

def apps():
    cats = ['All'] + sorted(set(a[1] for a in APPS), key=[a[1] for a in APPS].index)
    chk = ''.join('<label class="wd-ok lv-chk"><input type="checkbox"><span>%s</span></label>' % e(c) for c in CHECKS)
    return (
        '<section class="wd-stats-s" data-mounted="1" id="ap-stats"><div class="blc-wrap"><div class="wd-stats lv-s3"><div><b>%d</b><p>Useful digital services</p></div><div><b>%d</b><p>Life and business categories</p></div><div><b>1</b><p>Personal setup checklist</p></div></div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="ap-dir"><div class="blc-wrap">%s<div class="nb-bar"><input id="ap-q" type="search" aria-label="Search apps" placeholder="Search apps, services or keywords"><div class="wd-tabs nb-f" id="ap-f" role="group" aria-label="Categories">%s</div></div>'
        '<p class="nb-count" id="ap-n" role="status"></p><div class="wd-grid3 lv-g4" id="ap-grid"></div></div></section>'
        '<section class="blc-sec wd-sec" id="ap-check"><div class="blc-wrap wd-split"><div>%s<div class="lv-prog"><i><u id="ap-bar"></u></i><b id="ap-pt" role="status">0 of %d completed</b></div><button type="button" class="wd-btn wd-ghost" id="ap-reset">Reset checklist</button></div>'
        '<div class="wd-card lv-checks" id="ap-checks">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="ap-safe"><div class="blc-wrap">%s<div class="wd-grid3">%s</div></div></section>'
        '<section class="blc-sec wd-sec" id="faq"><div class="blc-wrap">%s<div class="blc-accs">%s</div><p class="wd-fine">Independent guide. Brightlink is not affiliated with the providers listed; names belong to their owners. Check availability and requirements with each provider.</p></div></section>%s'
    ) % (len(APPS), len(cats) - 1,
         head('Explore the directory', 'Find the right app <em>for your day</em>', 'Search by name or choose a category. Each card links to the official provider, where you will find its download options.'),
         ''.join('<button type="button" data-c="%s" aria-pressed="%s">%s</button>' % (e(c), 'true' if c == 'All' else 'false', e(c)) for c in cats),
         head('Your first week', 'Build your <em>digital setup checklist</em>', 'New to the UAE? Tick off each step. Some services need an Emirates ID, a UAE mobile number or a verified account.'), len(CHECKS), chk,
         head('Digital safety', 'Download <em>with confidence</em>'),
         cards([('Verify the publisher', 'Use the provider’s official website to find its app store listing. Avoid unofficial APK files and lookalike apps.'), ('Protect your identity', 'Never share passwords or OTPs, and never approve an unexpected UAE PASS request.'), ('Check before paying', 'Confirm the service, recipient and amount. App availability and fees can change.')]),
         head('Questions', 'Frequently asked <em>questions</em>'), faq(APP_FAQ),
         cta('Beyond the apps', 'Make your move to the UAE simpler.', 'Talk to Brightlink about visas, business setup, family relocation and government procedures.', 'Hello%20Brightlink%2C%20I%20need%20assistance%20with%20settling%20in%20the%20UAE.')
    ), ('<script>(function(){var A=' + json.dumps(APPS) + r''',q=function(s){return document.querySelector(s)};if(!q('#ap-grid'))return;var c='All';
var esc=function(s){return String(s).replace(/[&<>"]/g,function(x){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]})};
function r(){var t=q('#ap-q').value.trim().toLowerCase(),m=A.filter(function(a){return (c==='All'||a[1]===c)&&a.slice(0,3).join(' ').toLowerCase().indexOf(t)>-1});
[].forEach.call(q('#ap-f').querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(b.dataset.c===c))});q('#ap-n').textContent=m.length+' services found';
q('#ap-grid').innerHTML=m.map(function(a){var ini=a[0].replace(/[^A-Za-z0-9& ]/g,'').split(' ').map(function(w){return w[0]}).join('').slice(0,2);return '<article class="wd-card lv-app"><i class="lv-mono">'+esc(ini)+'</i><span class="nb-tag">'+esc(a[1])+'</span><h3>'+esc(a[0])+'</h3><p>'+esc(a[2])+'</p><a href="'+a[3]+'" target="_blank" rel="noopener noreferrer">Official provider ↗</a></article>'}).join('')||'<p>No service matches your search.</p>'}
q('#ap-f').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;c=b.dataset.c;r()});q('#ap-q').addEventListener('input',r);r();
var ch=[].slice.call(document.querySelectorAll('#ap-checks input'));function p(){var n=ch.filter(function(x){return x.checked}).length;q('#ap-bar').style.width=(n/ch.length*100)+'%';q('#ap-pt').textContent=n+' of '+ch.length+' completed'}
ch.forEach(function(x){x.addEventListener('change',p)});q('#ap-reset').addEventListener('click',function(){ch.forEach(function(x){x.checked=false});p()});p()})();</script>''')

# ---------------------------------------------------------------- Virtual work visa additions
VW_FAQ = [('Can I keep my overseas job?', 'Yes. That is the purpose of the virtual work residence, subject to the permit conditions and your employer’s approval.'),
          ('Can freelancers and business owners apply?', 'Ask us to assess your overseas business or contract evidence; acceptance depends on the authority and the route.'),
          ('Can I bring my family?', 'Family sponsorship may be possible if you meet the separate sponsorship requirements.'),
          ('Can I work for a UAE employer?', 'No. Local employment needs its own work authorisation; this visa alone does not give it.'),
          ('Does UAE residency remove my overseas taxes?', 'No. Tax residency, employer obligations and foreign tax rules need an individual assessment.'),
          ('How much does the visa cost?', 'Fees depend on where you apply, your immigration status and the services you need. We confirm the final amount before you pay.'),
          ('Can I renew?', 'Yes, renewal is possible if you still meet the eligibility rules at the time.')]

def remote():
    docs = ''.join('<label class="wd-ok lv-chk"><input type="checkbox"><span>%s</span></label>' % e(d) for d in
                   ['Valid passport and recent photograph', 'Overseas employment or remote work evidence', 'Income or salary evidence', 'Health insurance', 'Medical fitness test arrangements', 'Current UAE visa details, if any'])
    steps = ''.join('<div class="wd-step"><b class="wd-num">%02d</b><h3>%s</h3><p>%s</p></div>' % (i + 1, e(a), e(b)) for i, (a, b) in enumerate(
        [('Eligibility & quotation', 'Review work arrangement, income and current immigration status.'), ('Document collection', 'Prepare supporting evidence and confirm insurance requirements.'), ('Immigration submission', 'Submitted to the authority; we follow it until the decision.'),
         ('Entry or status change', 'The inside or outside UAE procedure that applies to you.'), ('Medical & biometrics', 'Appointments booked and attended.'), ('Residency & Emirates ID', 'Residence approved and Emirates ID delivered.')]))
    inp = lambda i, l, v: '<label class="wd-f"><span>%s</span><input id="%s" type="number" min="0" value="%s" inputmode="numeric"></label>' % (e(l), i, v)
    return (
        '<section class="wd-stats-s" data-mounted="1" id="vw-stats"><div class="blc-wrap"><div class="wd-stats lv-s3"><div><b>1 year</b><p>Virtual work residence, renewable</p></div><div><b>US$3,500</b><p>Minimum monthly income under the published federal criteria</p></div><div><b>Self-sponsored</b><p>No UAE employer sponsor needed for this route</p></div></div></div></section>'
        '<section class="blc-sec wd-sec" id="vw-life"><div class="blc-wrap">%s<div class="wd-grid3">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="vw-check"><div class="blc-wrap">%s<div class="wd-plan"><form class="wd-card wd-in" id="vw-form" onsubmit="return false" novalidate>'
        '<label class="wd-f"><span>Your work arrangement</span><select id="vw-type"><option value="employee">Employee of an overseas company</option><option value="owner">Overseas business owner</option><option value="freelance">Independent freelancer</option><option value="local">Working for a UAE company</option></select></label>'
        '<label class="wd-f"><span>Documented monthly income (USD equivalent)</span><input id="vw-inc" type="number" min="0" value="3500" inputmode="numeric"></label>'
        '<label class="wd-ok"><input id="vw-proof" type="checkbox"><span>I can show evidence of remote work for an employer or business outside the UAE.</span></label>'
        '<label class="wd-ok"><input id="vw-ins" type="checkbox"><span>I have, or can arrange, suitable health insurance.</span></label>'
        '<button type="submit" class="wd-btn">Check preliminary eligibility</button></form>'
        '<div class="wd-budget" aria-live="polite"><span class="blc-kicker">Your eligibility overview</span><h3 class="lv-res" id="vw-res">Answer the questions</h3><p class="lv-adv" id="vw-exp">Complete the form to see a preliminary assessment.</p>'
        '<a class="wd-btn" id="vw-wa" href="%sHello%%20Brightlink%%2C%%20I%%20would%%20like%%20a%%20virtual%%20work%%20visa%%20consultation." target="_blank" rel="noopener">Ask an advisor to confirm</a>'
        '<small>Not an immigration decision. Nationality, documents and authority requirements can affect eligibility.</small></div></div></div></section>'
        '<section class="blc-sec wd-sec" id="vw-docs"><div class="blc-wrap wd-split"><div>%s<div class="lv-prog"><i><u id="vw-bar"></u></i><b id="vw-pt" role="status">0 of 6 prepared</b></div><p class="wd-fine">Bank statements, company records or other evidence may be requested depending on your profile.</p></div>'
        '<div class="wd-card lv-checks" id="vw-checks">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="vw-steps"><div class="blc-wrap">%s<div class="wd-path lv-p3">%s</div><p class="wd-fine">The order and timing vary by authority and case.</p></div></section>'
        '<section class="blc-sec wd-sec" id="vw-budget"><div class="blc-wrap">%s<div class="wd-plan"><div class="wd-card wd-in">%s%s%s%s</div>'
        '<div class="wd-budget"><span class="blc-kicker">Estimated first-year budget</span><output id="vw-total"></output><div class="wd-bar" id="vw-barb" aria-hidden="true"></div><div id="vw-lines"></div>'
        '<small>Example figures you can change, not market prices or a Brightlink quote. Add family, school, insurance and tax costs where they apply.</small></div></div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="vw-compare"><div class="blc-wrap">%s<div class="wd-tw"><table class="wd-table"><thead><tr><th scope="col">Feature</th><th scope="col">Virtual Work Visa</th><th scope="col">Freelance route</th><th scope="col">Employment visa</th></tr></thead><tbody>'
        '<tr><th scope="row">Purpose</th><td>Remote work for an overseas organisation</td><td>Permitted independent professional activity</td><td>Employment in the UAE</td></tr>'
        '<tr><th scope="row">Basis</th><td>Overseas work and income evidence</td><td>Freelance permit or licence and residency eligibility</td><td>Local employer and work permit</td></tr>'
        '<tr><th scope="row">Duration</th><td>One year, renewable if still eligible</td><td>Varies by scheme</td><td>Varies by scheme</td></tr></tbody></table></div>'
        '<p class="wd-fine">Virtual work residency does not replace a UAE trade licence or local work permit. Official reference: <a href="https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/residence-visa-for-working-outside-the-uae" target="_blank" rel="noopener noreferrer">UAE Government guidance</a>.</p></div></section>'
        '<section class="blc-sec wd-sec" id="vw-where"><div class="blc-wrap">%s<div class="wd-grid3">%s</div><p class="wd-fine">Think about the commute, internet, tenancy terms and family needs before you choose. <a href="/dubai-neighbourhoods/">Compare Dubai neighbourhoods</a>.</p></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="vw-faq"><div class="blc-wrap">%s<div class="blc-accs">%s</div></div></section>'
    ) % (head('A different way to work', 'Build your day <em>around your ambitions.</em>'),
         cards([('Connected workspace', 'Coworking spaces, serviced offices or home working. Check the internet before you sign a lease.'), ('International lifestyle', 'International schools, healthcare, dining and diverse residential communities.'), ('Global working hours', 'The UAE is on UTC+4 all year, with useful overlap with many international markets.')]),
         head('Interactive eligibility tool', 'Could the Virtual Work Visa <em>suit you?</em>'), WA,
         head('Prepare your application', 'Document <em>checklist</em>'), docs,
         head('Your residency journey', 'From consultation <em>to Emirates ID</em>'), steps,
         head('Relocation budget', 'Plan your <em>first year in Dubai</em>'),
         inp('vw-rent', 'Annual rent (AED)', '72000'), inp('vw-live', 'Monthly living costs (AED)', '3500'), inp('vw-work', 'Monthly coworking & transport (AED)', '1000'), inp('vw-once', 'One-time relocation and visa allowance (AED)', '8000'),
         head('Compare routes', 'Find the right <em>residency route</em>'),
         head('Where to live and work', 'Popular areas <em>for remote workers</em>'),
         cards([('Dubai Marina & JLT', 'Waterfront living, cafés and coworking options.'), ('Downtown & Business Bay', 'Central apartments close to the business districts.'), ('Dubai Hills & JVC', 'Residential communities worth a look for longer stays.')]),
         head('Remote work questions', 'Virtual Work Visa: <em>more questions</em>'), faq(VW_FAQ)
    ), (r'''<script>(function(){var q=function(s){return document.querySelector(s)};if(!q('#vw-form'))return;
q('#vw-form').addEventListener('submit',function(){var t=q('#vw-type').value,i=+q('#vw-inc').value||0,p=q('#vw-proof').checked,h=q('#vw-ins').checked,a,b;
if(t==='local'){a='Look at a local work route';b='A UAE employment visa or another work permit is likely the right route for you.'}
else if(i<3500){a='Income below the threshold';b='The published federal minimum is US$3,500 a month. Ask us about other routes.'}
else if(t!=='employee'||!p||!h){a='Needs a closer look';b='Your work evidence, insurance or business set-up needs an individual review by an advisor.'}
else{a='The basic criteria look met';b='Your answers match the preliminary income and overseas-work criteria. An advisor checks your documents and the authority requirements.'}
q('#vw-res').textContent=a;q('#vw-exp').textContent=b;q('#vw-wa').href='https://wa.me/971566556645?text='+encodeURIComponent('Hello Brightlink, I checked the Virtual Work Visa tool.\nArrangement: '+q('#vw-type').selectedOptions[0].text+'\nMonthly income (USD): '+i+'\nResult: '+a)});
var ch=[].slice.call(document.querySelectorAll('#vw-checks input'));function pr(){var n=ch.filter(function(x){return x.checked}).length;q('#vw-bar').style.width=(n/ch.length*100)+'%';q('#vw-pt').textContent=n+' of '+ch.length+' prepared'}ch.forEach(function(x){x.addEventListener('change',pr)});pr();
var ids=['vw-rent','vw-live','vw-work','vw-once'],nm=['Housing','Living costs','Workspace & transport','Relocation'],cl=['#EB2433','#141012','#ff8c95','#e7b84c'],fm=function(n){return 'AED '+Math.round(n).toLocaleString('en-AE')};
function bud(){var a=ids.map(function(x){return Math.max(0,+q('#'+x).value||0)}),v=[a[0],a[1]*12,a[2]*12,a[3]],s=v.reduce(function(x,y){return x+y},0);q('#vw-total').textContent=fm(s);
q('#vw-barb').innerHTML=v.map(function(x,i){return '<span style="width:'+(s?x/s*100:0)+'%;background:'+cl[i]+'"></span>'}).join('');
q('#vw-lines').innerHTML=v.map(function(x,i){return '<div class="wd-line"><span><i style="background:'+cl[i]+'"></i>'+nm[i]+'</span><b>'+fm(x)+'</b></div>'}).join('')+'<div class="wd-line"><span>Monthly average</span><b>'+fm(s/12)+'</b></div>'}
ids.forEach(function(x){q('#'+x).addEventListener('input',bud)});bud()})();</script>''')


TRANSPORT_PAGE = {'path': '/public-transport-dubai/', 'crumb': ('Live & Work', '/live-and-work-in-dubai/'), 'title': 'Transportation in Dubai',
                  'seo_title': 'Public Transport in Dubai | Metro, Bus, Taxi & nol | Brightlink',
                  'desc': 'A practical guide to Dubai Metro, buses, tram, taxis, abras and nol cards, with a commute helper and a monthly transport budget tool.',
                  'lead': 'From your first airport arrival to your everyday commute, discover the transport choices that connect Dubai’s communities, business districts and leisure destinations.',
                  'chips': ['Metro, bus, tram & taxi', 'nol card explained', 'Monthly budget tool'], 'blocks': [('raw', 'tr')]}
APPS_PAGE = {'path': '/useful-uae-apps/', 'crumb': ('Live & Work', '/live-and-work-in-dubai/'), 'title': 'Useful UAE Apps',
             'seo_title': 'Useful UAE Apps | Government, Transport, Home & Health | Brightlink',
             'desc': 'Essential UAE apps for government services, transport, housing, healthcare and everyday life, with a first-week setup checklist.',
             'lead': 'Discover the digital services that make settling in, travelling and managing everyday tasks easier across the Emirates.',
             'chips': ['25 official services', 'Setup checklist', 'Safety tips'], 'blocks': [('raw', 'ap')]}


# ---------------------------------------------------------------- Practical information
PI_TOPICS = [['Arrival', 'Entry & visas', 'Check entry eligibility before you book. Passport validity, visa needs and permitted stay depend on your nationality and status.', 'UAE Government', 'https://u.ae/'],
             ['Everyday', 'Currency & payments', 'The UAE dirham (AED) has 100 fils. Cards are widely accepted; carry some cash for small purchases and check exchange fees.', 'Central Bank', 'https://www.centralbank.ae/'],
             ['Everyday', 'Language & time', 'Arabic is the official language and English is widely used. Dubai is on Gulf Standard Time (UTC+4) all year.', 'UAE Government', 'https://u.ae/'],
             ['Everyday', 'Weather & clothing', 'Summers can be extremely hot. Plan outdoor time for cooler hours, carry water and use sun protection. Dress to suit the setting.', 'National Center of Meteorology', 'https://www.ncm.gov.ae/'],
             ['Arrival', 'Mobile & internet', 'Compare visitor SIM or eSIM plans from authorised providers. Residents may need ID for longer contracts.', 'TDRA', 'https://tdra.gov.ae/'],
             ['Everyday', 'Electricity & plugs', 'Dubai mainly uses Type G three-pin sockets, 230 V and 50 Hz. Check your appliances before using an adapter.', 'DEWA', 'https://www.dewa.gov.ae/'],
             ['Arrival', 'Getting around', 'Metro, buses, trams and taxis. Check routes and nol payment before you travel.', 'RTA', 'https://www.rta.ae/'],
             ['Safety', 'Culture & etiquette', 'Respect religious sites, local customs and privacy. Ask before photographing people, and check the rules on public behaviour and alcohol.', 'UAE Government', 'https://u.ae/'],
             ['Safety', 'Medication & healthcare', 'Arrange suitable medical cover. Check UAE rules for controlled medicines before you travel and carry your prescriptions.', 'MOHAP', 'https://mohap.gov.ae/'],
             ['Safety', 'Accessibility', 'Check step-free access, accessible transport and accommodation directly with providers before you travel.', 'RTA', 'https://www.rta.ae/'],
             ['Residents', 'Housing & utilities', 'Review tenancy terms, Ejari registration and utility deposits before you sign. Budget for moving and furnishing.', 'Dubai Land Department', 'https://dubailand.gov.ae/'],
             ['Residents', 'Banking & identity', 'Account opening depends on bank checks and documents. UAE PASS and Emirates ID unlock many digital services.', 'UAE PASS', 'https://uaepass.ae/'],
             ['Residents', 'Tax & employment', 'Understand your work permit, tax residence and business duties. UAE residence alone does not settle overseas tax.', 'Federal Tax Authority', 'https://tax.gov.ae/'],
             ['Safety', 'Ramadan & public holidays', 'Opening hours and services can change during Ramadan and holidays. Check venues and government offices in advance.', 'UAE Government', 'https://u.ae/']]
PI_COMMON = ['Check passport validity and entry eligibility', 'Arrange accommodation', 'Review medical insurance and medication rules', 'Prepare payment methods and a mobile plan', 'Save the emergency numbers']
PI_EXTRA = {'visitor': ['Check return or onward travel'], 'resident': ['Prepare residence visa and Emirates ID documents', 'Arrange tenancy and utilities'],
            'business': ['Confirm business licence and work permit', 'Prepare banking and tax documents']}
PI_FAQ = [('Can I work in Dubai on a tourist visa?', 'No. A visit visa does not allow work. Get the right work permit or residence visa before you start.'),
          ('Do I need cash?', 'Cards are widely used, but a little cash helps for small purchases. Check your bank’s fees.'),
          ('Can I bring prescription medicine?', 'Check the official rules for your medicine, including any approval needed, before you travel.'),
          ('Can I drive with my overseas licence?', 'It depends on your licence and whether you are a visitor or resident. Confirm with RTA and your rental company.'),
          ('What are the emergency numbers?', 'Police 999, ambulance 998 and fire / civil defence 997.'),
          ('How do I arrange long-term residency?', 'The route depends on work, investment, family or other circumstances. Brightlink can review your profile and file the application.')]

def practical():
    stats = '<div><b>AED</b><p>UAE dirham, 100 fils</p></div><div><b>UTC+4</b><p>Gulf Standard Time, all year</p></div><div><b>Arabic</b><p>Official language, English widely used</p></div>'
    inp = lambda i, l, v, c='': '<label class="wd-f"><span>%s</span><input id="%s"%s type="number" min="0" value="%s" inputmode="numeric"></label>' % (e(l), i, (' class="%s"' % c) if c else '', v)
    return (
        '<section class="wd-stats-s" data-mounted="1" id="pi-stats"><div class="blc-wrap"><div class="wd-stats lv-s3">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="pi-explore"><div class="blc-wrap">%s<div class="nb-bar"><input id="pi-q" type="search" aria-label="Search practical information" placeholder="Try currency, visas or healthcare">'
        '<div class="wd-tabs nb-f" id="pi-f" role="group" aria-label="Filter topics">%s</div></div><p class="nb-count" id="pi-n" role="status"></p><div class="wd-grid3 lv-g4" id="pi-grid"></div></div></section>'
        '<section class="blc-sec wd-sec" id="pi-check"><div class="blc-wrap wd-split"><div>%s<label class="wd-f"><span>I am travelling as</span><select id="pi-prof"><option value="visitor">Visitor</option><option value="resident">New resident</option><option value="business">Business owner</option></select></label>'
        '<div class="wd-card lv-checks" id="pi-tasks"></div></div><div class="wd-budget"><span class="blc-kicker">Preparation progress</span><output id="pi-pct">0%%</output><div class="lv-prog lv-prog-d"><i><u id="pi-bar"></u></i></div><p class="lv-adv" id="pi-note"></p>'
        '<button type="button" class="wd-btn wd-ghost" id="pi-reset">Reset checklist</button></div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="pi-budget"><div class="blc-wrap">%s<div class="wd-plan"><div class="wd-card wd-in">%s%s%s%s%s</div>'
        '<div class="wd-budget"><span class="blc-kicker">Estimated trip budget</span><output id="pi-total"></output><p class="lv-adv" id="pi-daily"></p><div class="wd-bar" id="pi-barb" aria-hidden="true"></div><div id="pi-lines"></div>'
        '<small>Example figures you can change. Not market quotations.</small></div></div></div></section>'
        '<section class="wd-dark" id="pi-sos"><div class="blc-wrap"><span class="blc-kicker">Save these numbers</span><h2>Emergency assistance</h2><p>For urgent emergencies anywhere in the UAE, call the right service.</p>'
        '<div class="lv-sos"><a href="tel:999"><b>999</b>Police</a><a href="tel:998"><b>998</b>Ambulance</a><a href="tel:997"><b>997</b>Fire / Civil Defence</a></div></div></section>'
        '<section class="blc-sec wd-sec" id="faq"><div class="blc-wrap">%s<div class="blc-accs">%s</div></div></section>%s'
    ) % (stats,
         head('Know before you go', 'Everyday essentials, <em>in one place.</em>', 'Search or filter the topics. Each card links to the official source.'),
         ''.join('<button type="button" data-c="%s" aria-pressed="%s">%s</button>' % (c, 'true' if c == 'All' else 'false', c) for c in ['All', 'Arrival', 'Everyday', 'Safety', 'Residents']),
         head('Your arrival plan', 'Ready <em>for Dubai?</em>', 'Organise your essentials. Requirements vary by traveller and residence category.'),
         head('Budget planner', 'Plan your <em>daily expenses.</em>', 'Enter your own estimated costs in AED.'),
         inp('pi-days', 'Number of days', '7'), inp('pi-c1', 'Accommodation per day (AED)', '350', 'pi-cost'), inp('pi-c2', 'Food per day (AED)', '100', 'pi-cost'),
         inp('pi-c3', 'Transport per day (AED)', '50', 'pi-cost'), inp('pi-c4', 'Other expenses per day (AED)', '100', 'pi-cost'),
         head('Questions', 'Frequently asked <em>questions</em>'), faq(PI_FAQ),
         wa_form('Brightlink Management Consultancy', 'Planning more <em>than a visit?</em>', 'Get assistance with UAE residency, company formation, document attestation and relocation.', [('Your name', 'name', 'text', ''), ('How can we help?', 'interest', 'select', ['Relocation guidance', 'Residence visa', 'Company formation', 'Document attestation'])], 'Continue on WhatsApp ↗', 'Hello Brightlink, I would like help with my move to Dubai.')
    ), ('<script>(function(){var T=' + json.dumps(PI_TOPICS) + ',C=' + json.dumps(PI_COMMON) + ',X=' + json.dumps(PI_EXTRA) + r''',q=function(s){return document.querySelector(s)};if(!q('#pi-grid'))return;var c='All';
var esc=function(s){return String(s).replace(/[&<>"]/g,function(x){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]})};
function r(){var t=q('#pi-q').value.trim().toLowerCase(),m=T.filter(function(a){return (c==='All'||a[0]===c)&&a.slice(0,3).join(' ').toLowerCase().indexOf(t)>-1});
[].forEach.call(q('#pi-f').querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(b.dataset.c===c))});q('#pi-n').textContent=m.length+' topics found';
q('#pi-grid').innerHTML=m.map(function(a){return '<article class="wd-card lv-app"><span class="nb-tag">'+esc(a[0])+'</span><h3>'+esc(a[1])+'</h3><p>'+esc(a[2])+'</p><a href="'+a[4]+'" target="_blank" rel="noopener noreferrer">'+esc(a[3])+' ↗</a></article>'}).join('')||'<p>No topic matches your search.</p>'}
q('#pi-f').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;c=b.dataset.c;r()});q('#pi-q').addEventListener('input',r);r();
function pr(){var a=[].slice.call(document.querySelectorAll('#pi-tasks input')),n=a.filter(function(x){return x.checked}).length,p=Math.round(n/a.length*100);q('#pi-pct').textContent=p+'%';q('#pi-bar').style.width=p+'%';q('#pi-note').textContent=n+' of '+a.length+' tasks completed'}
function tasks(){q('#pi-tasks').innerHTML=C.concat(X[q('#pi-prof').value]).map(function(t){return '<label class="wd-ok lv-chk"><input type="checkbox"><span>'+esc(t)+'</span></label>'}).join('');[].forEach.call(document.querySelectorAll('#pi-tasks input'),function(i){i.addEventListener('change',pr)});pr()}
q('#pi-prof').addEventListener('change',tasks);q('#pi-reset').addEventListener('click',tasks);tasks();
var cl=['#EB2433','#141012','#ff8c95','#e7b84c'],nm=['Accommodation','Food','Transport','Other'],fm=function(n){return 'AED '+Math.round(n).toLocaleString('en-AE')};
function bud(){var d=Math.min(365,Math.max(1,+q('#pi-days').value||1)),a=[].map.call(document.querySelectorAll('.pi-cost'),function(i){return Math.max(0,+i.value||0)}),s=a.reduce(function(x,y){return x+y},0);
q('#pi-total').textContent=fm(s*d);q('#pi-daily').textContent=fm(s)+' per day';q('#pi-barb').innerHTML=a.map(function(v,i){return '<span style="width:'+(s?v/s*100:0)+'%;background:'+cl[i]+'"></span>'}).join('');
q('#pi-lines').innerHTML=a.map(function(v,i){return '<div class="wd-line"><span><i style="background:'+cl[i]+'"></i>'+nm[i]+'</span><b>'+fm(v*d)+'</b></div>'}).join('')}
[].forEach.call(document.querySelectorAll('.pi-cost,#pi-days'),function(i){i.addEventListener('input',bud)});bud()})();</script>''')

# ---------------------------------------------------------------- Places to stay
ST_TYPES = [['Luxury resorts', 'Leisure', 'Beach access, resort dining and leisure facilities. Check what is included and any resort charges.'],
            ['City hotels', 'Business', 'Convenient for meetings and sightseeing. Check how close you are to where you actually need to be.'],
            ['Budget hotels', 'Value', 'Simple rooms for shorter visits. Compare the total cost and transport access.'],
            ['Serviced apartments', 'Extended', 'Kitchen and living space for longer visits. Check housekeeping and utilities.'],
            ['Holiday homes', 'Family', 'Furnished homes for families and groups. Check the holiday home permit and occupancy rules.'],
            ['Long-term rentals', 'Extended', 'Apartments and villas for relocation. Allow for deposits, Ejari and utilities.'],
            ['Airport hotels', 'Business', 'Useful for early flights and stopovers. Confirm terminal access and shuttles.'],
            ['Desert retreats', 'Leisure', 'A quieter escape outside the city. Confirm transfers and meals.'],
            ['Hostels & shared stays', 'Value', 'Shared or private rooms on a budget. Check privacy and house rules.']]
ST_AREAS = [('Downtown & Business Bay', 'Central sightseeing and business appointments.'), ('Marina & JBR', 'Waterfront walks and beach-focused stays.'), ('Palm Jumeirah', 'Resort-style stays and island living.'),
            ('Deira & Bur Dubai', 'Heritage districts and a wide range of options.'), ('Al Barsha', 'Residential and hotel options close to shopping.'), ('Dubai Hills & suburbs', 'Longer-term family living with good road links.')]
ST_CHECK = ['Confirm the location and your commute', 'Check the provider and its permits', 'Review the total price and deposits', 'Check cancellation and refund terms', 'Confirm facilities and accessibility', 'Save the booking confirmation and contact details']
ST_FAQ = [('Can I rent before I have an Emirates ID?', 'Hotels and licensed short stays usually accept your passport. Long-term tenancy and related services may need more documents; check with the provider.'),
          ('Are all charges included in the nightly rate?', 'Not always. Check taxes, the tourism dirham, cleaning, deposits and cancellation terms in the final quote.'),
          ('Is a serviced apartment good for remote work?', 'It can suit longer stays. Check the internet, a workspace, the kitchen and that you hold the right visa for your work.'),
          ('How do I verify a holiday home?', 'Check the operator and its Dubai holiday home permit before you pay.'),
          ('Where can I learn about tenancy registration?', 'The Dubai Land Department publishes the official tenancy and Ejari information. We can help with Ejari as part of your move.')]

def stay():
    areas = ''.join('<article class="wd-card"><h3>%s</h3><p>%s</p></article>' % (e(a), e(b)) for a, b in ST_AREAS)
    chk = ''.join('<label class="wd-ok lv-chk"><input type="checkbox"><span>%s</span></label>' % e(c) for c in ST_CHECK)
    inp = lambda i, l, v: '<label class="wd-f"><span>%s</span><input id="%s" type="number" min="0" value="%s" inputmode="numeric"></label>' % (e(l), i, v)
    return (
        '<section class="blc-sec wd-sec wd-soft" id="st-explore"><div class="blc-wrap">%s<div class="nb-bar"><input id="st-q" type="search" aria-label="Search accommodation" placeholder="Search hotels, apartments, family stays…">'
        '<div class="wd-tabs nb-f" id="st-f" role="group" aria-label="Filter stays">%s</div></div><p class="nb-count" id="st-n" role="status"></p><div class="wd-grid3" id="st-grid"></div></div></section>'
        '<section class="blc-sec wd-sec" id="st-areas"><div class="blc-wrap">%s<div class="wd-grid3">%s</div><p class="wd-fine"><a href="/dubai-neighbourhoods/">Explore our Dubai neighbourhood guide →</a></p></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="st-compare"><div class="blc-wrap">%s<div class="wd-tw"><table class="wd-table"><thead><tr><th scope="col">Stay type</th><th scope="col">Typical purpose</th><th scope="col">Facilities to check</th><th scope="col">Cost considerations</th></tr></thead><tbody>'
        '<tr><th scope="row">Hotel</th><td>Short visit</td><td>Housekeeping, breakfast</td><td>Nightly rate, taxes</td></tr><tr><th scope="row">Resort</th><td>Leisure</td><td>Beach, pool, dining</td><td>Meals, activities</td></tr>'
        '<tr><th scope="row">Serviced apartment</th><td>Extended stay</td><td>Kitchen, laundry</td><td>Utilities, cleaning</td></tr><tr><th scope="row">Holiday home</th><td>Flexible group stay</td><td>Kitchen, occupancy</td><td>Deposit, cleaning</td></tr>'
        '<tr><th scope="row">Residential rental</th><td>Relocation</td><td>Parking, furnishing</td><td>Rent, deposit, utilities, Ejari</td></tr></tbody></table></div></div></section>'
        '<section class="blc-sec wd-sec" id="st-budget"><div class="blc-wrap">%s<div class="wd-plan"><div class="wd-card wd-in">%s%s%s%s%s</div>'
        '<div class="wd-budget"><span class="blc-kicker">Estimated total stay cost</span><output id="st-total"></output><div class="wd-bar" id="st-barb" aria-hidden="true"></div><div id="st-lines"></div>'
        '<small>Example figures you can change. Add every tax, tourism charge and cleaning fee from your quote. Refundable deposits are separate.</small></div></div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="st-check"><div class="blc-wrap wd-split"><div>%s<div class="wd-card lv-checks" id="st-checks">%s</div></div>'
        '<div class="wd-budget"><span class="blc-kicker">Preparation progress</span><output id="st-pct">0%%</output><div class="lv-prog lv-prog-d"><i><u id="st-bar"></u></i></div>'
        '<p class="lv-adv">Check the cancellation terms, the total amount and that the provider is genuine before you pay.</p><button type="button" class="wd-btn wd-ghost" id="st-reset">Reset checklist</button></div></div></section>'
        '<section class="blc-sec wd-sec" id="st-move"><div class="blc-wrap">%s<div class="wd-grid3">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="faq"><div class="blc-wrap">%s<div class="blc-accs">%s</div><p class="wd-fine">General information, not a booking service. Official resources: <a href="https://www.dubaidet.gov.ae/" target="_blank" rel="noopener noreferrer">Dubai DET</a> · <a href="https://dubailand.gov.ae/" target="_blank" rel="noopener noreferrer">Dubai Land Department</a> · <a href="https://www.rta.ae/" target="_blank" rel="noopener noreferrer">RTA</a></p></div></section>%s'
    ) % (head('01 / Choose your experience', 'A stay for every <em>kind of journey</em>'),
         ''.join('<button type="button" data-c="%s" aria-pressed="%s">%s</button>' % (c, 'true' if c == 'All' else 'false', c) for c in ['All', 'Leisure', 'Business', 'Value', 'Extended', 'Family']),
         head('02 / Location matters', 'Explore Dubai <em>by lifestyle</em>'), areas,
         head('03 / Compare your options', 'Which accommodation <em>suits you?</em>'),
         head('04 / Budget planner', 'Know your <em>accommodation costs</em>'),
         inp('st-nights', 'Number of nights', '14'), inp('st-rate', 'Nightly room rate (AED)', '350'), inp('st-rooms', 'Number of rooms', '1'),
         inp('st-fees', 'Other nightly charges per room (AED)', '20'), inp('st-once', 'One-time charges (AED)', '150'),
         head('05 / Before you book', 'Your accommodation <em>checklist</em>'), chk,
         head('06 / Moving to Dubai', 'From a temporary stay <em>to a permanent base</em>'),
         cards([('Arrive', 'Book temporary accommodation close to your appointments or workplace.'), ('Explore', 'Visit communities, compare commutes and view homes before signing.'), ('Settle', 'Register your tenancy, connect utilities and complete your residency.')]),
         head('Questions', 'Frequently asked <em>questions</em>'), faq(ST_FAQ),
         wa_form('Brightlink relocation support', 'Make Dubai <em>your next home.</em>', 'Our team can assist with visa and relocation-related enquiries. Accommodation bookings and availability must be confirmed directly with providers.', [('Your name', 'name', 'text', ''), ('Purpose of stay', 'purpose', 'select', ['Holiday', 'Business visit', 'Remote work', 'Family relocation', 'Property investment']), ('Expected stay duration', 'duration', 'text', 'e.g. 30 days')], 'Discuss your plans on WhatsApp', 'Hello Brightlink, I am planning a stay in Dubai.')
    ), ('<script>(function(){var D=' + json.dumps(ST_TYPES) + r''',q=function(s){return document.querySelector(s)};if(!q('#st-grid'))return;var c='All';
var esc=function(s){return String(s).replace(/[&<>"]/g,function(x){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]})};
var IC={Leisure:'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',Business:'M4 21V5h10v16M14 9h6v12M7 8h2M7 12h2M7 16h2M17 13h1M17 17h1',Value:'M20 12 12 20 4 12V4h8zM8 8h.01',Extended:'M3 11l9-7 9 7M5 10v10h14V10',Family:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9'};
function r(){var t=q('#st-q').value.trim().toLowerCase(),m=D.filter(function(a){return (c==='All'||a[1]===c)&&a.join(' ').toLowerCase().indexOf(t)>-1});
[].forEach.call(q('#st-f').querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(b.dataset.c===c))});q('#st-n').textContent=m.length+' accommodation types';
q('#st-grid').innerHTML=m.map(function(a){return '<article class="wd-card"><i><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+IC[a[1]]+'"/></svg></i><span class="nb-tag">'+esc(a[1])+'</span><h3>'+esc(a[0])+'</h3><p>'+esc(a[2])+'</p></article>'}).join('')||'<p>No stay type matches your search.</p>'}
q('#st-f').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;c=b.dataset.c;r()});q('#st-q').addEventListener('input',r);r();
var cl=['#EB2433','#141012','#e7b84c'],nm=['Room charges','Nightly extras','One-time charges'],fm=function(n){return 'AED '+Math.round(n).toLocaleString('en-AE')};
function calc(){var v=function(i){return Math.max(0,+q('#st-'+i).value||0)},n=Math.max(1,Math.floor(v('nights'))),ro=Math.max(1,Math.floor(v('rooms'))),a=[n*ro*v('rate'),n*ro*v('fees'),v('once')],t=a.reduce(function(x,y){return x+y},0);
q('#st-total').textContent=fm(t);q('#st-barb').innerHTML=a.map(function(x,i){return '<span style="width:'+(t?x/t*100:0)+'%;background:'+cl[i]+'"></span>'}).join('');
q('#st-lines').innerHTML=a.map(function(x,i){return '<div class="wd-line"><span><i style="background:'+cl[i]+'"></i>'+nm[i]+'</span><b>'+fm(x)+'</b></div>'}).join('')}
['nights','rooms','rate','fees','once'].forEach(function(x){q('#st-'+x).addEventListener('input',calc)});calc();
var ch=[].slice.call(document.querySelectorAll('#st-checks input'));function pr(){var p=Math.round(ch.filter(function(x){return x.checked}).length/ch.length*100);q('#st-pct').textContent=p+'%';q('#st-bar').style.width=p+'%'}
ch.forEach(function(x){x.addEventListener('change',pr)});q('#st-reset').addEventListener('click',function(){ch.forEach(function(x){x.checked=false});pr()});pr()})();</script>''')


PRACTICAL_PAGE = {'path': '/practical-information-dubai/', 'crumb': ('Live & Work', '/live-and-work-in-dubai/'), 'title': 'Practical Information for Dubai',
                  'seo_title': 'Practical Information for Dubai | Visas, Money, Culture & Health | Brightlink',
                  'desc': 'Prepare for life and travel in Dubai: visas, currency, culture, transport, healthcare, emergency numbers and relocation, with an arrival checklist and budget planner.',
                  'lead': 'Practical information for your first visit, your next business trip or your new life in Dubai. Know what to prepare, how to get connected and where to find reliable help.',
                  'chips': ['14 essential topics', 'Arrival checklist', 'Emergency numbers'], 'blocks': [('raw', 'pi')]}
STAY_PAGE = {'path': '/places-to-stay-dubai/', 'crumb': ('Live & Work', '/live-and-work-in-dubai/'), 'title': 'Places to Stay in Dubai',
             'seo_title': 'Where to Stay in Dubai | Accommodation Guide | Brightlink',
             'desc': 'Explore Dubai accommodation, compare stay types and areas, and plan your travel or relocation budget with Brightlink.',
             'lead': 'A weekend by the sea, a month of remote work or a new family home. Explore accommodation that fits your plans, priorities and budget.',
             'chips': ['9 stay types', 'Area guide', 'Stay budget planner'], 'blocks': [('raw', 'st')]}
