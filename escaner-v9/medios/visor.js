(()=>{
const $=q=>document.querySelector(q);
const formSubject=$('#ev-dato-subject');
if(formSubject && !$('#ev-demo')){
 let last=formSubject.value,base=last;
 document.querySelectorAll('a[href="#presupuesto"]').forEach(a=>a.addEventListener('click',()=>{
  if(formSubject.value===last)formSubject.value=last=a.dataset.ev||base;
 }));
}
const spins=new Map();
document.querySelectorAll('[data-spin]').forEach(box=>{
 box.querySelector(".rail").hidden=false;
 const range=box.querySelector('input'),value=box.querySelector('span'),canvas=box.querySelector('canvas'),poster=box.querySelector('img'),status=box.querySelector('p'),turn=box.querySelector('.turn');
 const [prev,next]=box.querySelectorAll('button'),min=+range.min,max=+range.max,step=+range.step,cols=+box.dataset.spin;
 const n=1+(max-min)/step,w=canvas.width,h=canvas.height,wrap=max-min+step===360;
 const ctx=canvas.getContext('2d',{alpha:false});
 let ready=false,busy=false,origin,initial;
 const picture=new Image();
 function draw(){
  const i=(Number(range.value)-min)/step;
  if(!ready){load();return}
  ctx.drawImage(picture,i%cols*w,Math.floor(i/cols)*h,w,h,0,0,w,h);
  canvas.hidden=false;if(poster)poster.hidden=true;
  value.textContent=range.value+'°';
  range.setAttribute('aria-valuetext',range.value+' grados');
  prev.disabled=!wrap&&+range.value===min;next.disabled=!wrap&&+range.value===max;
 }
 async function load(){
  if(ready||busy)return;
  busy=true;
  try{
   status.hidden=false;status.textContent='Cargando vistas…';
   picture.src=canvas.dataset.src;await picture.decode();
   if(picture.naturalWidth!==w*cols||picture.naturalHeight!==h*Math.ceil(n/cols))throw Error();
   ready=true;draw();status.hidden=true;
  }catch{ready=false;status.textContent='No se han cargado las vistas. Pulsa una flecha para reintentar.'}
  finally{busy=false}
 }
 function move(v){
  range.value=wrap?min+((v-min)%360+360)%360:Math.min(max,Math.max(min,v));
  draw();
 }
 prev.onclick=()=>move(+range.value-step);
 next.onclick=()=>move(+range.value+step);
 range.addEventListener('input',draw);
 range.addEventListener('focus',load);
 turn.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  turn.setPointerCapture(e.pointerId);initial=e.clientX;origin=+range.value;turn.classList.add('active');load();
 });
 turn.addEventListener('pointermove',e=>{
  if(!turn.hasPointerCapture(e.pointerId))return;
  move(origin+step*Math.round((e.clientX-initial)*n/turn.clientWidth));
 });
 turn.addEventListener('lostpointercapture',()=>turn.classList.remove('active'));
 turn.addEventListener('dragstart',e=>e.preventDefault());
 spins.set(box,load);
 if(!poster){
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();load()}
  });
  observer.observe(box);
 }
});
document.querySelectorAll('[data-switch]').forEach(group=>{
 const buttons=group.querySelectorAll('button[aria-controls]');
 buttons.forEach(btn=>btn.addEventListener('click',()=>{
  for(const b of buttons){
   const active=b===btn,panel=document.getElementById(b.getAttribute('aria-controls'));
   b.setAttribute('aria-pressed',String(active));panel.hidden=!active;
   if(active)spins.get(panel.querySelector('[data-spin]'))?.();
  }
 }));
});
})();
