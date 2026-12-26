const { chromium } = require('playwright');
const assert=require('node:assert/strict');
const pages=['index','exhibit-intro','exhibit-cat','exhibit-land','exhibit-risk','exhibit-coexist','exhibit-future','exhibit-sources'];
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const ctx=await browser.newContext({reducedMotion:'reduce'});
 const page=await ctx.newPage(); const errors=[], externalFailures=[]; page.on('requestfailed',r=>{if(!r.url().startsWith(process.env.EXHIBIT_URL||'http://127.0.0.1:8765'))externalFailures.push(r.url());});page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(process.env.EXHIBIT_URL||'http://127.0.0.1:8765'))errors.push(r.status()+' '+r.url())});
 const base=process.env.EXHIBIT_URL||'http://127.0.0.1:8765';
 let n=0,clicks=0,links=0;
 for(const [width,height] of [[1440,900],[820,1180],[390,844],[320,700]]){
  await page.setViewportSize({width,height});
  for(const p of pages){
   await page.goto(base+'/'+p+'.html',{waitUntil:'domcontentloaded'});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,p+' overflow '+width);
   if(['exhibit-cat','exhibit-land','exhibit-risk','exhibit-coexist','exhibit-future'].includes(p)){
    assert.equal(await page.locator('main details[open]').count(),0,p+' disclosure initially open');
    const links=await page.locator('main a[href^="http"]:visible').evaluateAll(as=>as.map(a=>({section:a.closest('section')?.id,href:a.href})));
    assert.ok(links.every(a=>a.section==='s2-1'||a.section==='s4-5'),p+' exposed reference links');
    for(const summary of await page.locator('main details:not(.cat-image-info):not(.v2-image-info)>summary:visible').all()){
     const detail=summary.locator('..');
     await summary.click();
     assert.equal(await detail.getAttribute('open'),'');
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,p+' extension overflow '+width);
     await summary.click();
     assert.equal(await detail.getAttribute('open'),null);
    }
   }
   if(p==='exhibit-cat'){await page.locator('#s1-1 .documentary-extension summary').first().click();await page.locator('#s1-3 .scene-3-2 summary').first().click();assert.equal(await page.locator('.diet-row').count(),4);}
   await page.evaluate(()=>document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager'));
   await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
   // The parchment extends beyond the text column. Check real media
   // bounds so a viewport-wide image cannot escape the paper unnoticed.
   const spills = await page.evaluate(() => {
    const errors = [];
    for (const sheet of document.querySelectorAll('.story-block')) {
     const box = sheet.getBoundingClientRect();
     const gutter = Math.abs(parseFloat(getComputedStyle(sheet, '::before').left));
     for (const media of sheet.querySelectorAll('img,svg,iframe')) {
      const r = media.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (r.left < box.left-gutter+2 || r.right > box.right+gutter-2 ||
          r.top < box.top+8 || r.bottom > box.bottom-8) {
       errors.push([sheet.id, media.getAttribute('src') || media.tagName]);
      }
     }
    }
    return errors;
   });
   assert.deepEqual(spills, [], p+' media outside scroll at '+width);
   const imageInfo=page.locator('.documentary-photo:visible .v2-image-info summary').first();
   if(await imageInfo.count()){await imageInfo.click();assert.equal(await imageInfo.locator('..').getAttribute('open'),'');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,p+' information overflow '+width);await imageInfo.click();assert.equal(await imageInfo.locator('..').getAttribute('open'),null);}
   if(p==='exhibit-cat'){await page.locator('#s1-1 .documentary-extension summary').first().click();await page.locator('#s1-3 .scene-3-2 summary').first().click(); const oldInfo=page.locator('.prey-gallery .cat-image-info summary').first();await oldInfo.click();assert.equal(await oldInfo.locator('..').getAttribute('open'),'');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,p+' legacy photo info overflow '+width);await oldInfo.click();assert.equal(await oldInfo.locator('..').getAttribute('open'),null);}
   if(p!=='index'){
    await page.locator('#menu-toggle').click();assert.equal(await page.locator('#site-nav').isVisible(),true);
    await page.keyboard.press('Escape');assert.equal(await page.locator('#site-nav').isVisible(),false);
    await page.locator('#font-size').click();assert.equal(await page.locator('html').evaluate(e=>e.classList.contains('large-type')),true);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,p+' large font overflow '+width);
    await page.locator('#font-size').click();
   }
   for(const group of await page.locator('[data-interactive]').all()){
    for(const b of await group.locator('button[data-choice]').all()){
     await b.click(); const id=await b.getAttribute('aria-controls');
     assert.equal(await group.locator('[data-panel]:visible').count(),1);
     assert.equal(await page.locator('#'+id).isVisible(),true);
     assert.equal(await b.getAttribute('aria-pressed'),'true');
     const photo=group.locator('[data-panel]:visible .documentary-photo img');
     if(await photo.count())assert.equal(await photo.first().evaluate(i=>i.complete&&i.naturalWidth>0),true);
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,p+' panel overflow '+width); clicks++;
    }
   }
   if(p==='exhibit-cat'){for(const button of await page.locator('.feature-switch button[data-feature]').all()){await button.click();assert.equal(await page.locator('#'+await button.getAttribute('aria-controls')).isVisible(),true);assert.equal(await page.locator('.feature-details article:visible').count(),1);clicks++;}}
   if(width===1440){
    const hrefs=await page.locator('a[href]').evaluateAll(as=>as.map(a=>a.getAttribute('href')));
    for(const href of hrefs){
     if(/^https?:/.test(href))continue;
     const u=new URL(href,base+'/'+p+'.html');
     if(u.pathname.endsWith('.html')){
      const resp=await ctx.request.get(u.href.split('#')[0]);assert.equal(resp.status(),200,href);
      if(u.hash){const txt=await resp.text();assert.ok(new RegExp('id=["\\\']'+decodeURIComponent(u.hash.slice(1))+'["\\\']').test(txt),p+' bad anchor: '+href);}
      links++;
     }
    }
    await page.evaluate(()=>scrollTo(0,0));
    await page.screenshot({path:'/tmp/'+p+'-desktop.png',fullPage:true});
   }
   if(width===390){await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'/tmp/'+p+'-mobile.png',fullPage:true});}
   n++;
  }
 }
 // Check actual normal-motion V13 scroll and index navigation.
 const regular=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
 regular.on('pageerror',e=>errors.push(e.message));
 await regular.goto(base+'/index.html');
 await regular.locator('#exhibition-index').scrollIntoViewIfNeeded();
 await regular.waitForTimeout(150);
 assert.equal(await regular.locator('.toc-list a').count(),5);
 await regular.locator('.toc-list a').first().click();
 assert.ok(regular.url().endsWith('exhibit-cat.html'));
 // No JS still exposes all content.
 const nojs=await browser.newContext({javaScriptEnabled:false});
 const staticPage=await nojs.newPage();
 await staticPage.goto(base+'/exhibit-cat.html');
 assert.equal(await staticPage.locator('.feature-details article:visible').count(),3);
 // Broken local image must collapse its own figure, not the text or interactive panel.
 const failCtx=await browser.newContext();await failCtx.route('**/assets/room-02/02-3-jiji-paddy.webp',route=>route.abort());
 const failPage=await failCtx.newPage();await failPage.goto(base+'/exhibit-land.html');await failPage.locator('#s2-3').scrollIntoViewIfNeeded();
 await failPage.waitForFunction(()=>document.querySelector('[data-image-slot="02-3-jiji-paddy"]').hidden);
 assert.equal(await failPage.locator('#habitat-types-paddy p').isVisible(),true);await failCtx.close();
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({viewportPageChecks:n,interactionClicks:clicks,internalLinks:links,errors,externalFailures:[...new Set(externalFailures)],normalOpening:true,noJsFallback:true}));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
