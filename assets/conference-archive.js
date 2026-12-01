(() => {
  const archive = document.querySelector('#conference-archive');
  if (!archive) return;
  const filters = archive.querySelector('[data-archive-filters]');
  const search = filters.querySelector('input[type="search"]');
  const year = filters.querySelector('#conference-archive-year');
  const rank = filters.querySelector('#conference-archive-rank');
  const pending = filters.querySelector('#conference-archive-pending');
  const seriesFilters = Array.from(filters.querySelectorAll('[data-series-filter]'));
  const clear = filters.querySelector('[data-archive-clear]');
  const status = archive.querySelector('[data-archive-status]');
  const number = new Intl.NumberFormat(document.documentElement.lang);
  const normalize = (value) => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const groups = Array.from(archive.querySelectorAll('[data-archive-group]'), (group) => ({
    group,
    count: group.querySelector('[data-group-count]'),
    entries: Array.from(group.querySelectorAll('[data-archive-entry]'), (entry) => ({
      entry, text: normalize(entry.dataset.search),
    })),
    wasOpen: group.open,
  }));
  let wasFiltering = false;

  function update() {
    const terms = search.value.trim().split(/\s+/u).map(normalize).filter(Boolean);
    const selected = seriesFilters.filter(control => control.value);
    const filtering = Boolean(terms.length || year.value || rank.value || pending.checked || selected.length);
    let total = 0;
    for (const data of groups) {
      const { group, count, entries } = data;
      if (filtering && !wasFiltering) data.wasOpen = group.open;
      const inSeries = selected.every(control => group.dataset[control.dataset.seriesFilter] === control.value);
      let matches = 0;
      for (const { entry, text } of entries) {
        const visible = inSeries && (!year.value || year.value === entry.dataset.year)
          && (!rank.value || rank.value === entry.dataset.rank)
          && (!pending.checked || Number(entry.dataset.pending) > 0)
          && terms.every((term) => text.includes(term));
        entry.hidden = !visible;
        if (visible) matches++;
      }
      count.textContent = number.format(matches);
      group.hidden = matches === 0;
      if (filtering) group.open = matches > 0;
      else if (wasFiltering) group.open = data.wasOpen;
      total += matches;
    }
    status.textContent = total === 0 ? status.dataset.noResults : total === 1
      ? status.dataset.oneResult : status.dataset.results.replace('{count}', number.format(total));
    clear.disabled = !filtering;
    wasFiltering = filtering;
  }

  function reset() {
    search.value = year.value = rank.value = '';
    for (const control of seriesFilters) control.value = '';
    pending.checked = false;
    update();
  }

  filters.addEventListener('input', update);
  clear.addEventListener('click', () => { reset(); search.focus(); });
  archive.addEventListener('conference:reveal', (event) => {
    if (event.target.closest('[data-archive-group]') && wasFiltering) reset();
  });
  update();
  filters.hidden = false;
  status.hidden = false;
})();
