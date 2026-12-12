import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,join,extname,sep} from 'node:path';
import {createRequire} from 'node:module';
const contactHandler=createRequire(import.meta.url)('./api/contact.js');
const root=fileURLToPath(new URL('.',import.meta.url));
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.webp':'image/webp','.woff':'font/woff','.png':'image/png','.ico':'image/x-icon','.xml':'application/xml','.txt':'text/plain','.json':'application/json'};
// 공개 범위: 루트의 사이트 파일, assets, blog, books 아래만 서빙한다.
const publicRoots=['assets','blog','books','contact','about','faq'];
const rootFiles=new Set(['favicon.ico','index.html','styles.css','app.js','blog.css','blog.js','share.js','tabs.js','buy-modal.js','contact.js','code-copy.js','site-search.js','blog-search.json','robots.txt','sitemap.xml','llms.txt']);
async function locate(path){
  let rel=decodeURIComponent(path).replace(/^\/+/,'');
  if(rel==='')rel='index.html';
  const top=rel.split('/')[0];
  if(!rootFiles.has(rel)&&!publicRoots.includes(top))return null;
  let file=resolve(root,rel);
  if(file!==root&&!file.startsWith(root.endsWith(sep)?root:root+sep))return null;
  try{if((await stat(file)).isDirectory())file=join(file,'index.html');}catch{return null;}
  return types[extname(file)]?file:null;
}
export function start(port=4173){
  const server=http.createServer(async(req,res)=>{
    const path=req.url.split('?')[0];
    
    if(path==='/api/contact'){
      // Vercel 함수와 같은 처리기를 로컬에서 실행한다 (본문 4.5MB 제한도 같게 둔다).
      const chunks=[];let size=0;
      for await(const c of req){size+=c.length;if(size>4.5*1024*1024){res.writeHead(413,{'Content-Type':'application/json'}).end('{"ok":false,"code":"too_large"}');return;}chunks.push(c);}
      if(chunks.length)req.body=Buffer.concat(chunks).toString('utf8');
      await contactHandler(req,res);return;
    }
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
    const file=await locate(path).catch(()=>null);
    if(!file){res.writeHead(404).end('Not found');return;}
    try{
      const bytes=await readFile(file);const t=types[extname(file)];
      res.writeHead(200,{'Content-Type':t+(t.startsWith('image')||t.startsWith('font')?'':'; charset=utf-8'),'X-Content-Type-Options':'nosniff'}).end(req.method==='HEAD'?undefined:bytes);
    }catch{res.writeHead(500).end('Unable to read site file');}
  });
  return server.listen(port,'127.0.0.1');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const server=start(Number(process.env.PORT||4173));
  server.on('listening',()=>console.log('http://127.0.0.1:'+server.address().port+'/'));
}
