"""WordPress (Gutenberg + Kadence) content -> clean HTML in the new Brightlink design.

Every Kadence row becomes a section of the page; info boxes become cards, accordions the FAQ style,
buttons the red pill buttons, icon lists check lists, tables and pictures the template's look.
Classes used here are styled by public/blc/blc.css."""
import html as H
import re
from html.parser import HTMLParser

from icons import pick, svg

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
SITE = 'https://brightlinkconsulting.ae'


class Node:
    __slots__ = ('tag', 'attrs', 'kids', 'parent')

    def __init__(self, tag, attrs=None, parent=None):
        self.tag = tag
        self.attrs = dict(attrs or {})
        self.kids = []
        self.parent = parent

    def cls(self):
        return self.attrs.get('class', '') or ''

    def has(self, c):
        return c in self.cls().split()

    def find_all(self, pred):
        out = []
        for k in self.kids:
            if isinstance(k, Node):
                if pred(k):
                    out.append(k)
                out.extend(k.find_all(pred))
        return out

    def find(self, pred):
        for k in self.kids:
            if isinstance(k, Node):
                if pred(k):
                    return k
                r = k.find(pred)
                if r is not None:
                    return r
        return None

    def text(self):
        out = []
        for k in self.kids:
            out.append(k.text() if isinstance(k, Node) else k)
        return ''.join(out)


class Builder(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node('root')
        self.cur = self.root

    def handle_starttag(self, tag, attrs):
        n = Node(tag, [(k, v or '') for k, v in attrs], self.cur)
        self.cur.kids.append(n)
        if tag not in VOID:
            self.cur = n

    def handle_startendtag(self, tag, attrs):
        self.cur.kids.append(Node(tag, [(k, v or '') for k, v in attrs], self.cur))

    def handle_endtag(self, tag):
        n = self.cur
        while n is not None and n.tag != tag:
            n = n.parent
        if n is not None and n.parent is not None:
            self.cur = n.parent

    def handle_data(self, data):
        self.cur.kids.append(data)


def parse(s):
    b = Builder()
    b.feed(s)
    b.close()
    return b.root


def esc(s):
    return H.escape(s, quote=False)


def attr(s):
    return H.escape(s, quote=True)


def local_url(u):
    """links of the old site become addresses of this website; pictures the saved copies"""
    if not u:
        return u
    u = u.strip()
    for host in ('https://brightlinkconsulting.ae', 'http://brightlinkconsulting.ae', 'https://www.brightlinkconsulting.ae', 'http://www.brightlinkconsulting.ae'):
        if u.startswith(host):
            rest = u[len(host):] or '/'
            return rest
    return u


def clean_text(s):
    return re.sub(r'\s+', ' ', s)


INLINE = {'a', 'strong', 'b', 'em', 'i', 'u', 'br', 'span', 'mark', 'sub', 'sup', 'code', 'small', 'abbr', 's'}


def inline_html(n):
    """inner HTML of a text block: only simple formatting and links"""
    out = []
    for k in n.kids:
        if not isinstance(k, Node):
            out.append(esc(k))
            continue
        t = k.tag
        if t in ('svg', 'style', 'script', 'noscript', 'img', 'button'):
            continue
        if t == 'br':
            out.append('<br>')
        elif t == 'a':
            href = local_url(k.attrs.get('href', ''))
            inner = inline_html(k)
            if not inner.strip():
                continue
            ext = href.startswith('http')
            out.append('<a href="%s"%s>%s</a>' % (attr(href), ' target="_blank" rel="noopener"' if ext else '', inner))
        elif t in ('strong', 'b'):
            out.append('<strong>%s</strong>' % inline_html(k))
        elif t in ('em', 'i'):
            out.append('<em>%s</em>' % inline_html(k))
        elif t == 'mark' or 'kt-highlight' in k.cls() or 'has-inline-color' in k.cls():
            out.append('<mark>%s</mark>' % inline_html(k))
        elif t in ('sub', 'sup', 'code', 'small', 's', 'u'):
            out.append('<%s>%s</%s>' % (t, inline_html(k), t))
        else:
            out.append(inline_html(k))
    return ''.join(out)


def img_html(n, cls='blc-img'):
    src = n.attrs.get('src') or n.attrs.get('data-src') or ''
    if src.startswith('data:'):
        src = n.attrs.get('data-src') or n.attrs.get('data-lazy-src') or ''
    src = local_url(src)
    if not src:
        return ''
    alt = n.attrs.get('alt', '')
    w = n.attrs.get('width')
    h = n.attrs.get('height')
    wh = (' width="%s" height="%s"' % (attr(w), attr(h))) if (w and h and w.isdigit() and h.isdigit()) else ''
    return '<img class="%s" src="%s" alt="%s"%s loading="lazy" decoding="async">' % (cls, attr(src), attr(alt), wh)


class Ctx:
    def __init__(self):
        self.faq = []  # (question, answer html) for the FAQ structured data
        self.headings = []  # (id, text) for the table of contents
        self.ids = set()


def slugify(t):
    s = re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')[:60] or 'section'
    return s


def heading(n, ctx, demote=False):
    lvl = int(n.tag[1]) if n.tag in ('h1', 'h2', 'h3', 'h4', 'h5', 'h6') else 3
    if demote and lvl == 1:
        lvl = 2
    inner = inline_html(n).strip()
    if not inner:
        return ''
    txt = clean_text(H.unescape(re.sub('<[^>]+>', '', inner))).strip()
    hid = ''
    if lvl == 2:
        base = slugify(txt)
        i = base
        k = 2
        while i in ctx.ids:
            i = '%s-%d' % (base, k)
            k += 1
        ctx.ids.add(i)
        ctx.headings.append((i, txt))
        hid = ' id="%s"' % i
    return '<h%d%s>%s</h%d>' % (lvl, hid, inner, lvl)


def render_children(n, ctx, demote=True):
    return ''.join(render(k, ctx, demote) for k in n.kids)


def is_block(n, c):
    return isinstance(n, Node) and c in n.cls()


ANCHOR_SKIP = re.compile(r'^(kt-|kb-|wp-|kadence|elementor|block-|uagb|ti-)')


def anchor(n):
    i = n.attrs.get('id', '') if isinstance(n, Node) else ''
    if i and not ANCHOR_SKIP.match(i) and len(i) < 80:
        return '<span class="blc-anchor" id="%s"></span>' % attr(i)
    return ''


def render(n, ctx, demote=True):
    a = anchor(n)
    if a:
        return a + render_inner(n, ctx, demote)
    return render_inner(n, ctx, demote)


def render_inner(n, ctx, demote=True):
    if not isinstance(n, Node):
        t = n.strip()
        return ('<p>%s</p>' % esc(clean_text(t))) if t and n.parent is not None and n.parent.tag == 'root' else (esc(n) if t else '')
    t = n.tag
    c = n.cls()
    if t == 'ul' and ('kb-gallery' in c or 'splide__list' in c) and n.find(lambda x: x.tag == 'img') is not None:
        imgs = n.find_all(lambda x: x.tag == 'img')
        logos = 'carousel' in c or all(int(i.attrs.get('width') or 0) <= 640 for i in imgs)
        if logos:
            cells = ''.join('<span class="blc-logo-i">%s</span>' % img_html(i, 'blc-logo-img').replace(' loading="lazy"', '') for i in imgs)
            return '<div class="blc-logos" aria-label="Partners"><div class="blc-logos-track">%s%s</div></div>' % (cells, cells.replace('<span class="blc-logo-i">', '<span class="blc-logo-i" aria-hidden="true">'))
        return '<div class="blc-gallery">%s</div>' % ''.join('<figure class="blc-gal-i">%s</figure>' % img_html(i, 'blc-img') for i in imgs)
    if t in ('style', 'script', 'noscript', 'svg', 'form', 'input', 'select', 'textarea', 'button', 'iframe', 'link', 'meta'):
        if t == 'iframe':
            src = n.attrs.get('src') or n.attrs.get('data-src') or ''
            if 'youtube' in src or 'vimeo' in src or 'google.com/maps' in src:
                return '<div class="blc-embed"><iframe src="%s" loading="lazy" allowfullscreen title="%s"></iframe></div>' % (attr(src), attr(n.attrs.get('title', 'Video')))
        return ''
    # reviews widget of the old site (Trustindex): the new design has its own reviews
    if 'ti-widget' in c or 'ti-review' in c:
        return ''
    if 'kb-row-layout-bottom-sep' in c or 'kb-row-layout-top-sep' in c or 'kt-row-layout-overlay' in c or 'kb-blocks-bg-slider' in c:
        return ''
    if 'wp-block-kadence-spacer' in c or 'wp-block-separator' in c:
        return '<hr class="blc-hr">' if 'separator' in c else ''
    if 'wp-block-rank-math-toc-block' in c or 'kb-table-of-content' in c or 'wp-block-kadence-tableofcontents' in c:
        return ''
    if 'wp-block-kadence-posts' in c or 'wp-block-kadence-postgrid' in c or 'wp-block-categories' in c or 'wp-block-typeform' in c or 'kadence-advanced-form' in c or 'wp-block-kadence-form' in c:
        return ''
    if t in ('h1', 'h2', 'h3', 'h4', 'h5', 'h6'):
        return heading(n, ctx, demote)
    if t == 'p':
        inner = inline_html(n).strip()
        if not inner or inner in ('&nbsp;',):
            return ''
        cl = ' class="blc-c"' if 'has-text-align-center' in c else ''
        return '<p%s>%s</p>' % (cl, inner)
    if t in ('ul', 'ol'):
        if 'kt-svg-icon-list' in c or 'wp-block-kadence-iconlist' in c:
            items = n.find_all(lambda x: x.tag == 'li')
            return '<ul class="blc-check">%s</ul>' % ''.join('<li>%s</li>' % inline_html(li).strip() for li in items if inline_html(li).strip())
        lis = []
        for li in n.kids:
            if isinstance(li, Node) and li.tag == 'li':
                sub = ''.join(render(k, ctx, demote) for k in li.kids if isinstance(k, Node) and k.tag in ('ul', 'ol'))
                txt = inline_html(Node('x', None) if False else li).strip()
                txt = re.sub(r'<(ul|ol)>.*$', '', txt, flags=re.S)
                lis.append('<li>%s%s</li>' % (txt, sub))
        return '<%s class="blc-list">%s</%s>' % (t, ''.join(lis), t) if lis else ''
    if t == 'table':
        rows = []
        for tr in n.find_all(lambda x: x.tag == 'tr'):
            cells = []
            for td in tr.kids:
                if isinstance(td, Node) and td.tag in ('td', 'th'):
                    span = ''.join(' %s="%s"' % (a, attr(td.attrs[a])) for a in ('colspan', 'rowspan') if td.attrs.get(a))
                    cells.append('<%s%s>%s</%s>' % (td.tag, span, inline_html(td).strip(), td.tag))
            if cells:
                rows.append('<tr>%s</tr>' % ''.join(cells))
        return '<div class="blc-table"><table>%s</table></div>' % ''.join(rows) if rows else ''
    if t == 'blockquote' or 'wp-block-pullquote' in c:
        return '<blockquote class="blc-quote">%s</blockquote>' % render_children(n, ctx, demote)
    if t == 'img':
        return img_html(n)
    if t == 'figure':
        im = n.find(lambda x: x.tag == 'img')
        tb = n.find(lambda x: x.tag == 'table')
        if tb is not None:
            return render(tb, ctx, demote)
        if im is not None:
            cap = n.find(lambda x: x.tag == 'figcaption')
            a = n.find(lambda x: x.tag == 'a')
            body = img_html(im)
            if a is not None and a.attrs.get('href') and not re.search(r'\.(jpe?g|png|webp|gif)$', a.attrs.get('href', '')):
                body = '<a href="%s">%s</a>' % (attr(local_url(a.attrs['href'])), body)
            return '<figure class="blc-fig">%s%s</figure>' % (body, ('<figcaption>%s</figcaption>' % inline_html(cap)) if cap is not None else '')
        return render_children(n, ctx, demote)
    if t == 'pre' or 'wp-block-code' in c:
        return '<pre class="blc-pre">%s</pre>' % esc(n.text())
    # Kadence blocks
    if 'wp-block-kadence-accordion' in c:
        items = []
        for pane in n.find_all(lambda x: 'wp-block-kadence-pane' in x.cls()):
            ttl = pane.find(lambda x: 'kt-blocks-accordion-title' in x.cls() and 'wrap' not in x.cls())
            pnl = pane.find(lambda x: 'kt-accordion-panel-inner' in x.cls())
            q = clean_text(ttl.text()).strip() if ttl is not None else ''
            a = render_children(pnl, ctx, demote) if pnl is not None else ''
            if q:
                ctx.faq.append((q, re.sub('<[^>]+>', ' ', a)))
                items.append('<details class="blc-acc"><summary>%s</summary><div class="blc-acc-b">%s</div></details>' % (esc(q), a))
        return '<div class="blc-accs">%s</div>' % ''.join(items) if items else ''
    if 'wp-block-kadence-tabs' in c:
        titles = [clean_text(x.text()).strip() for x in n.find_all(lambda x: 'kt-title-text' in x.cls())]
        panes = [x for x in n.find_all(lambda x: 'wp-block-kadence-tab' in x.cls().split() or 'kt-tab-inner-content' in x.cls()) if 'wp-block-kadence-tab' in x.cls().split()]
        out = []
        for i, p in enumerate(panes):
            ttl = titles[i] if i < len(titles) else ''
            out.append('<div class="blc-tab"%s>%s%s</div>' % ('', ('<h3 class="blc-tab-t">%s</h3>' % esc(ttl)) if ttl else '', render_children(p, ctx, demote)))
        return '<div class="blc-tabs">%s</div>' % ''.join(out)
    if 'wp-block-kadence-infobox' in c:
        im = n.find(lambda x: x.tag == 'img')
        num = n.find(lambda x: 'kt-blocks-info-box-number' in x.cls())
        ttl = n.find(lambda x: 'kt-blocks-info-box-title' in x.cls())
        txt = n.find(lambda x: 'kt-blocks-info-box-text' in x.cls())
        btn = n.find(lambda x: 'kt-blocks-info-box-learnmore' in x.cls())
        link = n.find(lambda x: x.tag == 'a' and x.attrs.get('href'))
        href = local_url(link.attrs['href']) if link is not None else ''
        parts = []
        src = (im.attrs.get('src') or im.attrs.get('data-src') or '') if im is not None else ''
        photo = bool(src) and re.search(r'\.(jpe?g|webp|avif)(\?|$)', src, re.I) and 'icon' not in src.lower()
        label = (clean_text(ttl.text()) if ttl is not None else '') + ' ' + (clean_text(txt.text()) if txt is not None else '')
        if photo:
            parts.append('<div class="blc-card-m">%s</div>' % img_html(im, 'blc-card-i'))
        elif num is not None and clean_text(num.text()).strip():
            parts.append('<div class="blc-card-n">%s</div>' % esc(clean_text(num.text()).strip()))
        else:
            parts.append('<div class="blc-card-ic">%s</div>' % svg(pick(label)))
        if ttl is not None and clean_text(ttl.text()).strip():
            parts.append('<h3>%s</h3>' % inline_html(ttl).strip())
        if txt is not None:
            parts.append('<p>%s</p>' % inline_html(txt).strip())
        if href:
            label = clean_text(btn.text()).strip() if btn is not None else ''
            label = (label or 'Learn more').rstrip(' →>»')
            parts.append('<a class="blc-more" href="%s">%s →</a>' % (attr(href), esc(label)))
        return '<div class="blc-card">%s</div><!--/card-->' % ''.join(parts)
    if 'wp-block-kadence-advancedbtn' in c:
        btns = []
        for i, a in enumerate(n.find_all(lambda x: x.tag == 'a')):
            label = clean_text(a.text()).strip()
            if not label:
                continue
            href = local_url(a.attrs.get('href', '#'))
            wa = 'wa.me' in href or 'whatsapp' in href
            btns.append('<a class="blc-btn%s" href="%s"%s>%s</a>' % (' blc-btn-2' if i else (' blc-btn-wa' if wa else ''), attr(href), ' target="_blank" rel="noopener"' if href.startswith('http') else '', esc(label)))
        return '<div class="blc-btns">%s</div>' % ''.join(btns) if btns else ''
    if 'wp-block-kadence-countup' in c:
        num = clean_text(n.text()).strip()
        return '<div class="blc-stat">%s</div>' % esc(num) if num else ''
    if 'wp-block-kadence-advancedheading' in c or 'kt-adv-heading' in c:
        if t in ('h1', 'h2', 'h3', 'h4', 'h5', 'h6'):
            return heading(n, ctx, demote)
        inner = inline_html(n).strip()
        return '<p class="blc-lead">%s</p>' % inner if inner else ''
    if 'wp-block-uagb-content-timeline' in c and 'child' not in c:
        steps = []
        for ch in n.find_all(lambda x: 'wp-block-uagb-content-timeline-child' in x.cls()):
            hd = ch.find(lambda x: x.tag in ('h2', 'h3', 'h4', 'h5', 'h6'))
            ps = ''.join('<p>%s</p>' % inline_html(p).strip() for p in ch.find_all(lambda x: x.tag == 'p') if inline_html(p).strip())
            steps.append('<li><h3>%s</h3>%s</li>' % (inline_html(hd).strip() if hd is not None else '', ps))
        return '<ol class="blc-steps">%s</ol>' % ''.join(steps)
    if ('wp-block-kadence-single-icon' in c or re.search(r'\bwp-block-kadence-icon\b', c)) and 'iconlist' not in c:
        return ''
    if 'kb-row-layout-wrap' in c or 'wp-block-kadence-rowlayout' in c:
        return row(n, ctx, demote).replace('<!--row-->', '').replace('<!--/row-->', '')
    if 'wp-block-columns' in c:
        cols = [k for k in n.kids if isinstance(k, Node) and 'wp-block-column' in k.cls()]
        return grid([render_children(col, ctx, demote) for col in cols])
    return render_children(n, ctx, demote)


def grid(cols):
    cols = [x for x in cols if x.strip()]
    if not cols:
        return ''
    if len(cols) == 1:
        return cols[0]
    # many short cards side by side
    if all(x.startswith('<div class="blc-card">') and x.count('<div class="blc-card">') == 1 for x in cols):
        return '<div class="blc-cards">%s</div>' % ''.join(cols)
    return '<div class="blc-cols blc-cols-%d">%s</div>' % (min(len(cols), 4), ''.join('<div class="blc-col">%s</div>' % x for x in cols))


def row(n, ctx, demote):
    a = anchor(n)
    if a:
        return a + row_inner(n, ctx, demote)
    return row_inner(n, ctx, demote)


def row_inner(n, ctx, demote):
    wrap = n.find(lambda x: 'kt-row-column-wrap' in x.cls())
    if wrap is None:
        return render_children(n, ctx, demote)
    cols = [k for k in wrap.kids if isinstance(k, Node) and ('wp-block-kadence-column' in k.cls() or 'kadence-column' in k.cls())]
    if not cols:
        return render_children(wrap, ctx, demote)
    rendered = []
    for col in cols:
        inner = col.find(lambda x: 'kt-inside-inner-col' in x.cls()) or col
        rendered.append(render_children(inner, ctx, demote))
    m = re.search(r'kt-has-(\d)-columns', wrap.cls())
    ncols = int(m.group(1)) if m else len(cols)
    # one column (or columns that are whole topics with their own titles): the parts follow each other
    if ncols == 1 or len(cols) == 1 or (len(cols) > 2 and sum(1 for x in rendered if '<h2' in x) >= 2):
        return '<!--split-->'.join(x for x in rendered if x.strip())
    # a column full of cards: cards grid
    body = grid(rendered)
    # several cards in one column
    body = re.sub(r'((?:<div class="blc-card">(?:(?!<div class="blc-card">).)*?</div><!--/card-->\s*){2,})', lambda m: '<div class="blc-cards">%s</div>' % m.group(1) if '<div class="blc-cards">' not in m.group(0) else m.group(0), body, flags=re.S) if body.count('<div class="blc-card">') > 1 and '<div class="blc-cards">' not in body else body
    return '<!--row-->' + body + '<!--/row-->'


def convert(content):
    """WordPress content -> (sections list, ctx). Each section is the HTML of one Kadence row (or the loose blocks between rows)."""
    ctx = Ctx()
    root = parse(content)
    sections = []
    loose = []
    for k in root.kids:
        if isinstance(k, Node) and ('kb-row-layout-wrap' in k.cls() or 'wp-block-kadence-rowlayout' in k.cls()):
            if ''.join(loose).strip():
                sections.append(''.join(loose))
                loose = []
            h = row(k, ctx, True).replace('<!--row-->', '').replace('<!--/row-->', '')
            for part in h.split('<!--split-->'):
                if part.strip():
                    sections.append(part)
        else:
            loose.append(render(k, ctx, True))
    if ''.join(loose).strip():
        sections.append(''.join(loose))
    sections = [x.replace('<!--/card-->', '') for x in sections]
    return sections, ctx


def first_h1(content):
    root = parse(content)
    h = root.find(lambda x: x.tag == 'h1')
    return clean_text(h.text()).strip() if h is not None else ''
