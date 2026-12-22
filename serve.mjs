import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,join,extname,sep} from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const contactHandler=require('./api/contact.js');
const adminHandler=require('./api/admin/[[...path]].js');
const publicBlog=require('./api/public/blog.js');
const publicSitemap=require('./api/public/sitemap.js');
const publicLlms=require('./api/public/llms.js');
const publicApp=require('./api/public/app.js');
const root=fileURLToPath(new URL('.',import.meta.url));
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.woff':'font/woff','.png':'image/png','.ico':'image/x-icon','.xml':'application/xml','.txt':'text/plain','.json':'application/json'};
// 공개 범위: 루트의 사이트 파일, assets, blog, books, admin 아래만 서빙한다.
const publicRoots=['assets','blog','books','contact','about','faq','admin'];
const rootFiles=new Set(['favicon.ico','index.html','styles.css','app.js','blog.css','blog.js','share.js','tabs.js','buy-modal.js','contact.js','code-copy.js','site-search.js','site-pager.js','blog-search.json','robots.txt','sitemap.xml','llms.txt']);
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
async function readBody(req,limit){
  const chunks=[];let size=0;
  for await(const c of req){size+=c.length;if(size>limit)return null;chunks.push(c);}
  return Buffer.concat(chunks);
}
function dynamicBlog(){
  return ['redis','memory'].includes(process.env.SPEAKERS_STORE)||Boolean(process.env.SPEAKERS_DB_PROJECT_REF&&process.env.SPEAKERS_DB_PASSWORD&&process.env.SPEAKERS_DB_HOSTS);
}
export function start(port=4173){
  const server=http.createServer(async(req,res)=>{
    const path=req.url.split('?')[0];
    if(path==='/blog-search.json' && dynamicBlog()){await require('./api/public/search.js')(req,res);return;}
    if(path==='/api/contact'||path.startsWith('/api/admin')||path.startsWith('/api/public/')){
      const limit=path==='/api/contact'?4.5*1024*1024:400000;
      const body=await readBody(req,limit);
      if(!body){res.writeHead(413,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}).end('{"ok":false,"code":"too_large"}');return;}
      if(body.length)req.body=body.toString('utf8');
      if(path==='/api/contact'){await contactHandler(req,res);return;}
      if(path.startsWith('/api/admin')){await adminHandler(req,res);return;}
      if(path==='/api/public/sitemap'){await publicSitemap(req,res);return;}
      if(path==='/api/public/llms'){await publicLlms(req,res);return;}
      if(path==='/api/public/app'){await publicApp(req,res);return;}
      if(path==='/api/public/blog'){await publicBlog(req,res);return;}
      res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'}).end('Not found');return;
    }
    if(dynamicBlog()&&(path==='/blog'||path.startsWith('/blog/')||path.startsWith('/books/')||path==='/sitemap.xml'||path==='/llms.txt'||path==='/app.js')){
      if(path==='/sitemap.xml'){await publicSitemap(req,res);return;}
      if(path==='/llms.txt'){await publicLlms(req,res);return;}
      if(path==='/app.js'){await publicApp(req,res);return;}
      req.url='/api/public/blog?pathname='+encodeURIComponent(path);
      await publicBlog(req,res);return;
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
