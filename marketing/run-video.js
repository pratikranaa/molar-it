// "See a real run": loads the video when the card is near the screen, plays it only while visible,
// keeps a visible pause button, and shows a still (no autoplay) when the visitor prefers reduced motion.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 640px)');

document.querySelectorAll('[data-run-video]').forEach(root => {
  const video = root.querySelector('.rrv-video'), button = root.querySelector('.rrv-toggle');
  const poster = root.querySelector('.rrv-poster'), posterSource = root.querySelector('picture source');
  const base = root.dataset.src, endBase = root.dataset.end;
  // webm only for the sizes where it is smaller than the mp4 (listed in data-webm)
  const webm = (root.dataset.webm || '').split(',');
  const canWebm = video.canPlayType('video/webm; codecs="vp9"');
  const ext = v => (canWebm && webm.includes(v) ? 'webm' : 'mp4');
  const card = root.closest('.real-run-card');
  const passAt = () => Number(root.dataset[phone.matches ? 'passPhone' : 'passDesktop']) || 28;
  const done = on => card && card.classList.toggle('is-done', on);
  let loaded = false, visible = false, userPaused = false, userStarted = false;
  const variant = () => (phone.matches ? 'phone' : 'desktop');
  const load = () => {
    if (loaded) return;
    loaded = true;
    video.src = `${base}-${variant()}.${ext(variant())}`;
    video.preload = 'auto';
    video.load();
  };
  const sync = () => {
    const paused = video.paused || !loaded;
    button.setAttribute('aria-pressed', String(paused));
    button.setAttribute('aria-label', paused ? 'Play video' : 'Pause video');
  };
  const update = () => {
    const allowed = userStarted || !reduced.matches;
    const want = visible && !userPaused && allowed && !document.hidden;
    if (want) { load(); video.play().catch(() => {}); } else video.pause();
    sync();
  };
  const showEndStill = () => {
    // Reduced motion: the still shows the result instead of the first frame.
    poster.src = `${endBase}-desktop.jpg`;
    if (posterSource) posterSource.srcset = `${endBase}-phone.jpg`;
  };
  if (reduced.matches) { showEndStill(); done(true); }
  video.addEventListener('timeupdate', () => { if (!reduced.matches || userStarted) done(video.currentTime >= passAt()); });
  reduced.addEventListener('change', () => { if (reduced.matches && !userStarted) { showEndStill(); done(true); video.pause(); } update(); });
  video.addEventListener('playing', sync);
  video.addEventListener('pause', sync);
  button.addEventListener('click', () => {
    if (video.paused || !loaded) { userPaused = false; userStarted = true; update(); }
    else { userPaused = true; update(); }
  });
  new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !reduced.matches) load(); }, {rootMargin: '600px 0px'}).observe(root);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }, {threshold: .4}).observe(root);
  document.addEventListener('visibilitychange', update);
  phone.addEventListener('change', () => {
    if (!loaded) return;
    const resume = !video.paused;
    video.src = `${base}-${variant()}.${ext(variant())}`; video.load();
    if (resume) video.play().catch(() => {});
  });
  sync();
});
