(() => {
  'use strict';
  // Only the three localized home pages load this script. Don't interrupt deep links.
  if (location.hash || window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof HTMLDialogElement === 'undefined' || !('showModal' in HTMLDialogElement.prototype)) return;
  const key = 'robgd-teaser-2027-seen-v1';
  try { if (sessionStorage.getItem(key)) return; } catch (_) {}
  const lang = document.documentElement.lang;
  const labels = { en:'Skip intro', es:'Saltar introducción', it:'Salta introduzione' };
  const dialog = document.createElement('dialog');
  dialog.id = 'teaser-intro';
  dialog.setAttribute('aria-label', 'ROBERTINO 2027 — Something new is coming.');
  const video = document.createElement('video');
  video.muted = video.defaultMuted = true;
  video.playsInline = true;
  video.autoplay = true;
  video.preload = 'auto';
  video.setAttribute('aria-hidden', 'true');
  video.setAttribute('disablepictureinpicture', '');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'teaser-intro-close';
  button.setAttribute('aria-label', labels[lang] || labels.en);
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  dialog.append(video, button);
  document.body.append(dialog);
  let closing = false, watchdog, frame;
  const root = document.documentElement;
  function syncColor() {
    if (closing) return;
    dialog.classList.toggle('is-dark', video.currentTime >= 1.25);
    if (!closing && typeof video.requestVideoFrameCallback === 'function') frame = video.requestVideoFrameCallback(syncColor);
  }
  function release() {
    clearTimeout(watchdog);
    if (frame !== undefined && typeof video.cancelVideoFrameCallback === 'function') video.cancelVideoFrameCallback(frame);
    video.pause();
    root.classList.remove('teaser-intro-open');
    if (dialog.open) dialog.close();
    dialog.remove();
  }
  function dismiss(immediate = false) {
    if (closing) return;
    closing = true;
    video.pause();
    if (immediate) { release(); return; }
    dialog.classList.add('is-closing');
    setTimeout(release, 230);
  }
  button.addEventListener('click', () => dismiss());
  dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
  });
  video.addEventListener('ended', () => dismiss());
  video.addEventListener('error', () => dismiss(true));
  if (typeof video.requestVideoFrameCallback !== 'function') video.addEventListener('timeupdate', syncColor);
  try { dialog.showModal(); } catch (_) { dialog.remove(); return; }
  root.classList.add('teaser-intro-open');
  try { sessionStorage.setItem(key, '1'); } catch (_) {}
  // Never block navigation if autoplay/data saver or a connection prevents playback.
  watchdog = setTimeout(() => dismiss(true), 7500);
  video.src = '/assets/videos/robertino-2027-teaser-bw.mp4';
  video.play().then(syncColor).catch(() => dismiss(true));
})();
