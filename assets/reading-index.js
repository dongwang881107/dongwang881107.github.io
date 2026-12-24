(() => {
  const english = document.documentElement.lang === 'en';

  function setURL(url, push = false) {
    if (url.href !== location.href) {
      history[push ? 'pushState' : 'replaceState'](history.state, '', url);
    }
    const language = document.querySelector('[data-set-language]');
    if (language) language.search = url.search;
  }

  function knowledge(root) {
    const nav = root.querySelector('.reading-routes');
    const heading = root.querySelector('#knowledge-list-title');
    const all = heading.textContent;
    const list = root.querySelector('[data-notes]');
    const latest = [...list.children];
    const topics = new Map([...root.querySelectorAll('[data-topic]')].map(link => [link.dataset.topic, link]));
    const resources = [...root.querySelectorAll('[data-resources]')];
    const byURL = new Map(latest.map(note => [note.dataset.note, note]));
    const routes = new Map();
    for (const aside of root.querySelectorAll('[data-route]')) {
      const rows = aside.dataset.order.split(' ').map(slug => byURL.get('/knowledge/eit/' + slug + '/')).filter(Boolean);
      if (rows.length) routes.set(aside.dataset.route, { rows, aside });
    }
    const links = [...nav.querySelectorAll('[data-path]')];
    function show(url, push = false) {
      const id = url.searchParams.get('path');
      const requested = url.searchParams.get('topic');
      // Existing bookmarks use ?path=... without specifying the EIT collection.
      const topic = topics.has(requested) ? requested : (routes.has(id) ? 'eit' : '');
      const route = topic === 'eit' && routes.get(id);
      if (!topics.has(requested)) url.searchParams.delete('topic');
      if (!route) url.searchParams.delete('path');
      for (const [key, link] of topics) {
        if (key === topic) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
      nav.hidden = topic !== 'eit' || !routes.size;
      for (const section of resources) section.hidden = section.dataset.resources !== topic;
      for (const link of links) {
        if (link.dataset.path === (route ? id : '')) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
      for (const item of routes.values()) item.aside.hidden = route !== item;
      list.classList.toggle('reading-steps', !!route);
      const matching = route ? route.rows : latest.filter(note => !topic || note.dataset.category === topic);
      list.replaceChildren(...matching);
      heading.parentElement.hidden = matching.length === 0;
      heading.textContent = route ? route.aside.dataset.question : topics.get(topic).dataset.title || all;
      setURL(url, push);
    }
    for (const link of [...topics.values(), ...links]) {
      link.hidden = !!link.dataset.path && !routes.has(link.dataset.path);
      link.addEventListener('click', event => {
        if (event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        const url = new URL(link.href);
        url.hash = '';
        show(url, true);
        const target = heading.parentElement.hidden ? root.querySelector('[data-resources]:not([hidden]) h2') : heading;
        target?.focus({ preventScroll: true });
      });
    }
    window.addEventListener('popstate', () => show(new URL(location.href)));
    show(new URL(location.href));
  }

  const normalized = value => value.normalize('NFKC').toLowerCase().replace(/[‐‑–—]/g, '-').replace(/\s+/g, ' ').trim();

  // Match terms in either language, without treating the letters "ct" inside a word as CT.
  function matcher(term) {
    const word = normalized(term);
    if (/[^\x00-\x7F]/.test(word)) return text => text.includes(word);
    const pattern = new RegExp('\\b' + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b');
    return text => pattern.test(text);
  }

  function highlights(root) {
    const form = root.querySelector('.reading-filters');
    const results = root.querySelector('#reading-results');
    const pages = root.querySelector('.reading-pager');
    const early = root.querySelector('[data-early]');
    const expand = form.querySelector('[data-expand]');
    const q = form.elements.q;
    const narrow = window.matchMedia('(max-width: 30rem)');
    const placeholder = q.placeholder;
    function fitPlaceholder() {
      q.placeholder = narrow.matches ? (english ? 'Title or DOI' : '题名或 DOI') : placeholder;
    }
    narrow.addEventListener('change', fitPlaceholder);
    fitPlaceholder();
    const filters = [...form.querySelectorAll('select')];
    const size = 8;
    let page = 1;
    const facets = JSON.parse(root.querySelector('[data-facets]').textContent);
    for (const facet of facets) {
      for (const option of facet.options) option.matches = option.terms.map(matcher);
    }
    const entries = [...results.querySelectorAll('.archive-item')].map(row => {
      const date = row.querySelector('time').dateTime;
      const topics = normalized(row.dataset.topics);
      const tier = normalized(row.dataset.tier);
      const keys = { month: [date.slice(0, 7)] };
      const words = [row.textContent, row.dataset.paper, topics, tier];
      for (const facet of facets) {
        const text = facet.id === 'source' ? tier : topics;
        keys[facet.id] = [];
        for (const opt of facet.options) {
          if (opt.exclude?.includes(date)) continue;
          if (opt.include?.includes(date) || opt.matches.some(test => test(text)) || (opt.id === 'unmarked' && !tier)) {
            keys[facet.id].push(opt.id);
            words.push(opt.title.en, opt.title['zh-CN']);
          }
        }
      }
      return { row, keys, text: normalized(words.join(' ')) };
    });

    function display(push = false) {
      // Short modality names should not match fragments such as "ct" in "reconstruction".
      const tests = normalized(q.value).split(' ').map(term => /^(ct|pet|eit|mri)$/.test(term)
        ? item => item.keys.modality.includes(term)
        : item => item.text.includes(term));
      const matches = entries.filter(item =>
        tests.every(test => test(item)) &&
        filters.every(field => !field.value || item.keys[field.name].includes(field.value)));
      const total = matches.length;
      const last = Math.max(1, Math.ceil(total / size));
      page = Math.max(1, Math.min(page, last));
      const start = (page - 1) * size;
      const visible = new Set(matches.slice(start, start + size));
      for (const item of entries) item.row.hidden = !visible.has(item);
      for (const group of results.querySelectorAll('section')) group.hidden = !group.querySelector('.archive-item:not([hidden])');
      const active = filters.filter(field => field.value).length;
      expand.textContent = (english ? 'Filters' : '筛选') + (active ? ' (' + active + ')' : '');
      if (early) early.hidden = !!q.value.trim() || !!active || page !== last;
      const range = (start + 1) + '–' + (start + visible.size);
      form.querySelector('output').textContent = total
        ? (english ? 'Showing ' + range + ' of ' + total : '第 ' + range + ' 篇，共 ' + total + ' 篇')
        : (english ? 'No matches. Try resetting the filters.' : '没有符合条件的解析，请试试重置筛选。');
      pages.hidden = last < 2;
      pages.querySelector('span').textContent = page + ' / ' + last;
      pages.querySelector('[data-step="-1"]').disabled = page === 1;
      pages.querySelector('[data-step="1"]').disabled = page === last;
      const url = new URL(location.href);
      for (const field of [q, ...filters]) {
        if (field.value.trim()) url.searchParams.set(field.name, field.value.trim());
        else url.searchParams.delete(field.name);
      }
      if (page > 1) url.searchParams.set('page', page);
      else url.searchParams.delete('page');
      setURL(url, push);
    }
    function toggle(open) {
      form.classList.toggle('is-expanded', open);
      expand.setAttribute('aria-expanded', String(open));
    }
    function restore() {
      const params = new URLSearchParams(location.search);
      q.value = params.get('q') || '';
      for (const field of filters) {
        field.value = params.get(field.name) || '';
        if (!field.value) field.selectedIndex = 0;
      }
      page = Number(params.get('page')) || 1;
      if (!Number.isInteger(page)) page = 1;
      toggle(filters.some(field => field.value));
      display();
    }
    expand.addEventListener('click', () => toggle(!form.classList.contains('is-expanded')));
    form.addEventListener('input', () => { page = 1; display(); });
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('reset', event => {
      event.preventDefault();
      q.value = '';
      for (const field of filters) field.selectedIndex = 0;
      page = 1;
      display();
      q.focus();
    });
    for (const button of pages.querySelectorAll('[data-step]')) {
      button.addEventListener('click', () => {
        page += Number(button.dataset.step);
        display(true);
        results.focus({ preventScroll: true });
        form.scrollIntoView({ block: 'start' });
      });
    }
    window.addEventListener('popstate', restore);
    restore();
    form.hidden = false;
  }

  const paths = document.querySelector('[data-knowledge]');
  if (paths) knowledge(paths);
  const notes = document.querySelector('[data-highlights]');
  if (notes?.querySelector('.reading-filters')) highlights(notes);
})();
