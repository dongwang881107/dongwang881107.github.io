(() => {
  const years = document.querySelector('[data-research-years]');
  if (!years) return;

  const picker = years.querySelector('[data-research-theme]');
  const tableRows = [...years.querySelectorAll('tr[data-year]')].map(row => ({
    counts: JSON.parse(row.dataset.hits),
    denominator: Number(row.dataset.denominator),
    year: row.dataset.year,
    link: row.querySelector('[data-year-papers]'),
    rate: row.querySelector('[data-year-rate]'),
    chart: row.querySelector('.research-rate-chart'),
  }));
  const format = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 2 });
  function displayTheme() {
    years.querySelector('[data-research-theme-name]').textContent = picker.selectedOptions[0].textContent;
    const rateFor = row => row.denominator ? 1000 * (row.counts[picker.value] || 0) / row.denominator : 0;
    const peak = Math.max(...tableRows.map(rateFor));
    for (const row of tableRows) {
      const hits = row.counts[picker.value] || 0;
      const rate = rateFor(row);
      const query = new URLSearchParams({ theme: picker.value, year: row.year, evidence: 'abstract' });
      row.link.href = '?' + query + '#view-papers';
      row.link.textContent = format.format(hits);
      row.rate.textContent = row.denominator ? format.format(rate) : '—';
      row.chart.firstElementChild.style.width = (peak ? 100 * rate / peak : 0) + '%';
      row.chart.hidden = false;
    }
  }
  picker.addEventListener('change', displayTheme);
  displayTheme();
  picker.closest('label').hidden = false;
})();
