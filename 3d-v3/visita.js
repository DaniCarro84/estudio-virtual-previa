(() => {
  const get = id => document.getElementById(id);
  const dialog = get('sala'), slot = get('medio');
  for (const link of document.querySelectorAll('[data-visor]')) {
    link.addEventListener('click', event => {
      if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      get('oficina').pause();
      const id = link.dataset.visor;

      const frame = document.createElement('iframe');
      frame.title = (id === 'Z3tRdHMPfMc' ? 'Recorrido por la vivienda' : 'Vivienda en fase de proyecto');
      get('tituloSala').textContent = frame.title;
      dialog.classList.add('film');
      get('guia').textContent = 'Vídeo de Estudio Virtual en YouTube';
      get('fuera').href = link.href;
      frame.allow = 'fullscreen; encrypted-media; picture-in-picture; autoplay';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src =
         'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      slot.replaceChildren(frame);
      dialog.showModal();
    });
  }
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('close', () => slot.replaceChildren());
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  const video=get('oficina'), chapters=Array.from(document.querySelectorAll('[data-second]'));
  function mark(){
    const current=chapters.filter(b=>Number(b.dataset.second)<=video.currentTime).pop();
    chapters.forEach(b=>b.setAttribute('aria-pressed',String(b===current&&!video.ended)));
  }
  video.addEventListener('timeupdate',mark);
  video.addEventListener('ended',mark);
  for(const button of chapters) button.onclick=()=>{
    get('avisoVideo').textContent='';
    const second=Number(button.dataset.second);
    if(video.readyState>=1)video.currentTime=second;
    else video.onloadedmetadata=()=>{video.currentTime=second;video.onloadedmetadata=null};
    video.play().catch(e=>{if(e.name!=='AbortError')get('avisoVideo').textContent='Pulsa el botón de reproducción del vídeo para continuar.'});
  };
  const select=get('tipo');
  const data=[
    ['Indica dónde está el espacio, su superficie y qué zonas quieres mostrar.','Tipo de espacio y localidad','Superficie aproximada','Zonas que se visitarán'],
    ['Cuéntanos qué parte del proyecto quieres recorrer y en qué dispositivo.','Planos o modelo disponibles','Estancias y acabados','Gafas o dispositivo previsto'],
    ['Indica desde qué puntos necesitas observar el espacio.','Espacio y localidad','Puntos de vista','Uso de las panorámicas'],
    ['Indica las estancias, el número de vistas y los acabados.','Estancias y vistas','Planos o modelo disponibles','Materiales y referencias'],
    ['Dinos qué fachadas quieres enseñar y en qué entorno.','Fachadas y vistas','Planos o modelo disponibles','Entorno y hora del día'],
    ['Indica las plantas y qué mobiliario debemos representar.','Plantas y escala','Documentación disponible','Mobiliario y acabados'],
    ['Indica si tienes planos, medidas o una nube de puntos y el formato de entrega.','Documentación de partida','Nivel de detalle y uso','Programa, versión y formato'],
    ['Indica cuántas fotografías tienes, qué quieres corregir y qué debe mantenerse.','Cantidad y resolución de fotografías','Retoque solicitado','Elementos que deben conservarse','Uso y formato final'],
    ['Indica cuántas vistas tienes, el ambiente buscado y qué elementos son definitivos.','Vistas y resolución','Luz y acabados de referencia','Elementos que deben conservarse','Uso y formato final'],
    ['Describe el recorrido, su duración y el medio en que se va a reproducir.','Planos o modelo disponibles','Recorrido y duración','Formato y destino']
  ];
  function contact(){
    const [hint,...fields]=data[select.selectedIndex];
    get('detalleTipo').textContent=hint;
    const body=['Hola,','','Quisiera solicitar presupuesto para este servicio.',select.value,'',...fields.map(f=>f+': '),'Fecha prevista: ','','Gracias.'];
    get('mail').href='mailto:info@estudiovirtual.es?subject='+encodeURIComponent(select.value)+'&body='+encodeURIComponent(body.join('\r\n'));
  }
  for(const a of document.querySelectorAll('a[data-encargo]'))a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    select.selectedIndex=Number(a.dataset.encargo);
    contact();
  });
  select.addEventListener('change',contact);contact();
})();
