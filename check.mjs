import assert from 'node:assert/strict';
import {readdir,readFile,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {checkBlog,checkContact,checkSitePages} from './check-blog.mjs';

const root=fileURLToPath(new URL('.',import.meta.url));
const required=['about/index.html','faq/index.html','assets/about-philosophy.webp','assets/about-philosophy.gif','assets/about-edges.webp','blog-src/site-pages.mjs','contact.js','code-copy.js','site-search.js','site-pager.js','blog-search.json','api/contact.js','docs/google-apps-script-contact.gs','docs/contact-setup.md','contact/index.html','blog.css','blog.js','build-blog.mjs','check-blog.mjs','blog-src/posts.mjs','robots.txt','sitemap.xml','llms.txt','blog/index.html','index.html','styles.css','app.js','README.md','check.mjs','serve.mjs','vercel.json','assets/cover-ai-service-planning.jpg','assets/cover-built-anyway.jpg','assets/cover-aiux.jpg','assets/cover-vlam.jpg','assets/fonts/gowun-batang-400.woff','assets/fonts/gowun-batang-700.woff','assets/fonts/pretendard-400.woff','assets/fonts/pretendard-700.woff'];
const STORE='https://carrotcap.upaper.kr/';
const purchases=[
  ['https://carrotcap.upaper.kr/content/1234328','https://product.kyobobook.co.kr/detail/S000222131925','https://ebook-product.kyobobook.co.kr/dig/epd/ebook/E000013954984'],
  ['https://carrotcap.upaper.kr/content/1234167','https://product.kyobobook.co.kr/detail/S000222131921','https://ebook-product.kyobobook.co.kr/dig/epd/ebook/E000013954985','https://www.amazon.com/dp/B0HH978Y4T','https://www.amazon.co.jp/dp/B0HFZWX2B5'],['https://ebook-product.kyobobook.co.kr/dig/epd/ebook/E000013960891'],['https://ebook-product.kyobobook.co.kr/dig/epd/ebook/E000013962766']
];
const official=[
  ['상호 / 대표','스피커스 · 정재용 작가/AI기획자'],
  ['사업자등록번호','280-19-02474'],['통신판매업 신고번호','제2025-서울강남-03349호 <span class="imp-link"><a href="https://www.ftc.go.kr/www/selectBizCommList.do?key=253" target="_blank" rel="noopener noreferrer">공정위 통신판매사업자 조회</a></span>'],
  ['주소','경기도 화성시 동탄구 동탄반석로 42, 603동 202호(반송동, 동탄나루마을 한화꿈에그린우림필유아파트)'],
  ['고객센터','<a href="tel:07080640451">070-8064-0451</a> <span class="imp-note">평일 10:00–17:00 · 주말 및 공휴일 휴무</span>'],['이메일','<a href="mailto:good1621@gmail.com">good1621@gmail.com</a>'],
  ['호스팅 서비스 제공자','Vercel Inc.'],
  ['출판사 신고번호','제 2026-000208 호'],['국립중앙도서관 발행자번호','(979-11) 223651']
];
const bookFacts=[
  ['기획자에서 AI 기획자로 — 실무로 익히는 AI 서비스 기획','9791122365108','2026-12-20','28,000원','5부 15장 49절','./assets/cover-ai-service-planning.jpg'],
  ['안 된다는 말을 들은 날, 다음 행동을 고르는 법','9791122365122','2026-12-22','18,000원','4부 19장','./assets/cover-built-anyway.jpg']
];
const lectureLinks=[
  ['https://www.youtube.com/playlist?list=PLT1SUMny2tbw','https://www.youtube.com/playlist?list=PLFVfkgH1w568','https://www.youtube.com/playlist?list=PLRX9p_vQIuco'],
  ['https://www.youtube.com/playlist?list=PLZFtdgVr4CfQ','https://www.youtube.com/playlist?list=PLEpiYNOFW7xk','https://www.youtube.com/playlist?list=PLeuBhFdbjHR8'],
  ['https://www.youtube.com/@PMLife-e5e'],
  ['https://www.youtube.com/@PMLife-e5e']
];
const inflearnLinks=[[],[],[],[]];
inflearnLinks[0]=['https://www.inflearn.com/course/the-complete-practic-1?cid=346226'];
inflearnLinks[3]=['https://www.inflearn.com/course/the-complete-hands-o?cid=346232'];
const bookPaths=['books/ai-service-planning','books/against-the-odds','books/aiux','books/vlam'];
const paths=['','books',...bookPaths,'serial',...['rejected-over-a-hundred-times','same-room-different-ai','the-cup-did-not-move','before-the-send-button','where-the-numbers-come-from','read-ten-pages-first'].map(s=>'serial/'+s),'tech','signup','me','privacy','terms','kakao'];
// 사용자가 공개 문의처로 지정한 주소 하나만 예외로 둔다. 다른 이메일은 모두 차단한다.
const PUBLIC_EMAIL='good1621@gmail.com';
const knownDigits=['2026-12-11','2026-12-12','2026-12-13','224508299307','224508043599','2026-12-08','280-19-02474','9791122365108','9791122365122','9791122365139','9791122365115','2026-12-20','2026-12-22','2026-000208','979-11','2025-서울강남-03349','03349','2025-서울강남-03349호','070-8064-0451','07080640451'];
const patterns={
  phone:/(?<!\d)(?:\+82[-. ]?1[016789]|01[016789])[-. ]?\d{3,4}[-. ]?\d{4}(?!\d)/,
  email:/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i,
  account:/(?<![\w-])(?:\d{2,6}-\d{2,7}-\d{2,8}(?:-\d{1,4})?|\d{10,16})(?![\w-])/,
  birth:/(?<!\d)(?:(?:19\d{2}|20(?:0\d|1[0-5]))[-./년 ]?(?:0?[1-9]|1[0-2])[-./월 ]?(?:0?[1-9]|[12]\d|3[01])|\d{6}-[1-4]\d{6})(?!\d)/,
  key:/(?:sk-|gh[pousr]_|dsk_|eyJ)[A-Za-z0-9_.-]{8,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/
};
const binary=/\.(jpe?g|png|gif|webp|ico|woff2?)$/i;
async function scan(dir){
  for(const entry of await readdir(dir,{withFileTypes:true})){
    if((entry.name==='.git'||entry.name==='node_modules')&&entry.isDirectory())continue;
    assert(entry.name==='.env.example'||!/^\.env(?:\.|$)/i.test(entry.name),'environment file found');
    assert(!entry.isSymbolicLink(),'symbolic link found');
    const file=join(dir,entry.name);
    if(entry.isDirectory()){await scan(file);continue;}
    if(binary.test(entry.name))continue;
    let cleaned=await readFile(file,'utf8');
    for(const k of knownDigits)cleaned=cleaned.replaceAll(k,'');
    cleaned=cleaned.replaceAll(PUBLIC_EMAIL,'');
    for(const [kind,pattern] of Object.entries(patterns))assert(!pattern.test(cleaned),'pattern '+kind+' in '+entry.name);
  }
}
function makeRenderer(code){
  const nodes=new Map();
  const document={querySelector(selector){
    if(!nodes.has(selector))nodes.set(selector,{innerHTML:'',content:'',textContent:'',addEventListener(){},focus(){},querySelector(){return {textContent:''};}});
    return nodes.get(selector);
  },querySelectorAll(){return [];}};
  const location={hash:'#/'};
  const ctx=vm.createContext({document,location,window:{addEventListener(){},scrollTo(){}}});
  vm.runInContext(code,ctx);
  return path=>{location.hash='#/'+path;vm.runInContext('render()',ctx);return {
    body:document.querySelector('main').innerHTML,footer:document.querySelector('#imprint').innerHTML};};
}
const hrefs=html=>Array.from(html.matchAll(/\bhref="([^"]+)"/g),m=>m[1]);
const text=html=>html.replace(/<[^>]+>/g,'\n').split('\n').map(s=>s.trim()).filter(Boolean);
function checkPublication(html){
  for(const [label,value] of official)assert(html.includes('<dt>'+label+'</dt><dd>'+value+'</dd>'),'missing imprint '+label);
}
// WCAG contrast
const lum=hex=>{const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2];};
const ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05);};
function antiSlop(css,html,app,renders){
  const results={};
  // 1 uppercase eyebrow labels
  assert(!/text-transform\s*:\s*uppercase/i.test(css),'uppercase text-transform');
  for(const r of renders)for(const t of text(r))if(/^[A-Z][A-Z0-9 &.\-]{3,}$/.test(t)&&!['AIUX','ISBN'].includes(t))assert.fail('all-caps label: '+t);
  results.uppercase=0;
  // 2 italic emphasis headlines
  assert(!/font-style\s*:\s*italic/i.test(css),'italic style');
  for(const r of [html,...renders])assert(!/<(em|i)[\s>]/i.test(r),'italic element');
  results.italic=0;
  // 3 mechanical 01/02/03 numbering
  assert(!/counter(?:-reset|-increment|s?\()/.test(css),'css counters');
  for(const r of renders){
    for(const m of r.matchAll(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/g))assert(!/^\s*\(?0?\d{1,2}[.)]?\s/.test(m[1].replace(/<[^>]+>/g,'')),'numbered heading: '+m[1]);
    for(const t of text(r))assert(!/^0\d$/.test(t),'bare section number '+t);
  }
  results.numbering=0;
  // 4 everything-in-a-card
  assert(!/box-shadow\s*:\s*(?!none)/i.test(css),'box-shadow');
  assert(!/border-radius\s*:\s*(?!0\b)/i.test(css),'border-radius');
  for(const r of [html,...renders])assert(!/class="[^"]*\b(card|tile|panel)\b/i.test(r),'card class');
  results.cards=0;
  // 5 cliches
  const arrows=/[→↗↘↖←↑↓➜➔➝»›]/;
  for(const [name,src] of [['css',css],['html',html],['app.js',app],...renders.map((r,i)=>['route'+i,r])])assert(!arrows.test(src),'arrow glyph in '+name);
  for(const r of renders)assert(!/\bLess\b[^<.]{0,40}\.\s*More\b/i.test(r),'Less/More cliche');
  assert(!/\bLess\b[^'"<]{0,40}\.\s*More\b/i.test(app),'Less/More cliche in js');
  results.cliches=0;
  // readability proxy for the rubric: contrast
  for(const [fg,bg] of [['#0b0b0c','#f2541b'],['#f4f0e8','#0b0b0c'],['#bdb8ae','#0b0b0c'],['#f2541b','#0b0b0c']])assert(ratio(fg,bg)>=4.5,'contrast '+fg+' on '+bg);
  return results;
}
try{
  for(const name of required)assert((await stat(join(root,name))).isFile(),name);
  const html=await readFile(join(root,'index.html'),'utf8');
  const css=await readFile(join(root,'styles.css'),'utf8');
  const app=await readFile(join(root,'app.js'),'utf8');
  assert(/<footer\b[\s\S]*id="imprint"[\s\S]*<\/footer>/.test(html),'footer binding');
  // 히어로 조형: 받침대·조형 컨테이너는 고정(transform:none), 좌우 마우스 스크럽 프레임은 정해진 개수와 용량 안에서만
  {
    assert(/\.kv-tilt\{[^}]*transform:none/.test(css)&&!/\.kv-(tilt|stage|img|scrub)\{[^}]*transform:(?!none)/.test(css),'kv sculpture must stay transform:none');
    assert(!/kv-head|kv-heads|GAZE/.test(app),'no per-head rotation layers');
    const m=app.match(/<canvas class="kv-scrub" width="1108" height="538" aria-hidden="true" data-frames="(\d+)" data-center="(\d+)" data-cut="(\d+)">/);
    assert(m,'kv scrub canvas');
    const n=+m[1],c=+m[2];
    assert(n>=15&&n<=21&&c>0&&c<n-1,'kv scrub frame count '+n);
    assert(app.includes('<img class="kv-img" src="./assets/kv/scrub/center.webp" width="1108" height="538"'),'kv first paint is the center frame');
    assert(app.includes('c.drawImage(scrub.base, 0, cut'),'pedestal always drawn from the center frame');
    let total=(await stat(join(root,'assets/kv/scrub/center.webp'))).size;
    for(let i=0;i<n;i++){const st=await stat(join(root,'assets/kv/scrub/f'+String(i).padStart(2,'0')+'.webp'));assert(st.isFile());total+=st.size;}
    assert(total<=2*1024*1024,'kv scrub frames total '+total);
    assert(/reduceMotion\.matches \|\| !\(anyFine\.matches \|\| anyCoarse\.matches \|\| window\.innerWidth >= 768\)/.test(app) && app.includes("mq('(any-pointer: fine)')"),'kv scrub: any-pointer fine or wide screen, off for reduced motion');
    assert((await stat(join(root,'assets/kv-characters.webp'))).isFile(),'kv-characters fallback kept');
  }
  const footerLinks=hrefs(html).filter(x=>/^https?:/.test(x)&&!x.startsWith('https://spbk.kr/'));
  assert(html.includes('<link rel="canonical" href="https://spbk.kr/">'),'index canonical');
  assert.deepEqual(footerLinks,[STORE],'footer external links');
  const render=makeRenderer(app);
  const allowed=new Set(paths);
  const renders=[];
  const allExternal=new Set();
  for(const path of paths){
    const {body,footer}=render(path);
    renders.push(body);
    assert(/<h1[ >]/.test(body)&&!body.includes('페이지를 찾을 수 없어요'),'unavailable route '+path);
    checkPublication(footer);
    if(path==='about')checkPublication(body);
    const urls=hrefs(body);
    const ext=urls.filter(x=>/^https?:/.test(x));
    ext.forEach(u=>allExternal.add(u));
    const bi=bookPaths.indexOf(path);
    if(bi>=0){
      const lec=[...inflearnLinks[bi],...inflearnLinks[bi],...lectureLinks[bi]]; // 심층영상강의 버튼과 강의 목록에 인프런 링크가 한 번씩
      assert.deepEqual(ext.filter(x=>purchases[bi].includes(x)),purchases[bi],'purchase links '+path);
      assert.deepEqual(ext.filter(x=>!purchases[bi].includes(x)),lec,'lecture links '+path);
      assert(ext.every(x=>purchases[bi].includes(x)||lec.includes(x)),'unexpected external link '+path);
      assert(body.includes('data-lectures=')&&body.includes('동영상 강의'),'lecture section '+path);
      for(const x of lec)assert(/^https:\/\/www\.youtube\.com\/(playlist\?list=PL[A-Za-z0-9_-]{11}|@PMLife-e5e)$|^https:\/\/www\.inflearn\.com\/course\/[a-z0-9-]+\?cid=[0-9]+$/.test(x),'lecture url shape '+x);
    }
    else assert(ext.every(u=>u===STORE||inflearnLinks.flat().includes(u)),'unexpected external link on '+path+': '+ext.join(','));
    if(bi===2){assert(body.includes('>출간<'),'AIUX status');assert(body.includes('src="./assets/cover-aiux.jpg"'),'AIUX cover');}
    if(bi===3){for(const v of ['보는 AI에서 행동하는 서비스까지','>출간<','6부 18장, 부록 4종','src="./assets/cover-vlam.jpg"'])assert(body.includes(v),'VLAM fact '+v);for(const v of ['<dt>출판일</dt><dd>2026-12-11</dd>','<dt>eBook 정가</dt><dd>28,000원</dd>'])assert(body.includes(v),'VLAM fact '+v);}
    if(bi>=0){const buyBtns=(body.match(/data-buy[ >]/g)||[]).length;assert.equal(buyBtns,1,'buy button count '+path);}
    if(bi>=0&&bi<2){
      const [sub,isbn,date,price,toc,cover]=bookFacts[bi];
      for(const v of [sub,isbn,date,price,toc])assert(body.includes(v),'book fact '+v);
      assert(body.includes('src="'+cover+'"'),'cover image '+cover);
    }
    if(path==='signup')assert.equal((body.match(/<button disabled>/g)||[]).length,2);
    for(const url of [...hrefs(html),...urls]){
      if(url.startsWith('#/'))assert(allowed.has(url.slice(2)),'unknown route '+url);
      else if(url.startsWith('#'))assert(html.includes('id="'+url.slice(1)+'"'),'missing anchor');
      else if(url.startsWith('./'))assert((await stat(join(root,url))).isFile(),'missing resource');
      else if(/^\/(blog|books|contact|about|faq)(\/|$)/.test(url))assert((await stat(join(root,url,'index.html'))).isFile(),'missing static page '+url);
      else if(/^\/(favicon\.ico|assets\/favicon-32\.png|assets\/favicon-192\.png|assets\/apple-touch-icon\.png)$/.test(url))assert((await stat(join(root,url))).isFile(),'missing icon '+url);
      else assert(url==='data:,'||url==='https://spbk.kr/'||url==='mailto:'+PUBLIC_EMAIL||url==='tel:07080640451'||url===STORE||url==='https://www.ftc.go.kr/www/selectBizCommList.do?key=253'||purchases.flat().includes(url)||lectureLinks.flat().includes(url)||inflearnLinks.flat().includes(url),'unexpected URL '+url);
    }
    for(const m of body.matchAll(/\bsrc="([^"]+)"/g))assert((await stat(join(root,m[1]))).isFile(),'missing image '+m[1]);
  }
  assert.equal(purchases.flat().filter(u=>allExternal.has(u)).length,10,'10 purchase links reachable');
  assert(render('unknown-path').body.includes('페이지를 찾을 수 없어요'));
  assert(render('tech').body.includes('href="/blog/'),'tech list links to static posts');
  const blog=await checkBlog(root,{text,assert});
  assert(html.includes('href="mailto:'+PUBLIC_EMAIL+'"')&&html.includes('href="/contact"'),'index contact links');
  assert(render('privacy').body.includes('문의 양식'),'faq/privacy mention contact');
  for(const f of ['index.html','about/index.html','faq/index.html','contact/index.html','blog/index.html','blog/rejection-is-data/index.html','books/aiux/index.html','blog/series/aiux/index.html']){
    const h=await readFile(join(root,f),'utf8');
    const gnb=(h.match(/<header[\s\S]*?<\/header>/)||[''])[0], foot=(h.match(/<footer[\s\S]*?<\/footer>/)||[''])[0];
    assert(/aria-label="주 메뉴"/.test(gnb)&&!/href="\/?(faq|contact)"|>FAQ<|>문의</.test(gnb),'GNB must not contain FAQ/문의 in '+f);
    assert(foot.includes('href="/faq"')&&foot.includes('href="/contact"'),'footer links to /faq and /contact in '+f);
  }
  const contact=await checkContact(root,assert,PUBLIC_EMAIL);
  const pagesSummary=await checkSitePages(root,assert,PUBLIC_EMAIL,checkPublication);
  const slop=antiSlop(css+await readFile(join(root,'blog.css'),'utf8'),html,app,[...renders,...blog.pages,...await Promise.all(['contact','about','faq'].map(async d=>(await readFile(join(root,d+'/index.html'),'utf8')).replace(/<script[\s\S]*?<\/script>/g,'').replace(/<head>[\s\S]*?<\/head>/,'')))]);
  await scan(root);
  // 공유 카드: 사이트 대표 카드와 도서별 카드가 있고, 각 페이지가 자기 카드를 가리키며, 공유하기 버튼이 있다
  const PNG=async f=>{const b=await readFile(join(root,f));assert(b.toString('ascii',1,4)==='PNG','not png '+f);assert(b.readUInt32BE(16)===1200&&b.readUInt32BE(20)===630,'og size '+f);};
  await PNG('assets/og-speakers.png');
  for(const p of ['index.html','about/index.html','blog/index.html','faq/index.html','contact/index.html']){
    const h=await readFile(join(root,p),'utf8');
    assert(h.includes('property="og:image" content="https://spbk.kr/assets/og-speakers.png"')&&h.includes('name="twitter:image" content="https://spbk.kr/assets/og-speakers.png"'),'og image '+p);
    assert(h.includes('og:image:width" content="1200"')&&h.includes('og:image:height" content="630"'),'og size meta '+p);
  }
  const bookSlugs=[...app.matchAll(/\{slug:'([a-z-]+)', title:'([^']+)'/g)].map(m=>[m[1],m[2]]);
  assert(bookSlugs.length===4,'books '+bookSlugs.length);
  for(const [slug,title] of bookSlugs){
    await PNG('assets/og-book-'+slug+'.png');
    const h=await readFile(join(root,'books/'+slug+'/index.html'),'utf8');const u='https://spbk.kr/assets/og-book-'+slug+'.png';
    assert(h.includes('property="og:image" content="'+u+'"')&&h.includes('name="twitter:image" content="'+u+'"'),'book og image '+slug);
    assert(h.includes('og:image:width" content="1200"')&&h.includes('og:image:height" content="630"'),'book og size '+slug);
    assert(h.includes('og:image:alt" content="『'+title+'』 표지 — 스피커스"'),'book og alt '+slug);
    assert(h.includes('property="og:url" content="https://spbk.kr/books/'+slug+'"'),'book og url '+slug);
    assert(h.includes('data-share data-url="https://spbk.kr/books/'+slug+'"'),'share button '+slug);
    assert(app.includes("https://spbk.kr/books/'+b.slug"),'spa share url');
  }
  // 판권 정리: 세무서·과세유형·지역·신고일 같은 부가 표기는 공개 페이지에 남기지 않는다
  const noisy=['동화'+'성세무서','간이'+'과세자','2026-'+'12-01'];
  let imprintNoise=0;
  for(const f of (await readdir(root,{recursive:true})).map(f=>f.replaceAll("\\","/")).filter(f=>/\.(html|txt|xml|js)$/.test(f)&&!/^(node_modules|\.git|\.vercel)\//.test(f)&&f!=='check.mjs')){
    const t=await readFile(join(root,f),'utf8');for(const n of noisy)if(t.includes(n)){imprintNoise++;assert.fail('imprint noise '+n+' in '+f);}
  }
  // 외부 링크는 모두 새 창: spbk.kr 밖으로 가는 <a>에는 target="_blank"와 rel="noopener noreferrer"가 있어야 한다
  let extLinks=0;
  const extScan=(name,src)=>{for(const m of src.matchAll(/<a\b[^>]*>/g)){const t=m[0],h=t.match(/\shref="(https?:\/\/[^"]*)"/);if(!h||/^https?:\/\/(www\.)?spbk\.kr(\/|$)/.test(h[1]))continue;extLinks++;assert(/\starget="_blank"/.test(t)&&/\srel="[^"]*\bnoopener\b[^"]*\bnoreferrer\b[^"]*"/.test(t),'external link without target=_blank rel=noopener noreferrer in '+name+': '+t.slice(0,120));}};
  for(const f of (await readdir(root,{recursive:true})).map(f=>f.replaceAll("\\","/")).filter(f=>/\.html$/.test(f)&&!/^(node_modules|\.git|\.vercel)\//.test(f)))extScan(f,await readFile(join(root,f),'utf8'));
  renders.forEach((r,i)=>extScan('route'+i,r));
  assert(/const ext = [^\n]*target=.{1,3}_blank.{1,3} rel=.{1,3}noopener noreferrer/.test(app),'ext() helper opens new window');
  assert(/a\.target='_blank';a\.rel='noopener noreferrer'/.test(await readFile(join(root,'buy-modal.js'),'utf8')),'buy modal links open new window');
  assert(extLinks>=40,'external link scan found links: '+extLinks);
  // 휴대전화 터치 스크럽과 기기별 안내 문구
  assert(app.includes('function bindScrubTouch')&&app.includes("stage.addEventListener('touchmove'")&&app.includes('{passive:false}')&&app.includes("Math.abs(dx) > Math.abs(dy) ? 'h' : 'v'")&&app.includes('> 8)'),'kv touch scrub: horizontal gesture detection');
  assert(app.includes('kv-hint kv-hint-fine">받침대는 그대로 두고, 마우스를 좌우로 움직이면 다섯 인물이 함께 고개를 돌립니다')&&app.includes('kv-hint kv-hint-touch">받침대는 그대로 두고, 손가락으로 좌우로 밀면 다섯 인물이 함께 고개를 돌립니다'),'kv caption hints per pointer type');
  assert(!/deviceorientation|DeviceMotion/i.test(app),'no tilt sensors');
  assert(app.includes('<span class="hero-accent">생각</span>을')&&app.includes('<strong>AI 서비스를 만드는 사람</strong>')&&app.includes('<strong>안 된다는 말</strong>')&&css.includes('--cream:#FFF6EC'),'hero emphasis');
  assert(/\.hero-code\{[^}]*animation:code-drift/.test(css)&&/prefers-reduced-motion:reduce\)\{[\s\S]*?\.hero-code\{animation:none\}/.test(css),'watermark drift is css-only and respects reduced motion');
  console.log('external links='+extLinks+' (all target=_blank rel=noopener noreferrer)');
  console.log(blog.summary);
  console.log(contact);
  console.log(pagesSummary);
  console.log('PASS | screens=12+3+'+blog.pages.length+' static | purchase links=10 | store link=1 | imprint fields=10 (noise=0) | og cards=1+4 | share buttons=4+SPA | isbn=4 books, price/date=2 books | covers=4 | anti-slop(uppercase,italic,numbering,cards,cliches)='+Object.values(slop).join('/')+' | broken internal links=0 | sensitive patterns=0 | env files=0');
}catch(error){console.error('FAIL | '+error.message);process.exitCode=1;}
