import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']); pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('console',lambda m:m.type=='error' and e.append(m.text))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(200):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        await pg.click('#shinyView .grp[data-t="Ton"] h2')   # Ton ist anfangs eingeklappt (v540)
        # alle Klänge aller Ereignisse antesten
        await pg.evaluate("""async()=>{for(const r of document.querySelectorAll('#shiny-sndL .cs-sndR')){const s=r.querySelector('select');for(const o of s.options){s.value=o.value;s.dispatchEvent(new Event('change'));await new Promise(q=>setTimeout(q,60));}}}""")
        for p_ in ['retro','magic','soft','punch']:
            await pg.click(f'#shiny-spre [data-p="{p_}"]');await pg.wait_for_timeout(100)
        for bg in ['pad','lofi','chip','box','epic']:
            await pg.select_option('#shiny-bg',bg);await pg.click('#shiny-bgT');await pg.wait_for_timeout(1500);await pg.click('#shiny-bgT')
        await pg.select_option('#shiny-bg','lofi')
        # kompletter Ablauf
        await pg.click('#shiny-auto');await pg.wait_for_timeout(16000)
        g=await pg.query_selector('#shiny-sndL');await pg.evaluate("()=>document.getElementById('shiny-sndL').scrollIntoView()")
        grp=await pg.evaluate_handle("()=>document.getElementById('shiny-sndL').closest('.grp')");await grp.as_element().screenshot(path=os.path.join(SHOTS,'sndui.png'))
        print(await pg.inner_text('#shiny-stepInfo'),e)
        await b.close()
asyncio.run(main())
