(() => {
  const prefix = 'dw.reading.';
  const store = {
    available: true,
    read(key) {
      try { return JSON.parse(localStorage.getItem(prefix + key)); }
      catch { return null; }
    },
    write(key, value) {
      try { localStorage.setItem(prefix + key, JSON.stringify(value)); return true; }
      catch { store.available = false; return false; }
    },
    list(key) {
      const value = store.read(key);
      return Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];
    },
    enabled: () => store.read('record') === true,
    enable: value => store.write('record', value),
  };
  try {
    localStorage.setItem(prefix + 'test', '1');
    localStorage.removeItem(prefix + 'test');
  } catch { store.available = false; }
  window.readingLibrary = store;
  const bar = document.querySelector('[data-reader]');
  if (!bar) return;
  const en = document.documentElement.lang === 'en';
  const key = bar.dataset.reader;
  const save = bar.querySelector('[data-save]');
  const message = bar.querySelector('output');
  const dialog = bar.querySelector('dialog');
  const link = new URL(document.querySelector('link[rel="canonical"]').href);
  const share = link.href;
  const input = bar.querySelector('input');
  function update() {
    const active = store.list('saved').includes(key);
    save.setAttribute('aria-pressed', String(active));
    save.textContent = active ? (en ? 'Saved' : '已收藏') : (en ? 'Save' : '收藏');
    save.disabled = !store.available;
    if (!store.available) message.textContent = en ? 'Local storage unavailable' : '本地存储不可用';
  }
  save.addEventListener('click', () => {
    const saved = store.list('saved');
    const remove = saved.includes(key);
    store.write('saved', remove ? saved.filter(id => id !== key) : [key, ...saved]);
    message.textContent = remove ? (en ? 'Removed' : '已取消收藏') : (en ? 'Saved on this browser' : '已保存在当前浏览器');
    update();
  });
  bar.querySelector('[data-copy]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(share);
      message.textContent = en ? 'Link copied' : '链接已复制';
    } catch {
      input.hidden = false;
      input.value = share;
      input.select();
      message.textContent = en ? 'Copy the selected address' : '请手动复制选中的网址';
    }
  });
  const qr = bar.querySelector('[data-qr]');
  qr.addEventListener('click', async () => {
    qr.disabled = true;
    try {
      if (!window.qrcode) await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.onload = resolve;
        script.onerror = reject;
        script.src = qr.dataset.qr;
        document.head.append(script);
      });
      const code = window.qrcode(0, 'M');
      code.addData(share);
      code.make();
      dialog.querySelector('img').src = code.createDataURL(6, 24);
      dialog.showModal();
    } catch { message.textContent = en ? 'QR unavailable. Copy the link instead.' : '二维码暂不可用，请复制链接。'; }
    finally { qr.disabled = false; }
  });
  if (store.enabled()) store.write('history', [key, ...store.list('history').filter(id => id !== key)].slice(0, 50));
  window.addEventListener('storage', update);
  window.addEventListener('pageshow', update);
  update();
  bar.hidden = false;
})();
