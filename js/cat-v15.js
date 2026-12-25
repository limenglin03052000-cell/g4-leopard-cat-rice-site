(()=>{"use strict";const buttons=[...document.querySelectorAll(".room-cat [data-food]")];if(!buttons.length)return;function select(key){for(const b of buttons){const on=b.dataset.food===key;b.setAttribute("aria-expanded",String(on));const panel=document.getElementById(b.getAttribute("aria-controls"));if(panel)panel.hidden=!on;}}for(const b of buttons)b.addEventListener("click",()=>select(b.dataset.food));select("mouse");})();
/* Load only locally supplied, approved assets; retain placeholder if absent. */
document.querySelectorAll(".cat-local-image[data-src]").forEach(img=>{
 const placeholder=img.parentElement.querySelector(".cat-placeholder");
 img.addEventListener("load",()=>{img.hidden=false;if(placeholder)placeholder.hidden=true;},{once:true});
 img.addEventListener("error",()=>{img.hidden=true;if(placeholder)placeholder.hidden=false;},{once:true});
 img.src=img.dataset.src;
});

;(()=>{const root=document.querySelector('#s1-1 .feature-details');if(!root)return;const buttons=[...document.querySelectorAll('#s1-1 [data-feature]')];const panels=[...root.querySelectorAll('article[id^="feature-"]')];const select=key=>{buttons.forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.feature===key)));panels.forEach(p=>p.hidden=p.id!=='feature-'+key)};buttons.forEach(b=>b.addEventListener('click',()=>select(b.dataset.feature)));root.querySelector('.feature-switch').hidden=false;const img=document.querySelector('[data-image-slot="cat-3"] img');const pins=document.querySelector('.feature-pins');const show=()=>{if(img.naturalWidth>0&&!img.hidden)pins.hidden=false};img.addEventListener('load',()=>requestAnimationFrame(show));new MutationObserver(show).observe(img,{attributes:true,attributeFilter:['hidden']});show();select('face')})();
