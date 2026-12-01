/* One motion system for Home, dynamically rendered cases and direct URLs. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const modal = document.querySelector('.case-modal');
  const observers = new Set();
  const animations = new Set();
  let caseObserver;

  function reveal(elements, root = null) {
    const targets = [...elements];
    const show = el => {
      el.classList.remove('motion-pending');
      el.classList.add('motion-visible');
    };
    if (reduced.matches || !('IntersectionObserver' in window)) {
      targets.forEach(show);
      return null;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          show(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, {root, threshold: 0, rootMargin: '0px 0px -24px 0px'});
    observers.add(observer);
    targets.forEach(el => {
      el.classList.add('motion-reveal', 'motion-pending');
      el.classList.remove('motion-visible');
      observer.observe(el);
    });
    return observer;
  }

  function refreshCase() {
    if (!modal) return;
    if (caseObserver) {
      caseObserver.disconnect();
      observers.delete(caseObserver);
    }
    caseObserver = reveal(modal.querySelectorAll(
      '.case-copy,.case-hero-image,.process-title,.process-step,.case-role,.case-gallery-cell,.case-contact h2'
    ), modal);
  }
  window.RobGDMotion = {refreshCase};
  // Home and direct project pages share the same entrance, including tall artwork.
  reveal([...document.querySelectorAll(
    '.section-head,.project,.services,.about-photo,.about-copy,.clients>.eyebrow,' +
    '.career-heading,.career-item,.cta-inner,.footer-top,.footer-bottom,' +
    '.intro,.cover-wrap,.process-title,.process-step,.case-role,.gallery figure,.closing-inner,.project-nav'
  )].filter(el => !modal?.contains(el)));
  if (modal?.classList.contains('is-open')) refreshCase();

  document.querySelectorAll('.service-icon').forEach(icon => {
    const glyph = icon.querySelector('svg');
    if (!glyph) return;
    icon.tabIndex = 0;
    icon.setAttribute('role', 'button');
    const heading = icon.parentElement?.querySelector('h3')?.textContent?.trim();
    icon.setAttribute('aria-label', 'Animate ' + (heading || 'service') + ' icon');
    let active;
    const spin = () => {
      if (reduced.matches || !glyph.animate) return;
      if (active) { active.cancel(); animations.delete(active); }
      const end = fine.matches && icon.matches(':hover') ? 'rotate(374deg) scale(1.05)' : 'rotate(360deg)';
      active = glyph.animate([{transform:'rotate(0deg)'}, {transform:end}], {
        duration:620, easing:'cubic-bezier(.2,.75,.25,1)'
      });
      animations.add(active);
      const current = active;
      current.addEventListener('finish', () => animations.delete(current), {once:true});
    };
    icon.addEventListener('click', spin);
    if (icon.tagName !== 'BUTTON') icon.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); spin(); }
    });
  });

  document.querySelectorAll('.cta,.case-contact,.closing').forEach(section => {
    let frame = 0, x = 50, y = 50;
    const reset = () => {
      cancelAnimationFrame(frame); frame = 0;
      section.style.setProperty('--pointer-x', '50%');
      section.style.setProperty('--pointer-y', '50%');
    };
    section.addEventListener('pointermove', event => {
      if (reduced.matches || !fine.matches || event.pointerType === 'touch') return;
      const rect = section.getBoundingClientRect();
      x = (event.clientX - rect.left) / rect.width * 100;
      y = (event.clientY - rect.top) / rect.height * 100;
      if (!frame) frame = requestAnimationFrame(() => {
        section.style.setProperty('--pointer-x', x + '%');
        section.style.setProperty('--pointer-y', y + '%');
        frame = 0;
      });
    }, {passive:true});
    section.addEventListener('pointerleave', reset);
    reduced.addEventListener('change', reset);
  });
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    observers.forEach(observer => observer.disconnect());
    observers.clear();
    animations.forEach(animation => animation.cancel());
    animations.clear();
    document.querySelectorAll('.motion-pending').forEach(el => {
      el.classList.remove('motion-pending');
      el.classList.add('motion-visible');
    });
  });
})();
