const zh = require('./zh-cn.json');
const history = require('./history.json');
const en = {...require('./en-core.json'),...require('./en-apps.json')};
const local = {
  "後":"后", "佔":"占", "隻":"只", "係":"系", "乾淨":"干净", "週":"周", "複製":"复制", "備份":"备份",
  "於": "于",
  "裡": "里",
  "數位簽章": "数字签名",
  "位元": "位",
  "安裝時": "安装时",
  "裝置": "设备",
  "網頁": "网页",
  "網際網路": "互联网",
  "應用程式": "应用程序",
  "連網": "联网",
  "程式碼": "代码",
  "連結": "链接",
  "說明": "说明",
  "開啟": "打开",
  "相容": "兼容",
  "空間": "空间",
  "系統匣": "系统托盘",
  "內建": "内置",
  "啟用": "启用",
  "執行檔": "可执行文件",
  "快速鍵": "快捷键",
  "隱私權": "隐私",
  "支援": "支持",
  "警示": "警告",
  "防毒軟體": "杀毒软件",
  "畫質": "画质",
  "等化器": "均衡器",
  "記錄": "记录",
  "帳戶": "账户",
  "資訊安全": "信息安全",
  "預設值": "默认值",
  "軟體": "软件",
  "硬體": "硬件",
  "檔案": "文件",
  "螢幕": "屏幕",
  "滑鼠": "鼠标",
  "記憶體": "内存",
  "網路": "网络",
  "設定檔": "配置文件",
  "設定": "设置",
  "檢查碼": "校验码",
  "預設": "默认",
  "資料夾": "文件夹",
  "硬碟": "硬盘",
  "資訊": "信息",
  "介面": "界面",
  "教學": "教程",
  "音訊": "音频",
  "影片": "视频",
  "軟件": "软件",
  "更新紀錄": "更新记录",
  "截圖": "截图",
  "程式": "程序",
  "連線": "连接",
  "資料": "数据",
  "儲存": "保存",
  "使用者": "用户",
  "身分": "身份",
  "工作列": "任务栏",
  "個資": "个人信息",
  "主機板": "主板",
  "驅動程式": "驱动程序",
  "按鈕": "按钮",
  "安裝檔": "安装包",
  "硬碟空間": "磁盘空间",
  "顯示卡": "显卡",
  "計畫": "计划",
  "畫面": "画面",
  "效能": "性能",
  "計算": "计算",
  "啟動": "启动",
  "智慧型": "智能",
  "重新整理": "刷新",
  "解壓縮": "解压",
  "下載檔": "下载文件",
  "排程": "计划",
  "執行": "运行",
  "使用說明": "使用说明",
  "聯絡": "联系",
  "解除安裝": "卸载",
  "日誌": "日志",
  "回報": "反馈",
  "訊息": "消息",
  "執行緒": "线程",
  "授權": "许可",
  "控制項": "控件",
  "版本紀錄": "版本记录",
  "繁中": "繁中",
  "簡中": "简中",
  "預覽": "预览",
  "繁體中文": "繁体中文",
  "帳號": "账号",
  "電腦": "电脑",
  "檔名": "文件名",
  "檔": "文件",
  "準備中": "准备中",
  "系統管理員": "管理员"
};
function replacer(table) {
  const keys = Object.keys(table).sort((a,b)=>b.length-a.length);
  const rx = new RegExp(keys.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
  return text=>text.replace(rx,key=>table[key]);
}
const english = replacer(en), simplified = replacer(local);
function translate(text,lang) {
  if(lang==='en') return english(text);
  if(lang==='zh-cn') return simplified(text).replace(/[一-鿿]/g,c=>zh[c]||c);
  return text;
}
const mic = {
  'v3.4.4':'- You are asked to confirm before overwriting or deleting a custom EQ preset.\n- After an update, the installer is automatically deleted to save disk space.\n\n42 simulated checks passed. The confirmation dialog was not tested manually. The installer is unsigned.',
  'v3.4.3':'Five fixes for muting, device switching and recording.\n\n- After idle auto-mute, pressing the microphone button to unmute no longer causes the microphone to be muted again immediately.\n- When you switch microphones while using push to talk, the previous microphone returns to its state before push to talk took over.\n- If you are holding the talk key when the window is minimized to the system tray, you must release it and press it again to activate the microphone.\n- Automatic calibration no longer clears test recordings that have not been exported.\n- The app switches back to the selected microphone automatically when you plug it back in.\n\n40 simulated regression checks passed. No physical microphone was used for testing. The installer is unsigned.',
  'v3.4.2':'Five fixes for muting, device switching and gain calibration. Muting stops calibration, switching devices ends the previous calibration, and disabling push to talk no longer applies the previous microphone state to the current device. Auto-mute restores state only on the same connection if the user has not changed it. Switching between push to talk and push to mute immediately rechecks the key state.\n\n23 simulated regression checks and an in-place Windows upgrade test passed. Recording on real hardware, USB reconnection and actual screen lock were not tested. The installer is unsigned.',
  'v3.4.1':'Start menu, desktop and taskbar icons refresh after updates. Existing pinned icons stay in place without duplicates.',
  'v3.4.0':'Setup finds the existing installation. You can keep settings when uninstalling. Other files are removed.',
  'v3.3.1':'Fixes for stuck mute after disabling push to talk, recording hangs when opening the microphone fails, lost settings after importing incompatible profiles, damaged profiles preventing launch and stale shortcuts on the profile page.',
  'v3.3.0':'New dinosaur and microphone icon. Features unchanged from 3.2.0.',
  'v3.2.0':'First public release. Black and yellow interface, full PD200X controls, basic mute, gain, level display and recording for other microphones, push to talk, automatic muting, automatic gain calibration and built-in updates.'
};
const remote = {
  'v1.0.0':'First public release. Tick the Claude Code chats you want to continue on your phone and start Remote Control for all of them with one click.\n\n- Connected chats, chats with a draft and chats that share a title are skipped.\n- A summary lists how many succeeded and why the others did not.\n- Dry run sends nothing.\n- Can run automatically after you sign in to Windows.\n\nThe final build passed 35 automated and 14 click tests in a simulated window. It has not yet sent the command to every chat in a real run, and has only been tested on one Windows 11 PC.',
};
const notesBySlug = {'danono-mic':mic,'danono-remote':remote};
const encode = s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const apps = require('./data');
const unavailable = 'English notes are not available yet.';
function englishRelease(slug,tag,body='') {
  const section = body.replace(/\r/g,'').split(/^[ \t]*(?:#{1,6}[ \t]+English|\*\*English\*\*)[ \t]*$/im)[1]
    ?.split(/^[ \t]*(?:#{1,6}[ \t]+|\*\*)(?:繁體中文|简体中文|簡體中文|繁体中文)/m)[0];
  const raw = section?.trim() || (Object.hasOwn(notesBySlug[slug] || {},tag) ? notesBySlug[slug][tag] : '');
  const lines = raw.replace(/^.*(?:Run anyway|SmartScreen|!\[).*$/gim,'')
    .replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').split('\n').map(s=>s.trim());
  const plain = s=>s.replace(/\*\*|\x60/g,'').trim();
  const bullet = /^(?:[-*+]|\d+[.)])\s+/;
  const first = lines.find(s=>bullet.test(s))?.replace(bullet,'') || lines.find(Boolean);
  if (!first) return null;
  const title = first.match(/^\*\*(.+?)\*\*/)?.[1];
  const summary = plain(title || first.split(/(?<=[.!?])\s/)[0]).replace(/[:：]$/,'');
  return {summary,notes:lines.map(s=>plain(s.replace(bullet,'• '))).join('\n').trim()};
}
function englishNotes(html) {
  const home = html.replace(/<div class="log">.*?<\/div>/g,block=>{
      const [,repo,tag] = block.match(/\/([^/"]+)\/releases\/tag\/([^"]+)"/) || [];
      const slug = apps.find(a=>a.repo===repo)?.slug;
      const row = history[slug]?.find(r=>r.tag===tag);
      const summary = englishRelease(slug,tag,row?.body)?.summary || unavailable;
      return block.replace(/<span>[^<]*<\/span>/,()=>'<span>'+encode(summary)+'</span>');
    });
  return home.replace(/<details data-app="([^"]+)">[\s\S]*?<\/details>/g,(block,slug)=>{
    const tag = block.match(/　([^<]+)<\/b>/)?.[1];
    const row = history[slug]?.find(r=>encode(r.tag).replace(/"/g,'&quot;')===tag);
    const release = englishRelease(slug,row?.tag,row?.body);
    return block.replace(/(<\/b>(?:<em>[^<]*<\/em>)?\s*<span>)[^<]*/,(_,start)=>start+encode(release?.summary || unavailable))
      .replace(/<div class="notes">[\s\S]*?<\/div>/,()=>'<div class="notes">'+encode(release?.notes || unavailable)+'</div>');
  });
}
const langs = [['','zh-Hant-TW','繁中'],['zh-cn','zh-Hans','简中'],['en','en','EN']];
function localize(html,file,root,lang,baseURL){
  const prefix=lang ? lang+'/' : '';
  const canonical = new URL(file.replace(/index\.html$/,''),baseURL).href;
  const relative = root==='/' ? '/' : (lang ? '../' : '') + root;
  let page = lang==='en' ? englishNotes(html) : html;
  if (lang) {
    page = translate(page,lang)
      .replace('lang="zh-Hant-TW"', 'lang="'+langs.find(l=>l[0]===lang)[1]+'"')
      .replaceAll('"'+canonical+'"','"'+new URL(prefix+file.replace(/index\.html$/,''),baseURL).href+'"');
    // 所有語言共用原圖和 CSS，各語言保留自己的 UI 訊息。
    page = page.replace(/(src|href)="((?:\.\.\/)*)(img\/[^"]+|(?:style|extras|studio)\.css)"/g,'$1="../$2$3"')
      .replaceAll('&quot;img/','&quot;../img/');
    if(file==='404.html') page=page.replace(/src="\/(site|extras)\.js"/g,'src="/'+prefix+'$1.js"').replace(/href="\/(?!img|style|studio|extras\.css)/g,'href="/'+prefix);
  }
  const links=langs.map(([dir,code,name])=>`<a lang="${code}" href="${relative}${dir ? dir+'/' : ''}${file}"${dir===lang?' aria-current="true"':''}>${name}</a>`).join('');
  const alternates=langs.map(([dir,code])=>`<link rel="alternate" hreflang="${code}" href="${baseURL}${dir?dir+'/':''}${file.replace(/index\.html$/,'')}">`).join('\n');
  return page.replace('</head>',`${alternates}
<link rel="stylesheet" href="${relative}studio.css">
<script src="${relative}locale.js"></script></head>`)
    .replace('</nav>',`</nav><div class="languages" aria-label="Language">${links}</div>`);
}
module.exports={langs,localize,translate,englishRelease};
