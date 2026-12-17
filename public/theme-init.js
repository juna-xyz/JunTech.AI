(() => {
  const root = document.documentElement;

  try {
    const savedTheme = localStorage.getItem('juntech_theme');
    if (savedTheme === 'light') {
      root.classList.remove('dark');
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#F7F8FA');
    } else {
      root.classList.add('dark');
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
