(() => {
  if (window.__mfiFooterInit) return;
  window.__mfiFooterInit = true;

  const mq = window.matchMedia('(max-width: 899px)');

  function syncAccordions() {
    document.querySelectorAll('.mfi-footer .mfi-footer-acc').forEach((el) => {
      if (mq.matches) {
        el.removeAttribute('open');
      } else {
        el.setAttribute('open', '');
      }
    });
  }

  syncAccordions();
  if (mq.addEventListener) mq.addEventListener('change', syncAccordions);
  else if (mq.addListener) mq.addListener(syncAccordions);
})();
