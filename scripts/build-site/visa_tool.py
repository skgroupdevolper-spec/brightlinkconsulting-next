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
        '<section class="vv-sec vv-tool2" id="vv-tool" data-mounted="1"><div class="vv-in">'
        '<div class="vv-head"><span class="vv-kick">Free tool · stays on this page</span><h2>Your visa expiry, <em>counted in days</em></h2>'
        '<p>Pick your visa type and expiry date. The ring shows how much time is left, when to renew and the grace period. The date never leaves your browser.</p></div>'
        '<div class="vv-grid"><form class="vv-form" onsubmit="return false" novalidate>'
        '<fieldset class="vv-types vv-types2"><legend>Visa type</legend>'
        '<label><input type="radio" name="vvt" value="res" checked><span><i><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/></svg></i><b>Residence visa</b><small>Work, family, investor</small></span></label>'
        '<label><input type="radio" name="vvt" value="gold"><span><i><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/></svg></i><b>Golden Visa</b><small>5 or 10-year residence</small></span></label>'
        '<label><input type="radio" name="vvt" value="visit"><span><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M21 15.5 13 11V5.5a1.5 1.5 0 0 0-3 0V11l-8 4.5V17l8-2.5v4l-2 1.5V21l3.5-1 3.5 1v-1l-2-1.5v-4l8 2.5z"/></svg></i><b>Visit visa</b><small>Tourist or visit entry</small></span></label></fieldset>'
        '<label class="vv-f"><span>Expiry date</span><small>Printed on your visa, e-visa or Emirates ID</small><input type="date" id="vv-date"></label>'
        '<div class="vv-quick" role="group" aria-label="Quick examples"><button type="button" data-d="9">Expires in 9 days</button><button type="button" data-d="45">In 45 days</button><button type="button" data-d="-12">Expired 12 days ago</button></div>'
        '<label class="vv-f" id="vv-catw"><span>Residence category</span><small>Sets the grace period after expiry</small><select id="vv-cat"><option value="">Not sure: show me the range</option>%s</select></label>'
        '<p class="vv-priv"><i><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></i>Private: the date stays on this page. Nothing is sent or saved.</p></form>'
        '<div class="vv-panel" data-st="none" aria-live="polite"><div class="vv-alert" hidden><b>Action needed</b><span class="vv-alert-t"></span></div>'
        '<div class="vv-ringw"><svg class="vv-ring" viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="vvg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="vv-g1"/><stop offset="1" class="vv-g2"/></linearGradient></defs>'
        '<g class="vv-ticks"></g><circle cx="120" cy="120" r="92" class="vv-track"/><circle cx="120" cy="120" r="92" class="vv-arc" stroke="url(#vvg)"/></svg>'
        '<div class="vv-center"><b class="vv-n">–</b><small class="vv-u">pick a date</small></div></div>'
        '<p class="vv-scale">Full ring = <span class="vv-full">90</span> days or more left</p>'
        '<span class="vv-state">Waiting for a date</span><p class="vv-tip"><i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/></svg></i><span>Enter your expiry date to see your days left.</span></p>'
        '<ol class="vv-tl"><li data-k="now"><b>Today</b><small class="vv-t-now"></small></li><li data-k="win"><b>Renewal window</b><small class="vv-t-win"></small></li><li data-k="exp"><b>Expiry</b><small class="vv-t-exp"></small></li><li data-k="grace"><b>Grace ends</b><small class="vv-t-gr"></small></li></ol>'
        '<ul class="vv-lines"><li><span>Expiry date</span><b class="vv-exp">–</b></li><li><span>Grace period</span><b class="vv-gr">–</b></li><li><span>Last day without fines</span><b class="vv-last">–</b></li></ul>'
        '<div class="vv-acts"><a class="vv-wa vv-renew" href="%s?text=%s" target="_blank" rel="noopener">Renew with an advisor</a><a class="vv-call" href="tel:+971566556645">Call +971 56 655 6645</a></div>'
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
var P=$('.vv-panel'),C=2*Math.PI*92,arc=$('.vv-arc');arc.style.strokeDasharray=C;arc.style.strokeDashoffset=C;
var tk=$('.vv-ticks'),h='';for(var i=0;i<60;i++){var a=i/60*2*Math.PI-Math.PI/2,r1=i%5?108:104,r2=113;h+='<line x1="'+(120+r1*Math.cos(a)).toFixed(1)+'" y1="'+(120+r1*Math.sin(a)).toFixed(1)+'" x2="'+(120+r2*Math.cos(a)).toFixed(1)+'" y2="'+(120+r2*Math.sin(a)).toFixed(1)+'"'+(i%5?'':' class="maj"')+'/>'}tk.innerHTML=h;
var L=document.documentElement.lang||'en',fmt=function(d){return d.toLocaleDateString(L,{day:'numeric',month:'long',year:'numeric'})},sh=function(d){return d.toLocaleDateString(L,{day:'numeric',month:'short'})};
var add=function(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x};
function anim(el,to){var from=+el.dataset.v||0,t0=performance.now();el.dataset.v=to;(function f(t){var k=Math.min(1,(t-t0)/600),e=1-Math.pow(1-k,3);el.textContent=Math.round(from+(to-from)*e);if(k<1)requestAnimationFrame(f)})(t0)}
function set(st,label,tip){P.dataset.st=st;$('.vv-state').textContent=label;$('.vv-tip span').textContent=tip;var al=$('.vv-alert');al.hidden=st!=='bad'&&st!=='grace';$('.vv-alert-t').textContent=st==='bad'?'Your visa has expired. Renew or settle your status today to stop fines adding up.':'Your visa has expired and you are in the grace period. Renew before it ends.';
 var r=$('.vv-renew');r.textContent=st==='bad'||st==='grace'?'Renew urgently on WhatsApp':st==='soon'?'Start my renewal now':'Renew with an advisor'}
function run(){var v=$('#vv-date').value,t=(document.querySelector('input[name=vvt]:checked')||{}).value;
$('#vv-catw').style.display=t==='res'?'':'none';var full=t==='visit'?30:90;$('.vv-full').textContent=full;
var now=new Date();now.setHours(0,0,0,0);$('.vv-t-now').textContent=sh(now);
if(!v){arc.style.strokeDashoffset=C;$('.vv-n').textContent='–';$('.vv-u').textContent='pick a date';set('none','Waiting for a date','Enter your expiry date to see your days left.');['.vv-exp','.vv-gr','.vv-last','.vv-t-win','.vv-t-exp','.vv-t-gr'].forEach(function(s){$(s).textContent='–'});return}
var exp=new Date(v+'T00:00:00'),days=Math.round((exp-now)/864e5);
var g=t==='visit'?[0,0]:t==='gold'?[180,180]:($('#vv-cat').value?[+$('#vv-cat').value,+$('#vv-cat').value]:[30,180]);
var last=add(exp,g[0]),last2=add(exp,g[1]),win=add(exp,t==='visit'?-7:-60);
$('.vv-exp').textContent=fmt(exp);$('.vv-gr').textContent=g[1]===0?'Usually no grace period':g[0]===g[1]?g[0]+' days':g[0]+' to '+g[1]+' days';
$('.vv-last').textContent=g[0]===g[1]?fmt(last):fmt(last)+' to '+fmt(last2);$('.vv-t-win').textContent=sh(win);$('.vv-t-exp').textContent=sh(exp);$('.vv-t-gr').textContent=g[1]===0?'none':sh(last2);
var tl=document.querySelectorAll('.vv-tl li'),pos=now<win?0:now<exp?1:(now<=last2&&g[1]>0)?2:3;tl.forEach(function(li,i){li.classList.toggle('done',i<=pos);li.classList.toggle('on',i===pos)});
if(days>=0){anim($('.vv-n'),days);$('.vv-u').textContent=days===1?'day left':'days left';arc.style.strokeDashoffset=C*(1-Math.min(1,days/full));
 if(days>(t==='visit'?7:60))set('ok','Valid','Your '+(t==='visit'?'visit visa':t==='gold'?'Golden Visa':'residence visa')+' runs until '+fmt(exp)+'. '+(t==='visit'?'If you want to stay longer, ask about an extension or a change of status well before then.':'Start your renewal about 30 to 60 days before expiry.'));
 else set('soon',days===0?'Expires today':'Renew soon','Only '+days+(days===1?' day':' days')+' left. '+(t==='visit'?'Extend, change status or plan your exit now.':'Book your medical test and biometrics now so the renewal is done in time.'))}
else{var over=-days,left=Math.round((last2-now)/864e5);anim($('.vv-n'),over);$('.vv-u').textContent=over===1?'day overdue':'days overdue';arc.style.strokeDashoffset=0;
 if(left>=0&&g[1]>0)set('grace','In grace period','About '+left+' grace days may be left. Renew, change status or exit before the grace period ends.');
 else set('bad','Expired',g[1]===0?'Visit visas usually have no grace period, so fines may already apply. Check ICP or contact us today.':'The grace period has likely ended and daily fines may apply. Contact us to check your file and fix it fast.')}}
document.querySelectorAll('#vv-date,#vv-cat,input[name=vvt]').forEach(function(x){x.addEventListener('input',run);x.addEventListener('change',run)});
document.querySelectorAll('.vv-quick button').forEach(function(b){b.addEventListener('click',function(){var d=add(new Date(),+b.dataset.d);$('#vv-date').value=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);run()})});run();
var sb=$('.vv-send');sb&&sb.addEventListener('click',function(){var g=function(i){return ($(i).value||'').trim()};
var m='Hello Brightlink, please check my visa file.\nPassport number: '+g('#vq-pp')+'\nNationality: '+g('#vq-nat')+'\nDate of birth: '+g('#vq-dob')+'\nPassport expiry: '+g('#vq-pe')+'\nVisa issued in: '+((document.querySelector('input[name=vqe]:checked')||{}).value||'');
window.open('https://wa.me/971566556645?text='+encodeURIComponent(m),'_blank','noopener')});})();</script>'''
