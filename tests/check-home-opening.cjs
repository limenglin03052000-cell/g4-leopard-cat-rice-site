// Run against the existing local server: node tests/check-home-opening.cjs
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = process.env.BASE_URL || "http://127.0.0.1:8000";
const isPreview = () => document.querySelector(".hero-image").currentSrc.startsWith("data:image/webp;base64,");
const isFull = () => document.querySelector(".hero-image-full")?.naturalWidth === 2048 &&
  document.querySelector(".hero-image-full").currentSrc.endsWith("/home-rice-field.png");
const openingReady = () => document.querySelector(".hero-stage").classList.contains("home-copy-ready");
const state = () => {
  const stage = document.querySelector(".hero-stage");
  const photo = document.querySelector(".hero-photo");
  const image = document.querySelector(".hero-image");
  const title = document.querySelector(".hero-left");
  return {
    stage: stage.getBoundingClientRect().top,
    titleTop: title.getBoundingClientRect().top,
    opacity: Number(getComputedStyle(title).opacity),
    transform: getComputedStyle(photo).transform,
    filter: getComputedStyle(image).filter,
    background: getComputedStyle(photo).backgroundImage,
    indexBackground: getComputedStyle(document.querySelector(".hero-index")).backgroundColor,
    overflow: document.documentElement.scrollWidth - innerWidth
  };
};
(async () => {
  const browser = await chromium.launch({headless:true, ...(process.env.CHROMIUM_EXECUTABLE ? {executablePath:process.env.CHROMIUM_EXECUTABLE} : {})});
  const errors = [];
  try {
    for (const width of [1440,820,390,320]) {
      const context = await browser.newContext({viewport:{width,height:width>820?900:width>390?1180:844},reducedMotion:"no-preference"});
      const page = await context.newPage();
      page.on("pageerror", error => errors.push(error.message));
      // Cold cache and delayed original: the photograph is already visible.
      let release;
      const gate = new Promise(resolve => { release=resolve; });
      await page.route("**/home-rice-field.png", async route => { await gate; await route.continue(); });
      await page.goto(base+"/index.html",{waitUntil:"domcontentloaded"});
      await page.waitForFunction(openingReady);
      assert.equal(await page.evaluate(isPreview),true);
      assert.equal(await page.locator(".hero-photo").count(),1);
      assert.equal(await page.locator(".hero-image:visible").count(),1);
      assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector(".hero-image")).filter),"blur(7px)");
      release();
      await page.waitForFunction(isFull);
      await page.waitForFunction(()=>document.querySelector(".hero-stage").classList.contains("home-photo-ready"));
      await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector(".hero-foot")).opacity)===1 &&
        ["none","blur(0px)"].includes(getComputedStyle(document.querySelector(".hero-image")).filter));
      const start=await page.evaluate(state);
      assert.equal(start.background,"none");
      assert.equal(start.overflow,0);
      await page.evaluate(()=>window.scrollTo({top:Math.round(innerHeight*.8),behavior:"instant"}));
      await page.waitForFunction(previous => getComputedStyle(document.querySelector(".hero-photo")).transform !== previous,start.transform,{timeout:5000});
      const middle=await page.evaluate(state);
      assert.ok(Math.abs(middle.stage)<2);
      assert.ok(Math.abs(middle.titleTop-start.titleTop)<2);
      assert.equal(middle.opacity,1);
      assert.notEqual(middle.transform,start.transform);
      await page.evaluate(()=>window.scrollTo({top:document.querySelector(".hero-journey").offsetHeight,behavior:"instant"}));
      await page.waitForFunction(()=>!document.documentElement.classList.contains("opening-active"),null,{timeout:5000});
      assert.equal(await page.locator(".hero-index .toc-list a").count(),5);
      assert.equal((await page.evaluate(state)).indexBackground,"rgb(228, 229, 215)");
      assert.equal((await page.evaluate(state)).overflow,0);
      assert.ok(await page.locator("#menu-toggle").isVisible());
      await page.locator("#menu-toggle").click();
      assert.ok(await page.locator("#site-nav").isVisible());
      await context.close();
      console.log(width+"px: preview, full image, pan, fixed text, index, menu OK");
    }
    const fail = await browser.newPage();
    fail.on("pageerror", error=>errors.push(error.message));
    await fail.route("**/home-rice-field.png",route=>route.abort());
    await fail.goto(base+"/index.html");
    await fail.waitForFunction(()=>document.querySelector(".hero-stage").classList.contains("home-photo-ready"));
    assert.equal(await fail.evaluate(isPreview),true);
    await fail.close();
    const reduced = await browser.newPage({reducedMotion:"reduce"});
    await reduced.goto(base+"/index.html");
    await reduced.waitForFunction(isFull);
    assert.equal(await reduced.evaluate(()=>getComputedStyle(document.querySelector(".hero-image")).filter),"none");
    await reduced.close();
    const nojs=await browser.newPage({javaScriptEnabled:false});
    await nojs.goto(base+"/index.html");
    assert.equal(await nojs.locator(".hero-image").isVisible(),false);
    assert.ok((await nojs.evaluate(state)).background.includes("home-rice-field.png"));
    await nojs.close();
    assert.deepEqual(errors,[]);
    console.log("Original failure, reduced motion, no JavaScript: OK");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exit(1)});
