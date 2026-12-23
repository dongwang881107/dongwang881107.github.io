(() => {
  const main = document.querySelector('#main-content');
  const source = document.querySelector('#entity-link-data');
  if (!main || !source) return;

  const data = JSON.parse(source.textContent);
  const english = document.documentElement.lang === 'en';
  const paper = main.querySelector('[data-entity-paper]');
  const reader = ['home', 'cv', 'publications', 'group'].includes(main.dataset.entitySection);
  const records = [...data.institutions];
  if (reader) records.push(...data.people);
  if (main.dataset.entityPath.endsWith('/knowledge/eit/held-out-voltage-and-wrong-priors/')) {
    records.push(...data.knowledge_eit);
  }
  const authors = paper && data.paper_authors[paper.dataset.entityPaper];
  if (authors) {
    records.push(...authors.map(record => record.url ? record : {
      ...record,
      url: paper.dataset.entityPaperUrl,
      source: 'paper',
    }));
  }

  const links = new Map();
  for (const record of records) {
    const url = english && record.url_en ? record.url_en : record.url;
    if (!/^https?:\/\//i.test(url)) continue;
    for (const name of record.names) links.set(name, { url, source: record.source });
  }
  if (!links.size) return;
  const names = [...links.keys()].sort((a, b) => b.length - a.length);
  const escaped = names.map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(escaped.join('|'), 'gu');
  const wordPart = /[\p{Script=Latin}\p{M}\p{N}_]/u;
  const excluded = 'a, button, code, pre, math, svg, input, option, select, script, style, textarea, [data-papers-list]';
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.data.trim() || node.parentElement.closest(excluded)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  for (const node of textNodes) {
    const text = node.data;
    let end = 0;
    const fragment = document.createDocumentFragment();
    for (const match of text.matchAll(pattern)) {
      const name = match[0];
      const start = match.index;
      const next = start + name.length;
      if (wordPart.test(name[0]) && wordPart.test(text[start - 1] || '')) continue;
      if (wordPart.test(name.at(-1)) && wordPart.test(text[next] || '')) continue;
      const entry = links.get(name);
      const anchor = document.createElement('a');
      anchor.href = entry.url;
      anchor.textContent = name;
      if (entry.source === 'paper') {
        anchor.title = english ? 'Author information in the paper' : '在论文原文中查看作者信息';
      }
      fragment.append(text.slice(end, start), anchor);
      end = next;
    }
    if (end) {
      fragment.append(text.slice(end));
      node.replaceWith(fragment);
    }
  }
})();
