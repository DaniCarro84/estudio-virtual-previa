(()=>{
 const bar=document.querySelector('.ev12nav'),b=bar.querySelector('button');
 const set=v=>{b.setAttribute('aria-expanded',v);b.querySelector('span').textContent=v?'Cerrar':'Menú'};
 b.onclick=()=>set(b.getAttribute('aria-expanded')!=='true');
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&b.getAttribute('aria-expanded')==='true'){set(false);b.focus()}});
 document.addEventListener('click',e=>{if(!bar.contains(e.target)||e.target.closest('a'))set(false)});
 bar.addEventListener('focusout',e=>{if(e.relatedTarget&&!bar.contains(e.relatedTarget))set(false)});
})();
