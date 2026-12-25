/* One visible photograph: inline preview immediately, original after decoding.
   Independent from scroll position and exhibition content loading. */
(() => {
  "use strict";
  const stage = document.querySelector(".hero-stage");
  const image = stage && stage.querySelector(".hero-image");
  if (!image) return;

  const preview = image.getAttribute("src");
  const revealCopy = () => stage.classList.add("home-copy-ready");
  const revealPhoto = () => stage.classList.add("home-photo-ready");

  // The inline preview does not depend on a network request.
  if (image.complete && image.naturalWidth) {
    revealCopy();
  } else {
    image.addEventListener("load", revealCopy, { once: true });
    image.addEventListener("error", revealCopy, { once: true });
  }

  const original = new Image();
  original.decoding = "async";
  original.fetchPriority = "high";
  original.addEventListener("load", async () => {
    try {
      if (original.decode) await original.decode();
      // Keep the current preview visible until the identical full image is ready.
      image.decoding = "async";
      image.src = original.src;
      if (image.decode) await image.decode();
    } catch {
      image.src = preview;
    }
    revealCopy();
    revealPhoto();
  }, { once: true });
  original.addEventListener("error", () => {
    // No blank or broken cover when the original is temporarily unavailable.
    revealCopy();
    revealPhoto();
  }, { once: true });
  original.src = image.dataset.fullSrc;
})();
