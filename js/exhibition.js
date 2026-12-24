(() => {
  "use strict";
  const data = window.EXHIBITION;
  if (!data) return;
  const $ = (query) => document.querySelector(query);
  const $all = (query) => [...document.querySelectorAll(query)];
  const element = (tag, text, className) => { const el=document.createElement(tag); if(text!==undefined)el.textContent=text; if(className)el.className=className; return el; };
  const sourceLink = (ref, text="閱讀來源 ↗") => {const a=element("a",text,"inline-link");a.href=ref;return a;};
  const bindButtons = (selector, attr, onSelect) => $all(selector).forEach(btn=>btn.addEventListener("click",()=>{
    $all(selector).forEach(peer=>{const active=peer===btn;peer.classList.toggle("active",active);peer.setAttribute("aria-pressed",String(active));});
    onSelect(btn.dataset[attr]);
  }));
  bindButtons(".hotspot","detail",key=>{const x=data.cat[key];$("#cat-detail").replaceChildren(element("span",x.index,"detail-index"),element("h4",x.title),element("p",x.text));});
  bindButtons(".scope-btn","scope",key=>{const x=data.scope[key];$("#scope-visual").dataset.level=key;$("#scope-detail").replaceChildren(element("p",x.label,"eyebrow"),element("h3",x.title),element("p",x.text),sourceLink(x.ref));});
  bindButtons("[data-scenario]","scenario",key=>{const box=$("#habitat");box.classList.toggle("connected",key==="connected");box.classList.toggle("fragmented",key==="fragmented");$("#scenario-detail").textContent=data.scenario[key];});
  bindButtons("[data-practice]","practice",key=>{const x=data.practice[key];const cycle=element("div",undefined,"cycle");x.cycle.forEach((item,i)=>{if(i)cycle.append(element("b","→"));cycle.append(element("span",item));});$("#practice-detail").replaceChildren(element("p",x.label,"eyebrow"),element("h4",x.title),element("p",x.text),cycle,element("p",x.note,"muted"),sourceLink(x.ref,"原始資料 ↗"));});
  bindButtons("[data-perspective]","perspective",key=>{const x=data.perspective[key];$("#perspective-detail").replaceChildren(element("h4",x.title),element("p",x.text));});
  const font=$("#font-size");let large=false;
  try{large=localStorage.getItem("neighbors-large-type")==="true";}catch(e){}
  function updateFont(){document.documentElement.classList.toggle("large-type",large);font.setAttribute("aria-pressed",String(large));}
  updateFont();font.addEventListener("click",()=>{large=!large;updateFont();try{localStorage.setItem("neighbors-large-type",String(large));}catch(e){}});
  const toggle=$("#menu-toggle"), nav=$("#site-nav");
  function menu(open){nav.hidden=!open;toggle.setAttribute("aria-expanded",String(open));}
  toggle.addEventListener("click",()=>menu(nav.hidden));nav.addEventListener("click",event=>{if(event.target.closest("a"))menu(false);});
  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!nav.hidden){menu(false);toggle.focus();}});
  document.addEventListener("click",event=>{if(!nav.hidden&&!nav.contains(event.target)&&!toggle.contains(event.target))menu(false);});
  const hero=$(".hero"), header=$(".topbar"), grid=$(".hero-grid"), reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let scheduled=false;
  function scroll(){scheduled=false;const height=hero.clientHeight,y=window.scrollY;header.classList.toggle("solid",y>height-95);if(!reduced.matches){const amount=Math.min(1,Math.max(0,(y-height*.10)/(height*.70)));grid.style.opacity=String(1-amount);grid.style.transform="translateY("+(-amount*46)+"px)";}else{grid.style.opacity="";grid.style.transform="";}}
  window.addEventListener("scroll",()=>{if(!scheduled){scheduled=true;requestAnimationFrame(scroll);}}, {passive:true});window.addEventListener("resize",scroll);reduced.addEventListener("change",scroll);scroll();
})();
