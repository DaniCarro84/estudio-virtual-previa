// Los enlaces, formularios y las galerías funcionan sin esperar al tema.
// Separa la primera pintura de las descargas de efectos y menús de Movedo.
(() => {
  const base = new URL('.', document.currentScript.src);
  const scripts = [
    'wp-includes/js/jquery/jquery.min.js?ver=3.7.1',
    'wp-content/themes/movedo/js/modernizr.custom.js?ver=3.3.1',
    'Tema%202026.12.12%20v1.js',
    'wp-content/themes/movedo/js/plugins.js?ver=3.3.5',
    'wp-content/themes/movedo/js/main.js?ver=3.3.5-2'
  ];
  let started = false, waiting, clearFallback;
  function start() {
    if (started) return;
    started = true;
    for (const file of scripts) {
      const el = document.createElement('script');
      el.async = false;
      el.src = new URL(file, base).href;
      if (!file.includes('modernizr')) el.addEventListener('error', fallback, {once:true});
      document.head.appendChild(el);
    }
  }
  function pending(event) {
    const link = event.target.closest('a[href="#grve-hidden-menu"],.grve-modal-popup,.grve-tab-link');
    if (!link || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    waiting = link;
    start();
  }
  function fallback() {
    if (clearFallback) return;
    document.removeEventListener('click', pending, true);
    const toggle = document.querySelector('a[href="#grve-hidden-menu"]');
    const menu = document.getElementById('grve-hidden-menu');
    const previous = menu.style.cssText;
    menu.style.width = 'min(100vw, 390px)';
    menu.style.right = '0';
    menu.style.display = 'block';
    const change = e => {
      if (e) e.preventDefault();
      menu.classList.toggle('open');
    };
    toggle.addEventListener('click', change);
    menu.querySelector('.grve-close-btn').addEventListener('click', change);
    clearFallback = () => {
      menu.style.cssText = previous;
      toggle.removeEventListener('click', change);
      menu.querySelector('.grve-close-btn').removeEventListener('click', change);
    };
    if (waiting === toggle) { change(); waiting = null; }
  }
  document.addEventListener('click', pending, true);
  document.addEventListener('ev:tema', () => {
    document.removeEventListener('click', pending, true);
    if (clearFallback) clearFallback();
    if (waiting) waiting.click();
  }, {once:true});
  // Da paso a los estilos, las fuentes y las imágenes de cabecera antes de los efectos.
  // Al tocar el menú, pending() inicia el tema sin esperar a estos recursos.
  if (document.hidden) start();
  else {
    const topImages = [...document.querySelectorAll('img[fetchpriority=high]')];
    const content = [...topImages.map(image => image.decode()), document.fonts.ready];
    Promise.allSettled(content).then(() => requestAnimationFrame(() => requestAnimationFrame(start)));
    window.addEventListener('load', () => requestAnimationFrame(start), {once:true});
  }
  document.addEventListener('visibilitychange', start, {once:true});
})();
