"""Check all local routes, anchors, image assets, section counts and control wiring.
Run from project root: python tests/check-static.py (requires lxml).
"""
from pathlib import Path
from urllib.parse import urlsplit, unquote
from lxml import html
import re
from collections import Counter

root=Path(__file__).resolve().parents[1]
pages={p.name:html.parse(str(p)) for p in root.glob('*.html')}
expected={'exhibit-intro.html':0,'exhibit-cat.html':4,'exhibit-land.html':4,'exhibit-risk.html':4,'exhibit-coexist.html':6,'exhibit-future.html':5,'exhibit-sources.html':5}
link_count=asset_count=interaction_count=0
for name,doc in pages.items():
 assert not doc.parser.error_log, (name, list(doc.parser.error_log))
 ids=Counter(doc.xpath('//*[@id]/@id'))
 assert all(c==1 for c in ids.values()),(name,ids)
 assert len(doc.xpath('//h1'))==1,(name,'heading')
 if name in expected:
  assert len(doc.xpath('//section[contains(concat(" ",normalize-space(@class)," ")," story-block ")]'))==expected[name]
  assert doc.xpath('//nav[@id="site-nav"]//a[@aria-current="page"]'),name
  assert len(doc.xpath('//nav[contains(@class,"room-pagination")]/a'))==3,name
 for link in doc.xpath('//a/@href | //link/@href | //script/@src | //img/@src'):
  u=urlsplit(link)
  if u.scheme or u.netloc: continue
  dest=unquote(u.path) or name
  assert (root/dest).is_file(),(name,'missing',link)
  if u.fragment and dest in pages:
   assert pages[dest].xpath('//*[@id=$id]',id=unquote(u.fragment)),(name,'missing anchor',link)
  if dest.endswith('.html'): link_count+=1
  else: asset_count+=1
 for group in doc.xpath('//*[@data-interactive]'):
  buttons=group.xpath('.//button[@data-choice]')
  panels=group.xpath('.//*[@data-panel]')
  assert len(buttons)==len(panels)>0
  assert sum(b.get('aria-pressed')=='true' for b in buttons)==1
  for b in buttons:
   key=b.get('data-choice')
   target=b.get('aria-controls')
   assert len(group.xpath('.//*[@id=$id and @data-panel=$key]',id=target,key=key))==1,(name,key)
  interaction_count+=len(buttons)
 for img in doc.xpath('//img'):
  assert img.get('alt'),name
for f in (root/'css').glob('*.css'):
 text=f.read_text()
 # Basic delimiter/string validation; not a browser CSS conformance test.
 text=re.sub(r'/\*.*?\*/','',text,flags=re.S)
 text=re.sub(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'','',text)
 stack=[]
 for c in text:
  if c in '({[':stack.append(c)
  elif c in ')}]':assert stack and '({['[')}]'.index(c)]==stack.pop(),f
 assert not stack,f
assert len(pages['index.html'].xpath('//div[@class="toc-list"]/a'))==5
assert '田間的共生' not in ''.join((root/n).read_text() for n in pages)
print(f'{len(pages)} pages | {sum(expected.values())} content sections | {link_count} local routes/anchors | {asset_count} asset refs | {interaction_count} interactive controls | no structural errors')
