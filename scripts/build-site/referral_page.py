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


def form_html():
    svc_checks = ''.join('<label class="rf-chk"><input type="checkbox" name="services" value="%s"><span>%s</span></label>' % (e(s), e(s)) for s in SERVICES)
    return (
        '<section class="blc-sec rf-sec rf-hl" id="register"><div class="blc-wrap"><div class="rf-hlbox">'
        '<div class="rf-tabs" role="tablist"><button type="button" class="rf-tab on" data-t="reg" role="tab" aria-selected="true">New partner? Register</button>'
        '<button type="button" class="rf-tab" data-t="login" role="tab" aria-selected="false">Existing partner? Log in</button></div>'
        '<div class="rf-signed" hidden><span class="rf-ic">%s</span><div><b>You are signed in as a partner.</b><p>Open your dashboard to track referrals and submit new clients.</p></div><a class="rf-btn rf-dash-link" href="/referral/dashboard/">Go to my dashboard</a></div>'
        '<div class="rf-pane" data-t="reg"><div class="rf-head"><span class="blc-kicker">Partner registration</span><h2>Become a Brightlink Referral Partner</h2>'
        '<p>Create your partner account in two minutes. Your dashboard opens straight away; our partnership team then reviews your details and confirms your referral terms.</p></div>'
        '<form class="rf-form" id="rf-reg" novalidate><fieldset class="rf-type"><legend>Partner type <i>*</i></legend>'
        '<label><input type="radio" name="ptype" value="Individual" checked><span>%s<b>Individual</b><small>Refer as a person</small></span></label>'
        '<label><input type="radio" name="ptype" value="Company"><span>%s<b>Company</b><small>Refer as a business</small></span></label></fieldset>'
        '<h3 class="rf-fh">Your account</h3><div class="rf-grid">%s%s%s%s%s%s</div>'
        '<h3 class="rf-fh">Your details</h3><div class="rf-grid">%s%s</div>'
        '<div class="rf-co" hidden><h3 class="rf-fh">Company details</h3><div class="rf-grid">%s%s%s%s</div></div>'
        '<div class="rf-grid">%s</div><fieldset class="rf-svcs"><legend>Which services would you like to refer? <i>*</i></legend><div class="rf-chks">%s</div></fieldset>'
        '<div class="rf-grid rf-3">%s%s%s</div><label class="rf-f"><span>Additional information</span><textarea name="notes" rows="3" placeholder="Tell us about your proposed partnership"></textarea></label>'
        '<fieldset class="rf-docs"><legend>Identity documents <i>*</i></legend><p class="rf-note">PDF, JPG or PNG, up to 15 MB each. They are stored privately and only our partnership team can open them.</p><div class="rf-grid">'
        '<label class="rf-f"><span>Passport <i>*</i></span><input type="file" name="doc_Passport" accept=".pdf,.jpg,.jpeg,.png" required></label>'
        '<label class="rf-f"><span>Emirates ID or national ID (both sides) <i>*</i></span><input type="file" name="doc_ID" accept=".pdf,.jpg,.jpeg,.png" multiple required></label>'
        '<label class="rf-f"><span>UAE residence visa (if you have one)</span><input type="file" name="doc_Residence visa" accept=".pdf,.jpg,.jpeg,.png"></label>'
        '<label class="rf-f rf-codoc" hidden><span>Trade licence <i>*</i></span><input type="file" name="doc_Trade licence" accept=".pdf,.jpg,.jpeg,.png" required disabled></label>'
        '<label class="rf-f rf-codoc" hidden><span>Authority to sign (if you are not the owner)</span><input type="file" name="doc_Authority to sign" accept=".pdf,.jpg,.jpeg,.png" disabled></label>'
        '<label class="rf-f rf-codoc" hidden><span>VAT certificate (if VAT registered)</span><input type="file" name="doc_VAT certificate" accept=".pdf,.jpg,.jpeg,.png" disabled></label>'
        '</div></fieldset>'
        '<label class="rf-f rf-logo"><span>Your logo (optional)</span><input type="file" name="logo" accept=".png,.jpg,.jpeg,.webp"><small class="rf-note">PNG, JPG or WEBP, up to 2 MB. You can also add or change it later in your dashboard. With your approval it can appear in &ldquo;Our partners&rdquo; on our website.</small></label>'
        '<label class="rf-consent"><input type="checkbox" name="consent"><span>I consent to Brightlink contacting me and agree to the <a href="/privacy-policy/">Privacy Policy</a>. Referral rewards are subject to a separate written referral agreement.</span></label>'
        '<p class="rf-err" role="alert" hidden></p><button type="submit" class="rf-btn">Create my partner account</button>'
        '<p class="rf-note">Already a partner? <button type="button" class="rf-link" data-t="login">Log in here</button></p></form></div>'
        '<div class="rf-pane" data-t="login" hidden><div class="rf-head"><span class="blc-kicker">Partner login</span><h2>Welcome back, partner</h2><p>Log in to see your referrals, rewards and partner code.</p></div>'
        '<form class="rf-form rf-loginf" id="rf-login" novalidate><div class="rf-grid">%s%s</div><p class="rf-err" role="alert" hidden></p>'
        '<button type="submit" class="rf-btn">Log in to my dashboard</button><p class="rf-note"><a href="/portal/forgot">Forgot your password?</a> · New here? <button type="button" class="rf-link" data-t="reg">Register as a partner</button></p></form></div>'
        '</div></div></section>'
    ) % (ic('M20 6 9 17l-5-5'), ic('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0'), ic('M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5'),
         field('First name', 'first', req=True, extra=' autocomplete="given-name"'), field('Last name', 'last', req=True, extra=' autocomplete="family-name"'),
         field('Email address', 'email', 'email', True, ' autocomplete="email"'), field('Mobile / WhatsApp number', 'phone', 'tel', True, ' autocomplete="tel"'),
         field('Password (8+ characters)', 'password', 'password', True, ' autocomplete="new-password" minlength="8"'), field('Confirm password', 'password2', 'password', True, ' autocomplete="new-password"'),
         field('Country of residence', 'country', req=True), field('City', 'city'),
         field('Company name', 'company', req=True), field('Company website', 'website', 'url'), field('Designation', 'designation'), field('Trade licence number', 'licence'),
         select('Profession / business activity', 'profession', PROFESSIONS, True), svc_checks,
         select('Expected monthly referrals', 'volume', ['1–5', '6–10', '11–20', 'More than 20', 'Occasional']),
         select('Preferred communication', 'comm', ['WhatsApp', 'Email', 'Phone']),
         select('How did you hear about us?', 'source', ['Google Search', 'Social Media', 'Existing Brightlink Client', 'Business Recommendation', 'Other']),
         field('Email address', 'email', 'email', True, ' autocomplete="email"'), field('Password', 'password', 'password', True, ' autocomplete="current-password"'))


def blocks():
    why = ''.join('<div class="rf-why"><span class="rf-ic">%s</span><b>%s</b><p>%s</p></div>' % (ic(d), e(t), e(p)) for d, t, p in WHY)
    who = ''.join('<div class="rf-who"><b>%s</b><p>%s</p></div>' % (e(t), e(p)) for t, p in WHO)
    svc = ''.join('<li>%s<span>%s</span></li>' % (ic('M20 6 9 17l-5-5', 16), e(s)) for s in SERVICES[:-1])
    steps = ''.join('<li><b>%d</b><div><h3>%s</h3><p>%s</p></div></li>' % (i + 1, e(t), e(p)) for i, (t, p) in enumerate(STEPS))
    rew = ''.join('<li><span class="rf-pill p%d">%s</span><p>%s</p></li>' % (i, e(t), e(p)) for i, (t, p) in enumerate(REWARDS))
    faq = ''.join('<details class="blc-acc"><summary>%s</summary><div class="blc-acc-b"><p>%s</p></div></details>' % (e(q), e(a)) for q, a in FAQ)
    return form_html() + (
        '<section class="blc-sec rf-sec" id="why"><div class="blc-wrap"><div class="rf-head"><span class="blc-kicker">Why partner with us</span><h2>Why partner with Brightlink?</h2>'
        '<p>We look after your contacts as our own clients and keep you informed at every step.</p></div><div class="rf-why-g">%s</div></div></section>'
        '<section class="blc-sec rf-sec rf-alt" id="who"><div class="blc-wrap"><div class="rf-head"><span class="blc-kicker">Who can join</span><h2>Built for people who help others move and grow</h2></div>'
        '<div class="rf-who-g">%s</div><div class="rf-svc"><div><span class="blc-kicker">Services you can refer</span><h3>Every Brightlink service, one partner desk</h3>'
        '<p>Every client receives the same care, the same written quote and the same advisor-led process, whether they come to us directly or through you.</p></div><ul>%s</ul></div></div></section>'
        '<section class="blc-sec rf-sec" id="how"><div class="blc-wrap rf-2"><div><span class="blc-kicker">How it works</span><h2>Four steps from sign-up to reward</h2><ol class="rf-steps">%s</ol></div>'
        '<div class="rf-rew"><span class="blc-kicker">Rewards</span><h2>Clear, written reward terms</h2><p>Reward rates are agreed individually with each partner and set out in your written referral agreement. They are never published on the website.</p>'
        '<ul class="rf-life">%s</ul></div></div></section>'
        '<section class="blc-sec rf-sec rf-alt" id="faq"><div class="blc-wrap rf-2 rf-faq"><div><span class="blc-kicker">Your questions, answered</span><h2>Frequently asked questions</h2><div class="blc-accs">%s</div></div>'
        '<div class="rf-side"><div class="rf-login" id="partner-login"><span class="rf-ic">%s</span><h3>Existing partner?</h3><p>Log in to your partner dashboard to track referrals, rewards and your partner code.</p>'
        '<a class="rf-btn" href="/referral/dashboard/">Partner login</a></div>'
        '<div class="rf-contact"><h3>Talk to our partnership team</h3><a href="%s?text=%s" target="_blank" rel="noopener">%s WhatsApp +971 56 655 6645</a><a href="mailto:info@brightlinkconsulting.ae">%s info@brightlinkconsulting.ae</a>'
        '<span>%s Office M08-27, Crystal Tower, Business Bay, Dubai</span></div></div></div></section>'
    ) % (why, who, svc, steps, rew, faq, ic('M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3'),
         WA, 'Hello%20Brightlink%2C%20I%20would%20like%20to%20talk%20about%20the%20referral%20programme.', ic('M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.5A9 9 0 1 1 21 12Z', 18),
         ic('M4 6h16v12H4zM4 7l8 6 8-6', 18), ic('M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11ZM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', 18))


def dashboard():
    nav = [('M3 12l9-8 9 8M5 10v10h14V10', 'Overview', 'ov'), ('M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', 'My referrals', 'rl'),
           ('M12 5v14M5 12h14', 'Submit referral', 'nw'), ('M14 3v4a1 1 0 0 0 1 1h4M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2Z', 'Agreement', 'ag'),
           ('M3 7h18v10H3zM3 10h18M7 15h3', 'Payments', 'pm'), ('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0', 'Profile', 'pf')]
    side = ''.join('<button type="button" class="rd-nav%s" data-p="%s">%s<span>%s</span></button>' % (' on' if k == 'ov' else '', k, ic(d, 19), e(t)) for d, t, k in nav)
    rew = ''.join('<li><span class="rf-pill p%d">%s</span><p>%s</p></li>' % (i, e(t), e(p)) for i, (t, p) in enumerate(REWARDS))
    th = '<thead><tr><th>Reference</th><th>Service</th><th>Client</th><th>Status</th><th>Reward</th></tr></thead>'
    return (
        '<section class="blc-sec rf-sec rd-sec" id="dashboard"><div class="blc-wrap">'
        '<div class="rd-wait"><span class="rd-spin"></span>Loading your dashboard…</div>'
        '<div class="rf-hlbox rd-auth" hidden><div class="rf-head"><span class="blc-kicker">Partner login</span><h2>Log in to your partner dashboard</h2><p>Use the email and password you registered with.</p></div>'
        '<form class="rf-form rf-loginf" id="rf-login" novalidate><div class="rf-grid">%s%s</div><p class="rf-err" role="alert" hidden></p><button type="submit" class="rf-btn">Log in</button>'
        '<p class="rf-note"><a href="/portal/forgot">Forgot your password?</a> · New partner? <a href="/referral/#register">Register here</a></p></form></div>'
        '<div class="rd" hidden><aside class="rd-side"><div class="rd-logo"><img src="/blc/img/bl-mark.png" alt="" width="36" height="36" onerror="this.remove()"><b>Partner</b><small>Brightlink</small></div>%s'
        '<button type="button" class="rd-nav rd-out">%s<span>Log out</span></button>'
        '<div class="rd-help"><b>Your partner manager</b><span>Partnership team</span><a href="%s" target="_blank" rel="noopener">WhatsApp</a></div></aside>'
        '<div class="rd-main"><div class="rd-top"><div><small>Welcome back</small><b data-f="name"></b></div><span class="rd-act" data-f="status"></span></div>'
        '<p class="rd-note" data-f="notice" hidden></p>'
        '<div class="rd-p on" data-p="ov"><div class="rd-kpis"><div><small>Total referrals</small><b data-k="total">0</b></div><div><small>Successful referrals</small><b data-k="done">0</b></div>'
        '<div><small>Rewards paid</small><b data-k="earned">AED 0</b></div><div><small>Pending rewards</small><b data-k="pending">AED 0</b></div></div>'
        '<div class="rd-row"><div class="rd-card"><h4>Referral performance</h4><div class="rd-bar"><span>Successful</span><b data-k="pct1"></b><i><u data-k="w1" style="width:0"></u></i></div>'
        '<div class="rd-bar o"><span>Other referrals</span><b data-k="pct2"></b><i><u data-k="w2" style="width:0"></u></i></div></div>'
        '<div class="rd-card rd-code"><h4>Your referral code</h4><div class="rd-cbox"><code data-f="code"></code><button type="button" class="rd-copy">Copy code</button></div><span class="rd-cst" aria-live="polite"></span>'
        '<p>Ask your contacts to mention this code when they contact us, or submit them here so the referral is linked to you.</p><button type="button" class="rd-copy rd-copyl">Copy WhatsApp link with code</button></div></div>'
        '<div class="rd-card"><div class="rd-ch"><h4>Recent referrals</h4><button type="button" class="rd-go" data-go="nw">+ Submit new referral</button></div><div class="rd-tw"><table>%s<tbody data-t="recent"></tbody></table></div></div></div>'
        '<div class="rd-p" data-p="rl"><div class="rd-card"><div class="rd-ch"><h4>My referrals</h4><button type="button" class="rd-go" data-go="nw">+ Submit new referral</button></div><div class="rd-tw"><table>%s<tbody data-t="all"></tbody></table></div>'
        '<ul class="rf-life rd-life">%s</ul></div></div>'
        '<div class="rd-p" data-p="nw"><form class="rd-card rd-new" novalidate><h4>Submit a new client referral</h4><div class="rf-grid">%s%s%s%s%s</div>%s'
        '<label class="rf-f"><span>Additional requirements</span><textarea name="req" rows="3"></textarea></label>'
        '<label class="rf-consent"><input type="checkbox" name="ok"><span>I confirm the client has agreed to share their details with Brightlink.</span></label>'
        '<p class="rf-err" role="alert" hidden></p><p class="rd-ok" role="status" hidden>Thank you. The referral is saved and our team will contact the client.</p><button type="submit" class="rf-btn">Submit referral</button></form></div>'
        '<div class="rd-p" data-p="ag"><div class="rd-card"><h4>Referral agreement</h4><p>Your written agreement sets out how rewards are calculated, when they become eligible and how they are paid. Our partnership team shares it with you after reviewing your account.</p>'
        '<ol class="rd-flow" data-f="flow"><li>Registered</li><li>Under review</li><li>Partner contacted</li><li>Agreement signed</li><li>Partner activated</li></ol>'
        '<p class="rf-note">Questions about your terms? <a href="%s?text=%s" target="_blank" rel="noopener">WhatsApp the partnership team</a>.</p></div>'
        '<form class="rd-card rd-logo-f" novalidate><h4>Your logo <small>(optional)</small></h4><div class="rd-logo-row"><div class="rd-logo-b" data-t="logo"><span>No logo yet</span></div><p class="rf-note" data-f="logost">Add your company or personal brand logo. With your approval our team can show it in &ldquo;Our partners&rdquo; on the Brightlink website.</p></div>'
        '<div class="rf-grid"><label class="rf-f"><span>Logo image (PNG, JPG, WEBP, max 2 MB)</span><input type="file" name="logo" accept=".png,.jpg,.jpeg,.webp"></label></div><p class="rf-err" role="alert" hidden></p><p class="rd-ok" role="status" hidden>Saved.</p><div class="rd-btns"><button type="submit" class="rf-btn">Upload logo</button><button type="button" class="rf-btn rf-btn2 rd-logo-x" hidden>Remove logo</button></div></form>'
        '<form class="rd-card rd-docs-f" novalidate><h4>Your documents</h4><ul class="rd-prof" data-t="docs"></ul><div class="rf-grid"><label class="rf-f"><span>Document</span><select name="label"><option>Passport</option><option>Emirates ID</option><option>National ID</option><option>Residence visa</option><option>Trade licence</option><option>Authority to sign</option><option>VAT certificate</option><option>Signed agreement</option><option>Other</option></select></label>'
        '<label class="rf-f"><span>File (PDF, JPG, PNG)</span><input type="file" name="file" accept=".pdf,.jpg,.jpeg,.png"></label></div><p class="rf-err" role="alert" hidden></p><p class="rd-ok" role="status" hidden>Uploaded.</p><button type="submit" class="rf-btn">Upload document</button></form></div>'
        '<div class="rd-p" data-p="pm"><div class="rd-kpis"><div><small>Paid to you</small><b data-m="paidOut">AED 0</b></div><div><small>Pending for you</small><b data-k="pending2">AED 0</b></div>'
        '<div class="rd-due"><small>Due from you</small><b data-m="balanceDue">AED 0</b></div><div class="rd-due"><small>Paid by you</small><b data-m="paidIn">AED 0</b></div></div>'
        '<div class="rd-row"><div class="rd-card"><h4 data-f="rtitle">Your commission per service</h4><div class="rd-tw"><table><thead><tr><th>Service / package</th><th data-f="pricecol" hidden>Client pays</th><th>Amount</th></tr></thead><tbody data-t="rates"></tbody></table></div><p class="rf-note" data-f="disc" hidden></p><p class="rf-note" data-f="terms"></p></div>'
        '<div class="rd-card rd-bank" hidden><h4>Pay Brightlink</h4><p>For referrals on your partner price, transfer the amount due to our account and send us the bank reference on WhatsApp.</p><ul class="rd-prof" data-t="bank"></ul></div>'
        '<form class="rd-card rd-pay-f" novalidate><h4>Where we pay your commission</h4><fieldset class="rf-type rd-kind"><label><input type="radio" name="kind" value="bank" checked><span><b>Bank account</b><small>IBAN transfer</small></span></label><label><input type="radio" name="kind" value="wallet"><span><b>Other</b><small>Wallet or other account</small></span></label></fieldset>'
        '<div class="rf-grid rd-bankf"><label class="rf-f"><span>Account holder name <i>*</i></span><input name="accountName"></label><label class="rf-f"><span>Bank name</span><input name="bank"></label>'
        '<label class="rf-f"><span>IBAN <i>*</i></span><input name="iban" autocomplete="off"></label><label class="rf-f"><span>SWIFT / BIC</span><input name="swift"></label></div>'
        '<label class="rf-f rd-walletf" hidden><span>Wallet or account details <i>*</i></span><input name="wallet"></label>'
        '<p class="rf-note">Use an account in your own name. We confirm changed details with you before the next payment. Never send card numbers or passwords.</p>'
        '<p class="rf-err" role="alert" hidden></p><p class="rd-ok" role="status" hidden>Saved. Our team will verify the account.</p><button type="submit" class="rf-btn">Save payout details</button></form></div>'
        '<div class="rd-card"><h4>Statement</h4><div class="rd-tw"><table><thead><tr><th>Date</th><th>Type</th><th>Amount</th><th>Method · reference</th></tr></thead><tbody data-t="ledger"></tbody></table></div></div></div>'
        '<div class="rd-p" data-p="pf"><form class="rd-card rd-prof-f" novalidate><h4>Profile</h4><ul class="rd-prof"><li><span>Partner code</span><b data-f="code"></b></li><li><span>Partner type</span><b data-f="type"></b></li><li><span>Email</span><b data-f="email"></b></li><li><span>Status</span><b data-f="status"></b></li></ul>'
        '<div class="rf-grid">%s%s%s%s%s</div>'
        '<h4 class="rd-h4">Change password</h4><div class="rf-grid">%s%s</div>'
        '<p class="rf-err" role="alert" hidden></p><p class="rd-ok" role="status" hidden>Saved.</p><button type="submit" class="rf-btn">Save profile</button></form></div>'
        '</div></div></div></section>'
    ) % (field('Email address', 'email', 'email', True, ' autocomplete="email"'), field('Password', 'password', 'password', True, ' autocomplete="current-password"'),
         side, ic('M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3', 19), WA, th, th, rew,
         field('Client full name', 'cname', req=True), field('Client mobile / WhatsApp', 'cphone', 'tel', True),
         field('Client email', 'cemail', 'email'), field('Client nationality', 'cnat'), field('Client location', 'cloc'),
         select('Service required', 'csvc', SERVICES, True),
         WA, 'Hello%20Brightlink%2C%20I%20have%20a%20question%20about%20my%20referral%20agreement.',
         field('Full name', 'name'), field('Mobile / WhatsApp', 'phone', 'tel'), field('Company', 'company'), field('City', 'city'),
         select('Preferred communication', 'comm', ['WhatsApp', 'Email', 'Phone']),
         field('Current password', 'password', 'password', extra=' autocomplete="current-password"'), field('New password (8+ characters)', 'newPassword', 'password', extra=' autocomplete="new-password"'))


SCRIPT = r'''<script>(function(){
var q=function(s,r){return (r||document).querySelector(s)},qa=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var lm=location.pathname.match(/^\/([a-z]{2}(?:-[a-z]{2,4})?)\/referral\//i),B=lm?'/'+lm[1]:'';
function api(body){return fetch('/api/referral',{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},credentials:'same-origin',body:body?JSON.stringify(body):undefined}).then(function(r){return r.json().then(function(d){if(!r.ok)throw new Error(d.error||'Something went wrong. Please try again.');return d})})}
function check(f){var bad=null;qa('[required]',f).forEach(function(x){if(x.disabled)return;var ok=(x.type==='file'?(x.files&&x.files.length?'1':''):x.value.trim())&&(x.type!=='email'||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.value));x.classList.toggle('bad',!ok);if(!ok&&!bad)bad=x});return bad}
function err(f,t){var p=q('.rf-err',f);if(!p)return;p.textContent=t||'';p.hidden=!t}
function busy(f,on){var b=q('button[type=submit]',f);if(b){b.disabled=on;b.classList.toggle('is-busy',on)}}
var dash=B+'/referral/dashboard/';qa('.rf-dash-link').forEach(function(a){a.href=dash});
var lg=q('#rf-login');if(lg)lg.addEventListener('submit',function(ev){ev.preventDefault();var b=check(lg);if(b){err(lg,'Please enter your email and password.');b.focus();return}err(lg,'');busy(lg,true);
 api({action:'login',email:q('[name=email]',lg).value,password:q('[name=password]',lg).value}).then(function(){if(q('.rd'))location.reload();else location.href=dash}).catch(function(x){err(lg,x.message);busy(lg,false)})});
var reg=q('#rf-reg');
if(reg){
 function tog(){var co=q('input[name=ptype]:checked',reg).value==='Company';var bx=q('.rf-co',reg);bx.hidden=!co;qa('input',bx).forEach(function(x){x.disabled=!co});qa('.rf-codoc',reg).forEach(function(l){l.hidden=!co;qa('input',l).forEach(function(x){x.disabled=!co})})}
 qa('input[name=ptype]',reg).forEach(function(x){x.addEventListener('change',tog)});tog();
 function tab(t){qa('.rf-tab').forEach(function(x){var on=x.dataset.t===t;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});qa('.rf-pane').forEach(function(p){p.hidden=p.dataset.t!==t})}
 qa('[data-t]').forEach(function(x){if(x.tagName==='BUTTON'||x.tagName==='A')x.addEventListener('click',function(ev){if(x.classList.contains('rf-pane'))return;tab(x.dataset.t);if(x.tagName==='A'){ev.preventDefault();q('#register').scrollIntoView({behavior:'smooth'})}})});
 if(/login/.test(location.hash+location.search))tab('login');
 reg.addEventListener('submit',function(ev){ev.preventDefault();var b=check(reg);if(b){err(reg,'Please fill in the required fields marked *.');b.focus();return}
  var v=function(n){var x=q('[name='+n+']',reg);return x&&!x.disabled?x.value.trim():''};
  if(v('password').length<8){err(reg,'Please choose a password of at least 8 characters.');q('[name=password]',reg).focus();return}
  if(v('password')!==v('password2')){err(reg,'The two passwords do not match.');q('[name=password2]',reg).focus();return}
  var sv=qa('input[name=services]:checked',reg).map(function(x){return x.value});if(!sv.length){err(reg,'Please select at least one service.');return}
  if(!q('input[name=consent]',reg).checked){err(reg,'Please accept the consent to continue.');return}err(reg,'');busy(reg,true);
  var d={action:'register',ptype:q('input[name=ptype]:checked',reg).value,services:sv,consent:true};['first','last','email','phone','password','country','city','company','website','designation','licence','profession','volume','comm','source','notes'].forEach(function(n){d[n]=v(n)});
  var lg0=q('input[name=logo]',reg);if(lg0&&lg0.files.length&&lg0.files[0].size>2*1024*1024){err(reg,'The logo must be 2 MB or smaller.');return}
  var big=qa('input[type=file]',reg).some(function(x){return !x.disabled&&[].some.call(x.files||[],function(f){return f.size>15*1024*1024})});if(big){err(reg,'Each document must be 15 MB or smaller.');return}
  api(d).then(function(){var fd=new FormData(),n=0;qa('input[type=file]',reg).forEach(function(x){if(x.disabled||x.name==='logo')return;[].forEach.call(x.files||[],function(f,i){fd.append(x.name.replace(/^doc_/,'')+(x.files.length>1?' '+(i+1):''),f);n++})});
   var lg=q('input[name=logo]',reg),up=[];if(lg&&lg.files.length){var lf=new FormData();lf.append('logo',lg.files[0]);up.push(fetch('/api/referral/logo',{method:'POST',body:lf,credentials:'same-origin'}).catch(function(){}))}
   if(n)up.push(fetch('/api/referral/docs',{method:'POST',body:fd,credentials:'same-origin'}).catch(function(){}));return Promise.all(up).then(function(){location.href=dash})}).catch(function(x){err(reg,x.message);busy(reg,false)})});
 api().then(function(d){if(d.signedIn){location.replace(dash);return;q('.rf-signed').hidden=false;qa('.rf-pane').forEach(function(p){p.hidden=true});q('.rf-tabs').hidden=true}}).catch(function(){});
}
var rd=q('.rd');if(!rd)return;
var esc=function(t){var d=document.createElement('div');d.textContent=t==null?'':String(t);return d.innerHTML};
var aed=function(n){return 'AED '+Math.round(n||0).toLocaleString('en-AE')};
var RS={none:'—',pending:'Pending',eligible:'Eligible',approved:'Approved',paid:'Paid'},ST={pending:'Under review',active:'Active partner',suspended:'Paused'};
var me=null;
function row(r){return '<tr><td><b>'+esc(r.ref)+'</b></td><td>'+esc(r.service)+'</td><td>'+esc(r.client)+'</td><td><span class="rf-st '+esc(r.stageKey)+'">'+esc(r.stage)+'</span></td><td>'+(r.reward&&r.rewardStatus!=='none'?aed(r.reward)+' · ':'')+esc(RS[r.rewardStatus]||'—')+'</td></tr>'}
function empty(){return '<tr><td colspan="5" class="rd-empty">No referrals yet. Submit your first client and it will appear here.</td></tr>'}
function fill(d){me=d;var p=d.partner,k=d.kpis;
 qa('[data-f=name]').forEach(function(x){x.textContent=p.name});qa('[data-f=code]').forEach(function(x){x.textContent=p.code});qa('[data-f=email]').forEach(function(x){x.textContent=p.email});
 qa('[data-f=type]').forEach(function(x){x.textContent=p.type+(p.company?' · '+p.company:'')});qa('[data-f=status]').forEach(function(x){x.textContent=ST[p.status]||p.status});
 var st=q('.rd-act');st.classList.toggle('wait',p.status!=='active');
 var n=q('[data-f=notice]');n.hidden=p.status==='active';n.textContent=p.status==='pending'?'Your partner account is under review. You can already submit referrals; our partnership team will contact you to confirm your terms.':'';
 q('[data-k=total]').textContent=k.total;q('[data-k=done]').textContent=k.done;q('[data-k=earned]').textContent=aed(k.earned);q('[data-k=pending]').textContent=aed(k.pending);
 var pc=k.total?Math.round(k.done/k.total*100):0;q('[data-k=pct1]').textContent=k.done+' of '+k.total+' ('+pc+'%)';q('[data-k=pct2]').textContent=(k.total-k.done)+' of '+k.total+' ('+(k.total?100-pc:0)+'%)';
 q('[data-k=w1]').style.width=pc+'%';q('[data-k=w2]').style.width=(k.total?100-pc:0)+'%';
 q('[data-t=recent]').innerHTML=d.referrals.length?d.referrals.slice(0,5).map(row).join(''):empty();q('[data-t=all]').innerHTML=d.referrals.length?d.referrals.map(row).join(''):empty();
 var fl=qa('[data-f=flow] li'),at=p.status==='active'?4:p.status==='pending'?1:0;fl.forEach(function(li,i){li.classList.toggle('done',i<at);li.classList.toggle('on',i===at)});
 var pf=q('.rd-prof-f');['name','phone','company','city','comm'].forEach(function(f){var x=q('[name='+f+']',pf);if(x)x.value=p[f]||''});var co=q('[name=company]',pf);if(co)co.closest('label').hidden=p.type!=='Company';
 var pg=d.programme||{},cur=(pg.currency||'AED')+' ',mo=d.money||{},fm=function(n){return cur+(Math.round((n||0)*100)/100).toLocaleString('en-AE')};
 [].forEach.call(rd.querySelectorAll('[data-m=paidOut],[data-m=paidIn],[data-m=balanceDue],[data-m=dueToUs]'),function(x){x.textContent=fm(mo[x.dataset.m])});var p2=q('[data-k=pending2]');if(p2)p2.textContent=aed(k.pending);
 var pr=pg.model==='partner-rate';qa('.rd-due').forEach(function(x){x.hidden=!pr});q('[data-f=rtitle]').textContent=pr?'Your partner price per service':'Your commission per service';
 var sp=!!pg.showPrices;q('[data-f=pricecol]').hidden=!sp;q('[data-t=rates]').innerHTML=(pg.services||[]).length?pg.services.map(function(x){return '<tr><td>'+esc(x.name)+'</td>'+(sp?'<td>'+(x.price?fm(x.price):'–')+'</td>':'')+'<td><b>'+(x.amount?fm(x.amount):'To be agreed')+'</b></td></tr>'}).join(''):'<tr><td colspan="3" class="rd-empty">Your rates are set in your written agreement.</td></tr>';var dq=q('[data-f=disc]');if(pg.discount){dq.hidden=false;dq.textContent='Clients you refer get '+(pg.discountType==='percent'?pg.discount+'%':fm(pg.discount))+' off.'}
 q('[data-f=terms]').textContent=(pg.terms||'')+(pg.settleDays?' Settlement: '+pg.settleDays+' business days.':'')+(pg.minPayout?' Minimum payout: '+fm(pg.minPayout)+'.':'');if(pg.welcome){var wn=q('[data-f=notice]');if(wn&&wn.hidden){wn.hidden=false;wn.textContent=pg.welcome}else if(wn){wn.textContent=wn.textContent+' '+pg.welcome}}
 var bk=q('.rd-bank');bk.hidden=!(pr&&pg.ourBank&&pg.ourBank.iban);if(!bk.hidden)q('[data-t=bank]').innerHTML=[['Account name',pg.ourBank.accountName],['Bank',pg.ourBank.bank],['IBAN',pg.ourBank.iban],['SWIFT',pg.ourBank.swift],['Amount due',fm(mo.balanceDue)]].filter(function(x){return x[1]}).map(function(x){return '<li><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></li>'}).join('');
 var pm=d.payoutMethod,pyf=q('.rd-pay-f');if(pm){q('input[name=kind][value='+(pm.kind==='wallet'?'wallet':'bank')+']',pyf).checked=true;['accountName','bank','iban','swift','wallet'].forEach(function(f){q('[name='+f+']',pyf).value=pm[f]||''})}kind();
 q('[data-t=ledger]').innerHTML=(d.ledger||[]).length?d.ledger.map(function(x){return '<tr><td>'+esc(x.date)+'</td><td>'+(x.kind==='payout'?'Paid to you':'Paid by you')+'</td><td><b>'+fm(x.amount)+'</b></td><td>'+esc(x.method)+' · '+esc(x.ref)+'</td></tr>'}).join(''):'<tr><td colspan="4" class="rd-empty">No payments yet.</td></tr>';
 var lb=q('[data-t=logo]'),lx=q('.rd-logo-x');lb.innerHTML=d.logo?'<img src="'+esc(d.logo)+'" alt="Your logo">':'<span>No logo yet</span>';lx.hidden=!d.logo;q('[data-f=logost]').textContent=d.logo?(d.logoShow?'Your logo is shown in \u201cOur partners\u201d on our website.':'Your logo is saved. Our team will review it before it appears in \u201cOur partners\u201d on our website.'):'Add your company or personal brand logo. With your approval our team can show it in \u201cOur partners\u201d on the Brightlink website.';
 q('[data-t=docs]').innerHTML=(d.docs||[]).length?d.docs.map(function(x){return '<li><span>'+esc(x.label)+'</span><b>'+esc(x.name)+'</b></li>'}).join(''):'<li><span>No documents yet</span><b>Please upload your passport and ID</b></li>';
 if(d.agreement){var steps={draft:2,sent:3,signed:4};at=Math.max(at,steps[d.agreement.status]||at);fl.forEach(function(li,i){li.classList.toggle('done',i<at);li.classList.toggle('on',i===at)})}
 rd.hidden=false;q('.rd-wait').hidden=true;q('.rd-auth').hidden=true}
function kind(){var f=q('.rd-pay-f'),w=q('input[name=kind]:checked',f).value==='wallet';q('.rd-bankf',f).hidden=w;q('.rd-walletf',f).hidden=!w}
function load(){return api().then(function(d){if(!d.signedIn){q('.rd-wait').hidden=true;q('.rd-auth').hidden=false;rd.hidden=true;return}fill(d)}).catch(function(){q('.rd-wait').textContent='Could not load your dashboard. Please refresh the page.'})}
load();
function show(p){qa('.rd-nav[data-p]').forEach(function(x){x.classList.toggle('on',x.dataset.p===p)});qa('.rd-p').forEach(function(x){x.classList.toggle('on',x.dataset.p===p)});if(innerWidth<900)rd.scrollIntoView({behavior:'smooth'})}
qa('.rd-nav[data-p]').forEach(function(b){b.addEventListener('click',function(){show(b.dataset.p)})});qa('.rd-go').forEach(function(b){b.addEventListener('click',function(){show(b.dataset.go)})});
function copy(t){var s=q('.rd-cst');function ok(){s.textContent='Copied';setTimeout(function(){s.textContent=''},1800)}if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,function(){s.textContent='Please copy it manually: '+t});else s.textContent='Please copy it manually: '+t}
q('.rd-copy:not(.rd-copyl)').addEventListener('click',function(){me&&copy(me.partner.code)});
q('.rd-copyl').addEventListener('click',function(){me&&copy('https://wa.me/971566556645?text='+encodeURIComponent('Hello Brightlink, I was referred by partner code '+me.partner.code+'.'))});
q('.rd-out').addEventListener('click',function(){api({action:'logout'}).finally(function(){location.replace(B+'/referral/dashboard/')})});
var nf=q('.rd-new');nf.addEventListener('submit',function(ev){ev.preventDefault();q('.rd-ok',nf).hidden=true;var b=check(nf);if(b){err(nf,'Please fill in the required fields marked *.');b.focus();return}
 if(!q('input[name=ok]',nf).checked){err(nf,'Please confirm the client has agreed.');return}err(nf,'');busy(nf,true);var d={action:'refer',ok:true};['cname','cphone','cemail','cnat','cloc','csvc','req'].forEach(function(n){d[n]=(q('[name='+n+']',nf).value||'').trim()});
 api(d).then(function(){nf.reset();q('.rd-ok',nf).hidden=false;busy(nf,false);load()}).catch(function(x){err(nf,x.message);busy(nf,false)})});
var pyf=q('.rd-pay-f');qa('input[name=kind]',pyf).forEach(function(x){x.addEventListener('change',kind)});
pyf.addEventListener('submit',function(ev){ev.preventDefault();q('.rd-ok',pyf).hidden=true;err(pyf,'');busy(pyf,true);var d={action:'payout',kind:q('input[name=kind]:checked',pyf).value};['accountName','bank','iban','swift','wallet'].forEach(function(n){d[n]=q('[name='+n+']',pyf).value.trim()});
 api(d).then(function(){q('.rd-ok',pyf).hidden=false;busy(pyf,false);load()}).catch(function(x){err(pyf,x.message);busy(pyf,false)})});
var lgf=q('.rd-logo-f');lgf.addEventListener('submit',function(ev){ev.preventDefault();q('.rd-ok',lgf).hidden=true;var fi=q('[name=logo]',lgf);if(!fi.files.length){err(lgf,'Please choose your logo image.');return}if(fi.files[0].size>2*1024*1024){err(lgf,'The logo must be 2 MB or smaller.');return}err(lgf,'');busy(lgf,true);
 var fd=new FormData();fd.append('logo',fi.files[0]);fetch('/api/referral/logo',{method:'POST',body:fd,credentials:'same-origin'}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Upload failed');return j})}).then(function(){lgf.reset();q('.rd-ok',lgf).hidden=false;busy(lgf,false);load()}).catch(function(x){err(lgf,x.message);busy(lgf,false)})});
q('.rd-logo-x').addEventListener('click',function(){err(lgf,'');fetch('/api/referral/logo',{method:'DELETE',credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error('Could not remove the logo');load()}).catch(function(x){err(lgf,x.message)})});
var dcf=q('.rd-docs-f');dcf.addEventListener('submit',function(ev){ev.preventDefault();q('.rd-ok',dcf).hidden=true;var fi=q('[name=file]',dcf);if(!fi.files.length){err(dcf,'Please choose a file.');return}if(fi.files[0].size>15*1024*1024){err(dcf,'The file must be 15 MB or smaller.');return}err(dcf,'');busy(dcf,true);
 var fd=new FormData();fd.append(q('[name=label]',dcf).value,fi.files[0]);fetch('/api/referral/docs',{method:'POST',body:fd,credentials:'same-origin'}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Upload failed');return j})}).then(function(){dcf.reset();q('.rd-ok',dcf).hidden=false;busy(dcf,false);load()}).catch(function(x){err(dcf,x.message);busy(dcf,false)})});
var pf=q('.rd-prof-f');pf.addEventListener('submit',function(ev){ev.preventDefault();q('.rd-ok',pf).hidden=true;err(pf,'');busy(pf,true);var d={action:'profile'};['name','phone','company','city','comm','password','newPassword'].forEach(function(n){var x=q('[name='+n+']',pf);d[n]=x?x.value.trim():''});d.payout=me&&me.partner.payout||'';
 api(d).then(function(){q('.rd-ok',pf).hidden=false;q('[name=password]',pf).value='';q('[name=newPassword]',pf).value='';busy(pf,false);load()}).catch(function(x){err(pf,x.message);busy(pf,false)})});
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

DASH_PAGE = {
    'path': '/referral/dashboard/',
    'crumb': ('Referral Programme', '/referral/'),
    'title': 'Partner Dashboard',
    'seo_title': 'Partner Dashboard | Brightlink Referral Programme',
    'desc': 'Brightlink referral partner dashboard: your referrals, rewards, partner code and profile.',
    'lead': 'Track every client you introduce, see the status of each referral and reward, and submit new clients to our team.',
    'chips': ['Live referral status', 'Your partner code', 'Submit new clients'],
    'robots': 'noindex, nofollow',
    'blocks': [('raw', 'rd')],
}


def standalone(html, v):
    """the partner dashboard as its own app screen: no site header, footer or other sections"""
    import re
    b = html.find('<body')
    sec = re.search(r'<section class="blc-sec rf-sec rd-sec"[^>]*>.*?</section>', html, re.S)
    js = re.search(r'<script id="rf-script">.*?</script>', html, re.S)
    if b < 0 or not sec or not js:
        return html
    logo = re.search(r'<img src="(/wp-content/uploads/[^"]*logo[^"]*)"', html)
    logo = logo.group(1) if logo else ''
    body = (
        '<body class="rdp">'
        '<header class="rdp-top"><a class="rdp-logo" href="/" aria-label="Brightlink home">%s</a><span class="rdp-tag">Partner dashboard</span>'
        '<nav class="rdp-links"><a href="/referral/">Referral programme</a><a class="rdp-wa" href="%s" target="_blank" rel="noopener">WhatsApp support</a></nav></header>'
        '<main class="rdp-main">%s</main>'
        '<footer class="rdp-foot"><span>© Brightlink Management Consultancy L.L.C</span><a href="/privacy-policy/">Privacy</a><a href="/terms-and-conditions/">Terms</a></footer>'
        '%s<script src="/blc/blc-i18n.js?v=%s" defer></script></body></html>'
    ) % (('<img src="%s" alt="Brightlink Consulting" width="170" height="43">' % logo) if logo else '<b>Brightlink</b>', WA, sec.group(0), js.group(0), v)
    return html[:b] + body
