import re, json, os, shutil, sys
sys.path.insert(0,'/tmp/prep')
FZ='/tmp/z/fz/'
REPO='/home/claude/brightlinkconsulting-next/'
OUT=REPO+'scripts/build-site/ports/'
exec(open('/tmp/prep/prep.py').read().split('for f,(out,root) in FILES.items():')[0])  # reuse scope_css, fix_links helpers
EM={'abu-dhabi':'Abu Dhabi','dubai':'Dubai','sharjah':'Sharjah','ajman':'Ajman','umm-al-quwain':'Umm Al Quwain','ras-al-khaimah':'Ras Al Khaimah','fujairah':'Fujairah'}
data=json.load(open(FZ+'directory.json'))
# third-party price estimates are not published: those entries show "quote" instead
for r in data:
    if 'third-party' in (r.get('priceStatus') or ''):
        r.update(price=None,priceNote='Written quote after your activity check',priceStatus='Quote required',oneVisaPrice=None,renewalPrice=None)
    r['priceSource']='Published by the authority' if r.get('priceStatus')=='Authority-published example' else 'Written quote required'
    r['website']='';r['source']=''
URL={'index.html':'/free-zones/','compare.html':'/free-zones/compare/'}
for k in EM: URL[k+'.html']='/free-zones/%s/'%k
for r in data: URL[r['page']]=r['url']
css_all=open(FZ+'style.css').read(); css_ind=open(FZ+'individual.css').read()
js_app=open(FZ+'app.js').read(); js_map=open(FZ+'map.js').read(); js_ind=open(FZ+'individual.js').read()
for a,b in URL.items(): js_map=js_map.replace("'+s+'.html","'+'/free-zones/'+s+'/")
js_app=js_app.replace("JSON.parse(document.getElementById('data').textContent)","__FZDATA")
LEAF=("(function(){function go(){%s}if(window.L)return go();var c=document.createElement('link');c.rel='stylesheet';c.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.appendChild(c);"
      "var s=document.createElement('script');s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.onload=go;s.onerror=go;document.head.appendChild(s)})();")
ports={}
def card_price(s):
    return re.sub(r'<p><strong>From AED [\d,]+</strong></p><p class="muted">[^<]*</p><div class="price-detail">Indicative third-party report[^<]*(?:<a[^>]*>[^<]*</a>)?</div>',
                  '<p><strong>Price on request</strong></p><p class="muted">Written quote after your activity check</p>',s)
for f in sorted(os.listdir(FZ)):
    if not f.endswith('.html'): continue
    s=open(FZ+f,encoding='utf-8').read()
    slug=f[:-5]
    key=URL[f].strip('/')
    root='bl-fz-'+re.sub(r'[^a-z0-9]','',slug)[:24]
    s=card_price(s)
    s=re.sub(r'\s*<a href="https?://[^"]*"[^>]*>Official resource</a>','',s)
    s=s.replace(' Individual detail pages are planned for phase two.','')
    s=re.sub(r'<div class="price-detail">[^<]*(?:<a[^>]*>[^<]*</a>)?</div>',lambda m:'<div class="price-detail">%s</div>'%re.sub(r'<[^>]+>','',m.group(0)).replace('View pricing source','').strip(),s)
    for a,b in URL.items(): s=s.replace('href="%s"'%a,'href="%s"'%b)
    s=re.sub(r'(src="|url\(\')images/','\\1/free-zones/images/',s)
    s=re.sub(r'\sdata-future-url="[^"]*"','',s)
    s=fix_links(s)
    css=css_all+(css_ind if 'individual.css' in s else '')+''.join(re.findall(r'<style[^>]*>(.*?)</style>',s,re.S))
    css=css.replace("url('images/","url('/free-zones/images/")
    css+='\n.eyebrow.dark{color:#C4121F}'
    body=re.search(r'<body[^>]*>(.*)</body>',s,re.S).group(1)
    dj=re.search(r'<script id="data" type="application/json">(.*?)</script>',body,re.S)
    inline=''.join(re.findall(r'<script>(.*?)</script>',body,re.S))
    inner=re.sub(r'<script\b[^>]*>.*?</script>','',body,flags=re.S)
    inner=re.sub(r'^\s*<main\b[^>]*>|</main>\s*$','',inner.strip())
    js=inline
    if dj: js+='\nvar __FZDATA=%s;\n'%json.dumps(data)+js_app
    if 'individual.js' in s: js+='\n'+js_ind
    if 'live-map' in inner: js+='\n'+LEAF%js_map
    js=js.replace('document.querySelectorAll(','(__hpR||document).querySelectorAll(').replace('document.querySelector(','(__hpR||document).querySelector(')
    head='<!doctype html><html lang="en"><head><meta charset="utf-8">%s%s<style>%s</style></head>'%(re.search(r'<title>.*?</title>',s,re.S).group(0),(re.search(r'<meta content="[^"]*" name="description"/?>',s) or re.search(r'<meta name="description"[^>]*>',s)).group(0).replace('<meta content="','<meta name="description" content="').replace('" name="description"','"'),scope_css(css,root))
    out='fz_%s.html'%slug
    open(OUT+out,'w',encoding='utf-8').write(head+'<body><main id="%s">%s</main><script>%s</script></body></html>'%(root,inner,js))
    if slug=='index': crumb=('Business Setup','/business-setup/')
    elif slug in EM or slug=='compare': crumb=('Free Zones','/free-zones/')
    else:
        r=next(x for x in data if x['page']==f); e=r['url'].split('/')[2]; crumb=(EM[e]+' Free Zones','/free-zones/%s/'%e)
    ports[key]=(out,crumb)
os.makedirs(REPO+'public/free-zones/images',exist_ok=True)
for im in os.listdir(FZ+'images'): shutil.copy(FZ+'images/'+im,REPO+'public/free-zones/images/'+im)
json.dump(ports,open('/tmp/prep/fzports.json','w'),indent=0)
print(len(ports))
