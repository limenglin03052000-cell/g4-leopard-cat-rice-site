"""VFinal-18 structure and optional browser checks."""
from pathlib import Path
from lxml import html
import os, sys
ROOT=Path(__file__).resolve().parents[1]
NAMES=['cat','land','risk','coexist','future']
EXPECTED=[[1,2,3],[1,2,3,4],[1,2,3],[1,2,3,4,5],[1,3,5]]
TITLES=[['石虎是誰？','石虎的日常','石虎與農田'],['石虎生活在哪裡？','從南投到瑞田','淺山，不只是一種棲地','同一片田，兩種日常'],['被切開的家園','農田中的風險','農民的難題'],['鹿光米農場','友善石虎農作與有機農業','對土地友善的耕作','從稻穀到日曬米','一粒米的價值'],['讓友善農作持續下去','從產地到餐桌','讓土地延續']]
for room,(name,nums,titles) in enumerate(zip(NAMES,EXPECTED,TITLES),1):
    doc=html.parse(str(ROOT/f'exhibit-{name}.html'))
    ids=[f's{room}-{i}' for i in nums]
    assert doc.xpath('//section[contains(@class,"story-block")]/@id')==ids
    assert doc.xpath('//section[contains(@class,"story-block")]//h2/text()')==titles
    assert doc.xpath('//nav[@class="room-toc"]/a/@href')==['#'+i for i in ids]
    assert not doc.xpath('//*[@data-quiz]')
    for img in doc.xpath('//img[@src]'):
        src=img.get('src')
        assert src.startswith('https://') or (ROOT/src).is_file(),src
assert sum(map(len,EXPECTED))==18
source=html.parse(str(ROOT/'exhibit-sources.html'))
for i in range(1,15): assert source.xpath(f'//*[@id="S{i:02}"]')
print('VFinal-18: 18 sections, titles, anchors and local images checked.')


# Every selected documentary exhibit must point to its actual manifest record,
# use immutable original bytes unless replaced with a verified higher-resolution
# original, and retain local dimensions, accessible information, and provenance.
import json, csv
from PIL import Image
registry=json.loads((ROOT/'data/rooms-v2-images.js').read_text().split('window.neighborsRoomV2Images = ',1)[1].strip().rstrip(';'))
pack=ROOT/'room-01-images/VFinal18-image-quality-reviewed (1)'
manifest={Path(r['file']).stem:r for r in csv.DictReader((pack/'image-manifest.csv').open(encoding='utf-8-sig'))}
seen=set()
expected_interactions={'land-scale':3,'habitat-types':4,'habitat-connect':2,'farm-method':3}
for name in NAMES:
    doc=html.parse(str(ROOT/f'exhibit-{name}.html'))
    for g in doc.xpath('//*[@data-interactive]'):
        assert len(g.xpath('.//button[@data-choice]'))==expected_interactions.pop(g.get('data-interactive'))
    for fig in doc.xpath('//figure[contains(concat(" ",normalize-space(@class)," ")," documentary-photo ")]'):
        key=fig.get('data-image-slot'); assert key not in seen and key in registry and key in manifest,key
        seen.add(key); r=registry[key]; original=manifest[key]
        assert fig.get('data-image-path')==r['path']
        images=fig.xpath('.//img'); assert len(images)==1,key
        i=images[0]; assert i.get('src')==r['path'] and i.get('loading')=='lazy',key
        with Image.open(ROOT/r['path']) as im:
            assert im.size==(int(i.get('width')),int(i.get('height')))==(r['width'],r['height']),key
            im.verify()
        assert r['maxDisplayCssPx']<=r['width']*.75,key
        assert r['sourceUrl']==original['source_url'] and r['credit']==original['credit'],key
        assert fig.xpath('.//details/summary[@aria-label]') and fig.xpath('.//figcaption'),key
        assert r['sourceUrl'] in fig.xpath('.//a/@href'),key
        if (ROOT/r['path']).read_bytes()!=(pack/original['file']).read_bytes():
            assert r['width']>int(original['width']) and r['height']>int(original['height']),key
        for field in ('title','photographer','sourceUrl','license','place','year','caption','credit'):
            assert r[field],(key,field)
    assert not doc.xpath('//figure[contains(@class,"documentary-photo") and @hidden]')
assert not expected_interactions
assert seen==set(registry)
assert all(k in seen for k,r in manifest.items() if r['priority']=='主選')
cat=html.parse(str(ROOT/'exhibit-cat.html'))
assert len(cat.xpath('//*[@class="diet-row"]'))==4 and cat.xpath('//*[@class="cat-network"]//svg')
assert len(cat.xpath('//*[@class="feature-switch"]/button[@data-feature]'))==3
land=html.parse(str(ROOT/'exhibit-land.html'))
assert len(land.xpath('//*[@data-interactive="land-scale"]//iframe'))==2
assert land.xpath('//*[@id="land-scale-local"]//*[contains(text(),"完全不代表石虎目擊或監測紀錄")]')
assert '南投草屯' in registry['05-3-caotun-closing-landscape']['caption']
print(f'{len(seen)} new documentary figures: bytes/dimensions/sources/widths and 4 interaction groups verified.')
