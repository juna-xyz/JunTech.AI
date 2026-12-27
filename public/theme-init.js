(() => {
  const root = document.documentElement;

  try {
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const savedTheme = localStorage.getItem('juntech_theme');
    if (savedTheme === 'light') {
      root.classList.remove('dark');
      themeMeta?.setAttribute('content', '#F5F5F2');
    } else {
      root.classList.add('dark');
      themeMeta?.setAttribute('content', '#101820');
    }

    const savedMotion = localStorage.getItem('juntech_reduced_motion');
    const systemReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (savedMotion === 'true' || (savedMotion === null && systemReduced)) {
      root.classList.add('reduced-motion');
    }
  } catch {
    root.classList.add('dark');
  }
})();
