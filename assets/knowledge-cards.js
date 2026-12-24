import {downloadNote, downloadVault, downloadOutline} from './knowledge-export.js';

const root = document.querySelector('[data-knowledge]');
const en = document.documentElement.lang === 'en';
const language = document.querySelector('[data-set-language]');
const baseTitle = document.title;
const get = selector => root.querySelector(selector);
const all = selector => [...root.querySelectorAll(selector)];
const topics = all('[data-topic]');
const modes = all('[data-mode]');
const sections = get('[data-section]');
const query = get('[data-filter]');
const summary = get('[data-summary]');
const status = get('.kn-status');
const grid = get('.kn-grid');
const cards = all('[data-card]');
const byId = new Map(cards.map(card => [card.dataset.card, card]));
const topicKeys = new Set(topics.map(a => a.dataset.topic));
const normalize = text => text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
const index = new Map(cards.map(card => [card, normalize([
  card.dataset.card, card.dataset.field, card.querySelector('.kn-argument').textContent,
  ...[...card.querySelectorAll('.kn-sources a')].map(a => a.href),
].join(' '))]));
const archive = get('#articles');
const list = get('[data-notes]');
const articles = [...list.children];
const resources = all('[data-resources]');
const byURL = new Map(articles.map(row => [row.dataset.note, row]));
const routes = new Map(all('[data-route]').map(aside => {
  const rows = aside.dataset.order.split(' ').map(id => byURL.get('/knowledge/eit/' + id + '/')).filter(Boolean);
  return [aside.dataset.route, { aside, rows }];
}));
const selectionKey = 'knowledge-outline-v1';
const commentKey = id => 'knowledge-comment-v1-' + id;
const comments = new Map();
let chosen = [];
let current = null;
let mode = 'cards';
let temporary = false;
const title = card => card.querySelector('.kn-title').textContent;

function restoreSelection() {
  try {
    const saved = JSON.parse(localStorage.getItem(selectionKey) || '[]');
    chosen = Array.isArray(saved) ? [...new Set(saved.filter(id => byId.has(id)))] : [];
  } catch { temporary = true; }
}

function showPins() {
  get('[data-selected]').textContent = chosen.length;
  get('[data-outline-md]').disabled = !chosen.length;
  for (const card of cards) {
    const active = chosen.includes(card.dataset.card);
    const button = card.querySelector('[data-pin]');
    const label = active ? (en ? 'Remove from outline' : '移出写作清单') : (en ? 'Add to outline' : '加入写作清单');
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', label + ' · ' + title(card));
    button.title = label;
    button.querySelector('span').textContent = label;
    button.hidden = false;
  }
}
function saveSelection() {
  try { localStorage.setItem(selectionKey, JSON.stringify(chosen)); }
  catch { temporary = true; }
  showPins();
  if (mode === 'outline' && !current) render();
  if (temporary) status.textContent = en ? 'Browser storage unavailable. Export before leaving.' : '浏览器存储不可用，请在离开本页前导出清单。';
}

function renderOutline() {
  const placed = chosen.map(id => byId.get(id));
  for (const [i, card] of placed.entries()) {
    const id = card.dataset.card;
    const comment = document.createElement('textarea');
    comment.className = 'kn-comment';
    comment.rows = 2;
    comment.placeholder = en ? 'What will this note support in your paper?' : '我的批注 · 这条证据要支持论文中的哪个判断？';
    comment.setAttribute('aria-label', (en ? 'Comment on ' : '我的批注 · ') + title(card));
    if (!comments.has(id)) {
      try { comments.set(id, localStorage.getItem(commentKey(id)) || ''); }
      catch { temporary = true; }
    }
    comment.value = comments.get(id) || '';
    comment.addEventListener('input', () => {
      comments.set(id, comment.value);
      try {
        if (comment.value) localStorage.setItem(commentKey(id), comment.value);
        else localStorage.removeItem(commentKey(id));
      } catch {
        status.textContent = en ? 'Comment not saved. Export before leaving.' : '批注未保存，请在离开本页前导出。';
      }
    });
    card.querySelector('.kn-bottom').before(comment);
    const controls = document.createElement('div');
    controls.className = 'kn-move';
    for (const step of [-1, 1]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = step < 0 ? '↑' : '↓';
      const label = step < 0 ? (en ? 'Move up' : '上移') : (en ? 'Move down' : '下移');
      button.setAttribute('aria-label', label + ' · ' + title(card));
      button.disabled = !placed[i + step];
      button.dataset.step = step;
      controls.append(button);
    }
    card.append(controls);
  }
  grid.replaceChildren(...placed, ...cards.filter(card => !chosen.includes(card.dataset.card)));
}
function active(link, on) {
  if (on) link.setAttribute('aria-current', 'page');
  else link.removeAttribute('aria-current');
}
function renderArchive(topic, route) {
  get('.reading-routes').hidden = topic !== 'eit' || !routes.size;
  for (const link of all('[data-path]')) active(link, link.dataset.path === (route?.aside.dataset.route || ''));
  for (const item of routes.values()) item.aside.hidden = route !== item;
  const rows = route ? route.rows : articles.filter(row => !topic || row.dataset.category === topic);
  list.classList.toggle('reading-steps', !!route);
  list.replaceChildren(...rows);
  list.parentElement.hidden = !rows.length;
  get('#knowledge-list-title').textContent = route ? route.aside.dataset.question :
    (topics.find(a => a.dataset.topic === topic)?.dataset.title || (en ? 'Latest articles' : '最新专题'));
  for (const section of resources) section.hidden = !!topic && section.dataset.resources !== topic;
}

function render() {
  const url = new URL(location.href);
  const params = url.searchParams;
  const route = routes.get(params.get('path'));
  const topic = route ? 'eit' : (topicKeys.has(params.get('topic')) ? params.get('topic') : '');
  mode = route || params.get('view') === 'articles' ? 'articles' : params.get('view') === 'outline' ? 'outline' : 'cards';
  current = url.hash.startsWith('#note-') ? byId.get(url.hash.slice(6)) : null;
  const focused = !!current;
  const showingArchive = !focused && mode === 'articles';
  const outline = !focused && mode === 'outline';
  const browsing = !focused && mode === 'cards';
  document.title = current ? title(current) + ' · ' + baseTitle : baseTitle;
  root.classList.toggle('kn-detail', focused);
  root.classList.toggle('kn-arrange', outline);
  root.classList.add('kn-ready');
  if (language) {
    language.search = url.search;
    language.hash = url.hash;
  }
  for (const a of modes) {
    const target = new URL(location.pathname, location.origin);
    if (a.dataset.mode !== 'cards') target.searchParams.set('view', a.dataset.mode);
    if (a.dataset.mode !== 'outline' && topic && !focused) target.searchParams.set('topic', topic);
    a.href = target;
    a.hidden = false;
    active(a, a.dataset.mode === (focused ? 'cards' : mode));
  }
  for (const a of topics) {
    const target = new URL(location.pathname, location.origin);
    const key = a.dataset.topic;
    if (showingArchive) target.searchParams.set('view', 'articles');
    if (key) target.searchParams.set('topic', key);
    if (browsing) for (const filter of ['q', 'section']) {
      if (params.get(filter)) target.searchParams.set(filter, params.get(filter));
    }
    a.href = target;
    const noteCount = cards.filter(c => !key || c.dataset.field === key).length;
    const articleCount = articles.filter(c => !key || c.dataset.category === key).length;
    const projectCount = resources.filter(s => !key || s.dataset.resources === key)
      .reduce((sum, s) => sum + s.querySelectorAll('li').length, 0);
    a.querySelector('small').textContent = showingArchive ? articleCount + projectCount : noteCount;
    active(a, topic === key);
  }
  get('.kn-toolbar').hidden = focused || outline;
  get('.kn-tools').hidden = !browsing;
  get('.kn-info').hidden = !browsing;
  get('.kn-outline').hidden = !outline;
  get('.kn-return').hidden = !focused;
  get('#cards').hidden = showingArchive;
  archive.hidden = !showingArchive;
  status.textContent = '';
  if (showingArchive) {
    renderArchive(topic, route);
    return;
  }
  query.value = params.get('q') || '';
  sections.value = params.get('section') || '';
  if (sections.selectedIndex < 0) sections.selectedIndex = 0;
  const terms = normalize(query.value).split(' ');
  for (const controls of all('.kn-move, .kn-comment')) controls.remove();
  if (outline) renderOutline();
  else if (grid.hasAttribute('data-reordered')) grid.replaceChildren(...cards);
  grid.toggleAttribute('data-reordered', outline);
  let count = 0;
  for (const card of cards) {
    const show = focused ? card === current : outline ? chosen.includes(card.dataset.card) :
      (!topic || topic === card.dataset.field) && (!sections.value || sections.value === card.dataset.use) &&
      terms.every(term => index.get(card).includes(term));
    card.hidden = !show;
    card.classList.toggle('is-open', card === current);
    card.querySelector('.kn-actions').hidden = card !== current;
    if (show) count++;
  }
  get('.kn-empty').hidden = count !== 0;
  get('.kn-empty p').textContent = outline ? (en ? 'No cards in the outline yet.' : '写作清单里还没有卡片。') :
    (en ? 'No matching cards. Try a different term or section.' : '没有匹配的卡片，试试其他关键词或章节。');
  summary.textContent = en ? count + (count === 1 ? ' card' : ' cards') + ' · Newest first' : count + ' 张卡片 · 最近更新优先';
  if (current) {
    get('[data-current]').textContent = current.querySelector('time').textContent;
    url.hash = '';
    get('[data-back]').href = url;
    get('[data-back]').textContent = mode === 'outline' ? (en ? '← Back to outline' : '← 返回写作清单') :
      (en ? '← Back to cards' : '← 返回卡片列表');
  }
}
function navigate(url, returnToList = false) {
  const scroll = current ? history.state?.cardScroll : window.scrollY;
  const next = url.hash.startsWith('#note-') ? { cardScroll: scroll } : {};
  if (url.href !== location.href) history.pushState(next, '', url);
  render();
  if (current) {
    get('.kn-return').scrollIntoView({block:'start'});
    current.querySelector('.kn-title').focus({preventScroll:true});
  } else if (returnToList) {
    window.scrollTo(0, scroll ?? 0);
  }
}
function applyFilters() {
  const url = new URL(location.href);
  url.hash = '';
  for (const [key, value] of [['q', query.value], ['section', sections.value]]) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(history.state, '', url);
  render();
}
query.addEventListener('input', applyFilters);
sections.addEventListener('change', applyFilters);
root.addEventListener('click', async event => {
  const link = event.target.closest('a');
  if (link && !event.button && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey &&
      link.matches('[data-mode], [data-topic], [data-path], [data-back], [data-link], .kn-title, .kn-index-link, .kn-empty a')) {
    event.preventDefault();
    const back = link.matches('[data-back], .kn-index-link');
    navigate(new URL(back ? get('[data-back]').href : link.href), back);
    return;
  }
  const button = event.target.closest('button');
  if (!button) return;
  const card = button.closest('[data-card]');
  if (button.hasAttribute('data-pin')) {
    const id = card.dataset.card;
    if (chosen.includes(id)) chosen = chosen.filter(key => key !== id);
    else chosen.push(id);
    saveSelection();
  } else if (button.hasAttribute('data-step')) {
    const i = chosen.indexOf(card.dataset.card);
    const j = i + Number(button.dataset.step);
    if (i < 0 || !chosen[j]) return;
    [chosen[i], chosen[j]] = [chosen[j], chosen[i]];
    saveSelection();
    card.querySelector('.kn-move button:enabled')?.focus();
  } else if (button.hasAttribute('data-copy-card')) {
    const address = location.origin + location.pathname + '#' + current.id;
    try {
      await navigator.clipboard.writeText(address);
      status.textContent = en ? 'Link copied.' : '已复制卡片链接。';
    } catch { status.textContent = address; }
  } else if (button.hasAttribute('data-vault')) downloadVault(cards);
  else if (button.hasAttribute('data-md')) downloadNote(current);
  else if (button.hasAttribute('data-outline-md')) downloadOutline(chosen.map(id => byId.get(id)));
});
window.addEventListener('storage', event => {
  if (event.key !== selectionKey) return;
  restoreSelection();
  showPins();
  if (mode === 'outline' && !current) render();
});
window.addEventListener('popstate', render);
window.addEventListener('hashchange', render);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && current) navigate(new URL(get('[data-back]').href), true);
});
restoreSelection();
showPins();
render();
if (current) get('.kn-return').scrollIntoView({block: 'start'});
