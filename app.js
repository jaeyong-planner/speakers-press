'use strict';
const STORE = 'https://carrotcap.upaper.kr/';
const books = [
  {slug:'ai-service-planning', title:'AI 서비스 기획', subtitle:'기획자에서 AI 기획자로 — 실무로 익히는 AI 서비스 기획',
    author:'정재용', status:'출간', cover:'./assets/cover-ai-service-planning.jpg', isbn:'9791122365108', date:'2026-12-20', price:'28,000원', toc:'5부 15장 49절',
    intro:'AI 서비스를 기획할 때 어떤 문제부터 정의하고 어떤 기준으로 결과를 평가할까요? 서비스 기획자가 실무에서 바로 따라갈 수 있게 5부 15장 49절로 엮었습니다.',
    stores:[['유페이퍼','https://carrotcap.upaper.kr/content/1234328'],['교보문고','https://product.kyobobook.co.kr/detail/S000222131925'],['Amazon 영문판','https://www.amazon.com/dp/B0HP88W9BR'],['Amazon 일본어판','https://www.amazon.co.jp/dp/B0H7W2VX5K']]},
  {slug:'against-the-odds', title:'세상이 안 된다고 한 사람들', subtitle:'안 된다는 말을 들은 날, 다음 행동을 고르는 법',
    author:'정재용', status:'출간', cover:'./assets/cover-built-anyway.jpg', isbn:'9791122365122', date:'2026-12-22', price:'18,000원', toc:'4부 19장',
    intro:'대학생 창업가를 위한 열아홉 개의 질문으로 4부 19장을 구성했습니다. 한국어판과 영문판, 일본어판을 각 서점에서 만날 수 있습니다.',
    stores:[['유페이퍼','https://carrotcap.upaper.kr/content/1234167'],['교보문고','https://product.kyobobook.co.kr/detail/S000222131921'],['Amazon 영문판 Built Anyway','https://www.amazon.com/dp/B0HH978Y4T'],['Amazon 일본어판','https://www.amazon.co.jp/dp/B0HFZWX2B5']]},
  {slug:'aiux', title:'AIUX', subtitle:'', author:'', status:'출간 예정', cover:'', stores:[],
    intro:'에이전트와 함께 일하는 플랫폼으로의 전환을 다루는 원고를 준비하고 있습니다. 출간일과 구매처는 확정되면 이곳에 안내합니다.'}
];
const imprint = [
  ['상호','스피커스 (Speakers)'],['대표','정재용'],['사업자등록번호','280-19-02474 (동화성세무서 · 간이과세자)'],
  ['출판사 신고번호','제 2026-000208 호 (2026-12-01, 화성시 동탄구)'],['국립중앙도서관 발행자번호','(979-11) 223651']
];
const articles = {
  serial:[
    {slug:'the-first-question',title:'책은 어떤 질문에서 시작할까요',lead:'목차를 짜기 전에 독자가 책을 펼치는 순간을 생각해 봅니다.',body:[
      ['첫 장 앞에 있는 독자','일을 마치고 돌아온 사람이 책상 앞에서 노트를 펼칩니다. 내일까지 기획서를 써야 하는데 첫 문장이 막힙니다. 이 사람에게 필요한 책은 어떤 모습일까요? 독자를 한 장면 안에 놓아 보면 첫 장에서 설명할 것이 구체적으로 보입니다.'],
      ['질문 하나를 남겨 두기','원고의 첫 문단 옆에 독자가 던질 질문을 한 줄로 적어 보세요. “그래서 내일 무엇을 해 보면 좋을까?” 다음 문단이 그 질문에 답하는지 읽어 봅니다. 한 장을 덮고도 질문이 그대로라면, 사례를 앞으로 옮겨 볼 차례입니다.']]},
    {slug:'a-second-reading',title:'다시 읽을 때 보이는 문장',lead:'읽는 속도를 늦추면 한 문장에 숨은 생략이 보입니다.',body:[
      ['연필이 멈춘 자리','처음 읽을 때 뜻이 통했던 문장도 소리 내어 읽으면 입이 멈추는 자리가 있습니다. 그 자리에 작은 표시를 하고 앞 문장으로 돌아갑니다. 누가 무엇을 하는지 흐려진 곳인지, 한 호흡에 두 가지 생각을 담았는지 살펴봅니다.'],
      ['독자의 여백','고쳐 쓴 두 문장 사이를 비워 놓고 한 번 더 읽습니다. 독자가 자기 경험을 떠올릴 시간이 생겼다면 그 여백을 남깁니다. 퇴고는 설명을 더하는 일만큼, 독자가 따라갈 속도를 찾는 일이기도 합니다.']]}
  ],
  tech:[
    {slug:'sharing-a-chapter',title:'한 편의 글에 주소 하나를 주는 법',lead:'정적 사이트에서 해시 주소로 글을 열고 공유하는 방법을 살펴봅니다.',body:[
      ['주소의 뒷부분 읽기','책갈피를 끼운 책은 원하는 쪽에서 다시 펼 수 있습니다. 웹에서도 주소의 # 뒤에 글을 식별하는 이름을 적으면 비슷한 일을 할 수 있습니다. 이 페이지를 새 탭에 붙여 넣어 보세요. 브라우저가 같은 파일을 연 뒤 자바스크립트가 해당 글을 표시합니다.'],
      ['뒤로 가기도 함께 시험하기','목록에서 글로 이동한 뒤 뒤로 가기를 누릅니다. 목록을 다시 보여 주려면 프로그램이 주소의 변경을 감지해야 합니다. 저장해 둔 주소로 방문하기, 새로 고침하기, 뒤로 가기까지 각각 시험하면 독자가 실제로 읽는 흐름을 확인할 수 있습니다.']]}
  ]
};
const sections = {serial:'철학과 가치 연재', tech:'기술 블로그'};
const imprintHTML = imprint.map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+v+'</dd></div>').join('');
const link = (path,label,css='') => '<a class="'+css+'" href="#/'+path+'">'+label+'</a>';
const ext = (url,label,css='') => '<a class="'+css+'" href="'+url+'">'+label+'</a>';
const coverImg = (b,css='') => b.cover
  ? '<img class="'+css+'" src="'+b.cover+'" width="600" height="856" alt="『'+b.title+'』 표지" loading="lazy">'
  : '<div class="'+css+' nocover" role="img" aria-label="『'+b.title+'』 표지 준비 중"><span>'+b.title+'</span><small>표지 준비 중</small></div>';
const shelf = () => '<ul class="shelf">'+books.map(b=>'<li><a href="#/books/'+b.slug+'">'+coverImg(b,'cover')+'<span class="t">'+b.title+'</span><span class="m">'+[b.author,b.status].filter(Boolean).join(' · ')+'</span></a></li>').join('')+'</ul>';
const entries = g => '<ul class="list">'+articles[g].map(a=>'<li><a href="#/'+g+'/'+a.slug+'"><span class="t">'+a.title+'</span><span class="m">'+a.lead+'</span></a></li>').join('')+'</ul>';
const sectionHead = (t,path) => '<div class="sechead"><h2>'+t+'</h2>'+link(path,'전체 보기','more')+'</div>';
const page = (title,body,back='') => '<div class="shell page">'+back+'<h1>'+title+'</h1>'+body+'</div>';
const backTo = (path,label) => link(path,'이전 화면으로 · '+label,'back');
function home(){
  const lead = books[0];
  return '<div class="shell"><section class="hero"><div class="copy"><h1>한 권의 책이 생각을 바꾸는 순간을 만듭니다</h1><p class="lede">스피커스는 AI 서비스를 만드는 사람의 실무와, 안 된다는 말 앞에서 길을 찾는 사람의 이야기를 책으로 냅니다.</p><p class="actions">'+link('books','도서 둘러보기','cta')+ext(STORE,'스피커스 페이퍼 스토어','plain')+'</p></div><div class="lead-cover"><a href="#/books/'+lead.slug+'">'+coverImg(lead,'cover big')+'</a></div></section>'
    +'<section class="block">'+sectionHead('스피커스의 책','books')+shelf()+'</section>'
    +'<div class="columns">'+Object.keys(sections).map(g=>'<section class="block">'+sectionHead(sections[g],g)+entries(g)+'</section>').join('')+'</div></div>';
}
function bookPage(book){
  const meta = [['저자',book.author],['구성',book.toc],['ISBN',book.isbn],['출판일',book.date],['정가',book.price]].filter(([,v])=>v&&!/^\s*$/.test(v)&&!/(undefined)/.test(v));
  const facts = book.isbn ? '<dl class="facts">'+meta.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>' : '';
  const buy = book.stores.length ? '<h2 class="sub">서점에서 보기</h2><ul class="buy">'+book.stores.map(([n,u],i)=>'<li>'+ext(u,n,i===0?'cta':'plain')+'</li>').join('')+'</ul><p class="note">가격과 구매 조건은 각 서점 페이지의 안내를 따릅니다.</p>' : '<p class="status">출간 예정</p>';
  const content = '<div class="detail"><div>'+coverImg(book,'cover big')+'</div><div>'+(book.subtitle?'<p class="sub-title">'+book.subtitle+'</p>':'')+'<p class="lede">'+book.intro+'</p>'+facts+buy+(book.stores.length?'<details><summary>정오표 안내</summary><p>정오표 공개 준비 중</p></details>':'')+'</div></div>';
  return page(book.title,content,backTo('books','도서 목록'));
}
const faq = [
  ['책은 어디에서 살 수 있나요?','도서 상세 화면에서 유페이퍼, 교보문고 또는 Amazon의 영문판·일본어판 링크를 선택해 주세요. 주문과 결제는 해당 서점에서 진행합니다.'],
  ['AIUX는 언제 나오나요?','현재 출간 예정입니다. 확정된 출간일은 아직 안내하지 않습니다.'],
  ['로그인 없이 읽을 수 있나요?','도서 소개, 연재, 기술 글은 로그인 없이 읽을 수 있습니다. 카카오 로그인과 채널 추가는 준비 중입니다.'],
  ['출판사에 어떻게 문의하나요?','문의 안내 준비 중입니다.']
];
const pages = new Map();
pages.set('',home);
pages.set('books',()=>page('도서 목록',shelf()));
books.forEach(b=>pages.set('books/'+b.slug,()=>bookPage(b)));
Object.entries(sections).forEach(([g,label])=>{
  pages.set(g,()=>page(label,'<p class="note">아래 글은 사이트 미리보기를 위한 원고입니다.</p>'+entries(g)));
  articles[g].forEach(a=>pages.set(g+'/'+a.slug,()=>page(a.title,'<article class="prose"><p class="lede">'+a.lead+'</p>'+a.body.map(([h,p])=>'<h2>'+h+'</h2><p>'+p+'</p>').join('')+'</article>',backTo(g,label))));
});
pages.set('about',()=>page('출판사 소개','<div class="prose"><h2>스피커스가 만드는 책</h2><p>스피커스는 기술과 삶을 다루는 출판사입니다. AI 서비스를 만드는 사람의 실무와 세상의 판단 앞에서 자기 길을 찾는 사람의 이야기를 책으로 소개합니다.</p><p>철학과 가치 연재에서는 읽고 쓰는 일을, 기술 블로그에서는 독자가 직접 따라 해 볼 수 있는 기술을 다룹니다.</p><h2>판권</h2><dl class="facts">'+imprintHTML+'</dl><h2>스토어</h2><p>'+ext(STORE,'스피커스 페이퍼 스토어에서 책 보기')+'</p><h2>문의</h2><p>문의 안내 준비 중</p></div>'));
pages.set('faq',()=>page('자주 묻는 질문','<div class="prose">'+faq.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div>'));
pages.set('signup',()=>page('카카오 이용 안내','<div class="prose"><h2>카카오 로그인</h2><p>회원 기능은 준비 중입니다. 책과 글은 바로 읽을 수 있습니다.</p><button disabled>카카오 로그인 · 준비 중</button><h2>카카오톡 채널</h2><p>채널 추가는 로그인과 별도로 선택하는 기능입니다.</p><button disabled>채널 추가 · 준비 중</button><p class="actions">'+link('me','내 서재 안내','plain')+link('privacy','개인정보처리방침','plain')+link('terms','이용약관','plain')+'</p></div>'));
pages.set('me',()=>page('내 서재','<div class="prose"><p>북마크와 연재 알림은 회원 기능을 열 때 제공할 예정입니다. 카카오 채널 연결 상태는 현재 미연결입니다.</p></div>',backTo('signup','카카오 이용 안내')));
pages.set('privacy',()=>page('개인정보처리방침','<div class="prose"><p>이 사이트에는 개인정보를 입력하는 양식, 로그인 세션, 추적 스크립트가 없습니다. 외부 서점으로 이동하면 해당 서점의 개인정보처리방침이 적용됩니다.</p></div>'));
pages.set('terms',()=>page('이용약관','<div class="prose"><p>도서 소개와 연재는 로그인 없이 열람할 수 있습니다. 도서 가격, 구매 조건, 주문 취소와 환불은 결제한 서점의 안내를 확인해 주세요.</p></div>'));
function render(){
  let route = location.hash.replace(/^#\/?/,'');
  if(route==='kakao') route='signup';
  const screen = pages.get(route);
  const main = document.querySelector('main');
  main.innerHTML = screen ? screen() : page('페이지를 찾을 수 없어요',link('','홈으로 돌아가기','cta'));
  const heading = main.querySelector('h1').textContent;
  document.title = route ? heading+' | 스피커스 출판사' : '스피커스 출판사';
  const desc = main.querySelector('.lede,.prose p');
  const summary = desc ? desc.textContent : heading+' · 스피커스 출판사';
  document.querySelector('meta[name="description"]').content = summary;
  document.querySelector('meta[property="og:title"]').content = document.title;
  document.querySelector('meta[property="og:description"]').content = summary;
  document.querySelectorAll('nav a').forEach(a=>{
    if(route.split('/')[0]===a.hash.slice(2)) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
}
document.querySelector('#imprint').innerHTML = imprintHTML;
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();document.querySelector('main').focus();});
window.addEventListener('hashchange',()=>{render();document.querySelector('main').focus({preventScroll:true});window.scrollTo(0,0);});
render();
