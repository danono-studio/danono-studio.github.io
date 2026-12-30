// 產生網站：node build.js（只用現有資料）或 node update.js（先抓最新版），成品在 site\。不需要安裝任何套件。
const fs = require('fs'), path = require('path');
const releases = require('./src/releases.json');
const apps = require('./src/data.js').map(app => {
  if (app.soon) return { ...app, files: [] };
  const r = releases[app.slug];
  if (!r) throw new Error(`${app.name} 沒有版本資料，先執行 node update.js`);
  const files = app.files.map(f => {
    const asset = r.files.find(x => f.match.test(x.name));
    if (!asset) throw new Error(`${app.name} 找不到「${f.label}」的檔案，先執行 node update.js`);
    return { label: f.label, ...asset };
  });
  return { ...app, ...r, files };
});
const out = path.join(__dirname, 'site');
const baseURL = 'https://danono-studio.github.io/';
const gh = 'https://github.com/danono-studio';
// 公司 logo（原始檔在 素材\）。各軟體的圖示是從它延伸的，不能拿來代表工作室
const logo = 'img/logo.png';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mb = n => n < 1048576 ? Math.round(n / 1024) + ' KB' : Math.round(n / 1048576) + ' MB';
const {downloadURL}=require('./src/sync');
const {feeds,decorate}=require('./src/updates');
const dl = (a, f) => downloadURL(a.repo,a.tag,f.name);
// 本機圖片（img/…）要補上回首頁的相對路徑，網路圖片原樣使用
const url = (src, root) => src.startsWith('http') ? src : root + src;
const icon = (a, root) => `<div class="icon"><img src="${url(a.icon, root)}" alt=""></div>`;
const meta = a => a.soon
  ? `<div class="meta"><b>尚未公開下載</b><i> · </i><span class="langs">${a.langs}</span></div>`
  : `<div class="meta"><b>v${a.version}</b> · ${a.date} · ${mb(a.files[0].size)}<i> · </i><span class="langs">${a.langs}</span></div>`;
// 沒發版的軟體：按鈕換成不能按的字樣，也沒有 GitHub 連結
const off = '<span class="btn off">尚未開放下載</span>';
const released = apps.filter(a => !a.soon);
const thumbnail = src => fs.existsSync(path.join(__dirname, 'src', src + '.webp')) ? src + '.webp' : src;
const pages = [];
const {langs,localize,translate}=require('./src/locales');
const extras = require('./src/extras.js')(released, gh, dl, esc);
const shot = (s, root) => `<a class="shot" href="${url(s.src, root)}"><img src="${url(thumbnail(s.src), root)}" alt="${esc(s.alt)}" loading="lazy"></a>`;

const mobile = '<div class="mobile">這是 Windows 軟體，請用電腦開啟本站<button type="button" hidden>複製網址</button></div>';

// root 是回到首頁的相對路徑，直接雙擊 html 也能開
function page(file, { title, desc, root, current = '', body }) {
  const app = apps.find(a => file === 'software/' + a.slug + '/index.html');
  const canonical = new URL(file.replace(/index\.html$/, ''), baseURL).href;
  const share = new URL(app?.shots[0]?.src || logo, baseURL).href;

  const schema = app && !app.soon && {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication',
    name: app.name, description: desc, operatingSystem: 'Windows',
    applicationCategory: 'UtilitiesApplication', softwareVersion: app.version,
    url: canonical, screenshot: share, downloadUrl: dl(app, app.files[0]),
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'TWD' }
  };
  const nav = [
    ['software', '軟體', `${root}software/index.html`],
    ['guides','教學中心',`${root}guides/index.html`],
    ['about','關於我們',`${root}about/index.html`],
    ['faq', '常見問題', `${root}faq/index.html`],
    ['log', '更新紀錄', `${root}history/index.html`],
    ['verify', '檔案驗證', `${root}verify/index.html`],
    ['safe', '下載須知', `${root}index.html#safe`],
  ].map(([k, t, h]) => `<a href="${h}"${k === current ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  // 麵包屑：軟體頁和常見問題的內容裡已經有，其餘子頁在這裡統一加
  const here = { guides:'教學中心', about:'關於我們', log:'更新紀錄', verify:'檔案驗證' }[current];
  if (here) body = body.replace(/^<div class="wrap[^"]*">/, m => `${m}
  <div class="crumb"><a href="${root}index.html">首頁</a> / ${here}</div>`);
  const html = `<!doctype html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${share}">
<meta name="twitter:card" content="${app ? 'summary_large_image' : 'summary'}">
${file === '404.html' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
${schema ? `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>` : ''}
<link rel="icon" href="${root}${logo}">
<link rel="stylesheet" href="${root}style.css">
<link rel="stylesheet" href="${root}extras.css">
</head>
<body>
<header><div class="wrap">
  <a class="brand" href="${root}index.html" aria-label="Danono Studio 首頁"><img src="${root}${logo}" alt=""><span>DANONO STUDIO</span></a>
  <a class="quick" href="${root}index.html#safe">下載須知</a>
  <button class="menu" aria-label="主選單" aria-controls="navigation" aria-expanded="false" hidden><i></i><i></i></button>
  <nav id="navigation">${nav}<a href="${gh}">GitHub ↗</a></nav>
</div></header>
<main id="top">
${file.startsWith('software/') ? mobile : ''}
${body}
</main>
<footer><div class="wrap">© 2026 Danono Studio · 各商標屬原公司所有，本站軟體非其官方產品。<a href="${root}faq/index.html#privacy">隱私說明</a> · <a href="${root}faq/index.html#terms">免責聲明</a></div></footer>
<dialog aria-label="放大檢視"><button aria-label="關閉">×</button><img alt=""></dialog>
${app?.soon ? '' : extras.guide(root)}
<script src="${root}site.js"></script>
<script src="${root}extras.js"></script>
</body>
</html>
`;
  for (const [lang] of langs) {
    const dest=path.join(out,lang,file);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    const localized=localize(html,file,root,lang,baseURL);
    fs.writeFileSync(dest,decorate(localized,file,root,lang,released,baseURL));
    if(file==='history/index.html') {
      for(const [feed,xml] of feeds(localized,lang,released,baseURL)){
        const target=path.join(out,lang,feed);
        fs.mkdirSync(path.dirname(target),{recursive:true});
        fs.writeFileSync(target,xml);
      }
    }
    if(file!=='404.html') pages.push(new URL((lang ? lang+'/' : '')+file.replace(/index\.html$/,''),baseURL).href);
  }
}

const warning = '安裝檔沒有數位簽章，Windows SmartScreen 可能會顯示警告。請確認檔案來自本站或 GitHub 的 danono-studio，且 SHA-256 檢查碼相符，才繼續操作。';
const stop = '如果防毒軟體明確偵測到威脅，或檢查碼不一致，請勿執行檔案，並到 GitHub Issues 回報。';
const privacy = 'GitHub Issues 是公開的，請先遮掉截圖和紀錄中的個資。';
const issues = released.map(a => `<a href="${gh}/${a.repo}/issues">${a.name}</a>`).join('、');
const notice = root => `<div class="notice">程式沒有數位簽章 · <a href="${root}index.html#safe">下載須知</a></div>`;
const primary = (a, root) => `<div class="requirements">${esc(a.os)}</div>
  ${a.soon ? off : `<a class="btn gold" href="${dl(a, a.files[0])}">免費下載 ${a.name} ${a.files[0].label.slice(2)}</a>
  ${notice(root)}
  ${a.slug === 'pc-mate' ? `<div class="notice">一般使用者請選安裝版 · <a href="${dl(a,a.files[1])}">免安裝版 ZIP</a></div>` : ''}`}`;
function gallery(a,i) {
  if (!a.shots.length) return '<figure class="empty">介面截圖準備中</figure>';
  const first = a.shots[0];
  const slides = a.shots.map(s => ({ ...s, thumb: thumbnail(s.src) }));
  return `<figure class="gallery" aria-label="${a.name} 截圖" data-slides="${esc(JSON.stringify(slides))}">
    <a class="view" href="${first.src}" title="放大檢視"><img src="${slides[0].thumb}" alt="${esc(first.alt)}"${i ? ' loading="lazy"' : ''}></a>
    <div class="features" hidden>${slides.map((s,n)=>`<button aria-pressed="${n === 0}">${esc(s.alt.replace(a.name,'').trim())}</button>`).join('')}</div>
    <figcaption hidden>
      <button aria-label="上一張">‹</button>
      ${slides.map((s,n) => `<button class="dot" aria-label="${esc(s.alt)}" aria-pressed="${n === 0}"></button>`).join('')}
      <button aria-label="下一張">›</button>
      <span aria-live="polite"></span>
    </figcaption>
  </figure>`;
}

const cards = root => `<div class="cards">${apps.map(a => `
  <article class="card">
    ${icon(a, root)}
    <h3><a href="${root}software/${a.slug}/index.html">${a.name}</a></h3>
    <p>${esc(a.summary)}</p>
    ${meta(a)}
    ${primary(a, root)}
    <div class="links"><a href="${root}software/${a.slug}/index.html">功能介紹</a>${a.soon ? '' : `<a href="${root}software/${a.slug}/index.html#download">檢查碼</a><a href="${root}history/index.html?app=${a.slug}">更新紀錄</a>`}</div>
  </article>`).join('')}
</div>`;

// 首頁的分頁切換：不用 JavaScript，靠 radio 的勾選狀態決定顯示哪一款
const tabs = `<div class="switch" role="group" aria-label="選擇軟體">
  ${apps.map((a, i) => `<input type="radio" name="app" data-slug="${a.slug}" id="t${i}"${i ? '' : ' checked'}>`).join('')}
  <div class="tabs"><i aria-hidden="true"></i>${apps.map((a, i) => `<label class="l${i}" for="t${i}"><img src="${url(a.icon, '')}" alt="">${a.name}</label>`).join('')}</div>
  ${apps.map((a, i) => `<article class="stage s${i}">
    ${gallery(a,i)}
    <div>
      <h2>${a.name}</h2>
      <div class="meta">${a.soon ? '<b>尚未公開下載</b>' : `<b>v${a.version}</b> · ${a.date} · ${mb(a.files[0].size)}`}</div>
      <p class="summary">${esc(a.summary)}</p>
      <ul class="points">${a.features.slice(0, 3).map(([k, v]) => `<li><b>${k}</b>${esc(v)}</li>`).join('')}</ul>
      ${primary(a, '')}
      ${mobile}
      <p class="req">介面語言：${a.langs}</p>
      <div class="links"><a href="software/${a.slug}/index.html">功能介紹</a>${a.soon ? '' : `<a href="software/${a.slug}/index.html#download">檢查碼</a><a href="history/index.html?app=${a.slug}">更新紀錄</a>`}</div>
    </div>
  </article>`).join('\n  ')}
</div>`;
// 每個分頁一組規則，軟體數量增加時自動跟著產生
const tabRules = apps.map((a, i) => `#t${i}:checked~.s${i}{display:grid}
#t${i}:checked~.tabs .l${i}{background:var(--tab-fill,var(--metal));color:#1b1609}
#t${i}:focus-visible~.tabs .l${i}{outline:2px solid var(--gold2);outline-offset:2px}`).join('\n');

const log = [...released].sort((a, b) => b.date.localeCompare(a.date)).map(a =>
  `<div class="log"><time>${a.date}</time><b><a href="${gh}/${a.repo}/releases/tag/${a.tag}">${a.name} ${a.version}</a></b><span>${esc(a.changes)}</span></div>`).join('\n  ');

// 固定輸出目錄，拒絕連結或目錄接合點。
if (fs.existsSync(out)) {
  const stat = fs.lstatSync(out);
  if (!stat.isDirectory() || stat.isSymbolicLink() ||
      fs.realpathSync(out) !== path.join(fs.realpathSync(__dirname), 'site')) {
    throw new Error('site 必須是專案內的實體目錄');
  }
  fs.rmSync(out, { recursive: true });
}

page('index.html', {
  title: 'Danono Studio｜讓你的電腦，更好用', root: '',
  desc: `台灣獨立開發的 Windows 免費軟體：${apps.map(a => a.name).join('、')}。`,
  body: `<div class="wrap home">
  <img class="mark" src="${logo}" alt="Danono Studio">
  <h1>讓你的電腦，<span>更好用。</span></h1>
  <p class="intro">台灣獨立開發的 Windows 軟體，全部免費。</p>
  ${tabs}
</div>
<section><div class="wrap tail">
  <div id="log">
    <h2>更新紀錄</h2>
    ${log}
    <div class="textlinks"><a href="history/index.html">完整更新時間軸 →</a></div>
  </div>
  <div id="safe">
    <h2>下載須知</h2><a class="toolLink" href="verify/index.html">拖曳檔案驗證 SHA-256 →</a>
    <div class="safe">
      <div><h3>Windows 可能跳出警告</h3><p>${warning}</p></div>
      <div><h3>檢查檔案</h3><p>${stop} <a href="faq/index.html#hash">如何核對檢查碼？</a></p></div>
      <div><h3>回報問題</h3><p>${privacy} 請登入 GitHub，選擇軟體並附上版本號。<br>${issues}</p></div>
    </div>
  </div>
</div></section>`,
});

page('software/index.html', {
  title: '軟體總覽｜Danono Studio', root: '../', current: 'software',
  desc: 'Danono Studio 的全部 Windows 軟體與下載。',
  body: `<div class="wrap">
  <div class="crumb"><a href="../index.html">首頁</a> / 軟體</div>
  <div class="phead"><div><h1>軟體總覽</h1><p>全部免費。版本、大小和語言都列在卡片上。</p></div></div>
</div>
<section><div class="wrap">${cards('../')}</div></section>`,
});

for (const a of apps) {
  const shots = a.shots.length
    ? `<div class="shots n${a.shots.length}">${a.shots.map(s => shot(s, '../../')).join('')}</div>${a.shotNote ? `<p class="sub" style="margin:14px 0 0;font-size:13px">${a.shotNote}</p>` : ''}`
    : '<div class="empty">介面截圖準備中。</div>';
  page(`software/${a.slug}/index.html`, {
    title: `${a.name}｜Danono Studio`, desc: a.summary, root: '../../', current: 'software',
    body: `<div class="wrap">
  <div class="crumb"><a href="../../index.html">首頁</a> / <a href="../index.html">軟體</a> / ${a.name}</div>
  <div class="phead">${icon(a, '../../')}<div>
    <h1>${a.name}</h1>
    <p>${esc(a.intro)}</p>
    ${meta(a)}
    <div class="btns" style="margin-top:0">${a.soon ? off : a.files.map((f, i) => `<a class="btn${i ? '' : ' gold'}" href="${dl(a, f)}">${f.label}</a>`).join('')}</div>
    ${a.soon ? '' : notice('../../')}
    ${a.before ? `<p class="before">${esc(a.before)}</p>` : ''}
  </div></div>
</div>
<section><div class="wrap"><h2>畫面</h2><p class="sub">點圖片看原尺寸。</p>${shots}</div></section>
<section class="alt"><div class="wrap two">
  <div><h2>功能</h2><ul class="list">${a.features.map(([k, v]) => `<li><b>${k}</b>${esc(v)}</li>`).join('')}</ul></div>
  <div id="install"><h2>安裝</h2><ul class="list"><li><b>系統需求</b>${esc(a.requires)}</li>${a.install.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
</div></section>
${a.soon ? '' : `<section id="download"><div class="wrap">
  <h2>下載與檢查碼</h2><a class="toolLink" href="../../verify/index.html">拖曳檔案驗證 SHA-256 →</a>
  <p class="sub">${warning} ${stop} ${privacy}</p>
  <p class="sub">在檔案所在資料夾開啟 PowerShell，執行對應的指令。True 表示相符，False 表示不相符。若出現錯誤，請先確認檔名及路徑。</p>
  ${a.files.map(f => `<div class="file"><a href="${dl(a, f)}"><b>${f.name}</b></a> · ${mb(f.size)}<code>SHA-256：<span>${f.sha}</span></code><button class="copy" hidden>複製 SHA-256</button>
    <code class="cmd">(Get-FileHash .\\${f.name} -Algorithm SHA256).Hash -eq '${f.sha}'</code><button class="copy" hidden>複製驗證指令</button></div>`).join('\n  ')}
</div></section>`}
<section class="alt"><div class="wrap">
  <h2>注意事項</h2>
  <ul class="list">${a.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
  ${a.soon ? '' : `<p class="before">${privacy}</p>`}
  <div class="textlinks">${a.soon ? '' : `<a href="../../guides/index.html#${a.slug}">查閱教學</a>`}${[...(a.soon ? [] : [['版本紀錄', `../../history/index.html?app=${a.slug}`], ['GitHub 頁面', `${gh}/${a.repo}`]]), ...a.links].map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</div>
</div></section>`,
  });
}

page('faq/index.html', {
  title: '常見問題｜Danono Studio', root: '../', current: 'faq',
  desc: 'Windows 下載警告、版本選擇、檔案驗證、回報與解除安裝，以及隱私和授權說明。',
  body: `<div class="wrap faq">
  <div class="crumb"><a href="../index.html">首頁</a> / 常見問題</div>
  <h1>常見問題</h1>
  <h2>Windows 顯示警告，該怎麼辦？</h2>
  <p>${warning} ${stop} <a href="#report">回報問題</a></p>
  <h2>PC Mate 要選安裝版還是免安裝版？</h2>
  <p>一般使用者建議選安裝版，跟著安裝程式選擇資料夾即可。想自行管理程式資料夾，可下載免安裝版 ZIP，按右鍵選「解壓縮全部」，再開啟 PCMate.exe。兩版都會自動更新，也共用設定。</p>
  <h2 id="hash">怎麼核對 SHA-256 檢查碼？</h2>
  <p>可直接使用<a href="../verify/index.html">檔案驗證工具</a>，或依下列步驟手動核對。</p><ol><li>在<a href="../software/index.html">軟體總覽</a>點「檢查碼」，找到與下載檔名完全相同的那一列。</li>
  <li>在存放檔案的資料夾開啟 PowerShell，貼上該檔案的指令並按 Enter。</li>
  <li>True 表示檔案與該版本相符。若顯示 False 或錯誤，請勿執行。請核對檔名、版本及所在資料夾，若仍不符，請回報。</li></ol>
  <h2 id="report">怎麼回報問題？</h2>
  <p>${privacy} 登入 GitHub，選擇對應的 Issues 頁面，附上版本、操作步驟和錯誤訊息。</p><p>${issues}</p>
  <h2>怎麼解除安裝？</h2>
  <p>使用安裝版時，請開啟 Windows「設定」中的「應用程式」，在清單中找到軟體，選擇「解除安裝」並依照提示操作。PC Mate 免安裝版請先結束程式，保留需要的檔案後再移除解壓縮的程式資料夾。</p>
  <h2 id="privacy">隱私說明</h2>
  <ul class="list">
    <li><b>本站</b>本站會在瀏覽器記住你選擇的語言。沒有加入訪客追蹤。下載檔案和回報問題時會連到 GitHub。</li>
    <li><b>PC Mate</b>會連網檢查更新、讀取 Steam 遊戲頁面、查價或測速。沒有遙測，截圖和報告保存在你的電腦。</li>
    <li><b>Danono Gear</b>會連到 GitHub 查詢最新版本，並從網路抓取裝置照片。照片可以關掉，設定保存在你的電腦。</li>
    <li><b>RGB Hub、Danono Mic</b>檢查更新時會連到 GitHub 查詢最新版本。</li>
    <li><b>Danono Remote</b>工具本身不連網，也不存取密碼或金鑰。</li>
  </ul>
  <h2 id="terms">免責聲明與授權</h2>
  <p>軟體功能及測試結果僅供參考，實際表現會因硬體和系統環境而異。使用清理、硬體控制或自動關機功能前，請先備份重要資料並確認設定。各商標屬原公司所有，本站軟體並非這些公司的官方產品。</p>
  <p>RGB Hub 採用 <a href="${gh}/RGB-LazyHub/blob/HEAD/LICENSE">GPL-3.0 授權</a>。</p>
</div>`,
});

extras.render(page);
require('./src/studio').studio(page,apps,esc);
for (const file of ['extras.css','studio.css','locale.js','updates.css','alerts.js','ui.css','polish.css']) fs.copyFileSync(path.join(__dirname,'src',file),path.join(out,file));
for (const [lang] of langs) {
  for (const [source,output] of [['site.js','site.js'],['tools.js','extras.js']]) {
    const script=fs.readFileSync(path.join(__dirname,'src',source),'utf8');
    fs.writeFileSync(path.join(out,lang,output),translate(script,lang));
  }
}

page('404.html', {
  root: '/', title: '找不到頁面｜Danono Studio', desc: '請返回首頁或查看軟體總覽。',
  body: '<section class="wrap"><h1>404 · 找不到頁面</h1><p>網址可能已變更，請從首頁重新選擇軟體。</p><div class="btns"><a class="btn" href="/">返回首頁</a><a class="btn" href="/software/">軟體總覽</a></div></section>'
});
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(u => `  <url><loc>${esc(u)}</loc></url>`).join('\n')}
</urlset>\n`);
fs.writeFileSync(path.join(out, 'robots.txt'), 'Sitemap: ' + baseURL + 'sitemap.xml\n');

fs.writeFileSync(path.join(out, 'style.css'), fs.readFileSync(path.join(__dirname, 'src/style.css'), 'utf8') + tabRules + '\n');
fs.cpSync(path.join(__dirname, 'src/img'), path.join(out, 'img'), { recursive: true });
console.log(`完成：${pages.length + langs.length} 個頁面 → ${out}`);
