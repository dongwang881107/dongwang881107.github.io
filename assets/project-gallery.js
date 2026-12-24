(() => {
  const choices = document.querySelector('.study-choices');
  const buttons = [...choices.querySelectorAll('button')];
  const panels = buttons.map(b => document.getElementById(b.getAttribute('aria-controls')));
  const alternate = document.querySelector('[data-set-language]');
  function select(index) {
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
      buttons[i].setAttribute('aria-pressed', String(i === index));
    });
  }
  function fromHash() {
    const index = panels.findIndex(p => '#' + p.id === location.hash);
    if (index >= 0) select(index);
  }
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      select(index);
      const hash = '#' + panels[index].id;
      history.replaceState(history.state, '', hash);
      if (alternate) alternate.hash = hash;
    });
  });
  select(0);
  fromHash();
  window.addEventListener('hashchange', fromHash);
  choices.hidden = false;
})();
