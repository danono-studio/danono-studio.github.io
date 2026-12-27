const {spawn}=require('node:child_process');
const path=require('node:path');
const interval=30*60*1000;
function watch(start=spawn, later=setTimeout, warn=console.warn) {
  // 以新行程讀入最新快取，完成才安排下一次，避免同一監看器重疊執行。
  function run() {
    const child=start(process.execPath,[path.join(__dirname,'..','update.js')],{stdio:'inherit',windowsHide:true});
    child.once('error',err=>console.error(err.message));
    child.once('close',code=>{
      if(code!==0) warn('部分同步未完成，稍後重試');
      later(run,interval);
    });
  }
  run();
}
module.exports={watch};
