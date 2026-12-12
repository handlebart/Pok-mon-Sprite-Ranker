"""Clip: Mittippen abbrechen / Zurück auf Anfang / neu mittippen – Clip startet jedes Mal von vorn, alte Zeiten bleiben beim Abbrechen.
Aufruf: python3 clip2.py <video.webm>"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
VID=sys.argv[1]
async def wait(pg):
    for t in range(300):
        if 'Variante' in await pg.inner_text('#shiny-status'):return
        await pg.wait_for_timeout(250)
ct="()=>document.querySelector('#shinyView .hbw-clip').currentTime"
clips="()=>Object.values(JSON.parse(localStorage.getItem('hbw-shiny')).clips||{})[0]||null"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':1180,'height':820})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(800)
        # 1) komplett mittippen
        await pg.click('#shiny-cTap')
        for k in range(12):
            await pg.wait_for_timeout(700);lab=await pg.inner_text('#shiny-cTap')
            if 'JETZT' not in lab:break
            await pg.click('#shiny-cTap')
        await pg.click('#shiny-cTap');await pg.wait_for_timeout(300);await pg.click('#shiny-cTap')
        D1=await pg.evaluate(clips);print('1. Zeiten:',D1['sw'],D1['ts'])
        # 2) neu mittippen, nach 2 Tipps abbrechen → alte Zeiten bleiben
        await pg.click('#shiny-cTap');await pg.wait_for_timeout(400);t=await pg.evaluate(ct);print('2. Start bei',round(t,2),'| Knopf Probe:',await pg.inner_text('#shiny-cPlay'))
        assert t<1
        await pg.wait_for_timeout(1500);await pg.click('#shiny-cTap');await pg.wait_for_timeout(600);await pg.click('#shiny-cTap')
        await pg.click('#shiny-cPlay');await pg.wait_for_timeout(300)
        D2=await pg.evaluate(clips);print('nach Abbrechen gleich:',D2==D1,'|',await pg.inner_text('#shiny-status'),'| Liste:',await pg.inner_text('#shiny-cList .hbw-crow'))
        assert D2==D1
        # 3) Probe, mittendrin „Zurück auf Anfang“ → Clip steht, Bühne zurück; Probe danach wieder von vorn
        await pg.click('#shiny-cPlay');await pg.wait_for_timeout(int(D1['ts'][1]*1000)+500)
        print('Probe läuft, Schritt:',await pg.inner_text('#shiny-stepInfo'))
        await pg.click('#shiny-reset');await pg.wait_for_timeout(3500)
        paused=await pg.evaluate("()=>document.querySelector('#shinyView .hbw-clip').paused");print('nach Zurück auf Anfang: Clip angehalten',paused,'|',await pg.inner_text('#shiny-stepInfo'),'| Knopf:',await pg.inner_text('#shiny-cPlay'))
        assert paused and 'Bereit' in await pg.inner_text('#shiny-stepInfo')
        await pg.click('#shiny-cPlay');await pg.wait_for_timeout(400);t=await pg.evaluate(ct);print('Probe neu ab',round(t,2));assert t<1
        await pg.click('#shiny-cPlay')
        # 4) neu mittippen bis zum Ende → neue Zeiten
        await pg.click('#shiny-cTap');await pg.wait_for_timeout(400);t=await pg.evaluate(ct);assert t<1
        for k in range(12):
            await pg.wait_for_timeout(500);lab=await pg.inner_text('#shiny-cTap')
            if 'JETZT' not in lab:break
            await pg.click('#shiny-cTap')
        print('Knopf nach allen Schritten:',await pg.inner_text('#shiny-cPlay'));await pg.click('#shiny-cPlay')   # ■ Fertig = speichern ohne Rückkehr zur Kamera
        D3=await pg.evaluate(clips);print('3. D3:',D3);print('3. Zeiten:',D3['sw'],D3['ts'],'| neu:',D3!=D1)
        assert D3!=D1 and D3['sw']<2 and len(D3['ts'])==len(D1['ts']) and D3['out'] is None
        print('Fehler',e);assert not e
        await b.close()
asyncio.run(main())
