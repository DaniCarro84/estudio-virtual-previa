(()=>{
'use strict';
const q=s=>document.querySelector(s), root=q('#visor'), c=q('#orbita'), ctx=c.getContext('2d',{alpha:false}), status=q('#lectura'), cut=q('#corte');
let casa="patios",red=0,request=0;const house=q("#casa"),sistemas=q("#sistemas");let mesh=[],a=-.54,b=.99,zoom=1.02,pressed=null,frame=0,mode='redes',h=50,pan=[0,0],timer;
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
 if(idx!==buf.byteLength||n!==(casa==="patios"?411:261))throw Error('Datos incompletos');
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
 const S=Math.min(W*.866,H*.938)*zoom,ox=W*(.5+pan[0]),oy=H*(.51+pan[1]);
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
 ctx.putImageData(img,0,0);
 if(mode==='redes'){
  ctx.fillStyle='rgba(247,250,255,.66)';ctx.fillRect(0,0,W,H);
  ctx.lineCap='round';
  for(let outline of [true,false]){
   for(const {group,ends,pts} of mesh){
    if(!ends||red&&red!==group)continue;
    ctx.strokeStyle=outline?'#ffffff':('#'+palette[group+11].toString(16).padStart(6,'0'));
    ctx.lineWidth=(outline?5.8:3.3)*scale;
    const [j,k]=ends;ctx.beginPath();ctx.moveTo(pts[j],pts[j+1]);ctx.lineTo(pts[k],pts[k+1]);ctx.stroke()
   }
  }
 }
 c.hidden=false;q('#portada').hidden=true;
}
function render(){if(!frame)frame=requestAnimationFrame(draw)}
function update(){
 root.querySelectorAll('[data-modo]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.modo===mode)));
 q('#banda').hidden=mode!=='corte';q('#nivel').textContent=h+' %';
 status.textContent=({completa:'Cubierta y falsos techos visibles.',abierta:'Sin cubierta ni falsos techos. Los colores distinguen las zonas interiores.',corte:'Posición relativa del plano de corte. El borde naranja señala los elementos seccionados.'})[mode];
 q('#redes').hidden=mode!=='redes';q('[data-modo=redes]').hidden=casa!=='patios';
 if(mode==='redes')status.textContent='Trazado esquemático de las redes.';
 root.dataset.estado=mode;root.dataset.casa=casa;
 render()
}
function adjust(op){
 if(op==='planta'){a=0;b=Math.PI/2;pan=[0,0];zoom=1.09;if(mode==='completa'||mode==='corte')mode='abierta'}
 if(op==='inicio'){a=-.54;b=.99;zoom=1.02;mode=casa==='patios'?'redes':'abierta';red=0;sistemas.value='0';h=50;cut.value=h;pan=[0,0]}
 if(op==='mas'||op==='menos')zoom=clamp(zoom*(op==='mas'?1.25:.8),.64,3.8);
 if(op==='izq'||op==='der')a+=op==='izq'?-.32:.32;
 if(op==='arriba'||op==='abajo')b=clamp(b+(op==='arriba'?.25:-.25),-Math.PI/2,Math.PI/2);
 update()
}
root.querySelectorAll('[data-modo]').forEach(x=>x.onclick=()=>{mode=x.dataset.modo;h=+cut.value;update()});
root.querySelectorAll('[data-giro]').forEach(x=>x.onclick=()=>adjust(x.dataset.giro));
cut.oninput=()=>{h=+cut.value;update()};
evGesto(c,e=>{pressed={id:e.pointerId,x:e.clientX,y:e.clientY,a,b,pan,shift:e.shiftKey||q('#mover').getAttribute('aria-pressed')==='true'}},e=>{
 const dx=e.clientX-pressed.x,dy=e.clientY-pressed.y;
 if(pressed.shift)pan=[clamp(pressed.pan[0]+dx/c.clientWidth,-.9,.9),clamp(pressed.pan[1]+dy/c.clientHeight,-.9,.9)];
 else{a=pressed.a+dx*.012;b=clamp(pressed.b+dy*.012,-Math.PI/2,Math.PI/2)}
 render()
},()=>{pressed=null;render()},factor=>{zoom=clamp(zoom*factor,.64,3.8);render()});
c.onkeydown=e=>{const op=({ArrowUp:'arriba',ArrowDown:'abajo',ArrowRight:'der',ArrowLeft:'izq',Home:'inicio','+':'mas','-':'menos'})[e.key];if(op){e.preventDefault();adjust(op)}};
q('#mover').onclick=e=>{const el=e.currentTarget,on=el.getAttribute('aria-pressed')!=='true';el.setAttribute('aria-pressed',on);c.classList.toggle('move',on)};
q('[data-giro=inicio]').addEventListener('click',()=>{q('#mover').setAttribute('aria-pressed','false');c.classList.remove('move')});
const expand=q('#ampliar');
expand.onclick=()=>{
 const open=root.classList.toggle('grande');
 document.body.classList.toggle('fijo',open);
 expand.textContent=open?'Cerrar ?':'Ampliar';
 if(open)expand.focus({preventScroll:true});
 // El toque puede cambiar el foco al terminar de procesarse.
 else requestAnimationFrame(()=>expand.focus({preventScroll:true}));
 render()
};
document.addEventListener('keydown',e=>{
 if(e.key!=='Tab'||!root.classList.contains('grande'))return;
 const items=[...root.querySelectorAll('button,select,input,[tabindex]')].filter(el=>el.getClientRects().length&&!el.matches(':disabled'));
 const first=items[0],last=items.at(-1);
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
 if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('grande'))q('#ampliar').click()});
new ResizeObserver(render).observe(c.parentNode);
// Algunos navegadores omiten el primer click táctil después de arrastrar el lienzo.
let tap=null,handled=null;
root.addEventListener('pointerdown',e=>{
 const button=e.target.closest('button');
 tap=button&&e.pointerType==='touch'&&e.isPrimary&&!button.matches(':disabled')?{button,x:e.clientX,y:e.clientY,id:e.pointerId}:null
});
root.addEventListener('pointercancel',()=>{tap=null});
root.addEventListener('pointerup',e=>{
 const last=tap;tap=null;
 if(!last||last.id!==e.pointerId||Math.hypot(e.clientX-last.x,e.clientY-last.y)>9)return;
 if(document.elementFromPoint(e.clientX,e.clientY)?.closest('button')!==last.button)return;
 handled={button:last.button,time:performance.now()};
 last.button.click()
});
root.addEventListener('click',e=>{
 if(e.isTrusted&&e.detail!==0&&handled&&performance.now()-handled.time<650&&e.target.closest('button')===handled.button&&e.pointerType!=='mouse'){
  e.preventDefault();e.stopImmediatePropagation();handled=null
 }
},true);

const start=async()=>{
 const token=++request;q('#reintento').hidden=true;root.removeAttribute('data-error');
 q('#controles').disabled=true;status.textContent='Cargando modelo…';
 try{const res=await fetch('../bim-v4/'+casa+'.bin');if(!res.ok)throw Error('modelo');
 const data=await res.arrayBuffer();if(token!==request)return;mesh=[];parse(data);q('#controles').disabled=false;update();draw()}
 catch{if(token!==request)return;mesh=[];c.hidden=true;q('#portada').hidden=false;q('#reintento').hidden=false;root.dataset.error='1';status.textContent='Vista fija de la vivienda. No se pudo cargar el modelo.'}
};
q('#reintento').onclick=()=>start();
house.onchange=()=>{casa=house.value;mesh=[];c.hidden=true;q('#portada').alt=casa==='patios'?'Tuberías de la vivienda con patios':'Vivienda con porche sin cubierta';q('#portada').src='../bim-v4/'+casa+'.webp';q('#portada').hidden=false;adjust('inicio');start()};
sistemas.onchange=()=>{red=+sistemas.value;update()};
const watch=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){watch.disconnect();start()}},{rootMargin:'200px'});watch.observe(root)
})();
