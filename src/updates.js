const history=require('./history.json');
const checks=require('./checks.json');
const {downloadURL}=require('./sync');
const labels={
  '':['版本提醒','回訪時顯示新版本','全部標為已讀','新版本','更新時間軸','訂閱更新','全部軟體','複製 RSS 網址','已複製','將網址貼到你的 RSS 閱讀器，就能收到發版紀錄。','下載連結','正常','無法確認','連結失效','大小不符','台灣時間','只檢查連結與檔案大小，下載後仍請核對 SHA-256。','提醒設定與已讀版本只保存在這個瀏覽器，不會傳送到伺服器。','瀏覽器未允許儲存，無法保留提醒設定。','下載檔案','複製網址','新版本會在下次造訪時標示在鈴鐺上。'],
  'zh-cn':['版本提醒','再次访问时显示新版本','全部标为已读','新版本','更新记录','订阅更新','全部软件','复制 RSS 网址','已复制','将网址粘贴到 RSS 阅读器，即可收到发布记录。','下载链接','正常','无法确认','链接失效','大小不符','台湾时间','只检查链接与文件大小，下载后仍请核对 SHA-256。','提醒设置与已读版本只保存在此浏览器，不会发送到服务器。','浏览器未允许存储，无法保留提醒设置。','下载文件','复制网址','新版本将在下次访问时显示在铃铛上。'],
  en:['Release alerts','Show new releases on return','Mark all as read','New','Release history','Subscribe','All apps','Copy RSS URL','Copied','Paste the feed URL into your RSS reader to follow releases.','Download links','Available','Unconfirmed','Unavailable','Size mismatch','Taiwan time','Checks cover links and file sizes only. Verify SHA-256 after downloading.','Alert preferences and read versions stay in this browser and are never sent to the server.','Browser storage is unavailable. Preferences cannot be saved.','Download','Copy URL','The bell marks new versions when you return.']
};
const xml=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const prefix=lang=>lang?lang+'/':'';
const rssPath=app=>app?'software/'+app.slug+'/rss.xml':'rss.xml';

// 取同語言時間軸的版本說明，避免將任意作者提供的 HTML 交給閱讀器。
function feeds(html,lang,apps,baseURL) {
  const site=baseURL+prefix(lang), t=labels[lang];
  const notes=new Map();
  for(const match of html.matchAll(/<details data-app="([^"]+)">([\s\S]*?)<\/details>/g)){
    const body=match[2];
    const tag=body.match(/　([^<]+)<\/b>/)?.[1];
    const text=body.match(/<div class="notes">([\s\S]*?)<\/div>/)?.[1];
    if(tag && text) notes.set(match[1]+'/'+tag,text);
  }
  const rows=apps.flatMap(a=>(history[a.slug]||[]).map(r=>({a,r}))).sort((x,y)=>Date.parse(y.r.published)-Date.parse(x.r.published));
  return [null,...apps].map(app=>{
    const url=site+rssPath(app), title=(app?.name||'Danono Studio')+' · '+t[4];
    const channel=site+'history/'+(app?'?app='+app.slug:'');
    const items=rows.filter(x=>!app||x.a===app).map(({a,r})=>{
      const link='https://github.com/danono-studio/'+a.repo+'/releases/tag/'+encodeURIComponent(r.tag);
      const copy=notes.get(a.slug+'/'+xml(r.tag)) || a.name+' '+r.tag;
      return `<item><title>${xml(a.name+' '+r.tag)}</title><link>${xml(link)}</link>
<guid isPermaLink="true">${xml(link)}</guid><pubDate>${new Date(r.published).toUTCString()}</pubDate>
<category>${xml(a.name)}</category><description>${xml(copy)}</description></item>`;
    }).join('\n');
    return [rssPath(app),`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${xml(title)}</title><link>${xml(channel)}</link><description>${xml(title)}</description>
<language>${lang==='zh-cn'?'zh-CN':lang||'zh-TW'}</language><atom:link href="${xml(url)}" rel="self" type="application/rss+xml"/>
${items}
</channel></rss>\n`];
  });
}

function decorate(html,file,root,lang,apps,baseURL) {
  if(file==='404.html') return html;
  const t=labels[lang], site=baseURL+prefix(lang), shared=(lang?'../':'')+root;
  const app=apps.find(a=>file==='software/'+a.slug+'/index.html');
  const feed=site+rssPath(app);
  const bell=`<button class="bell" hidden aria-label="${t[0]}" title="${t[0]}" aria-haspopup="dialog">
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 8H4c0-2 2-3 2-8ZM10 20a2.5 2.5 0 0 0 4 0"/></svg><span hidden></span></button>`;
  const panel=`<dialog class="alerts" aria-labelledby="alert-title">
    <button class="close-alert" aria-label="${lang==='en'?'Close':lang?'关闭':'關閉'}">×</button>
    <h2 id="alert-title">${t[0]}</h2><p class="hint">${t[21]}</p>
    <label><input type="checkbox" checked> ${t[1]}</label>
    <div class="inbox">${apps.map(a=>`<a data-product="${a.slug}" data-version="${a.version}" href="${root}history/index.html?app=${a.slug}">
      <img src="${shared}${a.icon}" alt=""><span><b>${a.name}</b><small>v${a.version}　${a.date}</small></span><em hidden>${t[3]}</em><i>›</i></a>`).join('')}</div>
    <div class="alert-actions"><button class="read-all">${t[2]}</button><a href="${root}history/index.html#rss">RSS · ${t[5]}</a></div>
    <p class="local-note" data-disabled="${t[18]}">${t[17]}</p>
  </dialog>`;
  html=html.replace('</head>',`<link rel="alternate" type="application/rss+xml" title="${app?.name||'Danono Studio'} RSS" href="${feed}">
<link rel="stylesheet" href="${shared}updates.css">
<link rel="stylesheet" href="${shared}ui.css">
<link rel="stylesheet" href="${shared}polish.css"></head>`)
    .replace('<div class="languages"',bell+'<div class="languages"')
    .replace('</footer>',`<a class="footer-rss" href="${root}history/index.html#rss">RSS · ${t[5]}</a></footer>`)
    .replace('</body>',panel+`<script src="${shared}alerts.js"></script></body>`);
  if(file==='faq/index.html') html=html.replace(/(<h2 id="privacy">.*?<\/h2>)/,'$1<p>'+t[17]+'</p>');
  if(file!=='history/index.html') return html;
  const rows=apps.flatMap(a=>a.files.map(f=>{
    const url=downloadURL(a.repo,a.tag,f.name);
    const check=checks[a.slug]?.find(x=>x.url===url);
    const time=check?new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',dateStyle:'short',timeStyle:'short'}).format(new Date(check.checked)):'—';
    return {name:a.name+' · '+f.name.split('.').pop().toUpperCase(),file:f.name,time,status:check?.status||'unknown'};
  }));
  const count=rows.filter(x=>x.status==='available').length;
  return html.replace('<div class="filters"',`<div class="follow" id="rss">
    <div class="rss-head"><svg width="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><circle cx="5" cy="19" r="1.2"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/></svg><h2>RSS · ${t[5]}</h2></div>
    <p>${t[9]}</p>
    <div class="feed-picker"><select aria-label="RSS" hidden>${[null,...apps].map(a=>`<option value="${rssPath(a)}">${a?.name||t[6]}</option>`).join('')}</select>
    <a class="feed-link" href="../rss.xml" data-base="${site}">rss.xml ↗</a>
    <button hidden data-done="${t[8]}" data-copy="${t[20]}">${t[7]}</button></div>
    <noscript>${apps.map(a=>`<a href="../${rssPath(a)}">${a.name} RSS</a>`).join(' · ')}</noscript>
    <details class="health"><summary><i class="${count===rows.length?'good':'warn'}"></i>${t[10]}　${count} / ${rows.length} ${t[11]}</summary>
      ${rows.map(r=>`<div title="${r.file}"><b>${r.name}</b><time>${r.time}</time><strong class="${r.status==='available'?'good':'warn'}">${t[({available:11,unknown:12,missing:13,mismatch:14})[r.status]]}</strong></div>`).join('')}
      <p>${t[15]} · ${t[16]}</p></details>
  </div><div class="filters"`);
}
module.exports={feeds,decorate};
