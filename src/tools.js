(() => {
  const guide = document.querySelector('.guide');
  if (!guide) return;
  const files = JSON.parse(guide.dataset.files);
  const params = new URLSearchParams(location.search);
  guide.querySelector('.dismiss').onclick = () => guide.close();
  guide.querySelector('.manual').onclick = () => guide.close();
  guide.onclick = e => { if (e.target === guide) {
    const r = guide.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) guide.close();
  }};
  // 原生下載連結保留瀏覽器預設行為。
  for (const link of document.querySelectorAll('main a[href]')) {
    const file = files.find(f => f.url === link.href);
    if (!file || !guide.showModal) continue;
    link.addEventListener('click', () => {
      guide.querySelector('strong').textContent = file.title;
      guide.querySelector('code').textContent = file.name;
      guide.querySelector('li p').textContent = file.install;
      guide.querySelector('.retry').href = file.url;
      for (const verify of guide.querySelectorAll('.verifyLink')) {
        const url = new URL(verify.href);
        url.searchParams.set('file',file.name);
        verify.href = url.href;
      }
      guide.querySelector('.manual').href = new URL('../software/' + file.slug + '/index.html#install',
        guide.querySelector('.verifyLink').href).href;
      guide.showModal();
    });
  }

  const filters = document.querySelector('.filters');
  if (filters) {
    const select = filters.querySelector('select'), search = filters.querySelector('input');
    const entries = [...document.querySelectorAll('.timeline details')];
    function filter() {
      const term = search.value.trim().toLowerCase();
      let count = 0;
      for (const item of entries) {
        item.hidden = (!!select.value && item.dataset.app !== select.value) ||
          !item.textContent.toLowerCase().includes(term);
        if (!item.hidden) count++;
      }
      filters.querySelector('span').textContent = count ? count + ' 筆更新' : '找不到符合的版本';
    }
    filters.hidden = false;
    select.value = params.get('app') || '';
    if (!select.value) select.selectedIndex = 0;
    select.onchange = search.oninput = filter;
    filter();
  }

  const box = document.querySelector('.verify');
  if (!box) return;
  const select = box.querySelector('select'), input = box.querySelector('input');
  const drop = box.querySelector('.drop'), result = box.querySelector('output');
  if (files.some(f => f.name === params.get('file'))) select.value = params.get('file');
  const progress = document.createElement('progress');
  // Keep frequent percentage changes out of the live status message.
  const percent = document.createElement('span');
  percent.setAttribute('aria-hidden','true');
  progress.max = 100;
  progress.hidden = true;
  result.after(progress);
  let task = 0, reader;
  function reset() {
    task++;
    reader?.cancel().catch(() => {});
    reader = null;
    report('','');
    return task;
  }
  function report(state,text) {
    progress.hidden = state !== 'busy';
    result.className = state;
    result.textContent = text;
  }
  select.onchange = reset;
  function updateProgress(value) {
    progress.value = value;
    percent.textContent = ' ' + value + '%';
  }
  async function readFile(file,id) {
    const label = '正在讀取檔案…';
    progress.setAttribute('aria-label',label);
    report('busy',label);
    result.append(percent);
    updateProgress(0);
    if (typeof file.stream !== 'function') {
      const buffer = await file.arrayBuffer();
      if (id === task) updateProgress(100);
      return buffer;
    }
    const bytes = new Uint8Array(file.size);
    const streamReader = file.stream().getReader();
    reader = streamReader;
    let offset = 0;
    try {
      while (true) {
        const {done,value} = await streamReader.read();
        if (id !== task) return;
        if (done) break;
        bytes.set(value,offset);
        offset += value.length;
        const valueRead = Math.floor(offset / file.size * 100);
        if (valueRead !== progress.value) updateProgress(valueRead);
      }
      if (offset !== file.size) throw new Error('Incomplete file');
      return bytes;
    } finally {
      streamReader.releaseLock();
      if (reader === streamReader) reader = null;
    }
  }
  async function verify(list) {
    const id = reset();
    const file = list[0];
    if (!file || list.length !== 1) return report('bad','請一次選取一個檔案。');
    const candidates = files.filter(f => !select.value || f.name === select.value);
    const fail = '檢查碼未通過驗證，請勿執行。請核對版本與檔案，若仍不符請到 GitHub Issues 回報。';
    if (!candidates.some(f => f.size === file.size)) {
      return report('bad','檔案大小不符，未計算檢查碼。請勿執行，請確認版本或下載是否完整。');
    }
    try {
      const bytes = await readFile(file,id);
      if (id !== task) return;
      const hashing = '正在本機計算 SHA-256…';
      progress.removeAttribute('value');
      progress.setAttribute('aria-label',hashing);
      report('busy',hashing);
      const digest = await crypto.subtle.digest('SHA-256',bytes);
      if (id !== task) return;
      const sha = [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');
      const match = candidates.find(f => f.sha === sha && f.size === file.size);
      if (!match) return report('bad',fail + '\n實際 SHA-256：' + sha);
      report('ok','✓ 檢查碼相符\n' + match.title + '\n' + match.name +
        (file.name !== match.name ? '\n檔名與原檔不同，請再次確認來源。' : '') + '\nSHA-256：' + sha);
    } catch {
      if (id === task) report('bad','無法讀取檔案或瀏覽器不支援驗證。請改用軟體頁的 PowerShell 指令。');
    }
  }
  input.onchange = () => { verify(input.files); input.value = ''; };
  window.addEventListener('dragover',e=>e.preventDefault());
  window.addEventListener('drop',e=>e.preventDefault());
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = e => {
    e.preventDefault();
    drop.classList.remove('over');
    verify(e.dataTransfer.files);
  };
})();
