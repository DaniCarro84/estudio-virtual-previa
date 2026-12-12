'use strict';
const one = (selector, root = document) => root.querySelector(selector);
const menu = one('#nav');
const toggle = one('#toggle');
function closeMenu(focus = false) {
  menu.classList.remove('open');
  toggle.setAttribute('aria-expanded','false');
  if (focus) toggle.focus();
}
toggle.addEventListener('click', () => {
  if (menu.classList.contains('open')) return closeMenu(true);
  menu.classList.add('open');
  toggle.setAttribute('aria-expanded','true');
  one('a',menu).focus();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) closeMenu(true);
});
for (const event of ['focusin','click']) {
  document.addEventListener(event, e => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) closeMenu();
  });
}
menu.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
matchMedia('(max-width:1050px)').addEventListener('change', () => closeMenu());
document.documentElement.classList.add('js');
const gallery = [...document.querySelectorAll('.photo')];
const viewer = one('#viewer');
if (viewer && typeof viewer.showModal === 'function') {
  let index = 0;
  function show(n) {
    index = (n + gallery.length) % gallery.length;
    const link = gallery[index];
    one('img',viewer).alt = one('img',link).alt;
    one('img',viewer).src = link.href;
    one('#caption').textContent = (index+1)+' de '+gallery.length+' · '+one('img',link).alt;
  }
  gallery.forEach((link,n) => link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); show(n); viewer.showModal(); one('#close').focus();
  }));
  one('#close').onclick = () => viewer.close();
  one('#prev').onclick = () => show(index-1);
  one('#next').onclick = () => show(index+1);
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(index-1);
    if (e.key === 'ArrowRight') show(index+1);
  });
}
for (const video of document.querySelectorAll('video')) {
  video.addEventListener('play', () => {
    video.closest('figure').querySelector('.fallback').hidden = false;
  });
}
for (const button of document.querySelectorAll('button[data-video]')) {
  button.hidden = false;
  button.addEventListener('click', () => {
    const id = button.dataset.video;
    if (!/^[\w-]{11}$/.test(id)) return;
    const frame = document.createElement('iframe');
    frame.title = button.dataset.title;
    frame.allow = 'fullscreen; picture-in-picture';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/'+id;
    button.replaceWith(frame);
    frame.focus();
  });
}
for (const form of document.querySelectorAll('form')) {
  const result = one('[role=status]',form);
  form.addEventListener('input', () => {result.textContent = '';});
  form.addEventListener('submit', event => {
    event.preventDefault();
    result.textContent = 'Datos completos. Esta es una demostración y no se ha enviado ninguna solicitud. Para contactar, llama al 622 480 222 o escribe a info@estudiovirtual.es.';
    result.focus({preventScroll:true});
    result.scrollIntoView({block:'center'});
  });
  one('button[type=submit]',form).disabled=false;
}
