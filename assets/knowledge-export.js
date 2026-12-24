// Export from the same rendered notes used for reading. No server or account needed.
const en = document.documentElement.lang === 'en';
const canonical = document.querySelector('link[rel="canonical"]').href;
const text = (card, selector) => card.querySelector(selector).textContent.trim();
const page = location.origin + location.pathname;
const href = a => new URL(a.getAttribute('href'), a.hash.startsWith('#note-') ? page : canonical).href;
const filePrefix = en ? 'DW-en-' : 'DW-';
const file = card => filePrefix + card.dataset.card;
const link = card => page + '#' + card.id;
const title = card => text(card, '.kn-title');
const markdownLink = (name, url) => '[' + name.replace(/[\[\]]/g, '\\$&') + '](' + url + ')';

function contents(card, vault = false) {
  const lines = [
    [...card.querySelectorAll('.kn-meta > span, time')].map(el => el.textContent.trim()).join(' · '),
    text(card, '.kn-claim'),
  ];
  for (const key of ['.kn-evidence', '.kn-limit', '.kn-implication p']) {
    const p = card.querySelector(key);
    lines.push('**' + p.previousElementSibling.textContent + '**  \n' + p.textContent.trim());
  }
  const sources = [...card.querySelectorAll('.kn-sources a')].map(a =>
    '- ' + markdownLink(a.textContent.replace(' ↗', ''), href(a)));
  lines.push('**' + (en ? 'Sources' : '证据来源') + '**\n' + sources.join('\n'));
  // Obsidian builds its own backlinks. Writing them out as forward links would double the graph.
  for (const kind of vault ? ['out'] : ['out', 'in']) {
    const links = [...card.querySelectorAll('[data-' + kind + '] a')];
    if (!links.length) continue;
    const label = kind === 'out' ? (en ? 'Linked notes' : '引用卡片') : (en ? 'Backlinks' : '反向链接');
    lines.push('**' + label + '**\n' + links.map(a => {
      const name = text(a, 'strong');
      const target = vault ? '[[' + filePrefix + a.dataset.link + '|' + name + ']]' : markdownLink(name, href(a));
      return '- ' + target + ' — ' + text(a, '.kn-reason');
    }).join('\n'));
  }
  if (!vault || page === canonical) lines.push(markdownLink(en ? 'View note online' : '在线阅读', link(card)));
  return lines.join('\n\n') + '\n';
}

function download(name, data, type = 'text/markdown;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const trigger = document.createElement('a');
  trigger.download = name;
  trigger.href = url;
  document.body.append(trigger);
  trigger.click();
  trigger.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function note(card, vault) {
  const front = vault ? ['---', 'aliases: [' + JSON.stringify(title(card)) + ']',
    'topic: ' + card.dataset.field, 'section: ' + card.dataset.use, 'updated: ' + text(card, 'time'), '---', ''].join('\n') : '';
  return front + '# ' + title(card) + '\n\n' + contents(card, vault);
}
export function downloadNote(card) {
  download(file(card) + '.md', note(card, false));
}
export function downloadOutline(cards) {
  const list = cards.map((card, i) => {
    const comment = card.querySelector('.kn-comment').value.trim();
    const annotation = comment ? (en ? '**My comment**' : '**我的批注**') + '  \n' + comment + '\n\n' : '';
    return '## ' + (i + 1) + '. ' + title(card) + '\n\n' + annotation + contents(card);
  });
  download('DW-outline.md', '# ' + (en ? 'Manuscript outline' : '论文提纲') + '\n\n' + list.join('\n'));
}

// Small, uncompressed ZIP32. Little-endian headers and UTF-8 names. Markdown is never uploaded.
function archive(files) {
  const encoder = new TextEncoder();
  const parts = [], directory = [];
  let offset = 0;
  function header(size, signature) {
    const view = new DataView(new ArrayBuffer(size));
    view.setUint32(0, signature, true);
    return view;
  }
  for (const [path, content] of files) {
    const name = encoder.encode(path), data = encoder.encode(content);
    let crc = -1;
    for (const byte of data) {
      crc ^= byte;
      for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    const local = header(30, 0x04034b50);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x800, true);
    local.setUint16(12, 33, true); // 1980-01-01, deterministic archive time
    local.setUint32(14, ~crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true);
    const central = header(46, 0x02014b50);
    central.setUint16(4, 20, true);
    new Uint8Array(central.buffer, 6, 26).set(new Uint8Array(local.buffer, 4));
    central.setUint32(42, offset, true);
    parts.push(local, name, data);
    directory.push(central, name);
    offset += 30 + name.length + data.length;
  }
  const end = header(22, 0x06054b50);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, directory.reduce((sum, part) => sum + part.byteLength, 0), true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...directory, end]);
}
export function downloadVault(cards) {
  const paths = cards.map(card => [file(card) + '.md', note(card, true)]);
  download('DW-notes-' + (en ? 'en' : 'zh') + '.zip', archive(paths), 'application/zip');
}
