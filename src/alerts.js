(() => {
  const bell=document.querySelector('.bell');
  const bellLabel=bell.title;
  const dialog=document.querySelector('.alerts');
  const toggle=dialog.querySelector('input');
  const mark=dialog.querySelector('.read-all');
  const items=[...dialog.querySelectorAll('[data-product]')];
  const key='danono.alerts.v1';
  let state;
  function storageError(){
    dialog.querySelector('.local-note').textContent=dialog.querySelector('.local-note').dataset.disabled;
    toggle.disabled=true;
  }
  function read(){
    let saved;
    try{saved=JSON.parse(localStorage.getItem(key));}catch{ storageError(); }
    state={enabled:saved?.enabled!==false,seen:{...saved?.seen}};
    for(const {dataset:d} of items){
      if(typeof state.seen[d.product]!=='string')state.seen[d.product]=d.version;
    }
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify(state));}catch{storageError();}
  }
  function newer(now,old) {
    const a=now.split('.').map(Number), b=old.split('.').map(Number);
    for(let i=0;i<Math.max(a.length,b.length);i++){
      const diff=(a[i]||0)-(b[i]||0);
      if(diff)return diff>0;
    }
    return false;
  }
  function render(){
    let total=0;
    toggle.checked=state.enabled;
    for(const item of items) {
      const {product,version}=item.dataset;
      const fresh=state.enabled && newer(version,state.seen[product]);
      if(fresh)total++;
      item.querySelector('em').hidden=!fresh;
      item.classList.toggle('fresh',fresh);
    }
    const badge=bell.querySelector('span');
    badge.hidden=!total;
    badge.textContent=String(total);
    bell.setAttribute('aria-label',bellLabel+(total?' ('+total+')':''));
    mark.disabled=!total;
  }
  function acknowledge(item){
    const {product,version}=item.dataset;
    if(newer(version,state.seen[product]))state.seen[product]=version;
  }
  read();save();render();
  bell.hidden=false;
  bell.onclick=()=>dialog.showModal();
  dialog.querySelector('.close-alert').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
  for(const item of items)item.onclick=()=>{acknowledge(item);save();render();dialog.close();};
  mark.onclick=()=>{items.forEach(acknowledge);save();render();};
  toggle.onchange=()=>{state.enabled=toggle.checked;items.forEach(acknowledge);save();render();};
  window.addEventListener('storage',e=>{if(e.key===key){read();render();}});
  window.addEventListener('pageshow',()=>{read();render();});

  const picker=document.querySelector('.feed-picker');
  if(!picker)return;
  const select=picker.querySelector('select'), copy=picker.querySelector('button'), link=picker.querySelector('a');
  const label=copy.textContent;
  let timeout;
  function choose(){
    link.href='../'+select.value;
    link.textContent=select.value.split('/').slice(-2).join('/')+' ↗';
    copy.textContent=label;
  }
  select.hidden=copy.hidden=false;
  const app=new URLSearchParams(location.search).get('app');
  if(items.some(x=>x.dataset.product===app))select.value='software/'+app+'/rss.xml';
  choose();
  select.onchange=choose;
  copy.onclick=async()=>{
    const url=new URL(select.value,link.dataset.base).href;
    try{
      await navigator.clipboard.writeText(url);
      showCopyToast();
      copy.textContent='✓ '+copy.dataset.done;
      clearTimeout(timeout);
      timeout=setTimeout(()=>{copy.textContent=label;},1800);
    }catch{window.prompt(copy.dataset.copy,url);}
  };
})();
