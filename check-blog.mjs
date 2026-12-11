// 기술 블로그 정적 출력 검증: 원고 수, 연재 순서, 메타, JSON-LD, 본문 발췌 이미지, AEO 패턴, sitemap/robots/llms.
import {readFile,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {SITE,posts,bookOrder,books} from './blog-src/posts.mjs';
import {imageSize} from './blog-src/image-size.mjs';
const lectures=new Set(Object.values(books).map(b=>b.lecture[0]));
const STORE='https://carrotcap.upaper.kr/';
export async function checkBlog(root,{text,assert}){
  const read=p=>readFile(join(root,p),'utf8');
  const pages=[];const counts={posts:0,figs:0,faq:0,jsonld:0,links:0};
  assert(posts.length>=8&&posts.length<=12,'post count '+posts.length);
  assert.equal(new Set(posts.map(p=>p.slug)).size,posts.length,'unique slugs');
  for(const b of bookOrder){const eps=posts.filter(p=>p.book===b).map(p=>p.ep).sort();assert(eps.length>=2,'series '+b);assert.deepEqual(eps,eps.map((_,i)=>i+1),'episode order '+b);}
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
      if(/^\/#\//.test(u)||u==='/'||u==='data:,'||u==='#main')continue;
      if(/^https?:/.test(u)){assert(u===STORE||lectures.has(u)||/^https:\/\/(carrotcap\.upaper\.kr|product\.kyobobook\.co\.kr|www\.amazon\.com|www\.amazon\.co\.jp)\//.test(u),'unexpected URL '+u+' in '+path);continue;}
      const f=/\.[a-z0-9]+$/i.test(u)?u:u+'/index.html';
      assert((await stat(join(root,f))).isFile(),'broken link '+u+' in '+path);
    }
    pages.push(html.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<head>[\s\S]*?<\/head>/,''));
    return lds;
  }
  const idx=await read('blog/index.html');const ilds=await common('/blog',idx);
  assert(types(ilds).includes('Blog')&&types(ilds).includes('ItemList')&&types(ilds).includes('BreadcrumbList'),'blog index json-ld');
  assert((idx.match(/aria-label="책별로 보기"/g)||[]).length===1&&idx.includes('href="/blog" aria-current="page"'),'blog filters');
  for(const p of posts)assert(idx.includes('href="/blog/'+p.slug+'"'),'index lists '+p.slug);
  for(const b of bookOrder){
    const sp=await read('blog/series/'+b+'/index.html');const lds=await common('/blog/series/'+b,sp);
    assert(sp.includes('href="/blog/series/'+b+'" aria-current="page"'),'series filter current '+b);
    assert(types(lds).includes('CollectionPage'),'series json-ld '+b);
    for(const p of posts)assert(sp.includes('href="/blog/'+p.slug+'"')===(p.book===b),'series filter content '+b);
    const bp=await read('books/'+b+'/index.html');const blds=await common('/books/'+b,bp);
    assert(types(blds).includes('Book'),'book json-ld '+b);
  }
  for(const p of posts){
    const path='/blog/'+p.slug;const html=await read(path.slice(1)+'/index.html');const lds=await common(path,html);counts.posts++;
    const t=types(lds);for(const k of ['BlogPosting','TechArticle','FAQPage','BreadcrumbList','Book'])assert(t.includes(k),k+' in '+p.slug);
    const faq=lds.find(x=>x['@type']==='FAQPage');assert(faq.mainEntity.length>=3&&faq.mainEntity.length<=4,'faq size '+p.slug);counts.faq+=faq.mainEntity.length;
    for(const q of faq.mainEntity)assert(html.includes('<h3>'+q.name.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'</h3>'),'visible faq '+q.name);
    const post=lds.find(x=>[].concat(x['@type']).includes('BlogPosting'));
    assert(post.headline===p.title&&post.datePublished&&post.author&&post.publisher&&post.isPartOf&&post.mainEntityOfPage===SITE+path,'posting fields '+p.slug);
    assert(/<article class="post"/.test(html)&&html.includes('<section class="answer"'),'article + answer block '+p.slug);
    const words=p.answer.trim().split(/\s+/).length;assert(words>=28&&words<=70&&p.answer.length>=110&&p.answer.length<=260,'answer length '+p.slug+' '+words);
    assert(p.sections.length>=3&&p.sections.every(s=>/[?]$/.test(s.h)&&s.a.length>=30),'question headings '+p.slug);
    assert((html.match(/<p class="qa">/g)||[]).length===p.sections.length,'answer after each heading '+p.slug);
    assert(html.includes('<table>')&&html.includes('<caption>'),'table '+p.slug);
    assert(p.figs.length>=1&&p.figs.length<=2,'figure count '+p.slug);
    for(const f of p.figs){
      const src='/assets/blog/'+p.slug+'/'+f.file;const {width}=await imageSize(join(root,src));
      assert(width===900,'capture width '+src);assert((await stat(join(root,src))).size<300000,'capture size '+src);
      assert(html.includes('href="'+src+'" data-zoom'),'zoom link '+src);
      assert(new RegExp('<figcaption>본문 발췌 · 『[^』]+』 p\\.'+f.page+' — ').test(html),'figcaption '+src);
      assert(f.alt.length>=30,'alt text '+src);counts.figs++;
    }
    assert(html.includes('href="/books/'+p.book+'"')&&html.includes('href="/#/books/'+p.book+'"')&&html.includes('href="'+books[p.book].lecture[0]+'"'),'internal and lecture links '+p.slug);
    const series=posts.filter(x=>x.book===p.book);const i=series.findIndex(x=>x.slug===p.slug);
    if(i>0)assert(html.includes('rel="prev" href="/blog/'+series.find(x=>x.ep===p.ep-1).slug+'"'),'prev link '+p.slug);
    if(i<series.length-1)assert(html.includes('rel="next" href="/blog/'+series.find(x=>x.ep===p.ep+1).slug+'"'),'next link '+p.slug);
    assert(!/[\u4e00-\u9fff]/.test(html),'hanja in '+p.slug);
  }
  const sm=await read('sitemap.xml');const locs=Array.from(sm.matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1]);
  const expected=[SITE+'/',SITE+'/blog',...bookOrder.map(b=>SITE+'/blog/series/'+b),...bookOrder.map(b=>SITE+'/books/'+b),...posts.map(p=>SITE+'/blog/'+p.slug)];
  for(const u of expected)assert(locs.includes(u),'sitemap '+u);
  const rb=await read('robots.txt');assert(rb.includes('Sitemap: '+SITE+'/sitemap.xml')&&/User-agent: GPTBot\nAllow: \//.test(rb)&&!/Disallow: \/\s/.test(rb),'robots');
  const ll=await read('llms.txt');assert(ll.startsWith('# ')&&posts.every(p=>ll.includes(SITE+'/blog/'+p.slug)),'llms.txt');
  return {pages,summary:'BLOG PASS | posts='+counts.posts+' series='+bookOrder.length+' static pages='+pages.length+' captures='+counts.figs+' faq='+counts.faq+' json-ld blocks='+counts.jsonld+' links checked='+counts.links+' sitemap urls='+locs.length};
}
