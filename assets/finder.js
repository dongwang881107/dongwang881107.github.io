(() => {
  const root = document.querySelector('[data-finder]');
  const library = window.readingLibrary;
  const en = document.documentElement.lang === 'en';
  const find = selector => root.querySelector(selector);
  const list = find('ol');
  const form = find('form');
  const { q, category } = form.elements;
  const tabs = [...root.querySelectorAll('[data-view]')];
  const normalize = s => s.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
  const items = [...list.children].map(row => ({
    row, key: row.dataset.key, type: row.dataset.type,
    expires: row.dataset.expires ? Date.parse(row.dataset.expires) : Infinity,
    title: normalize(row.querySelector('a').textContent),
    text: normalize(row.textContent + ' ' + row.dataset.tags)
  }));
  const pageSize = 12;
  let view, limit;
  const record = find('[data-record]');
  const clear = find('[data-clear]');
  function render() {
    const local = view !== 'all';
    const keys = local ? library.list(view) : [];
    const query = normalize(q.value);
    const terms = query.split(' ');
    const matches = terms.map(word => {
      if (!['ct', 'pet', 'mri', 'eit'].includes(word)) return text => text.includes(word);
      const token = new RegExp('(^|[^a-z])' + word + '(?![a-z])');
      return text => token.test(text);
    });
    const now = Date.now();
    const results = items.filter(item => item.expires > now &&
      (!local || keys.includes(item.key)) && (!category.value || category.value === item.type)
      && matches.every(match => match(item.text))
    );
    if (local) results.sort((a, b) => keys.indexOf(a.key) - keys.indexOf(b.key));
    else if (query) {
      const score = item => (item.title === query ? 5 : item.title.includes(query) ? 2 : 0)
        + terms.filter(word => item.title.includes(word)).length;
      results.sort((a, b) => score(b) - score(a));
    }
    const visible = results.slice(0, limit);
    list.replaceChildren(...visible.map(item => item.row));
    find('[data-more]').hidden = visible.length === results.length;
    find('[data-suggestions]').hidden = local;
    find('[data-local-options]').hidden = !local;
    find('[data-history-options]').hidden = view !== 'history';
    record.checked = library.enabled();
    record.disabled = !library.available;
    clear.disabled = !keys.length;
    for (const link of tabs) {
      if (link.dataset.view === view) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    let status = en ? 'Showing ' + visible.length + ' of ' + results.length : '显示 ' + visible.length + ' / ' + results.length + ' 条';
    if (!results.length) status = en ? 'No matches. Try a shorter term or reset.' : '没有匹配的内容，试试简短的关键词或重置筛选。';
    if (local && !keys.length) status = view === 'saved'
      ? (en ? 'Use Save on an article to add it here.' : '打开一篇文献热点、知识库专题或课题组动态，点击“收藏”即可加入。')
      : (en ? 'No history yet. Recording is optional.' : '暂无阅读记录。开启记录后，读过的文章会显示在这里。');
    if (local && !library.available) status = en ? 'Local storage is unavailable in this browser.' : '当前浏览器无法使用本地存储。';
    find('output').textContent = status;
    const ccf = find('[data-ccf]');
    ccf.hidden = local;
    ccf.search = query ? new URLSearchParams({ q: q.value.trim() }) : '';
    const url = new URL(location.href);
    for (const [key, value] of [['view', local ? view : ''], ['q', q.value.trim()], ['category', category.value]]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url);
    document.querySelector('[data-set-language]').search = url.search;
  }
  function refresh() { limit = pageSize; render(); }
  function restore() {
    const params = new URLSearchParams(location.search);
    view = ['saved', 'history'].includes(params.get('view')) ? params.get('view') : 'all';
    q.value = params.get('q') || '';
    category.value = params.get('category') || '';
    if (!category.value) category.value = '';
    refresh();
  }
  form.addEventListener('input', refresh);
  form.addEventListener('submit', event => { event.preventDefault(); refresh(); });
  form.addEventListener('reset', event => {
    event.preventDefault();
    q.value = category.value = '';
    refresh();
    q.focus();
  });
  find('[data-suggestions]').addEventListener('click', event => {
    if (event.target.dataset.term) {
      q.value = event.target.dataset.term;
      refresh();
      q.focus();
    }
  });
  record.addEventListener('change', () => { library.enable(record.checked); render(); });
  clear.addEventListener('click', () => {
    if (confirm(en ? 'Clear reading history on this browser?' : '清空当前浏览器的阅读记录？')) {
      library.write('history', []);
      render();
    }
  });
  find('[data-more]').addEventListener('click', () => {
    const firstNew = limit;
    limit += pageSize;
    render();
    list.children[firstNew]?.querySelector('a').focus({ preventScroll: true });
  });
  window.addEventListener('popstate', restore);
  window.addEventListener('storage', render);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
  window.addEventListener('pageshow', event => { if (event.persisted) render(); });
  restore();
  find('.finder-box').hidden = false;
  if (view === 'all' && !q.value) q.focus({ preventScroll: true });
})();
