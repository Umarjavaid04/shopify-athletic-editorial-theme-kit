(function () {
  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/<[^>]+>/g, '')
      .replace(/&[^;]+;/g, ' ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 72);
  }

  function padIndex(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function wrapTables(content) {
    content.querySelectorAll('table').forEach(function (table) {
      if (table.parentElement && table.parentElement.classList.contains('mfi-lg-table-wrap')) return;
      var wrap = document.createElement('div');
      wrap.className = 'mfi-lg-table-wrap';
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    });
  }

  function initLegalPages() {
    var content = document.querySelector('[data-mfi-legal-content]');
    var toc = document.querySelector('[data-mfi-legal-toc]');
    var list = document.querySelector('[data-mfi-legal-toc-list]');
    var jump = document.querySelector('[data-mfi-legal-jump]');
    var select = document.querySelector('[data-mfi-legal-jump-select]');
    var layout = document.querySelector('[data-mfi-legal-layout]');
    if (!content) return;
    if (content.getAttribute('data-mfi-legal-ready') === 'true') return;
    content.setAttribute('data-mfi-legal-ready', 'true');

    wrapTables(content);

    var headings = content.querySelectorAll('h2, h3');
    if (!headings.length) {
      if (toc) toc.hidden = true;
      if (jump) jump.hidden = true;
      if (layout) layout.classList.remove('mfi-lg-body__inner--split');
      return;
    }

    var used = {};
    var items = [];
    headings.forEach(function (heading, index) {
      var raw = (heading.textContent || '').trim();
      if (!raw) return;
      var base = slugify(raw) || 'section-' + (index + 1);
      var id = base;
      var n = 2;
      while (used[id] || document.getElementById(id)) {
        id = base + '-' + n;
        n += 1;
      }
      used[id] = true;
      if (!heading.id) heading.id = id;
      else id = heading.id;
      items.push({ id: id, text: raw, index: items.length + 1 });
    });

    if (items.length < 2) {
      if (toc) toc.hidden = true;
      if (jump) jump.hidden = true;
      if (layout) layout.classList.remove('mfi-lg-body__inner--split');
      return;
    }

    if (list) {
      list.innerHTML = '';
      items.forEach(function (item) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + item.id;
        var num = document.createElement('span');
        num.className = 'mfi-lg-toc__num';
        num.setAttribute('aria-hidden', 'true');
        num.textContent = padIndex(item.index);
        var label = document.createElement('span');
        label.textContent = item.text;
        a.appendChild(num);
        a.appendChild(label);
        li.appendChild(a);
        list.appendChild(li);
      });
    }

    if (select) {
      select.innerHTML = '<option value="">Jump to a section</option>';
      items.forEach(function (item) {
        var opt = document.createElement('option');
        opt.value = '#' + item.id;
        opt.textContent = padIndex(item.index) + ' / ' + item.text;
        select.appendChild(opt);
      });
      select.addEventListener('change', function () {
        var val = select.value;
        if (!val) return;
        var target = document.querySelector(val);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          if (history.replaceState) history.replaceState(null, '', val);
          select.blur();
        }
        select.value = '';
      });
    }

    if (toc) toc.hidden = false;
    if (jump) jump.hidden = false;
    if (layout) layout.classList.add('mfi-lg-body__inner--split');

    var links = list ? list.querySelectorAll('a') : [];
    function setActive() {
      var current = items[0] && items[0].id;
      items.forEach(function (item) {
        var el = document.getElementById(item.id);
        if (!el) return;
        if (el.getBoundingClientRect().top <= 140) current = item.id;
      });
      links.forEach(function (link) {
        link.classList.toggle('is-active', link.getAttribute('href') === '#' + current);
      });
    }

    window.addEventListener('scroll', setActive, { passive: true });
    setActive();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLegalPages);
  } else {
    initLegalPages();
  }
  document.addEventListener('shopify:section:load', function () {
    var content = document.querySelector('[data-mfi-legal-content]');
    if (content) content.removeAttribute('data-mfi-legal-ready');
    initLegalPages();
  });
})();
