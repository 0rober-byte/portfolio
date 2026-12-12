(() => {
  const orbit = document.querySelector('.orbit');
  if (!orbit) return;
  const cells = [...orbit.children];
  const cols = Math.ceil(Math.sqrt(cells.length));
  const rows = Math.ceil(cells.length / cols);
  const midX = (cols - 1) / 2;
  const midY = (rows - 1) / 2;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, max) => Math.min(max, Math.max(-max, x));
  let x = 0, y = 0, targetX = 0, targetY = 0, restX = 0, restY = 0;
  let frame = 0, lastTime = 0, gesture, suppressClick = false;
  let width = 0, height = 0;

  function labels() {
    orbit.querySelectorAll('button').forEach(button => button.setAttribute('aria-label', button.textContent.trim()));
  }

  // Project the contact sheet through a stationary lens. The projected radius
  // is monotonic, so the outermost thumbnails never turn back across the center.
  function project() {
    cells.forEach((cell, index) => {
      const dx = index % cols - midX - x;
      const dy = Math.floor(index / cols) - midY - y;
      const radius = Math.hypot(dx, dy);
      const compression = radius ? Math.tanh(radius * .58) / (radius * .58) : 1;
      const depth = Math.exp(-.4 * radius * radius);
      const scale = .065 + .99 * depth;
      const left = dx * compression * width * .265;
      const top = dy * compression * height * .275;
      cell.style.transform = 'translate(-50%, -50%) translate(' + left.toFixed(2) + 'px,' + top.toFixed(2) + 'px) scale(' + scale.toFixed(4) + ')';
      cell.style.opacity = (.26 + .74 * Math.sqrt(depth)).toFixed(3);
      cell.style.zIndex = String(Math.round(depth * 100));
    });
  }

  function tick(time) {
    const dt = lastTime ? Math.min(time - lastTime, 50) : 16;
    lastTime = time;
    const ease = 1 - Math.exp(-dt / 90);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    if (Math.abs(x - targetX) + Math.abs(y - targetY) < .003) {
      x = targetX; y = targetY; frame = 0; lastTime = 0;
    } else {
      frame = requestAnimationFrame(tick);
    }
    project();
  }

  function aim(nextX, nextY) {
    if (reduced.matches) return;
    targetX = clamp(nextX, midX);
    targetY = clamp(nextY, midY);
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function measure() {
    width = orbit.clientWidth; height = orbit.clientHeight;
    if (!reduced.matches) project();
  }

  function refreshMode() {
    cancelAnimationFrame(frame);
    frame = 0; lastTime = 0; gesture = null;
    orbit.removeAttribute('data-dragging');
    orbit.toggleAttribute('data-projected', !reduced.matches);
    if (reduced.matches) {
      cells.forEach(cell => {cell.style.removeProperty('transform'); cell.style.removeProperty('opacity'); cell.style.removeProperty('z-index');});
    } else measure();
  }

  function focusCell(index) {
    restX = index % cols - midX;
    restY = Math.floor(index / cols) - midY;
    aim(restX, restY);
  }

  orbit.addEventListener('focusin', e => {
    const i = cells.indexOf(e.target);
    if (i !== -1 && e.target.matches(':focus-visible')) focusCell(i);
  });
  orbit.addEventListener('keydown', e => {
    const i = cells.indexOf(e.target);
    if (i === -1) return;
    const moves = { ArrowLeft:i-1, ArrowRight:i+1, ArrowUp:i-cols, ArrowDown:i+cols, Home:0, End:cells.length-1 };
    if (!Object.hasOwn(moves,e.key)) return;
    e.preventDefault();
    cells[Math.min(cells.length-1,Math.max(0,moves[e.key]))].focus({preventScroll:true});
  });
  orbit.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || reduced.matches) return;
    suppressClick = false;
    targetX = x; targetY = y;
    gesture = {id:e.pointerId, startX:e.clientX, startY:e.clientY, x, y, active:false};
  });
  orbit.addEventListener('pointermove', e => {
    if (reduced.matches || !e.isPrimary) return;
    if (gesture && gesture.id === e.pointerId) {
      const dx = e.clientX - gesture.startX, dy = e.clientY - gesture.startY;
      if (!gesture.active) {
        if (Math.hypot(dx,dy) < 8) return;
        // Leave vertical touch motion to page scrolling and pinch zoom to the browser.
        if (e.pointerType === 'touch' && Math.abs(dx) < Math.abs(dy)) return;
        orbit.setPointerCapture(e.pointerId);
        gesture.active = true;
        orbit.setAttribute('data-dragging','');
      }
      aim(gesture.x - dx / Math.max(1,width * .21), gesture.y - dy / Math.max(1,height * .23));
    } else if (e.pointerType !== 'touch' && !e.buttons) {
      const rect = orbit.getBoundingClientRect();
      aim(restX + ((e.clientX-rect.left)/rect.width-.5) * 1.65,
          restY + ((e.clientY-rect.top)/rect.height-.5) * 1.65);
    }
  });
  function release(e) {
    if (!gesture || gesture.id !== e.pointerId) return;
    if (gesture.active) {
      restX = targetX; restY = targetY;
      suppressClick = e.type === 'pointerup';
    }
    gesture = null;
    orbit.removeAttribute('data-dragging');
    if (orbit.hasPointerCapture(e.pointerId)) orbit.releasePointerCapture(e.pointerId);
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  orbit.addEventListener('lostpointercapture', release);
  orbit.addEventListener('pointerleave', () => {if (!gesture) aim(restX,restY)});
  orbit.addEventListener('dragstart', e => {if (!reduced.matches) e.preventDefault()});
  orbit.addEventListener('click', e => {
    if (suppressClick && e.detail !== 0) {e.preventDefault(); e.stopImmediatePropagation();}
    suppressClick = false;
  }, true);
  labels();
  document.addEventListener('rob:language', labels);
  const observer = new ResizeObserver(measure);
  observer.observe(orbit);
  reduced.addEventListener('change', refreshMode);
  refreshMode();
})();
