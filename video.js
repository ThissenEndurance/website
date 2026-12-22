// Plays each looping video while it is on screen.
// If the phone blocks that (Low Power Mode, Reduce Motion), a play button shows instead.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nl = document.documentElement.lang === 'nl';
  const visible = new Set();
  const stopped = new Set();

  const start = v => {
    v.muted = true;
    const p = v.play();
    if (p) p.catch(() => {});
  };
  const watcher = new IntersectionObserver(items => {
    for (const { target: v, isIntersecting } of items) {
      if (isIntersecting) {
        visible.add(v);
        if (!stopped.has(v)) start(v);
      } else {
        visible.delete(v);
        v.pause();
      }
    }
  });

  document.querySelectorAll('video[loop]').forEach(v => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'play';
    b.setAttribute('aria-label', nl ? 'Video afspelen' : 'Play video');
    b.addEventListener('click', () => { stopped.delete(v); start(v); });
    v.after(b);
    v.addEventListener('playing', () => { b.hidden = true; });
    v.addEventListener('pause', () => { b.hidden = false; });
    if (calm) stopped.add(v);
    else { b.hidden = true; setTimeout(() => { b.hidden = !v.paused; }, 2500); }
    watcher.observe(v);
  });

  // Some phones only allow video after the first touch or when you return to the page.
  const retry = () => visible.forEach(v => { if (v.paused && !stopped.has(v)) start(v); });
  addEventListener('touchend', retry, { passive: true });
  addEventListener('click', retry);
  addEventListener('pageshow', retry);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) retry(); });
}
