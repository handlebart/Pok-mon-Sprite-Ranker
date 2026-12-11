"""Kategorie-Quiz: kompletter Dreh (6 Felder, richtig/falsch/keine Antwort), Ablauf teilen,
dann „Fertigstellen“ mit Probe-Uhr (ohne Video) und Standbilder an mehreren Stellen.
Aufruf: python3 kq1.py   (vorher out.html mit „kq“ bauen)"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**LAUNCH)
        pg = await b.new_page(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
        e = []
        pg.on('pageerror', lambda x: e.append(str(x)))
        pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
        await pg.route('**/pokeapi.co/**', lambda r: r.fulfill(status=503, body=''))
        await pg.goto('file://' + OUT)
        await pg.evaluate("()=>showMainAppView('kq')")
        await pg.wait_for_timeout(500)
        await pg.click('#kq-start')
        plan = ['ok', 'wrong', 'ok', 'none', 'ok', 'ok']
        for i, how in enumerate(plan):
            await pg.wait_for_timeout(500)
            await pg.click(f'.kq-opb[data-i="{i}"]')
            await pg.wait_for_timeout(600)
            if how == 'ok':
                await pg.click('#kq-list .kq-li.fit')
            elif how == 'none':
                await pg.click('#kq-noAns')
            else:
                for n in ['Bisasam', 'Pikachu', 'Relaxo', 'Glurak', 'Karpador']:
                    await pg.fill('#kq-q', n)
                    if await pg.query_selector('#kq-list .kq-li:not(.fit)'):
                        await pg.click('#kq-list .kq-li:not(.fit)')
                        break
        await pg.click('#kq-start')
        grid = await pg.eval_on_selector_all('.kq-opb', 'e=>e.map(x=>x.className.split(" ")[1])')
        print('Raster:', grid)
        async with pg.expect_download() as dl:
            await pg.click('#kq-exp')
        d = json.loads(open(await (await dl.value).path()).read())
        print('Ablauf:', len(d['ev']), 'Tipps')
        assert len(d['ev']) == 12 and grid.count('ok') >= 3, 'Ablauf unvollständig'
        await pg.click('#kq-mode [data-m="post"]')
        await pg.wait_for_timeout(300)
        stage = await pg.query_selector('#kqView .hbw-stage')
        for name, k in [('kq_banner', 0), ('kq_pop', 1), ('kq_wrong', 3)]:
            await pg.click(f'[data-go="{k}"]')       # springt 1 s vor das Ereignis
            await pg.click('#kq-play'); await pg.wait_for_timeout(1900); await pg.click('#kq-play')
            await stage.screenshot(path=os.path.join(SHOTS, name + '.png'))
        print(await pg.inner_text('#kq-vtime'), e)
        ex = await pg.inner_text('#kqView .kq-exb')
        print('z. B.-Ecke:', ex.replace('\n', ' '))
        assert 'Z. B.' in ex.upper(), 'kein Beispiel bei Falsch'
        # Anordnen: Raster nach unten ziehen, „z. B.“ verkleinern
        await pg.click('#kq-arr')
        await pg.wait_for_timeout(300)
        bb = await (await pg.query_selector('#kqView .kq-stack')).bounding_box()
        await pg.mouse.move(bb['x'] + 30, bb['y'] + 30); await pg.mouse.down()
        for k in range(1, 11):
            await pg.mouse.move(bb['x'] + 30, bb['y'] + 30 + 12 * k)
        await pg.mouse.up()
        await pg.click('#kq-arrSel [data-k="ex"]')
        await pg.eval_on_selector('#kq-arrS', 'e=>{e.value=70;e.dispatchEvent(new Event("input"))}')
        tr = await pg.eval_on_selector('#kqView .kq-stack', 'e=>e.style.translate')
        sc = await pg.eval_on_selector('#kqView .kq-exb', 'e=>e.style.scale')
        print('Anordnen:', tr, sc)
        assert tr.startswith('0cqw') and 'cqh' in tr and sc == '0.7', 'Anordnen wirkt nicht'
        await stage.screenshot(path=os.path.join(SHOTS, 'kq_arrange.png'))
        async with pg.expect_download() as dl:
            await pg.click('#kq-exp')
        d = json.loads(open(await (await dl.value).path()).read())
        assert d['lay']['shorts']['stack']['y'] > 0 and d['lay']['shorts']['ex']['s'] == 0.7, 'Anordnung nicht im Ablauf'
        await pg.click('#kq-arr')
        await pg.click('[data-go="3"]'); await pg.click('#kq-play'); await pg.wait_for_timeout(1900); await pg.click('#kq-play')
        await stage.screenshot(path=os.path.join(SHOTS, 'kq_wrong_moved.png'))
        # Stapel: Ende (auseinandergezogen), waagrecht und senkrecht
        await pg.eval_on_selector('#kq-scrub', 'e=>{e.value=1000;e.dispatchEvent(new Event("input"))}')
        await pg.wait_for_timeout(400)
        sc = await pg.eval_on_selector_all('#kqView .kq-stack .kq-sc', 'e=>e.length')
        print('Stapel-Kreise:', sc)
        assert sc == 6, 'Stapel unvollständig'
        await stage.screenshot(path=os.path.join(SHOTS, 'kq_end.png'))
        await pg.click('#kq-dir [data-v="v"]'); await pg.wait_for_timeout(400)
        await stage.screenshot(path=os.path.join(SHOTS, 'kq_end_v.png'))
        await pg.click('#kq-dir [data-v="h"]')
        assert not e, e
        assert not e
        await b.close()

asyncio.run(main())
