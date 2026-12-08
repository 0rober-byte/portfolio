/* Progressive motion for the RobGD portfolio. All destinations are ordinary links. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const list = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const ease = 'cubic-bezier(.2,.72,.18,1)';
  const grid = document.querySelector('.cards');
  const orbit = document.querySelector('.orbit');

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
    const groups = list('.splash h1 > span[data-es], .profile h1 > span[data-es], .intro h1, .intro .lead');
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
        const glyphs = host.matches('.intro h1') ? [...token] : [token];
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
    for (const link of list('.mast nav > a, .end-columns nav > a, .end-title')) {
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
      '.work-tools', '.cards .card', '.archive .rule', '.tile', '.profile p', '.portrait',
      '.career-heading', '.career-item', '.services h2', '.services article', '.clients .eyebrow', '.client-row',
      '.contact-form', '.contact-details', '.cta h1', '.end-title', '.end-columns', '.legal',
      '.case .eyebrow', '.case .cover-wrap', '.case .process-title', '.case .process-step',
      '.case .section-head', '.case .gallery figure', '.case .brand-kit h2', '.case .brand-kit figure',
      '.case .digital-brand-applications h2', '.case .digital-app-label', '.case .digital-brand-applications figure',
      '.case .closing-inner', '.case .credits', '.case .next', '.case .push-phone-wrap'
    ].join(',');
    const pending = new Set();
    function show(el) {
      observer.unobserve(el);
      pending.delete(el);
      el.removeAttribute('data-await-scroll');
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) show(entry.target); });
    }, {rootMargin:'0px 0px -2% 0px'});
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
    grid?.addEventListener('rob:layout',()=>{
      if(grid.dataset.mode==='fan') list('[data-await-scroll]',grid).forEach(show);
    });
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
        const x = Math.sin(angle) * width * .44;
        const depth = 1 - Math.cos(angle);
        const y = -depth * Math.min(90, width * .12);
        const z = -depth * Math.min(330, width * .34);
        card.style.setProperty('--pose', 'translate(-50%, -50%) translate3d(' + x + 'px,' + y + 'px,' + z + 'px) rotateY(' + (-Math.sin(angle) * 34) + 'deg) rotateZ(' + (Math.sin(angle) * 3) + 'deg)');
        card.style.zIndex = String(100 - Math.round(distance * 10));
        card.toggleAttribute('data-front', center === index);
      });
      const title = cards[center].querySelector('h3').textContent;
      if (caption.textContent !== title) caption.textContent = title;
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
      if (!before || reduce.matches) { before = undefined; return; }
      transitions = cards.flatMap((card, i) => {
        const rect = card.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > innerHeight + 200) return [];
        const old = before[i];
        const from = {opacity: .14, translate: clamp(old.x - rect.x, -160, 160) + 'px ' + clamp(old.y - rect.y, -85, 85) + 'px', scale: String(clamp(old.width / Math.max(rect.width, 1), .83, 1.12))};
        return [card.animate([from, {opacity: 1, translate: '0 0', scale: '1'}], {duration: 480, delay: Math.min(i, 5) * 22, easing: ease, fill: 'backwards'})];
      });
      before = undefined;
    }
    grid.addEventListener('rob:beforelayout', () => {
      before = cards.map(card => card.getBoundingClientRect());
      transitions.forEach(animation => animation.cancel());
    });
    grid.addEventListener('rob:layout', applyMode);
    window.addEventListener('resize', () => { if (fan()) drawFan(); });
    applyMode();
  }

  if (orbit) {
    orbit.setAttribute('data-lens','');
    const cells = list('a,button', orbit);
    const count = Math.ceil(Math.sqrt(cells.length));
    function nameImages() {
      list('button', orbit).forEach(button => button.setAttribute('aria-label', button.textContent));
    }
    nameImages();
    document.addEventListener('rob:language', nameImages);
    let px = 0, py = 0, tx = 0, ty = 0, frame = 0;
    function project() {
      px += (tx - px) * .14;
      py += (ty - py) * .14;
      const step = orbit.clientWidth / count;
      cells.forEach((cell, i) => {
        const cx = i % count - (count - 1) / 2;
        const cy = Math.floor(i / count) - (count - 1) / 2;
        const dx = cx - px, dy = cy - py, distance = Math.hypot(dx, dy);
        const lens = Math.exp(-distance * distance * .62);
        const x = (cx * .66 + dx * .58 / (1 + distance * .42)) * step;
        const y = (cy * .66 + dy * .58 / (1 + distance * .42)) * step * .78;
        cell.style.transform = 'translate(-50%, -50%) translate(' + x + 'px,' + y + 'px) scale(' + (.52 + lens * .98) + ')';
        cell.style.zIndex = String(Math.round(lens * 20));
      });
      frame = Math.abs(px - tx) + Math.abs(py - ty) < .005 ? 0 : requestAnimationFrame(project);
    }
    function aim(x, y) {
      if (reduce.matches) x = y = 0;
      tx = x; ty = y;
      if (!frame) project();
    }
    orbit.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = orbit.getBoundingClientRect();
      aim(((e.clientX - r.left) / r.width - .5) * count, ((e.clientY - r.top) / r.height - .5) * count);
    });
    orbit.addEventListener('pointerleave', () => aim(0, 0));
    orbit.addEventListener('focusin', e => {
      const i = cells.indexOf(e.target);
      if (i >= 0 && e.target.matches(':focus-visible')) aim(i % count - (count-1)/2, Math.floor(i/count) - (count-1)/2);
    });
    orbit.addEventListener('focusout', e => { if (!orbit.contains(e.relatedTarget)) aim(0,0); });
    window.addEventListener('resize', () => aim(0,0));
    reduce.addEventListener('change', () => aim(0,0));
    project();
  }

  // Keep the native pointer for text selection and precise positioning.
  const cursor = document.createElement('div');
  cursor.className = 'work-cursor';
  cursor.setAttribute('aria-hidden','true');
  const arrow = document.createElement('span');
  arrow.textContent = '↗';
  cursor.append(arrow);
  document.body.append(cursor);
  const projects = '.card, .orbit a, .tile, .orbit [data-archive-item], .case .next, .case [data-source], .case .brand-kit figure a, .case .push-preview-link';
  let x=0, y=0, px=0, py=0, frame=0, visible=false;
  function clearCursor() {
    visible=false;
    cancelAnimationFrame(frame);
    frame=0;
    delete cursor.dataset.state;
  }
  function renderCursor() {
    const speed=reduce.matches?1:.4;
    px+=(x-px)*speed;
    py+=(y-py)*speed;
    cursor.style.transform='translate3d('+px+'px,'+py+'px,0)';
    frame=Math.abs(x-px)+Math.abs(y-py)>.3?requestAnimationFrame(renderCursor):0;
  }
  function cursorAt(target) {
    // A native dialog paints in the top layer; its follower must live there too.
    const host=target?.closest('dialog[open]') || document.querySelector('dialog[open]') || document.body;
    if(cursor.parentElement!==host) host.append(cursor);
    cursor.dataset.state=target?.closest(projects)&&!target.closest('.dragging')?'project':'dot';
  }
  function follow(e) {
    if(e.pointerType==='touch' || !fine.matches) { clearCursor(); return; }
    x=e.clientX;y=e.clientY;
    if(!visible){px=x;py=y;visible=true}
    cursorAt(e.target);
    if(!frame)renderCursor();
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
