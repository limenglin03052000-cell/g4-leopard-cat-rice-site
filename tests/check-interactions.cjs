/* Minimal DOM fixture exercising real rooms.js click handling.
   This verifies behavior/state, not browser layout or event propagation. */
const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict');
const groups=[['taiwan','nantou','local'],['paddy','grass','forest','river'],['connected','blocked'],['duck','grass','monitor']];
function node(attrs={}) { return {
 dataset:{},attrs:{...attrs},hidden:true,events:{},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},
 addEventListener(k,fn){this.events[k]=fn},click(){this.events.click?.({target:this})},
 contains(n){return n===this},focus(){this.focused=true},classList:{add(){},toggle(){}}
};}
const specimens=groups.map(keys=>{
 const buttons=keys.map((choice,i)=>Object.assign(node({'aria-pressed':String(i===0)}),{dataset:{choice}}));
 const panels=keys.map(panel=>Object.assign(node(),{dataset:{panel}}));
 const controls=node(), module=node();
 module.querySelectorAll=q=>q==='button[data-choice]'?buttons:q==='[data-panel]'?panels:[controls];
 return {module,buttons,panels,controls};
});
const font=node(),menu=node(),nav=node(),doc=node(); let large=false; let stored='false';
doc.documentElement={classList:{toggle(k,v){large=v}}};
doc.querySelector=q=>({'#font-size':font,'#menu-toggle':menu,'#site-nav':nav}[q]);
doc.querySelectorAll=()=>specimens.map(s=>s.module);
vm.runInNewContext(fs.readFileSync('js/rooms.js','utf8'),{document:doc,localStorage:{getItem(){return stored},setItem(k,v){stored=v}}});
let count=0;
for(const {buttons,panels,controls} of specimens){
 assert.equal(controls.hidden,false);
 assert.equal(panels.filter(p=>!p.hidden).length,1);
 for(const b of buttons){
  b.click();
  assert.equal(panels.filter(p=>!p.hidden).length,1);
  assert.equal(panels.find(p=>p.dataset.panel===b.dataset.choice).hidden,false);
  assert.equal(buttons.filter(btn=>btn.getAttribute('aria-pressed')==='true').length,1);
  count++;
 }
}
font.click();assert.equal(large,true);assert.equal(stored,'true');font.click();assert.equal(large,false);
menu.click();assert.equal(nav.hidden,false);doc.events.keydown({key:'Escape'});assert.equal(nav.hidden,true);assert.equal(menu.focused,true);
console.log(count+' selection changes, text size, menu and Escape passed (DOM fixture)');

// Test newly added documentary figure validation and failure collapse, including JPEG/PNG support.
const images=['assets/room-01/a.webp','assets/room-02/b.jpeg','assets/room-03/c.jpg','assets/room-04/d.png','assets/room-05/e.svg'].map((path,i)=>{
 const image={complete:false,naturalWidth:0,events:{},addEventListener(k,fn){this.events[k]=fn;}};
 const figure={hidden:false,dataset:{imageSlot:'slot'+i,imagePath:path},querySelector(){return image;}};
 return {image,figure};
});
const registry=Object.fromEntries(images.map(({figure})=>[figure.dataset.imageSlot,{path:figure.dataset.imagePath}]));
vm.runInNewContext(fs.readFileSync('js/rooms-v2.js','utf8'),{window:{neighborsRoomV2Images:registry},document:{querySelectorAll(q){return q.startsWith('.documentary-photo')?images.map(x=>x.figure):[];}}});
for(const {image,figure} of images.slice(0,4)){assert.equal(figure.hidden,false);image.events.error();assert.equal(figure.hidden,true);}
assert.equal(images[4].figure.hidden,true);
console.log('4 supported formats + failed photo collapse + invalid extension rejection passed (DOM fixture)');
