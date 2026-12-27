// 依 GitHub 分頁讀取公開版本。任一頁失敗即保留該軟體的原有快取。
const fs = require('node:fs');
const path = require('node:path');

async function historyFor(repo, getPage) {
  const versions = new Map();
  for (let page = 1; ; page++) {
    const rows = await getPage(repo, page);
    if (!Array.isArray(rows)) throw Error('無法讀取版本清單');
    for (const r of rows) {
      if (r.draft || !r.published_at) continue;
      if (!r.tag_name || !Number.isFinite(Date.parse(r.published_at))) throw Error('版本資料不完整');
      const downloads = (r.assets || []).filter(x => /\.(exe|zip)$/i.test(x.name))
        .reduce((n,x) => n + x.download_count,0);
      if (!Number.isSafeInteger(downloads) || downloads < 0) throw Error('無法讀取下載次數');
      versions.set(r.tag_name, { tag:r.tag_name, downloads, published:r.published_at, preview:!!r.prerelease, body:r.body || '' });
    }
    if (rows.length < 100) break;
  }
  if (!versions.size) throw Error('沒有公開版本');
  return [...versions.values()];
}

async function syncHistory(apps, getPage) {
  const file = path.join(__dirname,'history.json');
  const cache = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  let failed = 0;
  for (const a of apps) {
    try {
      const entries = await historyFor(a.repo, getPage);
      const checked = new Date().toISOString();
      cache[a.slug] = entries.map(entry => ({...entry,checked}));
      console.log(a.name, entries.length, entries[0].tag, entries.at(-1).tag);
    } catch (e) {
      console.warn(a.name, e.message, '保留上次的更新紀錄');
      failed++;
    }
  }
  fs.writeFileSync(file+'.tmp',JSON.stringify(cache,null,2)+'\n');
  fs.renameSync(file+'.tmp',file);
  return failed;
}
module.exports = { historyFor, syncHistory };
