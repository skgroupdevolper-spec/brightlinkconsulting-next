"""Visa pages in the layout of the sister site familyvisauae.com, drawn in the site's colours.
Reads fvdata/<name>.json and writes ports/fv_<name>.html (picked up by html_port.SVC)."""
import json, os, re, html as H

DIR = os.path.dirname(os.path.abspath(__file__))
WA = 'https://wa.me/971566556645'
PAGES = {
    'employment': ('Employment Visa UAE | Brightlink', 'Employee visas, renewals, work permits and cancellations, with every government fee shown first.'),
    'investor': ('Investor and Partner Visa UAE | Brightlink', 'UAE residence through the company you own: requirements, government fees, steps and documents.'),
    'golden': ('Dubai Golden Visa | Brightlink', 'Every Golden Visa route, what it needs, what it costs and how the file runs, week by week.'),
    'adgolden': ('Abu Dhabi Golden Visa | Brightlink', 'A 10-year Golden Visa through Abu Dhabi property: who qualifies, the steps, the documents and the costs.'),
    'rakgolden': ('RAK Golden Visa | Brightlink', 'The Ras Al Khaimah property Golden Visa and Retirement Visa: who qualifies, documents and the eleven steps.'),
    'maid': ('Maid Visa UAE | Domestic Worker Visa | Brightlink', 'Sponsor a domestic worker in the UAE: salary and housing rules, steps, documents and the two routes.'),
    'family': ('Family Visa UAE | Spouse, Children and Parents | Brightlink', 'Sponsor your spouse, children, parents or newborn: who qualifies, fees, documents and the full process.'),
    'freelance': ('Freelance Visa UAE | Freelancer and Self-Employment Visa | Brightlink', 'Freelance permit with or without a UAE residence visa: the three routes, what you get, the activities that qualify and how it works.'),
    'iloe': ('ILOE Insurance UAE | Status, Fines and Claims | Brightlink', 'ILOE unemployment insurance in the UAE: premiums, caps, fines, a payout calculator and help with subscriptions and claims.'),
    'centres': ('Medical and Emirates ID Centres in Dubai | Brightlink', 'DHA medical fitness centres and ICP Emirates ID centres in Dubai, with a filter, search and Google Maps links.'),
    'residence': ('UAE Residence Visa | Family Residence Visas | Brightlink', 'Residence visas for your spouse, children, parents and newborn: which visa fits, the documents, the steps and the costs.'),
    'newborn': ('Newborn Baby Visa UAE | Brightlink', 'Your baby’s UAE residence in five stages, inside the 120-day window, with every government fee.'),
}
CALC = re.compile(r'^(Work out the fees|Estimate the cost|Estimate this route|Open the calculator|Open the fee calculator|Get my exact figure|See the receipt|Itemise|Get a free quote)$')
BTN = re.compile(r'^(Ask on WhatsApp|Start on WhatsApp|Chat on WhatsApp|Ask a question|Check if I can sponsor|Send documents on WhatsApp|Send us your documents to check|Ask for a group quote|Check my category|Check my company file|Ask for my free zone’s fees|Read All Google Reviews|What happens next)$')
e = lambda s: H.escape(s or '', quote=True)


def btn(label, alt=False):
    if label in ('Read All Google Reviews', 'What happens next'):
        return ''
    cls = 'fv-btn' + (' fv-btn2' if alt else '')
    if CALC.match(label):
        return '<a class="%s" href="#calc" data-fvcalc>%s</a>' % (cls, e(label))
    return '<a class="%s" href="%s" target="_blank" rel="noopener">%s</a>' % (cls, WA, e(label))


def btns(labels):
    out = [btn(l, i > 0) for i, l in enumerate(labels)]
    out = [x for x in out if x]
    return '<div class="fv-btns">%s</div>' % ''.join(out) if out else ''


def h2(t):
    """the last part of the heading is the accent, as on the sister site"""
    t = t.strip()
    m = re.match(r'^(.*[,:])\s+(.+)$', t)
    if not m:
        w = t.split(' ')
        if len(w) < 4:
            return e(t)
        m = re.match(r'^(.*?)\s+(\S+\s+\S+)$', t)
    return '%s <span>%s</span>' % (e(m.group(1)), e(m.group(2)))


def kick(k):
    return '<p class="fv-k">%s</p>' % e(k) if k else ''


def chk():
    return '<i class="fv-ck" aria-hidden="true"></i>'


# ---------- pieces used by the hand-shaped pages ----------
def p_cards(items, cls='fv-cards'):
    out = []
    for c in items:
        link = ('<a class="fv-more" href="%s">%s →</a>' % (e(c[2]), e(c[3]))) if len(c) > 3 else ''
        out.append('<div class="fv-card"><h3>%s</h3>%s%s</div>' % (e(c[0]), ('<p>%s</p>' % e(c[1])) if len(c) > 1 and c[1] else '', link))
    return '<div class="%s">%s</div>' % (cls, ''.join(out))


def p_stats(items):
    out = []
    for s in items:
        out.append('<div class="fv-stat"><b>%s</b><div><small>%s</small>%s</div></div>' % (e(s[0]), e(s[1]), ('<p>%s</p>' % e(s[2])) if len(s) > 2 else ''))
    return '<div class="fv-stats">%s</div>' % ''.join(out)


def p_steps(steps):
    out = []
    for i, s in enumerate(steps, 1):
        sub = ''
        if len(s) > 3 and s[3]:
            sub = '<ol class="fv-sub">%s</ol>' % ''.join('<li><b>%d.%d</b> %s</li>' % (i, j, e(x)) for j, x in enumerate(s[3], 1))
        out.append('<li class="fv-step"><span class="fv-n">%d</span><div><h3>%s%s</h3>%s%s</div></li>' % (
            i, e(s[0]), (' <em class="fv-tag">%s</em>' % e(s[1])) if s[1] else '', ('<p>%s</p>' % e(s[2])) if s[2] else '', sub))
    return '<ol class="fv-steps">%s</ol>' % ''.join(out)


def p_tabs(label, tabs, uid):
    bar = ''.join('<button type="button" role="tab" aria-selected="%s" data-tab="%d">%s</button>' % ('true' if i == 0 else 'false', i, t[0]) for i, t in enumerate(tabs))
    panes = ''.join('<div class="fv-pane" data-pane="%d"%s>%s</div>' % (i, '' if i == 0 else ' hidden', t[1]) for i, t in enumerate(tabs))
    return '<div class="fv-tabs" id="%s">%s<div class="fv-tabbar" role="tablist">%s</div>%s</div>' % (uid, ('<p class="fv-tl">%s</p>' % e(label)) if label else '', bar, panes)


def p_docs(docs):
    return '<ol class="fv-docs">%s</ol>' % ''.join('<li><span class="fv-n">%d</span><div><b>%s</b>%s</div></li>' % (i, e(d[0]), ('<small>%s</small>' % e(d[1])) if len(d) > 1 and d[1] else '') for i, d in enumerate(docs, 1))


def p_note(n):
    if not n:
        return ''
    if isinstance(n, str):
        return '<div class="fv-note"><p>%s</p></div>' % e(n)
    link = ('<a class="fv-more" href="%s">%s →</a>' % (e(n[2]), e(n[3]))) if len(n) > 3 else ''
    return '<div class="fv-note"><b>%s</b><p>%s</p>%s</div>' % (e(n[0]), e(n[1]), link)


def p_split(split):
    return '<div class="fv-split">%s</div>' % ''.join('<div class="fv-card"><p class="fv-k2">%s</p>%s<ul class="fv-ticks">%s</ul></div>' % (
        e(s['k']), ('<h3>%s</h3>' % e(s['t'])) if s.get('t') else '', ''.join('<li>%s%s</li>' % (chk(), e(x)) for x in s['items'])) for s in split)


def p_table(t):
    head = ''.join('<th>%s</th>' % e(x) for x in t['head'])
    rows = ''.join('<tr>%s</tr>' % ''.join(('<th>%s</th>' if j == 0 else '<td>%s</td>') % e(c) for j, c in enumerate(r)) for r in t['rows'])
    return '<div class="fv-scroll"><table class="fv-table"><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (head, rows)


def p_timeline(items, title=''):
    return ('<p class="fv-tl">%s</p>' % e(title) if title else '') + '<ol class="fv-time">%s</ol>' % ''.join(
        '<li><span>%s</span><b>%s</b>%s</li>' % (e(t[0]), e(t[1]), ('<p>%s</p>' % e(t[2])) if len(t) > 2 else '') for t in items)


def p_faq(faq):
    return '<div class="fv-faq">%s</div>' % ''.join('<details><summary>%s</summary><p>%s</p></details>' % (e(q), e(a)) for q, a in faq)


def p_checks(groups, uid):
    out = []
    for gi, (k, t, items) in enumerate(groups):
        li = ''.join('<li><label><input type="checkbox"><span>%s</span></label></li>' % e(x) for x in items)
        out.append('<div class="fv-card fv-cl"><p class="fv-k2">%s</p><h3>%s</h3><small class="fv-cnt" data-of="%d">0/%d ready</small><ul>%s</ul></div>' % (e(k), e(t), len(items), len(items), li))
    return '<div class="fv-cards fv-cls" id="%s">%s</div>' % (uid, ''.join(out))


def p_costrows(rows, title, total):
    r = ''.join('<div class="fv-row"><div><b>%s</b>%s</div><span>%s</span></div>' % (e(x[0]), ('<small>%s</small>' % e(x[1])) if x[1] else '', e(x[2])) for x in rows)
    tot = '<div class="fv-row fv-tot"><b>%s</b><span>%s</span></div>' % (e(total[0]), e(total[1])) if total else ''
    return '<div class="fv-card fv-rows">%s%s%s</div>' % (('<h3>%s</h3>' % e(title)) if title else '', r, tot)


def route_pane(r):
    fee = '<div class="fv-fee"><small>Government fees from</small><b>%s</b><small>%s</small></div>' % (e(r['fee']), e(r.get('feeNote', ''))) if r.get('fee') else ''
    conds = '<ul class="fv-ticks">%s</ul>' % ''.join('<li>%s%s</li>' % (chk(), e(c)) for c in r.get('conds', []))
    return ('<div class="fv-route"><div class="fv-card"><h3>%s</h3><p>%s</p>%s<p class="fv-k2">What immigration checks</p><p>%s</p>%s</div>'
            '<div class="fv-card"><p class="fv-k2">The order of steps</p>%s<p class="fv-k2">Documents</p>%s</div></div>') % (
        e(r['label']), e(r['threshold']), fee, e(r['checks']), conds,
        '<ol class="fv-mini">%s</ol>' % ''.join('<li>%s</li>' % e(s) for s in r['steps']), p_docs(r['docs']))


def guide_pane(g):
    chips = ''.join('<span class="fv-chip">%s</span>' % e(c) for c in g.get('chips', []))
    left = ''
    if g.get('intro'):
        left += p_note(g['intro'])
    if g.get('conds'):
        left += '<p class="fv-k2">Who qualifies</p><div class="fv-mini2">%s</div>' % ''.join('<div><b>%s</b><p>%s</p></div>' % (e(a), e(b)) for a, b in g['conds'])
    if g.get('docs'):
        left += '<p class="fv-k2">Documents</p>' + p_docs(g['docs'])
    for k, docs in g.get('docGroups', []):
        left += '<p class="fv-k2">%s</p>%s' % (e(k), p_docs(docs))
    left += p_note(g.get('docNote'))
    steps = p_steps([list(s) for s in g['steps']])
    return ('<div class="fv-guide"><div class="fv-chips">%s</div><div class="fv-route"><div class="fv-card">%s</div>'
            '<div class="fv-card"><p class="fv-k2">Step by step</p>%s%s</div></div></div>') % (
        chips, left, steps, ('<p class="fv-est">%s</p>' % e(g['est'])) if g.get('est') else '')


def visa_pane(v):
    who = '<div class="fv-mini2">%s</div>' % ''.join('<div><b>%s</b><p>%s</p></div>' % (e(a), e(b)) for a, b in v['who'])
    return ('<div class="fv-route"><div class="fv-card"><div class="fv-big"><b>%s</b><span>%s</span></div><p>%s</p><p class="fv-k2">Who qualifies</p>%s</div>'
            '<div class="fv-card"><p class="fv-k2">Documents</p>%s%s</div></div>') % (e(v['big']), e(v['req']), e(v['desc']), who, p_docs(v['docs']), p_note(v.get('note')))


def stage_pane(s):
    sub = ''
    if s.get('sub'):
        sub = '<ol class="fv-sub">%s</ol>' % ''.join('<li><b>%s.%d</b> <strong>%s</strong> %s</li>' % (s['n'], j, e(a), e(b)) for j, (a, b) in enumerate(s['sub'], 1))
    lst = '<ul class="fv-ticks">%s</ul>' % ''.join('<li>%s<b>%s</b>&nbsp;· %s</li>' % (chk(), e(a), e(b)) for a, b in s['list']) if s.get('list') else ''
    return ('<div class="fv-card fv-stage"><p class="fv-k2">Stage %s / 5 · Handled by %s</p><h3>%s</h3><p>%s</p>%s%s%s%s</div>') % (
        e(s['n']), e(s['by']), e(s['title']), e(s['intro']), lst, sub, p_note(s.get('note')), btns(['Work out the fees', 'Ask a question']))


def p_plans(plans):
    out = []
    for t, sub, price, unit, items in plans:
        out.append('<div class="fv-card fv-plan"><h3>%s</h3><small>%s</small><div class="fv-fee"><small>From</small><b>%s</b><small>%s</small></div><ul class="fv-ticks">%s</ul>%s</div>' % (
            e(t), e(sub), e(price), e(unit), ''.join('<li>%s%s</li>' % (chk(), e(x)) for x in items), btns(['Estimate this route'])))
    return '<div class="fv-split">%s</div>' % ''.join(out)


def p_fees(s):
    cards = ''.join('<div class="fv-card fv-plan"><h3>%s</h3><small>%s</small><div class="fv-row"><b>Dubai</b><span>%s</span></div><div class="fv-row"><b>Other emirates</b><span>%s</span></div>%s</div>' % (
        e(a), e(b), e(c), e(d), btns(['Itemise'])) for a, b, c, d in s['fees'])
    ex = s['example']
    exh = p_costrows([[r[0], '', 'AED ' + r[1]] for r in ex['rows']], ex['title'], ['Government fee estimate', ex['total']])
    return ('<p class="fv-tl">%s</p><div class="fv-cards">%s</div>%s<div class="fv-route"><div>%s<p class="fv-small">%s</p></div>'
            '<div class="fv-card fv-dk"><p class="fv-k2">Work out your baby’s visa fees</p><p>Tell it the sponsoring parent’s visa, the emirate and whether the birth certificate is already attested, and it lists each government fee. You do not need to sign up or give a phone number.</p>%s</div></div>') % (
        e(s['feeTitle']), cards, ''.join('<p class="fv-small">%s</p>' % e(n) for n in s['feeNotes']), exh, e(ex['asof']), btns(['Open the calculator']))


def member_pane(m):
    return ('<div class="fv-route"><div class="fv-card"><div class="fv-fee"><small>Government fees from</small><b>%s</b><small>%s</small></div>'
            '<p class="fv-k2">What the sponsor needs</p><p>%s</p><p class="fv-k2">Key document</p><p>%s</p></div>'
            '<div class="fv-card"><p class="fv-k2">Fee shown for</p><p>%s</p>%s</div></div>') % (
        e(m['fee']), e(m['feeNote']), e(m['needs']), e(m['doc']), e(m['feeFor']), btns(['Estimate the fees', 'Ask about this']))


def doc_pane(t):
    li = ''.join('<li><label><input type="checkbox"><span><b>%s</b><small>%s</small></span></label></li>' % (e(a), e(b)) for a, b in t['items'])
    return '<div class="fv-card fv-cl"><small class="fv-cnt" data-of="%d">0/%d ready</small><ul class="fv-cl2">%s</ul>%s%s</div>' % (
        len(t['items']), len(t['items']), li, p_note(t.get('note')), btns(['Send documents on WhatsApp']))


def p_quiz(q, uid):
    out = []
    for i, (title, opts) in enumerate(q, 1):
        o = ''.join('<label class="fv-opt"><input type="radio" name="%s-%d" value="%s"><span><b>%s</b>%s</span></label>' % (uid, i, e(a), e(a), ('<small>%s</small>' % e(b)) if b else '') for a, b in opts)
        out.append('<div class="fv-card"><p class="fv-k2"><span class="fv-n">%d</span> %s</p><div class="fv-opts">%s</div></div>' % (i, e(title), o))
    return '<div class="fv-quiz" id="%s">%s<div class="fv-btns"><a class="fv-btn" data-fvquiz href="%s" target="_blank" rel="noopener">Send my answers on WhatsApp</a></div></div>' % (uid, ''.join(out), WA)


def p_routes3(rs):
    out = []
    for tag, t, who, term, inc, items, note, b in rs:
        out.append('<div class="fv-card fv-plan"><span class="fv-chip">%s</span><h3>%s</h3><p>%s</p><p class="fv-term">%s</p><p class="fv-k2">%s</p><ul class="fv-ticks">%s</ul>%s%s</div>' % (
            e(tag), e(t), e(who), e(term), e(inc), ''.join('<li>%s%s</li>' % (chk(), e(x)) for x in items), ('<p class="fv-small">%s</p>' % e(note)) if note else '', btns([b])))
    return '<div class="fv-cards fv-r3">%s</div>' % ''.join(out)


def p_chips(items):
    return '<div class="fv-chips fv-chips2">%s</div>' % ''.join('<span class="fv-chip">%s</span>' % e(x) for x in items)


def p_payout(uid):
    chips = ''.join('<button type="button" data-v="%d">%s</button>' % (v, '{:,}'.format(v)) for v in (4000, 7500, 12000, 16000, 22000, 30000))
    return ('<div class="fv-route fv-pay" id="%s"><div class="fv-card"><p class="fv-k2">Average basic salary, last 6 months</p><label class="fv-in"><span>AED</span><input type="number" min="0" step="100" value="12000" inputmode="numeric" aria-label="Average basic salary in AED"></label>'
            '<div class="fv-amts">%s</div><p class="fv-small">Basic salary only, not the total with allowances. Tap an amount or type your own.</p></div>'
            '<div class="fv-card fv-dk"><p class="fv-k2">Your estimate</p><div class="fv-big"><b data-o="m">AED 7,200</b><span>a month</span></div><p data-o="t">for up to 3 months, about AED 21,600 in all</p>'
            '<div class="fv-rows2"><div class="fv-row"><small>Your category</small><b data-o="c">A</b></div><div class="fv-row"><small>Monthly premium</small><b data-o="p">AED 5 + VAT</b></div><div class="fv-row"><small>Benefit rate</small><b>60%% of basic</b></div><div class="fv-row"><small>Monthly cap</small><b data-o="cap">AED 10,000</b></div></div>'
            '<p class="fv-small">This is an estimate. A claim normally needs at least 12 months of subscription in a row, a job loss you did not choose, and an application within 30 days of your last working day.</p>%s</div></div>') % (uid, chips, btns(['Ask for help with a claim']))


def p_svctabs(v, label, uid):
    return p_tabs(label, [('<b>%02d</b> %s' % (i, e(a)), '<div class="fv-card fv-stage"><span class="fv-chip">%s</span><h3>%s</h3><p>%s</p>%s</div>' % (e(b), e(a), e(c), btns(['Ask on WhatsApp']))) for i, (a, b, c) in enumerate(v, 1)], uid)


def p_status(v):
    return '<div class="fv-card fv-rows">%s</div>' % ''.join('<div class="fv-row"><div><b>%s</b>%s</div><span class="fv-st%s">%s</span></div>' % (e(a), ('<small>%s</small>' % e(c)) if c else '', ' fv-must' if b.startswith('Must') else '', e(b)) for a, b, c in v)


def p_cattabs(v, label, uid):
    return p_tabs(label, [('%s<small>%s</small>' % (e(a), e(b)), '<div class="fv-route"><div class="fv-card fv-dk"><div class="fv-big"><b>%s</b><span>a month, plus VAT</span></div><p>%s</p></div><div class="fv-card"><ul class="fv-ticks">%s</ul></div></div>' % (
        e(c), e(b), ''.join('<li>%s%s</li>' % (chk(), e(x)) for x in d))) for a, b, c, d in v], uid)


def p_centres(cs, uid):
    kinds = ['All centres', 'Medical fitness', 'Emirates ID biometrics', 'Medical + Emirates ID']
    bar = ''.join('<button type="button" role="tab" aria-selected="%s" data-k="%s">%s</button>' % ('true' if i == 0 else 'false', '' if i == 0 else e(k), e(k.replace(' biometrics', '')).replace('Medical + Emirates ID', 'Medical + ID')) for i, k in enumerate(kinds))
    I = lambda d, sz=20: '<svg viewBox="0 0 24 24" width="%d" height="%d" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>' % (sz, sz, d)
    steth = I('<path d="M11 2v2M5 2v2M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>')
    idc = I('<path d="M16 10h2M16 14h2"/><path d="M6.17 15a3 3 0 0 1 5.66 0"/><circle cx="9" cy="11" r="2"/><rect x="2" y="5" width="20" height="14" rx="2"/>')
    pin = I('<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>', 15)
    clk = I('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', 15)
    ext = I('<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>', 14)
    # the same card as familyvisauae.com: icon tile, name and type, area and hours with icons, Google Maps link
    cards = ''.join('<a class="fv-card fv-ctr fvx-ctr" data-k="%s" data-q="%s" href="%s" target="_blank" rel="noopener"><div class="fvx-top"><span class="fvx-ic">%s</span><div class="fvx-tt"><h3>%s</h3><span class="fvx-k">%s</span></div></div><p class="fvx-row">%s<span>%s, Dubai</span></p>%s<span class="fvx-go">Open in Google Maps %s</span></a>' % (
        e(t), e((n + ' ' + a).lower()), e(u), idc if t.startswith('Emirates ID') else steth, e(n), e(t), pin, e(a), ('<p class="fvx-row">%s<span>%s</span></p>' % (clk, e(x))) if x else '', ext) for n, t, a, x, u in cs)
    return ('<div class="fv-dir" id="%s"><div class="fv-dirbar"><div class="fv-tabbar" role="tablist">%s</div><label class="fv-in fv-search"><span>⌕</span><input type="search" placeholder="Search by area or name" aria-label="Search by area or name"></label></div>'
            '<p class="fv-tl"><b data-n>%d</b> centres</p><div class="fv-cards fv-ctrs">%s</div><p class="fv-small" data-none hidden>No centre matches that search.</p></div>') % (uid, bar, len(cs), cards)


def p_typetabs(v, label, uid):
    return p_tabs(label, [('%s<small>%s</small>' % (e(a), e(b)), '<div class="fv-route"><div class="fv-card"><p class="fv-k2">%s</p><h3>%s</h3><p>%s</p>%s</div><div class="fv-facts fv-facts2">%s</div></div>' % (
        e(b), e(a), e(c), '<a class="fv-more" href="%s">Full details →</a>' % e(u), ''.join('<div><small>%s</small><b>%s</b></div>' % (e(x), e(y)) for x, y in f))) for a, b, c, f, u in v], uid)


def p_proof(proof, uid):
    tabs = [(e(p['label']), '<div class="fv-card"><h3>%s</h3><p>%s</p><ul class="fv-ticks">%s</ul></div>' % (e(p['title']), e(p['intro']), ''.join('<li>%s%s</li>' % (chk(), e(x)) for x in p['items']))) for p in proof]
    return p_tabs('', tabs, uid)


def p_office(rows):
    return '<div class="fv-mini2">%s</div>' % ''.join('<div><b>%s</b><p>%s</p></div>' % (e(a), e(b)) for a, b in rows)


# ---------- the two pages kept as raw blocks (employment, investor) ----------
def blk_lines(lines):
    """one card's lines: number badge, title, price, buttons, then text"""
    lines = [l for l in lines if l not in ('', '·')]
    out, buttons, title = [], [], False
    for l in lines:
        if CALC.match(l) or BTN.match(l):
            buttons.append(l)
        elif re.match(r'^\d{1,2}$', l):
            out.append('<span class="fv-n">%s</span>' % e(l))
        elif re.match(r'^(AED|\+)\s?[\d,.]+', l) and len(l) < 22:
            out.append('<b class="fv-price">%s</b>' % e(l))
        elif not title:
            out.append('<h3>%s</h3>' % e(l))
            title = True
        elif len(l) < 40 and not l.endswith('.'):
            out.append('<small>%s</small>' % e(l))
        else:
            out.append('<p>%s</p>' % e(l))
    return ''.join(out) + (btns(buttons) if buttons else '')


def blk(b, faq=False):
    if 't' in b:
        t = [x for x in b['t'] if x not in ('', '·')]
        bt = [x for x in t if CALC.match(x) or BTN.match(x)]
        t = [x for x in t if x not in bt]
        if b.get('note'):
            return '<div class="fv-note">%s%s%s</div>' % (('<b>%s</b>' % e(t[0])) if len(t) > 1 else '', ''.join('<p>%s</p>' % e(x) for x in t[1:] if len(t) > 1) or '<p>%s</p>' % e(t[0]), btns(bt))
        if b.get('small'):
            return ''.join('<p class="fv-small">%s</p>' % e(x) for x in t)
        if len(t) == 1 and len(t[0]) < 60:
            return '<p class="fv-tl">%s</p>' % e(t[0]) + btns(bt)
        return ''.join(('<p>%s</p>' if len(x) > 60 else '<h3 class="fv-h3">%s</h3>') % e(x) for x in t) + btns(bt)
    g = b['g']
    if faq:
        return p_faq([(x[0], ' '.join(x[1:])) for x in g])
    if b.get('ticks'):
        return '<ul class="fv-ticks fv-tickgrid">%s</ul>' % ''.join('<li>%s%s</li>' % (chk(), e(x[-1])) for x in g)
    if b.get('rows'):
        return '<div class="fv-card fv-rows%s">%s</div>' % (' fv-total' if b.get('total') else '', ''.join(
            '<div class="fv-row"><div><b>%s</b>%s</div><span>%s</span></div>' % (e(x[0]), ('<small>%s</small>' % e(x[1])) if len(x) > 2 else '', e(x[-1])) for x in g))
    if b.get('stats'):
        return p_stats([[x[0], x[1]] for x in g])
    if b.get('checks'):
        return '<div class="fv-split fv-cls">%s</div>' % ''.join('<div class="fv-card fv-cl"><h3>%s</h3><small class="fv-cnt" data-of="%d">0/%d ready</small><ul>%s</ul></div>' % (
            e(x[0]), len(x) - 1, len(x) - 1, ''.join('<li><label><input type="checkbox"><span>%s</span></label></li>' % e(y) for y in x[1:])) for x in g)
    if b.get('compare'):
        out = []
        for x in g:
            name, tag, rest = x[0], x[1], x[2:]
            rows = ''.join('<div class="fv-row"><small>%s</small><b>%s</b></div>' % (e(rest[i]), e(rest[i + 1])) for i in range(0, len(rest) - 1, 2))
            out.append('<div class="fv-card%s"><h3>%s%s</h3>%s</div>' % (' fv-on' if tag else '', e(name), (' <em class="fv-tag">%s</em>' % e(tag)) if tag else '', rows))
        return '<div class="fv-cards fv-cmp">%s</div>' % ''.join(out)
    cls = 'fv-cards'
    if g and all(re.match(r'^\d{1,2}$', x[0]) for x in g if x):
        cls += ' fv-numbered'
    return '<div class="%s">%s</div>' % (cls, ''.join('<div class="fv-card">%s</div>' % blk_lines(x) for x in g))


# ---------- a section ----------
DARK = ('steps', 'tabsteps', 'stages')
WIDE = ('typeTabs', 'centres', 'quiz', 'routes3', 'chipTabs', 'payout', 'svcTabs', 'catTabs', 'members', 'docTabs', 'routes', 'guides', 'table', 'visaTabs', 'tabsteps', 'stages', 'checklists', 'fees', 'proof', 'plans', 'tabs', 'split', 'costrows')


def section(s, i, name):
    uid = 'fv-%s-%d' % (name, i)
    k, lead, body = s.get('k', ''), s.get('lead', ''), []
    if 'b' in s:
        bl = list(s['b'])
        if bl and 't' in bl[0] and len(bl[0]['t']) >= 4 and bl[0]['t'][2] == '·':
            t = bl[0]['t']
            k = '%s · %s' % (t[1], t[3])
            rest = [x for x in t[4:] if x and x not in s['h'] and not s['h'].endswith(x)]
            bt = [x for x in rest if CALC.match(x) or BTN.match(x)]
            rest = [x for x in rest if x not in bt]
            lead = ' '.join(rest[:1])
            body.append(''.join('<p>%s</p>' % e(x) for x in rest[1:]) + btns(bt))
            bl = bl[1:]
        for b in bl:
            body.append(blk(b, s.get('faq') and 'g' in b))
        if s.get('tabs'):
            tabs = [(e(t['label']), ''.join(blk(b) for b in t['b'])) for t in s['tabs']]
            body.append(p_tabs('', tabs, uid))
            for b in s.get('after', []):
                body.append(blk(b))
    for key, v in s.items():
        if key == 'stats': body.append(p_stats(v))
        elif key == 'cards' and not s.get('cta'): body.append(p_cards(v))
        elif key == 'sub': body.append('<h3 class="fv-h3">%s</h3>' % e(v))
        elif key == 'cards2': body.append(p_cards(v))
        elif key == 'steps': body.append(p_steps(v))
        elif key == 'tabsteps':
            body.append(p_tabs(s.get('tabsLabel'), [(e(t['label']), p_steps(t['steps']) + (p_stats([[a, '', b] for a, b in t['stats']]) if t.get('stats') else '')) for t in v], uid))
        elif key == 'routes': body.append(p_tabs('Choose your route', [('%s<small>%s</small>' % (e(r['label']), e(r['sub'])), route_pane(r)) for r in v], uid))
        elif key == 'guides': body.append(p_tabs('Choose your route', [('%s<small>%s</small>' % (e(g['label']), e(g['sub'])), guide_pane(g)) for g in v], uid))
        elif key == 'visaTabs': body.append(p_tabs(s.get('tabsLabel'), [('%s<small>%s · %s</small>' % (e(x['label']), e(x['big']), e(x['req'])), visa_pane(x)) for x in v], uid))
        elif key == 'stages': body.append(p_tabs('', [('<b>%s</b> %s<small>%s</small>' % (e(x['n']), e(x['short']), e(x['by'])), stage_pane(x)) for x in v], uid))
        elif key == 'docs': body.append(p_docs(v))
        elif key == 'centres': body.append(p_centres(v, uid))
        elif key == 'tips': body.append('<ol class="fv-docs">%s</ol>' % ''.join('<li><span class="fv-n">%d</span><div><p>%s</p></div></li>' % (i, e(x)) for i, x in enumerate(v, 1)) + '<div class="fv-btns"><a class="fv-btn" href="https://wa.me/971566556645?text=' + 'Hello%20Brightlink%2C%20please%20book%20a%20medical%20and%20Emirates%20ID%20appointment%20for%20me.' + '" target="_blank" rel="noopener">Book through us</a></div>')
        elif key == 'typeTabs': body.append(p_typetabs(v, s.get('tabsLabel'), uid))
        elif key == 'para': body.append('<p class="fv-para">%s</p>' % e(v))
        elif key == 'facts': body.append('<div class="fv-facts">%s</div>' % ''.join('<div><small>%s</small><b>%s</b></div>' % (e(a), e(b)) for a, b in v))
        elif key == 'quiz': body.append(p_quiz(v, uid))
        elif key == 'routes3': body.append(p_routes3(v))
        elif key == 'ticks2': body.append('<ul class="fv-ticks fv-tickgrid">%s</ul>' % ''.join('<li>%s%s</li>' % (chk(), e(x)) for x in v))
        elif key == 'ticks' and not s.get('cta'): body.append('<ul class="fv-ticks fv-tickgrid">%s</ul>' % ''.join('<li>%s%s</li>' % (chk(), e(x)) for x in v))
        elif key == 'chipTabs': body.append(p_tabs(s.get('tabsLabel'), [(e(a), p_chips(b)) for a, b in v], uid))
        elif key == 'payout': body.append(p_payout(uid))
        elif key == 'svcTabs': body.append(p_svctabs(v, s.get('tabsLabel'), uid))
        elif key == 'status': body.append(p_status(v))
        elif key == 'catTabs': body.append(p_cattabs(v, s.get('tabsLabel'), uid))
        elif key == 'docTabs1': body.append(doc_pane(v))
        elif key == 'members': body.append(p_tabs(s.get('tabsLabel'), [('%s<small>from %s</small>' % (e(m['label']), e(m['fee'])), member_pane(m)) for m in v], uid))
        elif key == 'docTabs': body.append(p_tabs('Choose the application', [(e(t['label']), doc_pane(t)) for t in v], uid))
        elif key == 'split': body.append(p_split(v))
        elif key == 'table': body.append(p_table(v))
        elif key == 'timeline': body.append(p_timeline(v, s.get('timelineTitle', '')))
        elif key == 'costrows': body.append(p_costrows(v, s.get('costTitle'), s.get('total')))
        elif key == 'proof': body.append(p_proof(v, uid))
        elif key == 'plans': body.append(p_plans(v))
        elif key == 'checklists': body.append(p_checks(v, uid) + btns(['Send us your documents to check']))
        elif key == 'fees': body.append(p_fees(s))
        elif key == 'faq' and isinstance(v, list): body.append(p_faq(v) + btns(['Ask on WhatsApp']))
        elif key in ('note', 'notebox'): body.append(p_note(v))
        elif key == 'foot': body.append('<p class="fv-small">%s</p>' % e(v))
    if s.get('cta'):
        extra = ''
        if s.get('ticks'): extra += '<ul class="fv-ticks">%s</ul>' % ''.join('<li>%s%s</li>' % (chk(), e(x)) for x in s['ticks'])
        if s.get('office'): extra += p_office(s['office'])
        if s.get('cards'): extra += '<ol class="fv-mini">%s</ol>' % ''.join('<li><span><b>%s</b>%s</span></li>' % (e(c[-2] if not c[0].isdigit() else c[1]), (' · ' + e(c[1])) if not c[0].isdigit() else '') for c in s['cards'])
        return ('<section class="fv-s fv-cta"><div class="fv-w fv-two"><div class="fv-head"><h2>%s</h2><p class="fv-lead">%s</p>%s</div><div>%s%s</div></div></section>') % (
            h2(s['h']), e(lead), btns(['Chat on WhatsApp', 'Work out the fees']), ''.join(body), extra)
    wide = any(x in s for x in WIDE) or len(''.join(body)) > 9000 or len(s.get('cards') or []) > 5
    dark = any(x in s for x in DARK) and not ('tabs' in s)
    return '<section class="fv-s%s" id="%s"><div class="fv-w%s"><div class="fv-head">%s<h2>%s</h2>%s</div><div class="fv-body">%s</div></div></section>' % (
        ' fv-dark' if dark else '', uid + '-s', '' if wide else ' fv-two', kick(k), h2(s['h']), ('<p class="fv-lead">%s</p>' % e(lead)) if lead else '', ''.join(body))


CSS = r'''
#R{--red:#EB2433;--red2:#C4121F;--ink:#141012;--mut:#5b4f52;--line:#f0e3e6;--soft:#FAF7F5;--pink:#fff4f5;font:16px/1.65 Geist,system-ui,sans-serif;color:var(--ink)}
#R *{box-sizing:border-box}#R .fv-s{padding:clamp(48px,7vw,96px) clamp(18px,4vw,40px);background:#fff}#R .fv-s:nth-of-type(even){background:var(--soft)}
#R .fv-w{max-width:1200px;margin:0 auto}#R .fv-two{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(28px,5vw,64px);align-items:start}
#R .fv-two>.fv-head{position:sticky;top:110px}#R .fv-w:not(.fv-two)>.fv-head{max-width:760px;margin-bottom:34px}
#R .fv-k{display:flex;align-items:center;gap:12px;font-size:12.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--red);margin:0 0 14px}#R .fv-k:before{content:"";width:34px;height:2px;background:currentColor;border-radius:2px}
#R h2{font-size:clamp(30px,4.2vw,50px);line-height:1.06;letter-spacing:-.035em;margin:0 0 18px;font-weight:800}#R h2 span{color:var(--red)}
#R h3{font-size:18px;line-height:1.3;margin:0 0 8px;font-weight:750}#R .fv-h3{margin:28px 0 14px;font-size:21px}#R p{margin:0 0 12px}#R .fv-lead{font-size:18px;color:var(--mut)}
#R small{display:block;color:var(--mut);font-size:13.5px}#R .fv-small{font-size:13.5px;color:var(--mut);margin-top:16px}#R .fv-tl{font-weight:800;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--mut);margin:26px 0 12px}
#R .fv-btns{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 4px}#R .fv-btn{display:inline-flex;align-items:center;gap:8px;background:linear-gradient(135deg,#EB2433,#C4121F);color:#fff;border-radius:12px;padding:12px 20px;font-weight:700;text-decoration:none;box-shadow:0 10px 24px #eb243333;transition:transform .15s}
#R .fv-btn:hover{transform:translateY(-2px)}#R .fv-btn2{background:#fff;color:var(--ink);border:1px solid var(--line);box-shadow:none}
#R .fv-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:16px;margin:0 0 24px}
#R .fv-card{background:#fff;border:1px solid var(--line);border-radius:20px;padding:24px;box-shadow:0 1px 2px #1410120a}#R .fv-s:nth-of-type(even) .fv-card{background:#fff}
#R .fv-card p:last-child{margin-bottom:0}#R .fv-card .fv-price,#R .fv-fee b{font-weight:800;display:block;font-size:26px;letter-spacing:-.02em;color:var(--ink);margin:10px 0 2px}
#R .fv-more{display:inline-block;margin-top:10px;font-weight:700;color:var(--red);text-decoration:none}
#R .fv-n{display:inline-grid;place-items:center;min-width:34px;height:34px;border-radius:11px;background:var(--pink);color:var(--red);font-weight:800;font-size:14px;margin-bottom:10px}
#R .fv-stats{display:grid;gap:0;border:1px solid var(--line);border-radius:22px;overflow:hidden;background:#fff;margin-bottom:18px}#R .fv-stat{display:grid;grid-template-columns:minmax(120px,190px) 1fr;gap:20px;padding:22px 26px;border-top:1px solid var(--line)}#R .fv-stat:first-child{border-top:0}
#R .fv-stat>b{font-weight:800;font-size:30px;letter-spacing:-.03em;line-height:1.1}#R .fv-stat small{font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--red2);font-size:12px;margin-bottom:4px}
#R .fv-steps,#R .fv-docs,#R .fv-mini,#R .fv-sub,#R .fv-time,#R .fv-ticks,#R .fv-cl ul{list-style:none;margin:0;padding:0}
#R .fv-steps{position:relative;display:grid;gap:14px}#R .fv-steps:before{content:"";position:absolute;left:19px;top:20px;bottom:20px;width:2px;background:linear-gradient(#EB2433,#EB243322)}
#R .fv-step{display:grid;grid-template-columns:40px 1fr;gap:18px;position:relative}#R .fv-step .fv-n{width:40px;height:40px;background:linear-gradient(135deg,#EB2433,#C4121F);color:#fff;box-shadow:0 8px 20px #eb243340}
#R .fv-step>div{background:#fff;border:1px solid var(--line);border-radius:18px;padding:18px 22px}#R .fv-step p{margin:0;color:var(--mut)}
#R .fv-tag{display:inline-block;font-style:normal;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:3px 8px;border-radius:7px;background:var(--pink);color:var(--red);vertical-align:2px;margin-left:6px}
#R .fv-sub{margin-top:10px;display:grid;gap:6px}#R .fv-sub li{font-size:14.5px;color:var(--mut)}#R .fv-sub b{color:var(--red);margin-right:4px}
#R .fv-tabbar{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 22px;padding:6px;background:#fff;border:1px solid var(--line);border-radius:16px;width:fit-content;max-width:100%}
#R .fv-tabbar button{font:inherit;font-weight:700;font-size:15px;border:0;background:transparent;color:var(--ink);padding:10px 16px;border-radius:11px;cursor:pointer;text-align:left;line-height:1.25}
#R .fv-tabbar button small{font-weight:500;font-size:12.5px}#R .fv-tabbar button b{color:var(--red);margin-right:4px;display:inline!important}
#R .fv-tabbar button[aria-selected=true]{background:linear-gradient(135deg,#0d0a0b,#2a2225 60%,#4a3f43);color:#fff}#R .fv-tabbar button[aria-selected=true] small,#R .fv-tabbar button[aria-selected=true] b{color:#ffd0d4}
#R .fv-route,#R .fv-split{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:18px;margin-bottom:18px}
#R .fv-k2{font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--red2);margin:18px 0 10px}#R .fv-card>.fv-k2:first-child{margin-top:0}
#R .fv-ticks{display:grid;gap:9px;margin:8px 0}#R .fv-ticks li{display:flex;gap:10px;align-items:flex-start}
#R .fv-ck{flex:0 0 20px;height:20px;border-radius:50%;background:var(--pink);position:relative;margin-top:3px}#R .fv-ck:after{content:"";position:absolute;left:7px;top:4px;width:5px;height:9px;border:solid var(--red);border-width:0 2px 2px 0;transform:rotate(45deg)}
#R .fv-tickgrid{grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));margin:18px 0}
#R .fv-docs{display:grid;gap:10px}#R .fv-docs li{display:grid;grid-template-columns:34px 1fr;gap:12px;align-items:start}#R .fv-docs .fv-n{margin:0}#R .fv-docs b,#R .fv-mini2 b,#R .fv-time b,#R .fv-row b,#R .fv-cl2 b,#R .fv-tabbar button b{display:block;font-weight:750}#R .fv-row span{font-weight:800}
#R .fv-mini{counter-reset:m;display:grid;gap:8px}#R .fv-mini li{counter-increment:m;display:flex;gap:10px}#R .fv-mini li:before{content:counter(m);flex:0 0 24px;height:24px;border-radius:8px;background:var(--pink);color:var(--red);font-weight:800;font-size:12.5px;display:grid;place-items:center;margin-top:2px}
#R .fv-mini2{display:grid;gap:12px}#R .fv-mini2>div{border-left:3px solid #f3b9c0;padding-left:14px}#R .fv-mini2 p{margin:0;color:var(--mut);font-size:15px}
#R .fv-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}#R .fv-chip{border:1px solid var(--line);background:#fff;border-radius:999px;padding:5px 12px;font-size:13.5px;font-weight:700}
#R .fv-est{margin-top:14px;font-weight:700}#R .fv-big b{font-weight:800;font-size:34px;letter-spacing:-.03em;display:block;line-height:1.1}#R .fv-big span{color:var(--red);font-weight:800}
#R .fv-note{background:var(--pink);border:1px solid #f6d5da;border-radius:16px;padding:16px 20px;margin:16px 0;color:var(--ink)}#R .fv-note b{font-weight:800;display:block;margin-bottom:4px}#R .fv-note p{margin:0}
#R .fv-scroll{overflow-x:auto;border:1px solid var(--line);border-radius:18px;background:#fff}#R .fv-table{width:100%;border-collapse:collapse;min-width:560px}#R .fv-table th,#R .fv-table td{text-align:left;padding:14px 18px;border-bottom:1px solid var(--line);vertical-align:top}
#R .fv-table thead th{background:linear-gradient(135deg,#0d0a0b,#2a2225 60%,#4a3f43);color:#fff;font-size:14px}#R .fv-table tbody th{font-weight:700}#R .fv-table tr:last-child>*{border-bottom:0}
#R .fv-time{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:14px;margin:0 0 20px}#R .fv-time li{position:relative;background:#fff;border:1px solid var(--line);border-radius:18px;padding:18px 18px 16px;overflow:hidden}#R .fv-time li:before{content:"";position:absolute;left:0;top:0;right:0;height:4px;background:linear-gradient(90deg,#0d0a0b,#4a3f43 55%,#EB2433)}#R .fv-time span{display:inline-block;font-size:12px;font-weight:800;color:var(--red2);background:var(--pink);border-radius:8px;padding:3px 9px;letter-spacing:.06em;text-transform:uppercase}#R .fv-time b{display:block;margin:10px 0 4px;font-weight:750;color:var(--ink)}#R .fv-time p{color:var(--mut);font-size:14.5px;margin:0}#R .fv-rows{padding:8px 22px}#R .fv-rows h3{margin:14px 0 6px}#R .fv-row{display:flex;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid var(--line)}#R .fv-row:last-child{border-bottom:0}#R .fv-row span{font-weight:800;white-space:nowrap}
#R .fv-tot,#R .fv-total .fv-row{color:var(--red)}#R .fv-tot{font-size:18px}#R .fv-total{background:var(--pink)}
#R .fv-plan .fv-row{padding:8px 0}#R .fv-cmp .fv-on{border:2px solid var(--red)}#R .fv-cmp .fv-row{flex-direction:column;gap:0;padding:8px 0}
#R .fv-cl ul{display:grid;gap:8px;margin-top:12px}#R .fv-cl label{display:flex;gap:10px;align-items:flex-start;cursor:pointer;width:100%}#R .fv-cl input{accent-color:var(--red);width:18px;height:18px;margin:3px 0 0;flex:0 0 18px}#R .fv-cl2{grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}#R .fv-cl2 b{display:block}#R .fv-cl input:checked+span b{text-decoration:line-through}#R .fv-cl input:checked+span{text-decoration:line-through;color:var(--mut)}#R .fv-cnt{font-weight:700}
#R .fv-faq{display:grid;gap:10px}#R .fv-faq details{background:#fff;border:1px solid var(--line);border-radius:16px;padding:0 20px}#R .fv-faq summary{cursor:pointer;font-weight:700;padding:16px 28px 16px 0;list-style:none;position:relative}#R .fv-faq summary::-webkit-details-marker{display:none}
#R .fv-faq summary:after{content:"+";position:absolute;right:0;top:12px;font-size:22px;color:var(--red);font-weight:400}#R .fv-faq details[open] summary:after{content:"–"}#R .fv-faq details p{color:var(--mut);padding-bottom:16px;margin:0}
#R .fv-dark,#R .fv-cta{background:linear-gradient(135deg,#0d0a0b 0%,#221b1e 50%,#40363a)!important;color:#fff}#R .fv-dark .fv-lead,#R .fv-cta .fv-lead{color:#e3d3d6}#R .fv-dark,#R .fv-cta{--onk:#ffc9ce}#R .fv-dark h2 span,#R .fv-cta h2 span{background:linear-gradient(90deg,#ff9aa3,#ffd0d4);-webkit-background-clip:text;background-clip:text;color:transparent}#R .fv-dark .fv-k,#R .fv-cta .fv-k{color:#ffc9ce}
#R .fv-dark .fv-step>div{background:#ffffff0d;border-color:#ffffff1f}#R .fv-dark .fv-step p,#R .fv-dark .fv-sub li{color:#e3d3d6}#R .fv-dark .fv-step>div .fv-tag{background:#ffffff1a;color:#ffd6da}#R .fv-dark .fv-step>div .fv-sub b{color:#ffc9ce}#R .fv-dark .fv-steps:before{background:linear-gradient(#ffffff55,#ffffff10)}#R .fv-dark .fv-step .fv-n{background:#fff;color:var(--ink);box-shadow:0 6px 18px #0006}
#R .fv-dark .fv-time p,#R .fv-dark .fv-small{color:#e3d3d6}#R .fv-dark .fv-tl{color:#ffb1b8}#R .fv-dark .fv-stats{background:#ffffff0d;border-color:#ffffff1f}#R .fv-dark .fv-stat{border-color:#ffffff1f}#R .fv-dark .fv-stat small{color:#ffc9ce}#R .fv-dark .fv-stat p{color:#e3d3d6}
#R .fv-dark .fv-card,#R .fv-dark .fv-tabbar,#R .fv-cta .fv-card{color:var(--ink)}#R .fv-dark .fv-card .fv-btn2,#R .fv-cta .fv-card .fv-btn2{background:#fff;color:var(--ink);border-color:var(--line)}#R .fv-dark .fv-card .fv-small,#R .fv-cta .fv-card p,#R .fv-cta .fv-card small{color:var(--mut)}#R .fv-dark .fv-time li{background:#ffffff0d;border-color:#ffffff1f}#R .fv-dark .fv-time b{color:#fff}#R .fv-dark .fv-time span{background:#ffffff1a;color:#ffd6da}#R .fv-dark .fv-btn2,#R .fv-cta .fv-btn2{background:#ffffff14;color:#fff;border-color:#ffffff33}
#R .fv-cta .fv-mini2>div{border-color:#ffc9ce}#R .fv-cta .fv-mini2 p,#R .fv-cta .fv-small{color:#e3d3d6}#R .fv-cta .fv-ck{background:#ffffff1a}#R .fv-cta .fv-ck:after{border-color:#ffc9ce}#R .fv-cta .fv-mini li:before{background:#ffffff1a;color:#ffd6da}#R .fv-cta .fv-ticks,#R .fv-cta .fv-mini,#R .fv-cta .fv-mini2{background:#ffffff0d;border:1px solid #ffffff1f;border-radius:18px;padding:22px}
#R .fv-dk{background:linear-gradient(135deg,#0d0a0b,#2a2225 60%,#4a3f43)!important;color:#fff;border:0}#R .fv-dk .fv-k2{color:#ffc9ce}#R .fv-dk p{color:#eadfe1}
#R .fv-stage>h3{font-size:24px}#R .fv-para{color:var(--mut)}#R .fv-dirbar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}#R .fv-dirbar .fv-tabbar{margin:0}#R .fv-search{flex:1 1 260px;max-width:380px}#R .fv-in.fv-search input{font-size:16px!important;font-weight:600;padding:10px 0!important}#R .fv-in.fv-search span{font-size:20px}
#R .fv-ctrs{grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr))}#R a.fv-ctr{display:flex;flex-direction:column;text-decoration:none;color:var(--ink);transition:transform .15s,box-shadow .15s,border-color .15s}#R a.fv-ctr:hover{transform:translateY(-3px);border-color:#f3b9c0;box-shadow:0 14px 30px #1410121a}
#R .fv-ctr .fv-chip{align-self:flex-start;margin-bottom:12px;font-size:12px;background:var(--pink);border-color:#f6d5da;color:var(--red2)}#R .fv-ctr[data-k="Medical + Emirates ID"] .fv-chip{background:linear-gradient(135deg,#0d0a0b,#4a3f43);color:#fff;border-color:transparent}#R .fv-ctr p{color:var(--mut);margin:0 0 6px}#R .fv-x{font-weight:700;color:var(--ink)}#R .fv-ctr .fv-more{margin-top:auto;padding-top:10px}#R .fv-docs p{margin:4px 0 0}
#R .fv-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:1px;background:var(--line);border:1px solid var(--line);border-radius:18px;overflow:hidden;margin:4px 0 18px}#R .fv-facts>div{background:#fff;padding:16px 18px}#R .fv-facts small{font-weight:800;letter-spacing:.1em;text-transform:uppercase;font-size:11.5px;color:var(--red2)}#R .fv-facts b{display:block;font-weight:750;margin-top:4px;line-height:1.35}
#R .fv-facts2{grid-template-columns:repeat(2,1fr);height:fit-content;margin:0}#R .fv-quiz{display:grid;gap:16px}#R .fv-quiz .fv-k2{display:flex;align-items:center;gap:10px;margin:0 0 14px;font-size:14px;letter-spacing:.04em;text-transform:none;color:var(--ink)}#R .fv-quiz .fv-k2 .fv-n{margin:0}
#R .fv-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:10px}#R .fv-opt{position:relative;cursor:pointer}#R .fv-opt input{position:absolute;opacity:0;pointer-events:none}
#R .fv-opt span{display:block;height:100%;border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:#fff;transition:border-color .15s,background .15s}#R .fv-opt b{display:block;font-weight:700}#R .fv-opt:hover span{border-color:#f3b9c0}
#R .fv-opt input:checked+span{background:linear-gradient(135deg,#0d0a0b,#2a2225 60%,#4a3f43);border-color:transparent;color:#fff}#R .fv-opt input:checked+span small{color:#ffd0d4}#R .fv-opt input:focus-visible+span{outline:3px solid #EB243366}
#R .fv-r3 .fv-plan{display:flex;flex-direction:column}#R .fv-r3 .fv-btns{margin-top:auto;padding-top:14px}#R .fv-term{font-weight:700}#R .fv-plan>.fv-chip{align-self:flex-start;margin-bottom:12px;background:var(--pink);border-color:#f6d5da;color:var(--red2)}
#R .fv-chips2 .fv-chip{font-size:15px;padding:8px 14px}
#R .fv-in{display:flex;align-items:center;gap:10px;border:1px solid #e3d3d6;border-radius:14px;padding:6px 14px;background:#fff}#R .fv-in span{flex:0 0 auto;font-weight:800;color:var(--mut)}#R .fv-in input{border:0!important;outline:0;box-shadow:none!important;font:inherit;font-size:28px!important;font-weight:800;width:100%;min-width:0;background:transparent!important;color:var(--ink);padding:6px 0!important;height:auto!important}
#R .fv-amts{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}#R .fv-amts button{margin:0!important;font:inherit;font-weight:700;font-size:14px;border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 14px;cursor:pointer;color:var(--ink)}#R .fv-amts button.on{background:linear-gradient(135deg,#0d0a0b,#2a2225 60%,#4a3f43);color:#fff;border-color:transparent}
#R .fv-dk .fv-big b{color:#fff}#R .fv-dk .fv-big span{color:#ffd0d4}#R .fv-dk .fv-row{border-color:#ffffff22}#R .fv-dk .fv-row small{color:#e3d3d6}#R .fv-dk .fv-row b{color:#fff}#R .fv-dk .fv-small{color:#e3d3d6}#R .fv-rows2{margin:10px 0}
#R .fv-st{font-size:13px;padding:4px 10px;border-radius:999px;background:#f3eff0;color:var(--mut);height:fit-content}#R .fv-st.fv-must{background:var(--pink);color:var(--red2)}#R [hidden]{display:none!important}
@media(max-width:900px){#R .fv-two{grid-template-columns:1fr}#R .fv-two>.fv-head{position:static}#R .fv-stat{grid-template-columns:1fr;gap:6px}}
@media(max-width:560px){#R .fv-tabbar{width:100%}#R .fv-tabbar button{flex:1 1 auto}#R .fv-card{padding:20px}#R .fv-row{flex-wrap:wrap}#R .fv-row span{white-space:normal}}
'''

JS = r'''
(function(){var r=document.getElementById('R');if(!r)return;
r.querySelectorAll('.fv-tabs').forEach(function(t){var bs=t.querySelectorAll(':scope>.fv-tabbar>button'),ps=t.querySelectorAll(':scope>.fv-pane');bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});ps.forEach(function(p){p.hidden=p.getAttribute('data-pane')!==b.getAttribute('data-tab')})})})});
r.querySelectorAll('.fv-cl').forEach(function(c){var n=c.querySelector('.fv-cnt');function u(){var k=c.querySelectorAll('input:checked').length;n.textContent=k+'/'+n.getAttribute('data-of')+' ready'}c.addEventListener('change',u)});
r.querySelectorAll('.fv-quiz').forEach(function(q){var a=q.querySelector('[data-fvquiz]');function u(){var v=[].map.call(q.querySelectorAll('.fv-card'),function(c){var x=c.querySelector('input:checked');return c.querySelector('.fv-k2').textContent.replace(/^\s*\d+\s*/,'')+': '+(x?x.value:'-')});a.href='https://wa.me/971566556645?text='+encodeURIComponent('Hello Brightlink, I would like a freelance visa eligibility check.\n'+v.join('\n'))}q.addEventListener('change',u);u()});
r.querySelectorAll('.fv-pay').forEach(function(p){var i=p.querySelector('input'),o=function(k){return p.querySelector('[data-o="'+k+'"]')},f=function(n){return 'AED '+Math.round(n).toLocaleString('en-US')};function u(){var s=Math.max(0,+i.value||0),b=s>16000,cap=b?20000:10000,m=Math.min(s*.6,cap);o('m').textContent=f(m);o('t').textContent='for up to 3 months, about '+f(m*3)+' in all';o('c').textContent=b?'B':'A';o('p').textContent=(b?'AED 10':'AED 5')+' + VAT';o('cap').textContent=f(cap);p.querySelectorAll('.fv-amts button').forEach(function(x){x.classList.toggle('on',+x.getAttribute('data-v')===s)})}i.addEventListener('input',u);p.querySelectorAll('.fv-amts button').forEach(function(x){x.addEventListener('click',function(){i.value=x.getAttribute('data-v');u()})});u()});
r.querySelectorAll('.fv-dir').forEach(function(d){var k='',q=d.querySelector('input'),bs=d.querySelectorAll('.fv-tabbar button');function u(){var t=q.value.trim().toLowerCase(),n=0;d.querySelectorAll('.fv-ctr').forEach(function(c){var ok=(!k||c.getAttribute('data-k')===k||(k!=='Medical + Emirates ID'&&c.getAttribute('data-k')==='Medical + Emirates ID'))&&(!t||c.getAttribute('data-q').indexOf(t)>=0);c.hidden=!ok;if(ok)n++});d.querySelector('[data-n]').textContent=n;d.querySelector('[data-none]').hidden=n>0}bs.forEach(function(b){b.addEventListener('click',function(){k=b.getAttribute('data-k');bs.forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});u()})});q.addEventListener('input',u)});
r.addEventListener('click',function(ev){var a=ev.target.closest('[data-fvcalc]');if(!a)return;ev.preventDefault();var c=document.querySelector('.fvc-hero,.fvc-sec,.sh-hero .sh-calc,.sh-hero');if(c){c.scrollIntoView({behavior:'smooth',block:'center'})}else{location.href='/golden-visa-cost-calculator/'}});
})();
'''


def render(name):
    d = json.load(open(os.path.join(DIR, 'fvdata', name + '.json'), encoding='utf-8'))
    root = 'fv-' + name
    title, desc = PAGES[name]
    secs = ''.join(section(s, i, name) for i, s in enumerate(d['sections']))
    out = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>%s</title><meta name="description" content="%s"><style>%s</style></head><body>'
           '<main id="%s"><section class="hero"><h1>%s</h1>%s</section>%s</main><script>%s</script></body></html>') % (
        e(title), e(desc), CSS.replace('#R', '#' + root).strip(), root, e(re.sub(r'\s*\|.*$', '', title)), ('<p>%s</p>' % e(d['heroLead'])) if d.get('heroLead') else '', secs, JS.replace("'R'", "'%s'" % root).strip())
    open(os.path.join(DIR, 'ports', 'fv_%s.html' % name), 'w', encoding='utf-8').write(out)
    return len(out)


if __name__ == '__main__':
    for n in PAGES:
        print(n, render(n))
