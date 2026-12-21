(() => {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sections = new Map();
  const revealed = new WeakSet();
  const mobile = window.matchMedia('(max-width: 749px)');
  const targets = '.mfi-story__copy-inner, .mfi-approach__content, .mfi-approach__benefit, .mfi-stronger__content, .mfi-blog__intro, .mfi-blog__card, .ptop__intro, .ptop__card-wrap, .mfi-categories__card';

  function stop(wrapper) {
    const state = sections.get(wrapper);
    if (!state) return;
    state.observer.disconnect();
    state.animations.forEach(animation => animation.cancel());
    wrapper.removeAttribute('data-mfi-motion-enabled');
    sections.delete(wrapper);
  }

  function init(scope = document) {
    if (preference.matches || window.Shopify?.designMode || !window.IntersectionObserver || !Element.prototype.animate) return;
    scope.querySelectorAll('[data-mfi-motion-config]').forEach(config => {
      const wrapper = config.closest('.shopify-section');
      if (!wrapper || config.dataset.enabled !== 'true' || sections.has(wrapper)) return;
      if (mobile.matches && config.dataset.mobile === 'false') return;
      const duration = Math.max(300, Math.min(1000, Number(config.dataset.duration) || 650));
      const distance = Math.max(0, Math.min(mobile.matches ? 12 : 32, Number(config.dataset.distance) || 0));
      const stagger = Math.max(0, Math.min(160, Number(config.dataset.stagger) || 0));
      const animations = new Set();
      const elements = Array.from(wrapper.querySelectorAll(targets));
      const ranks = new Map();
      const groups = new Map();
      elements.forEach(element => {
        const rank = groups.get(element.parentElement) || 0;
        ranks.set(element, rank);
        groups.set(element.parentElement, rank + 1);
      });
      const observer = new IntersectionObserver(entries => {
        entries.filter(entry => entry.isIntersecting).forEach(entry => {
          observer.unobserve(entry.target);
          if (preference.matches || revealed.has(entry.target)) return;
          revealed.add(entry.target);
          const animation = entry.target.animate([
            { opacity: 0, translate: `0 ${distance}px` },
            { opacity: 1, translate: '0 0' }
          ], { duration, delay: Math.min((ranks.get(entry.target) || 0) * stagger, mobile.matches ? 160 : 240), easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
          animations.add(animation);
          animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
        });
      }, { threshold: 0.08 });
      // No persistent hidden classes: content stays readable if JS or observers fail.
      elements.filter(element => !revealed.has(element)).forEach(element => observer.observe(element));
      wrapper.setAttribute('data-mfi-motion-enabled', '');
      sections.set(wrapper, { observer, animations });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init(), { once: true });
  else init();
  document.addEventListener('shopify:section:load', event => init(event.target));
  document.addEventListener('shopify:section:unload', event => stop(event.target));
  const refresh = () => {
    Array.from(sections.keys()).forEach(stop);
    init();
  };
  preference.addEventListener('change', refresh);
  mobile.addEventListener('change', refresh);
})();
