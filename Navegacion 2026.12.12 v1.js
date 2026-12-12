'use strict';
const one = (selector, root = document) => root.querySelector(selector);
const menu = one('#grve-hidden-menu');
const toggle = one('a[href="#grve-hidden-menu"]');
const closeButton = one('.grve-close-btn', menu);
let isOpen = false;
function menuState() {
  const open = menu.classList.contains('open');
  if (open === isOpen) return;
  isOpen = open;
  menu.inert = !open;
  toggle.setAttribute('aria-expanded', String(open));
  if (open) {
    const focusMenu = () => {
      if (!isOpen || menu.contains(document.activeElement)) return;
      const link = one('a',menu);
      if (getComputedStyle(link).visibility==='visible') link.focus({preventScroll:true});
      else requestAnimationFrame(focusMenu);
    };
    requestAnimationFrame(focusMenu);
  }
  else toggle.focus({preventScroll:true});
}
menu.inert = true;
new MutationObserver(menuState).observe(menu,{attributes:true,attributeFilter:['class']});
document.addEventListener('keydown', e => {
  if (e.target.closest('[role=button]') && (e.key==='Enter'||e.key===' ')) {
    e.preventDefault();
    e.target.closest('[role=button]').click();
  }
  if (!isOpen) return;
  if (e.key==='Escape') {
    e.preventDefault();
    closeButton.click();
  }
  if (e.key==='Tab') {
    const links = [...menu.querySelectorAll('[role=button],a[href]')].filter(el=>el.getClientRects().length);
    if (!links.length) return;
    const pos = links.indexOf(document.activeElement);
    e.preventDefault();
    links[(pos+(e.shiftKey?-1:1)+links.length)%links.length].focus();
  }
});
for (const tab of document.querySelectorAll('.grve-tab-link')) {
  new MutationObserver(()=>tab.setAttribute('aria-expanded',String(tab.classList.contains('active'))))
    .observe(tab,{attributes:true,attributeFilter:['class']});
}
for(const btn of document.querySelectorAll('.grve-modal-popup')) {
  btn.addEventListener('click',()=>setTimeout(()=>{
    const close = one('.mfp-close');
    if(close) { close.setAttribute('aria-label','Cerrar'); close.focus({preventScroll:true}); }
  },400));
}

// El teléfono conserva su posición salvo cuando tapa el texto o los controles.
const phone = one('.fijo-movil');
if (phone) {
  const regions = [...document.querySelectorAll('#grve-content p, #grve-content form, #grve-content .grve-tab-link, #grve-content .photo, #grve-content video, #grve-content .ev-player, #grve-footer .grve-text')];
  let pending = false;
  function checkOverlap() {
    pending = false;
    const rect = phone.getBoundingClientRect();
    if (!rect.width) return;
    const overlaps = r => r.width && r.top < rect.bottom && r.bottom > rect.top && r.left < rect.right && r.right > rect.left;
    const covered = regions.some(el => {
      if (!overlaps(el.getBoundingClientRect())) return false;
      if (el.tagName !== 'P') return true;
      const range = document.createRange();
      range.selectNodeContents(el);
      return Array.from(range.getClientRects()).some(overlaps);
    });
    phone.classList.toggle('ev-solapa', covered);
  }
  function updatePhone() {
    if (!pending) requestAnimationFrame(checkOverlap);
    pending = true;
  }
  for(const name of ['scroll','resize','load']) window.addEventListener(name,updatePhone,{passive:true});
  new ResizeObserver(updatePhone).observe(one('#grve-content'));
  updatePhone();
}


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
  one('[type=submit]',form).disabled=false;
}
