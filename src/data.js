// 不會隨版本改變的軟體資料。版本、日期、檔案和檢查碼由 update.js 從 GitHub 抓（src/releases.json）。
// files 的 match 用來在發版檔案裡認出要下載哪一個；檔名規則改了要一起改。
// 括號抓的是檔名裡的版本號，必須和發版標籤相同。
// soon: true 代表還沒有公開發版：只顯示介紹，沒有下載按鈕。發版後拿掉 soon，補上 repo 和 files。


module.exports = [
  {
    slug: 'pc-mate', repo: 'PCMate', name: 'PC Mate',
    langs: '繁中／簡中／EN', icon: 'img/pc-mate.png',
    summary: '給玩家的電腦助手：清理垃圾、看硬體、跑分，檢查遊戲跑不跑得動。',
    intro: '免費的 Windows 遊戲玩家助手。看硬碟被什麼佔滿、檢查遊戲跑不跑得動、安全清理垃圾，也能幫燕雲十六聲的裝備評分。',
    os: 'Windows 10（2004 起）或 11，64 位元，需 WebView2',
    requires: 'Windows 10（2004 以上）或 Windows 11，64 位元，需要 Microsoft Edge WebView2（多數電腦已內建）。',
    files: [
      { label: '下載安裝版', match: /^PCMate_Setup_v([\d.]+)_x64\.exe$/ },
      { label: '下載免安裝版', match: /^PCMate-v([\d.]+)-win-x64\.zip$/ },
    ],
    shots: [
      { src: 'img/zh-tw-home.png', alt: 'PC Mate 首頁' },
      { src: 'img/zh-tw-space.png', alt: 'PC Mate 硬碟空間分析' },
      { src: 'img/zh-tw-hardware.png', alt: 'PC Mate 硬體頁面' },
      { src: 'img/zh-tw-gear.png', alt: 'PC Mate 裝備評分' },
    ],
    shotNote: '截圖使用範例資料。',
    features: [
      ['燕雲十六聲', '裝備評分、洗詞條建議、打法分析、造船成本計算。'],
      ['遊戲', '整理各平台遊戲庫、比對電腦跑不跑得動、遊戲前關閉背景程式。'],
      ['硬碟', '看哪些資料夾最佔空間、每週報告、影片整理。'],
      ['清理', '只勾選安全項目，檔案先進資源回收筒。'],
      ['硬體', '零件資訊、跑分、效能排行、升級模擬、台灣價格紀錄。'],
    ],
    install: [
      '安裝版：執行安裝檔，不需要系統管理員權限，可以選資料夾。',
      '免安裝版：在 zip 上按右鍵選「解壓縮全部」，再執行 PCMate.exe。不要直接在 zip 裡執行。',
      '兩種版本都會自己更新，也共用同一份設定。',
    ],
    notes: [
      'PC Mate 沒有遙測，截圖和報告都留在你的電腦。',
      '裝備評分與傷害估計非官方數值，僅供參考。',
      '各遊戲與品牌名稱屬原公司所有，PC Mate 與它們沒有隸屬或合作關係。',
    ],
    links: [['回報問題', 'https://github.com/danono-studio/PCMate/issues'], ['贊助作者（Ko-fi）', 'https://ko-fi.com/danonostudio']],
  },
  {
    slug: 'rgb-hub', repo: 'RGB-LazyHub', name: 'RGB Hub',
    langs: '繁中／簡中／EN', icon: 'img/rgbhub.ico',
    summary: '一個視窗控制全機燈效：主機板、顯示卡、記憶體、滑鼠與鍵盤。',
    intro: '用一個清楚的視窗控制電腦上的 RGB 燈光。硬體控制使用內含的 OpenRGB，不用帳號。',
    before: '安裝需要管理員權限；控制記憶體燈光（部分舊主機板也是）要另外安裝 PawnIO 驅動程式。',
    os: 'Windows 10／11 64 位元。安裝及啟動 OpenRGB 需管理員權限，記憶體燈效及部分舊主機板需 PawnIO。',
    requires: 'Windows 10 或 11，64 位元。安裝時與 OpenRGB 啟動時需要管理員權限。',
    files: [
      { label: '下載安裝版', match: /^RGB_Hub_Setup_([\d.]+)\.exe$/ },
    ],
    shots: [
      { src: 'img/dark-zh.png', alt: 'RGB Hub 深色模式' },
      { src: 'img/light-zh.png', alt: 'RGB Hub 明亮模式' },
    ],
    features: [
      ['燈效', '32 種燈效分成四類，附即時預覽。'],
      ['分開設定', '全部裝置一起，或每個裝置各自設定。'],
      ['情境', '快速情境、隨機燈效、自動輪播與設定檔。'],
      ['省事', '系統匣常駐，鎖定電腦時可自動關燈。'],
      ['控制中心', '依時段或遊戲自動換設定檔、分區燈效、備份與還原。'],
    ],
    install: [
      '執行安裝檔。更新時直接執行新版安裝檔，設定會保留。',
      '要控制記憶體燈光，另外安裝 PawnIO 驅動程式；部分較舊的主機板也需要。',
    ],
    notes: [
      '同一個裝置只用一套燈光軟體，請在其他廠商軟體裡關掉燈效控制。',
      '光敏感者請避免「閃爍」「警示燈」「閃電」燈效。',
      '目前只在一台電腦上測試過硬體，歡迎回報其他裝置的使用情況。',
      '以 GNU GPL v3 授權釋出，內含 OpenRGB。',
    ],
    links: [
      ['回報問題', 'https://github.com/danono-studio/RGB-LazyHub/issues'],
      ['授權條款', 'https://github.com/danono-studio/RGB-LazyHub/blob/HEAD/LICENSE'],
      ['第三方元件', 'https://github.com/danono-studio/RGB-LazyHub/blob/HEAD/THIRD_PARTY.md'],
      ['PawnIO 驅動', 'https://github.com/namazso/PawnIO.Setup/releases'],
      ['支援裝置清單', 'https://openrgb.org/devices.html'],
    ],
  },
  {
    slug: 'danono-mic', repo: 'Danono-Mic', name: 'Danono Mic',
    langs: '繁中', icon: 'img/mic-icon.png',
    summary: 'Maono PD200X 完整控制，其他麥克風可做基本控制。非 Maono 官方產品。',
    intro: '用來取代 Maono PD200X 原廠軟體的麥克風控制程式，也能控制其他麥克風。非 Maono 官方產品。',
    os: 'Windows',
    requires: 'Windows。只安裝給目前使用者，不需要系統管理員權限。',
    files: [
      { label: '下載安裝版', match: /^Danono_Mic_Setup_([\d.]+)\.exe$/ },
    ],
    shots: [
      { src: 'img/danono-mic-basic.jpg', alt: 'Danono Mic 基本頁' },
      { src: 'img/danono-mic-eq.jpg', alt: 'Danono Mic EQ 等化器' },
    ],
    features: [
      ['PD200X', '增益、靜音、耳機與監聽、降噪、壓縮器、限幅器、EQ、燈光、設定檔。'],
      ['其他麥克風', '靜音、增益、音量表、錄音試聽、設為 Windows 預設。'],
      ['快捷操作', '按鍵通話與全域快捷鍵（預設皆未設定）。'],
      ['自動化', '鎖定或閒置時靜音、校準增益、依程式切換設定檔。'],
    ],
    install: ['到本頁下載安裝檔並執行。', '程式常駐系統匣，內建更新。'],
    notes: [
      'Maono 與 PD200X 為原公司商標，本程式非其官方產品。',
      'PD200X 通訊協定參考 letopg/pd200x-linux。',
    ],
    links: [['回報問題', 'https://github.com/danono-studio/Danono-Mic/issues'], ['協定參考專案', 'https://github.com/letopg/pd200x-linux']],
  },
  {
    slug: 'danono-remote', repo: 'Danono-Remote', name: 'Danono Remote',
    langs: '繁中／EN', icon: 'img/danono-remote-icon.png',
    summary: '一鍵替多個 Claude Code 對話開啟 Remote Control。非 Anthropic 官方工具。',
    intro: '重開電腦後，舊對話的 Remote Control 不會自己接回來。勾選一次，之後按一個按鈕全部開啟。非官方工具，與 Anthropic 無關。',
    os: 'Windows 10／11 64 位元、Claude 桌面版及支援 Remote Control 的訂閱',
    requires: 'Windows 10／11 64 位元、Claude 桌面版，以及能使用 Remote Control 的 Claude 訂閱。',
    files: [
      { label: '下載免安裝版', match: /^Danono_Remote_([\d.]+)\.zip$/ },
    ],
    shots: [{ src: 'img/danono-remote.png', alt: 'Danono Remote 主畫面' }],
    shotNote: '截圖裡的對話是範例。',
    features: [
      ['一鍵開啟', '勾選對話，按一個按鈕，逐一開啟 Remote Control。'],
      ['自動略過', '已連線、有草稿和同名的對話會略過。'],
      ['開機自動', '可以設成登入 Windows 後自動執行。'],
      ['先試跑', '試跑不會送出任何東西。'],
      ['不連網', '程式本身不連網，不碰密碼或金鑰。'],
    ],
    install: [
      '在 zip 上按右鍵選「解壓縮全部」，再執行 DanonoRemote.exe。不用安裝。',
      '第一次請先在任一對話手動輸入 /remote-control，看完官方說明並同意。',
      '執行時不要碰鍵盤滑鼠，按 Esc 可以停止。',
      '移除時先取消勾選「登入 Windows 後自動開啟」，再刪掉整個資料夾。',
    ],
    notes: [
      '只支援 Windows 版 Claude 桌面 app，Claude 改版後可能失效。',
      '開著 Remote Control 的對話，能從登入你帳號的裝置操作這台電腦。只勾需要的。',
      '「已連線」依 Claude 的本機狀態檔判斷，不是官方介面，請在手機上確認。',
      '1.0.0 只在一台 Windows 11 電腦上測過，建議先按「試跑」。',
      'Claude 與 Anthropic 為原公司商標，本工具非其官方產品。',
      '以 MIT 授權釋出。',
    ],
    links: [
      ['回報問題', 'https://github.com/danono-studio/Danono-Remote/issues'],
      ['授權條款', 'https://github.com/danono-studio/Danono-Remote/blob/HEAD/LICENSE'],
    ],
  },
  {
    slug: 'danono-power', name: 'Danono Power', soon: true,
    langs: '繁中', icon: 'img/danono-power-icon.png',
    summary: 'CyberPower UPS 管理：停電自動關機、停電紀錄、用電報告。非 CyberPower 官方產品。',
    intro: '透過 USB 控制 CyberPower 的 UPS 不斷電系統，用來取代 PowerPanel Personal。非 CyberPower 官方產品。',
    os: 'Windows 10／11 64 位元、USB 連接的 CyberPower UPS，安裝需管理員權限',
    requires: 'Windows 10／11 64 位元，CyberPower UPS 以 USB 連接電腦。安裝需要系統管理員權限。',
    shots: [
      { src: 'img/danono-power-status.png', alt: 'Danono Power 目前狀態' },
      { src: 'img/danono-power-outage.png', alt: 'Danono Power 停電分析' },
    ],
    shotNote: '截圖使用範例資料。',
    features: [
      ['即時狀態', '電量、可用時間、負載、電壓、耗電曲線。'],
      ['停電保護', '停電時自動關機或休眠，沒登入、鎖定時也有效。'],
      ['紀錄與報告', '停電紀錄、用電量、電費與碳排估計、CSV 匯出。'],
      ['其他', '排程關機、電池自我測試、停電演練、Email 通知。'],
    ],
    install: [
      '用 USB 線把 UPS 接到電腦。',
      '建議先解除安裝 PowerPanel，避免兩套程式同時控制 UPS。',
      '執行安裝檔。裝新版會直接覆蓋，設定和紀錄保留。',
    ],
    notes: [
      '只在 CP1500PFCLCDa TW 實機使用過。其他 USB 連接的 CyberPower 機型沒有測過。',
      '裝好後請自己試一次停電關機，確認你的機型和電腦能正常動作。',
      '不支援 PowerPanel Cloud 與手機 App。',
      'CyberPower 與 PowerPanel 為原公司商標，本程式非其官方產品。',
    ],
    links: [],
  },
];
