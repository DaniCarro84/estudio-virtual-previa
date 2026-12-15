// Cada visor conserva solo los punteros que empezaron en él.
window.evGesto = function (surface, start, move, finish, scale) {
 const active = new Map();
 let distance;
 const gap = ([a,b]) => Math.max(1, Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
 function anchor() {
  const points=[...active.values()];
  if (!points.length) { finish(); return }
  if (points.length===2) distance=gap(points);
  else start(points[0]);
 }
 surface.addEventListener('pointerdown', e=>{
  if (e.button!==0 || active.size>=(scale?2:1)) return;
  surface.setPointerCapture(e.pointerId);
  active.set(e.pointerId,e);
  anchor();
 });
 surface.addEventListener('pointermove',e=>{
  if (!active.has(e.pointerId)) return;
  active.set(e.pointerId,e);
  if (active.size===1) { move(e); return }
  const next=gap([...active.values()]);
  scale(next/distance);
  distance=next;
 });
 function release(e){
  if (active.delete(e.pointerId)) anchor();
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(event,release);
 surface.addEventListener('contextmenu',e=>e.preventDefault());
};
(()=>{
 const stop=e=>{if(e.cancelable)e.preventDefault()};
 for (const zone of document.querySelectorAll('#orbita,.sky canvas,.vault canvas,[data-spin] .turn,input[type=range]')) {
  zone.addEventListener('touchmove',stop,{passive:false});
  zone.addEventListener('touchstart',stop,{passive:false});
 }
 for (const range of document.querySelectorAll('input[type=range]')){
  let id=null, before;
  const update=e=>{
   if(id!==e.pointerId)return;
   const box=range.getBoundingClientRect();
   const min=Number(range.min||0),max=Number(range.max||100);
   const inset=range.closest('.compare')?0:8;
   const fraction=(e.clientX-box.left-inset)/(box.width-inset*2);
   const old=range.value;
   range.value=min+Math.max(0,Math.min(1,fraction))*(max-min);
   if(range.value!==old)range.dispatchEvent(new Event('input',{bubbles:true}));
  };
  range.addEventListener('pointerdown',e=>{
   if(range.disabled||id!==null||e.button!==0)return;
   e.preventDefault();
   range.focus({preventScroll:true});
   id=e.pointerId;before=range.value;
   range.setPointerCapture(id);update(e);
  });
  range.addEventListener('pointermove',update);
  function release(e){
   if(id!==e.pointerId)return;
   if(e.type==='pointerup')update(e);
   id=null;
   if(before!==range.value)range.dispatchEvent(new Event('change',{bubbles:true}));
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])range.addEventListener(name,release);
 }
})();
