"""v592/v593: Mittippen abbrechen → erneut mittippen startet den Clip von vorn, auch nach dem Clipende – auch wenn (wie manchmal am iPhone)
das Zurückspulen per currentTime ignoriert wird (hier nachgestellt). Aufruf: python3 clip3.py <video.webm ~6 s>"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
VID=sys.argv[1]
IOS="""(()=>{const d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'currentTime');
  Object.defineProperty(HTMLMediaElement.prototype,'currentTime',{get(){return d.get.call(this);},set(v){if(this.readyState<1||window.__seekOK)d.set.call(this,v);}});})()"""
ct="()=>document.querySelector('#shinyView .hbw-clip').currentTime"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':1180,'height':820})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.add_init_script(IOS);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(300):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(800);await pg.click('#shiny-cFx [data-x="cut"]')   # v613: neuer Clip startet sonst mit „Pokémon“
        for r in range(3):   # mittippen, nach 2,5 s abbrechen, erneut
            await pg.click('#shiny-cTap');await pg.wait_for_timeout(400);t=await pg.evaluate(ct);print(r,'Start bei',round(t,2));assert t<1
            await pg.wait_for_timeout(1000);t2=await pg.evaluate(ct);print('  läuft:',round(t2,2));assert t2>t+0.5   # v593: Clip läuft wirklich (v592 am iPhone: Uhr stand)
            await pg.wait_for_timeout(1500);await pg.click('#shiny-cTap');await pg.click('#shiny-cPlay');await pg.wait_for_timeout(300)
            print('  abgebrochen bei',round(await pg.evaluate(ct),2),'|',await pg.inner_text('#shiny-status'))
        # bis zum Ende laufen lassen, dann erneut
        await pg.click('#shiny-cTap');await pg.wait_for_timeout(300);await pg.click('#shiny-cTap');await pg.wait_for_timeout(7000)
        print('Ende:',await pg.evaluate("()=>document.querySelector('#shinyView .hbw-clip').ended"))
        await pg.click('#shiny-cTap');await pg.wait_for_timeout(500);t=await pg.evaluate(ct);pl=await pg.evaluate("()=>!document.querySelector('#shinyView .hbw-clip').paused")
        print('nach Ende neu: bei',round(t,2),'läuft',pl);assert t<1.2 and pl
        for k in range(9):await pg.wait_for_timeout(500);await pg.click('#shiny-cTap')
        D=await pg.evaluate("()=>Object.values(JSON.parse(localStorage.getItem('hbw-shiny')).clips||{})[0]");print('Zeiten:',D['sw'],D['ts']);assert D['sw']>0.2 and all(x and x>0.2 for x in D['ts'][:3])
        print('Fehler:',e);assert not e;await b.close()
asyncio.run(main())
