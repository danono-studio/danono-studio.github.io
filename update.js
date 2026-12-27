// node update.js 單次同步。node update.js --watch 在本機持續檢查。
const fs=require('node:fs'), path=require('node:path');
const {syncOne}=require('./src/sync');
const {englishRelease}=require('./src/locales');
const apps=require('./src/data').filter(a=>!a.soon);
const api=process.env.GITHUB_API || 'https://api.github.com';
async function request(repo,endpoint) {
  const headers={Accept:'application/vnd.github+json','User-Agent':'site-builder'};
  if(api==='https://api.github.com' && process.env.GITHUB_TOKEN) headers.Authorization='Bearer '+process.env.GITHUB_TOKEN;
  const res=await fetch(api+'/repos/danono-studio/'+repo+'/releases'+endpoint,{headers,signal:AbortSignal.timeout(15000)});
  if(!res.ok) throw Error('GitHub API HTTP '+res.status);
  return res.json();
}
function save(name,data){
  const file=path.join(__dirname,'src',name+'.json');
  fs.writeFileSync(file+'.tmp',JSON.stringify(data,null,2)+'\n');
  fs.renameSync(file+'.tmp',file);
}
async function update() {
  const releases=require('./src/releases.json'), history=require('./src/history.json'), checks={};
  for(const a of apps) {
    const s=a.slug;
    const result=await syncOne(a,releases[s],history[s],request);
    console.log(a.name,releases[s]?.version,'→',result.release.version, result.checks.map(c=>c.status).join(', '));
    if(result.warnings.length) {
      process.exitCode=1;
      console.warn(a.name,result.warnings.join(' / '));
    }
    const tag=result.release.tag;
    const row=result.history.find(r=>r.tag===tag);
    if(!englishRelease(s,tag,row?.body)) {
      console.warn('提醒',a.name,tag,'尚未提供英文發版說明');
    }
    releases[s]=result.release;
    history[s]=result.history;
    checks[s]=result.checks;
  }
  save('history',history);
  save('releases',releases);
  save('checks',checks);
  require('./build');
}
if (process.argv.includes('--watch')) require('./src/watch').watch();
else update().catch(e=>{console.error(e.message);process.exitCode=1;});
