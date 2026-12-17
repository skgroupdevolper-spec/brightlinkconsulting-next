"""Every page needs a meta description (search results show it). A page without one gets one from
its first real paragraph; a category page gets a short line about its articles."""
import html as H, re, sys, os

def _text(s):
    return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()

def add(page, path=''):
    head_end = page.find('</head>')
    if head_end < 0 or re.search(r'<meta\s+name=["\']description["\']', page[:head_end], re.I):
        return page
    desc = ''
    m = re.match(r'/?category/([^/]+)', path.strip('/') and '/' + path.strip('/') or '')
    title = _text((re.search(r'<title>([\s\S]*?)</title>', page) or [None, ''])[1]).split('|')[0].strip()
    if m:
        desc = '%s articles from Brightlink Consulting: practical guides, costs, documents and the latest UAE updates.' % (title or m.group(1).replace('-', ' ').title())
    else:
        body = page[head_end:]
        h1 = body.find('<h1')
        if h1 >= 0:
            body = body[h1:]  # the page's own text starts at its heading (menus and promos come before it)
        for p in re.findall(r'<p\b[^>]*>([\s\S]*?)</p>', body):
            t = _text(p)
            if len(t) >= 70 and not re.search(r'cookie|©|all rights reserved|see the full price before you speak', t, re.I):
                desc = t
                break
        if not desc and title:
            desc = '%s with Brightlink Consulting in Dubai: requirements, documents, costs and fast, clear help from our team.' % title
    if not desc:
        return page
    if len(desc) > 158:
        desc = desc[:155].rsplit(' ', 1)[0].rstrip(',.;:') + '…'
    tag = '<meta name="description" content="%s">' % H.escape(desc, quote=True)
    i = page.find('</title>')
    i = i + 8 if i >= 0 else head_end
    return page[:i] + tag + page[i:]

if __name__ == '__main__':
    base = sys.argv[1]; n = 0
    for root, _, files in os.walk(base):
        if 'index.html' not in files:
            continue
        p = os.path.join(root, 'index.html'); rel = os.path.relpath(root, base)
        h = open(p, encoding='utf-8').read(); x = add(h, '' if rel == '.' else rel)
        if x != h:
            open(p, 'w', encoding='utf-8').write(x); n += 1
            print(rel, '→', re.search(r'<meta name="description" content="([^"]*)"', x).group(1)[:110])
    print('pages given a description:', n)
