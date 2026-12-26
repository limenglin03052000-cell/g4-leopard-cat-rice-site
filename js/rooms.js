/* Progressive disclosure for room-specific educational interactions.
   Text is kept in each exhibit HTML file, never generated from unchecked data. */
(() => {
  "use strict";
  const font = document.querySelector("#font-size");
  const menu = document.querySelector("#menu-toggle");
  const nav = document.querySelector("#site-nav");
  if (font) {
    let large = false;
    try { large = localStorage.getItem("neighbors-large-type") === "true"; } catch {}
    const update = () => {
      document.documentElement.classList.toggle("large-type", large);
      font.setAttribute("aria-pressed", String(large));
    };
    update();
    font.addEventListener("click", () => {
      large = !large;
      update();
      try { localStorage.setItem("neighbors-large-type", String(large)); } catch {}
    });
  }
  if (menu && nav) {
    const setMenu = open => {
      nav.hidden = !open;
      menu.setAttribute("aria-expanded", String(open));
    };
    menu.addEventListener("click", () => setMenu(nav.hidden));
    nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("click", e => {
      if (!nav.hidden && !menu.contains(e.target) && !nav.contains(e.target)) setMenu(false);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && !nav.hidden) { setMenu(false); menu.focus(); }
    });
  }
  for (const module of document.querySelectorAll("[data-interactive]")) {
    const buttons = [...module.querySelectorAll("button[data-choice]")];
    const panels = [...module.querySelectorAll("[data-panel]")];
    if (!buttons.length || !panels.length) continue;
    const keys = new Set(panels.map(panel => panel.dataset.panel));
    if (buttons.some(button => !keys.has(button.dataset.choice))) continue;
    function select(key) {
      buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.choice === key)));
      panels.forEach(panel => { panel.hidden = panel.dataset.panel !== key; });
    }
    for (const button of buttons) {
      button.addEventListener("click", () => select(button.dataset.choice));
    }
    module.classList.add("is-enhanced");
    select(buttons.find(b => b.getAttribute("aria-pressed") === "true")?.dataset.choice || buttons[0].dataset.choice);
    module.querySelectorAll(".choice-controls, .feature-marker-layer").forEach(el => { el.hidden = false; });
  }
})();
