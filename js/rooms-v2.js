/* V34 photo slots: progressively reveal only successfully loaded, documented assets.
   All text, navigation and interaction panels remain in the static HTML. */
(() => {
  "use strict";
  const registry = window.neighborsRoomV2Images || {};
  function elem(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  for (const figure of document.querySelectorAll(".room-v2 [data-image-slot]")) {
    const record = registry[figure.dataset.imageSlot];
    if (!record) continue;
    const required = ["title", "photographer", "sourceUrl", "license", "place", "year", "caption"];
    if (required.some(key => typeof record[key] !== "string" || !record[key].trim())) continue;
    let source;
    try { source = new URL(record.sourceUrl); } catch { continue; }
    if (!["https:", "http:"].includes(source.protocol)) continue;
    const path = figure.dataset.imagePath;
    if (!/^assets\/room-0[2-5]\/[a-z0-9-]+\.webp$/.test(path || "")) continue;
    const frame = figure.querySelector(".v2-photo-frame");
    if (!frame) continue;
    const image = elem("img");
    image.alt = record.title;
    image.decoding = "async";
    const info = elem("details", "", "v2-image-info");
    const summary = elem("summary", "i");
    summary.setAttribute("aria-label", record.title + "：影像資訊");
    info.append(summary);
    const meta = elem("div", "", "v2-image-meta");
    meta.append(elem("strong", record.title));
    const dl = elem("dl");
    for (const [label, value] of [["攝影者／機構",record.photographer],["原始來源",source],["授權方式",record.license],["地點",record.place],["拍攝或刊登年份",record.year]]) {
      dl.append(elem("dt",label));
      const dd = elem("dd");
      if (value instanceof URL) {
        const a = elem("a","原始來源 ↗");
        a.href = value.href; a.target = "_blank"; a.rel = "noopener noreferrer"; dd.append(a);
      } else dd.textContent = value;
      dl.append(dd);
    }
    meta.append(dl); info.append(meta);
    const caption = elem("figcaption",record.caption);
    if (record.credit) caption.append(document.createTextNode("　" + record.credit));
    image.addEventListener("load", () => {
      if (!image.naturalWidth) return;
      frame.replaceChildren(image,info);
      figure.append(caption);
      figure.hidden = false;
    }, {once:true});
    // No image request before the metadata is ready; failed images stay absent.
    image.src = path;
  }
})();

/* Optional reflection question: no scores, storage, or submission. */
(() => {
  const quiz = document.querySelector(".room-v2 [data-quiz]");
  if (!quiz) return;
  const choices = quiz.querySelector("fieldset");
  const answer = quiz.querySelector("[data-quiz-answer]");
  if (!choices || !answer) return;
  choices.hidden = false;
  choices.addEventListener("change", event => {
    if (event.target.matches("input[type=radio]")) answer.open = true;
  });
})();
