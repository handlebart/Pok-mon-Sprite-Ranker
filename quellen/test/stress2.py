import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
IDS=[int(x) for x in sys.argv[1].split(',')]
async def wait(pg,n=400):
    for t in range(n):
        s=await pg.inner_text('#shiny-status')
        if 'Variante' in s:return s
        await pg.wait_for_timeout(250)
    return s
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,); pg=await b.new_page(viewport={'width':430,'height':1400},device_scale_factor=1.5)
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        for id in IDS:
            await pg.evaluate("(a)=>{localStorage.setItem('deNames',JSON.stringify(a[0]));localStorage.setItem('hbw-shiny',JSON.stringify({id:a[1],src:'art'}))}",[names(),id])
            await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");st=await wait(pg)
            m=await pg.query_selector('#shinyView .cs-main')
            for r,btn in enumerate(['dH','dW']):
                for src in ['art','px','3d']:
                    await pg.evaluate("(s)=>document.querySelector('#shiny-src [data-s=\"'+s+'\"]').click()",src);await wait(pg)
                    await pg.evaluate("(b)=>document.getElementById('shiny-'+b).click()",btn);await pg.wait_for_timeout(700)
                    await pg.wait_for_timeout(1500 if src=='3d' else 400)
                    await m.screenshot(path=os.path.join(SHOTS,f'st/{id}_{r}_{src}.png'))
                await pg.evaluate("()=>document.querySelector('#shiny-src [data-s=\"art\"]').click()");await wait(pg)
            print(id,st,flush=True)
        print(e);await b.close()
asyncio.run(main())
