"""Visa validity checker (same company as dubaigoldenvisa.ai). Runs in the browser only: nothing is sent or saved."""
import html as H

WA = 'https://wa.me/971566556645'
ICP_FV = 'https://smartservices.icp.gov.ae/echannels/web/client/default.html#/fileValidity'
GDRFA_ST = 'https://smart.gdrfad.gov.ae/Public_Th/StatusInquiry_New.aspx?GdfraLocale=en-US'

GRACE = [('180', 'Golden, Green and Blue residents and their families'), ('90', 'Skilled workers (MOHRE level 1, 2 or 3) and property owners'),
         ('60', 'Permits issued through a guarantor or host'), ('30', 'Most other residence visas'), ('0', 'Visit and tourist visas')]

FAQ = [
    ('Why check my status at all?', 'Your visa decides whether you can stay, work, travel and renew your Emirates ID. Checking early shows how many days you have, so you can renew on time and avoid fines or a travel block.'),
    ('Can I check my visa status with my passport number?', 'Yes. The ICP File Validity service lets you search with your passport details, and GDRFA Dubai offers a status enquiry for Dubai visas. A file number, UID or Emirates ID number gives a more exact result.'),
    ('Is a Dubai check different from a UAE-wide check?', 'Yes. Visas issued in Dubai are managed by GDRFA Dubai. Visas from the other emirates, and Emirates IDs, are checked through ICP. If one portal shows no record, try the other.'),
    ('Can I check with the passport number alone?', 'Usually you also need your nationality and, for some searches, your date of birth. If you renewed your passport, search with the old passport number or your file number.'),
    ('I overstayed. How do I find out the fine?', 'The official file validity result shows any fines on your record. We can check it with you and arrange the payment and the next step, such as renewal, cancellation or exit.'),
    ('How accurate is an online status check?', 'The government portals show the official record. Our checker on this page only counts days from the date you enter, so always confirm with ICP or GDRFA before you act.'),
    ('How long is the grace period after my visa ends?', 'It depends on your residence category: from 180 days for Golden, Green and Blue residents, down to 30 days for most other residents. Visit visas have no grace period.'),
    ("What if I don't pay overstay fines?", 'Unpaid fines stay on your file. They can block a new visa, a renewal or your exit from the UAE until they are settled.'),
    ('Can I check a visa on arrival?', 'A visa issued on arrival is linked to your passport. You can check it on the ICP portal with your passport details, or ask us to check for you.'),
    ('Is it safe to send my details on WhatsApp?', 'Your details go only into a WhatsApp message to our office. This page does not store them. An advisor uses them only to check your file and then replies to you.'),
]

STATUS = [('File validity', 'The overall state of your record, linked to your UID. It includes grace periods, fines and any blocks.'),
          ('Valid or active', 'Your residence or entry permit is in force.'),
          ('Cancelled', 'Your sponsor or employer cancelled the visa. A grace period may apply from the cancellation date.'),
          ('Expired', 'The end date passed without a renewal. The grace period starts from that date.'),
          ('Absconding report', 'A work-abandonment report. It blocks new permits and visas until it is resolved.'),
          ('No record found', 'Usually the wrong portal, a renewed passport or a typing mistake.')]


def e(t):
    return H.escape(t, quote=True)


def tool_html():
    opts = ''.join('<option value="%s">%s days: %s</option>' % (d, d, e(t)) for d, t in GRACE[:4])
    grace = ''.join('<li><b>%s<small>days</small></b><span>%s</span></li>' % (d, e(t)) for d, t in GRACE)
    status = ''.join('<div class="vv-word"><b>%s</b><p>%s</p></div>' % (e(a), e(b)) for a, b in STATUS)
    faq = ''.join('<details class="blc-acc"><summary>%s</summary><div class="blc-acc-b"><p>%s</p></div></details>' % (e(q), e(a)) for q, a in FAQ)
    portal = lambda cls, tag, h, sub, url, btn, steps: ('<div class="vv-portal %s"><span class="vv-ptag">%s</span><h3>%s</h3><p>%s</p><ol>%s</ol><a class="vv-btn" href="%s" target="_blank" rel="noopener noreferrer">%s <span aria-hidden="true">↗</span></a></div>'
                                                         % (cls, e(tag), e(h), e(sub), ''.join('<li>%s</li>' % e(s) for s in steps), url, e(btn)))
    return (
        '<section class="vv-sec" id="vv-tool" data-mounted="1"><div class="vv-in">'
        '<div class="vv-head"><span class="vv-kick">Free tool · stays on this page</span><h2>Your visa expiry, counted in days</h2>'
        '<p>Enter your expiry date to see how many days are left, when to renew and the likely grace period. The date never leaves your browser and nothing is saved.</p></div>'
        '<div class="vv-grid"><form class="vv-form" onsubmit="return false" novalidate>'
        '<fieldset class="vv-types"><legend>Visa type</legend>'
        '<label><input type="radio" name="vvt" value="res" checked><span><b>Residence visa</b><small>Work, family, investor</small></span></label>'
        '<label><input type="radio" name="vvt" value="gold"><span><b>Golden Visa</b><small>5 or 10-year residence</small></span></label>'
        '<label><input type="radio" name="vvt" value="visit"><span><b>Visit visa</b><small>Tourist or visit entry</small></span></label></fieldset>'
        '<label class="vv-f"><span>Expiry date</span><input type="date" id="vv-date"><small>Printed on your visa, e-visa or Emirates ID.</small></label>'
        '<label class="vv-f" id="vv-catw"><span>Residence category (sets the grace period)</span><select id="vv-cat"><option value="">Not sure: show me the range</option>%s</select></label>'
        '<p class="vv-priv">The date stays on this page. Nothing is sent or saved.</p></form>'
        '<div class="vv-out" aria-live="polite"><div class="vv-empty"><span class="vv-cal" aria-hidden="true"></span><b>Pick your expiry date</b><p>Your days left, renewal window and grace period appear here.</p></div>'
        '<div class="vv-res" hidden><span class="vv-state"></span><div class="vv-big"><b class="vv-n">0</b><small class="vv-u">days left</small></div>'
        '<ul class="vv-lines"><li><span>Visa expires</span><b class="vv-exp"></b></li><li><span>Grace period</span><b class="vv-gr"></b></li><li><span>Last day without fines</span><b class="vv-last"></b></li></ul>'
        '<p class="vv-tip"></p></div>'
        '<a class="vv-wa" href="%s?text=%s" target="_blank" rel="noopener">Renewal help on WhatsApp</a>'
        '<p class="vv-dis">An estimate only. Rules change and can differ by emirate and category. Always confirm on ICP or GDRFA.</p></div></div></div></section>'

        '<section class="vv-sec vv-alt"><div class="vv-in vv-two"><div><span class="vv-kick">Prefer us to check?</span><h2>Send your passport details and we will check your file</h2>'
        '<ol class="vv-steps"><li><b>1</b>Enter four passport details</li><li><b>2</b>Send them on WhatsApp</li><li><b>3</b>Get the answer: file validity, grace days left and any fines</li></ol>'
        '<p class="vv-priv">Your details go only into the WhatsApp message. This page stores nothing.</p></div>'
        '<form class="vv-form vv-ask" onsubmit="return false" novalidate><label class="vv-f"><span>Passport number</span><input id="vq-pp" autocomplete="off"></label>'
        '<label class="vv-f"><span>Nationality</span><input id="vq-nat" autocomplete="off"></label><div class="vv-row"><label class="vv-f"><span>Date of birth</span><input type="date" id="vq-dob"></label>'
        '<label class="vv-f"><span>Passport expiry</span><input type="date" id="vq-pe"></label></div>'
        '<fieldset class="vv-types vv-small"><legend>Where was the visa issued?</legend><label><input type="radio" name="vqe" value="Dubai" checked><span><b>Dubai</b></span></label><label><input type="radio" name="vqe" value="Another emirate"><span><b>Another emirate</b></span></label><label><input type="radio" name="vqe" value="Not sure"><span><b>Not sure</b></span></label></fieldset>'
        '<button type="button" class="vv-btn vv-send">Send on WhatsApp</button></form></div></section>'

        '<section class="vv-sec"><div class="vv-in"><div class="vv-head"><span class="vv-kick">The rules, in plain words</span><h2>Renewal windows and grace periods</h2>'
        '<p>Rules change and can differ by emirate and category. This is the general picture; we confirm your case before you act.</p></div>'
        '<div class="vv-two vv-rules"><div><h3>Grace periods at a glance</h3><ul class="vv-grace">%s</ul><p class="vv-fine">After the grace period, overstay fines are charged for each day. The official portal shows the exact amount on your file.</p></div>'
        '<div class="vv-cards"><div><h3>Renew before it expires</h3><p>Most residence visas can be renewed in the weeks before expiry. Start early so medical tests and biometrics are done in time.</p></div>'
        '<div><h3>Grace period after expiry</h3><p>Once a residence visa expires or is cancelled, you have a grace period to renew, change status or leave without fines.</p></div>'
        '<div><h3>Daily fines after that</h3><p>Fines build up for every day after the grace period and must be settled before a new visa or exit.</p></div>'
        '<div><h3>Your Emirates ID follows the visa</h3><p>The Emirates ID is renewed with the residence visa and carries the same end date.</p></div>'
        '<div><h3>Long stays abroad</h3><p>Most residence visas lapse after a long continuous stay outside the UAE. Golden Visa holders are exempt from this rule.</p></div>'
        '<div><h3>Visit visas</h3><p>Visit and tourist visas have no grace period. Extend or leave before the last day.</p></div></div></div></div></section>'

        '<section class="vv-sec vv-alt"><div class="vv-in"><div class="vv-head"><span class="vv-kick">Official status check</span><h2>Confirm it on the government portals</h2>'
        '<p>Dubai-issued visas are usually checked with GDRFA Dubai. Visas from the other emirates, and Emirates IDs, are checked with ICP.</p></div><div class="vv-two">%s%s</div>'
        '<div class="vv-nofound"><b>No record found?</b><span>Send us your details and we will search both systems for you.</span><a href="%s?text=%s" target="_blank" rel="noopener">Check it for me →</a></div></div></section>'

        '<section class="vv-sec"><div class="vv-in"><div class="vv-head"><span class="vv-kick">Status words</span><h2>What your visa status actually means</h2></div><div class="vv-words">%s</div></div></section>'
        '<section class="vv-sec vv-alt"><div class="vv-in"><div class="vv-head"><span class="vv-kick">Your questions, answered</span><h2>Visa status questions</h2></div><div class="blc-accs">%s</div></div></section>'
    ) % (opts, WA, 'Hello%20Brightlink%2C%20I%20need%20help%20renewing%20my%20UAE%20visa.', grace,
         portal('vv-icp', 'All emirates · residence, visas, Emirates ID', 'ICP smart services', 'File Validity shows the state of your residence or visa file.', ICP_FV, 'Open ICP File Validity',
                ['Open File Validity', 'Choose how to search', 'Enter your UID, file number or Emirates ID, nationality and date of birth', 'Verify and search']),
         portal('vv-gd', 'Dubai-issued residence and visit visas', 'GDRFA Dubai', 'The status enquiry shows Dubai applications and files.', GDRFA_ST, 'Open GDRFA status check',
                ['Open the enquiry', 'Choose application or file', 'Enter the reference number', 'Read the result']),
         WA, 'Hello%20Brightlink%2C%20please%20check%20my%20visa%20file.', status, faq)


SCRIPT = r'''<script>(function(){
var $=function(s){return document.querySelector(s)};if(!$('#vv-date'))return;
var fmt=function(d){return d.toLocaleDateString(document.documentElement.lang||'en',{day:'numeric',month:'long',year:'numeric'})};
function run(){var v=$('#vv-date').value,res=$('.vv-res'),em=$('.vv-empty');var t=(document.querySelector('input[name=vvt]:checked')||{}).value;
$('#vv-catw').style.display=t==='res'?'':'none';if(!v){res.hidden=true;em.hidden=false;return}
var exp=new Date(v+'T00:00:00'),now=new Date();now.setHours(0,0,0,0);var days=Math.round((exp-now)/864e5);
var g=t==='visit'?[0,0]:t==='gold'?[180,180]:($('#vv-cat').value?[+$('#vv-cat').value,+$('#vv-cat').value]:[30,180]);
var last=new Date(exp);last.setDate(last.getDate()+g[0]);var last2=new Date(exp);last2.setDate(last2.getDate()+g[1]);
em.hidden=true;res.hidden=false;var st=$('.vv-state'),tip=$('.vv-tip');
$('.vv-exp').textContent=fmt(exp);$('.vv-gr').textContent=g[0]===g[1]?(g[0]+' days'):(g[0]+' to '+g[1]+' days');
$('.vv-last').textContent=g[0]===g[1]?fmt(last):(fmt(last)+' to '+fmt(last2));
if(days>=0){$('.vv-n').textContent=days;$('.vv-u').textContent=days===1?'day left':'days left';
 if(days>60){st.className='vv-state ok';st.textContent='Valid';tip.textContent='Plenty of time. Start your renewal about 30 to 60 days before expiry.'}
 else{st.className='vv-state soon';st.textContent='Renew soon';tip.textContent='You are in the renewal window. Book your medical and biometrics now.'}}
else{var over=-days,left=Math.round((last-now)/864e5);$('.vv-n').textContent=over;$('.vv-u').textContent=over===1?'day since expiry':'days since expiry';
 if(left>=0&&g[1]>0){st.className='vv-state soon';st.textContent='In grace period';tip.textContent='About '+left+' grace days left. Renew, change status or exit before the last day.'}
 else{st.className='vv-state bad';st.textContent='Expired';tip.textContent=g[1]===0?'Visit visas have no grace period. Fines may already apply: check ICP or contact us.':'The grace period has likely ended and daily fines may apply. Contact us to check your file.'}}}
document.querySelectorAll('#vv-date,#vv-cat,input[name=vvt]').forEach(function(x){x.addEventListener('input',run);x.addEventListener('change',run)});run();
var sb=$('.vv-send');sb&&sb.addEventListener('click',function(){var g=function(i){return ($(i).value||'').trim()};
var m='Hello Brightlink, please check my visa file.\nPassport number: '+g('#vq-pp')+'\nNationality: '+g('#vq-nat')+'\nDate of birth: '+g('#vq-dob')+'\nPassport expiry: '+g('#vq-pe')+'\nVisa issued in: '+((document.querySelector('input[name=vqe]:checked')||{}).value||'');
window.open('https://wa.me/971566556645?text='+encodeURIComponent(m),'_blank','noopener')});})();</script>'''
