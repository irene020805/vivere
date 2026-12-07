// Tiny static file server for local preview: node serve.js
const http=require('http'),fs=require('fs'),path=require('path');
const root=__dirname, port=process.env.PORT||5173;
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.json':'application/json'};
http.createServer((req,res)=>{
  let p=decodeURIComponent(req.url.split('?')[0]); if(p.endsWith('/'))p+='index.html';
  const f=path.join(root,path.normalize(p));
  if(!f.startsWith(root))return res.writeHead(403).end();
  fs.readFile(f,(e,d)=>{ if(e){return fs.readFile(path.join(root,'404.html'),(e2,nf)=>{res.writeHead(404,{'Content-Type':'text/html'});res.end(e2?'Not found':nf)})}
    res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(d)});
}).listen(port,()=>console.log('VIVERE running at http://localhost:'+port));
