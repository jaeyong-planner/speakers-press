'use strict';
const STORE = 'https://carrotcap.upaper.kr/';
const books = [
  {slug:'ai-service-planning', title:'AI 서비스 기획', subtitle:'기획자에서 AI 기획자로 — 실무로 익히는 AI 서비스 기획',
    author:'정재용', status:'출간', cover:'./assets/cover-ai-service-planning.jpg', w:600, h:856, isbn:'9791122365108', date:'2026-12-20', price:'28,000원', ebookPrice:'28,000원', toc:'5부 15장 49절',
    intro:'AI 서비스를 기획할 때 어떤 문제부터 정의하고 어떤 기준으로 결과를 평가할까요? 서비스 기획자가 실무에서 바로 따라갈 수 있게 5부 15장 49절로 엮었습니다.',
    stores:[['유페이퍼','https://carrotcap.upaper.kr/content/1234328','ko','ebook'],['교보문고','https://product.kyobobook.co.kr/detail/S000222131925','ko','pod'],['교보문고 eBook','https://ebook-product.kyobobook.co.kr/dig/epd/ebook/E000013954984','ko','ebook']]},
  {slug:'against-the-odds', title:'세상이 안 된다고 한 사람들', subtitle:'안 된다는 말을 들은 날, 다음 행동을 고르는 법',
    author:'정재용', status:'출간', cover:'./assets/cover-built-anyway.jpg', w:600, h:856, isbn:'9791122365122', date:'2026-12-22', price:'18,000원', ebookPrice:'18,000원', toc:'4부 19장',
    intro:'대학생 창업가를 위한 열아홉 개의 질문으로 4부 19장을 구성했습니다. 한국어판과 영문판, 일본어판을 각 서점에서 만날 수 있습니다.',
    stores:[['유페이퍼','https://carrotcap.upaper.kr/content/1234167','ko','ebook'],['교보문고','https://product.kyobobook.co.kr/detail/S000222131921','ko','pod'],['교보문고 eBook','https://ebook-product.kyobobook.co.kr/dig/epd/ebook/E000013954985','ko','ebook'],['Amazon 영문판 Built Anyway','https://www.amazon.com/dp/B0HH978Y4T','en','ebook'],['Amazon 일본어판','https://www.amazon.co.jp/dp/B0HFZWX2B5','ja','ebook']]},
  {slug:'vlam', title:'VLAM 서비스 구축', subtitle:'보는 AI에서 행동하는 서비스까지',
    author:'정재용', status:'출간', cover:'./assets/cover-vlam.jpg', w:900, h:1271, isbn:'9791122365139', date:'2026-12-11', ebookPrice:'28,000원', toc:'6부 18장, 부록 4종',
    intro:'화면 속 언어 모델과 시각 모델이 현실의 행동으로 이어지려면 무엇이 필요한지 다룹니다. 로봇의 시각-언어-행동 모델부터 서비스 아키텍처, 온프레미스 배치, 성능 평가와 거버넌스까지 6부 18장으로 잇습니다.',
    stores:[['교보문고 eBook','https://ebook-product.kyobobook.co.kr/dig/epd/ebook/E000013962766','ko','ebook']]},
  {slug:'aiux', title:'AIUX', subtitle:'AI에게 일을 맡기는 경험을 설계하다', author:'정재용', status:'출간', cover:'./assets/cover-aiux.jpg', isbn:'9791122365115', date:'2026-12-13', ebookPrice:'28,000원', w:900, h:1275, toc:'블루개정판 · 7부 27장, A5 811쪽', previewNote:'블루개정판 PDF(A5 811쪽)에서 서문과 1장을 가려 뽑은 10쪽입니다.', stores:[['교보문고 eBook','https://ebook-product.kyobobook.co.kr/dig/epd/ebook/E000013960891','ko','ebook']],
    intro:'화면을 조작하던 사람이 목표를 맡기는 사람으로 바뀔 때 제품의 무엇이 달라지는지 다룹니다. 발견부터 위임, 승인, 검증까지 에이전트 시대의 제품 설계를 다룹니다. 블루개정판은 7부 27장, A5 811쪽으로 엮었습니다.'}
];
const imprint = [
  ['상호 / 대표','스피커스 · 정재용 작가/AI기획자'],
  ['사업자등록번호','280-19-02474'],['통신판매업 신고번호','제2025-서울강남-03349호 <span class="imp-link"><a href="https://www.ftc.go.kr/www/selectBizCommList.do?key=253" target="_blank" rel="noopener noreferrer">공정위 통신판매사업자 조회</a></span>','wide'],
  ['주소','경기도 화성시 동탄구 동탄반석로 42, 603동 202호(반송동, 동탄나루마을 한화꿈에그린우림필유아파트)','wide'],
  ['고객센터','<a href="tel:07080640451">070-8064-0451</a> <span class="imp-note">평일 10:00–17:00 · 주말 및 공휴일 휴무</span>'],['이메일','<a href="mailto:good1621@gmail.com">good1621@gmail.com</a>'],
  ['호스팅 서비스 제공자','Vercel Inc.'],
  ['출판사 신고번호','제 2026-000208 호'],['국립중앙도서관 발행자번호','(979-11) 223651']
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
const blogPosts = [{"slug":"cue-atlas-ai-memory-tool","title":"AI 기억 보조도구, Cue Atlas","lead":"당근대장 연구실 2편 · 새 대화마다 어제 알려 준 절차를 또 설명해야 하는 불편을, 작업 단계와 통과 기준을 내 폴더에 저장해 재사용하는 오픈소스 Cue Atlas로 줄이는 방법을 소개합니다.","href":"/blog/cue-atlas-ai-memory-tool","cover":{"src":"/assets/thumbs/carrotcap-lab.webp","w":160,"h":227},"book":"carrotcap-lab","ep":2,"date":"2026-12-12"},{"slug":"liar-atlas-ai-work-auditor","title":"AI 작업 감시자, Liar Atlas","lead":"당근대장 연구실 1편 · AI 코딩 에이전트가 \"100% 다 했습니다\"라고 보고해도 TODO와 빈 함수가 남는 문제를, 계획서와 실제 결과물을 1:1로 대조해 잡아내는 오픈소스 Liar Atlas를 소개합니다.","href":"/blog/liar-atlas-ai-work-auditor","cover":{"src":"/assets/thumbs/carrotcap-lab.webp","w":160,"h":227},"book":"carrotcap-lab","ep":1,"date":"2026-12-12"},{"slug":"where-ai-stands-today","title":"정보 유통의 축이 AI로 옮겨 갈 때 기획자가 볼 것","lead":"『AI 서비스 기획』 연재 3편 · 『AI 서비스 기획』 1장 2절을 요약합니다. 신문에서 생성형 AI까지 정보 유통의 변화, 그리고 sLLM·VLM·vLLM·LAM이라는 실무 스택의 네 기둥을 정리합니다.","href":"/blog/where-ai-stands-today","cover":{"src":"/assets/thumbs/ai-service-planning.webp","w":160,"h":228},"book":"ai-service-planning","ep":3,"date":"2026-12-11"},{"slug":"when-no-one-gives-a-chance","title":"아무도 기회를 주지 않을 때: 베시 콜먼과 마리아 몬테소리","lead":"『세상이 안 된다고 한 사람들』 연재 3편 · 『세상이 안 된다고 한 사람들』 2장을 요약합니다. 닫힌 문 앞에서 다른 곳에서 배운 베시 콜먼과, 관찰로 교육 방법을 시험한 마리아 몬테소리의 선택을 정리합니다.","href":"/blog/when-no-one-gives-a-chance","cover":{"src":"/assets/thumbs/against-the-odds.webp","w":160,"h":228},"book":"against-the-odds","ep":3,"date":"2026-12-11"},{"slug":"what-is-ai-four-definitions","title":"AI란 무엇인가: 네 가지 정의와 두 번의 겨울이 남긴 교훈","lead":"『AI 서비스 기획』 연재 2편 · 『AI 서비스 기획』 1장 1절을 요약합니다. 학문·법률·실무·비즈니스 네 관점의 AI 정의, 약인공지능과 강인공지능의 차이, AI 발전 7단계와 두 번의 AI 겨울을 정리합니다.","href":"/blog/what-is-ai-four-definitions","cover":{"src":"/assets/thumbs/ai-service-planning.webp","w":160,"h":228},"book":"ai-service-planning","ep":2,"date":"2026-12-11"},{"slug":"rejection-is-data","title":"거절은 데이터다: 멜라니 퍼킨스와 사라 블레이클리","lead":"『세상이 안 된다고 한 사람들』 연재 2편 · 『세상이 안 된다고 한 사람들』 1장을 요약합니다. 거절의 이유를 다음 설명에 담은 멜라니 퍼킨스와, 준비가 없어도 시작한 사라 블레이클리의 선택을 정리합니다.","href":"/blog/rejection-is-data","cover":{"src":"/assets/thumbs/against-the-odds.webp","w":160,"h":228},"book":"against-the-odds","ep":2,"date":"2026-12-11"},{"slug":"closed-loop-action-service","title":"설명하는 AI만으로 부족한 이유: 폐루프 행동 서비스의 첫 원칙","lead":"『VLAM 서비스 구축』 연재 2편 · 『VLAM 서비스 구축』 1장을 요약합니다. 언어 모델과 시각-언어 모델이 설명에서 멈추는 이유, 그리고 \"모델이 말했다\"와 \"실행되었다\"를 분리해 기록하는 설계 원칙을 정리합니다.","href":"/blog/closed-loop-action-service","cover":{"src":"/assets/thumbs/vlam.webp","w":160,"h":226},"book":"vlam","ep":2,"date":"2026-12-11"},{"slug":"chain-of-operation-to-chain-of-delegation","title":"조작의 사슬에서 위임의 사슬로: 네 마디에 남는 판단","lead":"『AIUX』 연재 2편 · 『AIUX』 1장을 요약합니다. 찾기, 비교하기, 입력하기, 확인하기라는 조작의 네 마디와, 위임한 뒤에도 사람에게 남는 판단, 요청·판단·실행·확인 네 칸의 위임 지도를 정리합니다.","href":"/blog/chain-of-operation-to-chain-of-delegation","cover":{"src":"/assets/thumbs/aiux.webp","w":160,"h":227},"book":"aiux","ep":2,"date":"2026-12-11"},{"slug":"ai-planning-where-to-start","title":"AI 기획은 어디서부터 시작해야 할까","lead":"『AI 서비스 기획』 연재 1편 · 『AI 서비스 기획』 서문과 1부 도입을 바탕으로, AI 기획을 기술 도입이 아니라 문제 정의와 가치 설계로 시작하는 관점을 정리합니다.","href":"/blog/ai-planning-where-to-start","cover":{"src":"/assets/thumbs/ai-service-planning.webp","w":160,"h":228},"book":"ai-service-planning","ep":1,"date":"2026-12-11"},{"slug":"before-you-fold-the-idea","title":"안 된다는 말을 처음 들은 날, 이 책을 펴는 이유","lead":"『세상이 안 된다고 한 사람들』 연재 1편 · 『세상이 안 된다고 한 사람들』 서문을 요약합니다. 거절을 데이터로 읽는 태도, 인물 이야기와 해설을 구분하는 원칙, 각 장의 구성을 정리합니다.","href":"/blog/before-you-fold-the-idea","cover":{"src":"/assets/thumbs/against-the-odds.webp","w":160,"h":228},"book":"against-the-odds","ep":1,"date":"2026-12-11"},{"slug":"from-talking-ai-to-acting-service","title":"말하는 AI에서 책임지고 행동하는 서비스로","lead":"『VLAM 서비스 구축』 연재 1편 · 『VLAM 서비스 구축』 머리말을 요약합니다. 모델의 유창한 대답과 현실 상태 변경 사이의 간극, 사실 검증 원칙, 독자별 읽기 경로를 정리합니다.","href":"/blog/from-talking-ai-to-acting-service","cover":{"src":"/assets/thumbs/vlam.webp","w":160,"h":226},"book":"vlam","ep":1,"date":"2026-12-11"},{"slug":"from-operating-screens-to-delegating-goals","title":"사람은 조작에서 빠지고 판정에 남는다","lead":"『AIUX』 연재 1편 · 『AIUX』 서문을 요약합니다. 요청의 단위가 조작의 순서에서 결과의 문장으로 바뀐 변화, 매번 다시 부탁하지 않아도 되는 루틴, 책이 확인한 범위와 하지 않는 약속, 7부 구성을 정리합니다.","href":"/blog/from-operating-screens-to-delegating-goals","cover":{"src":"/assets/thumbs/aiux.webp","w":160,"h":227},"book":"aiux","ep":1,"date":"2026-12-11"}];
const blogTabs = [{"key":"ai-service-planning","title":"AI 서비스 기획","count":3},{"key":"against-the-odds","title":"세상이 안 된다고 한 사람들","count":3},{"key":"vlam","title":"VLAM 서비스 구축","count":2},{"key":"aiux","title":"AIUX","count":2},{"key":"carrotcap-lab","title":"당근대장 연구실","count":2}];
/* BLOG-LIST:END */
const articles = {
  serial:[
    {"slug":"rejected-over-a-hundred-times","title":"투자자 백 명이 넘게 거절한 뒤, 멜라니 퍼킨스가 한 일","lead":"실력이 모자라서가 아니라 설명이 닿지 않았을 수도 있습니다. 거절의 문장에서 고칠 곳 하나를 찾는 법.","body":[["첫 번째 \"안 된다\" 앞에서","창업을 생각하는 사람이 가장 먼저 부딪히는 것은 자금이나 기술보다 누군가의 거절입니다. 『세상이 안 된다고 한 사람들』은 그 거절이 사실의 평가인지, 말한 사람의 사정인지, 설명이 부족했다는 신호인지 가려 보라고 권합니다. 셋은 서로 다른 문제라서, 구분하지 않으면 고칠 곳도 찾을 수 없습니다."],["퍼킨스는 거절의 이유를 모았습니다","멜라니 퍼킨스는 백 명이 넘는 투자자에게 거절당하면서 상대가 이해하지 못한 부분을 찾아 설명을 고쳤습니다. 책은 거절 자체가 좋다는 뜻이 아니라고 먼저 선을 긋습니다. 거절의 이유 안에서 고칠 부분을 찾았다는 이야기입니다. 2007년에는 졸업앨범 서비스 퓨전북스로 작은 문제부터 풀었고, 이 경험이 캔바의 밑바탕이 되었다고 책은 적습니다."],["이번 주에 해 볼 일 하나","가장 최근에 들은 거절 하나를 고릅니다. 이유를 적고, 누군가와 나누고, 하나만 고치고, 다시 보여 줍니다. 책의 표 2가 정리한 네 단계입니다. 팩스 기기 영업 7년 동안 거절에 익숙해진 사라 블레이클리는 5,000달러의 저축으로 시작했고, 제조업체 대부분이 거절한 끝에 한 공장 운영자의 세 딸이 제품의 가치를 알아보았습니다. 시장의 답이 전문가의 확신보다 고객의 일상에 더 가까이 있을 때가 있다고 책은 정리합니다."]],"go":[["/blog/rejection-is-data","거절은 데이터다: 멜라니 퍼킨스와 사라 블레이클리","기술 블로그 · 1장 요약과 본문 발췌"],["/blog/before-you-fold-the-idea","안 된다는 말을 처음 들은 날, 이 책을 펴는 이유","기술 블로그 · 서문 요약"],["/books/against-the-odds","『세상이 안 된다고 한 사람들』","도서 정보, 내지 미리보기 10쪽, 구매처"]]},
    {"slug":"same-room-different-ai","title":"같은 회의실, 같은 \"AI\"인데 세 사람은 서로 다른 말을 듣고 있습니다","lead":"기술팀은 정확도를, 경영진은 매출을, 법무팀은 책임을 먼저 묻습니다. 그 말을 한 줄로 고쳐 쓰는 법.","body":[["첫 AI 프로젝트의 질문들","『AI 서비스 기획』의 저자는 첫 AI 프로젝트에서 기술팀은 모델 정확도를, 경영진은 효율과 매출을, 법무팀은 책임과 규제를 먼저 물었다고 돌아봅니다. 모두 AI를 말하는데 서로 다른 기대를 걸고 있었던 셈입니다. 그래서 책은 AI를 하나의 정의로 설명하지 않고, 학문적, 법률적, 실무적, 비즈니스 관점의 정의를 나란히 놓습니다."],["한 줄로 다시 정의하기","책의 사례에서는 \"AI 추천 시스템\"이라는 말을 약인공지능 기반 협업 필터링, 기존 구매 데이터만 활용, 6개월 안에 추천 클릭률 개선으로 다시 정의하자 논의가 한 방향으로 정리됩니다. 이 AI가 어떤 입력을 받아 어떤 출력을 만들어야 하는지 문장으로 적어 두는 일이 기획의 첫 일이라고 책은 말합니다."],["킥오프에서 먼저 꺼낼 목록","책은 킥오프에서 \"이 AI가 못하는 것\" 목록을 먼저 공유하라고 권합니다. 기대가 기술을 앞질러 두 번의 AI 겨울이 왔다는 역사를 짚으면서, 한계를 먼저 솔직하게 공유하는 편이 신뢰를 높인다고 봅니다. 모든 프로젝트에 딥러닝이 필요한 것도 아닙니다. 정형 데이터 문제는 전통적 머신러닝이 더 빠르고 경제적일 수 있으니 간단한 기준 모델부터 만들라고 책은 권합니다."]],"go":[["/blog/what-is-ai-four-definitions","AI란 무엇인가: 네 가지 정의와 두 번의 겨울이 남긴 교훈","기술 블로그 · 1장 1절 요약과 본문 발췌"],["/blog/ai-planning-where-to-start","AI 기획은 어디서부터 시작해야 할까","기술 블로그 · 서문과 1부 도입"],["/books/ai-service-planning","『AI 서비스 기획』","도서 정보, 내지 미리보기 10쪽, 구매처"]]},
    {"slug":"the-cup-did-not-move","title":"모델은 컵의 위치를 정확히 설명했습니다. 컵은 1mm도 움직이지 않았습니다","lead":"말을 잘하는 AI와 일을 끝내는 서비스 사이의 간극. 『VLAM 서비스 구축』이 첫 장에서 붙잡는 장면입니다.","body":[["유창한 답변과 현실 사이","모델이 \"아래 칸에 놓으세요\"라고 유창하게 답해도 현실의 컵은 움직이지 않고, 사내 시스템의 주문 상태도 저절로 바뀌지 않습니다. 『VLAM 서비스 구축』은 이 간극에서 출발합니다. 책은 요리 평론가와 현장 주방장을 비유로 들어, 정확히 논평하는 능력과 실제로 팬을 다루는 능력 사이에 제어, 타이밍, 책임의 간극이 있다고 설명합니다."],["\"말했다\"와 \"실행됐다\"는 다른 기록입니다","행동 서비스의 첫 원칙은 \"모델이 말했다\"를 \"실행되었다\"로 기록하지 않는 것입니다. 책은 모델의 제안, 호스트의 승인, 실행기 전달, 사후 검증 결과를 로그에서 엄격히 분리하라고 말합니다. 한 칸에 뭉뚱그려 두면 장애가 났을 때 모델의 판단 착오인지, 권한 게이트 누락인지, 네트워크 지연인지, 물리 실행 실패인지 역추적할 수 없기 때문입니다."],["수식이 두려운 기획자에게","머리말은 비개발 직군을 위한 3단계 판정 독해법을 제시합니다. 수식을 외우지 않고 입력 변수, 합격과 보류의 기준, 시뮬레이터에서의 변곡점만 확인하면 됩니다."]],"go":[["/blog/from-talking-ai-to-acting-service","말하는 AI에서 책임지고 행동하는 서비스로","기술 블로그 · 머리말 요약"],["/blog/closed-loop-action-service","설명하는 AI만으로 부족한 이유: 폐루프 행동 서비스의 첫 원칙","기술 블로그 · 1장 요약과 본문 발췌"],["/books/vlam","『VLAM 서비스 구축』","도서 정보, 차례, 내지 미리보기 10쪽"]]},
    {"slug":"before-the-send-button","title":"메일을 보내기 직전, 에이전트는 누구의 승인을 기다려야 할까요","lead":"발송은 되돌릴 수 없고 초안 저장은 되돌릴 수 있습니다. 『AIUX』가 맡기는 일에 선을 긋는 방법.","body":[["17분은 어디로 갔을까","『AIUX』 서문은 출장 항공권을 바꾸는 데 20분이 걸리고 판단에 쓴 시간이 3분이라면, 나머지 17분은 판단을 화면으로 옮기는 데 쓰인 셈이라고 설명합니다. 이 시간은 설명을 위한 가정이라고 책은 분명히 적습니다. 그 17분이 이제 다른 주체에게 넘어가고 있다는 것이 책의 출발점입니다."],["조작의 사슬과 위임의 조건","1장은 화면을 다루는 일을 찾기, 비교하기, 입력하기, 확인하기라는 네 마디의 사슬로 봅니다. 위임하기 전에 정할 것은 세 가지입니다. 결과가 무엇인가, 어디까지 손대도 되는가, 무엇을 물어봐야 하는가. 결과를 문장으로 쓰지 못하면 위임할 수 없다고 책은 말합니다."],["승인 지점은 되돌릴 수 있는지에서 나옵니다","실행 칸이 비어 있는 업무는 위임이 아니라 지시이고, 판단 칸이 비어 있는 업무는 자율이 아니라 방임입니다. 책은 단계마다 되돌릴 수 있는지 표시하라고 권합니다. 메일 발송은 되돌릴 수 없고 초안 저장은 되돌릴 수 있습니다. 이 구분을 미리 해 두면 승인 지점이 저절로 드러납니다. 검증도 \"잘했는지 본다\"가 아니라 \"발송 기록의 수신자와 첨부 파일 이름이 요청과 일치하는지 본다\"처럼 적어야 합니다."]],"go":[["/blog/chain-of-operation-to-chain-of-delegation","조작의 사슬에서 위임의 사슬로: 네 마디에 남는 판단","기술 블로그 · 1장 요약과 본문 발췌"],["/blog/from-operating-screens-to-delegating-goals","사람은 조작에서 빠지고 판정에 남는다","기술 블로그 · 서문 요약"],["/books/aiux","『AIUX』","도서 정보, 차례, 내지 미리보기 10쪽"]]},
    {"slug":"where-the-numbers-come-from","title":"책에 적힌 숫자와 사례는 어디서 온 걸까요","lead":"가상의 예에는 가상이라고, 수치에는 원전 번호를 붙입니다. 스피커스의 책이 사실과 예시를 가르는 방식.","body":[["사례에는 \"가상의 예\"라고 적습니다","『세상이 안 된다고 한 사람들』은 인물의 이야기를 알려진 사실의 범위 안에서만 쓰고, 그것을 창업의 언어로 옮기는 일은 해설에서만 합니다. 해설에 나오는 장면에는 반드시 \"가상의 예\"라고 표시합니다."],["수치에는 번호를 붙입니다","『VLAM 서비스 구축』은 머리말에서 원문 대조를 마친 195건의 원전 자료를 토대로 한다고 밝히고, 모든 성능과 수치에 원전 카드 번호와 측정 단위를 함께 적습니다. 산업 현장 사례와 수치 계산 예시는 이해를 돕기 위해 재구성한 시나리오라고도 따로 밝힙니다."],["내세우지 않는 사례","『AIUX』는 사내 사례인 에이전트 데스크가 업계 표준이거나 성과를 냈다고 주장하지 않습니다. 설계를 구체화할 때 드러나는 결정 지점을 보여 주는 사례로만 씁니다. 이 사이트의 기술 블로그도 같은 규칙을 따라, 책 본문에서 확인한 내용만 요약하고 근거가 된 쪽을 발췌 이미지로 함께 싣습니다."]],"go":[["/about","스피커스 철학","스피커스가 책을 만드는 방식"],["/blog","기술 블로그 전체","네 권을 연재 순서대로 요약한 글 10편"],["/books/vlam","『VLAM 서비스 구축』","원전 번호가 붙은 책"]]},
    {"slug":"read-ten-pages-first","title":"사기 전에 열 쪽을 먼저 읽으세요. 그래서 펼쳐 두었습니다","lead":"미리보기, 연재 글, 동영상 강의. 책 한 권이 끝나도 지식이 이어지는 길을 열어 두는 이유.","body":[["표지와 목차만 보고 고르지 않아도 됩니다","각 도서 상세에서는 조판을 마친 본문 10쪽을 넘겨 볼 수 있습니다. 누르면 크게 볼 수 있어서, 문장의 길이와 표가 놓인 모양까지 확인한 뒤에 고르실 수 있습니다."],["글로 한 번, 영상으로 한 번 더","기술 블로그는 네 권의 핵심을 연재 순서대로 요약한 글 10편으로 이어지고, 글마다 근거가 된 본문 쪽을 발췌해 붙였습니다. 유튜브 채널 당근대장 AIUX Life에서는 『AI 서비스 기획』과 『세상이 안 된다고 한 사람들』을 한국어, 영어, 일본어 강의로 연재합니다."],["읽은 사람이 다음 사람의 출발선이 됩니다","현장에서 부딪히며 얻은 시행착오가 한 사람의 노하우로 묻히지 않고 다음 사람이 꺼내 쓰는 자료가 되도록, 스피커스는 책을 한 권에서 닫지 않습니다. 틀린 곳을 발견하셨다면 문의 양식으로 알려 주세요. 정오표는 공개를 준비하고 있습니다."]],"go":[["#/books","도서 목록","표지, 소개, 내지 미리보기"],["/blog","기술 블로그","책별 연재 글과 본문 발췌"],["/contact","문의하기","틀린 곳, 원고, 강연, 협업"]]}
  ],
  tech:blogPosts
};
const sections = {serial:'철학과 가치 연재', tech:'기술 블로그'};
const imprintHTML = imprint.map(([l,v,c])=>'<div'+(c?' class="imp-'+c+'"':'')+'><dt>'+l+'</dt><dd>'+v+'</dd></div>').join('');
const link = (path,label,css='') => '<a class="'+css+'" href="#/'+path+'">'+label+'</a>';
const ext = (url,label,css='') => '<a class="'+css+'" href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
const coverImg = (b,css='') => '<span class="book" data-book><span class="book-body"><img class="'+css+'" src="'+b.cover+'" width="'+b.w+'" height="'+b.h+'" alt="『'+b.title+'』 표지" loading="lazy"><span class="book-pages" aria-hidden="true"></span><span class="book-shine" aria-hidden="true"></span></span></span>';
const metaLine = b => [b.author,b.status].filter(Boolean).join(', ');
const attr = s => String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const buyBtn = b => b.stores.length ? '<button type="button" class="buy-btn" data-buy aria-haspopup="dialog" data-title="'+attr(b.title)+'" data-cover="'+attr(b.cover.replace(/^\./,''))+'" data-stores="'+attr(JSON.stringify(b.stores))+'" aria-label="『'+attr(b.title)+'』 구매하기, 서점 선택 창 열기">구매하기</button>' : '';
const deepBtn = b => deepLecture[b.slug] ? '<a class="deep-btn" href="'+deepLecture[b.slug]+'" target="_blank" rel="noopener noreferrer" aria-label="『'+b.title+'』 심층영상강의, 인프런, 새 탭에서 열기">심층영상강의</a>' : '';
const shareBtn = b => '<span class="share-row">'+buyBtn(b)+deepBtn(b)+'<button type="button" class="share-btn" data-share data-url="https://spbk.kr/books/'+b.slug+'" data-title="『'+b.title+'』 | 스피커스" data-text="'+(b.subtitle||'').replace(/"/g,'&quot;')+'" aria-label="『'+b.title+'』 링크 공유하기">공유하기</button><span class="share-status" role="status" aria-live="polite"></span></span>';
const catalog = () => '<ol class="catalog">'+books.map(b=>'<li class="entry"><a class="entry-cover" href="#/books/'+b.slug+'" tabindex="-1" aria-hidden="true">'+coverImg(b,'cover')+'</a><div class="entry-text"><h3 class="entry-title"><a href="#/books/'+b.slug+'">'+b.title+'</a></h3>'+(b.subtitle?'<p class="entry-sub">'+b.subtitle+'</p>':'')+'<p class="entry-intro">'+b.intro+'</p>'+shareBtn(b)+'</div><dl class="entry-meta"><div><dt>지은이</dt><dd>'+b.author+'</dd></div><div><dt>상태</dt><dd>'+b.status+'</dd></div>'+(b.date?'<div><dt>출판일</dt><dd>'+b.date+'</dd></div>':'')+(b.price?'<div><dt>정가</dt><dd>'+b.price+'</dd></div>':'')+(b.ebookPrice?'<div><dt>eBook 정가</dt><dd>'+b.ebookPrice+'</dd></div>':'')+'</dl></li>').join('')+'</ol>';
const entries = g => '<ul class="list">'+articles[g].map(a=>'<li'+(a.book?' data-book="'+a.book+'"':'')+'><a'+(a.cover?' class="has-cover"':'')+' href="'+(a.href||'#/'+g+'/'+a.slug)+'">'+(a.cover?'<span class="tc"><img src="'+a.cover.src+'" width="'+a.cover.w+'" height="'+a.cover.h+'" alt="" loading="lazy" decoding="async"></span>':'')+'<span class="t">'+a.title+'</span><span class="m">'+a.lead+'</span></a></li>').join('')+'</ul>';
const techTabs = limit => {
  const tab = (k,label,n,sel) => '<button type="button" role="tab" class="tab" id="tab-tech-'+k+'" aria-selected="'+sel+'" aria-controls="panel-tech" tabindex="'+(sel?0:-1)+'" data-filter="'+k+'">'+label+'</button>';
  return '<div class="tabs" data-tabs'+(limit?' data-limit="'+limit+'"':'')+'><div class="tablist" role="tablist" aria-label="연재별로 기술 블로그 보기">'+tab('all','전체',blogPosts.length,true)+blogTabs.map(t=>tab(t.key,t.title,t.count,false)).join('')+'</div><div class="tabpanel" role="tabpanel" id="panel-tech" aria-labelledby="tab-tech-all" tabindex="0">'+entries('tech')+'</div><p class="tab-status" role="status" aria-live="polite"></p></div>';
};
const sectionHead = (t,path) => '<div class="sechead"><h2>'+t+'</h2>'+link(path,'전체 보기','more')+'</div>';
const page = (title,body,back='',cls='') => '<div class="shell page '+cls+'">'+back+'<h1>'+title+'</h1>'+body+'</div>';
const backTo = (path,label) => link(path,label+' 목록으로','back');
function home(){
  return '<div class="hero"><canvas class="hero-code" aria-hidden="true"></canvas><div class="shell"><section class="opening"><div class="opening-copy"><h1 class="opening-title">책으로<br><span class="hero-accent">생각</span>을<br>건넵니다</h1><div class="opening-side"><p class="opening-statement">스피커스는 <strong>AI 서비스를 만드는 사람</strong>의 실무와, <strong>안 된다는 말</strong> 앞에서 길을 찾는 사람의 이야기를 책으로 냅니다.</p><p class="opening-links">'+link('books','도서 목록 보기','primary')+ext(STORE,'스피커스 페이퍼 스토어','secondary')+'</p></div></div>'
      +'<figure class="kv" id="kv"><div class="kv-stage"><div class="kv-tilt"><img class="kv-img" src="./assets/kv/scrub/center.webp" width="1108" height="538" alt="『세상이 안 된다고 한 사람들』 표지의 다섯 인물을 점토 조각으로 빚은 입체 조형" draggable="false" fetchpriority="high"><canvas class="kv-scrub" width="1108" height="538" aria-hidden="true" data-frames="21" data-center="10" data-cut="455"></canvas></div><div class="kv-shadow" aria-hidden="true"></div></div><figcaption class="kv-caption"><span>『세상이 안 된다고 한 사람들』의 다섯 인물</span><span class="kv-hint kv-hint-fine">받침대는 그대로 두고, 마우스를 좌우로 움직이면 다섯 인물이 함께 고개를 돌립니다</span><span class="kv-hint kv-hint-touch">받침대는 그대로 두고, 손가락으로 좌우로 밀면 다섯 인물이 함께 고개를 돌립니다</span></figcaption></figure>'
      +'</section></div></div>'
    +'<div class="shell"><section class="block">'+sectionHead('스피커스의 책','books')+catalog()+'</section>'
    +'<div class="columns">'+Object.keys(sections).map(g=>'<section class="block">'+sectionHead(sections[g],g)+(g==='tech'?techTabs(4):entries(g))+'</section>').join('')+'</div></div>';
}
function tocHTML(toc){
  return '<section class="toc"><h2 class="sub">차례</h2>'+toc.map(([part,chs])=>'<div class="toc-part"><h3>'+part+'</h3><ul>'+chs.map(c=>'<li>'+c+'</li>').join('')+'</ul></div>').join('')+'</section>';
}
function bookPage(book){
  const meta = [['지은이',book.author],['구성',book.toc],['ISBN',book.isbn],['출판일',book.date],['정가',book.price],['eBook 정가',book.ebookPrice]].filter(([,v])=>v);
  const facts = '<dl class="facts">'+meta.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'<div><dt>상태</dt><dd>'+book.status+'</dd></div></dl>';
  const buy = book.stores.length ? '<h2 class="sub">서점에서 보기</h2><ul class="buy">'+book.stores.map(([n,u])=>'<li>'+ext(u,n,'ul')+'</li>').join('')+'</ul><p class="note">가격과 구매 조건은 각 서점 페이지의 안내를 따릅니다.</p>' : (book.status==='출간 예정'?'<p class="status">출간 예정</p>':'');
  const toc = book.slug==='vlam' ? tocHTML(vlamToc) : book.slug==='aiux' ? tocHTML(aiuxToc)+'<p class="note">차례는 블루개정판 원고 기준이며 출간 전에 바뀔 수 있습니다.</p>' : '';
  const content = '<div class="detail"><figure class="detail-cover">'+coverImg(book,'cover')+'</figure><div class="detail-text">'+(book.subtitle?'<p class="sub-title">'+book.subtitle+'</p>':'')+'<p class="lede">'+book.intro+'</p>'+facts+buy+shareBtn(book)+(book.stores.length?'<details><summary>정오표 안내</summary><p>정오표 공개 준비 중</p></details>':'')+toc+'</div></div>';
  return page(book.title,content+lecturesHTML(book)+previewHTML(book),backTo('books','도서'),'detail-page');
}
const deepLecture={'ai-service-planning':'https://www.inflearn.com/course/the-complete-practic-1?cid=346226','vlam':'https://www.inflearn.com/course/the-complete-hands-o?cid=346232'};
const YT='https://www.youtube.com/playlist?list=';
const YT_CHANNEL='https://www.youtube.com/@PMLife-e5e';
const INF_AIS='https://www.inflearn.com/course/the-complete-practic-1?cid=346226';
const INF_VLAM='https://www.inflearn.com/course/the-complete-hands-o?cid=346232';
const lectures={
  'ai-service-planning':{intro:'당근대장 AIUX Life 채널에서 『AI 서비스 기획』의 내용을 절 단위 강의로 풀어 한국어, 영어, 일본어로 연재합니다. 코딩을 몰라도 따라올 수 있게 들어가며부터 시작해 책의 차례를 따라 이어집니다.',links:[[INF_AIS,'인프런 강의'],[YT+'PLT1SUMny2tbw','AI 서비스 기획 한국어 강의'],[YT+'PLFVfkgH1w568','AI Service Planning 영어 강의'],[YT+'PLRX9p_vQIuco','AIサービス企画 일본어 강의']]},
  'against-the-odds':{intro:'당근대장 AIUX Life 채널에서 『세상이 안 된다고 한 사람들』의 이야기를 장마다 한 편씩 들려드립니다. 한국어 강의와 함께 영어판 『Built Anyway』, 일본어판의 강의도 볼 수 있습니다.',links:[[YT+'PLZFtdgVr4CfQ','세상이 안 된다고 한 사람들 한국어 강의'],[YT+'PLEpiYNOFW7xk','Built Anyway 영어 강의'],[YT+'PLeuBhFdbjHR8','「無理だ」と言われ続けた人たち 일본어 강의']]},
  'aiux':{intro:'『AIUX』 동영상 강의는 연재 예정입니다. 강의가 공개되면 당근대장 AIUX Life 채널과 이 페이지에서 안내합니다.',links:[[YT_CHANNEL,'당근대장 AIUX Life 유튜브 채널']]},
  'vlam':{intro:'『VLAM 서비스 구축』 동영상 강의는 연재 예정입니다. 강의가 공개되면 당근대장 AIUX Life 채널과 이 페이지에서 안내합니다.',links:[[INF_VLAM,'인프런 강의'],[YT_CHANNEL,'당근대장 AIUX Life 유튜브 채널']]}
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
const pages = new Map();
pages.set('',home);
pages.set('books',()=>page('도서 목록',catalog()));
books.forEach(b=>pages.set('books/'+b.slug,()=>bookPage(b)));
Object.entries(sections).forEach(([g,label])=>{
  pages.set(g,()=>page(label,(g==='tech'?'<p class="note">네 권의 책 핵심 내용을 연재 순서대로 요약하고 실제 본문 일부를 함께 실었습니다. 저자의 오픈소스와 AI 에이전트 연구는 당근대장 연구실 연재에 이어서 싣습니다. 최신 글부터 보여 주며, 탭으로 연재별로 모아 볼 수 있습니다. 연재 전체는 '+ext('/blog','기술 블로그 전체 목록','ul')+'에 있습니다.</p>':'<p class="lede">안 된다는 말을 들은 날부터 에이전트가 메일을 보내기 직전까지. 네 권의 책에서 질문 하나씩을 골라 이야기로 풀었습니다. 글마다 근거가 된 책과 기술 블로그 글로 바로 이어집니다.</p>')+(g==='tech'?techTabs():entries(g))));
  articles[g].filter(a=>!a.href).forEach(a=>pages.set(g+'/'+a.slug,()=>page(a.title,'<article class="prose"><p class="lede">'+a.lead+'</p>'+a.body.map(([h,p])=>'<h2>'+h+'</h2><p>'+p+'</p>').join('')+(a.go?'<h2>이어서 읽기</h2><ul class="list">'+a.go.map(([u,t,m])=>'<li><a href="'+u+'"><span class="t">'+t+'</span><span class="m">'+m+'</span></a></li>').join('')+'</ul>':'')+'</article>',backTo(g,label),'reading')));
});
// 스피커스 철학과 FAQ는 정적 페이지(/about, /faq)로 옮겼다. 예전 해시 주소는 그쪽으로 보낸다.
const movedRoutes = {about:'/about', faq:'/faq'};
pages.set('signup',()=>page('카카오 이용 안내','<div class="prose"><h2>카카오 로그인</h2><p>회원 기능은 준비 중입니다. 책과 글은 바로 읽을 수 있습니다.</p><button disabled>카카오 로그인, 준비 중</button><h2>카카오톡 채널</h2><p>채널 추가는 로그인과 별도로 선택하는 기능입니다.</p><button disabled>채널 추가, 준비 중</button><p class="actions">'+link('me','내 서재 안내','ul')+link('privacy','개인정보처리방침','ul')+link('terms','이용약관','ul')+'</p></div>','','reading'));
pages.set('me',()=>page('내 서재','<div class="prose"><p>북마크와 연재 알림은 회원 기능을 열 때 제공할 예정입니다. 카카오 채널 연결 상태는 현재 미연결입니다.</p></div>',backTo('signup','카카오 이용 안내'),'reading'));
pages.set('privacy',()=>page('개인정보처리방침','<div class="prose"><p>이 사이트는 로그인 없이 이용합니다. 문의 양식에 입력한 정보는 방문 분석에 사용하지 않습니다.</p><h2>방문 통계(선택)</h2><p>페이지 하단에서 동의하면 Google Analytics가 쿠키(30일)를 사용해 공개 페이지 유형별 방문과 서점 링크 클릭을 측정합니다. 검색어, 도서명, 문의 내용은 이벤트에 포함하지 않습니다. 언제든지 같은 곳에서 선택을 해제할 수 있습니다.</p><h2>문의 양식</h2><p>문의 양식에 적은 회신 이메일, 제목, 내용, 첨부 파일은 답변을 드리기 위해서만 사용하며, 다른 곳에 제공하지 않습니다. 삭제를 원하시면 good1621@gmail.com으로 요청해 주세요.</p><h2>외부 서점</h2><p>외부 서점으로 이동하면 해당 서점의 개인정보처리방침이 적용됩니다.</p></div>','','reading'));
pages.set('terms',()=>page('이용약관','<div class="prose"><p>도서 소개와 연재는 로그인 없이 열람할 수 있습니다. 도서 가격, 구매 조건, 주문 취소와 환불은 결제한 서점의 안내를 확인해 주세요.</p></div>','','reading'));
function render(){
  let route = location.hash.replace(/^#\/?/,'');
  if(route==='kakao') route='signup';
  if(movedRoutes[route]){ location.replace(movedRoutes[route]); return; }
  const screen = pages.get(route);
  const main = document.querySelector('main');
  main.innerHTML = screen ? screen() : page('페이지를 찾을 수 없어요',link('','홈으로 돌아가기','ul'));
  const heading = main.querySelector('h1').textContent;
  document.title = route ? heading+' | 스피커스 출판사' : '스피커스 — Books for Leaders · 지식을 나누는 출판사';
  const desc = main.querySelector('.lede,.prose p,.opening-statement');
  const summary = !route ? '현장의 지식을 책으로 나누다. AI 시대 실무자의 경험과 시행착오를 책과 기술 블로그로 전하는 출판사, 스피커스.' : desc ? desc.textContent : heading+' · 스피커스 출판사';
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
const anyFine = mq('(any-pointer: fine)');
const anyCoarse = mq('(any-pointer: coarse)');   // 터치 겸용 윈도 PC도 마우스가 있으면 true

function spring(s, k, d){ s.v += (s.t - s.x) * k; s.v *= d; s.x += s.v; }
const clamp = (v,lo,hi) => Math.max(lo, Math.min(hi, v));

/* 받침대와 조형은 고정한다. 데스크톱에서 마우스를 좌우로 움직이면 Grok 영상에서 고른 정면 구간 프레임을 넘겨 다섯 인물이 함께 고개를 돌린다.
   첫 화면은 가운데 프레임 이미지이고, 프레임이 모두 디코드된 뒤에만 캔버스로 바꾼다. 터치 기기와 동작 줄이기 설정에서는 가운데 프레임에 머문다. */
const scrub = {t:0, x:0, k:-1, on:false, raf:0, el:null, frames:null, base:null, ctx:null, center:0, n:0, cut:0};
// 화면 가로 가운데 80% 구간에서 왼쪽 끝~오른쪽 끝 프레임에 닿는다(가장자리까지 밀지 않아도 된다).
const scrubTarget = e => {
  if(!scrub.on || !anyFine.matches || e.pointerType === 'touch' || (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) return;
  const w = window.innerWidth || 1;
  scrub.t = clamp((e.clientX / w - 0.5) / 0.4, -1, 1); scrubKick();
};
const scrubRest = () => { scrub.t = 0; scrubKick(); };
window.addEventListener('pointermove', scrubTarget, {passive:true});
window.addEventListener('mousemove', scrubTarget, {passive:true});
if(document.documentElement && document.documentElement.addEventListener) document.documentElement.addEventListener('mouseleave', scrubRest);
window.addEventListener('blur', scrubRest);
function scrubKick(){ if(!scrub.raf && scrub.on) scrub.raf = requestAnimationFrame(scrubFrame); }
function scrubFrame(){
  scrub.raf = 0;
  if(!scrub.on || !scrub.el || !scrub.el.isConnected){ scrub.on = false; return; }
  scrub.x += (scrub.t - scrub.x) * 0.22;
  if(Math.abs(scrub.t - scrub.x) < 0.002) scrub.x = scrub.t;
  const half = scrub.center, span = scrub.n - 1 - scrub.center;
  const k = Math.round(scrub.center + (scrub.x < 0 ? scrub.x * half : scrub.x * span));
  if(k !== scrub.k){ scrub.k = k; scrubDraw(k); }
  if(scrub.x !== scrub.t) scrub.raf = requestAnimationFrame(scrubFrame);
}
// 위쪽(인물)은 고른 프레임, 아래쪽(받침대)은 언제나 가운데 프레임에서 그려 받침대가 한 픽셀도 움직이지 않는다.
function scrubDraw(k){
  const c = scrub.ctx, w = scrub.el.width, h = scrub.el.height, cut = scrub.cut;
  c.clearRect(0, 0, w, h);
  c.drawImage(scrub.frames[k], 0, 0, w, cut);
  c.drawImage(scrub.base, 0, cut, w, h - cut, 0, cut, w, h - cut);
  scrub.el.dataset.frame = k;
}
function initKV(){
  scrub.on = false;
  const el = document.querySelector('#kv .kv-scrub');
  if(!el || typeof el.getContext !== 'function' || reduceMotion.matches || !(anyFine.matches || anyCoarse.matches || window.innerWidth >= 768)) return;
  const n = parseInt(el.dataset.frames, 10) || 0, center = parseInt(el.dataset.center, 10) || 0, cut = parseInt(el.dataset.cut, 10) || el.height;
  const base = el.parentNode.querySelector('.kv-img');
  const ctx = el.getContext('2d'); if(!ctx || n < 3) return;
  const srcs = Array.from({length:n}, (_, i) => './assets/kv/scrub/f' + String(i).padStart(2, '0') + '.webp');
  const imgs = srcs.map(src => { const im = new Image(); im.decoding = 'async'; im.src = src; return im; });
  Promise.all(imgs.concat(base).map(im => im.decode ? im.decode() : Promise.resolve())).then(() => {
    if(!el.isConnected || reduceMotion.matches) return;
    Object.assign(scrub, {el, ctx, frames:imgs, base, cut, center, n, k:-1, x:0, on:true});
    scrubDraw(center); scrub.k = center;
    el.closest('.kv-tilt').classList.add('is-scrub');
    bindScrubTouch(el.closest('.kv-stage'));
    scrubKick();
  }).catch(() => {});
}
// 휴대전화: 조형 위에서 손가락을 가로로 밀면 프레임이 넘어간다. 세로로 움직이면 페이지가 그대로 스크롤된다. 손을 떼면 잠시 뒤 가운데로 돌아온다.
function bindScrubTouch(stage){
  if(!stage || stage.dataset.touchBound) return;
  stage.dataset.touchBound = '1';
  const g = {x0:0, y0:0, s0:0, mode:'', back:0};
  stage.addEventListener('touchstart', e => {
    if(!scrub.on || e.touches.length !== 1) return;
    clearTimeout(g.back);
    g.x0 = e.touches[0].clientX; g.y0 = e.touches[0].clientY; g.s0 = scrub.x; g.mode = '';
  }, {passive:true});
  stage.addEventListener('touchmove', e => {
    if(!scrub.on || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - g.x0, dy = e.touches[0].clientY - g.y0;
    if(!g.mode && Math.max(Math.abs(dx), Math.abs(dy)) > 8) g.mode = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
    if(g.mode !== 'h') return;
    if(e.cancelable) e.preventDefault();
    const w = stage.getBoundingClientRect().width || 1;
    scrub.t = clamp(g.s0 + dx / (w * 0.5), -1, 1); scrubKick();
  }, {passive:false});
  const end = () => { if(g.mode === 'h'){ clearTimeout(g.back); g.back = setTimeout(scrubRest, 1600); } g.mode = ''; };
  stage.addEventListener('touchend', end, {passive:true});
  stage.addEventListener('touchcancel', end, {passive:true});
}
if(reduceMotion.addEventListener) reduceMotion.addEventListener('change', () => { if(reduceMotion.matches){ scrub.on = false; const t = document.querySelector('#kv .kv-tilt'); if(t) t.classList.remove('is-scrub'); } });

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
// 히어로 배경: 통계·수식·코드 조각이 넓게 흩어져 있다가, 커서가 히어로에 들어오면 커서 둘레로 모여든다
const BG_TOKENS = [
  'P(A|B) = P(B|A)P(A)/P(B)','N(μ, σ²)','μ = (1/n)∑x_i','σ² = E[(X−μ)²]','z = (x−μ)/σ','R² = 1 − SS_res/SS_tot','Cov(X, Y)','E[X] = ∑ x·p(x)','χ² = ∑(O−E)²/E','p < 0.05','H₀ : μ = μ₀','Var(X) = E[X²]−(E[X])²','ρ(X,Y)','β̂ = (XᵀX)⁻¹Xᵀy','95% CI','SE = σ/√n',
  'f(x) = Wx + b','∇L(θ)','σ(z) = 1/(1+e^-z)','∫ p(x)dx = 1','argmax Q(s,a)','softmax(z_i)','∂L/∂w','lim 1/n = 0','D_KL(P‖Q)','H(X) = −∑ p log p','λ‖θ‖²','θ := θ − η∇L','∑ᵢ wᵢxᵢ','e^(iπ) + 1 = 0','dy/dx','argmin L(θ)',
  'delegate(goal)','VLAM.build()','knowledge.share()','agent.plan()','eval(model)','predict(x)','books.publish()','ctx.handoff()'
];
let codeField = null;
function initHeroCode(){
  const cv = document.querySelector('.hero-code');
  if(codeField){ codeField.dead = true; codeField = null; }
  if(!cv || typeof cv.getContext !== 'function') return;
  const ctx = cv.getContext('2d'); if(!ctx) return;
  const hero = cv.parentElement;
  const f = codeField = {cv, ctx, hero, tokens:[], trail:[], keep:[], w:0, h:0, dpr:1, eng:{x:0,v:0,t:0}, ptr:{x:0,y:0,in:false,at:-1e9,touch:false}, dead:false, visible:true, raf:0};
  cv._spk = f;
  const seed = (n => () => (n = (n * 16807) % 0x7fffffff) / 0x7fffffff)(20261212);
  const font = k => (12 + k.d * 5).toFixed(1) + 'px ui-monospace, SFMono-Regular, Menlo, Consolas, "DejaVu Sans Mono", monospace';
  function layout(){
    const r = hero.getBoundingClientRect();
    f.dpr = Math.min(2, window.devicePixelRatio || 1);
    f.w = Math.max(1, r.width); f.h = Math.max(1, r.height);
    cv.width = Math.round(f.w * f.dpr); cv.height = Math.round(f.h * f.dpr);
    const n = Math.round(clamp(f.w * f.h / (f.w < 700 ? 34000 : 27000), 12, 44));
    f.keep = [...hero.querySelectorAll('.opening-title,.opening-statement,.opening-links,.kv-caption')].map(e => { const q = e.getBoundingClientRect(); return [q.left - r.left - 12, q.top - r.top - 18, q.right - r.left + 12, q.bottom - r.top + 8]; });
    const order = BG_TOKENS.map((s, i) => [s, seed(), i]).sort((p, q) => p[1] - q[1]).map(p => p[0]);
    f.tokens = Array.from({length:n}, (_, i) => {
      const d = 0.35 + seed() * 0.65, s = order[i % order.length];
      ctx.font = font({d});
      const w = ctx.measureText(s).width, h = 12 + d * 5;
      // 집 위치: 히어로 전체에 고르게 퍼뜨리되 제목·본문 자리는 가능한 한 비켜 둔다
      const col = (i % 8 + seed() * 0.9) / 8, row = (Math.floor(i / 8) + seed() * 0.9) / Math.ceil(n / 8);
      let hx = clamp(col * f.w, 8, Math.max(8, f.w - w - 8)), hy = 18 + row * (f.h - 36);
      for(let q = 0; q < 90 && f.keep.some(([l,t,rr,bb]) => hx + w > l && hx < rr && hy + 4 > t && hy - h < bb); q++){ hx = clamp(seed() * f.w, 8, Math.max(8, f.w - w - 8)); hy = 18 + seed() * (f.h - 36); }
      return {s, d, w, h, hx, hy, x:{x:hx,v:0,t:hx}, y:{x:hy,v:0,t:hy}, ph: seed() * 6.283, sp: 0.16 + seed() * 0.26, ang: seed() * 6.283, pull: 0};
    });
    // 쉬고 있을 때도 겹치지 않도록 집 위치를 한 번 풀어 준다
    for(let it = 0; it < 30; it++) for(let i = 0; i < f.tokens.length; i++) for(let j = i + 1; j < f.tokens.length; j++){
      const a = f.tokens[i], b = f.tokens[j];
      const dx = (a.hx + a.w / 2) - (b.hx + b.w / 2), dy = a.hy - b.hy;
      const ox = (a.w + b.w) / 2 + 10 - Math.abs(dx), oy = 22 - Math.abs(dy);
      if(ox > 0 && oy > 0){ const s = dy < 0 ? -1 : 1; a.hy = clamp(a.hy + s * oy / 2, 18, f.h - 10); b.hy = clamp(b.hy - s * oy / 2, 18, f.h - 10); }
    }
    for(const k of f.tokens){ k.x.x = k.x.t = k.hx; k.y.x = k.y.t = k.hy; }
  }
  layout();
  if(typeof ResizeObserver === 'function') new ResizeObserver(() => { if(!f.dead){ layout(); if(reduceMotion.matches) draw(0); } }).observe(hero);
  if(typeof IntersectionObserver === 'function') new IntersectionObserver(es => { f.visible = es[0].isIntersecting; if(f.visible && !f.raf && !reduceMotion.matches) f.raf = requestAnimationFrame(frame); }).observe(hero);
  const move = e => {
    const r = cv.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    f.ptr.in = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
    if(!f.ptr.in) return;
    f.ptr.x = x; f.ptr.y = y; f.ptr.at = performance.now(); f.ptr.touch = e.pointerType !== 'mouse';
    f.trail.push({x, y, t: f.ptr.at}); if(f.trail.length > 28) f.trail.shift();
  };
  const leave = () => { f.ptr.in = false; };
  window.addEventListener('pointermove', move, {passive:true});
  window.addEventListener('pointerdown', move, {passive:true});
  window.addEventListener('pointerup', e => { if(e.pointerType !== 'mouse') leave(); }, {passive:true});
  window.addEventListener('pointercancel', leave, {passive:true});
  hero.addEventListener('pointerleave', leave);
  if(document.documentElement && document.documentElement.addEventListener) document.documentElement.addEventListener('mouseleave', leave);
  window.addEventListener('blur', leave);
  const R_IN = 60, R_OUT = 215;
  function targets(t){
    const live = f.ptr.in && !reduceMotion.matches;
    f.eng.t = live ? 1 : 0; spring(f.eng, 0.07, 0.82);
    const e = clamp(f.eng.x, 0, 1.04);
    const n = f.tokens.length;
    // 가장자리에서는 고리 중심을 안쪽으로 조금 밀어 모든 조각이 읽히도록 한다
    const mx = (R_IN + R_OUT) * 1.5 * 0.72, my = (R_IN + R_OUT) * 0.95 * 0.75;
    const px = clamp(f.ptr.x, Math.min(mx, f.w / 2), Math.max(f.w - mx, f.w / 2)), py = clamp(f.ptr.y, Math.min(my, f.h / 2), Math.max(f.h - my, f.h / 2));
    for(const k of f.tokens){
      const ax = Math.sin(t * k.sp + k.ph) * 16 * k.d, ay = Math.cos(t * k.sp * 0.8 + k.ph) * 10 * k.d;
      k.rx = k.hx + ax; k.ry = k.hy + ay;
      k.dist = Math.hypot(k.hx + k.w / 2 - f.ptr.x, k.hy - k.h / 2 - f.ptr.y);
    }
    if(e > 0.02){
      // 커서 둘레에 해바라기 꼴로 자리를 잡는다: 가까운 조각이 안쪽 고리, 먼 조각이 바깥쪽 고리
      const order = f.tokens.slice().sort((p, q) => p.dist - q.dist);
      order.forEach((k, rank) => {
        const rad = R_IN + Math.sqrt((rank + 0.5) / n) * R_OUT;
        const ang = rank * 2.39996 + t * 0.12;
        k.cx = px + Math.cos(ang) * rad * 1.5 - k.w / 2;
        k.cy = py + Math.sin(ang) * rad * 0.95 + k.h / 2;
      });
      const fit = k => { k.cx = clamp(k.cx, 8, Math.max(8, f.w - k.w - 8)); k.cy = clamp(k.cy, k.h + 6, f.h - 8); };
      for(let it = 0; it < 14; it++){
        for(const k of f.tokens) fit(k);
        for(let i = 0; i < n; i++){ const a = f.tokens[i];
          for(let j = i + 1; j < n; j++){ const b = f.tokens[j];
            const dx = (a.cx + a.w / 2) - (b.cx + b.w / 2), dy = (a.cy - a.h / 2) - (b.cy - b.h / 2);
            const ox = (a.w + b.w) / 2 + 8 - Math.abs(dx), oy = (a.h + b.h) / 2 + 4 - Math.abs(dy);
            if(ox > 0 && oy > 0){
              if(oy <= ox){ const s = dy < 0 ? -1 : 1; a.cy += s * oy / 2; b.cy -= s * oy / 2; }
              else { const s = dx < 0 ? -1 : 1; a.cx += s * ox / 2; b.cx -= s * ox / 2; }
            }
          }
        }
      }
      for(const k of f.tokens) fit(k);
    }
    for(const k of f.tokens){
      const cx = k.cx === undefined ? k.rx : k.cx, cy = k.cy === undefined ? k.ry : k.cy;
      k.x.t = k.rx + (cx - k.rx) * e; k.y.t = k.ry + (cy - k.ry) * e;
      if(reduceMotion.matches){ k.x.x = k.hx; k.y.x = k.hy; } else { spring(k.x, 0.05 + 0.03 * k.d, 0.82); spring(k.y, 0.05 + 0.03 * k.d, 0.82); }
    }
    return e;
  }
  function draw(t){
    const {ctx, w, h} = f;
    ctx.setTransform(f.dpr, 0, 0, f.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const now = performance.now();
    const e = targets(t);
    f.trail = f.trail.filter(p => now - p.t < 900);
    for(const p of f.trail){
      const k = 1 - (now - p.t) / 900, rad = 30 + 60 * k;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
      g.addColorStop(0, 'rgba(250, 248, 244, ' + (0.10 * k).toFixed(3) + ')');
      g.addColorStop(0.6, 'rgba(217, 88, 22, ' + (0.10 * k).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(217, 88, 22, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, 6.283); ctx.fill();
    }
    for(const k of f.tokens){
      ctx.font = font(k);
      // 제목·본문·링크 위에서는 흐리게 그려 글자가 또렷하게 남도록 한다
      const over = f.keep.some(([l,tp,rr,bb]) => k.x.x + k.w > l && k.x.x < rr && k.y.x + 4 > tp && k.y.x - k.h < bb);
      const near = e * clamp(1 - Math.hypot(k.x.x + k.w / 2 - f.ptr.x, k.y.x - k.h / 2 - f.ptr.y) / 340, 0, 1);
      const want = over ? (f.w >= 961 ? 0 : 0.2) : 1;
      k.vis = k.vis === undefined ? want : k.vis + (want - k.vis) * 0.14;
      const breathe = reduceMotion.matches ? 1 : 0.9 + 0.1 * Math.sin(t * 0.32 + k.ph);
      const alpha = (0.14 + 0.2 * k.d + 0.5 * near) * k.vis * breathe;
      ctx.fillStyle = 'rgba(255, 246, 236, ' + alpha.toFixed(3) + ')';
      ctx.fillText(k.s, k.x.x, k.y.x);
    }
  }
  function frame(now){
    f.raf = 0;
    if(f.dead || !cv.isConnected){ window.removeEventListener('pointermove', move); return; }
    draw(now / 1000);
    if(f.visible) f.raf = requestAnimationFrame(frame);
  }
  if(reduceMotion.matches) draw(0); else f.raf = requestAnimationFrame(frame);
}
function initInteractions(){ if(typeof document.querySelectorAll !== 'function' || typeof requestAnimationFrame !== 'function') return; initHeroCode(); initKV(); initBooks(); initPreview(); }
initInteractions();
