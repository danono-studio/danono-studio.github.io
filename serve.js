// 本機預覽：node serve.js，然後開 http://localhost:4178
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, 'site');
const types = { '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain', '.js': 'text/javascript; charset=utf-8', '.ico': 'image/x-icon', '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg' };
http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch { res.writeHead(400); return res.end(); }
  let file = path.join(root, p);
  if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  fs.readFile(file, (err, data) => {
    if (err) {
      return fs.readFile(path.join(root,'404.html'),(failure,html)=>{
        res.writeHead(failure?503:404,{'Content-Type':'text/html; charset=utf-8'});
        res.end(failure?'網站更新中，請稍後重試。':html);
      });
    }
    res.writeHead(200, { 'Content-Type': file.endsWith('rss.xml') ? 'application/rss+xml; charset=utf-8' : types[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(4178, '127.0.0.1',()=>{
  if (!process.argv.includes('--offline')) require('./src/watch').watch();
});
