(() => {
  if (window.mfiProductMotion) return;
  window.mfiProductMotion = true;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const seen = new WeakSet();
  const active = new Set();
  function init(scope = document) {
    if (preference.matches || !('IntersectionObserver' in window)) return;
    const selector = '.mfi-pdp-info, .mfi-pdp-gallery, .mfi-rev-heading, .mfi-rot-header, .mfi-rot-card, .mfi-recent-card, .mfi-pdp-trust-accordions, .mfi-pdp-main-accordions';
    scope.querySelectorAll(selector).forEach((element, index) => {
      if (seen.has(element)) return;
      seen.add(element);
      observer.observe(element);
    });
  }
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      if (preference.matches || !entry.target.animate) return;
      const animation = entry.target.animate([
        { opacity: .4, transform: 'translateY(14px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)' });
      active.add(animation);
      animation.finished.catch(() => {}).finally(() => active.delete(animation));
    });
  }, { threshold: .08 }) : null;
  init();
  document.addEventListener('shopify:section:load', event => init(event.target));
  document.addEventListener('mfi:recently-viewed:loaded', event => init(event.target));
  document.addEventListener('shopify:section:unload', event => {
    event.target.querySelectorAll('*').forEach(element => observer?.unobserve(element));
  });
  preference.addEventListener('change', () => {
    if (preference.matches) active.forEach(animation => animation.cancel());
    else init();
  });
})();
