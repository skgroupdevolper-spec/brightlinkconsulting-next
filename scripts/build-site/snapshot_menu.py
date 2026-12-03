import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844})
        await pg.goto('file:///tmp/blsite/brightlink-site/index-snap.html#/home', wait_until='domcontentloaded')
        await pg.wait_for_timeout(2000)
        closed=await pg.evaluate("document.querySelector('#dc-root header').outerHTML")
        await pg.click('button[aria-label="Open menu"]')
        await pg.wait_for_timeout(800)
        opened=await pg.evaluate("document.querySelector('#dc-root header').outerHTML")
        # the elements that only exist while the menu is open
        extra=await pg.evaluate("""()=>{const r=document.querySelector('#dc-root > div'); return [...r.children].map(e=>e.tagName+'.'+e.className+' '+e.outerHTML.length).join(' | ')}""")
        panel=await pg.evaluate("""()=>{const r=document.querySelector('#dc-root > div'); const h=r.querySelector(':scope > header'); const n=h.nextElementSibling; return n && !n.classList.contains('bl-page') ? n.outerHTML : ''}""")
        json.dump({'panel':panel},open('out/menu.json','w'))
        print(len(closed),len(opened)); print(extra)
        await pg.screenshot(path='menu.png')
        await b.close()
asyncio.run(main())
