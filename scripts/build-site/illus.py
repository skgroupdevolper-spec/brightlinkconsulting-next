"""Small drawings made in code for the picture panels: a visa card with a plane on its route, an attested
document, a trade licence, a tax invoice. Light colours (white, soft pink, Brightlink red); white words on red.
The plane follows .ill-route as the page scrolls and the ticks draw in when the panel comes into view (blc.js)."""

RED = '#EB2433'
PINK = '#FFE4E8'
SOFT = '#FFF4F5'
INK = '#3a3134'
LINE = '#EADADD'

PLANE = ('<g class="ill-plane"><g transform="translate(-14 -14)">'
         '<path d="M27 13.2 17.6 11.4 12.3 2.6c-.4-.6-1.3-.6-1.6.1l-.3.7 2.2 8.3-6.8 1L3.6 9.4H2l1.3 4.5L2 18.6h1.6l3.8-3.3 6.8 1-2.2 8.3.3.7c.3.7 1.2.7 1.6.1l5.3-8.8 9.4-1.8c.7-.1.7-1.5 0-1.6z" fill="%s"/></g></g>' % RED)


def tick(x, y, i):
    return ('<g transform="translate(%d %d)"><circle r="9" fill="%s"/>'
            '<path class="ill-tick" style="--i:%d" d="M-4 0l3 3 5-6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></g>') % (x, y, RED, i)


def rows(x, y, ws, gap=22):
    out = []
    for i, w in enumerate(ws):
        out.append(tick(x, y + i * gap, i))
        out.append('<rect x="%d" y="%d" width="%d" height="7" rx="3.5" fill="%s"/>' % (x + 16, y + i * gap - 4, w, LINE))
    return ''.join(out)


def frame(inner, label):
    return ('<svg class="ill" viewBox="0 0 400 300" role="img" aria-label="%s" xmlns="http://www.w3.org/2000/svg">'
            '<circle cx="200" cy="150" r="128" fill="%s"/><circle cx="200" cy="150" r="92" fill="none" stroke="%s" stroke-dasharray="2 7"/>%s</svg>') % (label, SOFT, PINK, inner)


def visa(title='UAE RESIDENCE VISA'):
    route = '<path class="ill-route" d="M34 250 C 110 250, 120 60, 230 52 S 360 90, 372 40" fill="none" stroke="%s" stroke-width="2" stroke-dasharray="5 7"/>' % '#F2B8BF'
    pins = ('<circle cx="34" cy="250" r="6" fill="#fff" stroke="%s" stroke-width="3"/>'
            '<g transform="translate(372 40)"><circle r="10" fill="%s"/><circle r="3.5" fill="#fff"/></g>') % (RED, RED)
    card = ('<g transform="translate(96 118) rotate(-4)">'
            '<rect width="208" height="132" rx="14" fill="#fff" stroke="%s"/>'
            '<path d="M0 14a14 14 0 0 1 14-14h180a14 14 0 0 1 14 14v18H0z" fill="%s"/>'
            '<text x="14" y="21" font-family="Geist,Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1.2" fill="#fff">%s</text>'
            '<rect x="14" y="46" width="48" height="58" rx="8" fill="%s"/><circle cx="38" cy="66" r="10" fill="#F5B9C0"/><path d="M22 100c2-12 30-12 32 0" fill="#F5B9C0"/>'
            '<rect x="74" y="50" width="96" height="7" rx="3.5" fill="%s"/><rect x="74" y="66" width="70" height="7" rx="3.5" fill="%s"/>'
            '<rect x="74" y="82" width="84" height="7" rx="3.5" fill="%s"/>'
            '<rect x="14" y="114" width="180" height="6" rx="3" fill="%s"/></g>') % (LINE, RED, title, PINK, LINE, LINE, LINE, SOFT)
    stamp = ('<g transform="translate(300 214) rotate(-12)"><circle r="26" fill="#fff" stroke="%s" stroke-width="2.5"/>'
             '<circle r="20" fill="none" stroke="%s" stroke-dasharray="3 3"/>'
             '<path class="ill-tick" style="--i:2" d="M-9 0l6 6 12-13" fill="none" stroke="%s" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></g>') % (RED, RED, RED)
    return frame(route + pins + card + stamp + PLANE, 'Visa illustration')


def document():
    paper = ('<g transform="translate(118 44)"><rect x="12" y="10" width="170" height="216" rx="12" fill="%s"/>'
             '<rect width="170" height="216" rx="12" fill="#fff" stroke="%s"/>'
             '<rect x="20" y="22" width="90" height="10" rx="5" fill="%s"/><rect x="20" y="42" width="130" height="6" rx="3" fill="%s"/>'
             '<rect x="20" y="56" width="116" height="6" rx="3" fill="%s"/>%s</g>') % (PINK, LINE, INK, LINE, LINE, rows(30, 92, [96, 76, 104]))
    seal = ('<g transform="translate(268 206)"><circle r="34" fill="#fff" stroke="%s" stroke-width="3"/><circle r="27" fill="none" stroke="%s" stroke-dasharray="2 4"/>'
            '<text text-anchor="middle" y="4" font-family="Geist,Arial,sans-serif" font-size="10.5" font-weight="800" letter-spacing="1" fill="%s">ATTESTED</text></g>'
            '<path d="M236 236l-10 30 14-6 8 12 6-28" fill="%s"/>') % (RED, RED, RED, RED)
    pen = '<g transform="translate(70 200) rotate(-40)"><rect width="78" height="12" rx="6" fill="%s"/><path d="M78 0l14 6-14 6z" fill="%s"/></g>' % (RED, INK)
    return frame(paper + seal + pen, 'Attested document illustration')


def licence():
    city = ('<g fill="none" stroke="%s" stroke-width="2"><path d="M40 240V170h26v70M66 240V130h22v110M88 240V184h20v56M300 240V150h24v90M324 240V112l14-14 14 14v128M352 240V176h18v64"/>'
            '<path d="M24 240h352" stroke="%s"/></g>') % ('#F2B8BF', LINE)
    card = ('<g transform="translate(112 70)"><rect width="176" height="150" rx="14" fill="#fff" stroke="%s"/>'
            '<path d="M0 14a14 14 0 0 1 14-14h148a14 14 0 0 1 14 14v22H0z" fill="%s"/>'
            '<text x="14" y="24" font-family="Geist,Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1.2" fill="#fff">TRADE LICENCE</text>'
            '%s<rect x="14" y="126" width="70" height="10" rx="5" fill="%s"/></g>') % (LINE, RED, rows(24, 58, [110, 86, 120]), PINK)
    return frame(city + card + '<g class="ill-float">' + PLANE.replace('ill-plane', 'ill-plane ill-plane-2') + '</g>', 'Trade licence illustration').replace(
        '</svg>', '<path class="ill-route" d="M20 60 C 120 20, 280 20, 390 70" fill="none" stroke="#F2B8BF" stroke-width="2" stroke-dasharray="5 7"/></svg>')


def invoice():
    paper = ('<g transform="translate(120 40)"><rect width="160" height="220" rx="12" fill="#fff" stroke="%s"/>'
             '<rect x="18" y="20" width="70" height="10" rx="5" fill="%s"/>%s'
             '<path d="M18 150h124" stroke="%s" stroke-dasharray="4 4"/><rect x="18" y="166" width="54" height="10" rx="5" fill="%s"/>'
             '<rect x="96" y="164" width="46" height="14" rx="7" fill="%s"/></g>') % (LINE, INK, rows(28, 56, [96, 80, 104, 70]), LINE, LINE, RED)
    badge = ('<g transform="translate(292 86)"><circle r="30" fill="%s"/><text text-anchor="middle" y="9" font-family="Geist,Arial,sans-serif" font-size="26" font-weight="800" fill="#fff">%%</text></g>') % RED
    coins = '<g fill="#fff" stroke="%s" stroke-width="2"><ellipse cx="86" cy="226" rx="26" ry="9"/><ellipse cx="86" cy="214" rx="26" ry="9"/><ellipse cx="86" cy="202" rx="26" ry="9"/></g>' % RED
    return frame(paper + badge + coins, 'Tax invoice illustration')


KINDS = {
    'visa': lambda: visa(),
    'golden': lambda: visa('UAE GOLDEN VISA · 10 YEARS'),
    'doc': document,
    'licence': licence,
    'tax': invoice,
}


def kind_for(path):
    p = path.lower()
    if 'golden' in p:
        return ['golden', 'doc', 'licence']
    if any(k in p for k in ('tax', 'vat', 'trc', 'account', 'audit')):
        return ['tax', 'doc', 'licence']
    if any(k in p for k in ('attest', 'legal', 'notary', 'translat', 'poa', 'mofa', 'mea', 'certificate', 'document', 'typing')):
        return ['doc', 'visa', 'licence']
    if any(k in p for k in ('visa', 'immigra', 'residen', 'emirates-id', 'medical', 'sponsor', 'permit', 'iloe', 'labor')):
        return ['visa', 'doc', 'licence']
    return ['licence', 'doc', 'visa']
