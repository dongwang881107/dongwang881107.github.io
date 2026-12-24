(() => {
  const en = document.documentElement.lang === 'en';
  const table = document.querySelector('#chamber-table');
  const rows = new Map([...table.tBodies[0].rows].map(row => [row.dataset.valves, row]));
  const selector = document.querySelector('#valve-set');
  const cells = document.querySelectorAll('.chamber-cells > div');

  function selectValves() {
    const selected = rows.get(selector.value);
    for (const row of rows.values()) row.classList.toggle('is-selected', row === selected);
    cells.forEach((cell, i) => {
      const value = selected.cells[i + 1];
      const open = value.classList.contains('is-open');
      cell.classList.toggle('is-open', open);
      cell.querySelector('strong').textContent = value.textContent + '%';
      cell.querySelector('small').textContent = en ? (open ? 'Open' : 'Closed') : (open ? '开阀' : '关阀');
    });
  }
  selector.addEventListener('change', selectValves);
  selectValves();
  document.querySelector('#chamber-map').hidden = false;

  // The displayed table is also the input to the two-pair mixing test.
  const weight = document.querySelector('#weight');
  const mix = document.querySelector('#mix');
  const columns = [...table.tHead.rows[0].cells].map(cell => cell.textContent);
  const tests = [...mix.querySelectorAll('[data-region]')].map(result => {
    const j = columns.indexOf(result.dataset.region);
    const [right, left, target] = ['ac', 'bd', 'abcd'].map(group => Number(rows.get(group).cells[j].textContent));
    result.querySelector('b').style.left = (100 * target / 55) + '%';
    return { result, left, slope: right - left, target };
  });

  function plot() {
    const t = weight.valueAsNumber / 1000;
    const value = (100 * t).toFixed(1) + '%';
    document.querySelector('#weight-value').textContent = value;
    weight.setAttribute('aria-valuetext', value);
    for (const { result, left, slope, target } of tests) {
      const prediction = left + slope * t;
      const error = Math.abs(prediction - target);
      result.querySelector('i').style.width = (100 * prediction / 55) + '%';
      const comparison = prediction.toFixed(2) + '% / ' + target + '%';
      const fits = error <= 1 + 1e-10;
      result.querySelector('span').textContent = en
        ? 'Predicted / observed ' + comparison + (fits ? ' · Within band' : ' · Outside band')
        : '预测 / 实测均值 ' + comparison + (fits ? ' · 带内' : ' · 超出');
    }
  }
  for (const button of mix.querySelectorAll('[data-fit]')) {
    button.addEventListener('click', () => {
      const [a, b] = tests;
      const one = tests.find(test => test.result.dataset.region === button.dataset.fit);
      const t = one ? (one.target - one.left) / one.slope
        : (a.target - a.left - b.target + b.left) / (a.slope - b.slope);
      weight.value = Math.round(1000 * t);
      plot();
    });
  }
  weight.addEventListener('input', plot);
  plot();
  mix.hidden = false;
})();
