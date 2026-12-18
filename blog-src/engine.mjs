// 기술 블로그 HTML 렌더러. build-blog.mjs와 공개 서버 함수가 같은 편집 디자인을 쓴다.
import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {imageSize} from './image-size.mjs';
import vm from 'node:vm';
import {SITE,PUBLISHED,books as bookMeta,labs,bookOrder,seriesOrder as seriesOrderBase} from './posts.mjs';
import {about,faqGroups} from './site-pages.mjs';

// 관리자 도서(speakers.books)를 연재 메타와 순서에 반영한다. 정적 메타는 표지·썸네일 같은 자산 기본값으로만 쓴다.
export function applyDbBooks(baseMeta, dbBooks){
  const meta={...baseMeta};
  const order=[];
  for(const b of [...dbBooks].sort((x,y)=>(x.sort_order??100)-(y.sort_order??100)||String(x.slug).localeCompare(String(y.slug)))){
    if(!b||typeof b.slug!=='string'||b.status==='hidden')continue;
    const known=baseMeta[b.slug];
    const m={...(known||{og:'/assets/og-lab.png',thumb:b.cover||'/assets/thumbs/carrotcap-lab.webp',lecture:['https://www.youtube.com/@PMLife-e5e','당근대장 AIUX Life 채널']})};
    m.title=b.title||m.title||b.slug;
    m.series=b.series_title||m.series||m.title;
    if(b.subtitle)m.subtitle=b.subtitle;
    if(b.intro)m.intro=b.intro;
    if(b.lecture_url)m.lecture=[b.lecture_url,b.lecture_label||b.lecture_url];
    if(b.kind==='lab'&&b.lecture_url)m.source=[b.lecture_url,b.lecture_label||b.lecture_url];
    if(!m.intro)m.intro=m.title;
    meta[b.slug]=m;
    order.push(b.slug);
  }
  return {meta,order};
}

export async function createBlog(posts, options={}) {
const dbApplied=Array.isArray(options.books)&&options.books.length?applyDbBooks({...bookMeta,...labs},options.books):null;
const blogBooks=dbApplied?dbApplied.meta:{...bookMeta,...labs};
const baseOrder=dbApplied?dbApplied.order:seriesOrderBase;
const allowMissing=options.allowMissing===true;
async function dimsOf(file){
  try{return await imageSize(new URL('.'+file, root));}
  catch(err){if(allowMissing)return {width:file.endsWith('.png')?1200:900,height:file.endsWith('.png')?630:1200};throw err;}
}

const root=new URL('../', import.meta.url);
const app=await readFile(new URL('app.js',root),'utf8');
const ctx={};vm.createContext(ctx);
vm.runInContext(app.split('const pages')[0].replace(/^const (books|imprint) =/mg,'var $1 ='),ctx);
const catalog=Object.fromEntries(ctx.books.map(b=>[b.slug,b]));
const imprint=ctx.imprint;
// 공유 카드(og:image) 크기: 실제 파일에서 읽는다
const OG_BRAND='/assets/og-speakers.png';
const ogDims={};
for(const f of [OG_BRAND,labs['carrotcap-lab'].og,...ctx.books.map(x=>'/assets/og-book-'+x.slug+'.png'),...ctx.books.map(x=>x.cover.replace(/^\.\//,'/')),...posts.flatMap(p=>(p.figs||[]).map(f=>'/assets/blog/'+p.slug+'/'+f.file))])ogDims[f]=await dimsOf(f);

const extraSeries=[];
for(const p of posts){if(p&&typeof p.book==='string'&&!baseOrder.includes(p.book)&&!extraSeries.includes(p.book))extraSeries.push(p.book);}
const seriesOrder=[...baseOrder,...extraSeries];
for(const b of extraSeries){if(!blogBooks[b])blogBooks[b]={title:b,series:b,lecture:['https://www.youtube.com/@PMLife-e5e','연재'],og:'/assets/og-lab.png',thumb:'/assets/thumbs/carrotcap-lab.webp',intro:b};}
const CONTACT_EMAIL='good1621@gmail.com';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const abs=p=>SITE+p;
const ordered=seriesOrder.flatMap(b=>posts.filter(p=>p.book===b).sort((x,y)=>x.ep-y.ep));
const ofBook=b=>ordered.filter(p=>p.book===b);
// 최신순: 발행일이 같으면 연재 편수가 큰 글(더 나중에 쓴 글)이 먼저, 편수가 같으면 도서 순서를 따른다.
const pubDate=p=>p.date||PUBLISHED;
const newest=[...ordered].sort((x,y)=>pubDate(y).localeCompare(pubDate(x))||y.ep-x.ep||seriesOrder.indexOf(x.book)-seriesOrder.indexOf(y.book));
const postUrl=p=>'/blog/'+p.slug;
const seriesUrl=b=>'/blog/series/'+b;
const bookUrl=b=>'/books/'+b;
const spaBook=b=>'/#/books/'+b;
const cover=b=>catalog[b].cover.replace(/^\.\//,'/');
const author={'@type':'Person',name:'정재용',alternateName:['Jaeyong Jeong','당근대장']};
const publisher={'@type':'Organization',name:'스피커스',alternateName:'Speakers',url:SITE+'/',logo:abs('/assets/logo-speakers-navy.png')};
const bookLD=b=>{const c=catalog[b];return {'@type':'Book','@id':abs(bookUrl(b))+'#book',name:c.title,alternativeHeadline:c.subtitle,author,publisher,inLanguage:'ko',url:abs(bookUrl(b)),image:abs(cover(b)),...(c.isbn?{isbn:c.isbn}:{}),...(c.date?{datePublished:c.date}:{})};};
const crumbsLD=list=>({'@type':'BreadcrumbList',itemListElement:list.map(([name,url],i)=>({'@type':'ListItem',position:i+1,name,item:abs(url)}))});
const ld=obj=>'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...obj}).replace(/</g,'\\u003c')+'</script>';

const navItems=[['/#/books','도서',''],['/#/serial','연재',''],['/blog','기술 블로그','blog'],['/about','스피커스 철학','about']];
function shell({title,desc,path,type='website',image,imageAlt,jsonld,body,current,extraHead}){
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${abs(path)}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <meta property="og:site_name" content="스피커스">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:type" content="${type}">
  <meta name="naver-site-verification" content="1b0271c38f117e5bed7456272e864734b864d57f" />
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${abs(path)}">
  <meta property="og:image" content="${abs(image)}">
  <meta property="og:image:width" content="${ogDims[image].width}">
  <meta property="og:image:height" content="${ogDims[image].height}">
  <meta property="og:image:alt" content="${esc(imageAlt||(image===OG_BRAND?'스피커스 — 현장의 지식을 책으로 나누다':title))}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${abs(image)}">
  <link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
  <link rel="icon" type="image/png" sizes="192x192" href="/assets/favicon-192.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">
  <link rel="preload" href="/assets/fonts/gowun-batang-700.woff" as="font" type="font/woff" crossorigin>
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/blog.css">
  <script defer src="/blog.js"></script>
  <script defer src="/code-copy.js"></script>
  <script defer src="/share.js"></script>
  <script defer src="/tabs.js"></script>
  <script defer src="/site-pager.js"></script>
  <script defer src="/buy-modal.js"></script>${extraHead||''}
  ${jsonld.map(ld).join('\n  ')}
</head>
<body>
  <a class="skip" href="#main">본문 바로가기</a>
  <header><div class="bar">
    <a class="brand" href="/" aria-label="스피커스 홈"><img class="brand-logo" src="/assets/logo-speakers-white.webp" width="546" height="240" alt="스피커스 — Books for Leaders"></a>
    <nav aria-label="주 메뉴">${navItems.map(([h,l,k])=>`<a href="${h}"${k&&k===current?' aria-current="page"':''}>${l}</a>`).join('')}</nav>
  </div></header>
  <main id="main" tabindex="-1">
${body}
  </main>
  <footer><div class="shell">
    <div class="footgrid">
      <div class="footbrand"><a class="wordmark" href="/">스피커스</a><p class="footline">기술과 삶을 다루는 출판사</p></div>
      <nav class="footnav" aria-label="바닥 메뉴"><a href="https://carrotcap.upaper.kr/" target="_blank" rel="noopener noreferrer">스피커스 페이퍼 스토어</a><a href="/blog">기술 블로그</a><a href="/about">스피커스 철학</a><a href="/faq">자주 묻는 질문</a><a href="/contact">문의하기</a><a href="/#/privacy">개인정보처리방침</a><a href="/#/terms">이용약관</a></nav>
    </div>
    <dl id="imprint">${imprint.map(([l,v,c])=>'<div'+(c?' class="imp-'+c+'"':'')+'><dt>'+l+'</dt><dd>'+v+'</dd></div>').join('')}</dl>
    <p class="footnote">문의 <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> · 고객센터 <a href="tel:07080640451">070-8064-0451</a> · <a href="/contact">웹으로 문의하기</a></p>
  </div></footer>
</body>
</html>
`;}

const crumbs=list=>'<nav class="crumbs" aria-label="현재 위치"><ol>'+list.map(([n,u],i)=>'<li>'+(i<list.length-1?'<a href="'+u+'">'+esc(n)+'</a>':'<span aria-current="page">'+esc(n)+'</span>')+'</li>').join('')+'</ol></nav>';
const seriesLabel=p=>p.kind==='lab'?blogBooks[p.book].title+' '+p.ep+'편':'『'+blogBooks[p.book].title+'』 연재 '+p.ep+'편';
const searchBox=(kind,scope,hint,total)=>`<form class="site-search" role="search" method="get" action="${kind==='faq'?'/faq':'/blog'}" data-search="${kind}"${scope?' data-scope="'+scope+'"':''}>
<label class="search-label" for="site-q-${kind}">${kind==='faq'?'질문 검색':'글 검색'}</label>
<div class="search-row"><input id="site-q-${kind}" class="search-input" type="search" name="q" placeholder="${esc(hint)}" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"><button type="button" class="search-clear" hidden>지우기</button></div>
<p class="search-status" role="status" aria-live="polite" data-total="${total}">${kind==='faq'?'전체 '+total+'개 질문':'전체 '+total+'편'}</p>
</form>`;
const SEARCH_JS='\n  <script defer src="/site-search.js"></script>';
const SEARCH_RESULTS='<div class="search-results" data-search-results hidden><p class="search-empty" data-search-empty hidden>일치하는 글이 없습니다. 다른 단어로 다시 검색해 보세요.</p><ol class="post-index search-list"></ol></div>';
let codeSeq=0;
const codeBlock=(c,label)=>c?'<figure class="code-block"><figcaption class="code-head"><span class="code-label" id="code-l'+(++codeSeq)+'">'+esc(label||(c.trim().startsWith('{')?'MCP 설정 (JSON)':'터미널 명령'))+'</span><span class="code-actions"><button type="button" class="code-copy" aria-label="코드 복사" hidden>복사</button><span class="code-status" role="status" aria-live="polite"></span></span></figcaption><pre class="post-code" tabindex="0" aria-labelledby="code-l'+codeSeq+'"><code>'+esc(c)+'</code></pre></figure>':'';
const labSection=(s,i)=>`<section aria-labelledby="q${i+1}"><h2 id="q${i+1}">${esc(s.h)}</h2><p class="qa">${esc(s.a)}</p>${s.list?'<ul class="post-list">'+s.list.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''}${codeBlock(s.code,s.codeLabel)}${(s.p||[]).map(x=>'<p>'+esc(x)+'</p>').join('')}</section>`;
const ytLabel=p=>p.lab.video.includes('youtu');

async function fig(p,f){
  const src='/assets/blog/'+p.slug+'/'+f.file;
  const {width,height}=await dimsOf(src);
  return `<figure class="capture"><a class="capture-zoom" href="${src}" data-zoom aria-label="본문 발췌 크게 보기, ${esc(blogBooks[p.book].title)} ${f.page}쪽"><img src="${src}" width="${width}" height="${height}" alt="${esc(f.alt)}" loading="lazy" decoding="async"></a><figcaption>본문 발췌 · 『${esc(blogBooks[p.book].title)}』 p.${f.page} — ${esc(f.cap)}</figcaption></figure>`;
}
const table=t=>`<figure class="post-table"><table><caption>${esc(t.caption)}</caption><thead><tr>${t.head.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')}</tr></thead><tbody>${t.rows.map(r=>'<tr>'+r.map((c,i)=>i?'<td>'+esc(c)+'</td>':'<th scope="row">'+esc(c)+'</th>').join('')+'</tr>').join('')}</tbody></table></figure>`;
const sectionHTML=(s,i)=>`<section aria-labelledby="q${i+1}"><h2 id="q${i+1}">${esc(s.h)}</h2><p class="qa">${esc(s.a)}</p>${(s.p||[]).map(x=>'<p>'+esc(x)+'</p>').join('')}${s.list?'<ul class="post-list">'+s.list.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''}</section>`;

function labPostPage(p){
  const bk=blogBooks[p.book], series=ofBook(p.book), i=series.indexOf(p), prev=series[i-1], next=series[i+1], L=p.lab;
  const path=postUrl(p), sib=posts.find(x=>x.slug===L.sibling);
  const secs=p.sections.map(labSection),ta=p.tableAfter||2;
  const body=`<div class="shell page reading blog-post lab-post">
${crumbs([['스피커스','/'],['기술 블로그','/blog'],[bk.title,seriesUrl(p.book)],[p.ep+'편','']])}
<article class="post" lang="ko">
<header class="post-head"><p class="post-series"><a href="${seriesUrl(p.book)}">${esc(seriesLabel(p))}</a> · ${esc(p.src)}</p><h1>${esc(p.title)}</h1><p class="post-meta">글 정재용 · 근거 네이버 블로그 원문(${esc(L.naverDate)} 게시)과 GitHub 저장소 README</p></header>
<section class="answer" aria-labelledby="answer-h"><h2 id="answer-h">핵심 요약</h2><p>${esc(p.answer)}</p></section>
${secs.slice(0,ta).join('\n')}
${table(p.takeaway)}
${secs.slice(ta).join('\n')}
<section class="post-faq" aria-labelledby="faq-h"><h2 id="faq-h">자주 묻는 질문</h2>${p.faq.map(([q,a])=>'<h3>'+esc(q)+'</h3><p>'+esc(a)+'</p>').join('')}</section>
<section class="post-more" aria-labelledby="more-h"><h2 id="more-h">관련 이동 링크</h2><ul class="post-links">
<li><a href="${L.naver}">네이버 블로그 원문</a><span>${esc(bk.title)} · ${esc(L.naverDate)} 게시</span></li>
<li><a href="${L.repo}">GitHub 저장소 ${esc(L.repoName)}</a><span>${esc(L.license)} 라이선스 · 소스와 README</span></li>
<li><a href="${L.video}">${esc(L.videoLabel)}</a><span>영상으로 보기</span></li>
${L.related.map(([u,n,d])=>`<li><a href="${u}">${esc(n)}</a><span>${esc(d)}</span></li>`).join('\n')}
${sib?`<li><a href="${postUrl(sib)}">${esc(sib.title)}</a><span>${esc(seriesLabel(sib))}</span></li>`:''}
<li><a href="${seriesUrl(p.book)}">${esc(bk.title)} 연재 전체</a><span>${series.length}편, 새 글이 이어집니다</span></li>
<li><a href="/blog">스피커스 기술 블로그 전체</a><span>책 연재와 연구 연재</span></li>
</ul></section>
<nav class="episodes" aria-label="연재 이동">${prev?`<a rel="prev" href="${postUrl(prev)}"><span>이전 편 · ${prev.ep}편</span>${esc(prev.title)}</a>`:'<span class="ep-empty">이 연재의 첫 편입니다</span>'}${next?`<a rel="next" href="${postUrl(next)}"><span>다음 편 · ${next.ep}편</span>${esc(next.title)}</a>`:'<span class="ep-empty">가장 최근 편입니다. 새 글이 이어집니다</span>'}</nav>
</article>
</div>`;
  const soft={'@type':'SoftwareSourceCode','@id':L.repo+'#code',name:L.repoName,codeRepository:L.repo,url:L.repo,license:'https://opensource.org/licenses/MIT',author};
  const jsonld=[
    {'@type':['BlogPosting','TechArticle'],'@id':abs(path)+'#post',headline:p.title,description:p.desc,abstract:p.answer,inLanguage:'ko',datePublished:pubDate(p),dateModified:pubDate(p),author,publisher,
      mainEntityOfPage:abs(path),url:abs(path),image:[abs(bk.og)],
      isPartOf:{'@type':'CreativeWorkSeries',name:bk.series,url:abs(seriesUrl(p.book))},position:p.ep,about:soft,
      isBasedOn:[{'@type':'BlogPosting',headline:p.title,url:L.naver,author,datePublished:'2026-12-08'},soft],
      keywords:[bk.title,L.repoName,'오픈소스','AI 에이전트',...p.sections.map(s=>s.h)].join(', '),
      speakable:{'@type':'SpeakableSpecification',cssSelector:['.answer p','.qa']}},
    {'@type':'FAQPage',mainEntity:p.faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))},
    crumbsLD([['스피커스','/'],['기술 블로그','/blog'],[bk.title,seriesUrl(p.book)],[p.title,path]]),
    soft
  ];
  return shell({title:p.title+' | '+bk.title+' | 스피커스 기술 블로그',desc:p.desc,path,type:'article',image:bk.og,imageAlt:bk.title+' — 스피커스 기술 블로그',jsonld,body,current:'blog'});
}

async function postPage(p){
  if(p.kind==='lab')return labPostPage(p);
  const bk=blogBooks[p.book], series=ofBook(p.book), i=series.indexOf(p), prev=series[i-1], next=series[i+1];
  const figs=await Promise.all(p.figs.map(f=>fig(p,f)));
  const [s1,s2,...rest]=p.sections.map(sectionHTML);
  const path=postUrl(p);
  const body=`<div class="shell page reading blog-post">
${crumbs([['스피커스','/'],['기술 블로그','/blog'],[bk.title+' 연재',seriesUrl(p.book)],[p.ep+'편','']])}
<article class="post" lang="ko">
<header class="post-head"><p class="post-series"><a href="${seriesUrl(p.book)}">${esc(seriesLabel(p))}</a> · ${esc(p.src)}</p><h1>${esc(p.title)}</h1><p class="post-meta">글 정재용 · 근거 『${esc(bk.title)}』 ${esc(p.src)}</p></header>
<section class="answer" aria-labelledby="answer-h"><h2 id="answer-h">핵심 요약</h2><p>${esc(p.answer)}</p></section>
${s1}
${figs[0]}
${s2}
${table(p.takeaway)}
${rest.join('\n')}
${figs.slice(1).join('\n')}
<section class="post-faq" aria-labelledby="faq-h"><h2 id="faq-h">자주 묻는 질문</h2>${p.faq.map(([q,a])=>'<h3>'+esc(q)+'</h3><p>'+esc(a)+'</p>').join('')}</section>
<section class="post-more" aria-labelledby="more-h"><h2 id="more-h">책과 강의로 더 읽기</h2><ul class="post-links">
${catalog[p.book]?`<li><a href="${bookUrl(p.book)}">『${esc(bk.title)}』 도서 정보</a><span>저자, 출간 정보, 구매처</span></li>
<li><a href="${spaBook(p.book)}">내지 미리보기 10쪽</a><span>도서 상세에서 실제 본문을 넘겨 봅니다</span></li>`:''}
<li><a href="${bk.lecture[0]}">${esc(bk.lecture[1])}</a><span>유튜브 당근대장 AIUX Life</span></li>
<li><a href="${seriesUrl(p.book)}">『${esc(bk.title)}』 연재 전체</a><span>${series.length}편</span></li>
</ul></section>
<nav class="episodes" aria-label="연재 이동">${prev?`<a rel="prev" href="${postUrl(prev)}"><span>이전 편 · ${prev.ep}편</span>${esc(prev.title)}</a>`:'<span class="ep-empty">이 연재의 첫 편입니다</span>'}${next?`<a rel="next" href="${postUrl(next)}"><span>다음 편 · ${next.ep}편</span>${esc(next.title)}</a>`:'<span class="ep-empty">이 연재의 마지막 편입니다</span>'}</nav>
</article>
</div>`;
  const img=abs('/assets/blog/'+p.slug+'/'+p.figs[0].file);
  const jsonld=[
    {'@type':['BlogPosting','TechArticle'],'@id':abs(path)+'#post',headline:p.title,description:p.desc,abstract:p.answer,inLanguage:'ko',datePublished:pubDate(p),dateModified:pubDate(p),author,publisher,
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

const filters=current=>'<nav class="filters" aria-label="연재별로 보기"><ul>'+[['전체','/blog',ordered.length,'all'],...seriesOrder.map(b=>[blogBooks[b].title,seriesUrl(b),ofBook(b).length,b])].map(([n,u,c,k])=>'<li><a href="'+u+'"'+(k===current?' aria-current="page"':'')+'>'+esc(n)+' <span>'+c+'</span></a></li>').join('')+'</ul></nav>';
const thumbs={};
for(const b of seriesOrder){const src=(labs[b]&&labs[b].thumb)||(blogBooks[b]&&blogBooks[b].thumb)||'/assets/thumbs/'+b+'.webp';const d=await dimsOf(src);thumbs[b]={src,w:d.width,h:d.height};}
const thumbImg=b=>`<span class="pi-cover"><img src="${thumbs[b].src}" width="${thumbs[b].w}" height="${thumbs[b].h}" alt="" loading="lazy" decoding="async"></span>`;
const postList=list=>'<ol class="post-index">'+list.map(p=>`<li data-book="${p.book}"><a href="${postUrl(p)}">${thumbImg(p.book)}<span class="pi-series">${esc(seriesLabel(p))}</span><span class="pi-title">${esc(p.title)}</span><span class="pi-desc">${esc(p.desc)}</span></a></li>`).join('')+'</ol>';
const tabBtn=(k,label,n,sel)=>`<button type="button" role="tab" class="tab" id="tab-blog-${k}" aria-selected="${sel}" aria-controls="panel-blog" tabindex="${sel?0:-1}" data-filter="${k}">${esc(label)}</button>`;
const blogTabs=`<div class="tabs" data-tabs data-search-hide><div class="tablist" role="tablist" aria-label="연재별로 기술 블로그 보기">${tabBtn('all','전체',newest.length,true)}${seriesOrder.map(b=>tabBtn(b,blogBooks[b].title,ofBook(b).length,false)).join('')}</div>`;
const tabMore=b=>labs[b]?`<p class="tab-more" data-more="${b}" hidden><a href="${seriesUrl(b)}">${esc(blogBooks[b].title)} 연재만 따로 보기</a></p>`:`<p class="tab-more" data-more="${b}" hidden><a href="${seriesUrl(b)}">『${esc(blogBooks[b].title)}』 연재만 따로 보기</a>${catalog[b]?`<a href="${bookUrl(b)}">도서 정보</a>`:''}</p>`;
const itemList=list=>({'@type':'ItemList',itemListElement:list.map((p,i)=>({'@type':'ListItem',position:i+1,url:abs(postUrl(p)),name:p.title}))});

function indexPage(){
  const desc='스피커스 기술 블로그는 『AI 서비스 기획』, 『세상이 안 된다고 한 사람들』, 『VLAM 서비스 구축』, 『AIUX』의 핵심 내용을 연재 순서대로 요약하고 실제 본문 일부를 함께 싣습니다. 저자의 오픈소스와 AI 에이전트 연구는 당근대장 연구실 연재에 이어서 싣습니다.';
  const body=`<div class="shell page blog-index">
${crumbs([['스피커스','/'],['기술 블로그','']])}
<h1>기술 블로그</h1>
<p class="lede">${desc}</p>
${searchBox('blog','','제목, 내용, 명령어로 검색 (예: Liar Atlas, MCP, 설치)',ordered.length)}
${SEARCH_RESULTS}
${blogTabs}<div class="tabpanel" role="tabpanel" id="panel-blog" aria-labelledby="tab-blog-all" tabindex="0">${postList(newest)}</div>${seriesOrder.map(tabMore).join('')}<p class="tab-status" role="status" aria-live="polite"></p></div>
</div>`;
  return shell({title:'기술 블로그 | 스피커스 출판사',desc,path:'/blog',image:OG_BRAND,current:'blog',body,extraHead:SEARCH_JS,
    jsonld:[{'@type':'Blog',name:'스피커스 기술 블로그',url:abs('/blog'),inLanguage:'ko',publisher,author,blogPost:newest.map(p=>({'@type':'BlogPosting',headline:p.title,url:abs(postUrl(p)),datePublished:pubDate(p)}))},itemList(newest),crumbsLD([['스피커스','/'],['기술 블로그','/blog']])]});
}
function labSeriesPage(b){
  const bk=blogBooks[b],list=ofBook(b);
  const desc=bk.intro;
  const body=`<div class="shell page blog-index">
${crumbs([['스피커스','/'],['기술 블로그','/blog'],[bk.title,'']])}
<h1>${esc(bk.title)}</h1>
<p class="lede">${esc(desc)}</p>
${searchBox('blog',b,'이 연재에서 검색',list.length)}
${SEARCH_RESULTS}
<div data-search-hide>${filters(b)}
${postList(list)}</div>
<p class="series-book"><a href="${bk.source[0]}">${esc(bk.source[1])}</a> · <a href="/blog">기술 블로그 전체</a></p>
</div>`;
  return shell({title:bk.title+' 연재 | 스피커스 기술 블로그',desc,path:seriesUrl(b),image:bk.og,imageAlt:bk.title+' — 스피커스 기술 블로그',current:'blog',body,extraHead:SEARCH_JS,
    jsonld:[{'@type':['CollectionPage','CreativeWorkSeries'],name:bk.series,url:abs(seriesUrl(b)),inLanguage:'ko',description:desc,author,publisher,hasPart:list.map(p=>({'@type':'BlogPosting',headline:p.title,url:abs(postUrl(p)),position:p.ep}))},itemList(list),crumbsLD([['스피커스','/'],['기술 블로그','/blog'],[bk.title,seriesUrl(b)]])]});
}
function seriesPage(b){
  if(labs[b])return labSeriesPage(b);
  if(!catalog[b]){
    const bk=blogBooks[b],list=ofBook(b);
    const desc=(bk.intro||bk.title)+' 연재 '+list.length+'편입니다.';
    const body=`<div class="shell page blog-index">
${crumbs([['스피커스','/'],['기술 블로그','/blog'],[bk.title,'']])}
<h1>${esc(bk.title)}</h1>
<p class="lede">${esc(desc)}</p>
${searchBox('blog',b,'이 연재에서 검색',list.length)}
${SEARCH_RESULTS}
<div data-search-hide>${filters(b)}
${postList(list)}</div>
<p class="series-book"><a href="/blog">기술 블로그 전체</a></p>
</div>`;
    return shell({title:bk.title+' 연재 | 스피커스 기술 블로그',desc,path:seriesUrl(b),image:bk.og||OG_BRAND,current:'blog',body,extraHead:SEARCH_JS,
      jsonld:[{'@type':['CollectionPage','CreativeWorkSeries'],name:bk.series||bk.title,url:abs(seriesUrl(b)),inLanguage:'ko',description:desc,author,publisher,hasPart:list.map(p=>({'@type':'BlogPosting',headline:p.title,url:abs(postUrl(p)),position:p.ep}))},itemList(list),crumbsLD([['스피커스','/'],['기술 블로그','/blog'],[bk.title,seriesUrl(b)]])]});
  }
  const bk=blogBooks[b],list=ofBook(b);
  const desc='『'+bk.title+'』의 핵심 내용을 연재 순서대로 요약한 글 '+list.length+'편입니다. 각 편에 실제 본문 발췌와 자주 묻는 질문을 함께 담았습니다.';
  const body=`<div class="shell page blog-index">
${crumbs([['스피커스','/'],['기술 블로그','/blog'],[bk.title+' 연재','']])}
<h1>『${esc(bk.title)}』 연재</h1>
<p class="lede">${esc(desc)}</p>
${searchBox('blog',b,'이 연재에서 검색',list.length)}
${SEARCH_RESULTS}
<div data-search-hide>${filters(b)}
${postList(list)}</div>
<p class="series-book"><a href="${bookUrl(b)}">『${esc(bk.title)}』 도서 정보</a> · <a href="${spaBook(b)}">내지 미리보기 10쪽</a> · <a href="${bk.lecture[0]}">${esc(bk.lecture[1])}</a></p>
</div>`;
  return shell({title:'『'+bk.title+'』 연재 | 스피커스 기술 블로그',desc,path:seriesUrl(b),image:cover(b),current:'blog',body,extraHead:SEARCH_JS,
    jsonld:[{'@type':['CollectionPage','CreativeWorkSeries'],name:bk.series,url:abs(seriesUrl(b)),inLanguage:'ko',author,publisher,about:bookLD(b),hasPart:list.map(p=>({'@type':'BlogPosting',headline:p.title,url:abs(postUrl(p)),position:p.ep}))},itemList(list),crumbsLD([['스피커스','/'],['기술 블로그','/blog'],[bk.title+' 연재',seriesUrl(b)]]),bookLD(b)]});
}
const inflearn={'ai-service-planning':[['https://www.inflearn.com/course/the-complete-practic-1?cid=346226','인프런 강의']],'vlam':[['https://www.inflearn.com/course/the-complete-hands-o?cid=346232','인프런 강의']]};
const deepBtn=c=>(inflearn[c.slug]||[]).map(([u])=>'<a class="deep-btn" href="'+u+'" target="_blank" rel="noopener noreferrer" aria-label="『'+esc(c.title)+'』 심층영상강의, 인프런, 새 탭에서 열기">심층영상강의</a>').join('');
const buyBtn=c=>c.stores.length?`<button type="button" class="buy-btn" data-buy aria-haspopup="dialog" data-title="${esc(c.title)}" data-cover="${esc(cover(c.slug))}" data-stores="${esc(JSON.stringify(c.stores))}" aria-label="${esc('『'+c.title+'』 구매하기, 서점 선택 창 열기')}">구매하기</button>`:'';
function bookPage(b){
  const c=catalog[b],bk=blogBooks[b],list=ofBook(b);
  const facts=[['지은이',c.author],['상태',c.status],c.date&&['출판일',c.date],c.price&&['정가',c.price],c.ebookPrice&&['eBook 정가',c.ebookPrice],c.isbn&&['ISBN',c.isbn],['구성',c.toc]].filter(Boolean);
  const desc='『'+c.title+'』 — '+c.subtitle+'. '+c.intro;
  const body=`<div class="shell page book-static">
${crumbs([['스피커스','/'],['도서','/#/books'],[c.title,'']])}
<div class="detail"><figure class="detail-cover"><img class="cover" src="${cover(b)}" width="${c.w}" height="${c.h}" alt="『${esc(c.title)}』 표지"></figure>
<div class="detail-text"><h1>${esc(c.title)}</h1><p class="sub-title">${esc(c.subtitle)}</p><p class="lede">${esc(c.intro)}</p>
<dl class="facts">${facts.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')}</dl>
${c.stores.length?'<h2 class="book-h">구매처</h2><ul class="post-links">'+c.stores.map(([n,u])=>'<li><a href="'+u+'">'+esc(n)+'</a></li>').join('')+'</ul>':'<p class="status">'+esc(c.status)+'</p>'}
<p class="share-row">${buyBtn(c)}${deepBtn(c)}<button type="button" class="share-btn" data-share data-url="${abs(bookUrl(b))}" data-title="${esc('『'+c.title+'』 | 스피커스')}" data-text="${esc(c.subtitle)}" aria-label="${esc('『'+c.title+'』 링크 공유하기')}">공유하기</button><span class="share-status" role="status" aria-live="polite"></span></p>
<h2 class="book-h">더 보기</h2><ul class="post-links"><li><a href="${spaBook(b)}">내지 미리보기 10쪽과 목차</a></li><li><a href="${bk.lecture[0]}">${esc(bk.lecture[1])}</a></li>${(inflearn[b]||[]).map(([u,n])=>'<li><a href="'+u+'">'+esc(n)+'</a></li>').join('')}</ul>
<h2 class="book-h">이 책의 기술 블로그 연재</h2>${postList(list)}
</div></div>
</div>`;
  return shell({title:'『'+c.title+'』 | 스피커스 출판사',desc,path:bookUrl(b),type:'book',image:'/assets/og-book-'+b+'.png',imageAlt:'『'+c.title+'』 표지 — 스피커스',current:'',body,
    jsonld:[{...bookLD(b),description:c.intro,numberOfPages:undefined,...(c.stores.length?{offers:c.stores.map(([n,u,,f])=>{const p=(n==='교보문고 eBook'&&c.ebookPrice)||(f==='pod'&&c.price);return {'@type':'Offer',url:u,seller:{'@type':'Organization',name:n},...(p?{price:p.replace(/[^0-9]/g,''),priceCurrency:'KRW'}:{})}})}:{})},crumbsLD([['스피커스','/'],['도서','/#/books'],[c.title,bookUrl(b)]])]});
}

function contactPage(){
  const desc='스피커스 출판사 문의 안내. '+CONTACT_EMAIL+'로 메일을 보내거나, 웹 문의 양식에 제목과 내용, 첨부 파일을 남길 수 있습니다.';
  const types='PDF, 한글(hwp·hwpx), 워드, 엑셀, 파워포인트, txt·csv, 이미지(jpg·png·webp·gif), zip';
  const body=`<div class="shell page contact-page">
${crumbs([['스피커스','/'],['문의','']])}
<h1>문의하기</h1>
<p class="lede">책, 강연, 협업, 정오표에 관한 문의를 받습니다. 메일과 웹 양식 가운데 편한 쪽을 고르세요.</p>
<div class="contact-grid">
<section class="contact-mail" aria-labelledby="mail-h">
<h2 id="mail-h">메일로 바로 보내기</h2>
<p class="contact-help">메일 프로그램이 열리고 받는 사람이 채워집니다. 파일은 메일에 직접 붙이면 됩니다.</p>
<p class="contact-address"><a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
<p class="contact-copy"><button type="button" class="copy-btn" data-copy="${CONTACT_EMAIL}">주소 복사</button><span class="copy-status" role="status" aria-live="polite"></span></p>
<div class="contact-phone" aria-labelledby="tel-h">
<h2 id="tel-h">고객센터</h2>
<p class="contact-help">전화로도 문의하실 수 있습니다. 운영시간은 평일 10:00–17:00이며, 주말 및 공휴일은 쉽니다.</p>
<p class="contact-address"><a href="tel:07080640451">070-8064-0451</a></p>
</div>
</section>
<section class="contact-form-wrap" aria-labelledby="form-h">
<h2 id="form-h">웹으로 문의 남기기</h2>
<p class="contact-help">스피커스에 관심을 가져 주셔서 감사합니다. 남겨 주신 문의는 확인하는 대로 적어 주신 이메일로 빠르게 답변드리겠습니다.</p>
<noscript><p class="form-msg is-error">이 양식은 자바스크립트가 켜져 있어야 보낼 수 있습니다. <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>로 메일을 보내 주세요.</p></noscript>
<form class="contact-form" id="contact-form" novalidate data-max="${3*1024*1024}">
<div class="field"><label for="cf-subject">제목 <span class="req">필수</span></label><input id="cf-subject" name="subject" type="text" required minlength="2" maxlength="120" autocomplete="off" aria-describedby="cf-subject-err"><p class="field-err" id="cf-subject-err" hidden></p></div>
<div class="field"><label for="cf-email">회신받을 이메일 <span class="req">필수</span></label><input id="cf-email" name="email" type="email" required maxlength="254" autocomplete="email" inputmode="email" aria-describedby="cf-email-help cf-email-err"><p class="field-help" id="cf-email-help">답장을 받을 주소입니다. 문의 회신 말고는 쓰지 않습니다.</p><p class="field-err" id="cf-email-err" hidden></p></div>
<div class="field"><label for="cf-message">내용 <span class="req">필수</span></label><textarea id="cf-message" name="message" rows="8" required minlength="5" maxlength="5000" aria-describedby="cf-message-help cf-message-err"></textarea><p class="field-help" id="cf-message-help"><span data-count>0</span> / 5,000자</p><p class="field-err" id="cf-message-err" hidden></p></div>
<div class="field"><label for="cf-file">파일 첨부 <span class="opt">선택</span></label><input id="cf-file" name="file" type="file" accept=".pdf,.hwp,.hwpx,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.jpg,.jpeg,.png,.webp,.gif,.zip" aria-describedby="cf-file-help cf-file-err"><p class="field-help" id="cf-file-help">파일 하나, 최대 3MB. ${types}</p><p class="file-chosen" hidden><span class="file-name"></span><span class="file-size"></span><button type="button" class="file-remove">첨부 빼기</button></p><p class="field-err" id="cf-file-err" hidden></p></div>
<div class="hp" aria-hidden="true"><label for="cf-website">웹사이트</label><input id="cf-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
<p class="contact-consent">보내기를 누르면 회신을 위해 입력 내용을 보관하는 데 동의하는 것으로 봅니다. 자세한 내용은 <a href="/#/privacy">개인정보처리방침</a>에 있습니다.</p>
<p class="form-actions"><button type="submit" class="submit-btn">문의 보내기</button></p>
<div class="form-msg" role="status" aria-live="polite" tabindex="-1"></div>
</form>
</section>
</div>
</div>`;
  return shell({title:'문의하기 | 스피커스 출판사',desc,path:'/contact',image:OG_BRAND,current:'contact',body,extraHead:'\n  <script defer src="/contact.js"></script>',
    jsonld:[{'@type':'ContactPage',name:'스피커스 출판사 문의',url:abs('/contact'),inLanguage:'ko',about:{...publisher,email:CONTACT_EMAIL,contactPoint:{'@type':'ContactPoint',contactType:'customer support',email:CONTACT_EMAIL,availableLanguage:['ko']}}},crumbsLD([['스피커스','/'],['문의','/contact']])]});
}

const linkEmail=t=>esc(t).replace(CONTACT_EMAIL,'<a href="mailto:'+CONTACT_EMAIL+'">'+CONTACT_EMAIL+'</a>');
function aboutPage(){
  const bookRows=bookOrder.map(b=>{const c=catalog[b];return `<li><a href="${bookUrl(b)}"><span class="ab-book-title">『${esc(c.title)}』</span><span class="ab-book-sub">${esc(c.subtitle)}</span><span class="ab-book-status">${esc(c.status)}${c.date?' · '+esc(c.date):''}</span></a></li>`;}).join('');
  const body=`<div class="about-page">
<div class="shell page about-top"><div class="about-top-grid">
<div class="about-top-text">
${crumbs([['스피커스','/'],['스피커스 철학','']])}
<h1>종이에 가두지 않는 책,<br><span class="about-accent">코드와 강의</span>로 이어지는 지식</h1>
<p class="about-lede">${about.lede}</p>
<p class="about-actions"><a class="about-action" href="/#/books">도서 목록 보기</a><a class="about-action about-action-sub" href="/blog">기술 블로그 보기</a></p>
</div>
<figure class="about-hero"><picture><source srcset="/assets/about-philosophy.webp" media="(prefers-reduced-motion: reduce)"><img src="/assets/about-philosophy.gif" width="520" height="390" alt="검은 배경 위에 펼쳐진 책에서 주황색 선과 점으로 이어진 그물이 위로 피어오르고, 왼쪽 위에 스피커스 로고가 놓인 이미지" fetchpriority="high"></picture></figure>
</div></div>
<div class="shell about-body">
<section class="about-intro" aria-label="스피커스에 대하여">${about.intro.map(([h,p])=>'<div><h2>'+esc(h)+'</h2><p>'+p+'</p></div>').join('')}
</section>
<dl class="about-facts"><div><dt>10쪽</dt><dd>사기 전에 넘겨 볼 수 있는 실제 내지</dd></div><div><dt>195건</dt><dd>『VLAM 서비스 구축』이 토대로 한, 원문 대조를 마친 원전 자료</dd></div><div><dt>3개 국어</dt><dd>유튜브에서 이어지는 한국어, 영어, 일본어 강의</dd></div></dl>
<section class="about-books" aria-labelledby="ab-books"><h2 id="ab-books">지금까지 낸 책</h2><ul class="ab-books">${bookRows}</ul></section>
<section class="about-rules" aria-labelledby="ab-rules">
<figure class="about-side"><img src="/assets/about-edges.webp" width="632" height="648" alt="어두운 배경 앞, 검은 표지 아래로 미색 책장 단면이 겹겹이 보이고 주황색 가름끈이 늘어진 책 모서리" loading="lazy"></figure>
<div><h2 id="ab-rules">${esc(about.rules.h)}</h2><p class="qa">${esc(about.rules.a)}</p>
<dl class="ab-rules">${about.rules.items.map(([t,d])=>'<div><dt>'+esc(t)+'</dt><dd>'+esc(d)+'</dd></div>').join('')}</dl></div>
</section>
<section class="about-channels" aria-labelledby="ab-ch"><h2 id="ab-ch">${esc(about.channels.h)}</h2><p class="qa">${esc(about.channels.a)}</p>
<ul class="ab-channels">${about.channels.items.map(([t,d,u])=>'<li><a href="'+u+'"><span class="ab-ch-t">'+esc(t)+'</span><span class="ab-ch-d">'+esc(d)+'</span></a></li>').join('')}</ul></section>
<section class="about-imprint" aria-labelledby="ab-imp"><h2 id="ab-imp">판권과 연락처</h2>
<dl class="facts">${imprint.map(([l,v,c])=>'<div'+(c?' class="imp-'+c+'"':'')+'><dt>'+l+'</dt><dd>'+v+'</dd></div>').join('')}<div><dt>문의 양식</dt><dd><a href="/contact">웹 문의 양식</a></dd></div></dl></section>
</div>
</div>`;
  return shell({title:'스피커스 철학 | 스피커스 출판사',desc:about.desc,path:'/about',image:OG_BRAND,current:'about',body,
    jsonld:[{'@type':'AboutPage',name:'스피커스 철학',url:abs('/about'),inLanguage:'ko',description:about.desc,primaryImageOfPage:abs('/assets/about-philosophy.webp'),
      mainEntity:{...publisher,'@id':abs('/')+'#publisher',founder:author,email:CONTACT_EMAIL,sameAs:['https://www.youtube.com/@PMLife-e5e','https://carrotcap.upaper.kr/'],
        publishingPrinciples:abs('/about'),owns:bookOrder.map(b=>({'@type':'Book',name:catalog[b].title,url:abs(bookUrl(b))}))}},
      crumbsLD([['스피커스','/'],['스피커스 철학','/about']])]});
}
// FAQ 답변 본문: `코드`는 <code>로, 이메일은 링크로 바꾼다.
const faqInline=t=>linkEmail(t).replace(/`([^`]+)`/g,'<code>$1</code>');
const faqLink=([u,n,d])=>`<li><a href="${u}">${esc(n)}</a>${d?'<span>'+esc(d)+'</span>':''}</li>`;
const faqPlain=([q,a,steps,links])=>a+' 이렇게 하세요. '+steps.map((x,i)=>(i+1)+') '+x.replace(/`/g,'')).join(' ')+' 관련 이동 링크: '+links.map(([u,n])=>n+' '+(u.startsWith('/')?abs(u):u)).join(', ')+'.';
function faqPage(){
  const all=faqGroups.flatMap(g=>g.items);
  const desc='스피커스 출판사 자주 묻는 질문 '+all.length+'개. 어떤 책부터 읽을지, 종이책과 전자책과 영문·일본어판을 어디서 사는지, 연재와 강의, 당근대장 연구실 오픈소스 설치 순서, 원고·강연·협업 문의에 무엇을 적어 보낼지 단계별로 안내합니다.';
  let n=0;
  const item=([q,a,steps,links],first)=>{n++;return `<details id="faq-q${n}"${first?' open':''}><summary>${esc(q)}</summary><div class="faq-body"><p class="faq-answer">${faqInline(a)}</p><p class="faq-label">이렇게 하세요</p><ol class="faq-steps">${steps.map(x=>'<li>'+faqInline(x)+'</li>').join('')}</ol><p class="faq-label">관련 이동 링크</p><ul class="faq-links">${links.map(faqLink).join('')}</ul></div></details>`;};
  const gtable=t=>t?`<figure class="post-table faq-table"><table><caption>${esc(t.caption)}</caption><thead><tr>${t.head.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')}</tr></thead><tbody>${t.rows.map(r=>'<tr>'+r.map((c,i)=>i?'<td>'+esc(c)+'</td>':'<th scope="row">'+esc(c)+'</th>').join('')+'</tr>').join('')}</tbody></table></figure>`:'';
  const body=`<div class="shell page faq-page">
${crumbs([['스피커스','/'],['자주 묻는 질문','']])}
<h1>자주 묻는 질문</h1>
<p class="lede">책 고르기부터 구매, 연재와 오픈소스 따라 하기, 원고와 강연 문의까지 ${all.length}개 질문에 답합니다. 답마다 결론을 먼저 적고, 이어서 해야 할 순서와 바로 갈 수 있는 링크를 붙였습니다. 찾는 답이 없으면 <a href="/contact">문의 양식</a>이나 <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>로 물어봐 주세요.</p>
${searchBox('faq','','질문, 답, 단계, 링크 이름으로 검색 (예: 교보, 전자책, Liar)',all.length)}
<p class="search-empty" data-search-empty hidden>일치하는 질문이 없습니다. 다른 단어로 검색하거나 <a href="/contact">문의하기</a>로 물어봐 주세요.</p>
<nav class="faq-jump" data-search-hide aria-label="질문 묶음"><ul>${faqGroups.map((g,i)=>'<li><a href="#faq-g'+(i+1)+'">'+esc(g.h)+'</a></li>').join('')}</ul></nav>
${faqGroups.map((g,i)=>`<section class="faq-group" data-faq-group id="faq-g${i+1}" aria-labelledby="faq-g${i+1}-h"><h2 id="faq-g${i+1}-h">${esc(g.h)}</h2><p class="faq-lead">${esc(g.lead)}</p>${gtable(g.table)}${g.items.map((it,j)=>item(it,j===0)).join('')}</section>`).join('\n')}
<p class="faq-more"><a href="/about">스피커스 철학</a> · <a href="/#/books">도서 목록</a> · <a href="/blog">기술 블로그</a> · <a href="/blog/series/carrotcap-lab">당근대장 연구실</a> · <a href="/contact">문의하기</a></p>
</div>`;
  return shell({title:'자주 묻는 질문 | 스피커스 출판사',desc,path:'/faq',image:OG_BRAND,current:'faq',body,extraHead:SEARCH_JS,
    jsonld:[{'@type':'FAQPage',url:abs('/faq'),inLanguage:'ko',mainEntity:all.map(it=>({'@type':'Question',name:it[0],acceptedAnswer:{'@type':'Answer',text:faqPlain(it)}}))},crumbsLD([['스피커스','/'],['자주 묻는 질문','/faq']])]});
}

// 사이트 밖(spbk.kr 아닌 http·https) 링크는 모두 새 창으로 열고 rel=noopener noreferrer를 붙인다.
const externalize=html=>html.replace(/<a\b[^>]*>/g,t=>{const h=t.match(/\shref="(https?:\/\/[^"]*)"/);if(!h||/^https?:\/\/(www\.)?spbk\.kr(\/|$)/.test(h[1]))return t;return t.replace(/\s(target|rel)="[^"]*"/g,'').replace(/>$/,' target="_blank" rel="noopener noreferrer">');});
const urls=['/','/about','/faq','/contact','/blog',...seriesOrder.map(seriesUrl),...bookOrder.map(bookUrl),...ordered.map(postUrl)];
function sitemapXml(){return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+urls.map(u=>{const p=ordered.find(x=>postUrl(x)===u);return '  <url><loc>'+abs(u==='/'?'/':u)+'</loc><lastmod>'+(p?pubDate(p):(u==='/blog'||labs[u.replace('/blog/series/','')]?(newest[0]?pubDate(newest[0]):PUBLISHED):PUBLISHED))+'</lastmod>'+(p?p.figs.map(f=>'<image:image><image:loc>'+abs('/assets/blog/'+p.slug+'/'+f.file)+'</image:loc></image:image>').join(''):'')+'</url>';}).join('\n')+'\n</urlset>\n';}
const robotGroups=['*','GPTBot','OAI-SearchBot','ChatGPT-User','ClaudeBot','PerplexityBot','Google-Extended'].map(name=>'User-agent: '+name+'\nAllow: /\nDisallow: /admin\nDisallow: /api/\n').join('\n');
function robotsTxt(){return robotGroups+'\nSitemap: '+abs('/sitemap.xml')+'\n';}
function llmsTxt(){return [
  '# 스피커스 출판사 (Speakers)','','> 기술과 삶을 다루는 출판사입니다. 저자 정재용(Jaeyong Jeong, 당근대장)의 책 네 권과, 각 책의 핵심 내용을 연재 순서대로 요약한 기술 블로그를 냅니다. 책 연재 글은 출간본 본문에 근거하며 실제 본문 발췌 이미지를 함께 싣습니다. 기술 블로그에는 저자의 오픈소스와 AI 에이전트 연구를 이어서 싣는 연구 연재 당근대장 연구실도 있으며, 이 글은 네이버 블로그 원문과 GitHub 저장소 README에 근거합니다.','',
  '## 도서',...bookOrder.map(b=>'- ['+catalog[b].title+']('+abs(bookUrl(b))+'): '+catalog[b].subtitle+(catalog[b].isbn?' (ISBN '+catalog[b].isbn+')':'')),'',
  '## 기술 블로그',...seriesOrder.flatMap(b=>['','### '+blogBooks[b].title+(labs[b]?'':' 연재'),...ofBook(b).map(p=>'- ['+p.ep+'편 '+p.title+']('+abs(postUrl(p))+'): '+p.answer)]),'',
  '## 자주 묻는 질문 요약',...faqGroups.flatMap(g=>['','### '+g.h,...g.items.map(it=>'- Q. '+it[0]+' A. '+it[1].replace(/`/g,''))]),'',
  '## 참고','- [스피커스 철학]('+abs('/about')+'): '+about.desc,'- [자주 묻는 질문]('+abs('/faq')+'): 도서 선택, 종이책·전자책·영문·일본어판 구매 경로, 연재와 강의, 당근대장 연구실 오픈소스 설치 순서, 원고·강연·협업 문의 방법 ('+faqGroups.flatMap(g=>g.items).length+'개 질문)','- [문의하기]('+abs('/contact')+'): 메일 '+CONTACT_EMAIL+' 또는 웹 문의 양식','- [기술 블로그 전체]('+abs('/blog')+')','- [사이트맵]('+abs('/sitemap.xml')+')','- [유튜브 당근대장 AIUX Life](https://www.youtube.com/@PMLife-e5e)',''].join('\n');}
// 검색 색인: 공개된 글 본문을 평문으로 담는다. 빌드와 공개 서버 함수가 같은 함수를 쓴다.
const plain=t=>String(t||'').replace(/\s+/g,' ').trim();
const searchDoc=p=>{
  const bk=blogBooks[p.book];
  const parts=[p.answer,...p.sections.flatMap(x=>[x.h,x.a,...(x.p||[]),...(x.list||[]),x.code||'']),p.takeaway.caption,p.takeaway.head.join(' '),...p.takeaway.rows.map(r=>r.join(' ')),...p.faq.flat()];
  const tags=[bk.title,bk.series,p.src,...(p.lab?[p.lab.repoName,p.lab.license]:[])];
  return {u:postUrl(p),t:p.title,s:seriesLabel(p),b:p.book,d:pubDate(p),x:p.desc,k:plain(tags.join(' ')),c:plain(parts.join(' '))};
};
function searchJson(){return JSON.stringify(newest.map(searchDoc));}
function blogListScript(){return '/* BLOG-LIST:START (build-blog.mjs가 생성) */\nconst blogPosts = '+JSON.stringify(newest.map(p=>({slug:p.slug,title:p.title,lead:seriesLabel(p)+' · '+p.desc,href:postUrl(p),cover:thumbs[p.book],book:p.book,ep:p.ep,date:pubDate(p)})))+';\nconst blogTabs = '+JSON.stringify(seriesOrder.map(b=>({key:b,title:blogBooks[b].title,count:ofBook(b).length})))+';\n/* BLOG-LIST:END */';}
async function writeAll(){
  const out=async(path,html)=>{const dir=new URL('.'+path+'/',root);await mkdir(dir,{recursive:true});await writeFile(new URL('index.html',dir),externalize(html));};
  await rm(new URL('blog/',root),{recursive:true,force:true});
  await rm(new URL('books/',root),{recursive:true,force:true});
  await rm(new URL('contact/',root),{recursive:true,force:true});
  await out('/blog',indexPage());
  await out('/contact',contactPage());
  for(const d of ['about','faq'])await rm(new URL(d+'/',root),{recursive:true,force:true});
  await out('/about',aboutPage());
  await out('/faq',faqPage());
  for(const b of seriesOrder){await out(seriesUrl(b),seriesPage(b));if(!labs[b]&&catalog[b])await out(bookUrl(b),bookPage(b));}
  for(const p of ordered)await out(postUrl(p),await postPage(p));
  const list=blogListScript();
  const marked=/\/\* BLOG-LIST:START[\s\S]*?BLOG-LIST:END \*\//;
  if(!marked.test(app))throw new Error('app.js BLOG-LIST marker missing');
  await writeFile(new URL('sitemap.xml',root),sitemapXml());
  await writeFile(new URL('blog-search.json',root),searchJson());
  await writeFile(new URL('robots.txt',root),robotsTxt());
  await writeFile(new URL('llms.txt',root),llmsTxt());
  await writeFile(new URL('app.js',root),app.replace(marked,list));
}
function notFound(){return shell({title:'글을 찾을 수 없습니다 | 스피커스 기술 블로그',desc:'요청한 주소의 글은 공개되어 있지 않습니다.',path:'/blog',image:OG_BRAND,current:'blog',body:'<div class="shell page blog-index"><h1>글을 찾을 수 없습니다</h1><p class="lede">이 주소의 글은 공개되어 있지 않습니다. <a href="/blog">기술 블로그</a>에서 발행된 글을 볼 수 있습니다.</p></div>',jsonld:[]});}
return {externalize,indexPage,seriesPage,postPage,bookPage,sitemapXml,robotsTxt,llmsTxt,blogListScript,searchJson,writeAll,notFound};


}
