(()=>{
 const q=s=>document.querySelector(s), viewer=q('#gal3'), stage=q('#galeria3d'), cap=q('#gtexto');
 const c=viewer,ctx=c.getContext('2d',{alpha:false});
 let mesh=[],a=-.19,b=1.09,zoom=1.28,pressed=null,frame=0,mode='abierta',h=100,pan=[0,0],casa='galeria',red=0;
 const palette=['#f5f2e8','#f6f7fa','#44718a','#c58a56','#a1b3c2','#bccbd7','#516883','#bb926f','#d5d9d4','#739478','#e2c197','#91b8cb','#dde3e4','#a3acb0','#0067ca','#dd3c26','#7d359e','#008273'].map(x=>parseInt(x.slice(1),16));
function parse(buf){
 const view=new DataView(buf);let idx=4;
 const n=view.getUint32(0,true);
 for(let i=0;i<n;i++){
  const group=view.getUint8(idx),mat=view.getUint8(idx+1),nv=view.getUint16(idx+2,true),nf=view.getUint16(idx+4,true);idx+=6;
  const xyz=Float32Array.from(new Int16Array(buf,idx,3*nv),v=>v/50000);idx+=6*nv;
  const faces=new Uint16Array(buf,idx,3*nf);idx+=6*nf;
  const shade=new Uint32Array(nf);
  for(let f=0;f<nf;f++){
   const j=3*faces[3*f],k=3*faces[3*f+1],l=3*faces[3*f+2];
   const x=xyz[k]-xyz[j],y=xyz[k+1]-xyz[j+1],z=xyz[k+2]-xyz[j+2],u=xyz[l]-xyz[j],v=xyz[l+1]-xyz[j+1],w=xyz[l+2]-xyz[j+2];
   const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u,len=Math.hypot(nx,ny,nz)||1;
   let light=.73+.21*Math.abs(nz)/len+.14*(-.65*nx-.43*ny+.55*nz)/len;
   if(group===1)light=.98;
   const col=palette[mat];
   shade[f]=0xff000000|(Math.min(255,(col&255)*light+6)<<16)|(Math.min(255,((col>>8)&255)*light+3)<<8)|Math.min(255,(col>>16)*light);
  }
  let ends;
  if(group>=3){
   let best=0;
   for(let j=0;j<xyz.length;j+=3)for(let k=j+3;k<xyz.length;k+=3){
    const len=(xyz[j]-xyz[k])**2+(xyz[j+1]-xyz[k+1])**2+(xyz[j+2]-xyz[k+2])**2;
    if(len>best){best=len;ends=[j,k]}
   }
  }
  mesh.push({group,xyz,faces,shade,pts:new Float32Array(nv*3),ends});
 }
 if(idx!==buf.byteLength||n!==588)throw Error('Datos incompletos');
}
const clamp=(v,l,r)=>Math.max(l,Math.min(v,r));
function draw(){
 frame=0;if(!mesh.length)return;c.hidden=false;
 const scale=Math.min(devicePixelRatio||1,pressed?1:1.75,(pressed?660:1400)/c.clientWidth);
 const W=Math.round(c.clientWidth*scale),H=Math.round(c.clientHeight*scale);
 if(!W||!H)return;
 if(c.width!==W||c.height!==H){c.width=W;c.height=H}
 const img=ctx.createImageData(W,H),pix=new Uint32Array(img.data.buffer),depth=new Float32Array(W*H);
 const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
 const S=Math.min(W*.83,H*.98)*zoom,ox=W*(.5+pan[0]),oy=H*(.51+pan[1]);
 const limit=mode==='corte'?(-.048+h*.00178):2;
 for(let y=0;y<H;y++){
  const t=13*y/H,g=249-t|0;
  pix.fill(0xff000000|((g+5)<<16)|(g<<8)|(g-5),y*W,(y+1)*W);
 }
 for(const {group,xyz,faces,pts,shade} of mesh){
  if(group>=3&&mode!=='redes')continue;
  if(group===2&&mode!=='completa')continue;
  for(let i=0;i<xyz.length;i+=3){
   const x=xyz[i],y=xyz[i+1],z=xyz[i+2],dy=sa*x+ca*y;
   pts[i]=ox+S*(ca*x-sa*y);pts[i+1]=oy-S*(sb*dy+cb*z);pts[i+2]=2+sb*z-cb*dy;
  }
  if(group>=3)continue;
  for(let j=0;j<faces.length;j+=3){
   const i0=faces[j]*3,i1=faces[j+1]*3,i2=faces[j+2]*3;
   const x=pts[i0],y=pts[i0+1],z=pts[i0+2],u=pts[i1]-x,v=pts[i1+1]-y,m=pts[i2]-x,n=pts[i2+1]-y,den=u*n-m*v;
   if(Math.abs(den)<.002)continue;
   const x0=Math.max(0,Math.ceil(x+Math.min(0,u,m))),x1=Math.min(W-1,Math.floor(x+Math.max(0,u,m))),y0=Math.max(0,Math.ceil(y+Math.min(0,v,n))),y1=Math.min(H-1,Math.floor(y+Math.max(0,v,n)));
   const dz=pts[i1+2]-z,ez=pts[i2+2]-z,za=xyz[i0+2],zb=xyz[i1+2]-za,zc=xyz[i2+2]-za;
   if(za>limit&&za+zb>limit&&za+zc>limit)continue;
   const col=shade[j/3],du=n/den,dv=-v/den;
   for(let py=y0;py<=y1;py++){
    let f=((x0-x)*n-(py-y)*m)/den,g=((py-y)*u-(x0-x)*v)/den;
    for(let px=x0,t=py*W+x0;px<=x1;px++,t++,f+=du,g+=dv){
     if(f<-.00001||g<-.00001||f+g>1.00001)continue;
     const val=z+dz*f+ez*g;
     if(val<depth[t])continue;
     const ht=za+zb*f+zc*g;
     if(ht>limit)continue;
     depth[t]=val;pix[t]=limit-ht<.003?0xff2961ed:col;
    }
   }
  }
 }
 // Screen-space edge shading keeps openings and wall junctions legible.
 const step=Math.max(1,Math.round(S/175)),off=[1,-1,W,-W,step,-step,W*step,-W*step,3*step,3*W*step];
 for(let y=1;y<H-1;y++)for(let x=1,t=y*W+1;x<W-1;x++,t++){
  const d=depth[t];if(!d)continue;
  let ao=0;
  for(let j=0;j<off.length;j++){const v=depth[t+off[j]]-d;if(j<4&&Math.abs(v)>.009)ao+=.15;else if(v>.01&&v<.27)ao+=.051}
  if(ao){const col=pix[t],l=1-Math.min(.49,ao);pix[t]=0xff000000|(((col>>>16)&255)*l<<16)|(((col>>>8)&255)*l<<8)|((col&255)*l)}
 }
 ctx.putImageData(img,0,0);poster.hidden=true;feedback.hidden=true;

 c.hidden=false;
}
function render(){if(!frame)frame=requestAnimationFrame(()=>{try{draw()}catch{failed()}})}

 let loading=false,loaded=false;
 const poster=q('#galPoster'),feedback=q('#galInfo');
 function reset(){a=-.19;b=1.09;zoom=1.28;pan=[0,0];render()}
 function failed(){
  mesh=[];loaded=false;poster.hidden=false;feedback.hidden=false;
  feedback.textContent='Vista fija. Pulsa «Modelo 3D» para reintentar.'
 }
 async function load(){
  if(loading||loaded){render();return}
  loading=true;feedback.hidden=false;feedback.textContent="Cargando 3D…";
  try{
   const res=await fetch('../bim-v4/galeria.bin');
   if(!res.ok)throw Error();
   mesh=[];parse(await res.arrayBuffer());loaded=true;render()
  }catch{failed()}
  finally{loading=false}
 }
 const captions={documento:'Plano de partida del estudio de arquitectura. Los puestos se distribuyen a ambos lados del espacio central.',volumen:'Modelo de Revit sin los techos. Arrastra para girar o separa dos dedos para acercarte.',acabado:'Infografía del espacio común. Los pilares delimitan el paso junto a la zona de estancia.'};
 document.querySelectorAll('[data-foto]').forEach(x=>x.onclick=()=>{
  const key=x.dataset.foto;
  document.querySelectorAll('[data-foto]').forEach(b=>b.setAttribute('aria-pressed',String(x===b)));
  document.querySelectorAll('[data-gal]').forEach(f=>f.hidden=f.dataset.gal!==key);
  cap.textContent=captions[key];
  if(key==='volumen')load()
 });
 evGesto(c,e=>{pressed=[e.clientX,e.clientY,a,b]},e=>{
  a=pressed[2]+(e.clientX-pressed[0])*.009;
  b=clamp(pressed[3]+(e.clientY-pressed[1])*.009,.02,Math.PI/2);render()
 },()=>{pressed=null;render()},factor=>{zoom=clamp(zoom*factor,.6,3);render()});
 q('#galInicio').onclick=reset;
 q('#galPlanta').onclick=()=>{reset();a=0;b=Math.PI/2;zoom=1.21;render()};
 c.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','+','-'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='Home')reset();
  if(e.key==='+'||e.key==='-')zoom=clamp(zoom*(e.key==='+'?1.18:.85),.6,3);
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')a+=e.key==='ArrowLeft'?-.13:.13;
  if(e.key==='ArrowUp'||e.key==='ArrowDown')b=clamp(b+(e.key==='ArrowUp'?.15:-.15),.02,Math.PI/2);
  render()
 };
 new ResizeObserver(render).observe(c);
 const obs=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){obs.disconnect();load()}},{rootMargin:'190px'});obs.observe(stage);
})();
(()=>{
 const modal=document.querySelector('dialog'),pane=modal.querySelector('.fotoGrande'),img=pane.querySelector('img'),adjust=modal.querySelector('#escala');
 let factor=1,x=0,y=0,origin;
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 function paint(){
  const X=Math.max(0,(img.offsetWidth*factor-pane.clientWidth)/2),Y=Math.max(0,(img.offsetHeight*factor-pane.clientHeight)/2);
  x=clamp(x,-X,X);y=clamp(y,-Y,Y);
  img.style.transform='translate('+x+'px,'+y+'px) scale('+factor+')';
  pane.classList.toggle('zoom',factor>1);
  adjust.textContent=factor>1?'Ajustar':'Ampliar';
 }
 function magnify(target,dx=0,dy=0){
  const next=clamp(target,1,Math.max(3,1.4*img.naturalWidth/Math.max(1,img.offsetWidth)));
  x=dx-(dx-x)*next/factor;y=dy-(dy-y)*next/factor;factor=next;paint()
 }
 function toggle(dx,dy){magnify(factor>1?1:Math.max(2.2,Math.min(4.5,img.naturalWidth/img.offsetWidth)),dx,dy)}
 adjust.onclick=()=>toggle(0,0);
 const close=document.querySelector('#cerrar');
 close.onclick=()=>modal.close();
 pane.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});

 document.querySelectorAll('[data-zoom],[data-sala],[data-amplia]').forEach(link=>link.onclick=e=>{
  if(!modal.showModal)return;
  e.preventDefault();img.src=link.href;img.alt=link.querySelector('img').alt;
  modal.setAttribute('aria-label',img.alt);
  x=0;y=0;factor=1;modal.showModal();paint();
 });
 img.addEventListener('load',paint);img.ondragstart=e=>e.preventDefault();
 window.addEventListener('resize',()=>{if(modal.open)paint()});
 evGesto(pane,e=>{origin=[e.clientX,e.clientY,x,y,performance.now()]},e=>{
  x=origin[2]+e.clientX-origin[0];y=origin[3]+e.clientY-origin[1];paint()
 },()=>{},f=>magnify(factor*f));
 let tap=null;
 pane.addEventListener('pointerdown',e=>{tap=e.isPrimary?[e.clientX,e.clientY]:null});
 pane.addEventListener('pointercancel',()=>tap=null);
 pane.addEventListener('pointerup',e=>{
  if(!tap||Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>6)return;
  const r=pane.getBoundingClientRect();tap=null;toggle(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
 });
 pane.addEventListener('wheel',e=>{e.preventDefault();const rect=pane.getBoundingClientRect();magnify(factor*Math.exp(-e.deltaY*.002),e.clientX-rect.x-rect.width/2,e.clientY-rect.y-rect.height/2)},{passive:false});
 pane.onkeydown=e=>{
  if(e.key==='Home'){magnify(1);return}
  if(e.key==='+'||e.key==='-'){magnify(factor*(e.key==='+'?1.3:.76));return}
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();x+=e.key==='ArrowLeft'?90:e.key==='ArrowRight'?-90:0;y+=e.key==='ArrowUp'?90:e.key==='ArrowDown'?-90:0;paint()
 };
 modal.onclick=e=>{if(e.target===modal)modal.close()};
})();
