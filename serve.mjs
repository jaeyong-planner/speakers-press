import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const types={'/index.html':'text/html','/styles.css':'text/css','/app.js':'text/javascript',
  '/assets/cover-ai-service-planning.jpg':'image/jpeg','/assets/cover-built-anyway.jpg':'image/jpeg','/assets/cover-aiux.jpg':'image/jpeg','/assets/cover-vlam.jpg':'image/jpeg','/assets/kv-characters.webp':'image/webp',
  '/assets/fonts/gowun-batang-400.woff':'font/woff','/assets/fonts/gowun-batang-700.woff':'font/woff','/assets/fonts/pretendard-400.woff':'font/woff','/assets/fonts/pretendard-700.woff':'font/woff'};
for(const slug of ['ai-service-planning','against-the-odds','vlam','aiux'])for(let i=1;i<=10;i++)types['/assets/previews/'+slug+'/p'+String(i).padStart(2,'0')+'.webp']='image/webp';
export function start(port=4173){
  const server=http.createServer(async(req,res)=>{
    const path=req.url.split('?')[0];
    const file=path==='/'?'/index.html':path;
    if(path==='/favicon.ico'){res.writeHead(204).end();return;}
    if(!Object.hasOwn(types,file)){res.writeHead(404).end('Not found');return;}
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
    try{
      const bytes=await readFile(new URL('.'+file,import.meta.url));
      res.writeHead(200,{'Content-Type':types[file]+(types[file].startsWith('image')||types[file].startsWith('font')?'':'; charset=utf-8'),'X-Content-Type-Options':'nosniff'}).end(req.method==='HEAD'?undefined:bytes);
    }catch{res.writeHead(500).end('Unable to read site file');}
  });
  return server.listen(port,'127.0.0.1');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const server=start(Number(process.env.PORT||4173));
  server.on('listening',()=>console.log('http://127.0.0.1:'+server.address().port+'/'));
}
