"""Collect the starting price written on each service page (fee table first, then a "from AED x" line).
Never invents a price: a page with neither is listed without a figure."""
import json, os, re
from bs4 import BeautifulSoup

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'site', 'public', 'en')
GROUPS = [('golden', 'Golden Visa'), ('setup', 'Business setup'), ('visa', 'Visas & Emirates ID'), ('corp', 'Tax, bank & PRO'), ('docs', 'Attestation & legal')]


def group(path, title):
    t = (path + ' ' + title).lower()
    if 'golden' in t or path.startswith('golden-visa/') or 'retirement' in t or 'property-visa' in t or 'property-investor' in t: return 'golden'
    if path.startswith('business-setup/') or re.search(r'company-formation|business-setup|office-space|sponsor|nominee|liquidation|moa-and', t): return 'setup'
    if re.search(r'attestation|translation|notary|poa-|legaliz|certificate-attest', t): return 'docs'
    if re.search(r'visa|emirates-id|medical|iloe|labor|employment', t): return 'visa'
    return 'corp'


def num(txt):
    t = txt.replace(',', '').strip()
    if not re.match(r'^(?:AED|Dhs?\.?)?\s*\d', t, re.I): return None
    m = re.search(r'(\d+(?:\.\d+)?)', t)
    return float(m.group(1)) if m else None


ADDON = r'dependent|dependant|family member|spouse|child|each additional|per (person|member)|add-on|optional|extra|insurance|salary|income|investment|requirement'


def fee_from(soup):
    page = soup.select_one('.bl-page') or soup
    for t in page.find_all('table'):
        trs = t.find_all('tr')
        if len(trs) < 3: continue
        hdr = [c.get_text(' ', strip=True).lower() for c in trs[0].find_all(['th', 'td'])]
        if len(hdr) < 2 or not re.search(r'cost|fee|price|aed|charge|amount|package|from', ' '.join(hdr[1:]), re.I): continue
        col = -1
        for i, h in enumerate(hdr):
            if i and col < 0 and re.search(r'total|^\s*(from|price|cost|you pay|amount)\b|from\b.*applicant|normal|aed', h): col = i
        if col < 0: col = len(hdr) - 1
        rows = []
        for r in trs[1:]:
            c = r.find_all('td')
            if len(c) < 2 or col >= len(c): continue
            lab = c[0].get_text(' ', strip=True)
            v = num(c[col].get_text(' ', strip=True))
            if v is None or not (50 < v < 5e6): continue
            rows.append((lab, v))
        if len(rows) < 2: continue
        tot = [v for l, v in rows if re.search(r'^\s*(grand\s+)?total', l, re.I)]
        if tot: return tot[0], 'total row'
        routes = re.search(r'route|type|package|option|category|plan|visa\b|from', hdr[0] + ' ' + ' '.join(hdr[1:]), re.I) and not re.search(r'service item|^item|^service$|step', hdr[0], re.I)
        main = [v for l, v in rows if not re.search(ADDON, l, re.I)]
        if not main: continue
        if routes: return min(main), 'cheapest route'
        return sum(main), 'sum of listed fees'
    txt = re.sub(r'\s+', ' ', page.get_text(' '))
    lows = [float(x.replace(',', '')) for x in re.findall(r'(?:from|starting(?: at| from)?|only)\s*(?:AED|Dhs?\.?)\s*([\d,]{3,9})', txt, re.I)]
    lows = [v for v in lows if 100 <= v < 2e6]
    return (min(lows), 'page') if lows else (0, '')


def collect():
    out = []
    for base in ('services', 'business-setup', 'golden-visa'):
        d = os.path.join(ROOT, base)
        if not os.path.isdir(d): continue
        for slug in sorted(os.listdir(d)):
            f = os.path.join(d, slug, 'index.html')
            if not os.path.isfile(f): continue
            soup = BeautifulSoup(open(f, encoding='utf-8').read(), 'html.parser')
            h1 = soup.find('h1'); title = (soup.title.get_text() if soup.title else slug).split('|')[0].strip()
            name = re.split(r'\s[|:–—-]\s|:\s', title)[0].strip() or (h1.get_text(' ', strip=True) if h1 else slug)
            name = re.sub(r'\s+', ' ', name)
            if re.search(r'list|restrictions|areas|structures|how to start|free zones in|set-up-costs', base + '/' + slug + ' ' + name, re.I) and not re.search(r'company formation', name, re.I): continue
            desc = soup.find('meta', attrs={'name': 'description'})
            v, src = fee_from(soup)
            out.append({'slug': slug, 'url': '/%s/%s/' % (base, slug), 'name': name, 'desc': (desc.get('content', '') if desc else '')[:150],
                        'group': group(base + '/' + slug, name), 'from': int(round(v)), 'src': src})
    return out


def write(public_dir):
    data = {'groups': GROUPS, 'items': collect()}
    os.makedirs(os.path.join(public_dir, 'blc'), exist_ok=True)
    with open(os.path.join(public_dir, 'blc', 'prices.json'), 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, separators=(',', ':'))
    return data


if __name__ == '__main__':
    d = write(os.path.join(os.path.dirname(__file__), '..', '..', 'public'))
    n = sum(1 for i in d['items'] if i['from'])
    print(len(d['items']), 'services,', n, 'with a price')
    for i in d['items']: print(i['group'], i['from'], i['src'], i['url'], '|', i['name'][:50])
