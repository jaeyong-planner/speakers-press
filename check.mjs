import assert from 'node:assert/strict';
import {readdir,readFile,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const root=fileURLToPath(new URL('.',import.meta.url));
const required=['index.html','styles.css','app.js','README.md','check.mjs','serve.mjs'];
const purchases=[
  ['https://product.kyobobook.co.kr/detail/S000222131925','https://www.amazon.com/dp/B0HP88W9BR','https://www.amazon.co.jp/dp/B0H7W2VX5K'],
  ['https://product.kyobobook.co.kr/detail/S000222131921','https://www.amazon.com/dp/B0HH978Y4T','https://www.amazon.co.jp/dp/B0HFZWX2B5'],[]
];
const official=[
  ['상호','스피커스 (Speakers)'],['대표','정재용'],['사업자등록번호','280-19-02474 (동화성세무서 · 간이과세자)'],
  ['출판사 신고번호','제 2026-000208 호 (2026-12-01, 화성시 동탄구)'],['국립중앙도서관 발행자번호','(979-11) 223651']
];
const bookPaths=['books/ai-service-planning','books/against-the-odds','books/aiux'];
const paths=['','about','books',...bookPaths,'serial','serial/the-first-question','serial/a-second-reading','tech','tech/sharing-a-chapter','faq','signup','me','privacy','terms','kakao'];
const patterns={
  phone:/(?<!\d)(?:\+82[-. ]?1[016789]|01[016789])[-. ]?\d{3,4}[-. ]?\d{4}(?!\d)/,
  email:/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i,
  account:/(?<![\w-])(?:\d{2,6}-\d{2,7}-\d{2,8}(?:-\d{1,4})?|\d{10,16})(?![\w-])/,
  birth:/(?<!\d)(?:(?:19|20)\d{2}[-./년 ]?(?:0[1-9]|1[0-2])[-./월 ]?(?:0[1-9]|[12]\d|3[01])|\d{6}-[1-4]\d{6})(?!\d)/,
  key:/(?:sk-|gh[pousr]_|dsk_|eyJ)[A-Za-z0-9_.-]{8,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/
};
async function scan(dir){
  for(const entry of await readdir(dir,{withFileTypes:true})){
    if(entry.name==='.git'&&entry.isDirectory())continue;
    assert(!/^\.env(?:\.|$)/i.test(entry.name),'environment file found');
    assert(!entry.isSymbolicLink(),'symbolic link found');
    const file=join(dir,entry.name);
    if(entry.isDirectory()){await scan(file);continue;}
    const data=await readFile(file,'utf8');
    const cleaned=data.replaceAll('280-19-02474','').replaceAll('2026-12-01','');
    for(const [kind,pattern] of Object.entries(patterns))assert(!pattern.test(cleaned),'pattern '+kind+' in '+entry.name);
  }
}
function makeRenderer(code){
  const nodes=new Map();
  const document={querySelector(selector){
    if(!nodes.has(selector))nodes.set(selector,{innerHTML:'',addEventListener(){},querySelector(){return {textContent:''};}});
    return nodes.get(selector);
  },querySelectorAll(){return [];}};
  const location={hash:'#/'};
  const ctx=vm.createContext({document,location,window:{addEventListener(){}}});
  vm.runInContext(code,ctx);
  return path=>{location.hash='#/'+path;vm.runInContext('render()',ctx);return {
    body:document.querySelector('main').innerHTML,footer:document.querySelector('#imprint').innerHTML};};
}
function hrefs(html){return Array.from(html.matchAll(/\bhref="([^"]+)"/g),m=>m[1]);}
function checkPublication(html){
  for(const [label,value] of official)assert(html.includes('<dt>'+label+'</dt><dd>'+value+'</dd>'),'missing imprint '+label);
}
try{
  for(const name of required)assert((await stat(join(root,name))).isFile(),name);
  const html=await readFile(join(root,'index.html'),'utf8');
  assert(/<footer\b[\s\S]*id="imprint"[\s\S]*<\/footer>/.test(html),'footer binding');
  const render=makeRenderer(await readFile(join(root,'app.js'),'utf8'));
  const allowed=new Set(paths);
  for(const path of paths){
    const {body,footer}=render(path);
    assert(body.includes('<h1>')&&!body.includes('페이지를 찾을 수 없어요'),'unavailable route '+path);
    checkPublication(footer);
    if(path==='about')checkPublication(body);
    const urls=hrefs(body);
    assert.deepEqual(urls.filter(x=>/^https?:/.test(x)),purchases[bookPaths.indexOf(path)]||[]);
    if(path===bookPaths[2])assert(body.includes('출간 예정'),'AIUX status');
    if(path==='signup')assert.equal((body.match(/<button disabled>/g)||[]).length,2);
    for(const url of [...hrefs(html),...urls]){
      if(url.startsWith('#/'))assert(allowed.has(url.slice(2)),'unknown route '+url);
      else if(url.startsWith('#'))assert(html.includes('id="'+url.slice(1)+'"'),'missing anchor');
      else if(url.startsWith('./'))assert((await stat(join(root,url))).isFile(),'missing resource');
      else assert(url==='data:,'||purchases.flat().includes(url),'unexpected URL');
    }
  }
  assert(render('unknown-path').body.includes('페이지를 찾을 수 없어요'));
  await scan(root);
  console.log('PASS | files=6 | primary screens=13 | support screens=3 | purchase links=6 | imprint fields=5 | broken internal links=0 | sensitive patterns=0 | env files=0');
}catch(error){console.error('FAIL | '+error.message);process.exitCode=1;}
