(()=>{
const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
all('.compare').forEach(box=>{
 const input=box.querySelector('input'),flags=[...box.querySelectorAll('.flag')];
 function move(){
 const v=+input.value;
 box.style.setProperty('--cut',v+'%');
 input.setAttribute('aria-valuetext',v+' % con nube de puntos');
 flags[0].hidden=v*box.clientWidth/100<119;flags[1].hidden=(100-v)*box.clientWidth/100<113;
 }
 input.addEventListener('input',move);window.addEventListener('resize',move);move()
});
const captions={nube:'Levantamiento en obra. La nube recoge los elementos visibles en la fecha del escaneo.',modelo:one('#serie figcaption').textContent,planta:'Detalle de la planta. Fíjate en el paso entre la zona de estar y el comedor exterior.'};
const press=(s,b)=>all(s).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
all('[data-view]').forEach(b=>b.onclick=()=>{
 const view=b.dataset.view;press('[data-view]',b);
 all('[data-zoom]').forEach(a=>a.hidden=!a.href.endsWith('/'+view+'.webp'));
 one('#serie figcaption').textContent=captions[view];
});
const modal=one('dialog');
if(modal.showModal){
 all('[data-zoom],[data-sala]').forEach(a=>a.onclick=e=>{
 e.preventDefault();const pic=modal.querySelector('img');pic.alt=a.querySelector('img').alt;pic.src=a.href;modal.showModal()
 });
 one('#cerrar').onclick=()=>modal.close();
 const magnify=()=>{
 const bigger=modal.classList.toggle('bigger');
 one('#escala').textContent=bigger?'Ajustar −':'Aumentar +';
 modal.scrollTop=0;modal.scrollLeft=0;
 };
 one('#escala').onclick=magnify;modal.querySelector('img').onclick=magnify;
 modal.onclose=()=>{modal.classList.remove('bigger');one('#escala').textContent='Aumentar +'};
 modal.onclick=e=>{if(e.target===modal)modal.close()}
}
const checks=[['1 · Cruce con bandeja','Una sección por el cruce permite comprobar la separación vertical entre la bandeja y el conducto.'],['2 · Cambio de dirección','En la curva interesa comprobar el espacio que ocupa el conducto, incluido el aislamiento, y el margen para montarlo.'],['3 · Derivación','En el encuentro de los ramales hay que comprobar las cotas de conexión y qué espacio queda para acceder a las uniones.']];
all('.map button').forEach((b,i)=>b.onclick=()=>{
 press('.map button',b);const bold=document.createElement('strong');bold.textContent=checks[i][0];one('#zone').replaceChildren(bold,checks[i][1])
});
const kind=one('#tipo'),tips={cambios:'Indica la versión de Revit, los vínculos que hay que mantener y los planos que deben revisarse.',sala:'Indica qué salas y redes hay que documentar y si dispones de nube de puntos, esquemas e inventario.',estado:one('#tip').textContent,planos:'Incluye una planta y, si las tienes, secciones o alturas de referencia. Indica en qué versión de Revit trabajas.',coordinar:'Indica las disciplinas que se deben cruzar y la zona que te preocupa. Si dispones de una sección, adjúntala.',medir:'Señala qué partidas necesitas cuantificar y con qué criterio deben medirse.',obra:'Indica qué documentación de obra existe y qué zonas siguen accesibles para el levantamiento.',otro:'Describe el resultado que necesitas y los requisitos de entrega de tu equipo.'};
let subject='';
function prepare(){
 const name=kind.selectedOptions[0].textContent;one('#aviso').textContent='';
 one('#tip').textContent=tips[kind.value];
 one('#mail').href='mailto:info@estudiovirtual.es?subject='+encodeURIComponent('Consulta BIM · '+name)+'&body='+encodeURIComponent(['Hola,','', 'Quisiera solicitar presupuesto para el siguiente trabajo de BIM.',subject||name,'','Proyecto y superficie aproximada: ','Documentación disponible: ','Qué necesito recibir: ','Fecha prevista: ',...(kind.value==='estado'||kind.value==='obra'?['Localidad: ']:[]),'','Gracias.'].join('\r\n'))
}
all('[data-choice]').forEach(a=>a.onclick=()=>{kind.value=a.dataset.choice;subject=a.closest('details')?.querySelector('summary').textContent||'';one('#tema').hidden=!subject;one('#tema').textContent=subject;prepare()});
kind.onchange=()=>{subject='';one('#tema').hidden=true;prepare()};prepare();
const copy=one('#copiar');
if(navigator.clipboard){
 copy.hidden=false;
 copy.onclick=async()=>{
  const text=new URL(one('#mail').href).searchParams.get('body');
  try{await navigator.clipboard.writeText(text);one('#aviso').textContent='Consulta copiada.'}
  catch{const box=document.createElement('textarea');box.value=text;box.readOnly=true;box.setAttribute('aria-label','Consulta para copiar');one('#aviso').replaceChildren(box);box.select()}
 }
}
let group='todo';
const clean=t=>t.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const search=one('#buscar');
function filter(){
 let n=0;
 const words=clean(search.value).split(/\s+/).filter(Boolean).map(w=>w.replace(/es$|s$/,''));
 all('.faq').forEach(section=>{
 let count=0;
 const show=group==='todo'||section.dataset.family===group;
 section.querySelectorAll('details').forEach(x=>{
 const text=clean(section.querySelector('h3').textContent+' '+x.textContent);
 x.hidden=!show||!words.every(w=>text.includes(w));if(!x.hidden)count++;else x.open=false
 });
 section.hidden=count===0;n+=count
 });
 one('#cuenta').textContent=n+(n===1?' solución':' soluciones');one('#sin').hidden=n!==0
}
all('[data-filter]').forEach(x=>x.onclick=()=>{group=x.dataset.filter;press('[data-filter]',x);search.value='';filter()});
one('#sin button').onclick=()=>{one('[data-filter=todo]').click();search.focus()};
search.oninput=filter;
all('[data-foto]').forEach(b=>b.onclick=()=>{
 press('[data-foto]',b);const im=one('#rondilla');im.src='../bim-v3/'+b.dataset.foto+'.webp';im.alt=b.dataset.foto==='galeria'?'Propuesta interior para la galería comercial':'Acceso exterior de la galería comercial'
});
all('[data-red]').forEach(link=>link.onclick=()=>{
 const select=one('#casa'),network=one('#sistemas');
 function ready(){
 if(one('#visor').dataset.casa!=='patios'||one('#controles').disabled)return false;
 one('[data-modo=redes]').click();network.value=link.dataset.red;network.dispatchEvent(new Event('change'));return true
 }
 if(select.value!=='patios'){select.value='patios';select.dispatchEvent(new Event('change'))}
 if(one('#visor').dataset.error)one('#reintento').click();
 if(!ready()){const obs=new MutationObserver(()=>{if(ready())obs.disconnect()});obs.observe(one('#visor'),{attributes:true,attributeFilter:['data-casa']});setTimeout(()=>obs.disconnect(),15000)}
});

})();
