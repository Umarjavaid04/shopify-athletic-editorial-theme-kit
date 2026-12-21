if (!customElements.get('mfi-header-state')) {
  customElements.define('mfi-header-state', class extends HTMLElement {
    connectedCallback() {
      this.section = this.closest('.section-header');
      if (!this.section) return;
      const solidOnScroll = this.dataset.solidOnScroll !== 'false';
      const threshold = Math.max(0, Math.min(200, Number(this.dataset.scrollThreshold) || 0));
      this.measure = () => {
        const height = this.section.offsetHeight;
        // Editor operations can temporarily detach or hide a section.
        if (!height) return;
        this.section.style.setProperty('--mfi-header-height', `${height}px`);
        document.documentElement.style.setProperty('--mfi-overlay-height', `${height}px`);
        document.documentElement.style.setProperty('--header-height', `${height}px`);
      };
      this.update = () => {
        this.section.classList.toggle('mfi-header-scrolled', solidOnScroll && window.scrollY > threshold);
        this.section.classList.toggle('mfi-header-menu-open', !!this.section.querySelector('details[open]'));
      };
      this.update();
      this.measure();
      this.section.setAttribute('data-mfi-header-ready', '');
      window.addEventListener('scroll', this.update, { passive: true });
      window.addEventListener('resize', this.measure, { passive: true });
      this.section.addEventListener('toggle', this.update, true);
      if (window.ResizeObserver) {
        this.observer = new ResizeObserver(this.measure);
        this.observer.observe(this.section);
      }
    }
    disconnectedCallback() {
      if (!this.section) return;
      window.removeEventListener('scroll', this.update);
      window.removeEventListener('resize', this.measure);
      this.section.removeEventListener('toggle', this.update, true);
      this.observer?.disconnect();
      this.section.removeAttribute('data-mfi-header-ready');
      document.documentElement.style.removeProperty('--mfi-overlay-height');
    }
  });
}
