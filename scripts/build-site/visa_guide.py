"""/uae-visa-guide/ : UAE entry and visa guide (client brief, Brightlink theme): passport checker with country directory,
pathway finder, visa categories, compare table, readiness checklist, budget planner and FAQ. Browser only; nothing is stored."""
import html as H
import json
import os
from why_dubai import head
from living_pages import cards, faq, cta

def e(t): return H.escape(t, quote=True)
ROWS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'visa_guide_countries.json'), encoding='utf-8'))
CATS = [['Tourist visa', 'Visit', 'Short leisure trips; apply in advance where required.', '/services/tourist-visa-uae/'],
        ['Visa on arrival', 'Visit', 'For eligible passports; check the permitted stay before you travel.', ''],
        ['Five-year multiple-entry tourist visa', 'Visit', 'Repeat visits, subject to financial, insurance and travel evidence.', '/services/tourist-visa-uae/'],
        ['Transit visa', 'Visit', 'For qualifying stopovers; check your airline’s arrangements.', ''],
        ['Family visit visa', 'Visit', 'Temporary visits to relatives, subject to sponsor and entry rules.', ''],
        ['Golden Visa', 'Residence', 'Long-term residency for qualifying investment or talent categories.', '/golden-visa/'],
        ['Green Visa', 'Residence', 'Self-sponsored routes for eligible professionals and investors.', '/services/green-visa-uae/'],
        ['Property investor visa', 'Residence', 'Residency linked to qualifying property ownership.', '/golden-visa/property-investor-visa/'],
        ['Employment visa', 'Residence', 'For authorised work in the UAE.', '/services/employment-visas/'],
        ['Virtual Work Visa', 'Residence', 'For qualifying overseas remote workers.', '/services/virtual-work-visa-uae/'],
        ['Freelance visa', 'Residence', 'A freelance permit or licence with residency.', '/services/freelancer-visa-uae/'],
        ['Family residence visa', 'Residence', 'For eligible dependants of a resident sponsor.', '/services/dependent-and-family-visas/'],
        ['Retirement visa', 'Residence', 'For applicants who meet the retirement criteria.', '/golden-visa/five-year-retirement-visa/'],
        ['Student residence visa', 'Residence', 'For eligible students and their sponsors.', '/services/student-visa-uae/'],
        ['Visa extension', 'Support', 'Review your options before your permitted stay ends.', '/services/uae-tourist-visa-extension/'],
        ['Status change & cancellation', 'Support', 'Check your current status before switching routes.', '/services/change-of-status-uae/']]
ROUTES = {'visit': ['Tourist or visit visa', 'Check passport-based entry eligibility and whether you need permission in advance.'], 'transit': ['Transit route', 'Check your airline and onward itinerary.'],
          'work': ['Employment visa', 'Your employer arranges the work permit and residence visa.'], 'remote': ['Virtual Work Visa', 'We review your overseas work and income evidence.'],
          'invest': ['Investor or Golden Visa', 'We review the investment type, ownership and qualifying criteria.'], 'family': ['Family residence visa', 'We review the sponsor’s eligibility and relationship documents.'],
          'study': ['Student residence visa', 'Confirm admission and the sponsorship arrangements.'], 'extend': ['Extension or status change', 'Check your current visa and expiry date before applying.']}
FAQ = [('How long should my passport be valid?', 'Visitors should usually have at least six months of validity on arrival. Confirm any exceptions with the authorities.'),
       ('Can I work on a tourist visa?', 'No. Get the right work permit and residence visa before taking up a job in the UAE.'),
       ('Can I extend my stay?', 'Some visit visas can be extended. Eligibility, costs and deadlines depend on the visa issued.'),
       ('Is a five-year tourist visa the same as residency?', 'No. It is a multiple-entry visitor visa with its own rules and stay limits, not a residence permit.'),
       ('How do I check my visa validity?', 'Use GDRFA for Dubai-issued visas or ICP for visas from the other emirates. Our visa validity checker shows the days left.'),
       ('Are fees refundable if a visa is rejected?', 'Read the written terms before paying. Government fees and refundable deposits are treated differently.')]
TASKS = ['Check passport validity', 'Confirm entry eligibility', 'Review visa details and permitted stay', 'Prepare accommodation and onward travel evidence', 'Arrange suitable travel insurance', 'Save your approval and emergency contacts']


def body():
    cats = ''.join('<button type="button" data-c="%s" aria-pressed="%s">%s</button>' % (c, 'true' if c == 'All' else 'false', c) for c in ['All', 'Visit', 'Residence', 'Support'])
    chk = ''.join('<label class="wd-ok lv-chk"><input type="checkbox"><span>%s</span></label>' % e(t) for t in TASKS)
    opt = lambda pairs: ''.join('<option value="%s">%s</option>' % (v, e(t)) for v, t in pairs)
    return (
        '<section class="blc-sec wd-sec" id="vg-check"><div class="blc-wrap">%s<div class="wd-plan"><div class="wd-card wd-in">'
        '<label class="wd-f"><span>Search country or territory</span><input id="vg-cs" placeholder="Search e.g. Canada" autocomplete="off"></label>'
        '<label class="wd-f"><span>Passport country or territory</span><select id="vg-c"><option value="">Select your passport</option></select></label>'
        '<label class="wd-f"><span>Purpose of travel</span><select id="vg-k">%s</select></label><button type="button" class="wd-btn" id="vg-go">Check visa requirements</button></div>'
        '<div class="wd-budget" aria-live="polite"><span class="blc-kicker">Your entry guidance</span><h3 class="lv-res" id="vg-t">Choose your passport</h3><p class="lv-adv" id="vg-r">Your preliminary entry guidance appears here.</p>'
        '<a class="wd-btn" id="vg-wa" href="https://wa.me/971566556645" target="_blank" rel="noopener">Speak to a visa advisor</a></div></div>'
        '<p class="wd-fine">Ordinary passports only. Earlier stays, passport validity, residence permits and special arrangements can change eligibility. This is not an immigration decision.</p>'
        '<details class="vg-dir"><summary>Browse the passport directory by entry category</summary><div class="vg-dir-in"><label class="wd-f"><span>Entry category</span><select id="vg-f">%s</select></label>'
        '<p class="nb-count" id="vg-n"></p><div class="vg-list" id="vg-list"></div></div></details>'
        '<p class="wd-fine">Reference checked 9 December 2026: <a href="https://www.emirates.com/us/english/before-you-fly/visa-passport-information/uae-visa-information/" target="_blank" rel="noopener noreferrer">Emirates visa information</a> · '
        '<a href="https://www.visitdubai.com/en/plan-your-trip/visa-information" target="_blank" rel="noopener noreferrer">Visit Dubai</a> · <a href="https://www.gdrfad.gov.ae/" target="_blank" rel="noopener noreferrer">GDRFA</a>. Always verify before you travel.</p></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="vg-types"><div class="blc-wrap">%s<div class="wd-grid3">%s</div>'
        '<p class="wd-fine">Entry rules depend on your passport, travel history and circumstances. <a href="https://u.ae/en/information-and-services/visa-and-emirates-id/Visa-information/do-you-need-an-entry-permit-or-a-visa-to-enter-the-uae" target="_blank" rel="noopener noreferrer">Check the official entry guidance</a>.</p></div></section>'
        '<section class="blc-sec wd-sec" id="vg-finder"><div class="blc-wrap">%s<div class="wd-plan"><div class="wd-card wd-in">'
        '<label class="wd-f"><span>Purpose of stay</span><select id="vg-p">%s</select></label><label class="wd-f"><span>Passport nationality (optional)</span><input id="vg-pp" placeholder="e.g. Canada"></label>'
        '<label class="wd-f"><span>Current location</span><select id="vg-l"><option>Outside UAE</option><option>Inside UAE</option></select></label>'
        '<label class="wd-f"><span>Entry eligibility confirmed with the authority?</span><select id="vg-e"><option>Not yet confirmed</option><option>Visa-free / visa on arrival confirmed</option><option>Advance visa required</option></select></label>'
        '<button type="button" class="wd-btn" id="vg-find">Explore pathway</button></div>'
        '<div class="wd-budget" aria-live="polite"><span class="blc-kicker">Your suggested route</span><h3 class="lv-res" id="vg-res">Tourist or visit visa</h3><p class="lv-adv" id="vg-adv">Check passport-based entry eligibility first. If you need permission in advance, look at a tourist or visit visa.</p>'
        '<a class="wd-btn" id="vg-wa2" href="https://wa.me/971566556645" target="_blank" rel="noopener">Request an assessment</a><small>Preliminary guidance only. This tool does not decide immigration eligibility.</small></div></div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="vg-cats"><div class="blc-wrap">%s<div class="nb-bar"><input id="vg-q" type="search" aria-label="Search visa categories" placeholder="Search tourist, golden, family…"><div class="wd-tabs nb-f" id="vg-cf" role="group" aria-label="Filter visa categories">%s</div></div>'
        '<div class="wd-grid3 lv-g4" id="vg-grid"></div></div></section>'
        '<section class="blc-sec wd-sec" id="vg-compare"><div class="blc-wrap">%s<div class="wd-tw"><table class="wd-table"><thead><tr><th scope="col">Route</th><th scope="col">Purpose</th><th scope="col">Key consideration</th></tr></thead><tbody>'
        '<tr><th scope="row">Tourist / visit</th><td>Temporary stay</td><td>No UAE employment on tourist status</td></tr><tr><th scope="row">Transit</th><td>Short stopover</td><td>Airline and itinerary conditions</td></tr>'
        '<tr><th scope="row">Employment</th><td>Work for a UAE employer</td><td>Work permit and residence visa</td></tr><tr><th scope="row">Virtual work</th><td>Overseas remote work</td><td>Evidence of remote employment and income</td></tr>'
        '<tr><th scope="row">Golden / Green</th><td>Long-term residency</td><td>Category-specific eligibility</td></tr><tr><th scope="row">Family</th><td>Join a resident sponsor</td><td>Relationship and sponsor documents</td></tr></tbody></table></div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="vg-ready"><div class="blc-wrap wd-plan"><div>%s<div class="lv-prog"><i><u id="vg-bar"></u></i><b id="vg-pt" role="status">0 of 6 complete</b></div>'
        '<div class="wd-card lv-checks" id="vg-checks">%s</div><button type="button" class="wd-btn wd-ghost" id="vg-reset">Reset checklist</button></div>'
        '<div><span class="blc-kicker">Plan your expenses</span><h2>Visa budget <em>planner</em></h2><div class="wd-card wd-in">'
        '<label class="wd-f"><span>Applicants</span><input id="vg-n1" type="number" min="1" step="1" value="1" inputmode="numeric"></label>'
        '<label class="wd-f"><span>Quoted visa fee per applicant (AED)</span><input id="vg-n2" type="number" min="0" value="0" inputmode="numeric"></label>'
        '<label class="wd-f"><span>Other total costs (AED)</span><input id="vg-n3" type="number" min="0" value="0" inputmode="numeric"></label>'
        '<p class="vg-tot" id="vg-tot" aria-live="polite">AED 0</p><p class="wd-fine">Enter the amounts from your own quote. This is not a live price or an official fee schedule.</p></div></div></div></section>'
        '<section class="blc-sec wd-sec" id="vg-steps"><div class="blc-wrap">%s<div class="wd-path">%s</div>'
        '<p class="vg-note">A visa does not guarantee entry; the final decision rests with the authorities. Do not overstay: check extension options before your permitted stay ends.</p></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="faq"><div class="blc-wrap">%s<div class="blc-accs">%s</div>'
        '<div class="vg-res"><a href="https://u.ae/" target="_blank" rel="noopener noreferrer">UAE Government portal ↗</a><a href="https://icp.gov.ae/" target="_blank" rel="noopener noreferrer">ICP – federal immigration ↗</a>'
        '<a href="https://www.gdrfad.gov.ae/" target="_blank" rel="noopener noreferrer">GDRFA – Dubai immigration ↗</a><a href="https://www.mohre.gov.ae/" target="_blank" rel="noopener noreferrer">MOHRE – employment ↗</a></div></div></section>%s'
    ) % (head('Passport eligibility', 'Do you <em>need a visa?</em>', 'Select the passport you will travel with to see your UAE entry options.'),
         opt([('visit', 'Tourism / family visit'), ('transit', 'Transit / stopover'), ('residence', 'Work / investment / residence'), ('multiple', 'Five-year multiple-entry tourist visa')]),
         opt([('all', 'All passports'), ('gcc', 'GCC visa-free'), ('30', '30-day arrival'), ('90', '90-day arrival'), ('180', '180-day arrival'), ('review', 'Advance visa / individual review')]),
         head('Three ways in', 'How visitors <em>enter the UAE</em>'),
         cards([('Visa-free entry', 'GCC citizens can enter without a visa.'), ('Visa on arrival', 'Eligible passport holders get permission on arrival. Confirm the conditions before you fly.'), ('Advance application', 'Other travellers arrange the right entry permission before departure.')]),
         head('Interactive pathway finder', 'What brings you <em>to the UAE?</em>'),
         opt([('visit', 'Holiday or family visit'), ('transit', 'Transit'), ('work', 'Employment'), ('remote', 'Remote work'), ('invest', 'Investment or business'), ('family', 'Join family'), ('study', 'Study'), ('extend', 'Extend or change an existing visa')]),
         head('Explore visa categories', 'Choose the right <em>type of stay</em>'), cats,
         head('Compare', 'Entry and residency <em>pathways</em>'),
         head('Before you fly', 'Travel readiness <em>checklist</em>'), chk,
         head('From application to arrival', 'Four steps <em>to the UAE</em>'),
         ''.join('<div class="wd-step"><b class="wd-num">%02d</b><h3>%s</h3><p>%s</p></div>' % (i + 1, e(a), e(b)) for i, (a, b) in enumerate(
             [('Confirm requirements', 'Your nationality, purpose, passport validity and current visa status.'), ('Prepare documents', 'Passport, photo and any supporting evidence for your route.'),
              ('Submit and track', 'Apply through an authorised channel and keep your reference number.'), ('Review and travel', 'Check the approval, entry deadline and permitted stay before departure.')])),
         head('Questions', 'Frequently asked <em>questions</em>'), faq(FAQ),
         cta('Brightlink Management Consultancy', 'Let us help you prepare for the UAE.', 'Guidance on your visa options, documents and the application process.', 'Hello%20Brightlink%2C%20I%20need%20help%20with%20a%20UAE%20visa.', 'Speak to a visa advisor'))


SCRIPT = ('<script>(function(){var R=' + json.dumps(ROWS, ensure_ascii=False) + ',K=' + json.dumps(CATS) + ',RT=' + json.dumps(ROUTES) + r''';
var q=function(s){return document.getElementById(s)};if(!q('vg-c'))return;
var esc=function(s){return String(s).replace(/[&<>"]/g,function(x){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]})};
var L={gcc:'GCC visa-free entry','30':'30-day visa on arrival','90':'90-day visa on arrival','180':'180-day visa on arrival',review:'Advance visa / individual review'};
var M={gcc:'GCC citizens generally do not need a UAE entry visa.','30':'Published guidance lists a 30-day visit visa on arrival.','90':'Published guidance lists up to 90 days in total on a multiple-entry visa valid for six months from issue.','180':'Published guidance lists up to 180 days in total on a multiple-entry visa valid for six months from issue.',review:'You may need a visa before you travel. Special exemptions and passport-specific arrangements are checked individually.'};
function opts(){var o=q('vg-c').value,s=q('vg-cs').value.toLowerCase();q('vg-c').innerHTML='<option value="">Select your passport</option>'+R.filter(function(r){return r[1].toLowerCase().indexOf(s)>-1}).map(function(r){return '<option value="'+r[0]+'">'+esc(r[1])+'</option>'}).join('');q('vg-c').value=o}
function check(){var r=R.filter(function(x){return x[0]===q('vg-c').value})[0],k=q('vg-k');if(!r){q('vg-t').textContent='Please select your passport';q('vg-r').textContent='Choose a country or territory to continue.';return}
var t=L[r[2]],m=M[r[2]];if(r[0]==='AE'){t='UAE citizen';m='UAE citizens do not need a visa to enter their own country.'}
if(k.value!=='visit'){t='Individual assessment needed';m=k.value==='transit'?'Check whether you will pass immigration and whether your airline arranges a transit visa.':k.value==='multiple'?'The five-year tourist visa has its own eligibility and document requirements.':'Tourist entry does not give residence or work rights. Look at the right residence route.'}
q('vg-t').textContent=t;q('vg-r').textContent=r[1]+': '+m;q('vg-pp').value=r[1];q('vg-wa').href='https://wa.me/971566556645?text='+encodeURIComponent('Hello Brightlink, please confirm UAE visa requirements for a '+r[1]+' passport. Purpose: '+k.options[k.selectedIndex].text+'. Preliminary result: '+t)}
function dir(){var f=q('vg-f').value,m=R.filter(function(r){return f==='all'||r[2]===f});q('vg-n').textContent=m.length+' passport entries';q('vg-list').innerHTML=m.map(function(r){return '<button type="button" data-cc="'+r[0]+'"><b>'+esc(r[1])+'</b><small>'+L[r[2]]+'</small></button>'}).join('')}
q('vg-cs').addEventListener('input',opts);q('vg-go').addEventListener('click',check);q('vg-f').addEventListener('change',dir);
q('vg-list').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;q('vg-cs').value='';opts();q('vg-c').value=b.dataset.cc;check();q('vg-check').scrollIntoView({behavior:'smooth'})});opts();dir();
q('vg-find').addEventListener('click',function(){var r=RT[q('vg-p').value],l=q('vg-l');q('vg-res').textContent=r[0];q('vg-adv').textContent=r[1]+' '+(l.selectedIndex===1?'Confirm whether you can apply from inside the UAE.':'Confirm the entry conditions before booking travel.');
q('vg-wa2').href='https://wa.me/971566556645?text='+encodeURIComponent('Hello Brightlink, please assess my visa pathway: '+r[0]+'; nationality: '+(q('vg-pp').value||'not given')+'; location: '+l.value+'; entry status: '+q('vg-e').value)});
var cf='All';function cats(){var s=q('vg-q').value.toLowerCase(),m=K.filter(function(a){return (cf==='All'||a[1]===cf)&&a.join(' ').toLowerCase().indexOf(s)>-1});[].forEach.call(q('vg-cf').querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(b.dataset.c===cf))});
q('vg-grid').innerHTML=m.map(function(a){var href=a[3]||('https://wa.me/971566556645?text='+encodeURIComponent('Hello Brightlink, I would like information about '+a[0]));return '<article class="wd-card lv-app"><span class="nb-tag">'+a[1]+'</span><h3>'+esc(a[0])+'</h3><p>'+esc(a[2])+'</p><a href="'+href+'"'+(a[3]?'':' target="_blank" rel="noopener"')+'>'+(a[3]?'Read more →':'Ask an advisor ↗')+'</a></article>'}).join('')||'<p>No matching visa categories.</p>'}
q('vg-cf').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;cf=b.dataset.c;cats()});q('vg-q').addEventListener('input',cats);cats();
var ch=[].slice.call(document.querySelectorAll('#vg-checks input'));function pr(){var n=ch.filter(function(x){return x.checked}).length;q('vg-bar').style.width=(n/ch.length*100)+'%';q('vg-pt').textContent=n+' of '+ch.length+' complete'}ch.forEach(function(x){x.addEventListener('change',pr)});q('vg-reset').addEventListener('click',function(){ch.forEach(function(x){x.checked=false});pr()});pr();
function bud(){var n=Math.max(1,Math.floor(+q('vg-n1').value||1)),f=Math.max(0,+q('vg-n2').value||0),x=Math.max(0,+q('vg-n3').value||0);q('vg-tot').textContent='AED '+(n*f+x).toLocaleString('en-AE',{maximumFractionDigits:2})}['vg-n1','vg-n2','vg-n3'].forEach(function(i){q(i).addEventListener('input',bud)});bud()})();</script>''')

PAGE = {'path': '/uae-visa-guide/', 'crumb': ('Live & Work', '/live-and-work-in-dubai/'), 'title': 'UAE Visa Guide',
        'seo_title': 'UAE Visa Guide | Do You Need a Visa? Entry & Residency | Brightlink',
        'desc': 'Check UAE entry requirements by passport, find the right visa or residency route, compare pathways and prepare your trip with Brightlink.',
        'lead': 'Understand visas and entry requirements before you travel. From a short visit to a new life in the Emirates, find the right route for your plans.',
        'chips': ['Passport checker', 'Pathway finder', 'All visa types'], 'blocks': [('raw', 'vg')]}
