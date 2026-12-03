import asyncio, json, re
from playwright.async_api import async_playwright
VIEWS=['home','about','services','golden','setup','visas','blog','contact']
JS="""()=>{
 const root=document.getElementById('dc-root').firstElementChild;
 const kids=[...root.children];
 const pick=(f)=>kids.filter(f).map(e=>e.outerHTML).join('\\n');
 const header=kids.find(e=>e.tagName==='HEADER');
 const hi=kids.indexOf(header);
 return {
  pre: kids.slice(0,hi).map(e=>e.outerHTML).join('\\n'),
  header: header.outerHTML,
  page: kids.find(e=>e.classList.contains('bl-page')).outerHTML,
  footer: kids.find(e=>e.tagName==='FOOTER').outerHTML,
  after: [...document.getElementById('dc-root').parentElement.children].filter(e=>['A','NAV'].includes(e.tagName)).map(e=>e.outerHTML).join('\\n'),
  bodyAttrs: [...document.body.attributes].map(a=>a.name+'="'+a.value+'"').join(' '),
  htmlAttrs: [...document.documentElement.attributes].map(a=>a.name+'="'+a.value+'"').join(' '),
 }
}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1440,'height':900})
        for v in VIEWS:
            await pg.goto('file:///tmp/blsite/brightlink-site/index-snap.html#/'+v, wait_until='domcontentloaded')
            await pg.wait_for_timeout(2500)
            d=await pg.evaluate(JS)
            json.dump(d,open(f'out/{v}.json','w'))
            print(v,{k:len(x) for k,x in d.items()})
        await b.close()
asyncio.run(main())
