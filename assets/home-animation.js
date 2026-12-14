(() => {
  const home = document.querySelector('body[data-page="home"]');
  if (!home) return;

  const page = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function playArrival() {
    page.classList.remove('home-arrival');
    if (reducedMotion.matches) return;

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => page.classList.add('home-arrival'));
    });
  }

  playArrival();
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) playArrival();
  });
})();