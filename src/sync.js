const {toRelease}=require('./release');
const {historyFor}=require('./history');

function downloadURL(repo,tag,name) {
  return 'https://github.com/danono-studio/'+repo+'/releases/download/'+tag+'/'+name;
}

// 只抓標頭，不下載套件，不記錄 GitHub 暫時性的轉址參數。
async function probe(repo,tag,file,send=fetch) {
  const url=downloadURL(repo,tag,file.name);
  let status='unknown', code=null;
  try {
    const res=await send(url,{method:'HEAD',signal:AbortSignal.timeout(15000)});
    code=res.status;
    const length=res.headers.get('content-length');
    if (code===404 || code===410) status='missing';
    if (code===200 && length!==null && !/text\/html/.test(res.headers.get('content-type')||'')) {
      status=Number(length)===file.size ? 'available' : 'mismatch';
    }
  } catch {}
  return {url,status,code,checked:new Date().toISOString()};
}

async function syncOne(app, previous, cached, request, send) {
  const warnings=[];
  let release=previous, history=cached||[], checks;
  async function check(r) {
    const results=await Promise.all(r.files.map(f=>probe(app.repo,r.tag,f,send)));
    results.forEach((x,i)=>{
      if(x.status!=='available') warnings.push(r.files[i].name+' '+x.status+' HTTP '+(x.code||'—'));
    });
    return results;
  }
  try {
    const latest=toRelease(app,await request(app.repo,'/latest'));
    const rows=await historyFor(app.repo,(repo,p)=>request(repo,'?per_page=100&page='+p));
    if (!rows.some(r=>r.tag===latest.tag && !r.preview)) throw Error('正式版與歷史清單不同步');
    const next=await check(latest);
    if(next.some(x=>x.status!=='available') && previous) {
      if (JSON.stringify(latest.files)===JSON.stringify(previous.files) && latest.tag===previous.tag) checks=next;
      throw Error('連結尚未確認，保留上次的版本');
    }
    if(next.some(x=>x.status!=='available')) throw Error('無可用版本');
    release=latest;
    checks=next;
    const checked=new Date().toISOString();
    history=rows.map(r=>({...r,checked}));
  } catch(e) {
    warnings.push(e.message);
  }
  if (!release) throw Error(app.name+' 沒有可用版本');
  return {release,history,checks:checks||await check(release),warnings};
}
module.exports={downloadURL,probe,syncOne};
