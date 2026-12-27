const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { englishRelease, localize } = require('./src/locales');
const { feeds } = require('./src/updates');
const history = require('./src/history.json');
const apps = require('./src/data').filter(a=>!a.soon);
const base = 'https://danono-studio.github.io/';
const read = file=>fs.readFileSync(path.join(__dirname,file),'utf8');

test('三款軟體依版本讀取英文，首頁與時間軸、RSS 共用內容', t=>{
  for (const app of apps) {
    const {slug,repo} = app;
    const tag = 'v99.0';
    const marker = slug==='rgb-hub' ? '**English**' : '### English';
    const row = {tag,published:'2026-12-01',body:marker+'\r\nFixed:\r\n- **One & <two>:** text\n- Next\n### 简体中文\n中文'};
    history[slug].push(row);
    t.after(()=>history[slug].splice(history[slug].indexOf(row),1));
    const href = 'https://github.com/danono-studio/'+repo+'/releases/tag/'+tag;
    const link = '<a href="'+href+'">Release</a>';
    const home = '<div class="log"><b>'+link+'</b><span>中文</span></div>';
    const timeline = '<details data-app="'+slug+'"><summary><b>App　'+tag+'</b><em>最新版本</em><span>中文</span></summary><div class="notes">中文</div>'+link+'</details>';
    for (const missing of [false,true]) {
      if (missing) row.body = '只有中文';
      const html = localize(home,'index.html','','en',base);
      const details = localize(timeline,'history/index.html','../','en',base);
      const expected = missing ? 'English notes are not available yet.' : 'One &amp; &lt;two&gt;';
      for (const page of [html,details]) {
        assert.ok(page.includes('<span>'+expected+'</span>'));
        assert.ok(page.includes(href));
        assert.doesNotMatch(page,/中文/);
      }
      for (const [,feed] of feeds(details,'en',[app],base)) {
        const item = feed.split('<item>').find(s=>s.includes(href));
        assert.ok(item.includes(missing ? expected : 'One &amp;amp; &amp;lt;two&amp;gt;: text'));
      }
    }
  }
});

test('Mic 保留模擬檢查與未實測事項，英文原文優先',()=>{
  const notes = (tag,body)=>englishRelease('danono-mic',tag,body).notes;
  assert.match(notes('v3.4.3'),/40 simulated regression checks passed. No physical microphone/);
  assert.match(notes('v3.4.4'),/42 simulated checks passed. The confirmation dialog was not tested manually/);
  assert.equal(notes('v3.4.4','**English**\n- New\n**繁體中文**\n中文'),'• New');
});

test('歷史清單從數字頁碼 1 開始', async()=>{
  const {syncOne} = require('./src/sync');
  const app = apps.find(a=>a.slug==='pc-mate');
  const prev = require('./src/releases.json')[app.slug];
  const release = {tag_name:prev.tag,published_at:'2026-12-01',assets:prev.files.map(f=>({
    ...f,digest:'sha256:'+f.sha,download_count:0
  }))};
  const result = await syncOne(app,prev,[],async (repo,endpoint)=>{
    if (endpoint==='/latest') return release;
    assert.equal(endpoint,'?per_page=100&page=1');
    return [release];
  },async url=>({status:200,headers:{get:key=>key==='content-length'?prev.files.find(f=>url.endsWith(f.name)).size:null}}));
  assert.deepEqual(result.warnings,[]);
});

test('缺英文說明只提醒，同步警告才回傳失敗（不部署）',async()=>{
  for (const mode of ['ok','missing','warning']) {
    const process = {argv:[],env:{}};
    const warnings = [];
    const modules = {
      'node:fs':{writeFileSync(){},renameSync(){}},
      './src/releases.json':{},'./src/history.json':{},'./build':{},
      './src/sync':{syncOne:async()=>({
        release:{tag:'v99'},history:[{tag:'v99',body:mode==='missing'?'中文':'### English\n- Fix'}],
        checks:[],warnings:mode==='warning'?['failed']:[]
      })}
    };
    await vm.runInNewContext(read('update.js'),{
      process,__dirname,require:id=>modules[id]??require(id),
      console:{log(){},warn:(...args)=>warnings.push(args.join(' ')),error:assert.fail}
    });
    assert.equal(process.exitCode,mode==='warning'?1:undefined);
    if (mode==='missing') assert.match(warnings.join(' '),/PC Mate v99.*英文/);
  }
});

test('僅語言子目錄的 404 轉址一次',()=>{
  for (const [pathname,is404,expected] of [
    ['/en/missing',true,'/en/404.html'],['/zh-cn/a/b',true,'/zh-cn/404.html'],
    ['/en/404.html',true],['/zh-cn/404.html',true],['/missing',true],['/en/about/',false]
  ]) {
    let redirect;
    vm.runInNewContext(read('src/locale.js'),{
      URL,location:{href:new URL(pathname,base).href,replace:url=>redirect=url},
      document:{currentScript:{src:base+'locale.js'},querySelector:()=>is404,addEventListener(){}}
    });
    assert.equal(redirect,expected);
  }
});

test('深連結、連續切分頁、語言連結與上一頁下一頁',()=>{
  const location = new URL(base+'?test=1#rgb-hub');
  const events = new EventTarget();
  const addEventListener = events.addEventListener.bind(events);
  const fire = name=>events.dispatchEvent(new Event(name));
  const tabs = ['pc-mate','rgb-hub'].map(slug=>Object.assign(new EventTarget(),{dataset:{slug},labels:[{}]}));
  const link = Object.assign(new EventTarget(),{href:base+'en/'});
  const element = {style:{},classList:{add(){},toggle(){}},querySelector:()=>element,addEventListener};
  const document = {
    currentScript:{src:base+'locale.js'},addEventListener,querySelector:()=>element,
    querySelectorAll:s=>s==='.switch input'?tabs:s==='.languages a'?[link]:[],
    fonts:{ready:Promise.resolve()}
  };
  let replacements = 0;
  const history = {replaceState:(_,title,hash)=>{replacements++;location.hash=hash;}};
  const ctx = vm.createContext({window:events,document,location,history,URL,Event,addEventListener,scrollY:0,ResizeObserver:class{observe(){}}});
  vm.runInContext(read('src/locale.js'),ctx);
  vm.runInContext(read('src/site.js'),ctx);
  fire('DOMContentLoaded');
  assert.ok(tabs[1].checked);
  for (const i of [0,1,0,1]) {
    tabs.forEach((tab,j)=>tab.checked=i===j);
    tabs[i].dispatchEvent(new Event('click'));
    tabs[i].dispatchEvent(new Event('change'));
    assert.equal(link.href,base+'en/?test=1#'+tabs[i].dataset.slug);
  }
  assert.equal(replacements,4);
  for (const [event,i] of [['hashchange',0],['pageshow',1]]) {
    tabs[i].checked=false;
    location.hash=tabs[i].dataset.slug;
    fire(event);
    assert.ok(tabs[i].checked);
  }
  assert.equal(replacements,4);
});
