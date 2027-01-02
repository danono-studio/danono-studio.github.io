const history = require('./history.json');
const { summarize } = require('./release.js');

function extras(released, gh, dl, esc) {
  const files = released.flatMap(a => a.files.map((f,i) => ({
    name:f.name, size:f.size, sha:f.sha, url:dl(a,f), slug:a.slug,
    title:a.name + ' v' + a.version + ' · ' + (/\.zip$/i.test(f.name) ? '免安裝版 ZIP' : '安裝版 EXE'),
    install:a.slug === 'pc-mate' ? a.install[i] : a.slug === 'danono-mic' ? '執行安裝檔，只會安裝給目前使用者，不需要系統管理員權限。' : [a.before,a.install[0]].filter(Boolean).join(' '),
    issues:gh + '/' + a.repo + '/issues'
  })));

  function guide(root) {
    return `<dialog class="guide" aria-labelledby="guide-title" data-files="${esc(JSON.stringify(files))}">
      <button class="dismiss" aria-label="關閉">×</button>
      <small>下載引導</small>
      <h2 id="guide-title">已送出下載請求</h2>
      <strong></strong><code></code>
      <ol>
        <li>等瀏覽器完成下載，確認來源是本站或 GitHub 的 danono-studio。</li>
        <li>請先<a class="verifyLink" href="${root}verify/index.html">核對 SHA-256 檢查碼</a>。若不符或防毒軟體偵測到威脅，請勿執行。</li>
        <li>確認相符且沒有威脅警示後，再依下方說明操作。<p></p></li>
      </ol>
      <p>安裝檔沒有數位簽章，SmartScreen 可能顯示警告。</p>
      <div class="btns"><a class="btn verifyLink" href="${root}verify/index.html">驗證檔案</a><a class="manual">安裝教學</a><a class="retry">重新下載</a></div>
    </dialog>`;
  }

  function render(page) {
    page('verify/index.html', {
      current:'verify', root:'../', title:'檔案驗證｜Danono Studio',
      desc:'在瀏覽器內比對下載檔的 SHA-256，不上傳檔案。',
      body:`<div class="wrap tools">
        <h1>檔案<span>驗證</span></h1>
        <p>在你的裝置上比對 SHA-256，檔案不會上傳。</p>
        <div class="panel verify">
          <label for="target">要核對的版本</label>
          <select id="target"><option value="">自動比對所有官網現行下載檔</option>
            ${files.map(f=>`<option value="${f.name}">${esc(f.title)}</option>`).join('')}
          </select>
          <label class="drop">
            <svg viewBox="0 0 48 48" width="52" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M24 4 41 11V22Q41 36 24 44Q7 36 7 22V11Z"/><path d="m16 23 6 6 11-12"/></svg>
            <b>將 EXE 或 ZIP 拖曳到這裡</b>
            <span>選擇檔案</span><input type="file" aria-label="選擇下載檔案">
          </label>
          <output role="status" aria-live="polite"></output>
          <noscript>請啟用 JavaScript，或使用軟體頁上的 PowerShell 指令。</noscript>
        </div>
        <aside>檢查碼相符僅代表檔案與本站列出的版本一致，無法取代病毒掃描。請核對來源，若檢查碼不符或偵測到威脅，請勿執行。</aside>
        <p><a href="../software/index.html">各軟體檢查碼</a>　<a href="../index.html#safe">下載須知與問題回報</a></p>
      </div>`
    });
    const entries = released.flatMap(a => (history[a.slug] || []).map(r=>({a,r})))
      .sort((x,y)=>Date.parse(y.r.published)-Date.parse(x.r.published));
    const date = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'});
    page('history/index.html', {
      current:'log', root:'../', title:'更新時間軸｜Danono Studio',
      desc:'查閱各款軟體歷次公開發版內容，依軟體及版本搜尋。',
      body:`<div class="wrap tools">
        <h1>更新<span>時間軸</span></h1>
        <p>依發佈時間排序，點開版本查看更新內容。</p>
        <div class="filters" hidden>
          <select aria-label="篩選軟體"><option value="">所有軟體</option>${released.map(a=>`<option value="${a.slug}">${a.name}</option>`).join('')}</select>
          <input type="search" placeholder="搜尋版本或關鍵字" aria-label="搜尋版本或關鍵字">
          <span role="status"></span>
        </div>
        <div class="timeline">
        ${entries.map(({a,r})=>{
          const body = r.body.replace(/\r/g,'');
          // 歷史安裝警告不作為現行操作指示。
          const zh = body.split(/^(?:#+\s*|\*\*)繁體中文.*$/m)[1];
          const notes = (zh ? zh.split(/^(?:#+\s*|\*\*)(?:简体中文|English).*$/m)[0] : body).replace(/^.*(?:仍要執行|仍然執行|Run anyway).*$/gim,'').trim();
          return `<details data-app="${a.slug}">
            <summary><time>${date.format(new Date(r.published))}</time>
            <span><b>${a.name}　${esc(r.tag)}</b>${a.tag === r.tag ? '<em>最新版本</em>' : r.preview ? '<em>預覽版</em>' : ''}
            <span>${esc(summarize(notes))}</span></span></summary>
            <div class="notes">${esc(notes.replace(/\*\*|\x60/g,'').replace(/^[-*] /gm,'• ') || '此版本未提供說明。')}</div>
            <a href="${gh}/${a.repo}/releases/tag/${encodeURIComponent(r.tag)}">查看 GitHub 原始發版紀錄 ↗</a>
          </details>`;
        }).join('')}
        </div>
      </div>`
    });
  }
  return { guide, render };
}
module.exports = extras;
