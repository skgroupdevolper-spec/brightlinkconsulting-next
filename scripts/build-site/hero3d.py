"""Page-specific 3D hero objects (isometric, shaded faces), drawn as SVG at build time.
Each object sits on a glowing platform; small floating parts move in depth on mouse move (blc-hero3d.js)."""
import math
import re

C30, S30 = math.cos(math.pi / 6), 0.5
S = 9.0                     # unit size in px
OX, OY = 260, 250           # screen origin

RED = ('#ff5c68', '#EB2433', '#9E0C17')
DARK = ('#4a3d42', '#2a2226', '#141012')
WHITE = ('#ffffff', '#f3eced', '#dccfd2')
CREAM = ('#fff6f7', '#f6e4e7', '#e6cfd3')
GOLD = ('#ffe7a3', '#e7b84c', '#b07d18')
GREY = ('#f2eef0', '#d9d0d3', '#b9adb1')
NAVY = ('#3a4f78', '#22355a', '#13203a')
GREEN = ('#7fe0a8', '#1c9c5a', '#126b3d')


def P(x, y, z):
    return OX + (x - y) * C30 * S, OY + (x + y) * S30 * S - z * S


def poly(pts, fill, extra=''):
    return '<path d="M%s Z" fill="%s"%s/>' % (' L'.join('%.1f %.1f' % P(*p) for p in pts), fill, extra)


def box(x, y, z, w, d, h, col, stroke=True):
    top, left, right = col
    st = ' stroke="rgba(20,16,18,.10)" stroke-width=".6" stroke-linejoin="round"' if stroke else ''
    return (poly([(x, y + d, z), (x + w, y + d, z), (x + w, y + d, z + h), (x, y + d, z + h)], left, st) +
            poly([(x + w, y, z), (x + w, y + d, z), (x + w, y + d, z + h), (x + w, y, z + h)], right, st) +
            poly([(x, y, z + h), (x + w, y, z + h), (x + w, y + d, z + h), (x, y + d, z + h)], top, st))


def top_tf(Z):
    """svg transform: draw in (x, y) on the top plane at height Z"""
    return 'matrix(%.4f %.4f %.4f %.4f %.2f %.2f)' % (C30 * S, S30 * S, -C30 * S, S30 * S, OX, OY - Z * S)


def front_tf(Y, H):
    """draw on the front-left face (plane y=Y); text y runs down from height H"""
    return 'matrix(%.4f %.4f 0 %.4f %.2f %.2f)' % (C30 * S, S30 * S, S, OX - Y * C30 * S, OY + Y * S30 * S - H * S)


def right_tf(X, H):
    """draw on the right face (plane x=X), u = y"""
    return 'matrix(%.4f %.4f 0 %.4f %.2f %.2f)' % (-C30 * S, S30 * S, S, OX + X * C30 * S, OY + X * S30 * S - H * S)


def cyl(x, y, z, r, h, col):
    """vertical cylinder (coin, seal); ellipse in iso"""
    cx, cy = P(x, y, z)
    rx, ry = r * S * 1.22, r * S * .70
    top, side, dark = col
    return ('<path d="M%.1f %.1f A%.1f %.1f 0 0 0 %.1f %.1f L%.1f %.1f A%.1f %.1f 0 0 1 %.1f %.1f Z" fill="%s"/>' % (
        cx - rx, cy, rx, ry, cx + rx, cy, cx + rx, cy - h * S, rx, ry, cx - rx, cy - h * S, side) +
        '<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="%s"/>' % (cx, cy - h * S, rx, ry, top) +
        '<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="none" stroke="%s" stroke-width="1.2" opacity=".6"/>' % (cx, cy - h * S, rx * .72, ry * .72, dark))


def coins(x, y, z, n, col=GOLD):
    return ''.join(cyl(x, y, z + k * .9, 2.6, .8, col) for k in range(n))


def platform():
    cx, cy = P(0, 0, 0)
    return ('<ellipse class="h3-glow" cx="%.1f" cy="%.1f" rx="190" ry="96" fill="url(#h3g)"/>' % (cx, cy + 6) +
            '<ellipse cx="%.1f" cy="%.1f" rx="168" ry="84" fill="none" stroke="#EB2433" stroke-opacity=".22" stroke-width="1.4"/>' % (cx, cy + 6) +
            '<ellipse class="h3-ring" cx="%.1f" cy="%.1f" rx="132" ry="66" fill="none" stroke="#EB2433" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="3 9"/>' % (cx, cy + 6))


def text(t, x, y, size, fill, weight=800, anchor='start', ls=0):
    return '<text x="%s" y="%s" font-family="Geist,Arial,sans-serif" font-size="%s" font-weight="%d" fill="%s" text-anchor="%s" letter-spacing="%s">%s</text>' % (x, y, size, weight, fill, anchor, ls, t)


# ------------------------------------------------------------------ objects (all centred on 0,0)
def o_calc():
    s = box(-9, -12, 0, 18, 24, 3, DARK)
    s += '<g transform="%s"><rect x="-7.5" y="-10.5" width="15" height="6" rx=".8" fill="#0e1a14"/>' % top_tf(3)
    s += text('AED 12,450', 6.3, -6.4, 2.2, '#7dffb0', 800, 'end') + '</g>'
    keys = ''
    for r in range(4):
        for c in range(4):
            col = RED if (c == 3) else (GOLD if (r == 3 and c == 2) else WHITE)
            keys += box(-7 + c * 3.7, -2.6 + r * 3.3, 3, 2.8, 2.5, .9, col)
    return s + keys


def o_gold():
    s = box(-10, -6, 0, 20, 14, 1.0, DARK)                             # passport underneath
    s += box(-12, -9, 1.0, 22, 14, .7, GOLD)
    s += '<g transform="%s">' % top_tf(1.7)
    s += '<rect x="-10" y="-7.5" width="4" height="3" rx=".6" fill="#b07d18" opacity=".75"/>'
    s += text('GOLDEN VISA', -10, 1.2, 2.3, '#5a3d00', 800, 'start', .2) + text('10 YEARS · UAE', -10, 3.8, 1.5, '#7a5600', 700, 'start', .3)
    s += '<circle cx="6.5" cy="-3" r="2.6" fill="none" stroke="#7a5600" stroke-width=".35"/><path d="M5.4 -3l.8.8 1.6-1.8" stroke="#7a5600" stroke-width=".4" fill="none"/></g>'
    return s


def o_passport():
    s = box(-8, -11, 0, 16, 22, 2.2, RED)
    s += '<g transform="%s"><circle cx="0" cy="-2" r="4" fill="none" stroke="#ffd3d7" stroke-width=".5"/><circle cx="0" cy="-2" r="2.4" fill="none" stroke="#ffd3d7" stroke-width=".4"/>' % top_tf(2.2)
    s += text('PASSPORT', 0, 6, 1.9, '#ffe3e6', 800, 'middle', .4) + '</g>'
    s += box(3, -13, 2.2, 12, 8, .3, WHITE)
    s += '<g transform="%s"><rect x="4" y="-12" width="10" height="2" rx=".4" fill="#EB2433"/>' % top_tf(2.5)
    s += text('ENTRY PERMIT', 4.2, -7.6, 1.2, '#2a2226', 800) + '<rect x="4.2" y="-6.6" width="6" height=".6" fill="#d9cfd2"/><rect x="4.2" y="-5.6" width="8" height=".6" fill="#d9cfd2"/></g>'
    return s


def o_globe():
    cx, cy = P(0, 0, 12)
    r = 96
    s = '<circle cx="%.1f" cy="%.1f" r="%d" fill="url(#h3sphere)"/>' % (cx, cy, r)
    for k in range(-2, 3):
        s += '<ellipse cx="%.1f" cy="%.1f" rx="%d" ry="%d" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.1"/>' % (cx, cy + k * 34, int(math.sqrt(max(r * r - (k * 34) ** 2, 0))), 10)
    for k in (0.25, 0.55, 0.85):
        s += '<ellipse cx="%.1f" cy="%.1f" rx="%d" ry="%d" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.1"/>' % (cx, cy, int(r * k), r)
    s += '<ellipse cx="%.1f" cy="%.1f" rx="%d" ry="%d" fill="none" stroke="#141012" stroke-opacity=".5" stroke-width="2.2" stroke-dasharray="1 9" transform="rotate(-18 %.1f %.1f)"/>' % (cx, cy, r + 34, 36, cx, cy)
    s += '<circle cx="%.1f" cy="%.1f" r="%d" fill="url(#h3shine)"/>' % (cx - 30, cy - 34, 46)
    s += '<g transform="translate(%.1f %.1f)"><circle r="9" fill="#fff"/><circle r="4" fill="#EB2433"/></g>' % (cx + 26, cy + 8)
    return s


def o_tower():
    s = ''
    for (x, y, w, d, h, col) in [(-12, 2, 6, 6, 10, WHITE), (-12, -8, 6, 6, 16, CREAM), (6, -10, 6, 6, 14, CREAM), (6, 4, 6, 6, 8, WHITE)]:
        s += box(x, y, 0, w, d, h, col)
    s += box(-3, -3, 0, 6, 6, 22, RED) + box(-2, -2, 22, 4, 4, 6, RED) + box(-1, -1, 28, 2, 2, 5, DARK)
    for k in range(6):
        s += '<g transform="%s"><rect x="-2.4" y="%s" width="4.8" height=".55" fill="#ffd3d7" opacity=".8"/></g>' % (front_tf(3, 22), 2 + k * 3.2)
    return s


def o_book():
    s = box(-11, -8, 0, 22, 16, 2.4, DARK) + box(-10.5, -7.5, 2.4, 21, 15, 2.2, RED) + box(-10, -7, 4.6, 20, 14, 2.4, WHITE)
    s += '<g transform="%s">' % top_tf(7)
    s += '<rect x="-9" y="-6" width="18" height="12" rx="1" fill="#fff"/><line x1="0" y1="-6" x2="0" y2="6" stroke="#e8d6d9" stroke-width=".4"/>'
    s += text('A–Z', -4.5, -.6, 3, '#EB2433', 800, 'middle') + '<rect x="-8" y="1.6" width="7" height=".55" fill="#e3d4d7"/><rect x="-8" y="3" width="5.5" height=".55" fill="#e3d4d7"/>'
    s += '<rect x="1.2" y="-4.4" width="7" height=".55" fill="#e3d4d7"/><rect x="1.2" y="-3" width="6" height=".55" fill="#e3d4d7"/><rect x="1.2" y="-1.6" width="7" height=".55" fill="#e3d4d7"/><rect x="1.2" y="-.2" width="4.6" height=".55" fill="#e3d4d7"/></g>'
    s += box(7, -11, 7, 1.2, 4, .2, GOLD)
    return s


def o_bank():
    s = box(-9, -6, 0, 18, 13, 7, CREAM) + box(-10, -7, 7, 20, 15, 1.2, WHITE)
    for k in range(4):
        s += box(-7.5 + k * 4.5, 4.5, 0, 1.6, 1.6, 7, WHITE)
    s += box(-11, -8, 8.2, 22, 16, .3, WHITE) if False else ''
    s += box(-8, -14, 9, 17, 11, .6, RED)
    s += '<g transform="%s"><rect x="-6.5" y="-12" width="3.4" height="2.6" rx=".5" fill="#ffd56b"/>' % top_tf(9.6)
    s += text('•••• 6645', -6.5, -6, 1.6, '#ffe3e6', 800, 'start', .3) + text('BUSINESS', 7.5, -12.2, 1.1, '#ffd3d7', 800, 'end', .3) + '</g>'
    s += coins(12, 8, 0, 4)
    return s


def o_doc():
    s = box(-9, -12, 0, 18, 24, .6, CREAM) + box(-8, -11, .6, 18, 24, .6, WHITE)
    s += '<g transform="%s"><rect x="-6" y="-9" width="10" height="1.6" rx=".4" fill="#2a2226"/>' % top_tf(1.2)
    for k in range(6):
        s += '<rect x="-6" y="%s" width="%s" height=".7" rx=".3" fill="#e3d4d7"/>' % (-5.6 + k * 2.2, 14 - (k % 3) * 3)
    s += '</g>' + cyl(5, 8, 1.2, 3.2, 1.4, RED)
    cx, cy = P(5, 8, 2.6)
    s += '<path d="M%.1f %.1f l3 -3 6 -6" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' % (cx - 6, cy + 1)
    return s


def o_scales():
    s = box(-8, -8, 0, 16, 16, 1.6, DARK) + box(-1.2, -1.2, 1.6, 2.4, 2.4, 20, WHITE) + box(-12, -1, 21.6, 24, 2, 1, RED)
    for x in (-10.5, 10.5):
        tx, ty = P(x, 0, 22)
        bx, by = P(x, 0, 12)
        s += '<path d="M%.1f %.1f L%.1f %.1f M%.1f %.1f L%.1f %.1f" stroke="#2a2226" stroke-width="1.2"/>' % (tx, ty, bx - 22, by, tx, ty, bx + 22, by)
        s += '<path d="M%.1f %.1f a24 11 0 0 0 48 0z" fill="#EB2433"/><ellipse cx="%.1f" cy="%.1f" rx="24" ry="5" fill="#ff8c95"/>' % (bx - 24, by, bx, by)
    return s


def o_house():
    s = box(-10, -8, 0, 20, 16, 1.2, GREY) + box(-7, -5, 1.2, 14, 10, 9, WHITE)
    a, b, c, d = P(-7.6, -5.6, 10.2), P(7.6, -5.6, 10.2), P(7.6, 5.6, 10.2), P(-7.6, 5.6, 10.2)
    r1, r2 = P(-7.6, 0, 17), P(7.6, 0, 17)
    s += '<path d="M%.1f %.1f L%.1f %.1f L%.1f %.1f L%.1f %.1f Z" fill="#9E0C17"/>' % (b + c + r2 + (b[0], b[1]))[:8] if False else ''
    s += '<path d="M%.1f %.1f L%.1f %.1f L%.1f %.1f Z" fill="#9E0C17"/>' % (b[0], b[1], c[0], c[1], r2[0], r2[1])
    s += '<path d="M%.1f %.1f L%.1f %.1f L%.1f %.1f L%.1f %.1f Z" fill="#EB2433"/>' % (d[0], d[1], c[0], c[1], r2[0], r2[1], r1[0], r1[1])
    s += '<path d="M%.1f %.1f L%.1f %.1f L%.1f %.1f L%.1f %.1f Z" fill="#ff5c68"/>' % (a[0], a[1], b[0], b[1], r2[0], r2[1], r1[0], r1[1]) if False else ''
    s += '<g transform="%s"><rect x="-2" y="3" width="4" height="6" rx=".4" fill="#2a2226"/><rect x="-5.8" y="2" width="2.6" height="2.4" fill="#ffd3d7"/><rect x="3.2" y="2" width="2.6" height="2.4" fill="#ffd3d7"/></g>' % front_tf(5, 10.2)
    s += '<g transform="%s"><rect x="-3" y="2" width="2.4" height="2.4" fill="#ffd3d7"/><rect x="1" y="2" width="2.4" height="2.4" fill="#ffd3d7"/></g>' % right_tf(7, 10.2)
    return s


def o_chart():
    s = box(-12, -9, 0, 24, 18, 1.2, WHITE)
    for k, (h, col) in enumerate([(5, CREAM), (8, CREAM), (12, RED), (17, RED)]):
        s += box(-9 + k * 5, -2, 1.2, 3.4, 3.4, h, col)
    a, b = P(-8, -6, 8), P(9, -6, 22)
    s += '<path d="M%.1f %.1f Q %.1f %.1f %.1f %.1f" stroke="#141012" stroke-width="2.2" fill="none" stroke-dasharray="4 4"/>' % (a[0], a[1], (a[0] + b[0]) / 2, a[1] - 10, b[0], b[1])
    s += '<path d="M%.1f %.1f l-9 2 6 6z" fill="#141012"/>' % (b[0] + 4, b[1] - 3)
    s += coins(-9, 7, 1.2, 3)
    return s


def o_id():
    s = box(-12, -8, 0, 22, 15, .7, WHITE)
    s += '<g transform="%s"><rect x="-11" y="-7" width="20" height="2.4" rx=".4" fill="#EB2433"/>' % top_tf(.7)
    s += text('RESIDENT IDENTITY CARD', -10.5, -5.3, 1.05, '#fff', 800, 'start', .2)
    s += '<rect x="-10.5" y="-3.4" width="5.4" height="6.6" rx=".6" fill="#f1e6e8"/><circle cx="-7.8" cy="-1.4" r="1.4" fill="#cdbdc1"/><path d="M-10 2.6c.6-1.8 4.4-1.8 4.6 0" fill="#cdbdc1"/>'
    s += '<rect x="-3.6" y="-3" width="9" height=".7" fill="#d9cfd2"/><rect x="-3.6" y="-1.4" width="7" height=".7" fill="#d9cfd2"/><rect x="-3.6" y=".2" width="8" height=".7" fill="#d9cfd2"/>'
    s += '<rect x="4.4" y="1.4" width="3" height="2.2" rx=".4" fill="#e7b84c"/></g>'
    s += box(4, 6, 0, 7, 7, 2.2, RED)
    s += '<g transform="%s"><path d="M3 0h2v2h2v2h-2v2h-2v-2h-2v-2h2z" fill="#fff"/></g>' % top_tf(2.2).replace(' 0.00 ', ' 0.00 ') if False else '<g transform="%s"><rect x="6.8" y="8.6" width="1.4" height="4" fill="#fff"/><rect x="5.5" y="9.9" width="4" height="1.4" fill="#fff"/></g>' % top_tf(2.2)
    return s


def o_shield():
    path = 'M0 -10 L8 -7 V0 C8 6 4 9 0 11 C-4 9 -8 6 -8 0 V-7 Z'
    s = ''
    for k in range(7):
        s += '<g transform="%s"><path d="%s" fill="%s"/></g>' % (front_tf(0, 18 + k * .25), path, '#9E0C17' if k < 6 else '#EB2433')
    s = '<g transform="translate(0 0)">' + s + '</g>'
    s += '<g transform="%s"><path d="M-3.4 1 L-1 3.4 L4 -2.4" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' % front_tf(0, 19.6)
    return box(-9, -9, 0, 18, 18, 1.4, WHITE) + s


def o_brief():
    s = box(-11, -6, 0, 22, 12, 13, RED)
    s += box(-4, -2, 13, 8, 4, 2.2, DARK) + box(-2.6, -2, 13, 5.2, 4, .1, RED)
    s += '<g transform="%s"><rect x="-11" y="5" width="22" height="1" fill="#9E0C17"/><rect x="-2" y="3.8" width="4" height="3.4" rx=".5" fill="#ffd56b"/></g>' % front_tf(6, 13)
    s += box(6, -15, 0, 10, 7, .4, WHITE)
    s += '<g transform="%s"><rect x="7" y="-14" width="8" height="1.4" rx=".3" fill="#EB2433"/><rect x="7" y="-11.6" width="6" height=".6" fill="#d9cfd2"/><rect x="7" y="-10.4" width="7" height=".6" fill="#d9cfd2"/></g>' % top_tf(.4)
    return s


def o_team():
    s = box(-13, -9, 0, 26, 18, 1, WHITE)
    for k, (x, col) in enumerate([(-9, CREAM), (-1.5, RED), (6, CREAM)]):
        h = 10 if k != 1 else 13
        s += box(x, -2, 1, 5, 4, h, col)
        cx, cy = P(x + 2.5, 0, 1 + h + 3)
        s += '<circle cx="%.1f" cy="%.1f" r="17" fill="%s"/><circle cx="%.1f" cy="%.1f" r="17" fill="url(#h3shine)"/>' % (cx, cy - 4, '#EB2433' if k == 1 else '#2a2226', cx, cy - 4)
    return s


def o_gift():
    s = box(-8, -8, 0, 16, 16, 11, RED) + box(-9, -9, 11, 18, 18, 3, RED)
    s += box(-1.4, -9.05, 0, 2.8, 18.1, 14.05, GOLD) if False else ''
    s += '<g transform="%s"><rect x="-1.3" y="-9" width="2.6" height="18" fill="#ffd56b"/><rect x="-9" y="-1.3" width="18" height="2.6" fill="#ffd56b"/></g>' % top_tf(14)
    s += '<g transform="%s"><rect x="7" y="0" width="2.6" height="14" fill="#e7b84c"/></g>' % front_tf(9, 14)
    s += '<g transform="%s"><rect x="-1.3" y="0" width="2.6" height="14" fill="#b07d18"/></g>' % right_tf(9, 14)
    cx, cy = P(0, 0, 14)
    s += '<path d="M%.1f %.1f c-26 -30 -40 -6 0 0 c40 -6 26 -30 0 0z" fill="#ffd56b" stroke="#b07d18" stroke-width="1.2"/>' % (cx, cy, )
    return s


def o_hub():
    """industries: a Dubai hub with connected nodes"""
    s = ''
    for (x, y) in [(-15, -4), (4, -15), (15, 2), (-3, 14), (-13, 9), (12, -9)]:
        a, b = P(0, 0, 3), P(x, y, 1.6)
        s += '<path d="M%.1f %.1f L%.1f %.1f" stroke="#EB2433" stroke-width="2" stroke-dasharray="5 5" opacity=".75"/>' % (a[0], a[1], b[0], b[1])
    for (x, y) in [(-15, -4), (4, -15), (15, 2), (-3, 14), (-13, 9), (12, -9)]:
        s += cyl(x, y, 0, 2.2, 1.6, RED) + cyl(x, y, 1.6, 1, .5, WHITE)
    s += box(-6, -6, 0, 12, 12, 6, NAVY) + box(-4, -4, 6, 8, 8, 2, RED)
    s += '<g transform="%s">%s%s</g>' % (front_tf(6, 6), text('DUBAI', 0, 3, 2.4, '#ffffff', 800, 'middle'), text('HUB', 0, 5.2, 1.4, '#ffb3b9', 700, 'middle', .3))
    return s


def o_cargo():
    """trade and logistics: stacked shipping containers on a quay"""
    s = box(-16, -10, 0, 32, 20, 1.2, GREY)
    cols = [RED, NAVY, GOLD, NAVY, RED, CREAM]
    k = 0
    for (x, y, z) in [(-14, -8, 1.2), (-14, 0, 1.2), (-2, -8, 1.2), (-2, 0, 1.2), (-8, -8, 5.2), (-8, 0, 5.2)]:
        s += box(x, y, z, 11, 7, 4, cols[k % len(cols)])
        k += 1
    s += box(10, -9, 1.2, 2, 2, 22, DARK) + box(-4, -9, 23.2, 16, 2, 1.6, RED) + box(-3, -8.6, 14, .4, .4, 9.2, GREY)
    s += box(-4.6, -9.4, 11, 4, 3, 3, GOLD)
    return s


def o_factory():
    """manufacturing: raw material silo, production arm, conveyor and finished goods"""
    s = box(-18, 2, 0, 36, 6, 2.4, NAVY)
    for k in range(8):
        cx = -16 + k * 4.4
        s += cyl(cx, 8.2, .4, .9, .1, GREY)
    s += cyl(-12, -6, 0, 4, 9, GREY) + cyl(-12, -6, 9, 4, .1, WHITE)
    s += box(-14.5, 2.8, 2.4, 4, 4, 3.4, WHITE)
    s += box(-2, -6, 0, 4, 4, 3, DARK) + box(-1.2, -5.2, 3, 2.4, 2.4, 9, RED) + box(-1.2, -5.2, 12, 9, 2.4, 2.4, RED) + box(7, -5.2, 7, 1.6, 2.4, 5, DARK)
    s += box(6.4, 2.8, 2.4, 3.4, 3.4, 3, GOLD) + box(11.6, 2.8, 2.4, 3.4, 3.4, 3, GOLD) + box(11.6, 2.8, 5.4, 3.4, 3.4, 3, GOLD)
    return s


def o_skyscraper():
    """construction and real estate: a tower with a crane"""
    s = box(-15, 4, 0, 7, 7, 9, CREAM) + box(9, -3, 0, 7, 7, 12, CREAM) + box(-16, -12, 0, 6, 6, 7, WHITE)
    s += box(10, 9, 0, 1.4, 1.4, 22, RED) + box(-6, 9, 22, 19, 1.4, 1.1, RED) + box(-4.6, 9.5, 14, .3, .3, 8, DARK) + box(-6, 8.6, 12, 3, 2.4, 2, GOLD)
    s += box(-4.5, -4.5, 0, 9, 9, 24, NAVY)
    for r in range(7):
        for c in range(3):
            s += '<g transform="%s"><rect x="%.1f" y="%.1f" width="1.9" height="1.6" fill="#cfe0ff" opacity=".85"/></g>' % (front_tf(4.5, 24), -3.8 + c * 2.7, 1.6 + r * 3.1)
            s += '<g transform="%s"><rect x="%.1f" y="%.1f" width="1.9" height="1.6" fill="#9fb6e0" opacity=".7"/></g>' % (right_tf(4.5, 24), -3.8 + c * 2.7, 1.6 + r * 3.1)
    s += poly([(-4.5, 4.5, 24), (4.5, 4.5, 24), (0, 0, 28)], '#EB2433') + poly([(4.5, -4.5, 24), (4.5, 4.5, 24), (0, 0, 28)], '#9E0C17')
    return s


def o_chip():
    """technology and ICT: a processor with circuit traces"""
    s = ''
    for k in range(5):
        for (x0, y0, x1, y1) in [(-9 + k * 4, -9, -9 + k * 4, -17), (-9 + k * 4, 9, -9 + k * 4, 17), (-9, -9 + k * 4, -17, -9 + k * 4), (9, -9 + k * 4, 17, -9 + k * 4)]:
            a, b = P(x0, y0, 0), P(x1, y1, 0)
            s += '<path d="M%.1f %.1f L%.1f %.1f" stroke="#EB2433" stroke-width="1.6" opacity=".7"/>' % (a[0], a[1], b[0], b[1])
            s += cyl(x1, y1, 0, .8, .3, RED)
    s += box(-10, -10, 0, 20, 20, 2.4, DARK) + box(-7, -7, 2.4, 14, 14, 2, RED) + box(-4.5, -4.5, 4.4, 9, 9, 1, NAVY)
    s += '<g transform="%s">%s</g>' % (top_tf(5.4), text('TECH', 0, 1, 2.6, '#ffffff', 800, 'middle'))
    return s


# ------------------------------------------------------------------ small props: each page gets its own pair, picked from its topic
def _at(f, dx, dy):
    return lambda: f(dx, dy)


def p_cap(x, y):
    return (box(x - 2, y - 2, 0, 4, 4, 1.4, DARK) + poly([(x - 4, y, 2.2), (x, y - 4, 2.2), (x + 4, y, 2.2), (x, y + 4, 2.2)], '#2a2226')
            + poly([(x - 4, y, 2.2), (x, y + 4, 2.2), (x, y + 4, 1.8), (x - 4, y, 1.8)], '#141012') + box(x + 2.6, y - .2, .6, .4, .4, 1.6, GOLD))


def p_trophy(x, y):
    return box(x - 2, y - 2, 0, 4, 4, 1.2, DARK) + box(x - .6, y - .6, 1.2, 1.2, 1.2, 2.4, GOLD) + cyl(x, y, 3.6, 2.4, 2.8, GOLD) + cyl(x, y, 6.4, 2.4, .1, ('#fff3c4', '#e7b84c', '#b07d18'))


def p_palette(x, y):
    return cyl(x, y, 0, 3.6, .7, CREAM) + ''.join(cyl(x + a, y + b, .7, .7, .3, c) for a, b, c in [(-1.6, -1, RED), (.4, -2, GOLD), (1.8, -.2, NAVY), (-.4, 1.6, GREEN)]) + box(x + 2, y + 2, .7, .5, .5, 4, DARK)


def p_flask(x, y):
    return cyl(x, y, 0, 2.6, 2.6, ('#bff3d6', '#5fd394', '#1c9c5a')) + box(x - .7, y - .7, 2.6, 1.4, 1.4, 2.6, WHITE) + cyl(x, y, 5.2, 1.1, .4, GREY)


def p_bulb(x, y):
    cx, cy = P(x, y, 5)
    return (box(x - 1, y - 1, 0, 2, 2, 2.2, GREY) + '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#ffe08f"/><circle cx="%.1f" cy="%.1f" r="%.1f" fill="#fff6cf" opacity=".8"/>' % (cx, cy, 3.1 * S, cx - 6, cy - 7, 1.1 * S)
            + '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="none" stroke="#e7b84c" stroke-width="2" opacity=".5"/>' % (cx, cy, 4.2 * S))


def p_heart(x, y):
    cx, cy = P(x, y, 4.5)
    return box(x - 2, y - 2, 0, 4, 4, 1.2, CREAM) + '<path d="M%.1f %.1f c-6 -14 -26 -10 -26 4 c0 12 18 20 26 28 c8 -8 26 -16 26 -28 c0 -14 -20 -18 -26 -4z" fill="#EB2433"/><path d="M%.1f %.1f c-4 -6 -12 -5 -14 1" stroke="#ffb3b9" stroke-width="3" fill="none" stroke-linecap="round"/>' % (cx, cy, cx - 8, cy - 4)


def p_camera(x, y):
    return box(x - 3, y - 2, 0, 6, 4, 3.6, DARK) + cyl(x + 3.2, y, 1.8, 1.4, .1, ('#6aa0ff', '#22355a', '#13203a')) + box(x - 2.4, y - 1.4, 3.6, 1.6, 1.2, .8, RED)


def p_coins(x, y):
    return coins(x, y, 0, 4)


def p_house(x, y):
    return box(x - 3, y - 3, 0, 6, 6, 3.6, WHITE) + poly([(x - 3, y + 3, 3.6), (x + 3, y + 3, 3.6), (x + 3, y + 3, 3.6), (x, y, 6.4)], '#c41623') + poly([(x + 3, y - 3, 3.6), (x + 3, y + 3, 3.6), (x, y, 6.4)], '#9E0C17') + poly([(x - 3, y - 3, 3.6), (x - 3, y + 3, 3.6), (x, y, 6.4)], '#EB2433')


def p_laptop(x, y):
    return box(x - 3.4, y - 2.4, 0, 6.8, 4.8, .5, GREY) + poly([(x - 3.4, y - 2.4, .5), (x + 3.4, y - 2.4, .5), (x + 3.4, y - 2.4, 5), (x - 3.4, y - 2.4, 5)], '#22355a') + poly([(x - 2.9, y - 2.3, 1), (x + 2.9, y - 2.3, 1), (x + 2.9, y - 2.3, 4.5), (x - 2.9, y - 2.3, 4.5)], '#6f9bff')


def p_megaphone(x, y):
    return box(x - 1, y - 1, 0, 2, 2, 2.4, DARK) + poly([(x - 1.2, y, 2.6), (x + 3.4, y - 2.4, 5.8), (x + 3.4, y + 2.4, 1.2)], '#EB2433') + poly([(x - 1.2, y, 2.6), (x + 3.4, y - 2.4, 5.8), (x + 3.4, y - 2.4, 1.2)], '#9E0C17')


def p_stamp(x, y):
    return box(x - 3, y - 3, 0, 6, 6, 1, CREAM) + cyl(x, y, 1, 1.4, 2.6, DARK) + cyl(x, y, 3.6, 2, 1.2, RED)


def p_gear(x, y):
    return ''.join(box(x - .7 + 2.6 * math.cos(a), y - .7 + 2.6 * math.sin(a), 0, 1.4, 1.4, 1.6, GREY) for a in [k * math.pi / 3 for k in range(6)]) + cyl(x, y, 0, 2.4, 1.6, GREY) + cyl(x, y, 1.6, .9, .1, DARK)


def p_anchor(x, y):
    return cyl(x, y, 0, 3.4, .5, ('#bfe3ff', '#6aa0ff', '#22355a')) + box(x - .4, y - .4, .5, .8, .8, 5.4, NAVY) + box(x - 2, y - .4, 4.4, 4, .8, .7, NAVY) + cyl(x, y, 5.9, .9, .5, GOLD)


def p_plane(x, y):
    return (box(x - 4, y - .6, 3, 8, 1.2, 1.2, WHITE) + poly([(x - 1, y - .6, 3.6), (x + 1.2, y - .6, 3.6), (x + .4, y - 5, 3.6)], '#EB2433')
            + poly([(x - 1, y + .6, 3.6), (x + 1.2, y + .6, 3.6), (x + .4, y + 5, 3.6)], '#c41623') + box(x - 4, y - .3, 4.2, 1, .6, 1.4, RED) + cyl(x, y, 0, 1.6, .3, GREY))


def p_calendar(x, y):
    return box(x - 3, y - 3, 0, 6, 6, 1, WHITE) + box(x - 3, y - 3, 1, 6, 6, .9, RED) + box(x - 1.6, y - 1.6, 1.9, .5, .5, 1, DARK) + box(x + 1.1, y - 1.6, 1.9, .5, .5, 1, DARK)


def p_key(x, y):
    return cyl(x - 2, y, 0, 1.8, .7, GOLD) + box(x - .4, y - .4, 0, 4.6, .8, .7, GOLD) + box(x + 3.4, y + .2, 0, .7, 1.2, .7, GOLD)


def p_shield(x, y):
    a, b, c = P(x - 3, y, 6), P(x + 3, y, 6), P(x, y, 0)
    return box(x - 2, y - 2, 0, 4, 4, .8, CREAM) + '<path d="M%.1f %.1f L%.1f %.1f L%.1f %.1f Q%.1f %.1f %.1f %.1f Z" fill="#1c9c5a"/>' % (a[0], a[1], b[0], b[1], b[0], b[1] + 20, (a[0] + b[0]) / 2, c[1] + 4, a[0], a[1] + 20) + text('✓', (a[0] + b[0]) / 2, a[1] + 26, 22, '#fff', 800, 'middle')


def p_docs(x, y):
    return box(x - 3, y - 2, 0, 6, 4, .4, WHITE) + box(x - 2.6, y - 2.4, .4, 6, 4, .4, CREAM) + box(x - 2.2, y - 2.8, .8, 6, 4, .4, WHITE) + box(x + 1.4, y - 2, 1.2, 1.6, 1.6, .3, RED)


def p_globe(x, y):
    cx, cy = P(x, y, 4)
    return box(x - 1, y - 1, 0, 2, 2, 1.2, DARK) + '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="url(#h3sphere)"/><ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="none" stroke="#fff" stroke-opacity=".5"/><circle cx="%.1f" cy="%.1f" r="%.1f" fill="url(#h3shine)"/>' % (cx, cy, 2.8 * S, cx, cy, 2.8 * S, 1.1 * S, cx, cy, 2.8 * S)


def p_brief(x, y):
    return box(x - 3, y - 2, 0, 6, 4, 4, DARK) + box(x - 1.2, y - 1.2, 4, 2.4, 2.4, .8, ('#4a3d42', '#2a2226', '#141012')) + box(x - 3, y - 2.1, 1.8, 6, .1, .5, GOLD)


def p_people(x, y):
    out = ''
    for (a, b, col) in [(-2.2, 0, RED), (2.2, 0, NAVY), (0, 2.4, GOLD)]:
        out += cyl(x + a, y + b, 0, 1.3, 2.6, col)
        cx, cy = P(x + a, y + b, 3.9)
        out += '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"/>' % (cx, cy, 1.0 * S, col[0])
    return out


def p_chart(x, y):
    return box(x - 3.4, y - 2, 0, 1.8, 1.8, 2, CREAM) + box(x - 1, y - 2, 0, 1.8, 1.8, 3.6, GOLD) + box(x + 1.4, y - 2, 0, 1.8, 1.8, 5.6, RED)


def p_clock(x, y):
    cx, cy = P(x, y, 3.6)
    return box(x - 1, y - 1, 0, 2, 2, 1, GREY) + '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#fff" stroke="#EB2433" stroke-width="5"/><path d="M%.1f %.1f V%.1f H%.1f" stroke="#2a2226" stroke-width="3" fill="none" stroke-linecap="round"/>' % (cx, cy, 2.6 * S, cx, cy, cy - 14, cx + 10)


def p_idcard(x, y):
    return box(x - 3.4, y - 2.2, 0, 6.8, 4.4, .5, WHITE) + box(x - 2.8, y - 1.6, .5, 2.2, 2.2, .3, RED) + box(x + .2, y - 1.4, .5, 2.6, .5, .2, GREY) + box(x + .2, y, .5, 2.2, .5, .2, GREY)


def p_gate(x, y):  # free zone gate
    return box(x - 4, y - 1, 0, 1.6, 2, 6, RED) + box(x + 2.4, y - 1, 0, 1.6, 2, 6, RED) + box(x - 4, y - 1, 6, 8, 2, 1.4, DARK) + box(x - 2.2, y - .2, 0, 4.4, .4, .2, GOLD)


def p_city(x, y):  # mainland blocks
    return box(x - 4, y - 4, 0, 3.6, 3.6, 7, NAVY) + box(x + .4, y - 4, 0, 3.6, 3.6, 4.4, CREAM) + box(x - 4, y + .4, 0, 3.6, 3.6, 3, WHITE) + box(x + .4, y + .4, 0, 3.6, 3.6, 5.6, RED)


def p_island(x, y):  # offshore
    return cyl(x, y, 0, 4.2, .6, ('#bfe3ff', '#6aa0ff', '#22355a')) + cyl(x, y, .6, 2.6, .8, ('#ffe7a3', '#e7b84c', '#b07d18')) + box(x - .3, y - .3, 1.4, .6, .6, 4.4, ('#8a5a2b', '#6b4420', '#4a2e14')) + cyl(x, y, 5.8, 2.2, .5, GREEN)


def p_card(x, y):  # licence / trade licence card
    return box(x - 4, y - 2.6, 0, 8, 5.2, .6, WHITE) + box(x - 3.4, y - 2, .6, 3, 1, .2, RED) + box(x - 3.4, y - .4, .6, 6, .5, .2, GREY) + box(x - 3.4, y + .8, .6, 4.4, .5, .2, GREY) + cyl(x + 2.6, y + 1.4, .6, .8, .3, GOLD)


def p_closed(x, y):  # liquidation: a sealed box
    return box(x - 3.4, y - 3.4, 0, 6.8, 6.8, 4.6, CREAM) + box(x - 3.4, y - .5, 4.6, 6.8, 1, .2, RED) + box(x - .5, y - 3.4, 4.6, 1, 6.8, .2, RED)


def p_badge(x, y):  # trademark / IP seal
    return cyl(x, y, 0, 3.4, .9, GOLD) + cyl(x, y, .9, 2.4, .3, RED) + '<g transform="%s">%s</g>' % (top_tf(1.25), text('®', x, y + .9, 2.8, '#fff', 800, 'middle'))


def p_magnifier(x, y):  # audit
    cx, cy = P(x, y, 4)
    return box(x + 1, y + 1, 0, 1, 1, 3, DARK) + '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#e9f2ff" fill-opacity=".75" stroke="#2a2226" stroke-width="7"/><circle cx="%.1f" cy="%.1f" r="%.1f" fill="#fff" opacity=".7"/>' % (cx, cy, 2.6 * S, cx - 7, cy - 7, .6 * S)


def p_receipt(x, y):  # VAT / invoices
    return box(x - 2.4, y - 3.4, 0, 4.8, 6.8, .4, WHITE) + ''.join(box(x - 1.8, y - 2.6 + k * 1.3, .4, 3.4 - (k % 2) * 1.2, .4, .15, GREY) for k in range(5)) + box(x - 1.8, y + 2.2, .4, 3.6, .7, .25, RED)


def p_safe(x, y):  # deposit / vault
    return box(x - 3.4, y - 3.4, 0, 6.8, 6.8, 6, GREY) + cyl(x - 1, y + 3.5, 3, 1.2, .3, DARK) + box(x + 1.6, y + 3.4, 1, .5, .3, 4, DARK)


def p_pie(x, y):  # funds / portfolio
    cx, cy = P(x, y, 1.6)
    return cyl(x, y, 0, 3.6, 1.6, NAVY) + '<path d="M%.1f %.1f L%.1f %.1f A%.1f %.1f 0 0 1 %.1f %.1f Z" fill="#EB2433"/>' % (cx, cy, cx, cy - 3.6 * S * .7, 3.6 * S * 1.22, 3.6 * S * .7, cx + 3.6 * S * 1.22, cy)


def p_umbrella(x, y):  # insurance
    a = P(x, y, 7)
    return box(x - .2, y - .2, 0, .4, .4, 7, DARK) + '<path d="M%.1f %.1f q%.1f -%.1f %.1f 0 z" fill="#EB2433"/>' % (a[0] - 34, a[1] + 8, 34, 34, 68)


def p_bubbles(x, y):  # translation
    return box(x - 4, y - 2, 2, 5, 3.4, 2.6, WHITE) + box(x, y - 1, 4.4, 4.4, 3, 2.4, RED) + '<g transform="%s">%s</g>' % (front_tf(y + 1.4, 4.6), text('A', x - 1.5, 1.8, 1.8, '#9E0C17', 800, 'middle'))


def p_gavel(x, y):  # legal
    return box(x - 3, y - 3, 0, 6, 6, .8, ('#8a5a2b', '#6b4420', '#4a2e14')) + box(x - 3.2, y - 1, 2.4, 4.4, 2, 2, ('#a8743f', '#7c5226', '#563718')) + box(x + .6, y - .3, 3.2, 4, .6, .6, ('#a8743f', '#7c5226', '#563718'))


def p_car(x, y):  # driving
    return box(x - 4, y - 2, .8, 8, 4, 2, RED) + box(x - 2.2, y - 1.8, 2.8, 4.2, 3.6, 1.6, WHITE) + ''.join(cyl(x + a, y + b, 0, .9, .8, DARK) for a, b in [(-2.6, 2.1), (2.6, 2.1)])


def p_bag(x, y):  # e-commerce / e-trader
    return box(x - 3, y - 2, 0, 6, 4, 5, RED) + box(x - 1.6, y - .2, 5, .4, .4, 1.6, DARK) + box(x + 1.2, y - .2, 5, .4, .4, 1.6, DARK) + box(x - 1.6, y - .2, 6.6, 3.2, .4, .4, DARK)


def p_mic(x, y):  # podcast / media
    return cyl(x, y, 0, 2.2, .5, DARK) + box(x - .25, y - .25, .5, .5, .5, 3, GREY) + cyl(x, y, 3.5, 1.4, 3.2, DARK) + cyl(x, y, 6.7, 1.4, .1, GREY)


def p_police(x, y):  # police clearance
    return cyl(x, y, 0, 3.2, 1, NAVY) + '<g transform="%s">%s</g>' % (top_tf(1.05), text('★', x, y + 1, 3.6, '#e7b84c', 800, 'middle'))


def p_box(x, y):  # customs / logistics
    return box(x - 3, y - 3, 0, 6, 6, 4.4, ('#f2c48d', '#d79a55', '#a86b2b')) + box(x - .6, y - 3, 4.4, 1.2, 6, .1, ('#fbe3c2', '#e9c08b', '#c4914f'))


PROPS = {'cap': p_cap, 'trophy': p_trophy, 'palette': p_palette, 'flask': p_flask, 'bulb': p_bulb, 'heart': p_heart, 'camera': p_camera, 'coins': p_coins,
         'house': p_house, 'laptop': p_laptop, 'megaphone': p_megaphone, 'stamp': p_stamp, 'gear': p_gear, 'anchor': p_anchor, 'plane': p_plane,
         'calendar': p_calendar, 'key': p_key, 'shield': p_shield, 'docs': p_docs, 'globe': p_globe, 'brief': p_brief, 'people': p_people,
         'chart': p_chart, 'clock': p_clock, 'idcard': p_idcard,
         'gate': p_gate, 'city': p_city, 'island': p_island, 'card': p_card, 'closed': p_closed, 'badge': p_badge, 'magnifier': p_magnifier, 'receipt': p_receipt,
         'safe': p_safe, 'pie': p_pie, 'umbrella': p_umbrella, 'bubbles': p_bubbles, 'gavel': p_gavel, 'car': p_car, 'bag': p_bag, 'mic': p_mic, 'police': p_police, 'box': p_box}
TOPIC = [  # (pattern, prop) - a page collects the props of every topic it matches, in this order (most specific first)
    (r'things-to-do', 'camera'), (r'plan-your-trip', 'calendar'), (r'travel-guide', 'plane'),
    (r'free-zone|freezone', 'gate'), (r'mainland|unified-licen|industrial-areas', 'city'), (r'offshore', 'island'), (r'liquidat|cancel', 'closed'),
    (r'trademark|intellectual|copyright|patent', 'badge'), (r'audit|ubo|beneficial', 'magnifier'), (r'vat|excise|invoice', 'receipt'),
    (r'deposit', 'safe'), (r'fund|portfolio|public-invest', 'pie'), (r'insurance|iloe', 'umbrella'), (r'translat|language', 'bubbles'),
    (r'legal|court|notary|poa|will|regulation|legislation|law', 'gavel'), (r'driving|car|rta|salik', 'car'), (r'e-trader|ecommerce|e-commerce|retail', 'bag'),
    (r'podcast', 'mic'), (r'police|clearance|good-conduct', 'police'), (r'customs|logistic|import|export|trade-logistics', 'box'),
    (r'trade-licen|licence-renew|license-renew|license-amend|establishment-card|instant-licen', 'card'),
    (r'student|graduat|universit|educat|school', 'cap'), (r'athlet|sport|outstanding|top-grad|award', 'trophy'), (r'artist|design|creative|cultural|palette', 'palette'),
    (r'scien|research|medical|health|lab', 'flask'), (r'innovat|invent|entrepreneur|idea|startup', 'bulb'),
    (r'humanitar|frontline|newborn|famil|dependent|parent|child|spouse|maid|domestic', 'heart'), (r'influencer|content|podcast|photo', 'camera'),
    (r'invest|fund|deposit|tax|cost|fee|salary|bank|financ|price', 'coins'), (r'propert|real-estate|freehold|mortgage|dld|ejari|hiba|valuation', 'house'),
    (r'website|virtual|digital|remote|freelanc|tech|online|e-trader', 'laptop'), (r'marketing|media|advert', 'megaphone'),
    (r'attest|pro-|government|approval|amer|notar|mofa|embassy|stamp|legaliz', 'stamp'), (r'industr|manufactur|amendment|factory', 'gear'),
    (r'offshore|ras-al-khaimah|rak-golden|marit|seaport', 'anchor'), (r'travel|tourist|transit|entry|flight|visit|saudi|outpass', 'plane'),
    (r'renew|expir|validity|retire|deadline|calendar', 'calendar'), (r'licen|ownership|trustee|title', 'key'), (r'complian|aml|ubo|esr|insurance|audit|protect', 'shield'),
    (r'document|contract|legal|translat|certificate|degree|moa', 'docs'), (r'foreign|international|nationalit|abroad|global|why', 'globe'),
    (r'job|employ|labor|labour|work|career|hr-|corporate|company|business', 'brief'), (r'team|partner|sponsor|referral|local-|investor-and', 'people'),
    (r'account|vat|ctax|corporate-tax|chart|growth', 'chart'), (r'process|fast|time|instant|quick|status', 'clock'), (r'emirates-id|establishment-card|biometric|id-', 'idcard'),
]
BASE_PROP = {'gold': 'trophy', 'passport': 'plane', 'brief': 'brief', 'doc': 'stamp', 'chart': 'coins', 'house': 'key', 'globe': 'plane', 'shield': 'docs',
             'scales': 'docs', 'id': 'calendar', 'tower': 'key', 'bank': 'coins', 'calc': 'coins', 'team': 'people', 'book': 'docs', 'gift': 'people'}


def props_for(path, kind):
    import hashlib
    p = path.lower()
    picked = []
    for rx, pr in TOPIC:
        if re.search(rx, p) and pr not in picked:
            picked.append(pr)
    h = int(hashlib.md5(p.encode()).hexdigest(), 16)
    topical = bool(picked)
    same = {'house': 'house', 'chart': 'chart', 'shield': 'shield', 'doc': 'docs', 'globe': 'globe', 'brief': 'brief', 'id': 'idcard', 'calc': 'coins', 'bank': 'coins'}.get(kind)
    if same in picked and len(picked) > 1:
        picked.remove(same)
        picked.append(same)
    pool = [k for k in PROPS if k not in picked]
    while len(picked) < 2:
        k = pool[h % len(pool)]
        pool.remove(k)
        picked.append(k)
        h //= 7
    if len(picked) > 2:  # the most specific two: first match, and one more chosen by the page
        picked = [picked[0], picked[1 + h % (len(picked) - 1)]]
    return picked, topical


PROP_LABEL = {'cap': 'Study & graduate', 'trophy': 'Top achievers', 'palette': 'Creative talent', 'flask': 'Science & research', 'bulb': 'Ideas to business',
    'heart': 'Family first', 'camera': 'Content creators', 'coins': 'Clear fees', 'house': 'Property ready', 'laptop': 'Fully online', 'megaphone': 'Brand reach',
    'stamp': 'Officially stamped', 'gear': 'Built to run', 'anchor': 'Offshore ready', 'plane': 'Travel ready', 'calendar': 'Renewed on time', 'key': 'Keys handed over',
    'shield': 'Compliant', 'docs': 'Papers in order', 'globe': 'Worldwide', 'brief': 'Business ready', 'people': 'Expert team', 'chart': 'Numbers in order',
    'clock': 'Fast processing', 'idcard': 'ID ready', 'gate': '45+ free zones', 'city': 'Mainland licence', 'island': 'Asset holding', 'card': 'Licence issued',
    'closed': 'Closed properly', 'badge': 'Brand protected', 'magnifier': 'Audit ready', 'receipt': 'VAT filed', 'safe': 'Funds secured', 'pie': 'Portfolio view',
    'umbrella': 'Covered', 'bubbles': 'Certified translation', 'gavel': 'Legally sound', 'car': 'On the road', 'bag': 'Sell online', 'mic': 'Listen & learn',
    'police': 'Clearance issued', 'box': 'Customs cleared'}
ACR = {'uae': 'UAE', 'vat': 'VAT', 'fta': 'FTA', 'pro': 'PRO', 'dld': 'DLD', 'rera': 'RERA', 'aml': 'AML', 'ubo': 'UBO', 'esr': 'ESR', 'rak': 'RAK', 'mofa': 'MOFA', 'mea': 'MEA',
       'poa': 'POA', 'iloe': 'ILOE', 'moa': 'MoA', 'id': 'ID', 'hr': 'HR', 'it': 'IT', 'ict': 'ICT', 'noc': 'NOC', 'e-trader': 'e-Trader'}


def short_title(path):
    stop = {'uae', 'dubai', 'in', 'the', 'for', 'and', 'of', 'a', 'to', 'your', 'how', 'services', 'service', 'guide', 'complete', '2025', '2026', 'what', 'is', 'you', 'need',
            'know', 'everything', 'about', 'with', 'on', 'can', 'i', 'by', 'de', 'assistance', 'step', 'tips', 'an', 'are', 'do', 'get', 'it', 'if', 'buy', 'through'}
    w = [x for x in path.strip('/').split('/')[-1].split('-') if x and x not in stop]
    out = ''
    for x in w:
        t = ACR.get(x, x)
        if len((out + ' ' + t).strip()) > 24:
            break
        out = (out + ' ' + t).strip()
    out = out.replace('golden visa', 'Golden Visa')
    return (out[:1].upper() + out[1:]) if out else 'Brightlink'


OBJECTS = {'calc': o_calc, 'gold': o_gold, 'passport': o_passport, 'globe': o_globe, 'tower': o_tower, 'book': o_book, 'bank': o_bank,
           'doc': o_doc, 'scales': o_scales, 'house': o_house, 'chart': o_chart, 'id': o_id, 'shield': o_shield, 'brief': o_brief,
           'team': o_team, 'gift': o_gift, 'hub': o_hub, 'cargo': o_cargo, 'factory': o_factory, 'skyscraper': o_skyscraper, 'cpu': o_chip}

FLOAT = {  # small parts that float in front (label, icon kind)
    'calc': [('AED', 'Fees in a minute'), ('tick', 'Written quote')], 'gold': [('star', '10-year residence'), ('tick', 'Approved')],
    'passport': [('plane', 'Entry permit'), ('tick', 'Visa issued')], 'globe': [('plane', 'Direct flights'), ('pin', 'Dubai')],
    'tower': [('pin', 'Business Bay'), ('star', '100% ownership')], 'book': [('tick', 'Plain English'), ('star', 'A–Z terms')],
    'bank': [('tick', 'Account opened'), ('AED', 'Business & personal')], 'doc': [('tick', 'Attested'), ('star', 'Accepted in the UAE')],
    'scales': [('tick', 'Compliant'), ('doc', 'Official sources')], 'house': [('key', 'Title deed'), ('tick', 'DLD registered')],
    'chart': [('tick', 'Filed on time'), ('AED', 'Tax planned')], 'id': [('tick', 'Biometrics done'), ('star', 'Same-day options')],
    'shield': [('tick', 'Compliant'), ('doc', 'Records kept')], 'brief': [('tick', 'Licence issued'), ('star', 'Mainland & free zone')],
    'team': [('star', '4.8 on Google'), ('tick', 'Licensed experts')],
    'hub': [('pin', 'Dubai commercial hub'), ('tick', '14 industries')], 'cargo': [('pin', 'Source · Move · Sell'), ('tick', 'Customs ready')],
    'factory': [('tick', 'Raw materials → products'), ('star', 'Export ready')], 'skyscraper': [('key', 'Plan · Build · Deliver'), ('tick', 'Approvals mapped')],
    'cpu': [('tick', 'Cloud, AI & software'), ('star', 'Scale from Dubai')], 'gift': [('star', 'Written terms'), ('tick', 'Partner dashboard')],
}

RULES = [  # first match wins
    (r'industries/construction', 'skyscraper'), (r'industries/manufacturing', 'factory'), (r'industries/trade', 'cargo'), (r'industries/technology', 'cpu'), (r'industries/healthcare', 'shield'), (r'industries/finance', 'gold'), (r'industries/design-media', 'globe'), (r'industries/retail', 'gift'), (r'^/?industries/?$', 'hub'), (r'top-business-sectors', 'hub'),
    (r'referral', 'gift'), (r'driving-licence', 'id'), (r'visa-guide', 'passport'), (r'places-to-stay', 'house'), (r'useful-uae-apps', 'id'), (r'practical-information', 'passport'), (r'public-transport', 'globe'), (r'golden-visa-cost', 'gold'), (r'calculator|cost|fee|price', 'calc'), (r'glossary|faq|dictionary', 'book'),
    (r'success|review|team|testimonial', 'team'), (r'regulation|legislation|law|legal-compliance|court|notary|poa|will', 'scales'),
    (r'golden', 'gold'), (r'bank|deposit|nominee', 'bank'), (r'dld|property|ejari|real-estate|mortgage|valuation|freehold|hiba|rera', 'house'),
    (r'attest|mofa|mea|certificate|translation|degree|document|moa|typing', 'doc'),
    (r'aml|ubo|esr|compliance|audit|intellectual|trademark', 'shield'),
    (r'tax|vat|trc|account|bookkeep|payroll|financ|invest-in|how-to-invest|investment', 'chart'),
    (r'emirates-id|medical|insurance|health|biometric', 'id'),
    (r'travel|tourist|why-dubai|live-and-work|transit|saudi|explore|neighbourhood|relocat', 'globe'),
    (r'visa|passport|residence|status|sponsor|family|spouse|child|parent|newborn|maid|domestic|student|freelanc|labor|employment|permit|immigration|amer|police|nationality', 'passport'),
    (r'free-zone|freezone|mainland|offshore|company|licen|business|setup|establishment|pro-|government|approval|hr-|website|media|industr|virtual-office|liquidation|sitemap|category', 'brief'),
]


def kind_for(path):
    p = path.lower()
    for rx, k in RULES:
        if re.search(rx, p):
            return k
    return 'tower'


ICON = {'tick': '<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'star': '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
        'plane': '<path d="M21 15.5 13 11V5.5a1.5 1.5 0 0 0-3 0V11l-8 4.5V17l8-2.5v4l-2 1.5V21l3.5-1 3.5 1v-1l-2-1.5v-4l8 2.5z"/>',
        'pin': '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
        'key': '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>', 'doc': '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>'}


def hero3d(path):
    k = kind_for(path)
    pr, topical = props_for(path, k)
    import hashlib
    hv = int(hashlib.md5(path.lower().encode()).hexdigest()[:8], 16)
    sc = lambda svg, f, dx, dy, cls: '<g class="%s" transform="translate(%.1f %.1f) scale(%.2f) translate(-260 -250)">%s</g>' % (cls, 260 + dx, 250 + dy, f, svg)
    # every page: its own topic object is the big centre piece; the service family and a second topic object sit beside it.
    # the side the family object takes and the sizes change per page too.
    left = hv % 2 == 0
    fam = sc(OBJECTS[k](), .38 + (hv % 5) * .02, -152 if left else 152, 70, 'h3-prop h3-pa')
    two = sc(PROPS[pr[1]](0, 0), 1.35 + (hv % 3) * .1, 156 if left else -156, 66, 'h3-prop h3-pb')
    body = fam + sc(PROPS[pr[0]](0, 0), 2.3 + (hv % 4) * .1, 0, 34, 'h3-main') + two
    svg = ('<svg class="h3-svg" viewBox="0 -64 520 504" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>'
           '<radialGradient id="h3g"><stop offset="0" stop-color="#EB2433" stop-opacity=".30"/><stop offset=".6" stop-color="#EB2433" stop-opacity=".08"/><stop offset="1" stop-color="#EB2433" stop-opacity="0"/></radialGradient>'
           '<radialGradient id="h3sphere" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff8c95"/><stop offset=".5" stop-color="#EB2433"/><stop offset="1" stop-color="#6e0610"/></radialGradient>'
           '<radialGradient id="h3shine" cx=".4" cy=".35" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
           '<filter id="h3sh" x="-20%%" y="-20%%" width="140%%" height="150%%"><feDropShadow dx="0" dy="18" stdDeviation="14" flood-color="#5a0a12" flood-opacity=".28"/></filter></defs>'
           '<g class="h3-plat">%s</g><g class="h3-obj" filter="url(#h3sh)">%s</g></svg>') % (platform(), body)
    chips = ''.join('<span class="h3-chip h3-c%d"><i><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg></i>%s</span>' % (
        i, ICON.get(ic, '') if ic != 'AED' else '', ('<b>AED</b>' if ic == 'AED' else '') + label) for i, (ic, label) in enumerate([(FLOAT.get(k, [('tick', '')])[0][0], short_title(path)), ('tick', PROP_LABEL.get(pr[0], 'Done right'))]))
    return '<div class="h3d h3-%s" aria-hidden="true"><div class="h3-stage"><div class="h3-tilt">%s</div>%s<i class="h3-spark s1"></i><i class="h3-spark s2"></i><i class="h3-spark s3"></i></div></div>' % (k, svg, chips)


if __name__ == '__main__':
    import sys
    out = ['<html><body style="background:#fff;display:flex;flex-wrap:wrap;gap:10px">']
    for k in OBJECTS:
        out.append('<div style="width:520px;border:1px solid #eee"><p>%s</p>%s</div>' % (k, hero3d('/x-%s/' % {'calc': 'calculator', 'gold': 'golden', 'passport': 'visa', 'globe': 'travel', 'tower': 'zz', 'book': 'glossary', 'bank': 'bank', 'doc': 'attest', 'scales': 'regulation', 'house': 'property', 'chart': 'tax', 'id': 'emirates-id', 'shield': 'aml', 'brief': 'business', 'team': 'team', 'gift': 'referral'}[k]).replace('class="h3-svg"', 'width="520" class="h3-svg"')))
    out.append('</body></html>')
    open(sys.argv[1], 'w').write(''.join(out))
