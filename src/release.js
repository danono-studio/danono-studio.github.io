// 把 GitHub 的發版資料轉成網站要用的格式。任何一項不對就丟錯誤，讓呼叫端保留舊資料。

// 更新紀錄用的一句話：優先取繁中段落的條目標題，沒有就取第一段中文
function summarize(body) {
  const lines = String(body || '').replace(/\r/g, '').split('\n');
  const heading = l => /^\s*(#{1,6}\s+\S|\*\*(English|繁體中文|简体中文)\*\*\s*$)/.test(l);
  const plain = s => s.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`]/g, '').trim();

  const start = lines.findIndex(l => heading(l) && l.includes('繁體中文'));
  let section = lines;
  if (start >= 0) {
    const rest = lines.slice(start + 1);
    const level = l => (/^\s*(#+)/.exec(l) || [])[1]?.length;
    const top = level(lines[start]);
    const end = rest.findIndex(l => heading(l) && (/English|简体中文/.test(l) || (top && level(l) <= top)));
    section = end < 0 ? rest : rest.slice(0, end);
  }

  const titles = section
    .map(l => l.match(/^\s*[-*]\s+\*\*(.+?)\*\*/))
    .filter(Boolean)
    .map(m => plain(m[1]).replace(/[：:]\s*$/, ''))
    .filter(t => /[一-鿿]/.test(t));
  if (titles.length) {
    const head = titles.slice(0, 3).join('、');
    return titles.length > 3 ? `${head}等 ${titles.length} 項更新。` : `${head}。`;
  }

  const first = section.map(l => l.trim()).find(l => l && !/^([#\-*>|`]|SHA-256)/.test(l) && /[一-鿿]/.test(l));
  if (!first) return '完整內容見發佈頁。';
  const text = plain(first);
  return text.length > 70 ? text.slice(0, 69) + '…' : text;
}

// Releases 的時間是 UTC，網站顯示台灣日期
const taipeiDate = iso => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date(iso));

function toRelease(app, json) {
  const tag = json && json.tag_name;
  if (!/^v?\d+(\.\d+)*$/.test(tag || '')) throw new Error(`版本標籤看不懂：${tag}`);
  if (!Number.isFinite(Date.parse(json.published_at || ''))) throw new Error(`${tag} 沒有發佈時間`);
  const files = app.files.map(f => {
    const found = (json.assets || []).filter(x => f.match.test(x.name));
    if (found.length !== 1) throw new Error(`${tag} 的「${f.label}」應該有 1 個檔案，找到 ${found.length} 個`);
    const [asset] = found;
    if (f.match.exec(asset.name)[1] !== tag.replace(/^v/, '')) throw new Error(`${asset.name} 的版本和標籤 ${tag} 不一致`);
    const sha = /^sha256:([0-9a-f]{64})$/.exec(asset.digest || '');
    if (!sha) throw new Error(`${asset.name} 沒有 SHA-256`);
    if (!(asset.size > 0)) throw new Error(`${asset.name} 大小是 0`);
    return { name: asset.name, size: asset.size, sha: sha[1] };
  });
  return { tag, version: tag.replace(/^v/, ''), date: taipeiDate(json.published_at), changes: summarize(json.body), files };
}

// 一款失敗不影響其他款，失敗的沿用上一次的資料
async function refresh(apps, previous, getLatest) {
  const data = {}, failed = [];
  for (const app of apps) {
    try {
      data[app.slug] = toRelease(app, await getLatest(app.repo));
    } catch (e) {
      failed.push(`${app.name}：${e.message}`);
      if (previous[app.slug]) data[app.slug] = previous[app.slug];
    }
  }
  return { data, failed };
}

module.exports = { summarize, toRelease, refresh };
