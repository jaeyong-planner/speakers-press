'use strict';
const STORE = 'https://carrotcap.upaper.kr/';
const books = [
  {slug:'ai-service-planning', title:'AI 서비스 기획', subtitle:'기획자에서 AI 기획자로 — 실무로 익히는 AI 서비스 기획',
    author:'정재용', status:'출간', cover:'./assets/cover-ai-service-planning.jpg', w:600, h:856, isbn:'9791122365108', date:'2026-12-20', price:'28,000원', toc:'5부 15장 49절',
    intro:'AI 서비스를 기획할 때 어떤 문제부터 정의하고 어떤 기준으로 결과를 평가할까요? 서비스 기획자가 실무에서 바로 따라갈 수 있게 5부 15장 49절로 엮었습니다.',
    stores:[['유페이퍼','https://carrotcap.upaper.kr/content/1234328'],['교보문고','https://product.kyobobook.co.kr/detail/S000222131925'],['Amazon 영문판','https://www.amazon.com/dp/B0HP88W9BR'],['Amazon 일본어판','https://www.amazon.co.jp/dp/B0H7W2VX5K']]},
  {slug:'against-the-odds', title:'세상이 안 된다고 한 사람들', subtitle:'안 된다는 말을 들은 날, 다음 행동을 고르는 법',
    author:'정재용', status:'출간', cover:'./assets/cover-built-anyway.jpg', w:600, h:856, isbn:'9791122365122', date:'2026-12-22', price:'18,000원', toc:'4부 19장',
    intro:'대학생 창업가를 위한 열아홉 개의 질문으로 4부 19장을 구성했습니다. 한국어판과 영문판, 일본어판을 각 서점에서 만날 수 있습니다.',
    stores:[['유페이퍼','https://carrotcap.upaper.kr/content/1234167'],['교보문고','https://product.kyobobook.co.kr/detail/S000222131921'],['Amazon 영문판 Built Anyway','https://www.amazon.com/dp/B0HH978Y4T'],['Amazon 일본어판','https://www.amazon.co.jp/dp/B0HFZWX2B5']]},
  {slug:'vlam', title:'VLAM 서비스 구축', subtitle:'보는 AI에서 행동하는 서비스까지',
    author:'정재용', status:'출간', cover:'./assets/cover-vlam.jpg', w:900, h:1271, date:'2026-12-11', price:'28,000원', toc:'6부 18장, 부록 4종',
    intro:'화면 속 언어 모델과 시각 모델이 현실의 행동으로 이어지려면 무엇이 필요한지 다룹니다. 로봇의 시각-언어-행동 모델부터 서비스 아키텍처, 온프레미스 배치, 성능 평가와 거버넌스까지 6부 18장으로 잇습니다.',
    stores:[], pending:'서점 등록 준비 중입니다. 구매처는 확정되면 이곳에 안내합니다.'},
  {slug:'aiux', title:'AIUX', subtitle:'AI에게 일을 맡기는 경험을 설계하다', author:'정재용', status:'출간 예정', cover:'./assets/cover-aiux.jpg', w:900, h:1277, toc:'블루개정판 · 7부 27장, A5 821쪽', previewNote:'블루개정판 PDF가 공개되기 전이라, 같은 원고의 12월 7일 조판 내지에서 가려 뽑았습니다.', stores:[],
    intro:'화면을 조작하던 사람이 목표를 맡기는 사람으로 바뀔 때 제품의 무엇이 달라지는지 다룹니다. 발견부터 위임, 승인, 검증까지 에이전트 시대의 제품 설계를 원고로 준비하고 있습니다. 블루개정판은 7부 27장, A5 821쪽으로 엮었으며, 출간일과 구매처는 확정되면 이곳에 안내합니다.'}
];
const imprint = [
  ['상호','스피커스 (Speakers)'],['대표','정재용'],['사업자등록번호','280-19-02474 (동화성세무서 · 간이과세자)'],
  ['출판사 신고번호','제 2026-000208 호 (2026-12-01, 화성시 동탄구)'],['국립중앙도서관 발행자번호','(979-11) 223651']
];
const vlamToc = [
  ['제1부 피지컬 AI와 VLAM 패러다임',['화면 속 AI에서 행동하는 AI로의 사회적·산업적 전환','VLAM의 정의, 용어 계보와 연구 범위']],
  ['제2부 VLAM 핵심 아키텍처와 검증 원리',['보는 모델에서 움직이는 정책으로: 행동 표현 아키텍처','시연 데이터 아키텍처와 학습 단위','화면 에이전트(GUI)와 세계모델(WAM)','성공률·강건성·일반화 검증 체계']],
  ['제3부 상용·공개 생태계와 글로벌 5개국 전략',['현재 상용·공개 VLAM 대표 모델과 오픈 프레임워크 지형도','다섯 나라, 다섯 가지 연구·상용화 전략 (한·중·미·일·인)']],
  ['제4부 행동 서비스 아키텍처: 지각·실행·기억',['인간 행동 인식과 특성공학','추천·자율 행동·API와 MCP 실행 경계','퍼소나·에이전트 메모리·사람과 기기 관계망']],
  ['제5부 실전 E2E 구축, 온프레미스 최적화와 거버넌스',['핵심 기술 맵과 학습 경로','공개 VLA 모델 빌드·미세조정·양자화 및 실시간 실행 패키징','스마트글래스·로컬 에이전트 E2E 구축·배포','실시간 프레즌스·선제 추론·제어값 스트리밍·외부 전화망 E2E 구현','6GB 로컬 온프레미스 배치와 리소스·전력·통신 최적화','VLAM 서비스 통합 성능평가 체계','VLAM 서비스의 품질 유지, AI 윤리와 법적·규제 거버넌스']],
  ['제6부 레퍼런스 부록: 용어·근거·템플릿·원전 색인',['부록 A. VLAM 핵심 용어사전','부록 B. 근거 대장 (Evidence Ledger 21건)','부록 C. 실전 설계·빌드·평가·운영 템플릿','부록 D. 원전 195건 주제별·5개국별 색인']]
];
const aiuxToc = [
  ['제1부 왜 에이전트와 함께 일하는 플랫폼인가',['화면을 조작하는 일에서 목표를 맡기는 일로','이용자는 어디에서 에이전트에게 일을 맡기는가','사람이 방문하던 서비스에 에이전트가 찾아온다','사내 사례: 에이전트 데스크로 전환을 구체화하기']],
  ['제2부 일을 맡기는 경험',['누구를 위해, 어디까지 맡기도록 설계하는가','위임과 인계: 부탁을 이어받을 수 있는 일로 만들기','스스로 응대하고, 사람은 중요한 행동을 승인한다','에이전트가 읽고 행동하는 화면']],
  ['제3부 에이전트가 찾고 쓰게 하기, AEO·GEO',['답변 엔진 최적화와 생성 엔진 최적화의 범위','구조화 데이터와 인용 가능한 콘텐츠','크롤 가능성과 llms.txt: 무엇을 열어 둘 것인가','MCP와 API로 실행에 연결하고 발견·인용·실행을 따로 재기']],
  ['제4부 플랫폼을 떠받치는 기반',['메모리와 지식: 기억보다 먼저 정본과 근거','연동과 트리거: 연결에서 일이 시작되기까지','안전·권한·감사: 맡긴 범위를 지키는 기반']],
  ['제5부 노하우를 자기 일에 옮기기',['평가와 시나리오: 잘된 답변을 넘어 일을 검증하기','로드맵과 위험: 작은 범위에서 다음 단계로','자기 서비스와 콘텐츠에 적용하기']],
  ['제6부 화면·명세·가이드라인·코드로 완성하는 실무 구현',['Agentic UX 12개 패턴 완전 정복: 실행 전·중·후의 화면 문법','에이전트 UX 컴포넌트 17종 설계 사전','AIUX 기술명세서 12항목 작성 실전','사내 AI 제품 UX 가이드라인 수립과 에이전트 플로우 감사','초보자도 따라 만드는 React 에이전트 UX 구현 핸즈온']],
  ['제7부 AIUX가 여는 미래',['AIUX가 바꾸는 7대 업종과 업종별 미래 준비 전략','스마트 글래스 시대의 음성 UX와 목표 중심 자율 완료 플로우','플랫폼과 앱의 위기, 그리고 AI가 선택하는 사회','앞으로 우리는 무엇을 준비하고 바라봐야 하는가']]
];
/* BLOG-LIST:START (build-blog.mjs가 생성) */
const blogPosts = [{"slug":"ai-planning-where-to-start","title":"AI 기획은 어디서부터 시작해야 할까","lead":"『AI 서비스 기획』 연재 1편 · 『AI 서비스 기획』 서문과 1부 도입을 바탕으로, AI 기획을 기술 도입이 아니라 문제 정의와 가치 설계로 시작하는 관점을 정리합니다.","href":"/blog/ai-planning-where-to-start"},{"slug":"what-is-ai-four-definitions","title":"AI란 무엇인가: 네 가지 정의와 두 번의 겨울이 남긴 교훈","lead":"『AI 서비스 기획』 연재 2편 · 『AI 서비스 기획』 1장 1절을 요약합니다. 학문·법률·실무·비즈니스 네 관점의 AI 정의, 약인공지능과 강인공지능의 차이, AI 발전 7단계와 두 번의 AI 겨울을 정리합니다.","href":"/blog/what-is-ai-four-definitions"},{"slug":"where-ai-stands-today","title":"정보 유통의 축이 AI로 옮겨 갈 때 기획자가 볼 것","lead":"『AI 서비스 기획』 연재 3편 · 『AI 서비스 기획』 1장 2절을 요약합니다. 신문에서 생성형 AI까지 정보 유통의 변화, 그리고 sLLM·VLM·vLLM·LAM이라는 실무 스택의 네 기둥을 정리합니다.","href":"/blog/where-ai-stands-today"},{"slug":"before-you-fold-the-idea","title":"안 된다는 말을 처음 들은 날, 이 책을 펴는 이유","lead":"『세상이 안 된다고 한 사람들』 연재 1편 · 『세상이 안 된다고 한 사람들』 서문을 요약합니다. 거절을 데이터로 읽는 태도, 인물 이야기와 해설을 구분하는 원칙, 각 장의 구성을 정리합니다.","href":"/blog/before-you-fold-the-idea"},{"slug":"rejection-is-data","title":"거절은 데이터다: 멜라니 퍼킨스와 사라 블레이클리","lead":"『세상이 안 된다고 한 사람들』 연재 2편 · 『세상이 안 된다고 한 사람들』 1장을 요약합니다. 거절의 이유를 다음 설명에 담은 멜라니 퍼킨스와, 준비가 없어도 시작한 사라 블레이클리의 선택을 정리합니다.","href":"/blog/rejection-is-data"},{"slug":"when-no-one-gives-a-chance","title":"아무도 기회를 주지 않을 때: 베시 콜먼과 마리아 몬테소리","lead":"『세상이 안 된다고 한 사람들』 연재 3편 · 『세상이 안 된다고 한 사람들』 2장을 요약합니다. 닫힌 문 앞에서 다른 곳에서 배운 베시 콜먼과, 관찰로 교육 방법을 시험한 마리아 몬테소리의 선택을 정리합니다.","href":"/blog/when-no-one-gives-a-chance"},{"slug":"from-talking-ai-to-acting-service","title":"말하는 AI에서 책임지고 행동하는 서비스로","lead":"『VLAM 서비스 구축』 연재 1편 · 『VLAM 서비스 구축』 머리말을 요약합니다. 모델의 유창한 대답과 현실 상태 변경 사이의 간극, 사실 검증 원칙, 독자별 읽기 경로를 정리합니다.","href":"/blog/from-talking-ai-to-acting-service"},{"slug":"closed-loop-action-service","title":"설명하는 AI만으로 부족한 이유: 폐루프 행동 서비스의 첫 원칙","lead":"『VLAM 서비스 구축』 연재 2편 · 『VLAM 서비스 구축』 1장을 요약합니다. 언어 모델과 시각-언어 모델이 설명에서 멈추는 이유, 그리고 \"모델이 말했다\"와 \"실행되었다\"를 분리해 기록하는 설계 원칙을 정리합니다.","href":"/blog/closed-loop-action-service"},{"slug":"from-operating-screens-to-delegating-goals","title":"사람은 조작에서 빠지고 판정에 남는다","lead":"『AIUX』 연재 1편 · 『AIUX』 서문을 요약합니다. 요청의 단위가 조작의 순서에서 결과의 문장으로 바뀐 변화와, 이 책이 하지 않는 약속, 7부 구성을 정리합니다.","href":"/blog/from-operating-screens-to-delegating-goals"},{"slug":"chain-of-operation-to-chain-of-delegation","title":"조작의 사슬에서 위임의 사슬로: 네 마디에 남는 판단","lead":"『AIUX』 연재 2편 · 『AIUX』 1장을 요약합니다. 찾기, 비교하기, 입력하기, 확인하기라는 조작의 네 마디와, 위임한 뒤에도 사람에게 남는 판단을 정리합니다.","href":"/blog/chain-of-operation-to-chain-of-delegation"}];
/* BLOG-LIST:END */
const articles = {
  serial:[
    {slug:'the-first-question',title:'책은 어떤 질문에서 시작할까요',lead:'목차를 짜기 전에 독자가 책을 펼치는 순간을 생각해 봅니다.',body:[
      ['첫 장 앞에 있는 독자','일을 마치고 돌아온 사람이 책상 앞에서 노트를 펼칩니다. 내일까지 기획서를 써야 하는데 첫 문장이 막힙니다. 이 사람에게 필요한 책은 어떤 모습일까요? 독자를 한 장면 안에 놓아 보면 첫 장에서 설명할 것이 구체적으로 보입니다.'],
      ['질문 하나를 남겨 두기','원고의 첫 문단 옆에 독자가 던질 질문을 한 줄로 적어 보세요. “그래서 내일 무엇을 해 보면 좋을까?” 다음 문단이 그 질문에 답하는지 읽어 봅니다. 한 장을 덮고도 질문이 그대로라면, 사례를 앞으로 옮겨 볼 차례입니다.']]},
    {slug:'a-second-reading',title:'다시 읽을 때 보이는 문장',lead:'읽는 속도를 늦추면 한 문장에 숨은 생략이 보입니다.',body:[
      ['연필이 멈춘 자리','처음 읽을 때 뜻이 통했던 문장도 소리 내어 읽으면 입이 멈추는 자리가 있습니다. 그 자리에 작은 표시를 하고 앞 문장으로 돌아갑니다. 누가 무엇을 하는지 흐려진 곳인지, 한 호흡에 두 가지 생각을 담았는지 살펴봅니다.'],
      ['독자의 여백','고쳐 쓴 두 문장 사이를 비워 놓고 한 번 더 읽습니다. 독자가 자기 경험을 떠올릴 시간이 생겼다면 그 여백을 남깁니다. 퇴고는 설명을 더하는 일만큼, 독자가 따라갈 속도를 찾는 일이기도 합니다.']]}
  ],
  tech:blogPosts
};
const sections = {serial:'철학과 가치 연재', tech:'기술 블로그'};
const imprintHTML = imprint.map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+v+'</dd></div>').join('');
const link = (path,label,css='') => '<a class="'+css+'" href="#/'+path+'">'+label+'</a>';
const ext = (url,label,css='') => '<a class="'+css+'" href="'+url+'">'+label+'</a>';
const coverImg = (b,css='') => '<span class="book" data-book><span class="book-body"><img class="'+css+'" src="'+b.cover+'" width="'+b.w+'" height="'+b.h+'" alt="『'+b.title+'』 표지" loading="lazy"><span class="book-pages" aria-hidden="true"></span><span class="book-shine" aria-hidden="true"></span></span></span>';
const metaLine = b => [b.author,b.status].filter(Boolean).join(', ');
const catalog = () => '<ol class="catalog">'+books.map(b=>'<li class="entry"><a class="entry-cover" href="#/books/'+b.slug+'" tabindex="-1" aria-hidden="true">'+coverImg(b,'cover')+'</a><div class="entry-text"><h3 class="entry-title"><a href="#/books/'+b.slug+'">'+b.title+'</a></h3>'+(b.subtitle?'<p class="entry-sub">'+b.subtitle+'</p>':'')+'<p class="entry-intro">'+b.intro+'</p></div><dl class="entry-meta"><div><dt>지은이</dt><dd>'+b.author+'</dd></div><div><dt>상태</dt><dd>'+b.status+'</dd></div>'+(b.date?'<div><dt>출판일</dt><dd>'+b.date+'</dd></div>':'')+(b.price?'<div><dt>정가</dt><dd>'+b.price+'</dd></div>':'')+'</dl></li>').join('')+'</ol>';
const entries = g => '<ul class="list">'+articles[g].map(a=>'<li><a href="'+(a.href||'#/'+g+'/'+a.slug)+'"><span class="t">'+a.title+'</span><span class="m">'+a.lead+'</span></a></li>').join('')+'</ul>';
const sectionHead = (t,path) => '<div class="sechead"><h2>'+t+'</h2>'+link(path,'전체 보기','more')+'</div>';
const page = (title,body,back='',cls='') => '<div class="shell page '+cls+'">'+back+'<h1>'+title+'</h1>'+body+'</div>';
const backTo = (path,label) => link(path,label+' 목록으로','back');
function home(){
  return '<div class="hero"><div class="shell"><section class="opening"><div class="opening-copy"><h1 class="opening-title">책으로<br>생각을<br>건넵니다</h1><div class="opening-side"><p class="opening-statement">스피커스는 AI 서비스를 만드는 사람의 실무와, 안 된다는 말 앞에서 길을 찾는 사람의 이야기를 책으로 냅니다.</p><p class="opening-links">'+link('books','도서 목록 보기','ul')+ext(STORE,'스피커스 페이퍼 스토어','ul')+'</p></div></div>'
      +'<figure class="kv" id="kv"><div class="kv-stage"><div class="kv-tilt"><img class="kv-img" src="./assets/kv-characters.webp" width="1108" height="538" alt="『세상이 안 된다고 한 사람들』 표지의 다섯 인물을 점토 조각으로 빚은 입체 조형" draggable="false"></div><div class="kv-shadow" aria-hidden="true"></div></div><figcaption class="kv-caption"><span>『세상이 안 된다고 한 사람들』의 다섯 인물</span><span class="kv-hint">마우스를 올리거나 손가락으로 끌어서 움직여 보세요</span></figcaption></figure>'
      +'</section></div></div>'
    +'<div class="shell"><section class="block">'+sectionHead('스피커스의 책','books')+catalog()+'</section>'
    +'<div class="columns">'+Object.keys(sections).map(g=>'<section class="block">'+sectionHead(sections[g],g)+entries(g)+'</section>').join('')+'</div></div>';
}
function tocHTML(toc){
  return '<section class="toc"><h2 class="sub">차례</h2>'+toc.map(([part,chs])=>'<div class="toc-part"><h3>'+part+'</h3><ul>'+chs.map(c=>'<li>'+c+'</li>').join('')+'</ul></div>').join('')+'</section>';
}
function bookPage(book){
  const meta = [['지은이',book.author],['구성',book.toc],['ISBN',book.isbn],['출판일',book.date],['정가',book.price]].filter(([,v])=>v);
  const facts = '<dl class="facts">'+meta.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'<div><dt>상태</dt><dd>'+book.status+'</dd></div></dl>';
  const buy = book.stores.length ? '<h2 class="sub">서점에서 보기</h2><ul class="buy">'+book.stores.map(([n,u])=>'<li>'+ext(u,n,'ul')+'</li>').join('')+'</ul><p class="note">가격과 구매 조건은 각 서점 페이지의 안내를 따릅니다.</p>' : (book.slug==='aiux'?'<p class="status">출간 예정</p>':'')+(book.pending?'<p class="note pending">'+book.pending+'</p>':'');
  const toc = book.slug==='vlam' ? tocHTML(vlamToc) : book.slug==='aiux' ? tocHTML(aiuxToc)+'<p class="note">차례는 블루개정판 원고 기준이며 출간 전에 바뀔 수 있습니다.</p>' : '';
  const content = '<div class="detail"><figure class="detail-cover">'+coverImg(book,'cover')+'</figure><div class="detail-text">'+(book.subtitle?'<p class="sub-title">'+book.subtitle+'</p>':'')+'<p class="lede">'+book.intro+'</p>'+facts+buy+(book.stores.length?'<details><summary>정오표 안내</summary><p>정오표 공개 준비 중</p></details>':'')+toc+'</div></div>';
  return page(book.title,content+lecturesHTML(book)+previewHTML(book),backTo('books','도서'),'detail-page');
}
const YT='https://www.youtube.com/playlist?list=';
const YT_CHANNEL='https://www.youtube.com/@PMLife-e5e';
const lectures={
  'ai-service-planning':{intro:'당근대장 AIUX Life 채널에서 『AI 서비스 기획』의 내용을 절 단위 강의로 풀어 한국어, 영어, 일본어로 연재합니다. 코딩을 몰라도 따라올 수 있게 들어가며부터 시작해 책의 차례를 따라 이어집니다.',links:[[YT+'PLT1SUMny2tbw','AI 서비스 기획 한국어 강의'],[YT+'PLFVfkgH1w568','AI Service Planning 영어 강의'],[YT+'PLRX9p_vQIuco','AIサービス企画 일본어 강의']]},
  'against-the-odds':{intro:'당근대장 AIUX Life 채널에서 『세상이 안 된다고 한 사람들』의 이야기를 장마다 한 편씩 들려드립니다. 한국어 강의와 함께 영어판 『Built Anyway』, 일본어판의 강의도 볼 수 있습니다.',links:[[YT+'PLZFtdgVr4CfQ','세상이 안 된다고 한 사람들 한국어 강의'],[YT+'PLEpiYNOFW7xk','Built Anyway 영어 강의'],[YT+'PLeuBhFdbjHR8','「無理だ」と言われ続けた人たち 일본어 강의']]},
  'aiux':{intro:'『AIUX』 동영상 강의는 연재 예정입니다. 강의가 공개되면 당근대장 AIUX Life 채널과 이 페이지에서 안내합니다.',links:[[YT_CHANNEL,'당근대장 AIUX Life 유튜브 채널']]},
  'vlam':{intro:'『VLAM 서비스 구축』 동영상 강의는 연재 예정입니다. 강의가 공개되면 당근대장 AIUX Life 채널과 이 페이지에서 안내합니다.',links:[[YT_CHANNEL,'당근대장 AIUX Life 유튜브 채널']]}
};
function lecturesHTML(book){
  const l=lectures[book.slug]; if(!l) return '';
  return '<section class="lectures" data-lectures="'+book.slug+'" aria-label="『'+book.title+'』 동영상 강의"><div class="lec-head"><h2 class="sub">동영상 강의</h2><p class="lec-intro">'+l.intro+'</p></div><ul class="lec-links">'+l.links.map(([u,n])=>'<li>'+ext(u,n,'ul')+'</li>').join('')+'</ul></section>';
}
const PREVIEW_PAGES = 10;
const previewSrc = (slug,i) => './assets/previews/'+slug+'/p'+String(i).padStart(2,'0')+'.webp';
function previewHTML(book){
  const nums = Array.from({length:PREVIEW_PAGES},(_,i)=>i+1);
  return '<section class="preview" data-preview="'+book.slug+'" aria-label="『'+book.title+'』 미리보기 '+PREVIEW_PAGES+'쪽">'
    +'<div class="pv-head"><h2 class="sub">미리보기 · '+PREVIEW_PAGES+'쪽</h2><p class="note">'+(book.previewNote||'출간본 내지에서 가려 뽑은 '+PREVIEW_PAGES+'쪽입니다.')+'</p></div>'
    +'<div class="pv-stage" tabindex="0" role="group" aria-roledescription="미리보기 쪽 넘기기" aria-label="미리보기 쪽 넘기기, 왼쪽 오른쪽 방향키로 넘깁니다">'
    +'<button type="button" class="pv-side pv-prev" data-pv="prev" aria-label="이전 쪽">이전</button>'
    +'<div class="pv-sheet"><img class="pv-img" src="'+previewSrc(book.slug,1)+'" width="900" height="1263" alt="『'+book.title+'』 미리보기 1쪽" decoding="async"></div>'
    +'<button type="button" class="pv-side pv-next" data-pv="next" aria-label="다음 쪽">다음</button></div>'
    +'<div class="pv-bar"><span class="pv-count" aria-live="polite">1 / '+PREVIEW_PAGES+'</span>'
    +'<ol class="pv-strip">'+nums.map(n=>'<li><button type="button" data-pv-go="'+n+'" aria-label="'+n+'쪽 보기"'+(n===1?' aria-current="true"':'')+'>'+n+'</button></li>').join('')+'</ol>'
    +'<button type="button" class="pv-zoom" data-pv="zoom">크게 보기</button></div></section>';
}
const faq = [
  ['책은 어디에서 살 수 있나요?','도서 상세 화면에서 유페이퍼, 교보문고 또는 Amazon의 영문판·일본어판 링크를 선택해 주세요. 주문과 결제는 해당 서점에서 진행합니다.'],
  ['AIUX는 언제 나오나요?','현재 출간 예정입니다. 확정된 출간일은 아직 안내하지 않습니다.'],
  ['로그인 없이 읽을 수 있나요?','도서 소개, 연재, 기술 글은 로그인 없이 읽을 수 있습니다. 카카오 로그인과 채널 추가는 준비 중입니다.'],
  ['출판사에 어떻게 문의하나요?','good1621@gmail.com으로 메일을 보내거나, 문의 페이지의 웹 양식에 제목과 내용, 첨부 파일을 남겨 주세요. 웹 문의는 스피커스의 구글 드라이브 문의 보관함에 저장됩니다.']
];
const pages = new Map();
pages.set('',home);
pages.set('books',()=>page('도서 목록',catalog()));
books.forEach(b=>pages.set('books/'+b.slug,()=>bookPage(b)));
Object.entries(sections).forEach(([g,label])=>{
  pages.set(g,()=>page(label,(g==='tech'?'<p class="note">네 권의 책 핵심 내용을 연재 순서대로 요약하고 실제 본문 일부를 함께 실었습니다. 책별로 모아 보려면 '+ext('/blog','기술 블로그 전체 목록','ul')+'으로 가세요.</p>':'<p class="note">아래 글은 사이트 미리보기를 위한 원고입니다.</p>')+entries(g)));
  articles[g].filter(a=>!a.href).forEach(a=>pages.set(g+'/'+a.slug,()=>page(a.title,'<article class="prose"><p class="lede">'+a.lead+'</p>'+a.body.map(([h,p])=>'<h2>'+h+'</h2><p>'+p+'</p>').join('')+'</article>',backTo(g,label),'reading')));
});
pages.set('about',()=>page('출판사 소개','<div class="prose"><h2>스피커스가 만드는 책</h2><p>스피커스는 기술과 삶을 다루는 출판사입니다. AI 서비스를 만드는 사람의 실무와 세상의 판단 앞에서 자기 길을 찾는 사람의 이야기를 책으로 소개합니다.</p><p>철학과 가치 연재에서는 읽고 쓰는 일을, 기술 블로그에서는 독자가 직접 따라 해 볼 수 있는 기술을 다룹니다.</p><h2>판권</h2><dl class="facts">'+imprintHTML+'</dl><h2>스토어</h2><p>'+ext(STORE,'스피커스 페이퍼 스토어에서 책 보기','ul')+'</p><h2>문의</h2><p>문의 안내 준비 중</p></div>','','reading'));
pages.set('faq',()=>page('자주 묻는 질문','<div class="prose">'+faq.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div>','','reading'));
pages.set('signup',()=>page('카카오 이용 안내','<div class="prose"><h2>카카오 로그인</h2><p>회원 기능은 준비 중입니다. 책과 글은 바로 읽을 수 있습니다.</p><button disabled>카카오 로그인, 준비 중</button><h2>카카오톡 채널</h2><p>채널 추가는 로그인과 별도로 선택하는 기능입니다.</p><button disabled>채널 추가, 준비 중</button><p class="actions">'+link('me','내 서재 안내','ul')+link('privacy','개인정보처리방침','ul')+link('terms','이용약관','ul')+'</p></div>','','reading'));
pages.set('me',()=>page('내 서재','<div class="prose"><p>북마크와 연재 알림은 회원 기능을 열 때 제공할 예정입니다. 카카오 채널 연결 상태는 현재 미연결입니다.</p></div>',backTo('signup','카카오 이용 안내'),'reading'));
pages.set('privacy',()=>page('개인정보처리방침','<div class="prose"><p>이 사이트에는 로그인 세션과 추적 스크립트가 없습니다. 개인정보를 받는 곳은 문의 양식 하나뿐입니다.</p><h2>문의 양식</h2><p>문의 양식에 적은 회신 이메일, 제목, 내용, 첨부 파일은 답을 드리기 위해서만 스피커스의 구글 드라이브 문의 보관함에 저장합니다. 다른 곳에 제공하지 않으며, 삭제를 원하시면 good1621@gmail.com으로 요청해 주세요.</p><h2>외부 서점</h2><p>외부 서점으로 이동하면 해당 서점의 개인정보처리방침이 적용됩니다.</p></div>','','reading'));
pages.set('terms',()=>page('이용약관','<div class="prose"><p>도서 소개와 연재는 로그인 없이 열람할 수 있습니다. 도서 가격, 구매 조건, 주문 취소와 환불은 결제한 서점의 안내를 확인해 주세요.</p></div>','','reading'));
function render(){
  let route = location.hash.replace(/^#\/?/,'');
  if(route==='kakao') route='signup';
  const screen = pages.get(route);
  const main = document.querySelector('main');
  main.innerHTML = screen ? screen() : page('페이지를 찾을 수 없어요',link('','홈으로 돌아가기','ul'));
  const heading = main.querySelector('h1').textContent;
  document.title = route ? heading+' | 스피커스 출판사' : '스피커스 출판사';
  const desc = main.querySelector('.lede,.prose p,.opening-statement');
  const summary = desc ? desc.textContent : heading+' · 스피커스 출판사';
  document.querySelector('meta[name="description"]').content = summary;
  document.querySelector('meta[property="og:title"]').content = document.title;
  document.querySelector('meta[property="og:description"]').content = summary;
  document.querySelectorAll('nav a').forEach(a=>{
    if((a.hash&&route.split('/')[0]===a.hash.slice(2))||(route.split('/')[0]==='tech'&&a.getAttribute('href')==='/blog')) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
}
document.querySelector('#imprint').innerHTML = imprintHTML;
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();document.querySelector('main').focus();});
window.addEventListener('hashchange',()=>{render();queueMicrotask(initInteractions);document.querySelector('main').focus({preventScroll:true});window.scrollTo(0,0);});
render();

/* ---------- interaction: key-visual sculpture + book objects ---------- */
const mq = q => window.matchMedia ? window.matchMedia(q) : {matches:false};
const reduceMotion = mq('(prefers-reduced-motion: reduce)');
const finePointer = mq('(hover: hover) and (pointer: fine)');
let kvState = null;
let kvRAF = 0;
let orientBound = false;

function spring(s, k, d){ s.v += (s.t - s.x) * k; s.v *= d; s.x += s.v; }

function kvFrame(now){
  const s = kvState;
  if(!s || !s.el.isConnected){ kvRAF = 0; return; }
  const idle = !reduceMotion.matches && !s.dragging;
  const t = now / 1000;
  const floatY = idle ? Math.sin(t * 1.1) * 7 : 0;
  const idleYaw = idle && !s.active ? Math.sin(t * 0.55) * 3.2 : 0;
  const idlePitch = idle && !s.active ? Math.cos(t * 0.8) * 1.6 : 0;
  spring(s.ry, 0.085, 0.80);
  spring(s.rx, 0.085, 0.80);
  spring(s.sc, 0.16, 0.72);
  spring(s.fy, 0.10, 0.78);
  s.fy.t = floatY;
  const ry = s.ry.x + idleYaw, rx = s.rx.x + idlePitch;
  s.tilt.style.transform = 'rotateX(' + rx.toFixed(3) + 'deg) rotateY(' + ry.toFixed(3) + 'deg) scale(' + s.sc.x.toFixed(4) + ') translateY(' + s.fy.x.toFixed(2) + 'px)';
  s.shadow.style.transform = 'translateX(' + (-ry * 2.2).toFixed(2) + 'px) scaleX(' + (1 + Math.abs(ry) * 0.006 - s.fy.x * 0.004).toFixed(4) + ')';
  s.shadow.style.opacity = (0.55 - s.fy.x * 0.012).toFixed(3);
  s.img.style.setProperty('--lx', (50 + ry * 2.4).toFixed(2) + '%');
  s.img.style.setProperty('--ly', (30 - rx * 3).toFixed(2) + '%');
  s.el.dataset.ry = ry.toFixed(2);
  s.el.dataset.rx = rx.toFixed(2);
  kvRAF = requestAnimationFrame(kvFrame);
}

function kvReact(kind){
  const s = kvState; if(!s) return;
  if(kind === 'spin'){ s.ry.v += 9; s.sc.v += 0.05; s.fy.v -= 6; }
  else { s.rx.v -= 5; s.sc.v += 0.035; s.fy.v -= 4; }
}

function initKV(){
  const el = document.querySelector('#kv');
  kvState = null;
  if(!el || typeof el.querySelector !== 'function') return;
  const s = kvState = {
    el, tilt: el.querySelector('.kv-tilt'), img: el.querySelector('.kv-img'), shadow: el.querySelector('.kv-shadow'),
    ry:{x:0,v:0,t:0}, rx:{x:0,v:0,t:0}, sc:{x:1,v:0,t:1}, fy:{x:0,v:0,t:0},
    dragging:false, active:false, px:0, py:0, baseRy:0, baseRx:0, moved:0
  };
  const stage = el.querySelector('.kv-stage');
  stage.addEventListener('pointerdown', e => {
    s.dragging = true; s.moved = 0; s.px = e.clientX; s.py = e.clientY; s.baseRy = s.ry.t; s.baseRx = s.rx.t;
    try{ stage.setPointerCapture(e.pointerId); }catch(_){}
    el.classList.add('is-dragging');
  });
  stage.addEventListener('pointermove', e => {
    if(!s.dragging) return;
    const dx = e.clientX - s.px, dy = e.clientY - s.py;
    s.moved = Math.max(s.moved, Math.abs(dx) + Math.abs(dy));
    if(e.pointerType !== 'mouse' && s.moved > 6) e.preventDefault();
    s.active = true;
    s.ry.t = Math.max(-32, Math.min(32, s.baseRy + dx * 0.22));
    s.rx.t = Math.max(-18, Math.min(18, s.baseRx - dy * 0.16));
  });
  const end = e => {
    if(!s.dragging) return;
    s.dragging = false; el.classList.remove('is-dragging');
    if(s.moved < 6){ kvReact('spin'); s.ry.t = 0; s.rx.t = 0; }
    else { s.ry.t *= 0.35; s.rx.t *= 0.35; }
    if(e && e.pointerType !== 'mouse') setTimeout(()=>{ if(kvState===s && !s.dragging){ s.active = false; s.ry.t = 0; s.rx.t = 0; } }, 1400);
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('pointerenter', () => { if(finePointer.matches){ s.active = true; s.sc.t = 1.025; } });
  stage.addEventListener('pointerleave', () => { if(!s.dragging){ s.active = false; s.ry.t = 0; s.rx.t = 0; s.sc.t = 1; } });
  el.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); kvReact('nod'); } });
  if(!kvRAF) kvRAF = requestAnimationFrame(kvFrame);
}

// cursor follow across the whole hero (desktop)
window.addEventListener('pointermove', e => {
  const s = kvState;
  if(!s || s.dragging || !finePointer.matches || e.pointerType === 'touch') return;
  const hero = s.el.closest('.hero'); if(!hero) return;
  const r = hero.getBoundingClientRect();
  const inside = e.clientY >= r.top && e.clientY <= r.bottom;
  if(!inside){ return; }
  const nx = (e.clientX / window.innerWidth) * 2 - 1;
  const cy = (e.clientY - r.top) / r.height * 2 - 1;
  s.active = true;
  s.ry.t = nx * 18;
  s.rx.t = -cy * 9;
}, {passive:true});

function onOrient(e){
  const s = kvState;
  if(!s || s.dragging || e.gamma == null) return;
  s.active = true;
  s.ry.t = Math.max(-20, Math.min(20, e.gamma * 0.7));
  s.rx.t = Math.max(-12, Math.min(12, ((e.beta || 45) - 45) * -0.35));
}
function enableOrientation(){
  if(orientBound || typeof DeviceOrientationEvent === 'undefined') return;
  const DOE = DeviceOrientationEvent;
  if(typeof DOE.requestPermission === 'function'){
    DOE.requestPermission().then(st => { if(st === 'granted'){ window.addEventListener('deviceorientation', onOrient); orientBound = true; } }).catch(()=>{});
  } else { window.addEventListener('deviceorientation', onOrient); orientBound = true; }
}
// iOS needs a user gesture for motion permission; other phones can listen right away.
if(typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission !== 'function' && !finePointer.matches) enableOrientation();
window.addEventListener('pointerdown', e => { if(e.pointerType !== 'mouse') enableOrientation(); }, {passive:true});

function initBooks(){
  document.querySelectorAll('.book').forEach(book => {
    if(book.dataset.bound) return;
    book.dataset.bound = '1';
    const body = book.querySelector('.book-body');
    const st = {rx:{x:0,v:0,t:0}, ry:{x:0,v:0,t:0}, z:{x:0,v:0,t:0}, raf:0, hover:false};
    const loop = () => {
      spring(st.rx, 0.14, 0.74); spring(st.ry, 0.14, 0.74); spring(st.z, 0.14, 0.76);
      body.style.transform = 'translateZ(' + st.z.x.toFixed(2) + 'px) rotateX(' + st.rx.x.toFixed(3) + 'deg) rotateY(' + st.ry.x.toFixed(3) + 'deg)';
      book.dataset.ry = st.ry.x.toFixed(2);
      const settled = !st.hover && Math.abs(st.rx.x) < .02 && Math.abs(st.ry.x) < .02 && Math.abs(st.z.x) < .05;
      if(settled){ st.raf = 0; body.style.transform = ''; book.classList.remove('is-live'); return; }
      st.raf = requestAnimationFrame(loop);
    };
    const start = () => { book.classList.add('is-live'); if(!st.raf) st.raf = requestAnimationFrame(loop); };
    const locate = e => {
      const r = book.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      book.style.setProperty('--mx', ((nx + 1) * 50).toFixed(1) + '%');
      book.style.setProperty('--my', ((ny + 1) * 50).toFixed(1) + '%');
      return [nx, ny];
    };
    book.addEventListener('pointerenter', e => {
      if(e.pointerType === 'touch') return;
      st.hover = true; book.classList.add('is-hover');
      const amp = reduceMotion.matches ? 0.35 : 1;
      st.ry.t = 14 * amp; st.rx.t = 0; st.z.t = reduceMotion.matches ? 0 : 26;
      start();
    });
    book.addEventListener('pointermove', e => {
      if(e.pointerType === 'touch' || !st.hover) return;
      const [nx, ny] = locate(e);
      const amp = reduceMotion.matches ? 0.35 : 1;
      st.ry.t = (14 + nx * 9) * amp;
      st.rx.t = (-ny * 8) * amp;
    });
    const leave = () => {
      st.hover = false; book.classList.remove('is-hover','is-press');
      st.rx.t = 0; st.ry.t = 0; st.z.t = 0; start();
    };
    book.addEventListener('pointerleave', leave);
    book.addEventListener('pointerdown', e => {
      locate(e);
      book.classList.add('is-press');
      st.hover = true; st.ry.t = 12; st.z.t = 18; start();
    });
    const up = () => { book.classList.remove('is-press'); if(!finePointer.matches) setTimeout(leave, 420); };
    book.addEventListener('pointerup', up);
    book.addEventListener('pointercancel', up);
    const row = book.closest('.entry');
    if(row && finePointer.matches){
      row.addEventListener('pointerenter', () => { if(!st.hover){ st.hover = true; book.classList.add('is-hover'); st.ry.t = reduceMotion.matches ? 5 : 14; st.z.t = reduceMotion.matches ? 0 : 22; start(); } });
      row.addEventListener('pointerleave', () => leave());
    }
  });
}

function initPreview(){
  document.querySelectorAll('[data-preview]').forEach(root => {
    if(root.dataset.bound) return;
    root.dataset.bound = '1';
    const slug = root.dataset.preview, img = root.querySelector('.pv-img'), count = root.querySelector('.pv-count');
    const stage = root.querySelector('.pv-stage');
    const btns = [...root.querySelectorAll('[data-pv-go]')];
    const st = {i:1, modal:null};
    const warm = n => { if(n>=1 && n<=PREVIEW_PAGES){ const im = new Image(); im.src = previewSrc(slug,n); } };
    const show = n => {
      st.i = ((n-1+PREVIEW_PAGES) % PREVIEW_PAGES) + 1;
      img.src = previewSrc(slug,st.i);
      img.alt = '『'+(root.getAttribute('aria-label')||'').replace(/^『|』.*$/g,'')+'』 미리보기 '+st.i+'쪽';
      count.textContent = st.i+' / '+PREVIEW_PAGES;
      btns.forEach(b => b.getAttribute('data-pv-go') == st.i ? b.setAttribute('aria-current','true') : b.removeAttribute('aria-current'));
      root.dataset.page = String(st.i);
      warm(st.i+1); warm(st.i-1);
      if(st.modal){ st.modal.querySelector('img').src = previewSrc(slug,st.i); st.modal.querySelector('.pv-mcount').textContent = st.i+' / '+PREVIEW_PAGES; }
    };
    root.dataset.page = '1';
    root.addEventListener('click', e => {
      const t = e.target.closest('[data-pv],[data-pv-go]'); if(!t) return;
      if(t.dataset.pvGo) show(+t.dataset.pvGo);
      else if(t.dataset.pv === 'next') show(st.i+1);
      else if(t.dataset.pv === 'prev') show(st.i-1);
      else if(t.dataset.pv === 'zoom') openModal();
    });
    stage.addEventListener('keydown', e => {
      if(e.key === 'ArrowRight'){ e.preventDefault(); show(st.i+1); }
      else if(e.key === 'ArrowLeft'){ e.preventDefault(); show(st.i-1); }
      else if(e.key === 'Enter'){ openModal(); }
    });
    // swipe
    let sx = 0, sy = 0, tracking = false;
    stage.addEventListener('pointerdown', e => { if(e.target.closest('button')) return; tracking = true; sx = e.clientX; sy = e.clientY; });
    const endSwipe = e => {
      if(!tracking) return; tracking = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if(Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)*1.3) show(dx < 0 ? st.i+1 : st.i-1);
      else if(Math.abs(dx) < 6 && Math.abs(dy) < 6 && e.target.closest('.pv-sheet')) openModal();
    };
    stage.addEventListener('pointerup', endSwipe);
    stage.addEventListener('pointercancel', () => { tracking = false; });
    function openModal(){
      if(st.modal) return;
      const m = document.createElement('div');
      m.className = 'pv-modal'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-label','미리보기 크게 보기');
      m.innerHTML = '<div class="pv-mbar"><span class="pv-mcount">'+st.i+' / '+PREVIEW_PAGES+'</span><span class="pv-mctrl"><button type="button" data-m="prev">이전</button><button type="button" data-m="next">다음</button><button type="button" data-m="close" class="pv-close">닫기</button></span></div><div class="pv-mscroll"><img src="'+previewSrc(slug,st.i)+'" alt="미리보기 크게 보기"></div>';
      document.body.appendChild(m); document.body.classList.add('pv-lock'); st.modal = m;
      m.addEventListener('click', e => { const t = e.target.closest('[data-m]'); if(!t) return; if(t.dataset.m==='close') closeModal(); else show(st.i + (t.dataset.m==='next'?1:-1)); });
      m.querySelector('[data-m="close"]').focus();
      document.addEventListener('keydown', onKey);
    }
    function closeModal(){ if(!st.modal) return; st.modal.remove(); st.modal = null; document.body.classList.remove('pv-lock'); document.removeEventListener('keydown', onKey); stage.focus({preventScroll:true}); }
    function onKey(e){ if(e.key==='Escape') closeModal(); else if(e.key==='ArrowRight') show(st.i+1); else if(e.key==='ArrowLeft') show(st.i-1); }
    warm(2);
  });
}
function initInteractions(){ if(typeof document.querySelectorAll !== 'function' || typeof requestAnimationFrame !== 'function') return; initKV(); initBooks(); initPreview(); }
initInteractions();
