(() => {
  const section = document.getElementById('conference-profiles');
  if (!section) return;
  const controls = section.querySelector('[data-profile-controls]');
  const search = section.querySelector('#profile-query');
  const tier = section.querySelector('#profile-tier');
  const fit = section.querySelector('#profile-match');
  const clear = section.querySelector('[data-profile-clear]');
  const status = section.querySelector('[data-profile-status]');
  const normalize = (text) => text.normalize('NFKC').toLowerCase();
  const profiles = Array.from(section.querySelectorAll('.profile-entry'), (node) => ({
    node, text: normalize(node.textContent),
  }));

  function filter() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const {node, text} of profiles) {
      node.hidden = (tier.value && tier.value !== node.dataset.profileTier)
        || (fit.value && fit.value !== node.dataset.profileMatch)
        || !terms.every(term => text.includes(term));
      if (!node.hidden) count++;
    }
    clear.disabled = !(search.value || tier.value || fit.value);
    status.textContent = count ? status.dataset.count.replace('%count%', count) : status.dataset.empty;
  }

  function reset() {
    search.value = tier.value = fit.value = '';
    filter();
  }

  search.addEventListener('input', filter);
  tier.addEventListener('change', filter);
  fit.addEventListener('change', filter);
  clear.addEventListener('click', () => { reset(); search.focus(); });
  section.addEventListener('conference:reveal', event => {
    if (event.target.matches('.profile-entry[hidden]')) reset();
  });
  controls.hidden = false;
  filter();
})();
