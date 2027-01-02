/* Tally Field Patch picker and 1-click .tallypatch downloader (Oscail Institute).
   Reads the static catalog mirror at downloads/tally-patches-catalog.json (zero GitHub API calls).
   MIT License, Copyright (c) 2026 Daniel Brady. */
(function (root) {
  'use strict';

  async function downloadPatch(url, filename, btn) {
    if (!url) return;
    const labelEl = btn && btn.querySelector('[data-fp-btn-label]');
    const orig = labelEl ? labelEl.textContent : (btn ? btn.textContent : '');
    if (btn) btn.setAttribute('aria-busy', 'true');
    if (labelEl) labelEl.textContent = 'Downloading...';
    try {
      const resp = await fetch(url, { mode: 'cors', cache: 'no-cache' });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const blob = await resp.blob();
      const typed = new Blob([blob], { type: 'application/json' });
      const objUrl = URL.createObjectURL(typed);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = filename || 'field.tallypatch';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(objUrl); }, 2500);
      if (labelEl) {
        labelEl.textContent = 'Downloaded!';
        setTimeout(function () {
          if (labelEl.textContent === 'Downloaded!') labelEl.textContent = orig;
        }, 2200);
      }
    } catch (_err) {
      if (labelEl) labelEl.textContent = orig;
      window.open(url, '_blank', 'noopener');
    } finally {
      if (btn) btn.removeAttribute('aria-busy');
    }
  }

  root.oscailDownloadPatch = downloadPatch;

  function initWidget(box) {
    const search = box.querySelector('[data-fp-search]');
    const select = box.querySelector('[data-fp-select]');
    const count = box.querySelector('[data-fp-count]');
    const meta = box.querySelector('[data-fp-meta]');
    const desc = box.querySelector('[data-fp-desc]');
    const dl = box.querySelector('[data-fp-download]');
    const dlLabel = dl && dl.querySelector('[data-fp-btn-label]');
    if (!search || !select || !dl) return;

    let allPatches = [];
    let filtered = [];

    function currentPatch() {
      const slug = select.value;
      return filtered.find(function (p) { return p.slug === slug; }) || filtered[0] || null;
    }

    function updateSelected() {
      const p = currentPatch();
      if (!p) {
        if (meta) meta.textContent = 'No matching field found.';
        if (desc) desc.textContent = 'Try another keyword, or browse the full directory below.';
        dl.setAttribute('href', '/tally-patches');
        dl.removeAttribute('download');
        dl.dataset.url = '';
        dl.dataset.filename = '';
        if (dlLabel) dlLabel.textContent = 'Browse all patches';
        return;
      }
      const fname = p.slug + '.tallypatch';
      if (meta) {
        meta.textContent = p.category + ' · v' + p.version + ' · ' + Number(p.papers_audited || 0).toLocaleString('en-GB') + ' OA papers';
      }
      if (desc) desc.textContent = p.summary || p.field || '';
      dl.setAttribute('href', p.download_url);
      dl.setAttribute('download', fname);
      dl.dataset.url = p.download_url;
      dl.dataset.filename = fname;
      if (dlLabel) dlLabel.textContent = 'Download ' + p.name + ' (.tallypatch)';
    }

    function renderList(keepSlug) {
      const q = search.value.trim().toLowerCase();
      filtered = allPatches.filter(function (p) {
        if (!q) return true;
        return p.name.toLowerCase().indexOf(q) !== -1
          || p.slug.toLowerCase().indexOf(q) !== -1
          || (p.category && p.category.toLowerCase().indexOf(q) !== -1)
          || (p.summary && p.summary.toLowerCase().indexOf(q) !== -1)
          || (p.field && p.field.toLowerCase().indexOf(q) !== -1);
      });

      select.innerHTML = '';
      if (!filtered.length) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = 'No matching fields';
        select.appendChild(opt);
      } else {
        filtered.forEach(function (p) {
          const opt = document.createElement('option');
          opt.value = p.slug;
          opt.textContent = p.name + ' (' + p.category + ')';
          select.appendChild(opt);
        });
        const preferred = keepSlug && filtered.some(function (p) { return p.slug === keepSlug; })
          ? keepSlug
          : (!q && filtered.some(function (p) { return p.slug === 'entomology'; }) ? 'entomology' : filtered[0].slug);
        select.value = preferred;
      }

      if (count) {
        count.textContent = q
          ? filtered.length + ' of ' + allPatches.length + ' fields'
          : allPatches.length + ' literature-audited fields';
      }
      updateSelected();
    }

    search.addEventListener('input', function () { renderList(''); });
    select.addEventListener('change', updateSelected);
    dl.addEventListener('click', function (e) {
      const url = dl.dataset.url;
      if (!url) return;
      e.preventDefault();
      downloadPatch(url, dl.dataset.filename, dl);
    });

    fetch('downloads/tally-patches-catalog.json')
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (cat) {
        allPatches = Array.isArray(cat.patches) ? cat.patches : [];
        renderList('');
      })
      .catch(function () {
        if (count) count.textContent = '115 literature-audited fields';
        if (meta) meta.textContent = 'Visit the Field Patch Directory to browse and download.';
      });
  }

  function boot() {
    document.querySelectorAll('[data-fp-widget]').forEach(initWidget);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
