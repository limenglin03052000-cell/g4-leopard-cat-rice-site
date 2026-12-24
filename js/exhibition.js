(() => {
  "use strict";
  const data = window.EXHIBITION;
  if (!data) return;
  const $ = (query) => document.querySelector(query);
  const $all = (query) => [...document.querySelectorAll(query)];
  const element = (tag, text, className) => { const el=document.createElement(tag); if(text!==undefined)el.textContent=text; if(className)el.className=className; return el; };
  const sourceLink = (ref, text="閱讀來源 ↗") => {const a=element("a",text,"inline-link");a.href=/^#ref\d+$/.test(ref)?"exhibit-sources.html"+ref:ref;return a;};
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
  const hero=$(".hero"), header=$(".topbar"), reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  if(!hero)return;
  const journey=$(".hero-journey"), stage=$(".hero-stage");
  const photo=$(".hero-photo");
  photo.addEventListener("animationend",()=>photo.classList.add("camera-ready"),{once:true});
  let pending=false;
  function updateOpening(){
    pending=false;
    const rect=hero.getBoundingClientRect();
    const opening=rect.bottom>header.offsetHeight;
    document.documentElement.classList.toggle("opening-active",opening&&!reduced.matches);
    header.classList.toggle("solid",!opening);
    if(opening&&!nav.hidden)menu(false);
    const height=stage.offsetHeight;
    const range=Math.max(1,journey.offsetHeight-height);
    const p=reduced.matches?0:Math.max(0,Math.min(1,-rect.top/range));
    const fade=Math.max(0,Math.min(1,(p-.65)/.30));
    photo.style.transform="translate3d(0,"+(-p*height*.35)+"px,0)";
    stage.style.setProperty("--copy-opacity",String(1-fade));
    const hidden=fade>=1;
    stage.inert=hidden;
  }
  function scheduleOpening(){if(!pending){pending=true;requestAnimationFrame(updateOpening);}}
  window.addEventListener("scroll",scheduleOpening,{passive:true});
  window.addEventListener("resize",scheduleOpening);
  reduced.addEventListener("change",scheduleOpening);
  updateOpening();
  if("IntersectionObserver" in window&&!reduced.matches){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("entered");observer.unobserve(entry.target);}});
    },{threshold:0,rootMargin:"0px 0px -8% 0px"});
    document.querySelectorAll("#intro .intro-grid,#intro .toc").forEach(el=>observer.observe(el));
    document.documentElement.classList.add("intro-reveal-ready");
  }
})();
