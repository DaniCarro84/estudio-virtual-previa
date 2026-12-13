(()=>{
const $=q=>document.querySelector(q);
const formSubject=$('#ev-dato-subject');
if(formSubject && !$('#ev-demo')){
 let last=formSubject.value,base=last;
 document.querySelectorAll('a[href="#presupuesto"]').forEach(a=>a.addEventListener('click',()=>{
  if(formSubject.value===last)formSubject.value=last=a.dataset.ev||base;
 }));
}
document.querySelectorAll('[data-switch]').forEach(group=>{
 const buttons=group.querySelectorAll('button[aria-controls]');
 buttons.forEach(btn=>btn.addEventListener('click',()=>{
  for(const b of buttons){
   const active=b===btn;
   b.setAttribute('aria-pressed',String(active));
   document.getElementById(b.getAttribute('aria-controls')).hidden=!active;
  }
  if(btn.getAttribute('aria-controls')==='puntos')loadCloud();
 }));
});
let started=false;
async function loadCloud(){
 if(started)return;
 started=true;
 const status=$('#cargando'),c=$('#relieve'),range=$('#giro');
 try{
  const img=new Image();
  img.src=c.dataset.src;
  await img.decode();
  if(img.naturalWidth!==4905||img.naturalHeight!==1665)throw Error();
  const ctx=c.getContext('2d',{alpha:false});
  function draw(){
   const i=(Number(range.value)+65)/5;
   $('#angulo').textContent=range.value+'°';
   ctx.drawImage(img,(i%9)*545,Math.floor(i/9)*555,545,555,0,0,545,555);
  }
  range.addEventListener('input',draw);range.disabled=false;
  draw();status.hidden=true;c.hidden=false;
 }catch(e){status.textContent='No se ha podido abrir la muestra. Puedes consultar la ortofoto y la malla.';started=false}
}
})();
