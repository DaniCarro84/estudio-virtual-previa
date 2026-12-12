// Reserva la proporción de las vistas BIM. Cada original se carga al acercarse a él.
(() => {
  function show(box) {
    const template = box.querySelector('template');
    if (!template) return;
    box.replaceWith(template.content);
  }
  const boxes = document.querySelectorAll('.ev-plano');
  if (!('IntersectionObserver' in window)) {
    boxes.forEach(show);
    return;
  }
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      show(target);
    }
  }, {rootMargin:'180px 0px'});
  // El plano de cabecera ya está en el HTML.
  // Evita descargar el resto de vistas mientras se decodifica el primer plano.
  const first = document.querySelector('.grve-image-wrapper img');
  const observe = () => boxes.forEach(box => observer.observe(box));
  if (first) first.decode().then(observe, observe);
  else observe();
  window.addEventListener('beforeprint', () => boxes.forEach(show), {once:true});
})();
