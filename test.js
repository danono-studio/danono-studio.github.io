// 測試自動更新：node --test
const test = require('node:test');
const assert = require('node:assert');
const apps = require('./src/data.js');
const { summarize, toRelease, refresh } = require('./src/release.js');

const pc = apps.find(a => a.slug === 'pc-mate');
const sha = c => 'sha256:' + c.repeat(64);
const fake = (over = {}) => ({
  tag_name: 'v2.5',
  published_at: '2027-01-02T18:00:00Z',
  body: '### 繁體中文\n- **新功能甲**：說明\n\n### English\n- **Thing**: text',
  assets: [
    { name: 'PCMate_Setup_v2.5_x64.exe', size: 100, digest: sha('a') },
    { name: 'PCMate-v2.5-win-x64.zip', size: 200, digest: sha('b') },
  ],
  ...over,
});
const old = { 'pc-mate': { version: '2.4' } };

test('新版本會換掉版本、檔名和檢查碼，日期用台灣時間', () => {
  const r = toRelease(pc, fake());
  assert.equal(r.version, '2.5');
  assert.equal(r.date, '2027-01-03');
  assert.equal(r.changes, '新功能甲。');
  assert.deepEqual(r.files.map(f => f.name), ['PCMate_Setup_v2.5_x64.exe', 'PCMate-v2.5-win-x64.zip']);
  assert.equal(r.files[0].sha, 'a'.repeat(64));
});

for (const [name, getLatest] of [
  ['GitHub 連不上', async () => { throw new Error('GitHub 回應 503'); }],
  ['少了一個檔案', async () => fake({ assets: fake().assets.slice(0, 1) })],
  ['沒有檢查碼', async () => fake({ assets: fake().assets.map(a => ({ ...a, digest: null })) })],
  ['檔名版本和標籤不同', async () => fake({ tag_name: 'v2.6' })],
  ['沒有發佈時間', async () => fake({ published_at: null })],
  ['版本標籤怪怪的', async () => fake({ tag_name: '"><script>' })],
]) {
  test(`${name}：保留舊資料並回報`, async () => {
    const { data, failed } = await refresh([pc], old, getLatest);
    assert.equal(data['pc-mate'], old['pc-mate']);
    assert.equal(failed.length, 1);
  });
}

test('更新紀錄：雙語標題、純中文段落、只有英文', () => {
  assert.equal(summarize('**English**\r\n\r\n- **Easier:** x\r\n\r\n**繁體中文**\r\n\r\n- **更新更簡單：** x\r\n- **更乾淨：** y'), '更新更簡單、更乾淨。');
  assert.equal(summarize('本次修正 5 個問題。\n\n- 第一點'), '本次修正 5 個問題。');
  assert.equal(summarize('- **Fix**: something'), '完整內容見發佈頁。');
  assert.equal(summarize('## 繁體中文\n### 新增功能\n- **硬體監控**：x\n## 下載\n- **不要算**\n'), '硬體監控。');
  assert.equal(summarize(''), '完整內容見發佈頁。');
});

// 在記憶體模擬輸出目錄，測試不會改動實際的網站。
function renderSite(data = apps) {
  const fs = require('node:fs');
  const path = require('node:path');
  const dir = path.join(__dirname, 'site');
  const pages = new Map([['obsolete/index.html', 'old']]);
  const output = {
    ...fs,
    existsSync: p => p === dir,
    realpathSync: p => p,
    lstatSync: () => ({ isDirectory: () => true, isSymbolicLink: () => false }),
    rmSync(p, options) {
      assert.equal(p, dir);
      assert.equal(options.recursive, true);
      pages.clear();
    },
    mkdirSync() {}, cpSync() {}, copyFileSync() {},
    writeFileSync(p, html) { pages.set(path.relative(dir, p).split(path.sep).join('/'), html); }
  };
  require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname,'build.js'), 'utf8'), {
    __dirname, URL, require: id => id === 'fs' ? output : id === './src/data.js' ? data : require(id)
  });
  return pages;
}

test('沒有截圖時首頁與內頁顯示準備中', () => {
  const pages = renderSite(apps.map(a => a === pc ? { ...a, shots: [] } : a));
  for (const file of ['index.html','software/pc-mate/index.html'])
    assert.match(pages.get(file), /介面截圖準備中/);
});

test('先清除 site 舊頁面，再寫入新首頁', () => {
  const pages = renderSite();
  assert.ok(!pages.has('obsolete/index.html'));
  assert.ok(pages.has('index.html'));
});

test('每個下載檔都有比對自己 SHA-256 的 PowerShell 指令', () => {
  const pages = renderSite();
  for (const [slug, release] of Object.entries(require('./src/releases.json'))) {
    const page = pages.get(`software/${slug}/index.html`);
    for (const f of release.files) {
      assert.ok(page.includes(`(Get-FileHash .\\${f.name} -Algorithm SHA256).Hash -eq '${f.sha}'`), f.name);
    }
  }
});

test('網站地圖排除 404，公開軟體有對應的結構化資料，未發版軟體不提供下載', () => {
  const pages = renderSite();
  assert.ok(pages.has('404.html'));
  const map = pages.get('sitemap.xml');
  assert.doesNotMatch(map, /404/);
  assert.equal(map.match(/<loc>/g).length, (apps.length + 7)*3);
  for (const app of apps) {
    assert.ok(map.includes('/software/' + app.slug + '/</loc>'));
    const html = pages.get('software/' + app.slug + '/index.html');
    const json = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/);
    if (app.soon) {
      assert.equal(json, null);
      assert.doesNotMatch(html, /releases\/download/);
    } else {
      const data = JSON.parse(json[1]);
      assert.equal(data.name, app.name);
      assert.equal(data['@type'], 'SoftwareApplication');
      assert.ok(data.screenshot.endsWith(app.shots[0].src));
      assert.ok(html.includes('複製驗證指令'));
    }
  }
});

test('更新紀錄跨頁讀取，略過草稿並去除重複標籤', async () => {
  const { historyFor } = require('./src/history');
  const row = n => ({ tag_name: 'v'+n, published_at: '2026-01-01T00:00:00Z' });
  const entries = await historyFor('example',async (_,p) => p === 1
    ? Array.from({length:100},(_,i)=>row(i))
    : [row(99),row(100),{...row(101),draft:true}]);
  assert.equal(entries.length,101);
  assert.equal(entries.at(-1).tag,'v100');
});

test('驗證頁只列目前公開檔案，時間軸保留所有快取版本', () => {
  const pages = renderSite();
  const verify = pages.get('verify/index.html');
  for (const r of Object.values(require('./src/releases.json'))) {
    for (const f of r.files) assert.ok(verify.includes(f.name) && verify.includes(f.sha));
  }
  const timeline = pages.get('history/index.html');
  assert.equal(timeline.match(/<details data-app=/g).length,Object.values(require('./src/history.json')).flat().length);
  assert.doesNotMatch(timeline,/仍要執行/);
});

test('三種語言都有同一批頁面、語言連結與獨立分享網址',()=>{
  const pages = renderSite();
  for(const folder of ['', 'en/', 'zh-cn/']){
    for(const section of ['','about/','guides/','faq/','verify/','history/','software/',...apps.map(a=>'software/'+a.slug+'/')]){
      const html=pages.get(folder+section+'index.html');
      assert.ok(html.includes('class="languages"'));
      assert.ok(html.includes('rel="canonical" href="https://danono-studio.github.io/'+folder+section+'"'));
      assert.ok(!html.includes('/en/img/'));
    }
  }
  assert.ok(pages.get('en/index.html').includes('Download PC Mate'));
  assert.ok(pages.get('zh-cn/index.html').includes('下载须知'));
});

test('公開下載統計涵蓋所有已發版軟體與各版資料',()=>{
  const counts=require('./src/studio').totals(apps);
  assert.equal(counts.length,apps.filter(a=>!a.soon).length);
  for(const {app,count} of counts){
    assert.equal(count,require('./src/history.json')[app.slug].reduce((n,r)=>n+r.downloads,0));
  }
});

test('三語 RSS 含全部發版及各款獨立來源，不含尚未發版的軟體',()=>{
  const pages=renderSite();
  const history=require('./src/history.json');
  for(const dir of ['','zh-cn/','en/']){
    const xml=pages.get(dir+'rss.xml');
    assert.equal(xml.match(/<item>/g).length,Object.values(history).flat().length);
    assert.ok(xml.includes('https://danono-studio.github.io/'+dir+'rss.xml'));
    assert.match(xml,/<pubDate>[^<]+GMT<\/pubDate>/);
    for(const app of apps) {
      const feed=pages.get(dir+'software/'+app.slug+'/rss.xml');
      if(app.soon) assert.equal(feed,undefined);
      else {
        assert.equal(feed.match(/<item>/g).length,history[app.slug].length);
        assert.ok(feed.includes(app.repo+'/releases/tag/'));
      }
    }
    assert.match(pages.get(dir+'index.html'),/application\/rss\+xml/);
  }
});

test('連結檢查只使用 HEAD，區分失效、大小不同與暫時無法確認',async()=>{
  const {probe}=require('./src/sync');
  for(const [status,size,expected] of [[200,42,'available'],[404,0,'missing'],[410,0,'missing'],[200,55,'mismatch'],[503,0,'unknown'],[200,null,'unknown']]){
    let method;
    const result=await probe('PCMate','v1',{name:'example.zip',size:42},async(url,opt)=>{
      method=opt.method;
      return {status,headers:{get:k=>k==='content-length'?size:null}};
    });
    assert.equal(method,'HEAD');
    assert.equal(result.status,expected);
  }
});

test('新版本發佈後，完整性與下載連結皆正常才更新，失敗則沿用可用版本',async()=>{
  const {syncOne}=require('./src/sync');
  const request=async(repo,endpoint)=>endpoint==='/latest'?fake():[fake({assets:[]})];
  const prev={...toRelease(pc,fake()),tag:'v2.4',version:'2.4'};
  for(const broken of [false,true]){
    const result=await syncOne(pc,prev,[],request,async url=>({
      status:broken&&url.includes('/v2.5/')&&url.endsWith('.zip')?404:200,
      headers:{get:key=>key==='content-length'?(url.endsWith('.zip')?'200':'100'):null}
    }));
    assert.equal(result.release.version,broken?'2.4':'2.5');
    assert.equal(result.history.length,broken?0:1);
    assert.equal(result.warnings.length>0,broken);
    assert.ok(result.checks.every(c=>c.status==='available'));
  }
});

test('自動同步在上次執行結束後排程，不重疊並可重試',()=>{
  const {watch}=require('./src/watch');
  const {EventEmitter}=require('node:events');
  let pending,started=0,child;
  watch(()=>{started++;return child=new EventEmitter()},(fn,delay)=>{pending=fn;assert.equal(delay,1800000)},()=>{});
  assert.equal(started,1);
  assert.equal(pending,undefined);
  child.emit('close',1);
  pending();
  assert.equal(started,2);
});
