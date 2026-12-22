(() => {
  const get = id => document.getElementById(id);
  const dialog = get('sala'), slot = get('medio');
  for (const link of document.querySelectorAll('[data-visor]')) {
    link.addEventListener('click', event => {
      if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      get('oficina').pause();
      const id = link.dataset.visor;
      const tour = id === 'matterport';
      const frame = document.createElement('iframe');
      frame.title = tour ? 'Mobalco · Visita interactiva' :
        (id === 'Z3tRdHMPfMc' ? 'Recorrido por la vivienda' : 'Vivienda en fase de proyecto');
      get('tituloSala').textContent = frame.title;
      dialog.classList.toggle('film', !tour);
      get('guia').textContent = tour ? 'Arrastra para mirar y pulsa en el suelo para avanzar.' :
        'Vídeo de Estudio Virtual en YouTube';
      get('fuera').href = link.href;
      frame.allow = tour ? 'fullscreen; xr-spatial-tracking; autoplay' :
        'fullscreen; encrypted-media; picture-in-picture; autoplay';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src = tour ? link.href + '&play=1&lang=es' :
         'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      slot.replaceChildren(frame);
      dialog.showModal();
    });
  }
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('close', () => slot.replaceChildren());
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  const select = get('tipo');
  function contact() {
    if (select.selectedIndex !== 0) {
      // visual.js prepara los encargos sobre plano. Las vistas de espacios existentes piden ubicación.
      if (select.selectedIndex === 2) {
        get('mail').href = 'mailto:info@estudiovirtual.es?subject=' + encodeURIComponent(select.value) +
          '&body=' + encodeURIComponent(['Hola,', 'Quisiera solicitar presupuesto para una panorámica de 360°.', 'Espacio y localidad: ', 'Puntos de vista: ', 'Fecha prevista: '].join('\r\n'));
      }
      return;
    }
    const body = ['Hola,', '', 'Quisiera solicitar presupuesto para una visita virtual Matterport.',
      'Tipo de espacio y localidad: ', 'Superficie aproximada: ', 'Zonas de interés: ',
      'Fecha prevista: ', '', 'Gracias.'].join('\r\n');
    get('mail').href = 'mailto:info@estudiovirtual.es?subject=' +
      encodeURIComponent('Visita virtual Matterport') + '&body=' + encodeURIComponent(body);
  }
  select.addEventListener('change', contact);
  contact();
})();
