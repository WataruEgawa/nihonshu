/* Runs as soon as the launch markup arrives. Never delay app initialization. */
(function () {
  'use strict';
  const cover = document.getElementById('launch');
  function close() {
    cover.remove();
    document.removeEventListener('keydown', close);
    window.removeEventListener('hashchange', close);
  }
  if (performance.getEntriesByType?.('navigation')?.[0]?.type === 'back_forward') return close();
  cover.classList.add('visible');
  let lang;
  try { lang = localStorage.getItem('kamoshi-lang'); } catch (_) {}
  if ((lang || navigator.language).startsWith('en')) cover.lang = 'en';
  cover.addEventListener('click', close);
  document.addEventListener('keydown', close);
  window.addEventListener('hashchange', close);
  setTimeout(() => cover.classList.add('leaving'), 900);
  setTimeout(close, 1060);
})();
