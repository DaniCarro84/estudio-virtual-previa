(() => {
  const options = document.querySelectorAll('.choices button');
  for (const choice of options) {
    choice.addEventListener('click', () => {
      for (const item of options) {
        const active = item === choice;
        item.setAttribute('aria-pressed', String(active));
        document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
      }
    });
  }

  document.querySelector('.choices').hidden = false;
  const modal = document.querySelector('dialog');
  const picture = modal.querySelector('img');
  modal.querySelector('button').onclick = () => modal.close();
  modal.onclick = e => { if (e.target === modal) modal.close(); };
  for (const link of document.querySelectorAll('a.open')) {
    link.addEventListener('click', e => {
      if (!modal.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      picture.src = link.href;
      picture.alt = link.dataset.alt || link.querySelector('img').alt;
      modal.setAttribute('aria-label', picture.alt);
      modal.showModal();
    });
  }

  const service = document.querySelector('#tipo');
  function prepare() {
    const subject = 'Presupuesto 3D · ' + service.value;
    const body = ['Hola,', '', 'Quisiera solicitar presupuesto para este trabajo.', service.value, '',
      'Proyecto y espacios que quiero mostrar: ', 'Planos o modelo disponibles: ',
      'Vistas y acabados de referencia: ', 'Fecha de presentación: ', '', 'Gracias.'].join('\r\n');
    document.querySelector('#mail').href = 'mailto:info@estudiovirtual.es?subject=' +
      encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  service.addEventListener('change', prepare);
  prepare();
})();
