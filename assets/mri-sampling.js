(() => {
  const study = document.getElementById('sampling');
  const choices = study.querySelector('fieldset');
  const tables = study.querySelectorAll('[data-spokes]');
  function compare() {
    const selected = choices.querySelector('input:checked');
    for (const table of tables) table.hidden = table.dataset.spokes !== selected.value;
  }
  choices.addEventListener('change', compare);
  window.addEventListener('pageshow', compare);
  compare();
  choices.hidden = false;
})();
