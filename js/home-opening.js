/* Keep the preview painted; reveal a decoded original without replacing its source. */
(() => {
  "use strict";
  const stage = document.querySelector(".hero-stage");
  const image = stage && stage.querySelector(".hero-image");
  if (!image) return;
  const revealCopy = () => stage.classList.add("home-copy-ready");
  const revealPhoto = () => stage.classList.add("home-photo-ready");
  if (image.complete) revealCopy();
  else {
    image.addEventListener("load", revealCopy, {once:true});
    image.addEventListener("error", revealCopy, {once:true});
  }
  const original = new Image();
  original.className = "hero-image hero-image-full";
  original.alt = "";
  original.decoding = "async";
  original.fetchPriority = "high";
  original.addEventListener("load", async () => {
    try {
      if (original.decode) await original.decode();
      image.parentNode.appendChild(original);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        revealCopy();
        revealPhoto();
      }));
    } catch {
      revealCopy();
      revealPhoto();
    }
  }, {once:true});
  original.addEventListener("error", () => {revealCopy(); revealPhoto();}, {once:true});
  original.src = image.dataset.fullSrc;
})();
