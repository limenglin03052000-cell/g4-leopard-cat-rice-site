// Run against a local HTTP preview with Playwright installed.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const base = process.env.BASE_URL || "http://127.0.0.1:8765";
const chapters = ["intro", "cat", "land", "risk", "coexist", "future"];
async function checkAudio(page) {
  const button = page.locator("#soundscape-toggle");
  assert.equal(await button.getAttribute("aria-pressed"), "false");
  await button.click();
  await page.waitForSelector("#soundscape-toggle[aria-pressed=true]", {
    timeout: 6000,
  });
  await button.click();
  assert.equal(await button.getAttribute("aria-pressed"), "false");
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  const errors = [];
  try {
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
      [320, 640],
      [844, 390],
    ]) {
      const page = await browser.newPage({ viewport: { width, height } });
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(base + "/index.html");
      await page.evaluate(() => document.fonts.ready);
      await checkAudio(page);
      await page.waitForFunction(
        () => document.querySelector(".hero-image-full")?.naturalWidth === 2048,
      );
      for (const i of [0, 1, 2, 3, 4, 5, 4, 2, 0]) {
        await page.evaluate(
          (i) => scrollTo({ top: i * innerHeight, behavior: "instant" }),
          i,
        );
        await page.waitForFunction(
          ({ i, chapters }) =>
            document.querySelector("output").textContent === "0" + i &&
            document
              .querySelector(".stage section:not([inert]) a")
              ?.getAttribute("href") ===
              "exhibit-" + chapters[i] + ".html",
          { i, chapters },
          { timeout: 2500 },
        );
        await page.waitForTimeout(350);
        if (i === 1) {
          // Stopping and starting near a boundary must not re-fold the current sheet.
          const sheet = page.locator(".stage section:not([inert])");
          const before = await sheet.evaluate((el) => el.outerHTML);
          for (const offset of [1.3, 1.51, 1.48]) {
            await page.evaluate(
              (y) => scrollTo({ top: y * innerHeight, behavior: "instant" }),
              offset,
            );
            await page.waitForTimeout(150);
            assert.equal(await sheet.evaluate((el) => el.outerHTML), before);
          }
        }
        const bounds = await page.evaluate(() => {
          const copy = document
            .querySelector(".stage section:not([inert])")
            .getBoundingClientRect();
          return [
            copy.top,
            copy.bottom,
            document.querySelector(".topbar").getBoundingClientRect().bottom,
            document.querySelector(".journey-controls").getBoundingClientRect()
              .top,
          ];
        });
        assert(
          bounds[0] >= bounds[2] - 2 && bounds[1] <= bounds[3] + 2,
          width + " scene " + i + " overlap " + bounds,
        );
      }
      assert.equal(await page.locator(".toc-list a").count(), 5);
      await page.click("#menu-toggle");
      assert(await page.isVisible("#site-nav"));
      await page.keyboard.press("Escape");
      await page.mouse.wheel(0, height);
      await page.waitForFunction(
        () => document.querySelector("output").value === "01",
      );
      await page.close();
      console.log(
        width,
        "cover, chapter links, reverse scrolling, controls and audio OK",
      );
    }
    const local = await browser.newPage();
    await local.goto(pathToFileURL(process.cwd() + "/index.html").href);
    await checkAudio(local);
    const fail = await browser.newPage();
    await fail.route("**/home-rice-field.png", (route) => route.abort());
    await fail.goto(base + "/index.html");
    await fail.waitForFunction(() =>
      document
        .querySelector(".hero-stage")
        .classList.contains("home-photo-ready"),
    );
    assert(
      (await fail.locator(".hero-image").getAttribute("src")).startsWith(
        "data:image/webp",
      ),
    );
    const reduced = await browser.newPage({ reducedMotion: "reduce" });
    await reduced.goto(base + "/index.html");
    await reduced.click("#scroll");
    await reduced.waitForSelector(
      '.stage section:not([inert]) a[href="exhibit-cat.html"]',
    );
    assert.equal(await reduced.locator(".grain").isVisible(), false);
    const nojs = await browser.newPage({ javaScriptEnabled: false });
    await nojs.goto(base + "/index.html");
    assert.equal(await nojs.locator(".toc-list a:visible").count(), 5);
    assert.deepEqual(errors, []);
    console.log(
      "Local audio, image fallback, reduced motion and no-JS navigation OK",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
