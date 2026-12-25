const { chromium } = require('playwright');
const assert=require('node:assert/strict');
const pages=['index','exhibit-intro','exhibit-cat','exhibit-land','exhibit-risk','exhibit-coexist','exhibit-future','exhibit-sources'];
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const ctx=await browser.newContext({reducedMotion:'reduce'});
 const page=await ctx.newPage(); const errors=[]; page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 const base=process.env.EXHIBIT_URL||'http://127.0.0.1:8765';
 let n=0,clicks=0,links=0;
 for(const [width,height] of [[1440,900],[820,1180],[390,844],[320,700]]){
  await page.setViewportSize({width,height});
  for(const p of pages){
   await page.goto(base+'/'+p+'.html',{waitUntil:'networkidle'});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,p+' overflow '+width);
   await page.evaluate(()=>document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager'));
   await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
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
     assert.equal(await b.getAttribute('aria-pressed'),'true'); clicks++;
    }
   }
   if(p==='exhibit-cat'){for(const button of await page.locator('.feature-switch button[data-feature]').all()){await button.click();assert.equal(await page.locator('#'+await button.getAttribute('aria-controls')).isVisible(),true);clicks++;}}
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
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({viewportPageChecks:n,interactionClicks:clicks,internalLinks:links,errors,normalOpening:true,noJsFallback:true}));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
