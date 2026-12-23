(()=>{
'use strict';
const script=document.currentScript.src;
const el=id=>document.getElementById(id);
const box=el('pano'),c=el('panorama'),poster=el('panoPoster'),reset=el('centrar'),xr=el('gafas'),status=el('panoEstado'),start=el('iniciarPano'),photo=el('fotoPano');
if(!box||!c||!poster||!reset||!xr||!status||!start)return;
const ctx=c.getContext('2d',{alpha:false}),rad=Math.PI/180;
if(!ctx){status.textContent='El navegador no admite el visor.';return}
const files=['interior.webp','camara.webp'].map(n=>new URL('../escaner-v12/medios/'+n,script).href);
const textures=[],initial=[44,76,86];
let yaw=44,pitch=76,fov=86,mode=0,tex=null,drag=null,frame=0,busy=false,supported=false,session=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function render(){
 frame=0;if(!tex)return;
 const w=drag?440:880,h=drag?312:625;
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const out=ctx.createImageData(w,h),pixels=new Uint32Array(out.data.buffer),{width:tw,height:th,data}=tex;
 const sn=Math.sin(pitch*rad),cs=Math.cos(pitch*rad),k=2*Math.tan(fov*rad/2)/h,scale=tw/(2*Math.PI),x0=yaw*tw/360;
 pixels.fill(0xff171717);
 for(let j=0,p=0;j<h;j++){
  const v=(h/2-j)*k,y=cs-sn*v,z=sn+cs*v;
  for(let i=0;i<w;i++,p++){
   const x=(i-w/2)*k,a=(Math.floor(Math.atan2(x,y)*scale+x0+tw)%tw);
   const b=Math.floor(Math.atan2(Math.sqrt(x*x+y*y),z)*scale);
   if(b<th)pixels[p]=data[b*tw+a];
  }
 }
 ctx.putImageData(out,0,0);
}
function move(x,y,z=fov){
 yaw=(x%360+360)%360;pitch=clamp(y,0,90);fov=clamp(z,45,96);
 if(!frame)frame=requestAnimationFrame(render);
}
async function load(m){
 if(busy)return;busy=true;status.textContent='Cargando panorama…';
 try{
  if(!textures[m]){
   const im=new Image();im.src=files[m];await im.decode();
   const t=document.createElement('canvas');t.width=im.width;t.height=im.height;
   const g=t.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
   textures[m]={width:t.width,height:t.height,data:new Uint32Array(g.getImageData(0,0,t.width,t.height).data.buffer),image:im};
  }
  tex=textures[m];mode=m;if(m && pitch>60){yaw=116; pitch=10}render();c.hidden=false;poster.hidden=true;start.hidden=true;if(!m&&document.activeElement===document.body)c.focus({preventScroll:true});
  if(photo){photo.hidden=false;photo.textContent=m?'Ver escaneo en puntos':'Ver fotografía';photo.setAttribute('aria-pressed',String(!!m))}
  status.textContent=m?'Fotografía de la galería acristalada.':'Escaneo en puntos de la galería acristalada.';
 }catch{status.textContent='No se pudo cargar el panorama. Inténtalo de nuevo.'}
 finally{busy=false}
}
start.addEventListener('click',()=>load(0));
photo?.addEventListener('click',()=>load(1-mode));
reset.addEventListener('click',()=>move(...initial));
c.addEventListener('pointerdown',e=>{
 if(drag||e.button!==0)return;
 drag=[e.pointerId,e.clientX,e.clientY,yaw,pitch];c.setPointerCapture(e.pointerId);
});
c.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag[0])return;
 const k=fov/Math.max(1,c.clientHeight);
 move(drag[3]-(e.clientX-drag[1])*k,drag[4]+(e.clientY-drag[2])*k);
});
function release(e){if(drag&&e.pointerId===drag[0]){drag=null;move(yaw,pitch)}}
['pointerup','pointercancel','lostpointercapture'].forEach(n=>c.addEventListener(n,release));
c.addEventListener('keydown',e=>{
 const keys={ArrowLeft:[yaw-15,pitch],ArrowRight:[yaw+15,pitch],ArrowUp:[yaw,pitch+12],ArrowDown:[yaw,pitch-12],'+':[yaw,pitch,fov-10],'-':[yaw,pitch,fov+10],Home:initial};
 if(keys[e.key]){e.preventDefault();move(...keys[e.key])}
});
// WebXR uses the same angular texture and the projection of each eye. No translation is simulated.
async function enter(){
 if(session||!tex||!supported)return;
 let s,gl;
 try{
  s=await navigator.xr.requestSession('immersive-vr');session=s;
  s.addEventListener('end',()=>{session=null;xr.disabled=false});
  gl=document.createElement('canvas').getContext('webgl',{xrCompatible:true});
  if(!gl)throw Error();
  await gl.makeXRCompatible();
  const shader=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error();return sh};
  const p=gl.createProgram();
  gl.attachShader(p,shader(gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 uv; void main(){uv=pos;gl_Position=vec4(pos,0.,1.);}'));
  gl.attachShader(p,shader(gl.FRAGMENT_SHADER,`precision highp float;
   varying vec2 uv; uniform mat4 pose; uniform vec4 proj; uniform sampler2D img; uniform float heading; uniform float limit;
   void main(){vec3 ray=normalize(mat3(pose)*vec3((uv.x+proj.z)/proj.x,(uv.y+proj.w)/proj.y,-1.));
   float az=atan(ray.x,-ray.z)+heading; float polar=acos(clamp(ray.y,-1.,1.));
   float v=polar/(6.28318530718*limit);
   gl_FragColor=v>=1.?vec4(.09,.09,.09,1.):texture2D(img,vec2(fract(az/6.28318530718),v));}`));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error();gl.useProgram(p);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(p,'pos');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tex.image);
  const loc=n=>gl.getUniformLocation(p,n);
  gl.uniform1f(loc('heading'),yaw*rad);gl.uniform1f(loc('limit'),tex.height/tex.width);
  const layer=new XRWebGLLayer(s,gl);s.updateRenderState({baseLayer:layer});
  const space=await s.requestReferenceSpace('local');
  xr.disabled=true;
  function drawXR(t,f){
   if(session!==s)return;
   s.requestAnimationFrame(drawXR);const pose=f.getViewerPose(space);if(!pose)return;
   gl.bindFramebuffer(gl.FRAMEBUFFER,layer.framebuffer);
   for(const view of pose.views){
    const vp=layer.getViewport(view),pr=view.projectionMatrix;
    gl.viewport(vp.x,vp.y,vp.width,vp.height);
    gl.uniformMatrix4fv(loc('pose'),false,view.transform.matrix);
    gl.uniform4f(loc('proj'),pr[0],pr[5],pr[8],pr[9]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
   }
  }
  s.requestAnimationFrame(drawXR);
 }catch{
  if(s)try{await s.end()}catch{}
  session=null;xr.disabled=false;status.textContent='No se pudo iniciar la vista en gafas.';
 }
}
xr.addEventListener('click',enter);
if(navigator.xr&&window.WebGLRenderingContext){
 const probe=document.createElement('canvas').getContext('webgl');
 if(probe){
  probe.getExtension('WEBGL_lose_context')?.loseContext();
  navigator.xr.isSessionSupported('immersive-vr').then(ok=>{supported=ok;xr.hidden=!ok}).catch(()=>{xr.hidden=true});
 }
}
})();
