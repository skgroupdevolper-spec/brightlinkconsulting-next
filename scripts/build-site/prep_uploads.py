import re, sys, os, html as H
U='/mnt/user-data/uploads/'
OUT='/home/claude/brightlinkconsulting-next/scripts/build-site/ports/'
FILES={ # upload: (port file, root id if missing)
 '3995e0d9-brightlink-website-design.html':('webdesign.html',None),
 '568bf9d5-brightlink-ejari-registration-uae.html':('ejari.html',None),
 '482e30b5-brightlink-company-legal-structures.html':('legalstruct.html',None),
 '3c0bc342-brightlink-establishment-card-services.html':('estcard.html',None),
 'eacce6dd-brightlink-dubai-unified-licence.html':('dul.html',None),
 'ec291a60-brightlink-virtual-office-packages.html':('voffice.html',None),
 '19c6b3c1-brightlink-foreign-ownership-restrictions.html':('foreignown.html',None),
 '0139a312-brightlink-hr-payroll-admin-support.html':('hrpayroll.html',None),
 '3fa17f3e-brightlink-media-marketing.html':('media.html',None),
 '9a40ab7e-brightlink-mainland-vs-free-zone.html':('mvfz.html',None),
 '14acad77-brightlink-local-sponsor-advanced.html':('localsponsor.html',None),
 '3e07623d-brightlink-saudi-one-year-visa.html':('saudi1y.html',None),
 'b45a4178-brightlink-saudi-90-day-visa.html':('saudi90.html',None),
 '2487a62e-brightlink-48-hour-transit.html':('transit48.html','bl-t48'),
 'bb29fb5c-brightlink-96-hour-transit.html':('transit96.html','bl-t96'),
 '79a5e622-brightlink-uae-tourist-visa-extension.html':('tvext.html',None),
 '189de5a3-brightlink-60-day-tourist-visa-single-entry.html':('tv60s.html',None),
 '3a0ae485-brightlink-60-day-tourist-visa-multiple-entry.html':('tv60m.html',None),
 '5e91523f-brightlink-dubai-visa-types.html':('visatypes.html','bl-vtypes'),
 '353cf70e-brightlink-dubai-visit-tourist-visa.html':('tourist.html',None),
 'ff0459bf-brightlink-30-day-single-entry.html':('tv30s.html','bl-t30s'),
 '1d47dab5-brightlink-30-day-multiple-entry.html':('tv30m.html','bl-t30m'),
}
T='/services/tourist-visa-uae/'
MAP={
 # tourist and transit
 '/uae-tourist-visa/':T,'/uae-tourist-visa/14-day-single/':T,'/uae-tourist-visa/30-day-single/':'/services/30-day-tourist-visa-single-entry/','/uae-tourist-visa/30-day-multiple/':'/services/30-day-tourist-visa-multiple-entry/',
 '/uae-tourist-visa/60-day-single/':'/services/60-day-tourist-visa-single-entry/','/uae-tourist-visa/60-day-multiple/':'/services/60-day-tourist-visa-multiple-entry/',
 '/uae-tourist-visa/48-hour-transit/':'/services/48-hour-transit-visa-uae/','/uae-tourist-visa/96-hour-transit/':'/services/96-hour-transit-visa-uae/',
 '/uae-tourist-visa/visa-types/':'/services/dubai-visa-types/','/uae-tourist-visa/visa-on-arrival/':T,'/uae-tourist-visa/eligibility/':T,'/uae-tourist-visa/requirements/':T,
 '/uae-tourist-visa/express/':T,'/uae-tourist-visa/five-year/':T,'/uae-tourist-visa/extension/':'/services/uae-tourist-visa-extension/','/uae-tourist-visa/track/':'/portal/',
 '/services/30-day-tourist-visa/':'/services/30-day-tourist-visa-single-entry/','/services/60-day-tourist-visa/':'/services/60-day-tourist-visa-single-entry/','/services/60-day-multiple-entry-visa/':'/services/60-day-tourist-visa-multiple-entry/',
 '/services/60-day-multiple-entry-tourist-visa/':'/services/60-day-tourist-visa-multiple-entry/','/services/dubai-tourist-visa/':T,'/services/uae-tourist-visa/':T,
 '/services/visa-extension/':'/services/uae-tourist-visa-extension/','/services/saudi-visit-visa/':'/services/saudi-one-year-visa/','/services/travel-assistance/':'/contact-us/',
 '/visa-guide/':'/uae-visa-guide/','/services/family-visa/':'/services/dependent-and-family-visas/','/services/uae-attestation/':'/services/legalization-and-attestation-services/',
 # business
 '/services/company-formation/':'/business-setup/','/services/trademark-registration/':'/services/trademark-registration-in-uae/','/services/retail-ecommerce/':'/e-trader-license-dubai-guide-2026/',
 '/services/business-bank-account/':'/services/corporate-bank-account-opening-uae/','/services/business-bank-account-dubai/':'/services/corporate-bank-account-opening-uae/',
 '/services/tax-audit-compliance/':'/services/tax-and-vat-consultancy/','/services/virtual-office-packages/':'/services/virtual-office-uae/','/services/digital-marketing/':'/services/media-marketing/',
 '/services/website-maintenance/':'/services/website-design/','/services/legal-translation/':'/services/legal-translation-dubai/','/services/mainland-license/':'/business-setup/mainland-company-formation-in-uae/',
 '/services/mainland-company-formation/':'/business-setup/mainland-company-formation-in-uae/','/services/free-zone-license/':'/business-setup/free-zone-company-formation/',
 '/services/free-zone-company-formation/':'/business-setup/free-zone-company-formation/','/services/notary-poa-uae/':'/services/poa-services-uae/','/services/office-setup-uae/':'/services/office-space-solutions/',
 '/services/office-ejari/':'/services/ejari-registration-uae/','/services/pro-services-dubai/':'/services/pro-services-in-dubai/','/services/property-valuation-uae/':'/services/property-valuation-revaluation/',
 '/services/trade-licence-renewal/':'/services/trade-license-renewal/','/services/trade-licence-amendment/':'/services/trade-license-amendment-uae/','/services/company-liquidation-uae/':'/services/company-liquidation-in-uae/',
 '/services/work-permit-dubai/':'/services/labor-and-immigration-services/','/services/ubo-compliance/':'/services/ultimate-beneficial-owner-ubo-uae/','/services/dubai-unified-licence/':'/business-setup/dubai-unified-licence/',
 '/business-setup/company-structures/':'/business-setup/company-legal-structures-dubai/','/business-setup/business-setup-journey/':'/business-setup/',
 '/services/moa-service-agent-agreements/':'/services/moa-and-local-service-agent-agreement-typing/','/services/accounting/':'/services/accounting-bookkeeping-uae/','/services/bookkeeping/':'/services/bookkeeping-services-uae/',
 '/services/corporate-tax-registration/':'/services/corporate-tax-registration-in-uae/','/services/foreign-ownership-restrictions-list/':'/business-setup/foreign-ownership-restrictions-list/','/services/vat-service-uae/':'/services/vat-registration-de-registration-uae/',
 '/services/mainland-company-formation-in-uae/':'/business-setup/mainland-company-formation-in-uae/','/services/offshore-company-setup/':'/business-setup/offshore-company-formation-in-uae/',
 '/services/trade-licence-amendment/':'/services/trade-license-amendment-uae/','/services/government-approvals/':'/services/government-approvals/',
 '/services/tax-audit-and-compliance/':'/services/tax-and-vat-consultancy/','/services/ubo-compliance/':'/services/ultimate-beneficial-owner-ubo-uae/',
}
def own(u):
    m=re.match(r'https?://(?:www\.)?(?:brightlink\.ae|brightlinkconsulting\.ae|preview\.brightlinkconsulting\.ae)(/[^"]*)?$',u)
    return (m.group(1) or '/') if m else None
def fix_links(s):
    # own-site absolute links become relative
    s=re.sub(r'href="(https?://[^"]+)"',lambda m:'href="%s"'%own(m.group(1)) if own(m.group(1)) else m.group(0),s)
    # links to other websites: the anchor goes, its text stays (WhatsApp stays)
    def unlink(m):
        tag,body=m.group(1),m.group(2)
        href=re.search(r'href="([^"]*)"',tag).group(1)
        if 'wa.me' in href: return m.group(0)
        # official government and authority websites stay linked, as buttons that open a new tab
        if re.match(r'^https?://(?:[a-z0-9-]+\.)*(?:[a-z0-9-]+\.gov\.(?:ae|sa)|u\.ae|gov\.ae|gov\.sa|visitsaudi\.com|nusuk\.sa|ksavisa\.sa|difc\.ae|difccourts\.ae|adgm\.com|centralbank\.ae|tamm\.abudhabi|abudhabi\.ae|dubai\.ae|ajman\.ae|sharjah\.ae|rak\.ae)(?:/|$)',href,re.I):
            return '<a href="%s" target="_blank" rel="noopener" class="hpx-chip">%s</a>'%(href,re.sub(r'\s*[↗]\s*$','',body))
        cls=re.search(r'class="([^"]*)"',tag)
        return '<span%s>%s</span>'%((' class="%s"'%cls.group(1)) if cls and 'btn' not in cls.group(1) and 'cta' not in cls.group(1) else '', re.sub(r'\s*[↗]\s*$','',body))
    s=re.sub(r'(<a\b[^>]*href="https?://[^"]*"[^>]*>)(.*?)</a>',unlink,s,flags=re.S)
    for a,b in MAP.items(): s=s.replace('href="%s"'%a,'href="%s"'%b)
    return s
def scope_css(css,root):
    out=[];i=0
    def sel(x):
        parts=[]
        for p in x.split(','):
            p=p.strip()
            if not p: continue
            if p.startswith('#'+root): parts.append(p); continue
            p2=re.sub(r'^(html|body|main|:root)\b','',p).strip()
            parts.append('#%s%s'%(root,(' '+p2) if p2 and not p2.startswith(':') else p2))
        return ','.join(parts)
    def walk(c):
        r='';pos=0
        while pos<len(c):
            j=c.find('{',pos)
            if j<0: r+=c[pos:];break
            head=c[pos:j].strip()
            # find block end
            d=0;k=j
            while k<len(c):
                if c[k]=='{': d+=1
                elif c[k]=='}':
                    d-=1
                    if d==0: break
                k+=1
            body=c[j+1:k]
            if head.startswith('@media') or head.startswith('@supports'): r+=head+'{'+walk(body)+'}'
            elif head.startswith('@'): r+=head+'{'+body+'}'
            else: r+=sel(head)+'{'+body+'}'
            pos=k+1
        return r
    return walk(css)
for f,(out,root) in FILES.items():
    s=open(U+f,encoding='utf-8').read()
    s=fix_links(s)
    if root:
        css=''.join(re.findall(r'<style[^>]*>(.*?)</style>',s,re.S))
        s=re.sub(r'<style[^>]*>.*?</style>','',s,flags=re.S)
        css+='\n.eyebrow{color:#C4121F}.hero .eyebrow,.dark .eyebrow,.ticket .eyebrow{color:inherit}'
        s=s.replace('</head>','<style>%s</style></head>'%scope_css(css,root),1)
        body=re.search(r'<body[^>]*>(.*)</body>',s,re.S).group(1)
        scripts=re.findall(r'<script\b(?![^>]*ld\+json)[^>]*>.*?</script>',body,re.S)
        inner=re.sub(r'<script\b[^>]*>.*?</script>','',body,flags=re.S)
        inner=re.sub(r'^\s*<main\b[^>]*>|</main>\s*$','',inner.strip())
        # a breadcrumb line above the hero is the site's job
        inner=re.sub(r'^\s*<p class="muted">\s*<a href="/">Home</a>.*?</p>','',inner,flags=re.S)
        inner=re.sub(r'^\s*<small>\s*<a href="[^"]*">[^<]*</a>\s*/.*?</small>','',inner,flags=re.S)
        scr=''.join(scripts).replace('document.querySelectorAll(','(__hpR||document).querySelectorAll(').replace('document.querySelector(','(__hpR||document).querySelector(')
        s=s[:s.find('<body')]+'<body><main id="%s">%s</main>%s</body></html>'%(root,inner,scr)
    else:
        m=re.search(r'<main id="([^"]+)"',s)
        assert m,f
    # links the page script builds later: old slugs go to the site's pages, other websites lose their link
    import json
    fixer=('\n;(function(){var M=%s,R=__hpR||document;function fx(){[].forEach.call(R.querySelectorAll("a[href]"),function(a){var h=a.getAttribute("href");if(M[h])a.setAttribute("href",M[h]);else if(/^https?:/.test(h)&&!/wa\\.me|brightlink|\\.gov\\.(ae|sa)|\\bu\\.ae|visitsaudi|nusuk\\.sa|ksavisa|difc|adgm\\.com|centralbank\\.ae|tamm\\.abudhabi|abudhabi\\.ae|dubai\\.ae|ajman\\.ae|sharjah\\.ae|rak\\.ae/.test(h)){a.removeAttribute("href");a.removeAttribute("target")}})}fx();new MutationObserver(fx).observe(R,{childList:true,subtree:true})})();' % json.dumps(MAP))
    k=s.rfind('</body>')
    s=s[:k]+'<script>'+fixer+'</script>'+s[k:]
    s=s.replace("'https://wa.me/","'https://wa.me/")
    open(OUT+out,'w',encoding='utf-8').write(s)
    ext=[x for x in re.findall(r'https?://[^\s"\'<>)]+',re.sub(r'<script type="application/ld\+json">.*?</script>','',s,flags=re.S)) if 'wa.me' not in x and 'w3.org/2000/svg' not in x]
    print(out,len(s),'ext left:',sorted(set(ext))[:6])
