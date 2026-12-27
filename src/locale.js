(() => {
  const root = new URL('.', document.currentScript.src);
  const here = new URL(location.href);
  const folder = here.pathname.match(/^\/(en|zh-cn)\//)?.[1];
  if (folder && document.querySelector('meta[property="og:url"][content$="/404.html"]')) {
    const target = '/' + folder + '/404.html';
    if (here.pathname !== target) {
      location.replace(target);
      return;
    }
  }
  // 僅初次從根網址進站才推測語言，保留分享連結與語言專屬網址。
  if (here.pathname === root.pathname && !here.search && !here.hash) {
    let language;
    try { language = localStorage.getItem('studio-language'); } catch {}
    if (!['zh-Hant-TW','zh-Hans','en'].includes(language)) {
      const browser = navigator.language;
      language = /^zh-(CN|SG|Hans)/i.test(browser) ? 'zh-Hans' : /^en/i.test(browser) ? 'en' : 'zh-Hant-TW';
    }
    if (language !== 'zh-Hant-TW') location.replace(new URL(language === 'en' ? 'en/' : 'zh-cn/',root));
  }
  document.addEventListener('DOMContentLoaded',()=>{
    for (const link of document.querySelectorAll('.languages a')) {
      const sync = ()=>{
        const url = new URL(link.href);
        url.hash = location.hash;
        url.search = location.search;
        link.href=url.href;
      };
      sync();
      addEventListener('hashchange',sync);
      addEventListener('tabchange',sync);
      addEventListener('pageshow',sync);
      link.addEventListener('click',()=>{
        try {localStorage.setItem('studio-language',link.lang);} catch {}
      });
    }
  });
})();
