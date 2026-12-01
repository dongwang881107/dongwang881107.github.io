(() => {
  const tracker = document.querySelector('[data-conference-tracker]');
  if (!tracker) return;
  const views = Array.from(tracker.querySelectorAll('[data-conference-view]'));
  const categories = Array.from(tracker.querySelectorAll('[data-conference-category]'));
  const nav = tracker.querySelector('.conference-view-nav');
  const top = tracker.querySelector('#conference-top');
  const floatingTop = tracker.querySelector('[data-conference-floating-top]');
  const languageLink = document.querySelector('.site-preferences [data-set-language]');
  const alternate = languageLink ? new URL(languageLink.href) : null;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const viewOf = (el) => el?.closest('[data-conference-view]');
  const lookup = (hash) => document.getElementById(hash.slice(1));
  const papers = tracker.querySelector('#conference-papers');
  let category = categories[0];

  function highlight(links, isActive) {
    for (const link of links) {
      if (isActive(lookup(link.hash))) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function updateTop() {
    if (floatingTop) floatingTop.hidden = window.scrollY < 480;
  }

  function render() {
    const target = lookup(location.hash);
    const paperQuery = new URLSearchParams(location.search);
    const withPaperFilter = paperQuery.has('topic') || Array.from(papers?.querySelectorAll('form [name]') || [])
      .some(control => paperQuery.has(control.name));
    const active = viewOf(target) || (withPaperFilter && papers) || views[0];
    for (const view of views) view.hidden = view !== active;
    category = target?.closest('[data-conference-category]') || category;
    for (const panel of categories) panel.hidden = panel !== category;
    highlight(nav.querySelectorAll('a'), el => el && viewOf(el) === active);
    highlight(tracker.querySelectorAll('[data-conference-category-link]'), el => el === category);
    const detail = target?.closest('details');
    if (detail && viewOf(detail)) {
      detail.dispatchEvent(new CustomEvent('conference:reveal', {bubbles: true}));
      detail.open = true;
    }
    if (alternate) {
      alternate.search = location.search;
      alternate.hash = location.hash;
      languageLink.href = alternate.href;
    }
    updateTop();
  }

  tracker.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.hasAttribute('data-conference-top-link')) {
      event.preventDefault();
      top.focus({ preventScroll: true });
      window.scrollTo({top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
      return;
    }
    // Links with query parameters also carry paper filters and use normal navigation.
    if (!link.getAttribute('href')?.startsWith('#')) return;
    const target = lookup(link.hash);
    if (!target || !viewOf(target)) return;
    event.preventDefault();
    if (link.hash !== location.hash) history.pushState(history.state, '', link.hash);
    render();
    if (link.hasAttribute('data-conference-view-link')) {
      viewOf(target).querySelector('h2')?.focus({preventScroll: true});
    } else if (target.matches('details')) {
      target.querySelector('summary')?.focus({preventScroll: true});
    }
    const scrollTarget = link.hasAttribute('data-conference-view-link') ? viewOf(target) : target;
    scrollTarget.scrollIntoView({block: 'start'});
  });

  tracker.addEventListener('conference:view', render);
  window.addEventListener('popstate', render);
  window.addEventListener('hashchange', render);
  window.addEventListener('scroll', updateTop, {passive: true});
  render();
  const initial = lookup(location.hash);
  if (viewOf(initial)) requestAnimationFrame(() => initial.scrollIntoView({block: 'start'}));
})();
