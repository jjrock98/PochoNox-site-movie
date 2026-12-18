// Evita el flash de tema; archivo externo para permitir una CSP sin 'unsafe-inline' en scripts
(function () {
  try {
    var t = localStorage.getItem('theme');
    var dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {}
})();
