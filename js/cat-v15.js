(()=>{"use strict";const buttons=[...document.querySelectorAll(".room-cat [data-food]")];if(!buttons.length)return;function select(key){for(const b of buttons){const on=b.dataset.food===key;b.setAttribute("aria-expanded",String(on));const panel=document.getElementById(b.getAttribute("aria-controls"));if(panel)panel.hidden=!on;}}for(const b of buttons)b.addEventListener("click",()=>select(b.dataset.food));select("mouse");})();
/* Load only locally supplied, approved assets; retain placeholder if absent. */
document.querySelectorAll(".cat-local-image[data-src]").forEach(img=>{
 const placeholder=img.parentElement.querySelector(".cat-placeholder");
 img.addEventListener("load",()=>{img.hidden=false;if(placeholder)placeholder.hidden=true;},{once:true});
 img.addEventListener("error",()=>{img.hidden=true;if(placeholder)placeholder.hidden=false;},{once:true});
 img.src=img.dataset.src;
});
