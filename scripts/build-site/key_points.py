"""Service pages: a highlighted "key points" band straight after the hero.

The points come from the page's own questions and answers (who can apply, documents, time, cost, validity),
so nothing is invented and every figure is one the page already states."""
import html as H
import re
from urllib.parse import quote

CATS = [('who', r'\bwho (can|is|should|needs?|qualif)|eligib|qualif', 'Who it is for',
         'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0'),
        ('docs', r'document|paperwork|what do (i|you) need|what is needed', 'What you will need',
         'M14 3v4a1 1 0 0 0 1 1h4M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2ZM9 13h6M9 17h4'),
        ('time', r'how long (does|will|is the process|to)|processing time|timeline|how (quickly|fast|soon)|take to', 'How long it takes',
         'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z'),
        ('cost', r'\bcost|\bfees?\b|price|how much|charges', 'What it costs',
         'M12 3v18M17 7.5C17 5.6 14.8 4.5 12 4.5S7 5.6 7 7.5s2.2 3 5 3.5 5 1.6 5 3.5-2.2 3-5 3-5-1.1-5-3'),
        ('valid', r'\bvalid|renew|duration|expire', 'Validity and renewal',
         'M21 12a9 9 0 1 1-3-6.7M21 4v5h-5'),
        ('what', r'^what (is|are|does)\b', 'In short',
         'M12 17h.01M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z')]
ORDER = ['what', 'who', 'docs', 'time', 'cost', 'valid']


def _txt(h):
    return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', h))).strip()


def _short(ans_html, limit=230):
    """the answer's opening, kept whole where it is short; a list keeps its first items"""
    paras = re.findall(r'<p[^>]*>(.*?)</p>', ans_html, re.S)
    items = [_txt(x) for x in re.findall(r'<li[^>]*>(.*?)</li>', ans_html, re.S)]
    first = _txt(paras[0]) if paras else _txt(ans_html)
    ul, pp = ans_html.find('<ul'), ans_html.find('<p')
    if items and (first.endswith(':') or not paras or (ul >= 0 and ul < pp)):
        return (first if len(first) <= limit else ''), items[:4]
    if len(first) <= limit:
        return first, []
    cut = first[:limit]
    dot = max(cut.rfind('. '), cut.rfind('.'))
    return (cut[:dot + 1] if dot > 80 else cut.rsplit(' ', 1)[0] + '…'), []


def _ic(d):
    return ('<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" '
            'stroke-linejoin="round" aria-hidden="true"><path d="%s"/></svg>') % d


def build(html):
    m = re.search(r'<h1[^>]*>(.*?)</h1>', html, re.S)
    title = _txt(m.group(1)) if m else ''
    qa = re.findall(r'<details class="blc-acc"><summary>(.*?)</summary>\s*<div class="blc-acc-b">(.*?)</div></details>', html, re.S)
    if len(qa) < 2:
        return ''
    faq_id = ''
    m = re.search(r'<h2 id="(frequently-asked[^"]*|[^"]*questions[^"]*)"', html)
    if m:
        faq_id = m.group(1)
    picked, used = {}, set()
    for key in ORDER:
        rx = next(r for k, r, _, _ in CATS if k == key)
        for i, (q, a) in enumerate(qa):
            if i in used:
                continue
            if re.search(rx, _txt(q), re.I):
                picked[key] = i
                used.add(i)
                break
    cards = [(k, picked[k]) for k in ORDER if k in picked]
    # at least three points: the next questions in the page's own order
    for i in range(len(qa)):
        if len(cards) >= 3:
            break
        if i not in used:
            cards.append(('more', i))
            used.add(i)
    cards = cards[:4] if 'what' not in picked else [c for c in cards if c[0] != 'what'][:4]
    lead = ''
    if 'what' in picked:
        lead, _ = _short(qa[picked['what']][1], 260)
    out = []
    for k, i in cards:
        q, a = qa[i]
        txt, items = _short(a)
        label, icon = next(((lb, d) for kk, _, lb, d in CATS if kk == k), ('Good to know', 'M20 6 9 17l-5-5'))
        lst = ''.join('<li>%s</li>' % H.escape(x) for x in items)
        out.append('<article class="kp-card"><span class="kp-ic">%s</span><span class="kp-lab">%s</span><h3>%s</h3>%s%s</article>' % (
            _ic(icon), H.escape(label), H.escape(_txt(q)), ('<p>%s</p>' % H.escape(txt)) if txt else '', ('<ul>%s</ul>' % lst) if lst else ''))
    if len(out) < 3:
        out.append('<article class="kp-card"><span class="kp-ic">%s</span><span class="kp-lab">How to start</span><h3>Talk to an advisor</h3>'
                   '<p>Message us on WhatsApp. One dedicated consultant reviews your case, with transparent pricing and no hidden charges.</p></article>'
                   % _ic('M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.5A9 9 0 1 1 21 12Z'))
    more = ('<a class="kp-more" href="#%s">All questions and answers ↓</a>' % faq_id) if faq_id else ''
    name = re.sub(r'\s*\|.*$', '', title).strip()
    return ('<section class="kp-sec" id="key-points" data-mounted="1"><div class="blc-wrap"><div class="kp-box">'
            '<div class="kp-head"><div><span class="blc-kicker">Key points</span><h2>%s: <em>what you need to know</em></h2>%s</div>'
            '<div class="kp-acts"><a class="kp-btn" href="https://wa.me/971566556645?text=%s" target="_blank" rel="noopener">Check my case on WhatsApp</a>%s</div></div>'
            '<div class="kp-grid kp-n%d">%s</div></div></div></section>') % (
        H.escape(name), ('<p class="kp-lead">%s</p>' % H.escape(lead)) if lead else '',
        quote('Hello Brightlink, I would like to check my case for ' + name + '.'),
        more, len(out), ''.join(out))
