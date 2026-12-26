(() => {
  if (document.querySelector(".hero-journey")) {
    const $ = (selector) => document.querySelector(selector);
    const scenes = [...document.querySelectorAll(".stage section")];
    const images = [...document.querySelectorAll(".stage .art > *")];
    const journey = $(".hero-journey"),
      stage = $(".hero-stage");
    const [prev, next] = document.querySelectorAll(".arrows button");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");

    const last = scenes.length - 1;
    const clamp = (x) => Math.min(1, Math.max(0, x));
    let current = -1;

    for (let i = 0; i < 26; i++) {
      const light = document.createElement("i");
      light.style.cssText =
        "left:" +
        ((i * 37) % 100) +
        "%;top:" +
        (38 + ((i * 23) % 58)) +
        "%;animation-delay:-" +
        i * 0.73 +
        "s";
      $(".lights").append(light);
    }

    const chapters = scenes.map((scene, index) => {
      const heading = scene.querySelector("h1,h2");
      const letters = [];
      heading.setAttribute("aria-label", heading.textContent);
      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (const node of nodes) {
        node.replaceWith(
          ...Array.from(node.data, (character) => {
            const glyph = document.createElement("em");
            glyph.textContent = character;
            letters.push(glyph);
            return glyph;
          }),
        );
      }
      const copy = document.createElement("div");
      copy.className = "copy";
      copy.append(...scene.childNodes);
      scene.append(copy);
      if (index)
        scene.insertAdjacentHTML(
          "afterbegin",
          '<div class="paper" aria-hidden="true"><div class="roller"></div></div>',
        );
      return {
        scene,
        letters,
        copy,
        body: copy.querySelector("p"),
        label: copy.querySelector(".label"),
      };
    });

    const ease = (value) => {
      const x = clamp(value);
      return x * x * (3 - 2 * x);
    };
    function reveal({ scene, letters, copy, body, label }, i, t) {
      const offset = i - t;
      const distance = Math.abs(offset);
      const direction = Math.sign(offset);
      scene.inert = distance > 0.5 || i !== Math.round(t);
      scene.style.visibility = distance > 0.53 ? "hidden" : "visible";
      if (distance > 0.53) return;
      scene.style.opacity = 1 - ease((distance - 0.445) / 0.085);
      const fold = ease((distance - 0.13) / 0.4);
      scene.style.transform = "translateY(" + direction * fold * 7 + "vh)";
      if (i) {
        scene.style.setProperty("--fold", fold * 98 + "%");
        scene.style.setProperty("--turn", fold * 170 + "px");
        copy.style.clipPath = "inset(-4px -4px " + fold * 106 + "% -4px)";
      }
      letters.forEach((letter, n) => {
        const delay =
          (offset > 0 ? letters.length - 1 - n : n) / letters.length;
        const phase = ease((distance - 0.05 - delay * 0.17) / 0.26);
        letter.style.transform =
          "translateY(" +
          direction * phase * 0.85 +
          "em) rotate(" +
          direction * phase * 9 +
          "deg)";
        letter.style.opacity = 1 - phase;
      });
      label.style.transform = "translateX(" + -fold * 45 + "px)";
      body.style.transform = "translateY(" + direction * fold * 26 + "px)";
      body.style.opacity = 1 - ease((distance - 0.14) / 0.25);
    }

    // Only a chapter change turns the scroll. The background still follows
    // continuous wheel/touch input, including pauses within a chapter.
    let frame;
    function turnPage(from, to) {
      cancelAnimationFrame(frame);
      for (const [i, chapter] of chapters.entries()) {
        if (i !== from && i !== to) reveal(chapter, i, to);
      }
      if (from < 0 || motion.matches || from === to) {
        chapters.forEach((chapter, i) => reveal(chapter, i, to));
        return;
      }
      const start = performance.now();
      const direction = Math.sign(to - from);
      function turn(now) {
        const progress = clamp((now - start) / 540);
        reveal(chapters[from], from, from + direction * progress);
        reveal(chapters[to], to, to - direction * (1 - progress));
        if (progress < 1) frame = requestAnimationFrame(turn);
      }
      turn(start);
    }

    function render() {
      const progress =
        last *
        clamp(
          -journey.getBoundingClientRect().top /
            Math.max(1, journey.offsetHeight - stage.offsetHeight),
        );
      // A small dead band keeps trackpad jitter from reversing a turn.
      const active =
        current >= 0 && Math.abs(progress - current) < 0.56
          ? current
          : Math.round(progress);
      const t = motion.matches ? active : progress;
      images.forEach((image, i) => {
        // The cover and first chapter share one continuous camera move.
        image.style.opacity = i === 0 ? 1 : clamp((t - i - 0.18) / 0.64);
        const zoom =
          i === 0 ? 0.36 * clamp(t / 1.35) : 0.17 * clamp((t - i - 0.1) / 1.5);
        image.style.transform =
          "scale(" + (motion.matches ? 1 : 1 + zoom) + ")";
      });

      const travel = motion.matches ? 0 : t;
      $(".grain").style.transform =
        "translateY(" +
        -6 * Math.sin(travel * 4) +
        "vh) rotate(" +
        15 * Math.sin(travel * 5) +
        "deg)";
      $(".grain").style.opacity = motion.matches ? 0 : 1 - ease(t);
      $(".moth").style.transform =
        "translate(" +
        -14 * travel +
        "vw," +
        (-15 * travel + 4 * Math.sin(travel * 7)) +
        "vh) rotate(" +
        (-20 - 25 * Math.sin(travel * 6)) +
        "deg)";
      $(".moth").style.opacity = motion.matches ? 0 : 1 - ease((t - 0.7) / 0.7);
      $(".count b").style.transform =
        "scaleX(" + (progress + 1) / scenes.length + ")";
      if (active === current) return;
      turnPage(current, active);
      current = active;
      $("output").textContent = "0" + active;
      prev.disabled = !active;
      next.setAttribute("aria-label", active === last ? "展覽目錄" : "下一幕");
      $("#scroll span").textContent =
        active === last ? "展覽目錄" : "向下捲動探索";
    }

    function jump(index) {
      const step = (journey.offsetHeight - stage.offsetHeight) / last;
      const top = scrollY + journey.getBoundingClientRect().top;
      window.scrollTo({
        top: top + index * step,
        behavior: motion.matches ? "instant" : "smooth",
      });
    }
    prev.onclick = () => jump(current - 1);
    next.onclick = () => $("#scroll").click();
    $("#scroll").onclick = () => {
      if (current === last) $("#exhibition-index").scrollIntoView();
      else jump(current + 1);
    };
    addEventListener("keydown", (e) => {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        !$("#site-nav").hidden ||
        journey.getBoundingClientRect().bottom < stage.offsetHeight - 1
      )
        return;
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp"].includes(e.key)) {
        const dir = e.key.endsWith("Down") ? 1 : -1;
        if (dir === 1 && current === last) return;
        e.preventDefault();
        jump(Math.max(0, current + dir));
      }
    });
    addEventListener("scroll", render, { passive: true });
    addEventListener("resize", render);
    motion.addEventListener("change", () => {
      if (motion.matches) turnPage(current, current);
      render();
    });
    render();

    return;
  }

  const cover = document.querySelector(".room-cover");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const heading = cover.querySelector("h1");
  heading.setAttribute("aria-label", heading.textContent);
  heading.replaceChildren(
    ...Array.from(heading.textContent, (char, i) => {
      const glyph = document.createElement("span");
      glyph.textContent = char;
      glyph.style.animationDelay = i * 0.08 + "s";
      return glyph;
    }),
  );
  const rolls = [...document.querySelectorAll(".story-block,.intro-story")];
  const bar = document.querySelector(".topbar");
  const active = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) active.add(entry.target);
        else active.delete(entry.target);
      }
      schedule();
    },
    { rootMargin: "25% 0px" },
  );
  let frame;
  function update() {
    frame = null;
    const h = innerHeight;
    const progress =
      scrollY / Math.max(1, document.documentElement.scrollHeight - h);
    const distance = motion.matches ? 0 : Math.min(1, scrollY / h);
    const tops = Array.from(active, (section) => [
      section,
      section.getBoundingClientRect(),
    ]);
    bar.style.setProperty("--progress", progress);
    cover.style.setProperty("--travel", distance);
    for (const [section, bounds] of tops) {
      // Roll out the first screen of paper, then let long sections flow
      // normally. Keep the layout height (and all anchor positions) fixed.
      const entered = Math.max(0, h - bounds.top);
      const open =
        motion.matches ||
        entered >= 0.72 * h ||
        section.matches(":focus-within")
          ? bounds.height
          : Math.min(
              bounds.height,
              22 + entered * (0.48 + (0.96 * entered) / h),
            );
      section.style.setProperty("--rolled", bounds.height - open + "px");
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  rolls.forEach((el) => observer.observe(el));
  document.addEventListener("focusin", schedule);
  document.addEventListener("focusout", schedule);
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  motion.addEventListener("change", schedule);
  new ResizeObserver(schedule).observe(document.body);
  update();
})();
