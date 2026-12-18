// 기술 블로그 정적 출력 검증: 원고 수, 연재 순서, 메타, JSON-LD, 본문 발췌 이미지, AEO 패턴, sitemap/robots/llms.
import {readFile,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {SITE,PUBLISHED,posts,bookOrder,seriesOrder,labs,books} from './blog-src/posts.mjs';
import {faqGroups} from './blog-src/site-pages.mjs';
import {imageSize} from './blog-src/image-size.mjs';
const lectures=new Set(Object.values(books).map(b=>b.lecture[0]));
const labUrls=new Set(posts.filter(p=>p.kind==='lab').flatMap(p=>[p.lab.repo,p.lab.naver,p.lab.video,...p.lab.related.map(r=>r[0])]).concat(Object.values(labs).map(l=>l.source[0])));
const pubDate=p=>p.date||PUBLISHED;
const STORE='https://carrotcap.upaper.kr/';
export async function checkBlog(root,{text,assert}){
  const read=p=>readFile(join(root,p),'utf8');
  let s_blocks=0;const pages=[];const counts={posts:0,figs:0,faq:0,jsonld:0,links:0};
  assert(posts.length>=8&&posts.length<=500,'post count '+posts.length);
  assert.equal(new Set(posts.map(p=>p.slug)).size,posts.length,'unique slugs');
  for(const b of seriesOrder){const eps=posts.filter(p=>p.book===b).map(p=>p.ep).sort((x,y)=>x-y);assert(eps.length>=(labs[b]?1:2),'series '+b);assert.deepEqual(eps,eps.map((_,i)=>i+1),'episode order '+b);}
  const ldOf=html=>Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),m=>JSON.parse(m[1]));
  const types=lds=>lds.flatMap(x=>[].concat(x['@type']));
  async function common(path,html){
    const canon=html.match(/<link rel="canonical" href="([^"]+)">/);assert(canon&&canon[1]===SITE+path,'canonical '+path);
    for(const k of ['<title>','name="description"','property="og:title"','property="og:description"','property="og:url"','property="og:image"','<main id="main"','<h1'])assert(html.includes(k),'missing '+k+' in '+path);
    assert.equal((html.match(/<h1[ >]/g)||[]).length,1,'single h1 '+path);
    const lds=ldOf(html);counts.jsonld+=lds.length;
    for(const l of lds)assert.equal(l['@context'],'https://schema.org','json-ld context');
    for(const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
      let u=m[1];counts.links++;
      if(u.startsWith(SITE))u=u.slice(SITE.length)||'/';
      if(/^\/(favicon\.ico|assets\/favicon-32\.png|assets\/favicon-192\.png|assets\/apple-touch-icon\.png)$/.test(u)||/^\/#\//.test(u)||u==='/'||u==='data:,'||u==='#main'||u==='mailto:good1621@gmail.com'||u==='tel:07080640451')continue;
      if(/^https?:/.test(u)){assert(u===STORE||lectures.has(u)||u==='https://www.ftc.go.kr/www/selectBizCommList.do?key=253'||labUrls.has(u)||/^https:\/\/(carrotcap\.upaper\.kr|product\.kyobobook\.co\.kr|ebook-product\.kyobobook\.co\.kr|www\.amazon\.com|www\.amazon\.co\.jp|www\.inflearn\.com)\//.test(u),'unexpected URL '+u+' in '+path);continue;}
      const f=/\.[a-z0-9]+$/i.test(u)?u:u+'/index.html';
      assert((await stat(join(root,f))).isFile(),'broken link '+u+' in '+path);
    }
    pages.push(html.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<head>[\s\S]*?<\/head>/,''));
    return lds;
  }
  const idx=await read('blog/index.html');const ilds=await common('/blog',idx);
  assert(types(ilds).includes('Blog')&&types(ilds).includes('ItemList')&&types(ilds).includes('BreadcrumbList'),'blog index json-ld');
  assert((idx.match(/role="tablist"/g)||[]).length===1&&(idx.match(/role="tab"/g)||[]).length===seriesOrder.length+1,'blog tabs');
  assert(/role="tab" class="tab" id="tab-blog-all" aria-selected="true"/.test(idx)&&(idx.match(/aria-selected="true"/g)||[]).length===1,'blog default tab is 전체');
  assert(idx.includes('role="tabpanel"')&&idx.includes('aria-controls="panel-blog"'),'blog tabpanel');
  {const order=[...idx.matchAll(/<li data-book="[^"]+"><a href="\/blog\/([^"]+)"/g)].map(m=>m[1]);
   const want=[...posts].sort((x,y)=>pubDate(y).localeCompare(pubDate(x))||y.ep-x.ep||seriesOrder.indexOf(x.book)-seriesOrder.indexOf(y.book)).map(p=>p.slug);
   assert.deepEqual(order,want,'blog index is newest first');}
  assert(!/box-shadow/.test(await read('styles.css')),'no box-shadow');
  for(const p of posts)assert(idx.includes('href="/blog/'+p.slug+'"'),'index lists '+p.slug);
  for(const b of seriesOrder){
    const sp=await read('blog/series/'+b+'/index.html');const lds=await common('/blog/series/'+b,sp);
    assert(sp.includes('href="/blog/series/'+b+'" aria-current="page"'),'series filter current '+b);
    assert(types(lds).includes('CollectionPage'),'series json-ld '+b);
    for(const p of posts)assert(sp.includes('href="/blog/'+p.slug+'"')===(p.book===b),'series filter content '+b);
    if(labs[b]){assert(types(lds).includes('CreativeWorkSeries')&&!types(lds).includes('Book'),'lab series json-ld '+b);assert(sp.includes('href="'+labs[b].source[0]+'"'),'lab series source link '+b);continue;}
    const bp=await read('books/'+b+'/index.html');const blds=await common('/books/'+b,bp);
    assert(types(blds).includes('Book'),'book json-ld '+b);
  }
  for(const p of posts){
    const path='/blog/'+p.slug;const html=await read(path.slice(1)+'/index.html');const lds=await common(path,html);counts.posts++;
    const lab=p.kind==='lab';
    const t=types(lds);for(const k of ['BlogPosting','TechArticle','FAQPage','BreadcrumbList',lab?'SoftwareSourceCode':'Book'])assert(t.includes(k),k+' in '+p.slug);
    const faq=lds.find(x=>x['@type']==='FAQPage');assert(faq.mainEntity.length>=3&&faq.mainEntity.length<=4,'faq size '+p.slug);counts.faq+=faq.mainEntity.length;
    for(const q of faq.mainEntity)assert(html.includes('<h3>'+q.name.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'</h3>'),'visible faq '+q.name);
    const post=lds.find(x=>[].concat(x['@type']).includes('BlogPosting'));
    assert(post.headline===p.title&&post.datePublished&&post.author&&post.publisher&&post.isPartOf&&post.mainEntityOfPage===SITE+path,'posting fields '+p.slug);
    assert(/<article class="post"/.test(html)&&html.includes('<section class="answer"'),'article + answer block '+p.slug);
    const words=p.answer.trim().split(/\s+/).length;assert(words>=28&&words<=70&&p.answer.length>=110&&p.answer.length<=260,'answer length '+p.slug+' '+words);
    assert(p.sections.length>=3&&p.sections.every(s=>/[?]$/.test(s.h)&&s.a.length>=30),'question headings '+p.slug);
    assert((html.match(/<p class="qa">/g)||[]).length===p.sections.length,'answer after each heading '+p.slug);
    assert(html.includes('<table>')&&html.includes('<caption>'),'table '+p.slug);
    if(lab)assert(p.figs.length===0&&!html.includes('class="capture"'),'lab post has no book captures '+p.slug);
    else assert(p.figs.length>=1&&p.figs.length<=2,'figure count '+p.slug);
    for(const f of p.figs){
      const src='/assets/blog/'+p.slug+'/'+f.file;const {width}=await imageSize(join(root,src));
      assert(width===900,'capture width '+src);assert((await stat(join(root,src))).size<300000,'capture size '+src);
      assert(html.includes('href="'+src+'" data-zoom'),'zoom link '+src);
      assert(new RegExp('<figcaption>본문 발췌 · 『[^』]+』 p\\.'+f.page+' — ').test(html),'figcaption '+src);
      assert(f.alt.length>=30,'alt text '+src);counts.figs++;
    }
    if(lab){
      const L=p.lab;
      assert(html.includes('<h2 id="more-h">관련 이동 링크</h2>'),'related links section '+p.slug);
      for(const u of [L.naver,L.repo,L.video,...L.related.map(r=>r[0])])assert(html.includes('<a href="'+u+'" target="_blank" rel="noopener noreferrer">'),'new-window external link '+u+' in '+p.slug);
      for(const u of ['/blog/series/'+p.book,'/blog','/blog/'+L.sibling])assert(html.includes('href="'+u+'"'),'internal related link '+u+' in '+p.slug);
      assert(!/[?&](si|app)=/.test(html)&&!/@naver\.com|@gmail\.com/.test(html.replace(/mailto:good1621@gmail\.com|>good1621@gmail\.com</g,'')),'no tracking params or stray emails '+p.slug);
      assert(html.includes('<pre class="post-code"')&&html.includes('<code>'),'code block '+p.slug);
      assert(html.includes('og:image" content="'+SITE+labs[p.book].og+'"'),'lab og image '+p.slug);
      const ld=lds.find(x=>[].concat(x['@type']).includes('BlogPosting'));assert(ld.datePublished===pubDate(p)&&ld.isBasedOn.some(x=>x.url===L.naver),'lab posting source '+p.slug);
    }else assert(html.includes('href="/books/'+p.book+'"')&&html.includes('href="/#/books/'+p.book+'"')&&html.includes('href="'+books[p.book].lecture[0]+'"'),'internal and lecture links '+p.slug);
    const series=posts.filter(x=>x.book===p.book);const i=series.findIndex(x=>x.slug===p.slug);
    if(i>0)assert(html.includes('rel="prev" href="/blog/'+series.find(x=>x.ep===p.ep-1).slug+'"'),'prev link '+p.slug);
    if(i<series.length-1)assert(html.includes('rel="next" href="/blog/'+series.find(x=>x.ep===p.ep+1).slug+'"'),'next link '+p.slug);
    assert(!/[\u4e00-\u9fff]/.test(html),'hanja in '+p.slug);
  }
  {// 코드 블록: 머리줄 라벨 + 복사 버튼, 사이트 전체에 pre마다 복사 버튼
    let blocks=0;
    for(const p of posts){
      const html=await read('blog/'+p.slug+'/index.html');
      const figs=html.match(/<figure class="code-block">[\s\S]*?<\/figure>/g)||[];
      const pres=(html.match(/<pre[\s>]/g)||[]).length;
      assert.equal(figs.length,pres,'every pre sits in a code-block '+p.slug);
      for(const f of figs){
        blocks++;
        assert(/<figcaption class="code-head"><span class="code-label" id="code-l\d+">[^<]{2,}<\/span>/.test(f),'code label '+p.slug);
        assert(/<button type="button" class="code-copy" aria-label="코드 복사" hidden>복사<\/button>/.test(f),'copy button '+p.slug);
        assert(/class="code-status" role="status" aria-live="polite"/.test(f),'copy status live region '+p.slug);
        assert(/<pre class="post-code" tabindex="0" aria-labelledby="code-l\d+"><code>/.test(f),'code pre '+p.slug);
        const lbl=f.match(/class="code-label"[^>]*>([^<]+)</)[1];assert(!/^[A-Z0-9 &.\-]{4,}$/.test(lbl),'no uppercase eyebrow label: '+lbl);
      }
      if(pres)assert(html.includes('<script defer src="/code-copy.js">'),'code-copy script '+p.slug);
    }
    assert(blocks>=3,'code blocks found '+blocks);
    const js=await read('code-copy.js');assert(js.includes('navigator.clipboard')&&js.includes("execCommand('copy')")&&js.includes("'복사됨'"),'code-copy.js behavior');
    s_blocks=blocks;
  }
  {// 검색: 블로그 목록, 연재 페이지, 색인 JSON
    const searchOk=(html,kind,where)=>{
      assert(/<form class="site-search" role="search" method="get" action="\/(blog|faq)" data-search="(blog|faq)"/.test(html)&&html.includes('data-search="'+kind+'"'),'search form '+where);
      assert(/<input id="site-q-[a-z]+" class="search-input" type="search" name="q"/.test(html),'search input '+where);
      assert(/<button type="button" class="search-clear" hidden>지우기<\/button>/.test(html),'search clear button '+where);
      assert(/<p class="search-status" role="status" aria-live="polite" data-total="\d+">/.test(html),'search status live region '+where);
      assert(html.includes('<script defer src="/site-search.js"></script>'),'site-search script '+where);
      assert(/<label class="search-label" for="site-q-/.test(html),'search label '+where);
    };
    searchOk(idx,'blog','/blog');
    assert(idx.includes('data-search-results')&&idx.includes('일치하는 글이 없습니다. 다른 단어로 다시 검색해 보세요.')&&idx.includes('<div class="tabs" data-tabs data-search-hide>'),'blog search results container + hidden tabs');
    for(const b of seriesOrder){const sp=await read('blog/series/'+b+'/index.html');searchOk(sp,'blog','/blog/series/'+b);assert(sp.includes('data-scope="'+b+'"'),'series search scope '+b);}
    const idxJson=JSON.parse(await read('blog-search.json'));
    assert.equal(idxJson.length,posts.length,'search index covers every post');
    for(const p of posts){
      const d=idxJson.find(x=>x.u==='/blog/'+p.slug);assert(d,'search index entry '+p.slug);
      assert(d.t===p.title&&d.b===p.book&&d.x===p.desc&&d.c.length>=400&&d.c.includes(p.answer.slice(0,30))&&d.c.includes(p.faq[0][0]),'search index fields '+p.slug);
    }
    const hit=(q)=>idxJson.filter(d=>q.toLowerCase().split(/\s+/).every(t=>(d.t+' '+d.x+' '+d.s+' '+d.k+' '+d.c).toLowerCase().includes(t))).map(d=>d.b);
    assert.deepEqual(hit('liar atlas').sort(),['carrotcap-lab'],'search liar atlas');
    assert(hit('mcp').length>=1&&hit('설치').length>=2&&hit('당근대장').length>=2&&hit('ai 서비스').length>=1&&hit('존재하지않는검색어').length===0,'search sample queries');
    const js=await read('site-search.js');assert(js.includes("'Escape'")&&js.includes('replaceState')&&js.includes('blog-search.json')&&js.includes('검색 결과 '),'site-search.js behavior');
  }
  const sm=await read('sitemap.xml');const locs=Array.from(sm.matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1]);
  const expected=[SITE+'/',SITE+'/blog',...seriesOrder.map(b=>SITE+'/blog/series/'+b),...bookOrder.map(b=>SITE+'/books/'+b),...posts.map(p=>SITE+'/blog/'+p.slug)];
  for(const u of expected)assert(locs.includes(u),'sitemap '+u);
  const rb=await read('robots.txt');assert(rb.includes('Sitemap: '+SITE+'/sitemap.xml')&&/User-agent: GPTBot\nAllow: \//.test(rb)&&!/Disallow: \/\s/.test(rb),'robots');
  const ll=await read('llms.txt');assert(ll.startsWith('# ')&&posts.every(p=>ll.includes(SITE+'/blog/'+p.slug)),'llms.txt');
  return {pages,summary:'BLOG PASS | posts='+counts.posts+' series='+seriesOrder.length+' static pages='+pages.length+' captures='+counts.figs+' faq='+counts.faq+' json-ld blocks='+counts.jsonld+' links checked='+counts.links+' sitemap urls='+locs.length+' code blocks with copy='+s_blocks};
}

// 문의 페이지와 /api/contact 처리기 검증
export async function checkContact(root,assert,EMAIL){
  const html=await readFile(join(root,'contact/index.html'),'utf8');
  assert(html.includes('<link rel="canonical" href="'+SITE+'/contact">'),'contact canonical');
  assert(html.includes('href="mailto:'+EMAIL+'"')&&html.includes('data-copy="'+EMAIL+'"'),'contact mailto + copy');
  for(const [id,attr] of [['cf-subject','required'],['cf-email','required'],['cf-message','required']])assert(new RegExp('id="'+id+'"[^>]*'+attr).test(html),'field '+id);
  assert(/id="cf-email" name="email" type="email"/.test(html),'email type');
  assert(/<label for="cf-subject">제목/.test(html)&&/<label for="cf-message">내용/.test(html)&&/<label for="cf-file">파일 첨부/.test(html),'labels');
  assert(/id="cf-file"[^>]*type="file"[^>]*accept="[^"]*\.pdf/.test(html)&&html.includes('최대 3MB'),'file field + limit');
  assert(/class="hp" aria-hidden="true"[\s\S]*?name="website"[^>]*tabindex="-1"/.test(html),'honeypot');
  assert(/class="form-msg"[^>]*role="status"[^>]*aria-live="polite"/.test(html),'live status');
  assert(html.includes('src="/contact.js"'),'contact script');
  const ld=Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),m=>JSON.parse(m[1]));
  assert(ld.some(x=>x['@type']==='ContactPage'&&x.about.email===EMAIL),'ContactPage json-ld');
  const js=await readFile(join(root,'contact.js'),'utf8');
  assert(js.includes("j.ok === true && j.id")&&js.includes("'not_configured'")&&js.includes('mailto:'),'client: success only on confirmed save, honest fallback');
  // 서버 처리기 단위 검증
  const {createRequire}=await import('node:module');
  const h=createRequire(join(root,'check.mjs'))('./api/contact.js');
  const ok={subject:'테스트 문의',email:'reader'+'@'+'example.org',message:'내용을 적었습니다.',website:'',elapsed:5000};
  const cases=[[ok,true],[{...ok,website:'x'},false],[{...ok,elapsed:100},false],[{...ok,subject:'a'},false],[{...ok,email:'bad@'},false],[{...ok,message:''},false],
    [{...ok,file:{name:'a.pdf',data:Buffer.from('hello').toString('base64')}},true],[{...ok,file:{name:'a.exe',data:'aGVsbG8='}},false],
    [{...ok,file:{name:'big.pdf',data:Buffer.alloc(h.MAX_FILE+1).toString('base64')}},false],[{...ok,file:{name:'a.pdf',data:'!!'}},false]];
  for(const [body,pass] of cases)assert.equal(!h.validate(body).error,pass,'validate '+JSON.stringify(body).slice(0,80));
  const call=async(method,body,env={})=>{const old={...process.env};Object.assign(process.env,env);if(!env.CONTACT_DRIVE_WEBHOOK_URL){delete process.env.CONTACT_DRIVE_WEBHOOK_URL;delete process.env.CONTACT_WEBHOOK_SECRET;}
    if(!env.SPEAKERS_DB_PROJECT_REF){delete process.env.SPEAKERS_DB_PROJECT_REF;delete process.env.SPEAKERS_DB_PASSWORD;}
    if(!env.SPEAKERS_STORE)delete process.env.SPEAKERS_STORE;
    if(!env.CONTACT_RATE_LIMIT)delete process.env.CONTACT_RATE_LIMIT;
    const res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v;},end(b){this.body=b;}};await h({method,body},res);process.env=old;return {status:res.statusCode,json:JSON.parse(res.body)};};
  assert.equal((await call('GET')).status,405,'GET 405');
  const nc=await call('POST',ok);assert(nc.status===503&&nc.json.code==='not_configured'&&nc.json.ok===false,'unconfigured never claims success');
  assert.equal((await call('POST',{...ok,email:'x'})).status,400,'invalid 400');
  return 'CONTACT PASS | mailto+copy | fields=4 (제목·이메일·내용·첨부) | honeypot | validator cases='+cases.length+' | unconfigured=503 not_configured';
}

// 스피커스 철학과 FAQ 정적 페이지, 도메인 전환 검증
export async function checkSitePages(root,assert,EMAIL,checkPublication){
  assert.equal(SITE,'https://spbk.kr','site base');
  const read=p=>readFile(join(root,p),'utf8');
  const about=await read('about/index.html'),faq=await read('faq/index.html');
  for(const [p,h] of [['/about',about],['/faq',faq]]){
    assert(h.includes('<link rel="canonical" href="'+SITE+p+'">')&&h.includes('<meta property="og:url" content="'+SITE+p+'">'),'canonical '+p);

  }
  checkPublication(about);
  assert(about.includes('/assets/about-philosophy.webp')&&about.includes('/assets/about-philosophy.gif')&&about.includes('(prefers-reduced-motion: reduce)')&&about.includes('/assets/about-edges.webp')&&/alt="[^"]{20,}"/.test(about),'about images');
  for(const b of bookOrder)assert(about.includes('href="/books/'+b+'"'),'about lists '+b);
  const banned=['혁신','미래를 선도','패러다임','차세대','게임 체인저','시너지','여정','한계를 넘','새로운 기준','최고의','세계 최초'];
  for(const w of banned)for(const [n,h] of [['about',about],['faq',faq]])assert(!h.replace(/<script[\s\S]*?<\/script>/g,'').includes(w),'cliche "'+w+'" in '+n);
  const ld=Array.from(faq.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),m=>JSON.parse(m[1]));
  const f=ld.find(x=>x['@type']==='FAQPage');const n=faqGroups.flatMap(g=>g.items).length;
  assert(f&&f.mainEntity.length===n,'faq json-ld count');
  assert.equal((faq.match(/<details[ >]/g)||[]).length,n,'faq details count');
  assert.equal((faq.match(/class="faq-group"/g)||[]).length,4,'faq groups');
  assert(/<form class="site-search" role="search" method="get" action="\/faq" data-search="faq"/.test(faq)&&/<input id="site-q-faq" class="search-input" type="search" name="q"/.test(faq)&&faq.includes('<button type="button" class="search-clear" hidden>지우기</button>')&&/<p class="search-status" role="status" aria-live="polite" data-total="21">전체 21개 질문<\/p>/.test(faq)&&faq.includes('<script defer src="/site-search.js"></script>'),'faq search box');
  assert.equal((faq.match(/data-faq-group/g)||[]).length,4,'faq groups tagged for search');
  assert(faq.includes('data-search-empty hidden>일치하는 질문이 없습니다.')&&faq.includes('<a href="/contact">문의하기</a>')&&faq.includes('<nav class="faq-jump" data-search-hide'),'faq search empty state + hidden jump nav');
  assert(faq.includes('href="mailto:'+EMAIL+'"')&&faq.includes('href="/contact"')&&faq.includes('3MB'),'faq contact info');
  {// FAQ 구조: 결론 먼저 + 따라 할 순서 + 관련 이동 링크, 링크는 검증된 주소만
    const appSrc=await read('app.js');
    const known=new Set([...labUrls,...lectures,'https://blog.naver.com/carrotcap',...appSrc.match(/https?:\/\/[^'"\s)<>]+/g),...Array.from(appSrc.matchAll(/YT\+'([\w-]+)'/g),m=>'https://www.youtube.com/playlist?list='+m[1])]);
    const body=faq.replace(/<script[\s\S]*?<\/script>/g,'');
    const dets=body.match(/<details[ >][\s\S]*?<\/details>/g)||[];
    assert(dets.length===faqGroups.flatMap(g=>g.items).length&&dets.length>=18,'faq question count '+dets.length);
    for(const d of dets){
      const q=d.match(/<summary>([^<]+)<\/summary>/)[1];
      assert(/<p class="faq-answer">/.test(d),'faq direct answer '+q);
      assert((d.match(/<ol class="faq-steps">[\s\S]*?<\/ol>/)||[''])[0].split('<li>').length-1>=2,'faq steps >=2 '+q);
      const links=(d.match(/<ul class="faq-links">[\s\S]*?<\/ul>/)||[''])[0].match(/<a href="[^"]+"[^>]*>/g)||[];
      assert(links.length>=1&&d.includes('<p class="faq-label">관련 이동 링크</p>'),'faq related links '+q);
    }
    for(const m of body.matchAll(/<a href="(https?:\/\/[^"]+)"([^>]*)>/g)){
      if(m[1].startsWith(SITE))continue;
      assert(/ target="_blank" rel="noopener noreferrer"/.test(m[2]),'faq external new window '+m[1]);
      assert(known.has(m[1]),'faq unknown external url '+m[1]);
    }
    for(const m of body.matchAll(/<a href="(\/[^"#]*)(?:#[^"]*)?"([^>]*)>/g))assert(!/target=/.test(m[2]),'faq internal same tab '+m[1]);
    assert(!/구글 ?드라이브|문의 보관함/.test(body),'faq must not mention drive inbox');
    assert(!/구글 ?드라이브|문의 보관함/.test(await read('app.js')),'app.js privacy must not mention drive inbox');
    assert(!/[→↗←↘]/.test(body),'faq arrows');
    const fq=Array.from(faq.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),m=>JSON.parse(m[1])).find(x=>x['@type']==='FAQPage');
    for(const e of fq.mainEntity)assert(e.acceptedAnswer.text.length>=120&&e.acceptedAnswer.text.includes('이렇게 하세요')&&e.acceptedAnswer.text.includes('관련 이동 링크')&&!/<[a-z]/i.test(e.acceptedAnswer.text),'faq json-ld answer '+e.name);
    const ll=await read('llms.txt');assert(ll.includes('## 자주 묻는 질문 요약')&&faqGroups.flatMap(g=>g.items).every(it=>ll.includes(it[0])),'llms faq summary');
  }
  const aj=Array.from(about.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),m=>JSON.parse(m[1]));
  assert(aj.some(x=>x['@type']==='AboutPage'&&x.mainEntity.email===EMAIL),'AboutPage json-ld');
  // 모든 생성물이 새 도메인을 쓰는지
  for(const p of ['sitemap.xml','robots.txt','llms.txt','index.html','blog/index.html','contact/index.html','blog/rejection-is-data/index.html','books/aiux/index.html']){
    const t=await read(p);assert(!t.includes('speakers-press.vercel.app'),'old domain in '+p);assert(!t.includes('www.spbk.kr'),'www domain in '+p);
  }
  const sm=await read('sitemap.xml');for(const p of ['/about','/faq','/contact'])assert(sm.includes('<loc>'+SITE+p+'</loc>'),'sitemap '+p);
  const ll=await read('llms.txt');assert(ll.includes(SITE+'/about')&&ll.includes(SITE+'/faq'),'llms about/faq');
// 목록 페이지 나누기: 10개가 넘는 목록은 site-pager.js가 10개씩 나눈다
{
  const rd=p=>readFile(join(root,p),'utf8');
  const pager=await rd('site-pager.js');
  assert(pager.includes('var SIZE=10;')&&pager.includes('목록 페이지 이동')&&!/[→↗]/.test(pager),'site-pager.js wiring');
  for(const f of ['blog/index.html','faq/index.html','blog/series/vlam/index.html','index.html'])assert((await rd(f)).includes('site-pager.js'),'pager script '+f);
  const blogIdx=await rd('blog/index.html');
  assert.equal((blogIdx.match(/<li data-book=/g)||[]).length,12,'blog index keeps all 12 posts in html');
  assert.equal((faq.match(/<details[ >]/g)||[]).length,21,'faq keeps all 21 questions in html');
  console.log('PAGER PASS | site-pager.js | 10 per page | blog 12 posts and faq 21 questions stay in html');
}
  return 'PAGES PASS | about(images=2, books=4, imprint) | faq groups=4 questions='+n+' json-ld | base='+SITE+' | old domain refs=0';
}
