"""Structured data (JSON-LD) in the built pages must stay valid JSON for Google.
Links, icons and line breaks that page clean-ups put inside it are taken out; a block that
still cannot be read is left out (better none than a broken one)."""
import json, re, sys, os

RE = re.compile(r'<script([^>]*)type=["\']application/ld\+json["\']([^>]*)>([\s\S]*?)</script>', re.I)

def _clean(raw):
    try:
        v = json.loads(raw)
    except Exception:
        s = re.sub(r'<span class="dh"[^>]*></span>', 'AED', raw)
        s = re.sub(r'</?[a-zA-Z][^<>]*>', '', s)
        s = re.sub(r'[\x00-\x1f]+', ' ', s)
        try:
            v = json.loads(s)
        except Exception:
            return None
    return json.dumps(v, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')

def fix(html):
    if 'ld+json' not in html:
        return html
    def rep(m):
        c = _clean(m.group(3))
        return '' if c is None else '<script type="application/ld+json">%s</script>' % c
    return RE.sub(rep, html)

if __name__ == '__main__':
    # python3 ldfix.py <folder>: fix every built page in place; prints how many changed / dropped
    changed = dropped = 0
    for root, _, files in os.walk(sys.argv[1]):
        for f in files:
            if not f.endswith('.html'):
                continue
            p = os.path.join(root, f)
            h = open(p, encoding='utf-8').read()
            n = fix(h)
            if n != h:
                before = len(RE.findall(h)); after = len(RE.findall(n))
                changed += 1; dropped += before - after
                open(p, 'w', encoding='utf-8').write(n)
    print('pages changed:', changed, '| blocks left out:', dropped)
