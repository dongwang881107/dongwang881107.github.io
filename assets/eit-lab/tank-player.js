(() => {
  const section = document.querySelector('#tank-animation');
  if (!section) return;

  const button = section.querySelector('[data-tank-toggle]');
  const link = section.querySelector('[data-tank-link]');
  const player = section.querySelector('#eit-tank-player');
  const baseUrl = link.href;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

  function updateLink() {
    const url = new URL(baseUrl);
    const theme = document.documentElement.dataset.theme || (systemTheme.matches ? 'dark' : 'light');
    url.searchParams.set('theme', theme);
    link.href = url.href;
  }

  updateLink();
  new MutationObserver(updateLink).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
  systemTheme.addEventListener('change', updateLink);

  button.hidden = false;
  button.addEventListener('click', () => {
    const open = player.hidden;
    if (open) {
      const frame = document.createElement('iframe');
      frame.title = section.querySelector('h2').textContent;
      frame.src = link.href;
      frame.allowFullscreen = true;
      player.hidden = false;
      player.append(frame);
      frame.scrollIntoView({ block: 'center' });
    } else {
      player.replaceChildren();
      player.hidden = true;
    }
    button.textContent = open ? button.dataset.close : button.dataset.open;
    button.setAttribute('aria-expanded', String(open));
  });
})();
