/* VFinal-18: static documentary images retain source metadata without JS.
   A failed asset collapses only its own figure; text and interactive panels remain. */
(() => {
  "use strict";
  const registry = window.neighborsRoomV2Images || {};
  for (const figure of document.querySelectorAll(".documentary-photo[data-image-slot]")) {
    const image = figure.querySelector("img");
    const path = figure.dataset.imagePath;
    if (!image || !/^assets\/room-0[1-5]\/[a-z0-9-]+\.(webp|jpe?g|png)$/i.test(path || "")) {
      figure.hidden = true; continue;
    }
    const record = registry[figure.dataset.imageSlot];
    if (record && record.path !== path) { figure.hidden = true; continue; }
    const fail = () => { figure.hidden = true; };
    image.addEventListener("error", fail, {once:true});
    if (image.complete && !image.naturalWidth) fail();
  }
  // On the older room 01 images, hide a failed photo rather than a broken icon.
  // The feature text and keyboard controls remain independent of the image.
  for (const image of document.querySelectorAll(".room-cat figure:not(.documentary-photo) img")) {
    const figure = image.closest("figure");
    const fail = () => { if (figure) figure.hidden = true; };
    image.addEventListener("error", fail, {once:true});
    if (image.complete && !image.naturalWidth) fail();
  }
})();
