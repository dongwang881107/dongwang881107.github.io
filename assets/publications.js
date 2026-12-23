(() => {
  const form = document.querySelector('.paper-filters');
  const { q, selected, code } = form.elements;
  const output = document.querySelector('.paper-key output');
  const english = document.documentElement.lang === 'en';
  const selectedLinks = new Set(JSON.parse(form.dataset.selected));
  const codeLinks = new Set(JSON.parse(form.dataset.code));
  const normalize = text => text.normalize('NFKC').toLowerCase();
  const records = [...document.querySelectorAll('.paper-type .cv-citation')].map(row => {
    const links = [...row.querySelectorAll('.cv-citation-links a')].map(link => link.getAttribute('href'));
    return {
      row,
      citation: normalize(row.querySelector('[lang="en"]').textContent),
      links: normalize(links.join(' ')),
      selected: links.some(link => selectedLinks.has(link)),
      code: links.some(link => codeLinks.has(link)),
    };
  });

  function filter() {
    const terms = normalize(q.value.trim()).split(/\s+/);
    let count = 0;
    for (const record of records) {
      record.row.hidden = (selected.checked && !record.selected) || (code.checked && !record.code)
        || !terms.every(term => record.citation.includes(term)
          || (!/^\d{4}$/.test(term) && record.links.includes(term)));
      if (!record.row.hidden) count++;
    }
    for (const group of document.querySelectorAll('.paper-type')) {
      group.hidden = !group.querySelector('.cv-citation:not([hidden])');
    }
    output.value = count
      ? (english ? `Showing ${count} of ${records.length}` : `显示 ${count} / ${records.length} 篇`)
      : (english ? 'No matching papers. Try resetting the filters.' : '没有匹配的论文，请重置筛选条件。');

    const url = new URL(location.href);
    for (const control of [q, selected, code]) {
      if (control === q ? q.value.trim() : control.checked) url.searchParams.set(control.name, control.value);
      else url.searchParams.delete(control.name);
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url);
    const alternate = document.querySelector('[data-set-language]');
    if (alternate) alternate.search = url.search;
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    q.value = params.get('q') || '';
    selected.checked = params.get('selected') === '1';
    code.checked = params.get('code') === '1';
    filter();
  }
  window.addEventListener('popstate', restore);
  form.addEventListener('input', filter);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', event => {
    event.preventDefault();
    q.value = '';
    selected.checked = code.checked = false;
    q.focus();
    filter();
  });
  form.hidden = false;
  restore();
})();
