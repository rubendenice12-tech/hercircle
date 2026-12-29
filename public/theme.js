// Applique le thème enregistré avant l'affichage (évite un flash clair en mode nuit).
try {
  var s = (JSON.parse(localStorage.getItem('hc-state-v1')) || {}).settings || {};
  var dark = s.theme === 'dark' || ((!s.theme || s.theme === 'auto') && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  if (s.largeText) document.documentElement.classList.add('large-text');
} catch (e) {}
