(()=>{
const one=x=>document.querySelector(x), all=x=>Array.from(document.querySelectorAll(x));
const zoom=one('#evzoom'), gallery=()=>all('.evgrid figure:not([hidden]) a');
for(const b of all('.evtabs button')){
 b.onclick=()=>{
  for(const other of b.parentNode.querySelectorAll('button'))other.setAttribute('aria-pressed',String(b===other));
  if(b.hasAttribute('aria-controls'))for(const item of all('.evcases article')) item.hidden=item.id!==b.getAttribute('aria-controls');
  if(b.dataset.scene)all('.evscene').forEach((el,i)=>el.hidden=String(i)!==b.dataset.scene);
  if(b.dataset.kind)for(const el of all('.evgrid figure'))el.hidden=b.dataset.kind!=='Todo'&&b.dataset.kind!==el.dataset.kind;
 };
}
for(const article of all('.evscene')){
 const r=article.querySelector('input'),bs=article.querySelectorAll('button');
 function paint(){
  r.parentNode.style.setProperty('--pos',r.value+'%');
  r.setAttribute('aria-valuetext',r.value+' % propuesta');
  bs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cut===r.value)));
  const a=article.querySelector('a.open'),orig=r.value==='0';
  a.href=article.querySelectorAll('img')[orig?0:1].src;
  a.dataset.alt=article.querySelectorAll('img')[orig?0:1].alt;
  a.textContent=orig?'Ampliar original ↗':'Ampliar propuesta ↗';
 }
 r.oninput=paint;
 bs.forEach(b=>b.onclick=()=>{r.value=b.dataset.cut;paint()});paint();
}
if(zoom){
 let at=0;
 function show(i){
  const list=gallery();at=(i+list.length)%list.length;
  const a=list[at];zoom.querySelector('img').src=a.href;zoom.querySelector('img').alt=a.querySelector('img').alt;
  zoom.querySelector('strong').textContent=(at+1)+' / '+list.length+' · '+a.dataset.caption;
 }
 for(const a of gallery())a.onclick=e=>{if(e.ctrlKey||e.metaKey||!zoom.showModal)return;e.preventDefault();show(gallery().indexOf(a));zoom.showModal()};
 const [close,prev,next]=all('#evzoom button');close.onclick=()=>zoom.close();prev.onclick=()=>show(at-1);next.onclick=()=>show(at+1);
 zoom.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()};
}
const work=one('#work');
if(work){
 const v=new URL(location.href).searchParams.get('trabajo');work.value=Array.from(work.options).some(option=>option.value===v)?v:'4';
 const text=()=>['Hola,','Quisiera consultar un trabajo de Estudio Virtual.','Encargo: '+work.selectedOptions[0].text,'Entrega y formato: '+one('#result').value,'Documentación disponible: '+one('#origin').value,'Fecha: '+one('#when').value,'Gracias.'].join('\r\n');
 function update(){
  one('#manual').hidden=true;one('#status').textContent='';
  one('#compose').href='mailto:info@estudiovirtual.es?subject='+encodeURIComponent(work.selectedOptions[0].text)+'&body='+encodeURIComponent(text());
 }
 for(const field of all('#work,#result,#origin,#when'))field.oninput=update;update();
 one('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(text());one('#status').textContent='Consulta copiada. Puedes pegarla en tu correo.'}catch{let field=one('#manual');field.hidden=false;field.value=text();field.select();one('#status').textContent='Selecciona y copia el texto.'}};
}
})();