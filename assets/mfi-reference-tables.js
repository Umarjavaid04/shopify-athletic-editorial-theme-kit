(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function normalize(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function initNutrition(root) {
    var dataUrl = root.getAttribute('data-json-url');
    var initial = root.getAttribute('data-initial-category') || 'meat-eggs-seafood';
    var nav = root.querySelector('[data-ref-cats]');
    var search = root.querySelector('[data-ref-search]');
    var panels = root.querySelector('[data-ref-panels]');
    var empty = root.querySelector('[data-ref-empty]');
    var countEl = root.querySelector('[data-ref-count]');
    var attribEl = root.querySelector('[data-ref-attrib]');
    if (!dataUrl || !panels) return;

    fetch(dataUrl)
      .then(function (r) {
        if (!r.ok) throw new Error('Nutrition data failed to load');
        return r.json();
      })
      .then(function (payload) {
        root._mfiNutrition = payload;
        renderCategoryNav(payload, nav, initial);
        renderAllPanels(payload, panels);
        activateCategory(root, initial);
        bindSearch(root, search, empty, countEl);
        updateAttrib(payload, attribEl, initial);
        root.setAttribute('data-ready', 'true');
      })
      .catch(function (err) {
        panels.innerHTML =
          '<p class="mfi-ref__notice"><strong>Unable to load nutrition reference data.</strong> ' +
          String(err.message || err) +
          '</p>';
      });
  }

  function renderCategoryNav(payload, nav, initial) {
    if (!nav) return;
    nav.innerHTML = '';
    payload.categories.forEach(function (cat) {
      var a = document.createElement('button');
      a.type = 'button';
      a.className = 'mfi-ref__cat' + (cat.slug === initial ? ' is-active' : '');
      a.setAttribute('data-ref-cat', cat.slug);
      a.textContent = cat.short || cat.label;
      a.setAttribute('aria-pressed', cat.slug === initial ? 'true' : 'false');
      a.addEventListener('click', function () {
        var root = nav.closest('[data-mfi-nutrition-ref]');
        activateCategory(root, cat.slug);
        var search = root.querySelector('[data-ref-search]');
        if (search) {
          search.value = '';
          filterVisible(root);
        }
        updateAttrib(payload, root.querySelector('[data-ref-attrib]'), cat.slug);
        if (history.replaceState) {
          history.replaceState(null, '', '#' + cat.slug);
        }
      });
      nav.appendChild(a);
    });
  }

  function renderAllPanels(payload, panels) {
    panels.innerHTML = '';
    payload.categories.forEach(function (cat) {
      var data = payload.data[cat.slug];
      if (!data) return;
      var panel = document.createElement('div');
      panel.className = 'mfi-ref__panel';
      panel.setAttribute('data-ref-panel', cat.slug);
      panel.hidden = true;

      var heading = document.createElement('h2');
      heading.className = 'mfi-ref__panel-title';
      heading.textContent = data.title;
      panel.appendChild(heading);

      data.group_order.forEach(function (groupName) {
        var rows = data.groups[groupName] || [];
        var group = document.createElement('section');
        group.className = 'mfi-ref__group';
        group.setAttribute('aria-label', groupName);

        var gt = document.createElement('h3');
        gt.className = 'mfi-ref__group-title';
        gt.textContent = groupName;
        group.appendChild(gt);

        var scroll = document.createElement('div');
        scroll.className = 'mfi-ref__scroll';
        var table = document.createElement('table');
        table.className = 'mfi-ref__table';
        table.innerHTML =
          '<caption>' +
          escapeHtml(data.title + ' — ' + groupName) +
          '</caption><thead><tr>' +
          '<th scope="col">Food / Serving</th>' +
          '<th scope="col" class="mfi-ref__num">Calories</th>' +
          '<th scope="col" class="mfi-ref__num">Protein</th>' +
          '<th scope="col" class="mfi-ref__num">Carbs</th>' +
          '<th scope="col" class="mfi-ref__num">Fat</th>' +
          '</tr></thead>';
        var tbody = document.createElement('tbody');
        rows.forEach(function (row) {
          var tr = document.createElement('tr');
          tr.setAttribute('data-ref-row', '');
          tr.setAttribute('data-search', normalize(row.food));
          tr.innerHTML =
            '<td class="mfi-ref__food">' +
            escapeHtml(row.food) +
            '</td>' +
            '<td class="mfi-ref__num">' +
            formatCell(row.calories) +
            '</td>' +
            '<td class="mfi-ref__num">' +
            formatCell(row.protein) +
            '</td>' +
            '<td class="mfi-ref__num">' +
            formatCell(row.carbs) +
            '</td>' +
            '<td class="mfi-ref__num">' +
            formatCell(row.fat) +
            '</td>';
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        scroll.appendChild(table);
        group.appendChild(scroll);
        panel.appendChild(group);
      });

      panels.appendChild(panel);
    });
  }

  function activateCategory(root, slug) {
    root.querySelectorAll('[data-ref-cat]').forEach(function (btn) {
      var on = btn.getAttribute('data-ref-cat') === slug;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    root.querySelectorAll('[data-ref-panel]').forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-ref-panel') !== slug;
    });
    root.setAttribute('data-active-category', slug);
    filterVisible(root);
  }

  function updateAttrib(payload, el, slug) {
    if (!el) return;
    /* Concise USDA credit for all nutrition category views — do not dump JSON notes. */
    el.innerHTML =
      '<p class="mfi-ref__source">Source: ' +
      '<a href="https://www.ars.usda.gov/" target="_blank" rel="noopener noreferrer">' +
      'USDA National Nutrient Database for Standard Reference</a>' +
      ' (historical reference).</p>';
  }

  function bindSearch(root, search, empty, countEl) {
    if (!search) return;
    search.addEventListener('input', function () {
      filterVisible(root, empty, countEl);
    });
    filterVisible(root, empty, countEl);
  }

  function filterVisible(root, empty, countEl) {
    empty = empty || root.querySelector('[data-ref-empty]');
    countEl = countEl || root.querySelector('[data-ref-count]');
    var q = normalize((root.querySelector('[data-ref-search]') || {}).value || '');
    var panel = root.querySelector('.mfi-ref__panel:not([hidden])');
    if (!panel) return;
    var rows = panel.querySelectorAll('[data-ref-row]');
    var visible = 0;
    rows.forEach(function (row) {
      var hay = row.getAttribute('data-search') || '';
      var show = !q || hay.indexOf(q) !== -1;
      row.hidden = !show;
      if (show) visible += 1;
      var group = row.closest('.mfi-ref__group');
      if (group) {
        /* deferred group hide below */
      }
    });
    panel.querySelectorAll('.mfi-ref__group').forEach(function (group) {
      var any = group.querySelector('[data-ref-row]:not([hidden])');
      group.hidden = !any;
    });
    if (empty) empty.classList.toggle('is-visible', visible === 0);
    if (countEl) {
      countEl.innerHTML =
        'Showing <strong>' + visible + '</strong> of <strong>' + rows.length + '</strong> foods in this category';
    }
  }

  function initSupplements(root) {
    var dataUrl = root.getAttribute('data-json-url');
    var initial = root.getAttribute('data-initial-category') || 'strength';
    var nav = root.querySelector('[data-ref-cats]');
    var search = root.querySelector('[data-ref-search]');
    var panels = root.querySelector('[data-ref-panels]');
    var empty = root.querySelector('[data-ref-empty]');
    var countEl = root.querySelector('[data-ref-count]');
    if (!dataUrl || !panels) return;

    fetch(dataUrl)
      .then(function (r) {
        if (!r.ok) throw new Error('Supplements data failed to load');
        return r.json();
      })
      .then(function (payload) {
        root._mfiSupplements = payload;
        renderSuppNav(payload, nav, initial);
        renderSuppPanels(payload, panels);
        activateSupp(root, initial);
        if (search) {
          search.addEventListener('input', function () {
            filterSupp(root);
          });
        }
        filterSupp(root);
        root.setAttribute('data-ready', 'true');
      })
      .catch(function (err) {
        panels.innerHTML =
          '<p class="mfi-ref__notice"><strong>Unable to load supplements reference data.</strong> ' +
          String(err.message || err) +
          '</p>';
      });
  }

  function suppViewUrl(root, slug) {
    var attr =
      slug === 'strength'
        ? 'data-view-strength'
        : slug === 'weight-loss'
          ? 'data-view-weight-loss'
          : slug === 'general-health'
            ? 'data-view-general-health'
            : '';
    return attr ? root.getAttribute(attr) || '' : '';
  }

  function renderSuppNav(payload, nav, initial) {
    if (!nav) return;
    var root = nav.closest('[data-mfi-supplements-ref]');
    nav.innerHTML = '';
    payload.categories.forEach(function (cat) {
      var href = root ? suppViewUrl(root, cat.slug) : '';
      var el;
      if (href) {
        el = document.createElement('a');
        el.href = href;
        el.className = 'mfi-ref__cat' + (cat.slug === initial ? ' is-active' : '');
        el.setAttribute('data-ref-cat', cat.slug);
        el.textContent = cat.nav || cat.short || cat.label;
        if (cat.slug === initial) el.setAttribute('aria-current', 'page');
      } else {
        el = document.createElement('button');
        el.type = 'button';
        el.className = 'mfi-ref__cat' + (cat.slug === initial ? ' is-active' : '');
        el.setAttribute('data-ref-cat', cat.slug);
        el.textContent = cat.nav || cat.short || cat.label;
        el.setAttribute('aria-pressed', cat.slug === initial ? 'true' : 'false');
        el.addEventListener('click', function () {
          activateSupp(root, cat.slug);
          var search = root.querySelector('[data-ref-search]');
          if (search) search.value = '';
          filterSupp(root);
        });
      }
      nav.appendChild(el);
    });
  }

  function renderSuppPanels(payload, panels) {
    panels.innerHTML = '';
    payload.categories.forEach(function (cat) {
      var data = payload.data[cat.slug];
      if (!data) return;
      var panel = document.createElement('div');
      panel.className = 'mfi-ref__panel';
      panel.setAttribute('data-ref-panel', cat.slug);
      panel.hidden = true;

      var h = document.createElement('h2');
      h.className = 'mfi-ref__panel-title';
      h.textContent = data.title;
      panel.appendChild(h);

      var scroll = document.createElement('div');
      scroll.className = 'mfi-ref__scroll';
      var table = document.createElement('table');
      table.className = 'mfi-ref__table mfi-ref__table--supp';
      table.innerHTML =
        '<caption>' +
        escapeHtml(data.title) +
        '</caption><thead><tr><th scope="col">Supplement</th><th scope="col">Description</th></tr></thead>';
      var tbody = document.createElement('tbody');
      data.entries.forEach(function (entry) {
        var tr = document.createElement('tr');
        tr.setAttribute('data-ref-row', '');
        tr.setAttribute('data-search', normalize(entry.name + ' ' + entry.description));
        /* Editorial metadata stays in JSON only — never render review badges on storefront. */
        tr.innerHTML =
          '<td class="mfi-ref__name">' +
          escapeHtml(entry.name) +
          '</td><td class="mfi-ref__desc">' +
          escapeHtml(entry.description) +
          '</td>';
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      scroll.appendChild(table);
      panel.appendChild(scroll);
      panels.appendChild(panel);
    });
  }

  function activateSupp(root, slug) {
    root.querySelectorAll('[data-ref-cat]').forEach(function (btn) {
      var on = btn.getAttribute('data-ref-cat') === slug;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    root.querySelectorAll('[data-ref-panel]').forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-ref-panel') !== slug;
    });
    root.setAttribute('data-active-category', slug);
  }

  function filterSupp(root) {
    var q = normalize((root.querySelector('[data-ref-search]') || {}).value || '');
    var panel = root.querySelector('.mfi-ref__panel:not([hidden])');
    var empty = root.querySelector('[data-ref-empty]');
    var countEl = root.querySelector('[data-ref-count]');
    if (!panel) return;
    var rows = panel.querySelectorAll('[data-ref-row]');
    var visible = 0;
    rows.forEach(function (row) {
      var show = !q || (row.getAttribute('data-search') || '').indexOf(q) !== -1;
      row.hidden = !show;
      if (show) visible += 1;
    });
    if (empty) empty.classList.toggle('is-visible', visible === 0);
    if (countEl) {
      countEl.innerHTML =
        'Showing <strong>' + visible + '</strong> of <strong>' + rows.length + '</strong> supplements in this category';
    }
  }

  function formatCell(v) {
    if (v === null || typeof v === 'undefined' || v === '') return '—';
    return escapeHtml(String(v));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  ready(function () {
    document.querySelectorAll('[data-mfi-nutrition-ref]').forEach(initNutrition);
    document.querySelectorAll('[data-mfi-supplements-ref]').forEach(initSupplements);

    var hash = (location.hash || '').replace(/^#/, '');
    if (hash) {
      document.querySelectorAll('[data-ref-cat="' + hash + '"]').forEach(function (btn) {
        btn.click();
      });
    }
  });
})();
