"""/referral/ : Brightlink Referral Programme with partner registration and a partner dashboard preview.
Built from the client's referral prototype and visual guide. Nothing is sent from this page: the forms open a
WhatsApp message to the partner desk. Commission rates are never shown; dashboard figures are illustrative."""
import html as H

WA = 'https://wa.me/971566556645'

SERVICES = ['UAE Golden Visa', 'Family & Dependent Visas', 'Property Investor & Retirement Visas', 'Tourist & Visit Visas',
            'Employment & Freelance Visas', 'Company Formation & Trade Licences', 'Corporate Tax & Accounting',
            'Document Attestation & Legal Translation', 'PRO & Government Services', 'Bank Account Assistance', 'All Brightlink Services']
PROFESSIONS = ['Real Estate Agent / Broker', 'Property Developer', 'Business Setup Consultant', 'Travel Agency', 'Immigration Consultant',
               'Financial / Tax Advisor', 'Legal Consultant', 'Freelancer', 'Individual Referrer', 'Other']

WHY = [('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0', 'Dedicated support', 'One relationship manager looks after you and every client you introduce.'),
       ('M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11', 'Transparent rewards', 'Your reward terms are agreed with you individually and set out in a written referral agreement.'),
       ('M3 7h18M3 12h18M3 17h18', 'Wide service portfolio', 'Visa, business setup, tax, attestation and government services under one roof.'),
       ('M3 3v18h18M7 15l4-4 3 3 5-6', 'Referral tracking', 'Follow each referral from first contact to completion and see which rewards are eligible.')]

WHO = [('Individuals', 'Friends, colleagues and past clients who know someone moving to the UAE or starting a business.'),
       ('Real estate brokers', 'Your buyers may qualify for a property or Golden Visa. We handle the residency side.'),
       ('Property developers', 'Help your buyers with residency, Golden Visa and settling in.'),
       ('Business consultants', 'Your clients need licences, visas or tax support outside your scope.'),
       ('Travel agencies', 'Visitors who want to stay longer, extend or move to the UAE.'),
       ('Financial & tax advisors', 'Clients who need corporate tax, VAT, accounting or bank account support.'),
       ('Legal consultants', 'Attestation, translation, powers of attorney and company documents.'),
       ('Other businesses', 'HR, relocation and recruitment teams moving people to the UAE.')]

STEPS = [('Register', 'Complete the partner form. Our partnership team reviews it and contacts you.'),
         ('Sign agreement', 'Your referral terms, including rewards, are set out in a written agreement.'),
         ('Refer clients', 'Share your contact’s details with their consent, or send them your partner code.'),
         ('Earn eligible rewards', 'Rewards become eligible when the referred service is completed and paid, as agreed.')]

REWARDS = [('Pending', 'The client has been referred and the service is in progress.'),
           ('Eligible', 'The service is completed and paid, so the reward qualifies.'),
           ('Approved', 'The reward is checked and approved by our finance team.'),
           ('Paid', 'The reward is paid to you as set out in your agreement.')]

FAQ = [('Who can become a partner?', 'Individuals and companies can apply, subject to review and a written referral agreement.'),
       ('Is there a cost to join?', 'No. Joining the referral programme is free.'),
       ('How are rewards calculated?', 'Under your individual written referral agreement. Terms can differ by partner and by service, so we do not publish rates on the website.'),
       ('When does a referral become eligible?', 'Usually when the referred client’s service is completed and paid. Your agreement sets out the exact rule.'),
       ('Do I need my contact’s permission?', 'Yes. Only share a contact’s details with their consent, or simply send them our website or WhatsApp link with your partner code.'),
       ('How do I track my referrals?', 'Approved partners get access to a partner dashboard showing each referral, its status and its reward status.'),
       ('What if the client already contacted Brightlink?', 'We check every referral against our existing clients. If the client was already with us, the referral may not qualify; we tell you openly.'),
       ('Can a company join as a partner?', 'Yes. Agencies, consultancies, developers and relocation companies can join with one dedicated partner contact.'),
       ('Which services can I refer?', 'Any Brightlink service, from Golden Visas and family visas to company formation, tax, attestation and PRO work.'),
       ('How quickly will you contact me?', 'Our partnership team reviews new applications and contacts you, usually within a few working days.')]

DEMO_ROWS = [('REF-001', 'Golden Visa', 'A. Rahman', 'Completed', 'ok', 'Paid'),
             ('REF-002', 'Company Formation', 'S. Patel', 'In progress', 'run', 'Pending'),
             ('REF-003', 'Family Visa', 'M. Ivanova', 'Payment pending', 'wait', 'Pending'),
             ('REF-004', 'Property Visa', 'J. Okafor', 'New enquiry', 'new', '—')]


def e(t):
    return H.escape(t, quote=True)


def ic(d, s=22):
    return '<svg viewBox="0 0 24 24" width="%d" height="%d" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="%s"/></svg>' % (s, s, d)


def field(label, name, typ='text', req=False, extra=''):
    return '<label class="rf-f"><span>%s%s</span><input name="%s" type="%s"%s%s></label>' % (e(label), ' <i>*</i>' if req else '', name, typ, ' required' if req else '', extra)


def select(label, name, opts, req=False):
    return '<label class="rf-f"><span>%s%s</span><select name="%s"%s><option value="">Select an option</option>%s</select></label>' % (
        e(label), ' <i>*</i>' if req else '', name, ' required' if req else '', ''.join('<option>%s</option>' % e(o) for o in opts))


def blocks():
    why = ''.join('<div class="rf-why"><span class="rf-ic">%s</span><b>%s</b><p>%s</p></div>' % (ic(d), e(t), e(p)) for d, t, p in WHY)
    who = ''.join('<div class="rf-who"><b>%s</b><p>%s</p></div>' % (e(t), e(p)) for t, p in WHO)
    svc = ''.join('<li>%s<span>%s</span></li>' % (ic('M20 6 9 17l-5-5', 16), e(s)) for s in SERVICES[:-1])
    steps = ''.join('<li><b>%d</b><div><h3>%s</h3><p>%s</p></div></li>' % (i + 1, e(t), e(p)) for i, (t, p) in enumerate(STEPS))
    rew = ''.join('<li><span class="rf-pill p%d">%s</span><p>%s</p></li>' % (i, e(t), e(p)) for i, (t, p) in enumerate(REWARDS))
    faq = ''.join('<details class="blc-acc"><summary>%s</summary><div class="blc-acc-b"><p>%s</p></div></details>' % (e(q), e(a)) for q, a in FAQ)
    svc_checks = ''.join('<label class="rf-chk"><input type="checkbox" name="services" value="%s"><span>%s</span></label>' % (e(s), e(s)) for s in SERVICES)
    rows = ''.join('<tr><td><b>%s</b></td><td>%s</td><td>%s</td><td><span class="rf-st %s">%s</span></td><td>%s</td></tr>' % (r, e(s), e(c), cl, e(st), e(rw)) for r, s, c, st, cl, rw in DEMO_ROWS)
    nav = [('M3 12l9-8 9 8M5 10v10h14V10', 'Overview', 'ov'), ('M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', 'My referrals', 'rl'),
           ('M12 5v14M5 12h14', 'Submit referral', 'nw'), ('M14 3v4a1 1 0 0 0 1 1h4M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2Z', 'Agreement', 'ag'),
           ('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0', 'Profile', 'pf')]
    side = ''.join('<button type="button" class="rd-nav%s" data-p="%s">%s<span>%s</span></button>' % (' on' if k == 'ov' else '', k, ic(d, 19), e(t)) for d, t, k in nav)

    return (
        # why
        '<section class="blc-sec rf-sec" id="why"><div class="blc-wrap"><div class="rf-head"><span class="blc-kicker">Why partner with us</span><h2>Why partner with Brightlink?</h2>'
        '<p>We look after your contacts as our own clients and keep you informed at every step.</p></div><div class="rf-why-g">%s</div></div></section>'
        # who + services
        '<section class="blc-sec rf-sec rf-alt" id="who"><div class="blc-wrap"><div class="rf-head"><span class="blc-kicker">Who can join</span><h2>Built for people who help others move and grow</h2></div>'
        '<div class="rf-who-g">%s</div><div class="rf-svc"><div><span class="blc-kicker">Services you can refer</span><h3>Every Brightlink service, one partner desk</h3>'
        '<p>Every client receives the same care, the same written quote and the same advisor-led process, whether they come to us directly or through you.</p></div><ul>%s</ul></div></div></section>'
        # how + rewards
        '<section class="blc-sec rf-sec" id="how"><div class="blc-wrap rf-2"><div><span class="blc-kicker">How it works</span><h2>Four steps from sign-up to reward</h2><ol class="rf-steps">%s</ol></div>'
        '<div class="rf-rew"><span class="blc-kicker">Rewards</span><h2>Clear, written reward terms</h2><p>Reward rates are agreed individually with each partner and set out in your written referral agreement. They are never published on the website.</p>'
        '<ul class="rf-life">%s</ul></div></div></section>'
        # register
        '<section class="blc-sec rf-sec rf-alt" id="register"><div class="blc-wrap"><div class="rf-head"><span class="blc-kicker">Partner application</span><h2>Become a Brightlink Referral Partner</h2>'
        '<p>Complete the form and our partnership team will contact you to discuss your referral terms.</p></div>'
        '<form class="rf-form" id="rf-reg" novalidate><fieldset class="rf-type"><legend>Partner type <i>*</i></legend>'
        '<label><input type="radio" name="ptype" value="Individual" checked><span>%s<b>Individual</b><small>Refer as a person</small></span></label>'
        '<label><input type="radio" name="ptype" value="Company"><span>%s<b>Company</b><small>Refer as a business</small></span></label></fieldset>'
        '<h3 class="rf-fh">Your details</h3><div class="rf-grid">%s%s%s%s%s%s</div>'
        '<div class="rf-co" hidden><h3 class="rf-fh">Company details</h3><div class="rf-grid">%s%s%s%s</div></div>'
        '<div class="rf-grid">%s</div><fieldset class="rf-svcs"><legend>Which services would you like to refer? <i>*</i></legend><div class="rf-chks">%s</div></fieldset>'
        '<div class="rf-grid rf-3">%s%s%s</div><label class="rf-f"><span>Additional information</span><textarea name="notes" rows="4" placeholder="Tell us about your proposed partnership"></textarea></label>'
        '<label class="rf-consent"><input type="checkbox" name="consent"><span>I consent to Brightlink contacting me and agree to the <a href="/privacy-policy/">Privacy Policy</a>. Referral rewards are subject to a separate written referral agreement.</span></label>'
        '<p class="rf-err" role="alert" hidden></p><button type="submit" class="rf-btn">Submit partnership application</button>'
        '<p class="rf-note">Nothing is stored on this page. Your application opens as a WhatsApp message to our partnership team.</p></form>'
        '<div class="rf-done" hidden><span class="rf-ic big">%s</span><h3>Thank you for your interest!</h3><p>Your application is ready. Send it to our partnership team on WhatsApp and we will review it and contact you.</p>'
        '<div class="rf-done-b"><a class="rf-btn rf-send" target="_blank" rel="noopener">Send application on WhatsApp</a><button type="button" class="rf-ghost rf-back">Back to form</button></div></div></div></section>'
        # dashboard
        '<section class="blc-sec rf-sec" id="dashboard"><div class="blc-wrap"><div class="rf-head"><span class="blc-kicker">Partner dashboard</span><h2>Your referrals, in one place</h2>'
        '<p>Approved partners get their own dashboard. This preview uses illustrative data only.</p></div>'
        '<div class="rd"><aside class="rd-side"><div class="rd-logo"><img src="/blc/logo-mark.svg" alt="" onerror="this.remove()"><b>Partner</b><small>Brightlink</small></div>%s'
        '<div class="rd-help"><b>Your partner manager</b><span>Partnership team</span><a href="%s" target="_blank" rel="noopener">WhatsApp</a></div></aside>'
        '<div class="rd-main"><div class="rd-top"><div><small>Welcome back</small><b>Demo Partner</b></div><span class="rd-demo">Illustrative data</span><span class="rd-act">Active partner</span></div>'
        '<div class="rd-p on" data-p="ov"><div class="rd-kpis"><div><small>Total referrals</small><b>24</b></div><div><small>Successful referrals</small><b>18</b></div>'
        '<div><small>Rewards earned</small><b>AED 12,500</b></div><div><small>Pending rewards</small><b>AED 3,250</b></div></div>'
        '<div class="rd-row"><div class="rd-card"><h4>Referral performance</h4><div class="rd-bar"><span>Successful</span><b>18 of 24 (75%%)</b><i><u style="width:75%%"></u></i></div>'
        '<div class="rd-bar o"><span>Other referrals</span><b>6 of 24 (25%%)</b><i><u style="width:25%%"></u></i></div></div>'
        '<div class="rd-card rd-code"><h4>Your referral code</h4><div class="rd-cbox"><code>BL-PARTNER-0125</code><button type="button" class="rd-copy">Copy code</button></div><span class="rd-cst" aria-live="polite"></span>'
        '<p>Share this code with your contacts so their enquiry is linked to you.</p></div></div>'
        '<div class="rd-card"><div class="rd-ch"><h4>Recent referrals</h4><button type="button" class="rd-go" data-go="nw">+ Submit new referral</button></div><div class="rd-tw"><table><thead><tr><th>Reference</th><th>Service</th><th>Client</th><th>Status</th><th>Reward</th></tr></thead><tbody>%s</tbody></table></div></div></div>'
        '<div class="rd-p" data-p="rl"><div class="rd-card"><div class="rd-ch"><h4>My referrals</h4><button type="button" class="rd-go" data-go="nw">+ Submit new referral</button></div><div class="rd-tw"><table><thead><tr><th>Reference</th><th>Service</th><th>Client</th><th>Status</th><th>Reward</th></tr></thead><tbody>%s</tbody></table></div>'
        '<ul class="rf-life rd-life">%s</ul></div></div>'
        '<div class="rd-p" data-p="nw"><form class="rd-card rd-new" novalidate><h4>Submit a new client referral</h4><div class="rf-grid">%s%s%s%s%s%s</div>%s'
        '<label class="rf-f"><span>Additional requirements</span><textarea name="req" rows="3"></textarea></label>'
        '<label class="rf-consent"><input type="checkbox" name="ok"><span>I confirm the client has agreed to share their details with Brightlink.</span></label>'
        '<p class="rf-err" role="alert" hidden></p><button type="submit" class="rf-btn">Submit referral</button><p class="rf-note">Preview: the referral opens as a WhatsApp message. Documents are shared only with your advisor.</p></form></div>'
        '<div class="rd-p" data-p="ag"><div class="rd-card"><h4>Referral agreement</h4><p>Your signed agreement sets out how rewards are calculated, when they become eligible and how they are paid. It is shared with you by the partnership team after review.</p>'
        '<ol class="rd-flow"><li>Submitted</li><li>Under review</li><li>Partner contacted</li><li>Agreement pending</li><li>Agreement signed</li><li class="on">Partner activated</li></ol></div></div>'
        '<div class="rd-p" data-p="pf"><div class="rd-card"><h4>Profile</h4><ul class="rd-prof"><li><span>Partner ID</span><b>BL-PARTNER-0125</b></li><li><span>Partner type</span><b>Company</b></li><li><span>Preferred contact</span><b>WhatsApp</b></li><li><span>Status</span><b>Active</b></li></ul></div></div>'
        '</div></div></div></section>'
        # faq + login + contact
        '<section class="blc-sec rf-sec rf-alt" id="faq"><div class="blc-wrap rf-2 rf-faq"><div><span class="blc-kicker">Your questions, answered</span><h2>Frequently asked questions</h2><div class="blc-accs">%s</div></div>'
        '<div class="rf-side"><div class="rf-login" id="partner-login"><span class="rf-ic">%s</span><h3>Existing partner?</h3><p>Partner login opens once your agreement is signed and your account is activated. Until then, your partner manager sends you updates.</p>'
        '<a class="rf-btn" href="/portal/login">Partner login</a></div>'
        '<div class="rf-contact"><h3>Talk to our partnership team</h3><a href="%s?text=%s" target="_blank" rel="noopener">%s WhatsApp +971 56 655 6645</a><a href="mailto:info@brightlinkconsulting.ae">%s info@brightlinkconsulting.ae</a>'
        '<span>%s Office M08-27, Crystal Tower, Business Bay, Dubai</span></div></div></div></section>'
    ) % (why, who, svc, steps, rew,
         ic('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0'), ic('M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5'),
         field('First name', 'first', req=True), field('Last name', 'last', req=True), field('Email address', 'email', 'email', True),
         field('Mobile / WhatsApp number', 'phone', 'tel', True), field('Country of residence', 'country', req=True), field('City', 'city'),
         field('Company name', 'company', req=True), field('Company website', 'website', 'url'), field('Designation', 'designation'), field('Trade licence number', 'licence'),
         select('Profession / business activity', 'profession', PROFESSIONS, True), svc_checks,
         select('Expected monthly referrals', 'volume', ['1–5', '6–10', '11–20', 'More than 20', 'Occasional']),
         select('Preferred communication', 'comm', ['WhatsApp', 'Email', 'Phone']),
         select('How did you hear about us?', 'source', ['Google Search', 'Social Media', 'Existing Brightlink Client', 'Business Recommendation', 'Other']),
         ic('M20 6 9 17l-5-5', 34),
         side, WA, rows, rows, rew,
         field('Partner ID', 'pid', extra=' value="BL-PARTNER-0125" readonly'), field('Client full name', 'cname', req=True), field('Client mobile / WhatsApp', 'cphone', 'tel', True),
         field('Client email', 'cemail', 'email'), field('Client nationality', 'cnat'), field('Client location', 'cloc'),
         select('Service required', 'csvc', SERVICES, True),
         faq, ic('M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3'),
         WA, 'Hello%20Brightlink%2C%20I%20would%20like%20to%20talk%20about%20the%20referral%20programme.', ic('M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.5A9 9 0 1 1 21 12Z', 18),
         ic('M4 6h16v12H4zM4 7l8 6 8-6', 18), ic('M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11ZM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', 18))


SCRIPT = r'''<script>(function(){
var q=function(s,r){return (r||document).querySelector(s)},qa=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var reg=q('#rf-reg');if(!reg)return;
function tog(){var co=q('input[name=ptype]:checked',reg).value==='Company';var b=q('.rf-co',reg);b.hidden=!co;qa('input',b).forEach(function(x){x.disabled=!co})}
qa('input[name=ptype]',reg).forEach(function(x){x.addEventListener('change',tog)});tog();
function check(f){var bad=null;qa('[required]',f).forEach(function(x){if(x.disabled)return;var ok=x.value.trim()&&(!x.type||x.type!=='email'||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.value));x.classList.toggle('bad',!ok);if(!ok&&!bad)bad=x});return bad}
function err(f,t){var p=q('.rf-err',f);p.textContent=t||'';p.hidden=!t}
reg.addEventListener('submit',function(ev){ev.preventDefault();var b=check(reg);if(b){err(reg,'Please fill in the required fields marked *.');b.focus();return}
 var sv=qa('input[name=services]:checked',reg).map(function(x){return x.value});if(!sv.length){err(reg,'Please select at least one service.');return}
 if(!q('input[name=consent]',reg).checked){err(reg,'Please accept the consent to continue.');return}err(reg,'');
 var v=function(n){var x=q('[name='+n+']',reg);return x&&!x.disabled?x.value.trim():''};
 var m=['Hello Brightlink, I would like to become a referral partner.','Partner type: '+q('input[name=ptype]:checked',reg).value,'Name: '+v('first')+' '+v('last'),'Email: '+v('email'),'Mobile: '+v('phone'),'Country: '+v('country')+(v('city')?', '+v('city'):'')];
 if(v('company'))m.push('Company: '+v('company')+(v('website')?' ('+v('website')+')':'')+(v('designation')?', '+v('designation'):'')+(v('licence')?', licence '+v('licence'):''));
 m.push('Profession: '+v('profession'),'Services: '+sv.join(', '));if(v('volume'))m.push('Expected monthly referrals: '+v('volume'));if(v('comm'))m.push('Preferred contact: '+v('comm'));if(v('source'))m.push('Heard about us: '+v('source'));if(v('notes'))m.push('Notes: '+v('notes'));
 q('.rf-send').href='https://wa.me/971566556645?text='+encodeURIComponent(m.join('\n'));reg.hidden=true;q('.rf-done').hidden=false;q('#register').scrollIntoView({behavior:'smooth'})});
q('.rf-back').addEventListener('click',function(){reg.hidden=false;q('.rf-done').hidden=true});
function show(p){qa('.rd-nav').forEach(function(x){x.classList.toggle('on',x.dataset.p===p)});qa('.rd-p').forEach(function(x){x.classList.toggle('on',x.dataset.p===p)})}
qa('.rd-nav').forEach(function(b){b.addEventListener('click',function(){show(b.dataset.p)})});qa('.rd-go').forEach(function(b){b.addEventListener('click',function(){show(b.dataset.go)})});
q('.rd-copy').addEventListener('click',function(){var s=q('.rd-cst'),c='BL-PARTNER-0125';function done(){s.textContent='Copied';setTimeout(function(){s.textContent=''},1800)}
 if(navigator.clipboard)navigator.clipboard.writeText(c).then(done,function(){s.textContent='Please copy the code manually.'});else s.textContent='Please copy the code manually.'});
var nf=q('.rd-new');nf.addEventListener('submit',function(ev){ev.preventDefault();var b=check(nf);if(b){err(nf,'Please fill in the required fields marked *.');b.focus();return}
 if(!q('input[name=ok]',nf).checked){err(nf,'Please confirm the client has agreed.');return}err(nf,'');var v=function(n){return (q('[name='+n+']',nf).value||'').trim()};
 var m=['Hello Brightlink, new client referral.','Partner ID: '+v('pid'),'Client: '+v('cname'),'Mobile: '+v('cphone')];if(v('cemail'))m.push('Email: '+v('cemail'));if(v('cnat'))m.push('Nationality: '+v('cnat'));if(v('cloc'))m.push('Location: '+v('cloc'));m.push('Service: '+v('csvc'));if(v('req'))m.push('Requirements: '+v('req'));
 window.open('https://wa.me/971566556645?text='+encodeURIComponent(m.join('\n')),'_blank','noopener')});
})();</script>'''


PAGE = {
    'path': '/referral/',
    'crumb': ('About', '/about-us/'),
    'title': 'Brightlink Referral Programme',
    'seo_title': 'Referral Programme | Become a Brightlink Referral Partner',
    'desc': 'Become a Brightlink referral partner. Refer clients for Golden Visas, family visas, company formation, tax and PRO services, with written reward terms and a partner dashboard.',
    'lead': 'Know someone who needs help with a UAE licence, visa or tax file? Introduce them to Brightlink. We look after them as our own client, keep you in the loop and reward eligible referrals under a clear, written referral agreement.',
    'chips': ['For individuals & companies', 'Written referral terms', 'Dedicated partner contact'],
    'blocks': [('raw', None)],
}
