"""Ablauf für vx3.py au: Folge mit Intro, getipptem Countdown, Gesichts-Oval und gespeichertem Takt (20 Schritte, ca. 33 s)."""
import os
async def prep(pg,V,DU,font):
    from common import names,NAMES
    M=[{'id':i,'name':NAMES.get(i,'P%d'%i),'c':k%4,'shiny':i==6} for k,i in enumerate([1,4,6,7,25,94,129,130,143,150,133,249])]
    ev=[0,4000]+[t for r in (9000,17000,25000) for t in (r,r+1000,r+1700,r+2400,r+3100,r+6000)]
    g={'Test':{'mons':M,'texts':{'rule1':'Alle mit vier Beinen fliegen raus','rule2':'Keine Starter','rule3':'Kein Feuer','tFoot':'Wie weit bist du gekommen?'},'takt':{'ev':ev,'dur':[],'intro':True,'cd':True,'cdSpeed':'tap','clip':os.path.basename(V)}}}
    await pg.evaluate("([n,g])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('auslese-folgen',JSON.stringify(g));localStorage.setItem('auslese-countdown',JSON.stringify({on:true,speed:'tap',intro:true,wip:true}));localStorage.setItem('auslese-gesicht',JSON.stringify({on:true,c:{x:540,y:760,w:560,r:1.3},p:null}));}",[names(),g])
    await pg.reload();await font();await pg.evaluate("()=>showMainAppView('auslese')");await pg.wait_for_timeout(800)
    await pg.evaluate("()=>{document.getElementById('au-gSel').value='Test';document.getElementById('au-gLoad').click()}");await pg.set_input_files('#au-taClipF',V);await pg.wait_for_timeout(2500);print(await pg.text_content('#au-taState'))
    return '#ausleseView','auslese-folgen'
