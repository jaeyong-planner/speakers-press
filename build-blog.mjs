// 기술 블로그 정적 생성기: node build-blog.mjs
// blog-src/posts.mjs 원고와 app.js 도서 데이터로 /blog, /blog/<slug>, /blog/series/<book>, /books/<slug>,
// sitemap.xml, robots.txt, llms.txt를 만들고 app.js의 기술 블로그 목록을 갱신한다.
import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {imageSize} from './blog-src/image-size.mjs';
import vm from 'node:vm';
import {SITE,PUBLISHED,books as blogBooks,bookOrder,posts} from './blog-src/posts.mjs';

const root=new URL('.',import.meta.url);
const app=await readFile(new URL('app.js',root),'utf8');
const ctx={};vm.createContext(ctx);
vm.runInContext(app.split('const pages')[0].replace(/^const (books|imprint) =/mg,'var $1 ='),ctx);
const catalog=Object.fromEntries(ctx.books.map(b=>[b.slug,b]));
const imprint=ctx.imprint;

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const abs=p=>SITE+p;
const DATE_KO='2026년 12월 11일';
const ordered=bookOrder.flatMap(b=>posts.filter(p=>p.book===b).sort((x,y)=>x.ep-y.ep));
const ofBook=b=>ordered.filter(p=>p.book===b);
const postUrl=p=>'/blog/'+p.slug;
const seriesUrl=b=>'/blog/series/'+b;
const bookUrl=b=>'/books/'+b;
const spaBook=b=>'/#/books/'+b;
const cover=b=>catalog[b].cover.replace(/^\.\//,'/');
const author={'@type':'Person',name:'정재용',alternateName:['Jaeyong Jeong','당근대장']};
const publisher={'@type':'Organization',name:'스피커스',alternateName:'Speakers',url:SITE+'/'};
const bookLD=b=>{const c=catalog[b];return {'@type':'Book','@id':abs(bookUrl(b))+'#book',name:c.title,alternativeHeadline:c.subtitle,author,publisher,inLanguage:'ko',url:abs(bookUrl(b)),image:abs(cover(b)),...(c.isbn?{isbn:c.isbn}:{}),...(c.date?{datePublished:c.date}:{})};};
const crumbsLD=list=>({'@type':'BreadcrumbList',itemListElement:list.map(([name,url],i)=>({'@type':'ListItem',position:i+1,name,item:abs(url)}))});
const ld=obj=>'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...obj}).replace(/</g,'\\u003c')+'</script>';

const navItems=[['/#/books','도서',''],['/#/serial','연재',''],['/blog','기술 블로그','blog'],['/#/about','출판사 소개',''],['/#/faq','FAQ','']];
function shell({title,desc,path,type='website',image,jsonld,body,current}){
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${abs(path)}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <meta property="og:site_name" content="스피커스 출판사">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:type" content="${type}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${abs(path)}">
  <meta property="og:image" content="${abs(image)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt">
  <link rel="icon" href="data:,">
  <link rel="preload" href="/assets/fonts/gowun-batang-700.woff" as="font" type="font/woff" crossorigin>
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/blog.css">
  <script defer src="/blog.js"></script>
  ${jsonld.map(ld).join('\n  ')}
</head>
<body>
  <a class="skip" href="#main">본문 바로가기</a>
  <header><div class="bar">
    <a class="brand" href="/" aria-label="스피커스 홈"><span class="brand-ko">스피커스</span><span class="brand-en">Speakers</span></a>
    <nav aria-label="주 메뉴">${navItems.map(([h,l,k])=>`<a href="${h}"${k&&k===current?' aria-current="page"':''}>${l}</a>`).join('')}</nav>
  </div></header>
  <main id="main" tabindex="-1">
${body}
  </main>
  <footer><div class="shell">
    <div class="footgrid">
      <div class="footbrand"><a class="wordmark" href="/">스피커스</a><p class="footline">기술과 삶을 다루는 출판사</p></div>
      <nav class="footnav" aria-label="바닥 메뉴"><a href="https://carrotcap.upaper.kr/">스피커스 페이퍼 스토어</a><a href="/blog">기술 블로그</a><a href="/#/privacy">개인정보처리방침</a><a href="/#/terms">이용약관</a></nav>
    </div>
    <dl id="imprint">${imprint.map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+v+'</dd></div>').join('')}</dl>
    <p class="footnote">문의 안내 준비 중</p>
  </div></footer>
</body>
</html>
`;}

const crumbs=list=>'<nav class="crumbs" aria-label="현재 위치"><ol>'+list.map(([n,u],i)=>'<li>'+(i<list.length-1?'<a href="'+u+'">'+esc(n)+'</a>':'<span aria-current="page">'+esc(n)+'</span>')+'</li>').join('')+'</ol></nav>';
const seriesLabel=p=>'『'+blogBooks[p.book].title+'』 연재 '+p.ep+'편';

async function fig(p,f){
  const src='/assets/blog/'+p.slug+'/'+f.file;
  const {width,height}=await imageSize(new URL('.'+src,root));
  return `<figure class="capture"><a class="capture-zoom" href="${src}" data-zoom aria-label="본문 발췌 크게 보기, ${esc(blogBooks[p.book].title)} ${f.page}쪽"><img src="${src}" width="${width}" height="${height}" alt="${esc(f.alt)}" loading="lazy" decoding="async"></a><figcaption>본문 발췌 · 『${esc(blogBooks[p.book].title)}』 p.${f.page} — ${esc(f.cap)}</figcaption></figure>`;
}
const table=t=>`<figure class="post-table"><table><caption>${esc(t.caption)}</caption><thead><tr>${t.head.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')}</tr></thead><tbody>${t.rows.map(r=>'<tr>'+r.map((c,i)=>i?'<td>'+esc(c)+'</td>':'<th scope="row">'+esc(c)+'</th>').join('')+'</tr>').join('')}</tbody></table></figure>`;
const sectionHTML=(s,i)=>`<section aria-labelledby="q${i+1}"><h2 id="q${i+1}">${esc(s.h)}</h2><p class="qa">${esc(s.a)}</p>${(s.p||[]).map(x=>'<p>'+esc(x)+'</p>').join('')}${s.list?'<ul class="post-list">'+s.list.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''}</section>`;

async function postPage(p){
  const bk=blogBooks[p.book], series=ofBook(p.book), i=series.indexOf(p), prev=series[i-1], next=series[i+1];
  const figs=await Promise.all(p.figs.map(f=>fig(p,f)));
  const [s1,s2,...rest]=p.sections.map(sectionHTML);
  const path=postUrl(p);
  const body=`<div class="shell page reading blog-post">
${crumbs([['스피커스','/'],['기술 블로그','/blog'],[bk.title+' 연재',seriesUrl(p.book)],[p.ep+'편','']])}
<article class="post" lang="ko">
<header class="post-head"><p class="post-series"><a href="${seriesUrl(p.book)}">${esc(seriesLabel(p))}</a> · ${esc(p.src)}</p><h1>${esc(p.title)}</h1><p class="post-meta">글 정재용 · <time datetime="${PUBLISHED}">${DATE_KO}</time> · 근거 『${esc(bk.title)}』 ${esc(p.src)}</p></header>
<section class="answer" aria-labelledby="answer-h"><h2 id="answer-h">핵심 요약</h2><p>${esc(p.answer)}</p></section>
${s1}
${figs[0]}
${s2}
${table(p.takeaway)}
${rest.join('\n')}
${figs.slice(1).join('\n')}
<section class="post-faq" aria-labelledby="faq-h"><h2 id="faq-h">자주 묻는 질문</h2>${p.faq.map(([q,a])=>'<h3>'+esc(q)+'</h3><p>'+esc(a)+'</p>').join('')}</section>
<section class="post-more" aria-labelledby="more-h"><h2 id="more-h">책과 강의로 더 읽기</h2><ul class="post-links">
<li><a href="${bookUrl(p.book)}">『${esc(bk.title)}』 도서 정보</a><span>저자, 출간 정보, 구매처</span></li>
<li><a href="${spaBook(p.book)}">내지 미리보기 10쪽</a><span>도서 상세에서 실제 본문을 넘겨 봅니다</span></li>
<li><a href="${bk.lecture[0]}">${esc(bk.lecture[1])}</a><span>유튜브 당근대장 AIUX Life</span></li>
<li><a href="${seriesUrl(p.book)}">『${esc(bk.title)}』 연재 전체</a><span>${series.length}편</span></li>
</ul></section>
<nav class="episodes" aria-label="연재 이동">${prev?`<a rel="prev" href="${postUrl(prev)}"><span>이전 편 · ${prev.ep}편</span>${esc(prev.title)}</a>`:'<span class="ep-empty">이 연재의 첫 편입니다</span>'}${next?`<a rel="next" href="${postUrl(next)}"><span>다음 편 · ${next.ep}편</span>${esc(next.title)}</a>`:'<span class="ep-empty">이 연재의 마지막 편입니다</span>'}</nav>
</article>
</div>`;
  const img=abs('/assets/blog/'+p.slug+'/'+p.figs[0].file);
  const jsonld=[
    {'@type':['BlogPosting','TechArticle'],'@id':abs(path)+'#post',headline:p.title,description:p.desc,abstract:p.answer,inLanguage:'ko',datePublished:PUBLISHED,dateModified:PUBLISHED,author,publisher,
      mainEntityOfPage:abs(path),url:abs(path),image:[img,...p.figs.slice(1).map(f=>abs('/assets/blog/'+p.slug+'/'+f.file))],
      isPartOf:{'@type':'CreativeWorkSeries',name:bk.series,url:abs(seriesUrl(p.book))},position:p.ep,about:bookLD(p.book),isBasedOn:bookLD(p.book),
      keywords:[bk.title,'연재 '+p.ep+'편',...p.sections.map(s=>s.h)].join(', '),
      speakable:{'@type':'SpeakableSpecification',cssSelector:['.answer p','.qa']}},
    {'@type':'FAQPage',mainEntity:p.faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))},
    crumbsLD([['스피커스','/'],['기술 블로그','/blog'],[bk.title+' 연재',seriesUrl(p.book)],[p.title,path]]),
    bookLD(p.book)
  ];
  return shell({title:p.title+' | '+seriesLabel(p)+' | 스피커스 기술 블로그',desc:p.desc,path,type:'article',image:'/assets/blog/'+p.slug+'/'+p.figs[0].file,jsonld,body,current:'blog'});
}

const filters=current=>'<nav class="filters" aria-label="책별로 보기"><ul>'+[['전체','/blog',ordered.length,'all'],...bookOrder.map(b=>[blogBooks[b].title,seriesUrl(b),ofBook(b).length,b])].map(([n,u,c,k])=>'<li><a href="'+u+'"'+(k===current?' aria-current="page"':'')+'>'+esc(n)+' <span>'+c+'</span></a></li>').join('')+'</ul></nav>';
const postList=list=>'<ol class="post-index">'+list.map(p=>`<li><a href="${postUrl(p)}"><span class="pi-series">${esc(seriesLabel(p))}</span><span class="pi-title">${esc(p.title)}</span><span class="pi-desc">${esc(p.desc)}</span></a></li>`).join('')+'</ol>';
const itemList=list=>({'@type':'ItemList',itemListElement:list.map((p,i)=>({'@type':'ListItem',position:i+1,url:abs(postUrl(p)),name:p.title}))});

function indexPage(){
  const desc='스피커스 기술 블로그는 『AI 서비스 기획』, 『세상이 안 된다고 한 사람들』, 『VLAM 서비스 구축』, 『AIUX』의 핵심 내용을 연재 순서대로 요약하고 실제 본문 일부를 함께 싣습니다.';
  const body=`<div class="shell page blog-index">
${crumbs([['스피커스','/'],['기술 블로그','']])}
<h1>기술 블로그</h1>
<p class="lede">${desc}</p>
${filters('all')}
${bookOrder.map(b=>`<section class="series-group" aria-labelledby="g-${b}"><div class="sechead"><h2 id="g-${b}">『${esc(blogBooks[b].title)}』</h2><a class="more" href="${seriesUrl(b)}">이 책의 연재만 보기</a></div>${postList(ofBook(b))}</section>`).join('\n')}
</div>`;
  return shell({title:'기술 블로그 | 스피커스 출판사',desc,path:'/blog',image:cover('ai-service-planning'),current:'blog',body,
    jsonld:[{'@type':'Blog',name:'스피커스 기술 블로그',url:abs('/blog'),inLanguage:'ko',publisher,author,blogPost:ordered.map(p=>({'@type':'BlogPosting',headline:p.title,url:abs(postUrl(p)),datePublished:PUBLISHED}))},itemList(ordered),crumbsLD([['스피커스','/'],['기술 블로그','/blog']])]});
}
function seriesPage(b){
  const bk=blogBooks[b],list=ofBook(b),c=catalog[b];
  const desc='『'+bk.title+'』의 핵심 내용을 연재 순서대로 요약한 글 '+list.length+'편입니다. 각 편에 실제 본문 발췌와 자주 묻는 질문을 함께 담았습니다.';
  const body=`<div class="shell page blog-index">
${crumbs([['스피커스','/'],['기술 블로그','/blog'],[bk.title+' 연재','']])}
<h1>『${esc(bk.title)}』 연재</h1>
<p class="lede">${esc(desc)}</p>
${filters(b)}
${postList(list)}
<p class="series-book"><a href="${bookUrl(b)}">『${esc(bk.title)}』 도서 정보</a> · <a href="${spaBook(b)}">내지 미리보기 10쪽</a> · <a href="${bk.lecture[0]}">${esc(bk.lecture[1])}</a></p>
</div>`;
  return shell({title:'『'+bk.title+'』 연재 | 스피커스 기술 블로그',desc,path:seriesUrl(b),image:cover(b),current:'blog',body,
    jsonld:[{'@type':['CollectionPage','CreativeWorkSeries'],name:bk.series,url:abs(seriesUrl(b)),inLanguage:'ko',author,publisher,about:bookLD(b),hasPart:list.map(p=>({'@type':'BlogPosting',headline:p.title,url:abs(postUrl(p)),position:p.ep}))},itemList(list),crumbsLD([['스피커스','/'],['기술 블로그','/blog'],[bk.title+' 연재',seriesUrl(b)]]),bookLD(b)]});
}
function bookPage(b){
  const c=catalog[b],bk=blogBooks[b],list=ofBook(b);
  const facts=[['지은이',c.author],['상태',c.status],c.date&&['출판일',c.date],c.price&&['정가',c.price],c.isbn&&['ISBN',c.isbn],['구성',c.toc]].filter(Boolean);
  const desc='『'+c.title+'』 — '+c.subtitle+'. '+c.intro;
  const body=`<div class="shell page book-static">
${crumbs([['스피커스','/'],['도서','/#/books'],[c.title,'']])}
<div class="detail"><figure class="detail-cover"><img class="cover" src="${cover(b)}" width="${c.w}" height="${c.h}" alt="『${esc(c.title)}』 표지"></figure>
<div class="detail-text"><h1>${esc(c.title)}</h1><p class="sub-title">${esc(c.subtitle)}</p><p class="lede">${esc(c.intro)}</p>
<dl class="facts">${facts.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')}</dl>
${c.stores.length?'<h2 class="book-h">구매처</h2><ul class="post-links">'+c.stores.map(([n,u])=>'<li><a href="'+u+'">'+esc(n)+'</a></li>').join('')+'</ul>':'<p class="status">'+esc(c.status)+'</p>'}
<h2 class="book-h">더 보기</h2><ul class="post-links"><li><a href="${spaBook(b)}">내지 미리보기 10쪽과 목차</a></li><li><a href="${bk.lecture[0]}">${esc(bk.lecture[1])}</a></li></ul>
<h2 class="book-h">이 책의 기술 블로그 연재</h2>${postList(list)}
</div></div>
</div>`;
  return shell({title:'『'+c.title+'』 | 스피커스 출판사',desc,path:bookUrl(b),type:'book',image:cover(b),current:'',body,
    jsonld:[{...bookLD(b),description:c.intro,numberOfPages:undefined,...(c.price?{offers:c.stores.length?c.stores.map(([n,u])=>({'@type':'Offer',url:u,seller:{'@type':'Organization',name:n}})):undefined}:{})},crumbsLD([['스피커스','/'],['도서','/#/books'],[c.title,bookUrl(b)]])]});
}

const out=async(path,html)=>{const dir=new URL('.'+path+'/',root);await mkdir(dir,{recursive:true});await writeFile(new URL('index.html',dir),html);};
await rm(new URL('blog/',root),{recursive:true,force:true});
await rm(new URL('books/',root),{recursive:true,force:true});
await out('/blog',indexPage());
for(const b of bookOrder){await out(seriesUrl(b),seriesPage(b));await out(bookUrl(b),bookPage(b));}
for(const p of ordered)await out(postUrl(p),await postPage(p));

const urls=['/','/blog',...bookOrder.map(seriesUrl),...bookOrder.map(bookUrl),...ordered.map(postUrl)];
await writeFile(new URL('sitemap.xml',root),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+urls.map(u=>{const p=ordered.find(x=>postUrl(x)===u);return '  <url><loc>'+abs(u==='/'?'/':u)+'</loc><lastmod>'+PUBLISHED+'</lastmod>'+(p?p.figs.map(f=>'<image:image><image:loc>'+abs('/assets/blog/'+p.slug+'/'+f.file)+'</image:loc></image:image>').join(''):'')+'</url>';}).join('\n')+'\n</urlset>\n');
await writeFile(new URL('robots.txt',root),['User-agent: *','Allow: /','','User-agent: GPTBot','Allow: /','','User-agent: OAI-SearchBot','Allow: /','','User-agent: ChatGPT-User','Allow: /','','User-agent: ClaudeBot','Allow: /','','User-agent: PerplexityBot','Allow: /','','User-agent: Google-Extended','Allow: /','','Sitemap: '+abs('/sitemap.xml'),''].join('\n'));
await writeFile(new URL('llms.txt',root),[
  '# 스피커스 출판사 (Speakers)','','> 기술과 삶을 다루는 출판사입니다. 저자 정재용(Jaeyong Jeong, 당근대장)의 책 네 권과, 각 책의 핵심 내용을 연재 순서대로 요약한 기술 블로그를 냅니다. 블로그 글은 모두 출간본 본문에 근거하며 실제 본문 발췌 이미지를 함께 싣습니다.','',
  '## 도서',...bookOrder.map(b=>'- ['+catalog[b].title+']('+abs(bookUrl(b))+'): '+catalog[b].subtitle+(catalog[b].isbn?' (ISBN '+catalog[b].isbn+')':'')),'',
  '## 기술 블로그',...bookOrder.flatMap(b=>['','### '+blogBooks[b].title+' 연재',...ofBook(b).map(p=>'- ['+p.ep+'편 '+p.title+']('+abs(postUrl(p))+'): '+p.answer)]),'',
  '## 참고','- [기술 블로그 전체]('+abs('/blog')+')','- [사이트맵]('+abs('/sitemap.xml')+')','- [유튜브 당근대장 AIUX Life](https://www.youtube.com/@PMLife-e5e)',''].join('\n'));

// SPA의 기술 블로그 목록 갱신
const list='/* BLOG-LIST:START (build-blog.mjs가 생성) */\nconst blogPosts = '+JSON.stringify(ordered.map(p=>({slug:p.slug,title:p.title,lead:seriesLabel(p)+' · '+p.desc,href:postUrl(p)})))+';\n/* BLOG-LIST:END */';
const marked=/\/\* BLOG-LIST:START[\s\S]*?BLOG-LIST:END \*\//;
assertMarker: if(!marked.test(app)) throw new Error('app.js BLOG-LIST marker missing');
await writeFile(new URL('app.js',root),app.replace(marked,list));
console.log('built posts='+ordered.length+' series='+bookOrder.length+' books='+bookOrder.length+' sitemap urls='+urls.length);
