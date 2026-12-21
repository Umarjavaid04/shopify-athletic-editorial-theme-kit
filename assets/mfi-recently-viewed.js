(() => {
  if (customElements.get('mfi-recently-viewed')) return;
  const key = 'mfi:recent-products:v1';
  const ttl = 30 * 24 * 60 * 60 * 1000;
  customElements.define('mfi-recently-viewed', class extends HTMLElement {
    async connectedCallback() {
      if (this.initialized) return;
      this.initialized = true;
      const current = this.dataset.currentHandle;
      if (!current) return;
      const now = Date.now();
      let history = [];
      try {
        const stored = JSON.parse(localStorage.getItem(key) || '[]');
        if (Array.isArray(stored)) {
          const seen = new Set();
          history = stored.filter(item => {
            if (!item || typeof item.handle !== 'string' || !/^[a-z0-9-]+$/.test(item.handle) || !Number.isFinite(item.time) || item.time > now || now - item.time > ttl || seen.has(item.handle)) return false;
            seen.add(item.handle);
            return item.handle !== current;
          }).slice(0, 20);
        }
      } catch (_) { /* Browsing remains usable with storage disabled. */ }
      try {
        localStorage.setItem(key, JSON.stringify([{ handle: current, time: now }, ...history].slice(0, 20)));
      } catch (_) { /* History is optional when browser storage is unavailable. */ }
      const limit = Math.min(8, Math.max(2, Number(this.dataset.limit) || 4));
      const base = this.dataset.root.replace(/\/?$/, '/');
      const cards = await Promise.all(history.slice(0, limit).map(async item => {
        try {
          const response = await fetch(`${base}products/${encodeURIComponent(item.handle)}?section_id=mfi-recent-product-card`);
          if (!response.ok) return null;
          const html = await response.text();
          return new DOMParser().parseFromString(html, 'text/html').querySelector('[data-recent-card]');
        } catch (_) { return null; }
      }));
      if (!this.isConnected) return;
      const grid = this.querySelector('[data-recent-grid]');
      cards.filter(Boolean).forEach(card => grid.appendChild(card));
      this.hidden = !grid.children.length;
      if (!this.hidden) this.dispatchEvent(new CustomEvent('mfi:recently-viewed:loaded', { bubbles: true }));
      if (!this.hidden) this.parentElement.querySelector('[data-recent-editor-note]')?.remove();
    }
  });
})();
