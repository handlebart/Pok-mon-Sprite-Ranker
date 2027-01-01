"""Ablauf für vx3.py ring: Kader mit Paar + Stichpunkten, gespeicherter Takt, Kamera-Clip im Shorts-Format."""
import json
import os
async def prep(pg,V,DU,font):
    if os.environ.get('HB_MB'):return await prepMB(pg,V,font)
    from common import names,NAMES
    K=[{'id':i,'name':NAMES.get(i,'P%d'%i),'ring':k%4} for k,i in enumerate([1,4,6,7,25,94,129,130,143,150])]
    K[4]['notes']=['# Pikachu ist der Star','Elektrisiert **jeden** im Raum','Passt perfekt ins Team'];K[8]['notes']=['# Relaxo','Schläft den ganzen Tag']
    b=lambda i,t:{'k':'b','id':i,'t':int(t*1000+250)};c=lambda i,a,t:{'k':'c','i':i,'a':a,'t':int(t*1000+250)}
    E=[b('allSeq',.6),b('ringPlus',5),b('ringPlus',5.4),b('ringPlus',5.8),b('ringPlus',6.2),b('allSend',7),{'k':'chk','id':'loadOn','v':True,'t':8250},b('teamBtn',8.4),c(4,'zoom',9.6),{'k':'tap','t':12250},{'k':'tap','t':13250},{'k':'tap','t':14250},b('zoomEnd',15.5),c(4,'team',18),c(6,'team',19),c(4,'zoom',21),b('zoomEnd',24)]
    await pg.evaluate("([n,k,t])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('presets',JSON.stringify({Test:k}));localStorage.setItem('pring-format','shorts');localStorage.setItem('pring-takt',JSON.stringify({Lauf:{kader:'Test',set:{spin:true,tGlow:false,zs:1},off:250,ev:t}}))}",[names(),K,E])
    await pg.reload();await font();await pg.evaluate("()=>showMainAppView('pokemonRinge')");await pg.wait_for_timeout(1000)
    await pg.evaluate("()=>{const s=document.getElementById('pringTkSel');s.value='Lauf';s.dispatchEvent(new Event('change'))}");await pg.set_input_files('#pringClipF',V);await pg.wait_for_timeout(1500);print(await pg.text_content('#pringTkState'))
    return '#pokemonRingeView','pring-takt'

async def prepMB(pg,V,font):   # HB_MB=1: Vergleichsbild im Mittelkreis (v654), Zeiten z. B. 2.2,2.5,3,4.15
    import mb1
    b=lambda i,t:{'k':'b','id':i,'t':int(t*1000+250)};c=lambda i,a,t:{'k':'c','i':i,'a':a,'t':int(t*1000+250)}
    await mb1.prep(pg,[b('allBack',.5),b('teamBtn',.8),c(2,'img',2),c(2,'team',4),c(5,'img',5),c(5,'team',6.5)])
    await pg.reload();await font();await pg.evaluate("()=>showMainAppView('pokemonRinge')");await pg.wait_for_timeout(1000)
    await pg.evaluate("()=>{const s=document.getElementById('pringTkSel');s.value='Lauf';s.dispatchEvent(new Event('change'))}");await pg.set_input_files('#pringClipF',V);await pg.wait_for_timeout(1500);print(await pg.text_content('#pringTkState'))
    return '#pokemonRingeView','pring-takt'
