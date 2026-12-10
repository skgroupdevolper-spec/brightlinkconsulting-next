"""/uae-driving-licence/ : UAE driving licence and roads guide (client brief, Brightlink theme). Dubai RTA figures as given
in the client's brief (checked against RTA pages on 10 Dec 2026); visitors are told to verify with RTA. Browser only."""
import html as H
import json
import os
from why_dubai import head
from living_pages import faq, cta, wa_form

def e(t): return H.escape(t, quote=True)
ROWS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'driving_countries.json'), encoding='utf-8'))
RTA = 'https://www.rta.ae/wps/portal/rta/ae/home/rta-services/service-details?serviceId=121'
RTA_GV = 'https://www.rta.ae/wps/portal/rta/ae/home/rta-services/service-details?serviceId=617'

def tiles(items, num=False):
    return ''.join('<article class="wd-card">%s<h3>%s</h3><p>%s</p></article>' % ('<b class="wd-num">%02d</b>' % (i + 1) if num else '', e(t), e(p)) for i, (t, p) in enumerate(items))

def steps_card(title, steps):
    return '<article class="wd-card dl-ch"><h3>%s</h3><ol>%s</ol></article>' % (e(title), ''.join('<li>%s</li>' % e(s) for s in steps))

FAQ = [('Can every foreign licence be exchanged?', 'No. It depends on the issuing country, your nationality and the licence category. Check the official RTA list.'),
       ('Does a Golden Visa remove all tests?', 'No. Dubai’s training exemption for qualifying Golden Visa holders with a valid foreign licence is separate from any tests RTA may require.'),
       ('Can I drive as a tourist?', 'Only if your licence or international permit is accepted and your insurance and rental terms allow it.'),
       ('How long does a licence last?', 'Dubai exchange licences are usually issued for one year under age 21 and two years from age 21. Renewal periods vary by age and status.'),
       ('How long does the process take?', 'An exchange can be quick once documents are accepted; training routes depend on appointments, lessons and test results.'),
       ('What does Brightlink arrange?', 'Guidance, document preparation, translation and appointment support. You take any required tests yourself.')]
DOCS = ['Emirates ID', 'Residence visa details', 'Passport copy', 'Original foreign driving licence (if held)', 'Approved electronic eye test', 'Legal translation or verification, if requested', 'Photo or extra documents, if requested']
FEES = [('Traffic file', 200), ('Handbook', 50), ('Licence issuance', 600), ('Knowledge & innovation fee', 20), ('Eye test', 180), ('Translation', 0), ('Tests and training', 0), ('Service and other fees', 0)]


SPECIAL = [('Dubai resident', 'Emirates ID, valid original overseas licence and electronic vision test. Add certified translation or verification where required.'),
           ('Employment visa from another emirate', 'For exchange in Dubai, demonstrate employment at the Dubai branch of your sponsoring company. Prepare both branch trade licences and an employer confirmation. A Dubai tenancy alone is insufficient.'),
           ('Personal sponsorship outside Dubai', 'Normally apply in the emirate that issued your residence. Adding a category in Dubai has separate proof requirements.'),
           ('Diplomatic applicants', 'Prepare diplomatic passport and card, original licence, vision result and valid MOFA letter. Qualifying accredited diplomats and eligible family members may receive fee exemptions with MOFA confirmation.'),
           ('People of Determination', 'Medical referral or a supporting medical report may be needed depending on the card issuer and vehicle class.'),
           ('GCC nationals', 'Eligible GCC passport holders may exchange in Dubai regardless of Emirates ID issuance location. GCC-issued originals must be surrendered where required.')]


def special():
    return ('<section class="blc-sec wd-sec" id="dl-special"><div class="blc-wrap">%s<div class="wd-grid3">%s</div></div></section>'
            % (head('Special circumstances', 'Documents for <em>your individual situation</em>'), ''.join('<article class="wd-card"><h3>%s</h3><p>%s</p></article>' % (e(a), e(b)) for a, b in SPECIAL)))


def body():
    h = _body()
    i = h.find('<section class="blc-sec wd-sec" id="dl-fees"')
    return h[:i] + special() + h[i:] if i > 0 else h + special()


def _body():
    rows = ''.join('<tr><th scope="row">%s</th><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>' % tuple(e(c) for c in r) for r in ROWS)
    chk = ''.join('<label class="wd-ok lv-chk"><input type="checkbox"><span>%s</span></label>' % e(d) for d in DOCS)
    fees = ''.join('<label class="wd-f"><span>%s (AED)</span><input class="dl-fee" type="number" min="0" value="%d" inputmode="numeric"></label>' % (e(n), v) for n, v in FEES)
    opt = lambda xs: ''.join('<option>%s</option>' % e(x) for x in xs)
    return (
        '<section class="blc-sec wd-sec" id="dl-routes"><div class="blc-wrap">%s<div class="wd-grid3 lv-g4">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="eligibility"><div class="blc-wrap">%s<div class="wd-plan"><div class="wd-card wd-in">'
        '<label class="wd-f"><span>Residence status</span><select id="dl-s">%s</select></label><label class="wd-f"><span>Emirate</span><select id="dl-e">%s</select></label>'
        '<label class="wd-f"><span>Passport nationality</span><input id="dl-n" placeholder="e.g. Canadian"></label><label class="wd-f"><span>Licence issuing country</span><input id="dl-c" placeholder="e.g. Canada"></label>'
        '<label class="wd-f"><span>Current licence</span><select id="dl-l">%s</select></label><button type="button" class="wd-btn" id="dl-go">Check pathway</button></div>'
        '<div class="wd-budget" aria-live="polite"><span class="blc-kicker">Your preliminary pathway</span><h3 class="lv-res" id="dl-r">Answer the questions</h3><p class="lv-adv" id="dl-g">Complete the fields to explore your options.</p>'
        '<a class="wd-btn" id="dl-wa" href="https://wa.me/971566556645" target="_blank" rel="noopener">Confirm with Brightlink</a><small>Not an official eligibility decision. Country, nationality, licence category and emirate rules must be verified.</small></div></div></div></section>'
        '<section class="blc-sec wd-sec" id="dl-countries"><div class="blc-wrap">%s<div class="nb-bar"><input id="dl-q" type="search" aria-label="Search issuing country or condition" placeholder="e.g. Canada, Türkiye, translation"></div>'
        '<p class="nb-count" id="dl-cn" role="status"></p><div class="wd-tw"><table class="wd-table" id="dl-t"><thead><tr><th scope="col">Licence origin</th><th scope="col">Passport rule</th><th scope="col">Translation / certificate</th><th scope="col">Surrender original</th><th scope="col">Vehicle categories</th></tr></thead><tbody>%s</tbody></table></div>'
        '<p class="wd-fine">RTA lists 60 eligible origins; only 41 detailed rows are shown here, so a missing country is not necessarily ineligible. US state rules need confirming, especially Texas. Singapore has a separate assessment route. <a href="%s" target="_blank" rel="noopener noreferrer">See the complete official RTA table ↗</a></p>'
        '<div class="wd-grid3">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="dl-docs-s"><div class="blc-wrap">%s<div class="wd-grid3">%s</div></div></section>'
        '<section class="blc-sec wd-sec" id="dl-fees"><div class="blc-wrap">%s<div class="wd-grid3 dl-fee-g">'
        '<article class="wd-card"><h3>Standard exchange</h3><b class="dl-big">AED 1,050</b><p>File 200 · Licence 600 · Handbook 50 · Vision test 180 · Knowledge and innovation 20.</p></article>'
        '<article class="wd-card"><h3>Category addition</h3><b class="dl-big">AED 400</b><p>Licence 200 · Vision test 180 · Knowledge and innovation 20.</p></article>'
        '<article class="wd-card"><h3>Physical card delivery</h3><b class="dl-big">From AED 20</b><p>Standard AED 20, same day AED 35, two-hour AED 50, GCC international AED 50, where available.</p></article></div>'
        '<p class="wd-fine">RTA lists eye tests at AED 140–180 depending on the provider; the totals above use AED 180. Tests, translations, delivery and Brightlink support can cost extra. Always confirm current fees on RTA.</p><a class="wd-btn" href="https://wa.me/971566556645?text=Hello%%20Brightlink%%2C%%20please%%20send%%20me%%20an%%20exact%%20quotation%%20for%%20my%%20UAE%%20driving%%20licence." target="_blank" rel="noopener">Request exact quotation</a></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="dl-how"><div class="blc-wrap">%s<div class="wd-grid3">%s%s%s</div>'
        '<p class="wd-fine">RTA treats a completed exchange as instant; that excludes preparation, verification, tests and delivery. Digital licences are in the RTA Dubai app. First exchange: one year under 21, two years from 21. Adding a category keeps your current expiry.</p>'
        '<a class="wd-btn" href="%s" target="_blank" rel="noopener noreferrer">Open the official RTA service ↗</a></div></section>'
        '<section class="wd-dark" id="dl-golden"><div class="blc-wrap"><span class="blc-kicker">Golden Visa holders</span><h2>A different route to driving</h2><div class="io-res">'
        '<div><b>01</b><h3>Valid overseas licence</h3><p>Dubai RTA gives a training exemption to qualifying Golden Visa holders with a valid foreign licence.</p></div>'
        '<div><b>02</b><h3>Required assessments</h3><p>Where tests are needed, theory and road tests may be arranged on the same day, subject to availability.</p></div>'
        '<div><b>03</b><h3>Licence issuance</h3><p>Successful applicants may get faster issuance. A Golden Visa alone does not guarantee a licence.</p></div></div>'
        '<a class="wd-btn" href="%s" target="_blank" rel="noopener noreferrer">Check RTA Golden Visa conditions ↗</a></div></section>'
        '<section class="blc-sec wd-sec" id="dl-compare"><div class="blc-wrap">%s<div class="wd-tw"><table class="wd-table"><thead><tr><th scope="col">Route</th><th scope="col">Training</th><th scope="col">Tests</th><th scope="col">Key condition</th></tr></thead><tbody>'
        '<tr><th scope="row">Exchange</th><td>Usually not required</td><td>Depends on licence origin</td><td>Eligible licence and nationality</td></tr>'
        '<tr><th scope="row">Golden Visa</th><td>Exemption for qualifying valid licence holders in Dubai</td><td>As required by RTA</td><td>Valid foreign licence and Golden Visa</td></tr>'
        '<tr><th scope="row">Golden chance</th><td>Knowledge training under the Dubai RTA route</td><td>Knowledge and road</td><td>Eligible non-exchangeable licence; one chance</td></tr>'
        '<tr><th scope="row">Standard learner</th><td>Required</td><td>Theory, yard and road tests</td><td>Approved institute registration</td></tr>'
        '<tr><th scope="row">Renewal</th><td>Normally not required</td><td>Eye test where applicable</td><td>Existing UAE licence</td></tr></tbody></table></div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="dl-prep"><div class="blc-wrap wd-plan"><div>%s<div class="lv-prog"><i><u id="dl-bar"></u></i><b id="dl-pt" role="status">0 of 7 reviewed</b></div>'
        '<div class="wd-card lv-checks" id="dl-docs">%s</div><button type="button" class="wd-btn wd-ghost" id="dl-reset">Reset checklist</button></div>'
        '<div><span class="blc-kicker">Budget</span><h2>Estimate your <em>licence budget</em></h2><div class="wd-plan dl-bud"><div class="wd-card wd-in">%s</div>'
        '<div class="wd-budget"><span class="blc-kicker">Estimated total</span><output id="dl-total"></output><div class="wd-bar" id="dl-barb" aria-hidden="true"></div>'
        '<small>Example Dubai exchange amounts; edit them for your route. Not a Brightlink quote.</small><a class="wd-btn" href="https://wa.me/971566556645?text=Hello%%20Brightlink%%2C%%20I%%20need%%20a%%20quote%%20for%%20a%%20driving%%20licence." target="_blank" rel="noopener">Request an exact quote</a></div></div></div></div></section>'
        '<section class="blc-sec wd-sec" id="dl-steps"><div class="blc-wrap">%s<div class="wd-path lv-p3">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="dl-roads"><div class="blc-wrap">%s<div class="wd-grid3">%s</div>'
        '<p class="wd-fine"><a href="https://www.salik.ae/" target="_blank" rel="noopener noreferrer">Salik</a> · <a href="https://www.parkin.ae/" target="_blank" rel="noopener noreferrer">Parkin</a> · <a href="https://www.rta.ae/" target="_blank" rel="noopener noreferrer">Dubai RTA</a> · <a href="https://moi.gov.ae/" target="_blank" rel="noopener noreferrer">Ministry of Interior</a> · <a href="https://www.tamm.abudhabi/" target="_blank" rel="noopener noreferrer">TAMM Abu Dhabi</a></p></div></section>'
        '<section class="blc-sec wd-sec" id="faq"><div class="blc-wrap">%s<div class="blc-accs">%s</div><p class="wd-fine">Dubai guidance checked against RTA service pages on 10 December 2026. Verify current requirements before applying.</p></div></section>%s'
    ) % (head('Choose your route', 'Driving licence <em>services</em>'),
         tiles([('Foreign licence exchange', 'Check whether your issuing country, nationality and licence category qualify.'), ('Golden Visa pathway', 'Valid foreign licence holders may qualify for a Dubai test route without training courses.'),
                ('First UAE licence', 'Register with an approved institute, complete the training and pass the tests.'), ('Renewal & replacement', 'Check expiry, eye test, fines and replacement requirements.')]),
         head('Interactive assessment', 'Which licence route <em>fits you?</em>'),
         opt(['Golden Visa holder', 'Other UAE resident', 'Visitor', 'Planning relocation']), opt(['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain']),
         opt(['Valid foreign licence', 'Expired foreign licence', 'No driving licence', 'Existing UAE licence']),
         head('Country-specific requirements', 'Can you exchange <em>your overseas licence?</em>', 'Search the verified RTA country rules below.'), rows, RTA,
         tiles([('Origins excluded by RTA', 'Andorra, Guam, Jersey, Liechtenstein, Monaco, Northern Mariana Islands and Puerto Rico.'), ('Two passports?', 'RTA looks at the passport used to enter Dubai. Entering on a non-qualifying passport can mean a new traffic file and tests.'),
                ('Existing training file', 'For some origins, an institute clearance and an embassy licence verification attested by MOFA may be needed.')]),
         head('Special circumstances', 'Documents for <em>your situation</em>'),
         tiles([('Dubai resident', 'Emirates ID, valid original overseas licence and electronic eye test. Add a certified translation or verification where required.'),
                ('Visa from another emirate', 'To exchange in Dubai, show you work at the Dubai branch of your sponsor: both branch trade licences and an employer letter. A Dubai tenancy alone is not enough.'),
                ('Personal sponsorship outside Dubai', 'Usually apply in the emirate that issued your residence. Adding a category in Dubai has separate proof rules.'),
                ('Diplomatic applicants', 'Diplomatic passport and card, original licence, eye test and a valid MOFA letter. Accredited diplomats and family may be fee-exempt with MOFA confirmation.'),
                ('People of Determination', 'A medical referral or report may be needed, depending on the card issuer and vehicle class.'),
                ('GCC nationals', 'Eligible GCC passport holders can exchange in Dubai wherever their Emirates ID was issued. GCC-issued originals are surrendered where required.')]),
         head('Official fee reference', 'Exchange and <em>category addition</em>'),
         head('Application channels', 'How to complete <em>your exchange</em>'),
         steps_card('RTA website', ['Sign in with your ID details and OTP.', 'Submit your details and overseas licence with supporting files.', 'Complete the electronic eye test.', 'Show your original licence at an authorised centre; surrender it if required.', 'Pay after approval and choose delivery.']),
         steps_card('Dubai Now', ['Sign in with UAE PASS.', 'Open transport and driver services.', 'Choose licence exchange and complete the health declaration.', 'Upload both sides of the licence and confirm.', 'Visit a centre for original verification, then pay and choose delivery.']),
         steps_card('In-person service', ['Visit an authorised centre or participating institute.', 'Submit documents and verify licence data.', 'Open a traffic file if needed.', 'Pay and receive the licence after approval.']),
         RTA, RTA_GV,
         head('Compare', 'Compare the <em>available routes</em>'),
         head('Prepare your documents', 'Document <em>checklist</em>'), chk, fees,
         head('From application to the open road', 'Six steps <em>to your licence</em>'),
         ''.join('<div class="wd-step"><b class="wd-num">%02d</b><h3>%s</h3><p>%s</p></div>' % (i + 1, e(a), e(b)) for i, (a, b) in enumerate(
             [('Assess', 'Confirm your licence route.'), ('Prepare', 'Book the eye test and gather documents.'), ('Register', 'Open a traffic file or enrol at an institute.'),
              ('Complete', 'Exchange, or take the required training and tests.'), ('Receive', 'Pay the fees and get your licence.'), ('Maintain', 'Track the expiry and renew on time.')])),
         head('Roads & everyday driving', 'Driving in the UAE, <em>day to day</em>'),
         tiles([('Visitors & rental cars', 'Confirm your licence or international permit is accepted by the rental company and insurer.'), ('Salik & tolls', 'Dubai uses Salik road tolls; check charges and set up your account with Salik.'),
                ('Parking', 'Check zone signs, tariffs and payment methods with Parkin or the local operator.'), ('Vehicle registration', 'Arrange insurance, inspection where required and registration with the authority.'),
                ('Safe driving', 'Wear seat belts, keep to the limits, no handheld phones and never drive impaired.'), ('Emergencies', 'Police 999, ambulance 998. Follow the local accident reporting steps.')]),
         head('Questions', 'Frequently asked <em>questions</em>'), faq(FAQ),
         wa_form('Brightlink', 'Let Brightlink help <em>you get moving.</em>', 'Document preparation, translation and appointment support for your UAE licence.', [('Full name', 'name', 'text', ''), ('Email', 'email', 'email', ''), ('How can we help?', 'message', 'textarea', '')], 'Send enquiry via WhatsApp', 'Hello Brightlink, I have a UAE driving licence question.'))


SCRIPT = r'''<script>(function(){var q=function(s){return document.getElementById(s)};if(!q('dl-go'))return;var wa=function(t){return 'https://wa.me/971566556645?text='+encodeURIComponent(t)};
q('dl-go').addEventListener('click',function(){var s=q('dl-s').value,e=q('dl-e').value,l=q('dl-l').value,r,g;
if(l==='Existing UAE licence'){r='Renewal or replacement';g='Check the expiry, any fines and the eye test.'}
else if(s==='Visitor'){r='Driving as a visitor';g='Confirm your licence or international permit is accepted and your insurance covers you.'}
else if(s==='Planning relocation'){r='Prepare for residency first';g='Arrange your residence visa before opening a resident licence file.'}
else if(l==='Valid foreign licence'&&s==='Golden Visa holder'&&e==='Dubai'){r='Exchange or Golden Visa test route';g='Check exchange eligibility first. If tests are needed, you may qualify for the training exemption.'}
else if(l==='Valid foreign licence'){r='Exchange or experienced driver route';g='Check the official country and nationality rules; training or tests may apply.'}
else{r='Standard learner route';g='An approved driving institute confirms your training and test requirements.'}
q('dl-r').textContent=r;q('dl-g').textContent=g;q('dl-wa').href=wa('Hello Brightlink, please assess my driving licence. '+[s,e,q('dl-n').value,q('dl-c').value,l,r].join(' | '))});
var rows=[].slice.call(document.querySelectorAll('#dl-t tbody tr'));function f(){var t=q('dl-q').value.toLowerCase(),n=0;rows.forEach(function(r){r.hidden=r.textContent.toLowerCase().indexOf(t)<0;if(!r.hidden)n++});q('dl-cn').textContent=n+' of '+rows.length+' verified entries'}q('dl-q').addEventListener('input',f);f();
var ch=[].slice.call(document.querySelectorAll('#dl-docs input'));function pr(){var n=ch.filter(function(x){return x.checked}).length;q('dl-bar').style.width=(n/ch.length*100)+'%';q('dl-pt').textContent=n+' of '+ch.length+' reviewed'}ch.forEach(function(x){x.addEventListener('change',pr)});q('dl-reset').addEventListener('click',function(){ch.forEach(function(x){x.checked=false});pr()});pr();
var fe=[].slice.call(document.querySelectorAll('.dl-fee')),cl=['#EB2433','#141012','#ff8c95','#e7b84c','#9E0C17','#c9a27a','#6b6164','#f3b9c0'];
function calc(){var a=fe.map(function(x){return Math.max(0,+x.value||0)}),t=a.reduce(function(x,y){return x+y},0);q('dl-total').textContent='AED '+t.toLocaleString('en-AE');q('dl-barb').innerHTML=a.map(function(v,i){return '<span style="width:'+(t?v/t*100:0)+'%;background:'+cl[i]+'"></span>'}).join('')}
fe.forEach(function(x){x.addEventListener('input',calc)});calc()})();</script>'''

PAGE = {'path': '/uae-driving-licence/', 'crumb': ('Live & Work', '/live-and-work-in-dubai/'), 'title': 'UAE Driving Licence',
        'seo_title': 'UAE Driving Licence | Exchange, Golden Visa Route & Roads Guide | Brightlink',
        'desc': 'Dubai driving licence exchange, the Golden Visa test route, first licence, renewal, fees, country rules and everyday road essentials.',
        'lead': 'Move confidently from a foreign licence to UAE driving privileges. Explore exchange, testing, renewal and everyday road essentials.',
        'chips': ['Licence exchange', 'Golden Visa route', 'Country rules'], 'blocks': [('raw', 'dl')]}
