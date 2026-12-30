const fs = require('node:fs');
const path = require('node:path');
const thumb = src=>fs.existsSync(path.join(__dirname,src+'.webp')) ? src+'.webp' : src;
const history = require('./history.json');
function totals(apps) {
  return apps.filter(a=>!a.soon).map(app=>{
    const rows = history[app.slug] || [];
    const known = rows.length && rows.every(r=>Number.isSafeInteger(r.downloads) && r.checked);
    const count = known ? rows.reduce((n,r)=>n+r.downloads,0) : null;
    return {app,count,date:known ? rows[0].checked : null};
  });
}
function studio(page,apps,esc) {
  const stats = totals(apps);
  const all = stats.every(s=>s.count !== null);
  const sum = all ? stats.reduce((n,s)=>n+s.count,0) : null;
  const fmt = n=>n === null ? '維護中' : n.toLocaleString('en-US');
  const when = date=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',dateStyle:'short',timeStyle:'short'}).format(new Date(date));
  const intro = '我們開發免費的 Windows 工具，從整理遊戲與硬碟空間，到控制電腦燈效和麥克風。';
  page('about/index.html',{
    title:'關於 Danono Studio',desc:intro,root:'../',current:'about',
    body:`<div class="wrap studio">
      <div class="identity"><img src="../img/logo.png" alt="Danono Studio"><div>
        <h1>Danono Studio</h1><h2>來自台灣的獨立軟體工作室</h2>
        <p>${intro}</p>
        <div class="textlinks"><a href="../software/index.html">瀏覽作品</a><a href="../guides/index.html">教學中心</a><a href="https://github.com/danono-studio">GitHub ↗</a><a href="https://ko-fi.com/danonostudio">支持開發者</a></div>
      </div></div>
      <div class="numbers"><div><b>${apps.length}</b>軟體作品</div><div><b>${stats.length}</b>公開下載</div><div><b>${fmt(sum)}</b>累計下載</div></div>
      <h2>各軟體下載次數</h2>
      ${stats.map(({app:a,count,date})=>`<div class="metric">
        <img src="../${a.icon}" alt=""><a href="../history/index.html?app=${a.slug}">${a.name}</a>
        <i><span style="width:${sum ? count/sum*100 : 0}%"></span></i><b>${fmt(count)}</b>
        <time>${date ? when(date) : ''}</time></div>`).join('')}
      <p class="fine">統計時間（台灣） · GitHub Releases</p>
      <p class="fine">統計 GitHub Releases 公開版本的 EXE 和 ZIP 下載次數，包含重複下載及更新，不代表使用人數。</p>
      <h2 class="works">版本紀錄與作品</h2>
      <div class="portfolio">${apps.map(a=>`<a href="../software/${a.slug}/index.html"><img src="../${a.icon}" alt=""><b>${a.name}</b><small>${a.soon ? '尚未公開下載' : 'v'+a.version}</small></a>`).join('')}</div>
    </div>`
  });
  const how = {
    'pc-mate':['電腦空間不足時，開啟硬碟空間分析，找出佔用空間最大的資料夾。清理前請先備份重要檔案。','想看硬體資訊或評估升級時，切換到硬體頁面。'],
    'danono-gear':['在「滑鼠」分頁點滑鼠上的按鍵就能改功能，改好後按「套用到滑鼠」；改錯可以按「復原」。','動態燈效在「燈光」分頁，點一種就開始，不用按「套用」。'],
    'rgb-hub':['先選擇要一起控制或分開設定的裝置，再選擇燈效並查看即時預覽。','記憶體燈效沒有反應時，請確認已安裝 PawnIO，並關閉其他軟體對同一裝置的燈效控制。'],
    'danono-remote':['勾選要接續的對話，先按「試跑」確認能正常運作，再按黃色按鈕。','執行時不要切換視窗，也不要複製東西。跑完會列出成功幾個和沒成功的原因。'],
    'danono-mic':['先在基本頁確認靜音與增益，用錄音試聽檢查音量。','搭配 PD200X 時，可切換到 EQ 等化器調整音色。其他麥克風僅提供基本控制。']
  };
  page('guides/index.html',{
    title:'教學中心｜Danono Studio',desc:'從下載到第一次使用',root:'../',current:'guides',
    body:`<div class="wrap lessons"><h1>教學中心</h1><p>選擇軟體，依序查看安裝與使用步驟。</p>
    <div class="jump">${stats.map(({app:a})=>`<a href="#${a.slug}"><img src="../${a.icon}" alt="">${a.name}</a>`).join('')}</div>
    <a class="toolLink" href="../verify/index.html">先核對下載檔</a> · <a class="toolLink" href="../index.html#safe">下載須知</a>
    ${stats.map(({app:a})=>`<article id="${a.slug}">
      <h2>${a.name}</h2><p>${esc(a.requires)}</p>
      <div class="lesson"><div><h3>安裝與更新</h3><ol>${a.install.map((line,i)=>`<li>${esc(a.slug==='danono-mic' && !i ? '執行安裝檔，只會安裝給目前使用者，不需要系統管理員權限。' : line)}</li>`).join('')}</ol>
      <h3>查看畫面</h3>${(how[a.slug]||[]).map(t=>`<p>${esc(t)}</p>`).join('')}
      <div class="textlinks"><a href="../software/${a.slug}/index.html">完整功能與需求</a><a href="../faq/index.html">常見問題</a></div></div>
      <div>${a.shots.slice(a.slug==='pc-mate'?1:0,a.slug==='pc-mate'?3:2).map(s=>`<a class="shot" href="../${s.src}"><img loading="lazy" src="../${thumb(s.src)}" alt="${esc(s.alt)}"></a>`).join('')}</div>
      </div></article>`).join('')}</div>`
  });
}
module.exports={studio,totals};
