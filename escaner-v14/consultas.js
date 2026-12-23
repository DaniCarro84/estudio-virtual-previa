function abrirConsulta() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target || !target.closest('.ev-group')) return;
  const question = target.closest('details');
  if (question) {
    question.open = true;
    question.scrollIntoView();
  }
}
window.addEventListener('hashchange', abrirConsulta);
abrirConsulta();
