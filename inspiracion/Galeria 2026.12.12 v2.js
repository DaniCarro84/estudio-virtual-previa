(() => {
  'use strict';
  const grid = document.getElementById('ev-obras');
  const controls = document.querySelector('.ev-filters');
  const viewer = document.getElementById('ev-lightbox');
  const count = document.getElementById('ev-total');
  const all = [...grid.querySelectorAll('li')];
  let visible = all;
  let index = 0;
  let origin;
  controls.hidden = false;
  controls.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const group = button.dataset.group;
    for (const other of controls.querySelectorAll('button')) {
      other.setAttribute('aria-pressed', String(other === button));
    }
    for (const item of all) item.hidden = !!group && item.dataset.kind !== group;
    visible = all.filter(item => !item.hidden);
    count.textContent = button.textContent + ' · ' + visible.length + ' imágenes';
  });
  if (typeof viewer.showModal !== 'function') return;
  const services = {'escaner-laser':'Ver escáner láser','servicios-bim':'Ver servicios BIM','infografias':'Ver todas las infografías'};
  const photo = viewer.querySelector('img');
  function show(n) {
    index = (n + visible.length) % visible.length;
    const link = visible[index].querySelector('a');
    photo.alt = link.querySelector('img').alt;
    photo.src = link.href;
    document.getElementById('ev-pos').textContent = (index + 1) + ' de ' + visible.length;
    document.getElementById('ev-name').textContent = link.querySelector('.ev-name').textContent;
    document.getElementById('ev-detail').textContent = link.dataset.description;
    const target = document.getElementById('ev-service');
    target.href = '../' + link.dataset.service + '/';
    target.textContent = services[link.dataset.service];
    const sample = link.querySelector('.ev-name').textContent;
    document.getElementById('ev-quote').href = 'mailto:info@estudiovirtual.es?subject=' +
      encodeURIComponent('Presupuesto · ' + sample) + '&body=' +
      encodeURIComponent('Hola, he visto «' + sample + '» en la galería. Me gustaría pedir presupuesto para ');
  }
  grid.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    origin = link;
    show(visible.indexOf(link.closest('li')));
    viewer.showModal();
    viewer.scrollTop = 0;
  });
  viewer.querySelector('.ev-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    photo.removeAttribute('src');
    if (origin) origin.focus({preventScroll:true});
  });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  document.getElementById('ev-prev').addEventListener('click', () => show(index - 1));
  document.getElementById('ev-next').addEventListener('click', () => show(index + 1));
  let start;
  photo.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  photo.addEventListener('touchend', e => {
    if (!start || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    start = null;
  }, {passive:true});
})();
