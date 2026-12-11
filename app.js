'use strict';
const books = [
  {slug:'ai-service-planning', title:'AI 서비스 기획', author:'정재용', status:'출간', intro:'AI 서비스를 기획할 때 어떤 문제부터 정의하고 어떤 기준으로 결과를 평가할까요? 서비스 기획자를 위한 책입니다.', toc:'5부 15장 49절', pages:'628쪽', urls:['https://product.kyobobook.co.kr/detail/S000222131925','https://www.amazon.com/dp/B0HP88W9BR','https://www.amazon.co.jp/dp/B0H7W2VX5K']},
  {slug:'against-the-odds', title:'세상이 안 된다고 한 사람들', status:'출간', intro:'한국어판, 영문판, 일본어판을 서점에서 만날 수 있습니다. 가격과 구매 조건은 각 서점 페이지에서 확인해 주세요.', urls:['https://product.kyobobook.co.kr/detail/S000222131921','https://www.amazon.com/dp/B0HH978Y4T','https://www.amazon.co.jp/dp/B0HFZWX2B5']},
  {slug:'aiux', title:'AIUX', status:'출간 예정', urls:[]}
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
const sections={serial:'철학과 가치 연재',tech:'기술 블로그'};
const imprintHTML=imprint.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('');
const link=(path,label,css='')=>'<a class="'+css+'" href="#/'+path+'">'+label+'</a>';
const cover=index=>'<div aria-hidden="true" class="cover c'+index+'"><small>SPEAKERS</small><strong>'+books[index].title+'</strong><small>스피커스</small></div>';
const grid=()=>'<div class="grid">'+books.map((book,i)=>link('books/'+book.slug,'<div class="shelf">'+cover(i)+'</div><div><h3>'+book.title+'</h3><p>'+[book.author,book.status].filter(Boolean).join(' · ')+'</p></div>','book')).join('')+'</div>';
const entries=group=>articles[group].map(a=>link(group+'/'+a.slug,'<small>'+a.lead+'</small><span>'+a.title+' ↗</span>','entry')).join('');
const sectionHead=(title,path)=>'<div class="sectionhead"><h2>'+title+'</h2>'+link(path,'전체 보기 →','more')+'</div>';
const page=(title,body,back='')=>'<div class="shell page">'+back+'<h1>'+title+'</h1>'+body+'</div>';
const backTo=(path,label)=>link(path,'← '+label,'back');
function home(){
  return '<div class="shell"><section class="hero"><div><p class="kicker">스피커스 출판사</p><h1>한 권의 책,<br>생각의 시작.</h1><p class="desc">기술을 만드는 일과 사람이 살아가는 일을<br>책과 연재로 함께 읽습니다.</p>'+link('books','도서 둘러보기 <span aria-hidden="true">→</span>','cta')+'</div><div class="still" aria-hidden="true">'+cover(0)+cover(1)+'</div></section><section class="block">'+sectionHead('스피커스의 책','books')+grid()+'</section><div class="columns">'+Object.keys(sections).map(g=>'<section class="block">'+sectionHead(sections[g],g)+entries(g)+'</section>').join('')+'</div></div>';
}
function bookPage(book,i){
  const stores=['교보문고','Amazon EN','Amazon JP'];
  const facts=[book.author?book.author+' 지음':'',book.toc?'목차 요약 '+book.toc:'',book.pages?'쪽수 '+book.pages:''].filter(Boolean).map(text=>'<p>'+text+'</p>').join('');
  const content='<div class="detail"><div class="shelf">'+cover(i)+'</div><div><p class="kicker">'+book.status+'</p>'+facts+(book.intro?'<p class="desc">'+book.intro+'</p>':'')+(book.urls.length?'<h2 class="sub">서점에서 보기</h2><div class="buy">'+book.urls.map((url,j)=>'<a href="'+url+'">'+stores[j]+' ↗</a>').join('')+'</div><details><summary>정오표 안내</summary><p>정오표 공개 준비 중</p></details>':'')+'</div></div>';
  return page(book.title,content,backTo('books','도서 목록'));
}
const faq=[
  ['책은 어디에서 살 수 있나요?','도서 상세 화면에서 교보문고 또는 Amazon의 영문판·일본어판 링크를 선택해 주세요. 주문과 결제는 해당 서점에서 진행해요.'],
  ['AIUX는 언제 나오나요?','현재 출간 예정이에요. 확정된 출간일은 아직 안내하지 않아요.'],
  ['로그인 없이 읽을 수 있나요?','도서 소개, 연재, 기술 글은 로그인 없이 읽을 수 있어요. 카카오 로그인과 채널 추가는 준비 중이에요.'],
  ['출판사에 어떻게 문의하나요?','문의 안내 준비 중']
];
const pages=new Map();
pages.set('',home);
pages.set('books',()=>page('도서 목록',grid()));
books.forEach((book,i)=>pages.set('books/'+book.slug,()=>bookPage(book,i)));
Object.entries(sections).forEach(([group,label])=>{
  pages.set(group,()=>page(label,'<div class="prose">'+entries(group)+'</div>'));
  articles[group].forEach(a=>pages.set(group+'/'+a.slug,()=>page(a.title,'<article class="prose"><p>'+a.lead+'</p>'+a.body.map(([h,p])=>'<h2>'+h+'</h2><p>'+p+'</p>').join('')+'</article>',backTo(group,label))));
});
pages.set('about',()=>page('출판사 소개','<div class="prose"><h2>스피커스가 만드는 책</h2><p>스피커스는 기술과 삶을 다루는 출판사입니다. AI 서비스를 만드는 사람의 실무와 세상의 판단 앞에서 자기 길을 찾는 사람의 이야기를 책으로 소개합니다.</p><p>철학과 가치 연재에서는 읽고 쓰는 일을, 기술 블로그에서는 독자가 직접 따라 해 볼 수 있는 기술을 다룹니다.</p><h2>판권</h2><dl>'+imprintHTML+'</dl><h2>문의</h2><p>문의 안내 준비 중</p></div>'));
pages.set('faq',()=>page('자주 묻는 질문','<div class="prose">'+faq.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div>'));
pages.set('signup',()=>page('카카오 이용 안내','<div class="prose"><h2>카카오 로그인</h2><p>회원 기능은 준비 중이에요. 책과 글은 바로 읽을 수 있어요.</p><button disabled>카카오 로그인 · 준비 중</button><h2>카카오톡 채널</h2><p>채널 추가는 로그인과 별도로 선택하는 기능이에요.</p><button disabled>채널 추가 · 준비 중</button><div class="actions">'+link('me','내 서재 안내')+link('privacy','개인정보처리방침')+link('terms','이용약관')+'</div></div>'));
pages.set('me',()=>page('내 서재','<div class="prose"><p>북마크와 연재 알림은 회원 기능을 열 때 제공할 예정이에요. 카카오 채널 연결 상태는 현재 미연결이에요.</p></div>',backTo('signup','카카오 이용 안내')));
pages.set('privacy',()=>page('개인정보처리방침','<div class="prose"><p>이 사이트에는 개인정보를 입력하는 양식, 로그인 세션, 추적 스크립트가 없습니다. 외부 서점으로 이동하면 해당 서점의 개인정보처리방침이 적용됩니다.</p></div>'));
pages.set('terms',()=>page('이용약관','<div class="prose"><p>도서 소개와 연재는 로그인 없이 열람할 수 있어요. 도서 가격, 구매 조건, 주문 취소와 환불은 결제한 서점의 안내를 확인해 주세요.</p></div>'));
function render(){
  let route=location.hash.replace(/^#\/?/,'');
  if(route==='kakao')route='signup';
  const screen=pages.get(route);
  const main=document.querySelector('main');
  main.innerHTML=screen?screen():page('페이지를 찾을 수 없어요',link('','홈으로 돌아가기','cta'));
  const heading=main.querySelector('h1').textContent;
  document.title=route?heading+' | 스피커스 출판사':'스피커스 출판사';
  const desc=main.querySelector('.desc,.prose p');
  const summary=desc?desc.textContent:heading+' · 스피커스 출판사';
  document.querySelector('meta[name="description"]').content=summary;
  document.querySelector('meta[property="og:title"]').content=document.title;
  document.querySelector('meta[property="og:description"]').content=summary;
  document.querySelectorAll('nav a').forEach(a=>{
    if(route.split('/')[0]===a.hash.slice(2))a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
}
document.querySelector('#imprint').innerHTML=imprintHTML;
document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();document.querySelector('main').focus();});
window.addEventListener('hashchange',()=>{render();document.querySelector('main').focus({preventScroll:true});window.scrollTo(0,0);});
render();
