(() => {
  const root = document.querySelector('[data-papers-root]');
  if (!root) return;

  const form = root.querySelector('[data-paper-form]');
  const field = name => form.elements.namedItem(name);
  const { workbench: copy, papers: labels } = JSON.parse(root.querySelector('[data-paper-labels]').textContent);
  const options = Array.from(field('edition').options).filter(option => option.value);
  const editions = new Map(options.map(option => [option.value, {
    id: option.value, title: option.textContent.trim(), ...option.dataset, count: Number(option.dataset.count),
  }]));
  const tagNames = new Map(Array.from(field('tag').options).filter(option => option.value)
    .map(option => [option.value, option.textContent]));
  // Chinese topic vocabulary used by the source workbench. Other words search the original titles and authors.
  const topicWords = {
    电阻抗: 'eit', 电阻抗成像: 'eit', 医学: 'medical', 医学成像: 'medical', 医学影像: 'medical',
    磁共振: 'mri', 超声: 'ultrasound', 病理: 'pathology', 显微: 'microscopy', 重建: 'reconstruction',
    图像重建: 'reconstruction', 逆问题: 'inverse', 反演: 'inverse', 补全: 'completion', 数据补全: 'completion',
    电压补全: 'completion', 复原: 'restoration', 去噪: 'restoration', 分割: 'segmentation', 配准: 'registration',
    融合: 'fusion', 物理约束: 'physical', 物理: 'physical', 展开: 'unrolling', 扩散: 'diffusion', 生成先验: 'diffusion',
    低秩: 'variational', 稀疏: 'sparse', 缺失: 'missing', 自监督: 'selfsupervised', 不确定性: 'uncertainty',
    域适应: 'domainadapt', 跨域: 'shift', 中医: 'tcm', 中医药: 'tcm', 舌诊: 'tcm', 地震: 'seismic',
    数据同化: 'assimilation', 粮储: 'grain',
  };
  const params = ['edition', 'series', 'year', 'reading', 'ccf', 'scope', 'include', 'theme', 'progress', 'evidence', 'topic', 'q'];
  const status = root.querySelector('[data-papers-status]');
  const retry = root.querySelector('[data-papers-retry]');
  const list = root.querySelector('[data-papers-list]');
  const selectedTags = root.querySelector('[data-selected-tags]');
  const paginations = Array.from(root.querySelectorAll('[data-papers-pagination]'), nav => ({
    nav, previous: nav.querySelector('[data-papers-previous]'), next: nav.querySelector('[data-papers-next]'),
    label: nav.querySelector('[data-papers-page]'),
  }));
  const number = new Intl.NumberFormat(document.documentElement.lang);
  const format = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => number.format(values[key]));
  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  const pageSize = 10;
  const local = root.dataset.local === 'true';
  if (local) params.push('abstracts');
  const cache = new Map();
  const abstractCache = new Map();
  const storageKey = 'ccf-paper-reading-list-v1';
  const readerKey = 'ccf-paper-annotations-v1';
  const states = ['unread', 'queue', 'read', 'favorite', 'irrelevant'];
  const blank = () => ({ saved: false, progress: 'unread', notes: '', tags: [] });
  let facetsRequest;
  let tags = new Set();
  let reading = readRecords();
  let matches = [];
  let total = 0;
  let page = 1;
  let generation = 0;
  let paging = 0;
  let lastSearch;
  let timer;

  function validKey(key) {
    return typeof key === 'string' && key.length <= 8192 && editions.has(key.split('\n')[0]);
  }

  function readRecords() {
    try {
      const data = localStorage.getItem(readerKey);
      if (data) return validateRecords(JSON.parse(data));
      const keys = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return new Map(keys.filter(validKey).map(key => [key, { ...blank(), saved: true }]));
    } catch {
      return new Map();
    }
  }

  function validateRecords(entries) {
    if (!Array.isArray(entries) || entries.length > 50000) throw new Error('Invalid reading data');
    const records = new Map();
    for (const entry of entries) {
      if (!Array.isArray(entry) || entry.length !== 2) throw new Error('Invalid reading entry');
      const [key, item] = entry;
      if (!validKey(key) || records.has(key) || !item || typeof item.saved !== 'boolean'
        || !states.includes(item.progress) || typeof item.notes !== 'string' || item.notes.length > 10000
        || !Array.isArray(item.tags) || item.tags.length > 24
        || item.tags.some(t => typeof t !== 'string' || !t.trim() || t.length > 80 || /[,，\r\n]/u.test(t))) {
        throw new Error('Invalid reading entry');
      }
      records.set(key, { saved: item.saved, progress: item.progress, notes: item.notes,
        tags: [...new Set(item.tags.map(tag => tag.trim()))] });
    }
    return records;
  }

  function updateCustomTags(value = field('custom').value) {
    const options = [...new Set([...reading.values()].flatMap(record => record.tags))].sort();
    field('custom').replaceChildren(new Option(copy.any_custom, ''));
    for (const tag of options) field('custom').append(new Option(tag, tag));
    field('custom').value = options.includes(value) ? value : '';
  }

  function storeRecords(records) {
    localStorage.setItem(readerKey, JSON.stringify([...records]));
    reading = records;
    updateCustomTags();
  }

  function node(tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
  }

  function sourceUrl(value) {
    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
    } catch {
      return '';
    }
  }

  function savedKey(id, [title, authors, source]) {
    return [id, source || title, source ? '' : authors].join('\n');
  }

  async function loadJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Unable to load proceedings');
    return response.json();
  }

  function loadFacets() {
    facetsRequest ??= loadJson(root.dataset.facets).catch(error => {
      facetsRequest = undefined;
      throw error;
    });
    return facetsRequest;
  }

  function loadEdition(edition, withAbstracts = false) {
    const base = withAbstracts ? root.dataset.papersBase : root.dataset.publicBase;
    const url = base + encodeURIComponent(edition.id) + '.json';
    const pool = withAbstracts ? abstractCache : cache;
    if (pool.has(url)) {
      const cached = pool.get(url);
      pool.delete(url);
      pool.set(url, cached);
      return cached;
    }
    const promise = loadJson(url).then(data => {
      if (data.edition !== edition.id || !Array.isArray(data.papers) || data.papers.length !== edition.count) {
        throw new Error('Inconsistent archive');
      }
      return data.papers;
    }).catch(error => {
      if (pool.get(url) === promise) pool.delete(url);
      throw error;
    });
    pool.set(url, promise);
    if (withAbstracts && pool.size > 6) pool.delete(pool.keys().next().value);
    return promise;
  }

  function renderTags() {
    selectedTags.replaceChildren();
    for (const id of tags) {
      const button = node('button', tagNames.get(id) + ' ×');
      button.type = 'button';
      button.setAttribute('aria-label', copy.remove_tag + ' · ' + tagNames.get(id));
      button.addEventListener('click', () => {
        tags.delete(id);
        apply();
        field('tag').focus();
      });
      selectedTags.append(button);
    }
  }

  function updateControls() {
    for (const option of options) {
      option.hidden = Boolean((field('year').value && option.dataset.year !== field('year').value)
        || (field('series').value && option.dataset.series !== field('series').value));
      option.disabled = option.hidden;
    }
    if (field('edition').selectedOptions[0]?.disabled) field('edition').value = '';
    root.querySelector('label[for="conference-papers-query"]').textContent = local && (field('edition').value || field('abstracts').checked)
      ? copy.search_local : copy.search;
    root.querySelector('[data-reading-hint]').hidden = field('reading').value !== 'saved';
    root.querySelector('[data-paper-reset]').hidden = !field('custom').value && !params.some(name => readParam(name));
    renderTags();
  }

  function readParam(name) {
    if (name === 'topic') return Array.from(tags).join(',');
    const control = field(name);
    return control.type === 'checkbox' && !control.checked ? '' : control.value.trim();
  }

  function syncForm(search) {
    form.reset();
    const input = new URLSearchParams(search);
    for (const name of params) {
      const value = input.get(name) || '';
      if (name === 'topic') tags = new Set(value.split(',').filter(id => tagNames.has(id)));
      else if (field(name).type === 'checkbox') field(name).checked = field(name).value === value;
      else field(name).value = value;
    }
    // Preserve the full bibliographic catalogue on existing single-edition links.
    if (input.has('edition') && !input.has('include') && !input.has('theme') && !input.has('topic')) {
      field('include').checked = true;
    }
    if (['evidence','ccf','scope','theme','topic','include','progress'].some(name => input.get(name))) {
      root.querySelector('[data-paper-extra]').open = true;
    }
    updateControls();
  }

  function apply(push = false) {
    clearTimeout(timer);
    updateControls();
    const url = new URL(location.href);
    for (const name of params) {
      const value = readParam(name);
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    // An explicit choice to omit non-research rows survives a reload of a legacy edition link.
    if (field('edition').value && !field('include').checked) url.searchParams.set('include', 'research');
    url.hash = 'view-papers';
    if (url.href !== location.href) history[push ? 'pushState' : 'replaceState'](history.state, '', url);
    root.dispatchEvent(new CustomEvent('conference:view', { bubbles: true }));
    startSearch();
  }

  function toggleSaved(button, key) {
    const records = readRecords();
    const record = records.get(key) || blank();
    record.saved = !record.saved;
    records.set(key, record);
    try {
      storeRecords(records);
      if (field('reading').value === 'saved') startSearch();
      else savedButton(button, key);
    } catch {
      status.textContent = copy.unsaved;
    }
  }

  function savedButton(button, key) {
    const marked = reading.get(key)?.saved || false;
    button.type = 'button';
    button.className = 'paper-save';
    button.setAttribute('aria-pressed', String(marked));
    button.textContent = marked ? copy.remove : copy.save;
  }

  function readingEditor(key) {
    const detail = document.createElement('details');
    detail.className = 'paper-reading-editor';
    detail.append(node('summary', copy.annotation));
    const editor = document.createElement('form');
    const progress = document.createElement('select');
    for (const state of states) progress.append(new Option(copy[state], state));
    const notes = document.createElement('textarea');
    notes.rows = 3;
    notes.maxLength = 10000;
    const custom = document.createElement('input');
    custom.type = 'text';
    custom.maxLength = 2000;
    for (const [control, label] of [[progress, copy.progress], [notes, copy.notes], [custom, copy.custom_tags]]) {
      const wrapper = node('label', label);
      wrapper.append(control);
      editor.append(wrapper);
    }
    const submit = node('button', copy.save_annotation);
    const feedback = node('span', '');
    feedback.setAttribute('role', 'status');
    editor.append(submit, feedback);
    detail.append(editor);
    detail.addEventListener('toggle', () => {
      if (!detail.open) return;
      const record = reading.get(key) || blank();
      progress.value = record.progress;
      notes.value = record.notes;
      custom.value = record.tags.join(', ');
      feedback.textContent = '';
    });
    editor.addEventListener('submit', event => {
      event.preventDefault();
      const userTags = [...new Set(custom.value.split(/[,，]/).map(tag => tag.trim()).filter(Boolean))];
      if (userTags.length > 24 || userTags.some(tag => tag.length > 80)) {
        feedback.textContent = copy.tags_limit;
        return;
      }
      try {
        const records = readRecords();
        records.set(key, { saved: records.get(key)?.saved || false, progress: progress.value,
          notes: notes.value, tags: userTags });
        const filtered = field('progress').value || field('custom').value;
        storeRecords(records);
        feedback.textContent = copy.note_saved;
        if (filtered) startSearch();
      } catch { feedback.textContent = copy.unsaved; }
    });
    return detail;
  }

  function paperRow(edition, paper) {
    const [title, authors, source, abstract, archivalStatus] = paper;
    const row = document.createElement('li');
    const byline = node('span', edition.title + (edition.rank ? ' · CCF ' + edition.rank : ''));
    byline.className = 'conference-paper-edition';
    const heading = node('h3', title);
    heading.className = 'conference-paper-title';
    if (['retracted', 'nonresearch'].includes(archivalStatus)) {
      const badge = node('span', labels[archivalStatus]);
      badge.className = 'conference-paper-badge';
      heading.append(' ', badge);
    }
    row.append(byline, heading);
    const url = sourceUrl(source);
    const authorUrl = url || sourceUrl(edition.authorCatalog);
    if (authors) {
      const line = node('p', authorUrl ? '' : authors);
      line.className = 'conference-paper-authors';
      if (authorUrl) {
        const author = node('a', authors);
        author.href = authorUrl;
        author.dataset.authorSource = url ? 'paper' : 'edition';
        author.title = url ? labels.author_link : labels.author_catalog_link;
        line.append(author);
      }
      row.append(line);
    }
    const actions = document.createElement('div');
    actions.className = 'paper-row-actions';
    if (url) {
      const link = node('a', labels.paper_link);
      link.href = url;
      link.className = 'conference-paper-source';
      link.setAttribute('aria-label', labels.paper_link + ' · ' + title);
      actions.append(link);
    }
    const key = savedKey(edition.id, paper);
    const button = document.createElement('button');
    savedButton(button, key);
    button.addEventListener('click', () => toggleSaved(button, key));
    actions.append(button);
    row.append(actions);
    if (abstract) {
      const detail = document.createElement('details');
      detail.className = 'conference-paper-abstract';
      detail.append(node('summary', labels.abstract), node('p', abstract));
      row.append(detail);
    }
    row.append(readingEditor(key));
    return row;
  }

  function loading() {
    list.replaceChildren();
    list.setAttribute('aria-busy', 'true');
    status.textContent = copy.loading;
    retry.hidden = true;
    for (const { nav } of paginations) nav.hidden = true;
  }

  function failure() {
    list.removeAttribute('aria-busy');
    status.textContent = copy.unavailable;
    retry.hidden = false;
  }

  async function renderPage() {
    const turn = ++paging;
    const first = (page - 1) * pageSize;
    const last = Math.min(first + pageSize, total);
    const pages = Math.ceil(total / pageSize);
    const wanted = [];
    let offset = 0;
    for (const { edition, indices } of matches) {
      const stop = Math.min(indices.length, last - offset);
      for (let i = Math.max(0, first - offset); i < stop; i++) wanted.push([edition, indices[i]]);
      offset += indices.length;
      if (offset >= last) break;
    }
    try {
      const rows = await Promise.all(wanted.map(async ([edition, i]) => {
        const records = await loadEdition(edition, local);
        return paperRow(edition, records[i]);
      }));
      if (turn !== paging) return;
      list.start = first + 1;
      list.replaceChildren(...rows);
      list.removeAttribute('aria-busy');
      status.textContent = total ? format(labels.results, { first: first + 1, last, total })
        : field('reading').value === 'saved' && ![...reading.values()].some(record => record.saved) ? copy.empty_saved : labels.empty;
      for (const { nav, previous, next, label } of paginations) {
        nav.hidden = pages <= 1;
        previous.disabled = page <= 1;
        next.disabled = page >= pages;
        label.textContent = pages ? format(labels.page, { page, pages }) : '';
      }
    } catch {
      if (turn === paging) failure();
    }
  }

  function* matchingIndices(count, index, positive, omitExcluded) {
    if (!index) throw new Error('Missing classification data');
    const bitsets = positive.map(key => atob(index[key] || ''));
    if (bitsets.some(bits => !bits.length)) return;
    const excluded = omitExcluded ? atob(index.excluded || '') : '';
    for (let i = 0; i < count; i++) {
      const offset = i >> 3;
      const mask = 1 << (i & 7);
      if (!(excluded.charCodeAt(offset) & mask) && bitsets.every(bits => bits.charCodeAt(offset) & mask)) yield i;
    }
  }

  async function startSearch() {
    lastSearch = location.search;
    const turn = ++generation;
    ++paging;
    loading();
    const values = Object.fromEntries(params.map(name => [name, readParam(name)]));
    const queryTags = [];
    const text = values.q.replace(/[\u3400-\u9fff]+/g, word => {
      if (!Object.hasOwn(topicWords, word)) return word;
      queryTags.push(topicWords[word]);
      return ' ';
    });
    const terms = normalize(text).split(' ').filter(Boolean);
    const savedOnly = values.reading === 'saved';
    const custom = field('custom').value;
    const personal = Boolean(savedOnly || custom || values.progress);
    const knownEditions = new Set([...reading].filter(([, item]) =>
      (!savedOnly || item.saved) && (!custom || item.tags.includes(custom))
      && (!values.progress || item.progress === values.progress)).map(([key]) => key.split('\n')[0]));
    const mustHaveRecord = savedOnly || custom || (values.progress && values.progress !== 'unread');
    const targets = [...editions.values()].filter(edition =>
      (!values.edition || values.edition === edition.id) && (!values.series || values.series === edition.series)
      && (!values.year || values.year === edition.year) && (!values.ccf || values.ccf === edition.rank)
      && (!mustHaveRecord || knownEditions.has(edition.id)));
    const positive = [...tags, ...queryTags, values.evidence, values.theme, values.scope && 'scope_medical'].filter(Boolean);
    const found = new Array(targets.length);
    let cursor = 0;

    try {
      const facets = targets.length ? await loadFacets() : {};
      async function scan() {
        while (turn === generation && cursor < targets.length) {
          const pos = cursor++;
          const edition = targets[pos];
          const gated = matchingIndices(edition.count, facets[edition.id], positive, !values.include);
          let indices = Array.from(gated);
          if (indices.length && (personal || terms.length)) {
            const withAbstracts = local && terms.length > 0 && Boolean(values.edition || values.abstracts);
            const rows = await loadEdition(edition, withAbstracts);
            indices = indices.filter(i => {
              const [title, authors, , abstract] = rows[i];
              if (personal) {
                const item = reading.get(savedKey(edition.id, rows[i]));
                if (savedOnly && !item?.saved) return false;
                if (custom && !item?.tags.includes(custom)) return false;
                if (values.progress && (item?.progress || 'unread') !== values.progress) return false;
              }
              if (!terms.length) return true;
              const text = normalize([title, authors, withAbstracts && abstract].filter(Boolean).join(' '));
              return terms.every(term => text.includes(term));
            });
          }
          found[pos] = { edition, indices };
        }
      }
      await Promise.all(Array.from({ length: Math.min(4, targets.length) }, scan));
      if (turn !== generation) return;
      matches = found;
      total = found.reduce((sum, item) => sum + item.indices.length, 0);
      page = 1;
      await renderPage();
    } catch {
      if (turn === generation) failure();
    }
  }

  form.addEventListener('submit', event => { event.preventDefault(); apply(); });
  form.addEventListener('change', event => {
    if (event.target === field('q')) return;
    if (event.target === field('tag')) {
      if (field('tag').value) tags.add(field('tag').value);
      field('tag').value = '';
    }
    apply();
  });
  // Single-edition filtering remains live. Cross-conference text search is explicitly submitted.
  field('q').addEventListener('input', event => {
    clearTimeout(timer);
    if (!event.isComposing && field('edition').value) timer = setTimeout(apply, 260);
  });
  field('q').addEventListener('compositionend', () => {
    if (field('edition').value) { clearTimeout(timer); timer = setTimeout(apply, 260); }
  });
  root.querySelector('[data-paper-reset]').addEventListener('click', () => { syncForm(''); apply(); });
  retry.addEventListener('click', startSearch);
  for (const controls of paginations) {
    for (const [button, step] of [[controls.previous, -1], [controls.next, 1]]) {
      button.addEventListener('click', async () => {
        page = Math.max(1, Math.min(Math.ceil(total / pageSize), page + step));
        await renderPage();
        const top = paginations[0];
        const focus = step === 1 && !top.next.disabled ? top.next : top.previous.disabled ? top.next : top.previous;
        focus.focus({ preventScroll: true });
        if (controls !== top) top.nav.scrollIntoView({ block: 'start' });
      });
    }
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('[data-open-papers]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!editions.has(link.dataset.openPapers)) return;
    event.preventDefault();
    syncForm('?edition=' + encodeURIComponent(link.dataset.openPapers));
    apply(true);
    root.querySelector('h2').focus({ preventScroll: true });
    root.scrollIntoView({ block: 'start' });
  });

  function restore() {
    if (root.hidden || lastSearch === location.search) return;
    syncForm(location.search);
    startSearch();
  }

  window.addEventListener('popstate', () => queueMicrotask(restore));
  window.addEventListener('hashchange', () => queueMicrotask(restore));
  root.closest('[data-conference-tracker]').addEventListener('conference:view', () => queueMicrotask(restore));
  window.addEventListener('storage', event => {
    if (event.key !== readerKey && event.key !== storageKey && event.key !== null) return;
    reading = readRecords();
    updateCustomTags();
    if (!root.hidden) startSearch();
  });
  new MutationObserver(restore).observe(root, { attributes: true, attributeFilter: ['hidden'] });
  const backup = root.querySelector('[data-paper-backup]');
  const fileInput = backup.querySelector('[data-backup-file]');
  const backupStatus = backup.querySelector('[data-backup-status]');
  backup.querySelector('[data-backup-export]').addEventListener('click', () => {
    const payload = { format: 'ccf-paper-reading-v1', records: [...readRecords()] };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ccf-reading-' + new Date().toISOString().slice(0, 10) + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  backup.querySelector('[data-backup-import]').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    if (!file) return;
    try {
      if (file.size > 12 * 1024 * 1024) throw new Error('Backup too large');
      const data = JSON.parse(await file.text());
      if (data.format !== 'ccf-paper-reading-v1') throw new Error('Unknown backup');
      const imported = validateRecords(data.records);
      const records = readRecords();
      for (const [key, entry] of imported) {
        const previous = records.get(key);
        if (!previous) { records.set(key, entry); continue; }
        const mergedTags = [...new Set([...previous.tags, ...entry.tags])];
        // Validate the complete merge before writing anything.
        if (mergedTags.length > 24) throw new Error('Too many tags');
        records.set(key, { saved: previous.saved || entry.saved,
          progress: previous.progress,
          notes: previous.notes || entry.notes, tags: mergedTags });
      }
      try {
        storeRecords(records);
        backupStatus.textContent = copy.imported;
        startSearch();
      } catch { backupStatus.textContent = copy.unsaved; }
    } catch { backupStatus.textContent = copy.invalid; }
    fileInput.value = '';
  });
  backup.hidden = false;
  updateCustomTags();
  form.hidden = false;
  if (document.readyState === 'complete') restore();
  else window.addEventListener('DOMContentLoaded', restore, { once: true });
})();
