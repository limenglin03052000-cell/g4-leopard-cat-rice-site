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

