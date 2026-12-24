// All six comparisons are rendered at build time for printing and script-free reading.
const study = document.querySelector('[data-patch-study]');
if (study) {
  const controls = study.querySelector('[data-controls]');
  const tables = study.querySelectorAll('table');
  function selectComparison() {
    const response = controls.querySelector('[name=response]').value;
    const count = controls.querySelector('[name=count]').value;
    for (const table of tables) {
      table.hidden = table.dataset.response !== response || table.dataset.count !== count;
    }
  }
  controls.addEventListener('change', selectComparison);
  window.addEventListener('pageshow', selectComparison);
  selectComparison();
  controls.hidden = false;
}
