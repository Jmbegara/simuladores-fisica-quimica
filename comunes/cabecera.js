// Cada laboratorio aporta su identidad y sus acciones específicas.
(() => {
  const header = document.querySelector('header.labHeader');
  const controls = document.createElement('nav');
  controls.className = 'labControls';
  controls.setAttribute('aria-label', 'Navegación del laboratorio');

  const home = document.createElement('a');
  home.href = '../index.html';
  home.textContent = '← Volver al índice';
  const full = document.createElement('button');
  full.type = 'button';
  full.id = header.dataset.fullscreen;
  function updateLabel() {
    full.textContent = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa';
  }
  updateLabel();
  document.addEventListener('fullscreenchange', updateLabel);
  full.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      alert('Este navegador no permite cambiar a pantalla completa.');
    }
  };
  controls.append(home, ...header.querySelectorAll(':scope > button'), full);
  header.append(controls);

  // La jornada pertenece al portal. Cerrar el marco conserva el grupo y la ronda.
  let returnToPortal;
  if (parent !== window && location.protocol !== 'file:') {
    try {
      if (parent.location.origin === location.origin)
        returnToPortal = parent.jmbJourney?.navigation(window);
    } catch { /* En un marco ajeno se mantiene el enlace normal. */ }
  }
  if (returnToPortal) {
    const back = document.createElement('button');
    back.type = 'button';
    back.textContent = home.textContent;
    back.onclick = returnToPortal;
    home.replaceWith(back);
  } else {
    home.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (!window.dispatchEvent(new Event('jmb:volver', {cancelable:true}))) event.preventDefault();
    });
  }
})();
