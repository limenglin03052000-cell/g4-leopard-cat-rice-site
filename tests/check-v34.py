"""Static + optional real-browser checks of V34.
Run: python tests/check-v34.py
Browser: python tests/check-v34.py --browser (Playwright + installed Chromium).
Start python -m http.server 8765 from project root for browser checks.
"""
from pathlib import Path
from collections import Counter
from lxml import html
import os, sys
ROOT = Path(__file__).resolve().parents[1]
NAMES = ['land', 'risk', 'coexist', 'future']
COUNTS = [4, 4, 6, 5]
docs = {n: html.parse(str(ROOT / f'exhibit-{n}.html')) for n in NAMES}
slots = []
for n, count, doc in zip(NAMES, COUNTS, docs.values()):
    room = NAMES.index(n) + 2
    assert doc.xpath('//section[@data-section]/@id') == [f's{room}-{i}' for i in range(1, count+1)]
    assert doc.xpath('//nav[@class="room-toc"]/a/@href') == [f'#s{room}-{i}' for i in range(1,count+1)]
    assert not any(x in doc.xpath('//main')[0].text_content() for x in ['待查證','展件／版面','製作說明','來源待確認'])
    assert not doc.xpath('//main//img')  # V34 no licensed new photographs supplied
    for f in doc.xpath('//*[@data-image-slot]'):
        assert 'hidden' in f.attrib and f.get('data-image-path').startswith(f'assets/room-0{room}/')
        slots.append(f.get('data-image-slot'))
assert len(slots)==len(set(slots))==24
source = html.parse(str(ROOT/'exhibit-sources.html'))
for i in range(1, 15):
    assert source.xpath(f'//*[@id="S{i:02}"]')
future=docs['future']
assert future.xpath('//section[@id="s5-1"]//table//td/text()') == ['125,306','134,532','3,488','5,408','35.93','24.88']
assert all(x in future.xpath('//section[@id="s5-2"]')[0].text_content() for x in ['20,000','10,000','3,000','60,000'])
assert all(x in docs['coexist'].xpath('//section[@id="s4-6"]')[0].text_content() for x in ['55','99.70','2026 年 8 月 12 日'])
print('V34: 19 subtopics, 24 unique media slots, 14 sources, supplied figures checked.')
if '--browser' in sys.argv:
    from playwright.sync_api import sync_playwright
    base=os.environ.get('EXHIBIT_URL','http://127.0.0.1:8765')
    with sync_playwright() as p:
        opts={'args':['--no-sandbox']}
        if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
        browser=p.chromium.launch(**opts)
        pages=0; checks=0
        ctx=browser.new_context(reduced_motion='reduce')
        page=ctx.new_page()
        errors=[]
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.on('response', lambda resp: errors.append(f'{resp.status} {resp.url}') if resp.status>=400 else None)
        for width,height in [(1440,900),(820,1180),(390,844),(320,700)]:
            page.set_viewport_size({'width':width,'height':height})
            for n in ['index','exhibit-cat','exhibit-sources'] + ['exhibit-'+n for n in NAMES]:
                page.goto(f'{base}/{n}.html')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (n,width,'overflow')
                if n.startswith('exhibit-'):
                    page.locator('#menu-toggle').click()
                    assert page.locator('#site-nav').is_visible()
                    page.keyboard.press('Escape')
                    assert not page.locator('#site-nav').is_visible()
                    page.locator('#font-size').click()
                    assert page.evaluate('document.documentElement.classList.contains("large-type")')
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (n,width,'large overflow')
                    page.locator('#font-size').click()
                for group in page.locator('[data-interactive]').all():
                    for b in group.locator('button[data-choice]').all():
                        b.click()
                        assert page.locator('#'+b.get_attribute('aria-controls')).is_visible()
                        assert group.locator('[data-panel]:visible').count()==1
                        checks+=1
                if n=='exhibit-future':
                    page.locator('[data-quiz] input[value=everyone]').check()
                    assert page.locator('[data-quiz-answer]').get_attribute('open') is not None
                pages+=1
        static=browser.new_context(java_script_enabled=False).new_page()
        for n in NAMES:
            static.goto(f'{base}/exhibit-{n}.html')
            for group in static.locator('[data-interactive]').all():
                assert group.locator('[data-panel]:visible').count()==group.locator('[data-panel]').count()
        assert not errors,errors
        print(f'Browser: {pages} viewport-page checks; {checks} interaction changes; no-JS fallback OK.')
        browser.close()
