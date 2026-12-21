(() => {
  if (window.__mfiArticleInit) return;
  window.__mfiArticleInit = true;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nodes = document.querySelectorAll('.mfi-art [data-mfi-art-reveal]');

  if (nodes.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      nodes.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.1 }
      );
      nodes.forEach((el) => observer.observe(el));
    }
  }

  const stretchLinks = document.querySelectorAll('[data-mfi-stretch-video]');
  if (!stretchLinks.length) return;

  let modal = null;
  let lastFocus = null;

  const ensureModal = () => {
    if (modal) return modal;
    modal = document.createElement('div');
    modal.className = 'mfi-stretch-modal';
    modal.hidden = true;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML =
      '<button type="button" class="mfi-stretch-modal__backdrop" data-mfi-stretch-close aria-label="Close video"></button>' +
      '<div class="mfi-stretch-modal__window">' +
      '<div class="mfi-stretch-modal__bar">' +
      '<p class="mfi-stretch-modal__title" data-mfi-stretch-heading></p>' +
      '<button type="button" class="mfi-stretch-modal__close" data-mfi-stretch-close aria-label="Close video">&times;</button>' +
      '</div>' +
      '<div class="mfi-stretch-modal__media">' +
      '<video controls playsinline preload="metadata"></video>' +
      '</div>' +
      '</div>';
    document.body.appendChild(modal);
    modal.querySelectorAll('[data-mfi-stretch-close]').forEach((btn) => {
      btn.addEventListener('click', closeModal);
    });
    return modal;
  };

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    const video = modal.querySelector('video');
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    modal.hidden = true;
    document.documentElement.classList.remove('mfi-stretch-lock');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    lastFocus = null;
  };

  const openModal = (src, title, trigger) => {
    const root = ensureModal();
    const video = root.querySelector('video');
    const heading = root.querySelector('[data-mfi-stretch-heading]');
    lastFocus = trigger || document.activeElement;
    heading.textContent = title || 'Stretch demonstration';
    root.setAttribute('aria-label', title || 'Stretch demonstration');
    video.src = src;
    root.hidden = false;
    document.documentElement.classList.add('mfi-stretch-lock');
    const closeBtn = root.querySelector('.mfi-stretch-modal__close');
    if (closeBtn) closeBtn.focus();
  };

  stretchLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const src = link.getAttribute('data-mfi-stretch-video');
      if (!src) return;
      event.preventDefault();
      openModal(src, link.getAttribute('data-mfi-stretch-title') || link.textContent.trim(), link);
    });
    link.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const src = link.getAttribute('data-mfi-stretch-video');
      if (!src) return;
      event.preventDefault();
      openModal(src, link.getAttribute('data-mfi-stretch-title') || link.textContent.trim(), link);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal();
  });
})();
