/* Progressive motion for the RobGD portfolio. All destinations are ordinary links. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const list = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const ease = 'cubic-bezier(.2,.72,.18,1)';
  const grid = document.querySelector('.cards');

  // Fade the current document without changing normal history or same-page anchors.
  let navigationTimer;
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || reduce.matches) return;
    const link = e.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname === location.pathname || !url.pathname.endsWith('/')) return;
    e.preventDefault();
    clearTimeout(navigationTimer);
    document.documentElement.classList.add('leaving');
    navigationTimer = setTimeout(() => location.assign(url.href), 160);
  });
  window.addEventListener('pageshow', () => {
    clearTimeout(navigationTimer);
    document.documentElement.classList.remove('leaving');
  });

  function splitIntro() {
    const groups = list('.splash h1 > span[data-es], .profile h1 > span[data-es], .intro h1, .intro .lead, .mi-case .mi-copy h1, .mi-case .mi-copy .lead');
    let offset = 0;
    for (const host of groups) {
      // Keep exactly one uninterrupted accessible string, also after changing locale.
      const phrase = host.querySelector('.spoken')?.textContent || host.textContent;
      const spoken = document.createElement('span');
      spoken.className = 'spoken';
      spoken.textContent = phrase;
      const visual = document.createElement('span');
      visual.setAttribute('aria-hidden', 'true');
      let step = 0;
      for (const token of phrase.split(/(\s+)/u)) {
        if (!token.trim()) { visual.append(token); continue; }
        const word = document.createElement('span');
        word.className = 'motion-word';
        const glyphs = host.matches('.intro h1, .mi-case .mi-copy h1') ? [...token] : [token];
        for (const glyph of glyphs) {
          const part = document.createElement('span');
          part.textContent = glyph;
          part.style.setProperty('--delay', (offset + Math.min(step++, 25) * (host.matches('.lead') ? 16 : 43)) + 'ms');
          word.append(part);
        }
        visual.append(word);
      }
      host.replaceChildren(spoken, visual);
      offset = Math.min(290, offset + step * 43);
    }
  }

  function rollingLinks() {
    for (const link of list('.mast nav > a, .end-columns nav > a, .end-title, .profile-links a')) {
      let label = link.querySelector('.roll-label') || link.querySelector('[data-es]');
      if (!label) {
        label = document.createElement('span');
        label.textContent = link.textContent;
        link.replaceChildren(label);
      }
      label.classList.add('roll-label');
      label.dataset.roll = label.textContent;
      if (!label.parentElement.classList.contains('roll-window')) {
        const window = document.createElement('span');
        window.className = 'roll-window';
        label.before(window);
        window.append(label);
      }
      link.setAttribute('aria-label', label.textContent);
    }
  }

  function updateLanguage() {
    splitIntro();
    rollingLinks();
  }
  updateLanguage();
  document.addEventListener('rob:language', updateLanguage);

  if ('IntersectionObserver' in window) {
    const selectors = [
      '.work-tools', '.archive .rule', '.tile', '.profile p', '.portrait', '.resume .rule', '.resume-row',
      '.career-heading', '.career-item', '.services h2', '.services article', '.clients .eyebrow', '.client-row',
      '.contact-form', '.contact-details', '.cta h1', '.end-title', '.end-columns',
      '.case .case-facts', '.case .eyebrow', '.case .cover-wrap', '.case .process-title', '.case .process-step',
      '.case .section-head', '.case .gallery figure', '.case .brand-kit h2', '.case .brand-kit figure',
      '.case .digital-brand-applications h2', '.case .digital-app-label', '.case .digital-brand-applications figure',
      '.case .closing-inner', '.case .credits', '.more-works .rule', '.more-work', '.case .push-phone-wrap',
      '.mi-case .mi-client', '.mi-case .mi-preview'
    ].join(',');
    const pending = new Set();
    function show(el) {
      observer.unobserve(el);
      pending.delete(el);
      el.removeAttribute('data-await-scroll');
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) show(entry.target); });
    }, {rootMargin:'0px 0px -4% 0px'});
    function prepare() {
      if (reduce.matches) { [...pending].forEach(show); return; }
      for (const el of list(selectors)) {
        if (el.hasAttribute('data-scroll-item') || el.parentElement.closest('[data-scroll-item]')) continue;
        el.setAttribute('data-scroll-item','');
        if (el.getBoundingClientRect().bottom < 0 || el.closest('.cards[data-mode="fan"]')) continue;
        el.setAttribute('data-await-scroll','');
        pending.add(el);
        observer.observe(el);
      }
    }
    prepare();
    reduce.addEventListener('change',prepare);
    document.addEventListener('focusin',e=>{const el=e.target.closest('[data-await-scroll]');if(el)show(el)});
    if (grid) {
      // Observe the stationary link, not the artwork moving inside its bounds.
      const slots = list('.card, .art-slot', grid);
      const entrances = new IntersectionObserver(entries => {
        for (const {target, isIntersecting, boundingClientRect: rect} of entries) {
          if (isIntersecting || rect.top < 0) target.removeAttribute('data-below');
          else target.setAttribute('data-below','');
        }
      }, {rootMargin:'0px 0px -24px'});
      function watchCards() {
        entrances.disconnect();
        const skip = reduce.matches || grid.dataset.mode === 'fan';
        for (const slot of slots) {
          slot.toggleAttribute('data-below', !skip && slot.getBoundingClientRect().top >= innerHeight - 24);
          if (!skip) entrances.observe(slot);
        }
      }
      watchCards();
      grid.addEventListener('rob:layout',watchCards);
      reduce.addEventListener('change',watchCards);
      grid.addEventListener('focusin', e => {
        const card = e.target.closest('.card');
        card?.removeAttribute('data-below');
        card?.querySelector('.art-slot').removeAttribute('data-below');
      });
    }
  }

  if (grid) {
    const cards = list('.card', grid);
    const controls = document.createElement('div');
    controls.className = 'fan-controls';
    const previous = document.createElement('button');
    const next = document.createElement('button');
    previous.type = next.type = 'button';
    previous.textContent = '←';
    next.textContent = '→';
    const caption = document.createElement('span');
    caption.setAttribute('aria-live', 'polite');
    controls.append(previous, caption, next);
    grid.after(controls);
    let position = 0, destination = 0, frame = 0;
    let drag, skipClick = false, before;
    let transitions = [];
    const modulo = n => ((n % cards.length) + cards.length) % cards.length;
    const fan = () => grid.dataset.mode === 'fan';

    function drawFan() {
      const width = grid.clientWidth;
      const center = modulo(Math.round(position));
      cards.forEach((card, index) => {
        const d = modulo(index - position + cards.length / 2) - cards.length / 2;
        const distance = Math.abs(d);
        const angle = d * Math.PI * 2 / cards.length;
        // Project a receding arc with a slight tilt and soften the back of the deck.
        const depth = (1 - Math.cos(angle)) / 2;
        const x = Math.sin(angle) * width * .345;
        const y = -depth * Math.min(290, width * .245);
        const scale = 1 - .6 * depth;
        const turn = -Math.sin(angle) * 22;
        card.style.setProperty('--pose', 'translate(-50%, -50%) translate3d(' + x + 'px,' + y + 'px,0) rotateY(' + turn + 'deg) rotateZ(' + (-4 - 6 * depth) + 'deg) scale(' + scale + ')');
        card.style.setProperty('--depth', String(1 - .94 * depth ** 1.65));
        card.style.zIndex = String(100 - Math.round(distance * 10));
        card.toggleAttribute('data-front', center === index);
      });
      const title = cards[center].querySelector('h3').textContent;
      if (caption.textContent !== title) {
        caption.textContent = title;
        grid.dispatchEvent(new Event('rob:front'));
      }
    }
    function tick() {
      const delta = destination - position;
      position += delta * .18;
      if (Math.abs(delta) < .003 || reduce.matches) position = destination;
      drawFan();
      frame = position === destination ? 0 : requestAnimationFrame(tick);
    }
    function move(to) {
      destination = to;
      if (!frame) tick();
    }
    previous.onclick = () => move(Math.round(destination) - 1);
    next.onclick = () => move(Math.round(destination) + 1);
    function controlLabels() {
      const labels = {en: ['Previous project', 'Next project'], es: ['Proyecto anterior', 'Proyecto siguiente'], it: ['Progetto precedente', 'Progetto successivo']};
      const pair = labels[document.documentElement.lang] || labels.en;
      previous.setAttribute('aria-label', pair[0]);
      next.setAttribute('aria-label', pair[1]);
    }
    controlLabels();
    document.addEventListener('rob:language', controlLabels);
    grid.addEventListener('keydown', e => {
      if (!fan() || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const direction = e.key === 'ArrowRight' ? 1 : -1;
      const target = Math.round(destination) + direction;
      move(target);
      cards[modulo(target)].focus({preventScroll: true});
    });
    grid.addEventListener('focusin', e => {
      if (!fan() || !e.target.matches(':focus-visible')) return;
      const index = cards.indexOf(e.target.closest('.card'));
      if (index >= 0) move(destination + modulo(index - destination + cards.length / 2) - cards.length / 2);
    });
    grid.addEventListener('dragstart', e => { if (fan()) e.preventDefault(); });
    grid.addEventListener('pointerdown', e => {
      skipClick = false;
      if (!fan() || !e.isPrimary || e.button !== 0) return;
      drag = {id: e.pointerId, x: e.clientX, y: e.clientY, start: position, active: false, lastX: e.clientX, time: e.timeStamp, speed: 0};
    });
    grid.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      if (!drag.active) {
        if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
        grid.setPointerCapture(e.pointerId);
        grid.classList.add('dragging');
        drag.active = true;
      }
      drag.speed = (e.clientX - drag.lastX) / Math.max(12, e.timeStamp - drag.time);
      drag.lastX = e.clientX;
      drag.time = e.timeStamp;
      move(drag.start - dx / Math.max(75, grid.clientWidth * .19));
    });
    function stopDrag(e) {
      if (drag?.id !== e.pointerId) return;
      if (drag.active) {
        skipClick = true;
        const momentum = e.type === 'pointerup' && e.timeStamp - drag.time < 100 ? clamp(drag.speed, -1.2, 1.2) : 0;
        move(Math.round(destination - momentum));
        if (grid.hasPointerCapture(e.pointerId)) grid.releasePointerCapture(e.pointerId);
      }
      drag = undefined;
      grid.classList.remove('dragging');
    }
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
    grid.addEventListener('click', e => {
      if (skipClick && e.detail) { e.preventDefault(); e.stopPropagation(); skipClick = false; }
    }, true);

    function applyMode() {
      controls.hidden = !fan();
      if (fan()) {
        cards.forEach(card => card.setAttribute('aria-label', card.querySelector('h3').textContent));
        drawFan();
      }
      else {
        cancelAnimationFrame(frame);
        frame = 0;
        cards.forEach(card => {
          card.style.removeProperty('z-index');
          card.removeAttribute('data-front');
          card.removeAttribute('aria-label');
        });
      }
      if (!before || reduce.matches || grid.dataset.mode==='single') { before = undefined; return; }
      transitions = cards.flatMap((card, i) => {
        const rect = card.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > innerHeight + 200) return [];
        const old = before[i];
        // Keep every transition inside its destination column, even on a breakpoint change.
        const lift = clamp(old.y - rect.y, -24, 24) || 14;
        const from = {opacity: 0, translate: '0 ' + lift + 'px', scale: '.985'};
        return [card.animate([from, {opacity: 1, translate: '0 0', scale: '1'}], {duration: 420, delay: Math.min(i, 5) * 24, easing: ease, fill: 'backwards'})];
      });
      before = undefined;
    }
    grid.addEventListener('rob:beforelayout', () => {
      transitions.forEach(animation => animation.cancel());
      before = cards.map(card => card.getBoundingClientRect());
    });
    grid.addEventListener('rob:layout', applyMode);
    window.addEventListener('resize', () => { if (fan()) drawFan(); });
    applyMode();
  }

  // Only spend bandwidth and decoding time on films that are actually visible.
  if ('IntersectionObserver' in window) {
    const visibleClips = new Set();
    function syncClips() {
      const allowMotion = !document.hidden && !reduce.matches && !navigator.connection?.saveData;
      for (const clip of visibleClips) {
        const hovered = fine.matches && grid.dataset.mode !== 'single' && clip.closest('.card').matches(':hover');
        const hiddenFanCard = clip.closest('.cards[data-mode=fan] .card:not([data-front])');
        if (!allowMotion || hiddenFanCard || !hovered) {
          clip.pause();
          clip.removeAttribute('data-playing');
          continue;
        }
        if (!clip.src) clip.src = clip.dataset.preview;
        if (clip.paused) clip.play().catch(() => clip.removeAttribute('data-playing'));
      }
    }
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (isIntersecting) visibleClips.add(target);
        else { visibleClips.delete(target); target.pause(); target.removeAttribute('data-playing'); }
      }
      syncClips();
    });
    for (const film of list('video[data-preview]')) {
      film.addEventListener('playing', () => { if (!film.paused) film.setAttribute('data-playing',''); });
      film.closest('.card').addEventListener('pointerenter',syncClips);
      film.closest('.card').addEventListener('pointerleave',syncClips);
      observer.observe(film);
    }
    document.addEventListener('visibilitychange', syncClips);
    reduce.addEventListener('change', syncClips);
    fine.addEventListener('change', syncClips);
    grid?.addEventListener('rob:layout', syncClips);
    grid?.addEventListener('rob:front', syncClips);
  }

  // Keep the native pointer for text selection and precise positioning.
  const cursor = document.createElement('div');
  cursor.className = 'work-cursor';
  cursor.setAttribute('aria-hidden','true');
  const arrow = document.createElement('span');
  arrow.append(document.querySelector('.end-arrow svg').cloneNode(true));
  cursor.append(arrow);
  document.body.append(cursor);
  const projects = '.card, .orbit a, .tile, .orbit [data-archive-item], .more-work, .case [data-source], .case .brand-kit figure a, .case .push-preview-link';
  let x=0, y=0, px=0, py=0, frame=0, visible=false;
  function clearCursor() {
    visible=false;
    cancelAnimationFrame(frame);
    frame=0;
    delete cursor.dataset.state;
  }
  let lastFrame=0;
  function renderCursor(now) {
    const dt=frame ? now-lastFrame : 16;
    lastFrame=now;
    const speed=reduce.matches ? 1 : 1-Math.exp(-dt/57);
    px+=(x-px)*speed;
    py+=(y-py)*speed;
    cursor.style.transform='translate3d('+px+'px,'+py+'px,0)';
    frame=Math.abs(x-px)+Math.abs(y-py)>.3?requestAnimationFrame(renderCursor):0;
  }
  function cursorAt(target) {
    // A native dialog paints in the top layer; its follower must live there too.
    const host=target?.closest('dialog[open]') || document.querySelector('dialog[open]') || document.body;
    if(cursor.parentElement!==host) host.append(cursor);
    cursor.dataset.state=target?.closest(projects)&&!target.closest('.dragging,[data-dragging]')?'project':'dot';
  }
  function follow(e) {
    if(e.pointerType==='touch' || !fine.matches) { clearCursor(); return; }
    x=e.clientX;y=e.clientY;
    if(!visible){px=x;py=y;visible=true}
    cursorAt(e.target);
    if(!frame)renderCursor(performance.now());
  }
  document.addEventListener('pointermove',follow,{passive:true});
  document.addEventListener('pointerover',follow,{passive:true});
  document.addEventListener('scroll',()=>{if(visible)cursorAt(document.elementFromPoint(x,y))},{passive:true,capture:true});
  document.addEventListener('close',()=>{if(visible)cursorAt(document.elementFromPoint(x,y))},true);
  document.documentElement.addEventListener('pointerleave',clearCursor);
  document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')clearCursor()},{passive:true});
  window.addEventListener('blur',clearCursor);
  fine.addEventListener('change',clearCursor);
})();
