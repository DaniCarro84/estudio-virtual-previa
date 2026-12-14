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

(()=>{
document.querySelectorAll('[data-switch] button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[hidden] video').forEach(v=>v.pause())}));
const box=document.querySelector('[data-pano]');
if(!box)return;
const c=box.querySelector('canvas'),poster=box.querySelector('img'),screen=c.getContext('2d',{alpha:false}),hint=box.querySelector('[role=status]'),frame=box.querySelector('.sky'),pads=box.querySelector('.pad'),out=box.querySelector('output');
if(!screen)return;
let yaw=44,pitch=76,fov=86,tex,drag,req=0,paintId=0;
const pi=Math.PI,rad=pi/180;
function render(){
 paintId=0;
 if(!tex)return;
 const w=drag?440:880,h=drag?312:625;
 if(c.width!==w){c.width=w;c.height=h}
 const frame=screen.createImageData(w,h),dest=new Uint32Array(frame.data.buffer),data=tex.data,tw=tex.width,th=tex.height;
 const sn=Math.sin(pitch*rad),cs=Math.cos(pitch*rad),k=2*Math.tan(fov*rad/2)/h,x0=yaw*tw/360,scale=tw/(2*pi);
 let offset=0;
 for(let j=0;j<h;j++){
  const v=(h/2-j)*k,y=cs-sn*v,z=sn+cs*v;
  for(let i=0;i<w;i++){
   const x=(i-w/2)*k;
   const a=(Math.floor(Math.atan2(x,y)*scale+x0+tw))%tw;
   const b=Math.min(th-1,Math.floor(Math.atan2(Math.sqrt(x*x+y*y),z)*scale));
   dest[offset++]=data[b*tw+a];
  }
 }
 screen.putImageData(frame,0,0);
 c.hidden=false;poster.hidden=true;
 out.textContent=Math.round((yaw+360)%360)+'° · '+Math.round(pitch)+'°';
}
function move(x,y,z=fov){
 yaw=(x%360+360)%360;pitch=Math.max(0,Math.min(90,y));fov=Math.max(45,Math.min(96,z));
 if(!paintId)paintId=requestAnimationFrame(render);
}
async function load(mode){
 const id=++req;
 hint.hidden=false;hint.textContent='Abriendo la vista…';
 try{
  const im=new Image();im.src=box.dataset[mode];await im.decode();
  if(req!==id)return;
  const temp=document.createElement('canvas');temp.width=im.width;temp.height=im.height;
  const context=temp.getContext('2d');context.drawImage(im,0,0);
  tex={width:im.width,height:im.height,data:new Uint32Array(context.getImageData(0,0,im.width,im.height).data.buffer)};
  frame.hidden=false;pads.hidden=false;box.querySelector('video').hidden=true;
  hint.hidden=true;move(yaw,pitch);
 }catch(e){hint.textContent='No se ha podido abrir esta vista. Prueba otra vez o selecciona el vídeo.'}
}
box.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
 const m=b.dataset.mode;
 for(const bt of box.querySelectorAll('[data-mode]'))bt.setAttribute('aria-pressed',String(bt===b));
 const video=box.querySelector('video');
 if(m==='film'){req++;video.hidden=false;frame.hidden=pads.hidden=hint.hidden=true;return}
 video.pause();if(m==='photo'&&pitch>60)action('hall');load(m);
});
function action(key){
 if(key==='reset')move(44,76,86);
 if(key==='top')move(yaw,90,90);
 if(key==='hall')move(116,10,86);
 if(key==='ArrowUp')move(yaw,pitch+12);
 if(key==='ArrowDown')move(yaw,pitch-12);
 if(key==='ArrowLeft')move(yaw-18,pitch);
 if(key==='ArrowRight')move(yaw+18,pitch);
 if(key==='+')move(yaw,pitch,fov-10);
 if(key==='-')move(yaw,pitch,fov+10);
}
box.querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>action(b.dataset.look));
c.onkeydown=e=>{
 if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','+','-'].includes(e.key)){e.preventDefault();action(e.key==='Home'?'reset':e.key)}
};
c.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 drag=[e.clientX,e.clientY,yaw,pitch,fov/c.clientHeight];
 c.setPointerCapture(e.pointerId);c.classList.add('hold');
};
c.onpointermove=e=>{
 if(!drag||!c.hasPointerCapture(e.pointerId))return;
 move(drag[2]-(e.clientX-drag[0])*drag[4],drag[3]+(e.clientY-drag[1])*drag[4]);
};
c.onlostpointercapture=()=>{drag=null;c.classList.remove('hold');move(yaw,pitch)};
const watcher=new IntersectionObserver(entries=>{
 if(entries.some(entry=>entry.isIntersecting)){watcher.disconnect();if(!req)load('points')}
},{rootMargin:'180px'});
watcher.observe(box);
document.querySelectorAll('video').forEach(v=>v.addEventListener('play',()=>{document.querySelectorAll('video').forEach(w=>{if(w!==v)w.pause()})}));
})();
