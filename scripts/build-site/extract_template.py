"""Split the design template (content/template/source/index.html) into website files:
public/blc/site.css, the widget scripts, the 3D modules, the pictures (public/blc/img), and the head pieces.
The page parts (header, page sections, footer) come from scripts/build-site/snapshot.py (content/template/views)."""
import base64, hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'content/template/source')
PUB = os.path.join(ROOT, 'public/blc')
os.makedirs(os.path.join(PUB, 'img'), exist_ok=True)
h = open(os.path.join(SRC, 'index.html')).read()

# styles
css = '\n'.join(m.group(1) for m in re.finditer(r'<style[^>]*>(.*?)</style>', h, re.S))
# fonts / preconnect links from the head
links = re.findall(r'<link[^>]+>', h[: h.find('</head>')])

def img_url(rel):
    return '/blc/img/' + os.path.basename(rel)

# pictures from the folder
for f in os.listdir(os.path.join(SRC, 'images')):
    if f.endswith('.js'):
        continue
    src = os.path.join(SRC, 'images', f)
    dst = os.path.join(PUB, 'img', f)
    if not os.path.exists(dst):
        open(dst, 'wb').write(open(src, 'rb').read())

# pictures packed inside blimg3d.js (data: URLs) -> files
blimg = {}
m = re.search(r'window\.__BLIMG=(\{.*?\});', h, re.S)
blimg.update(json.loads(m.group(1)))
packed = open(os.path.join(SRC, 'images/blimg3d.js')).read()
pm = re.search(r'Object\.assign\(window\.__BLIMG,(\{.*\})\)', packed, re.S)
data_map = {}
for k, v in json.loads(pm.group(1)).items():
    if v.startswith('data:'):
        mt, b64 = v.split(',', 1)
        ext = mt.split('/')[1].split(';')[0]
        raw = base64.b64decode(b64)
        name = k + '-' + hashlib.md5(raw).hexdigest()[:8] + '.' + ext
        open(os.path.join(PUB, 'img', name), 'wb').write(raw)
        data_map[v] = '/blc/img/' + name
        blimg[k] = '/blc/img/' + name
    else:
        blimg[k] = v
blimg = {k: (v if v.startswith('/') or v.startswith('http') else img_url(v)) for k, v in blimg.items()}

def fix(s):
    s = re.sub(r'(["\'(])images/([0-9a-f]+\.(?:webp|png|jpe?g|svg|gif))', lambda x: x.group(1) + '/blc/img/' + x.group(2), s)
    s = re.sub(r'__BLIMG_([a-zA-Z0-9_]+)__', lambda x: blimg.get(x.group(1).replace('_', '-'), blimg.get(x.group(1), x.group(0))), s)
    for d, u in data_map.items():
        if d in s:
            s = s.replace(d, u)
    return s

open(os.path.join(PUB, 'site.css'), 'w').write(fix(css))

scripts = list(re.finditer(r'<script([^>]*)>(.*?)</script>', h, re.S))
names = {6: 'w-book.js', 7: 'w-team.js', 8: 'w-motion.js', 9: 'w-golden.js', 10: 'w-directory.js', 11: 'w-header.js', 12: 'w-widgets.js', 13: 'w-globe.mjs', 14: 'w-library.mjs'}
for i, n in names.items():
    open(os.path.join(PUB, n), 'w').write(fix(scripts[i].group(2)))
lazy = scripts[0].group(2)
importmap = scripts[2].group(2)
json.dump({'links': links, 'lazy': lazy, 'importmap': importmap, 'blimg': blimg}, open(os.path.join(ROOT, 'content/template/head.json'), 'w'), indent=1)

# the snapshot parts with fixed picture paths
vdir = os.path.join(ROOT, 'content/template/views')
for f in os.listdir(vdir):
    p = os.path.join(vdir, f)
    d = json.load(open(p))
    json.dump({k: fix(v) for k, v in d.items()}, open(p, 'w'))
print('css', len(css), 'blimg', len(blimg), 'packed pictures', len(data_map))
