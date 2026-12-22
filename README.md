# 스피커스 출판사

스피커스(Speakers) 출판사의 정적 공개 사이트입니다. 빌드나 패키지 설치 없이 `index.html`을 Google Chrome에서 열 수 있고, Vercel에는 정적 파일 그대로 배포합니다.

```sh
node serve.mjs   # http://127.0.0.1:4173/
node check.mjs   # 파일, 판권, 구매 링크, 개인정보, 디자인 금지 항목 검사
```

- 화면: 홈, 출판사 소개, 도서 목록, 도서 상세 3종, 연재 목록·글 2편, 기술 블로그 목록·글 1편, FAQ, 카카오 이용 안내(`#/signup`, `#/kakao`)와 보조 화면(내 서재, 개인정보처리방침, 이용약관).
- 도서 정보는 유페이퍼 스토어(https://carrotcap.upaper.kr/)의 공식 등록 값입니다. 표지는 `assets/`에 저장해 두고 외부 이미지 주소에 의존하지 않습니다.
- 구매 링크는 유페이퍼·교보문고·Amazon 영문/일본어판 8개와 스토어 홈 1개뿐입니다. 『VLAM 서비스 구축』과 『AIUX』는 출간 예정이라 구매 링크가 없습니다. 구매하기 버튼(`buy-modal.js`)은 도서 데이터의 `stores`(이름, 주소, 언어, 형식)만 읽어 레이어를 엽니다.
- 판권은 상호·대표·사업자등록번호·출판사 신고번호·국립중앙도서관 발행자번호 5개 공개 항목만 싣습니다.
- 카카오 로그인과 채널 추가는 비활성 버튼입니다. 실계정 연결, 결제, 추적 스크립트는 없습니다.

## 디자인 개편 (2026-12-11)

- 기준 사이트: 워크룸 프레스(workroompress.kr), Winter Editions(wintereditions.net), Fitzcarraldo Editions, MACK, Stripe Press. 표지가 주인공이고 선과 여백으로 목록을 나누는 편집 카탈로그 방식을 골랐습니다.
- 홈은 큰 명조 문장과 비대칭 소개 문구로 시작하고, 도서는 표지·제목·서지 정보를 한 줄씩 늘어놓은 목록으로 보여 줍니다. 채워진 버튼과 카드 격자는 쓰지 않습니다.
- 글꼴은 고운바탕(제목)과 Pretendard(본문)를 사이트에서 쓰는 글자만 추려 자체 호스팅합니다.
- 『VLAM 서비스 구축』을 추가했습니다. 구매처 링크는 확인되지 않아 넣지 않았습니다. 『AIUX』는 출간 예정이며 실제 표지를 보여 줍니다.

## 디자인 기준

종이색 바탕(#f7f7f1), 먹색 본문(#192c31), 적갈색 강조(#8b3a2b), 명조 제목과 고딕 본문입니다. 다음 다섯 가지를 쓰지 않으며 `check.mjs`가 매번 검사합니다.

1. 대문자 눈썹 라벨
2. 한 단어 이탤릭 헤드라인
3. 01·02·03 식 섹션 번호
4. 모든 것을 카드로 감싸기(그림자·둥근 모서리 없음, 표지 이미지와 목록 구분선만 사용)
5. 화살표 글리프와 "Less X. More Y." 같은 상투 문구

시각 방향은 세 가지(책등 선반형 격자, 신문 단 구성형, 색인 목록형)를 비교해, 표지가 먼저 보이고 본문은 열린 레이아웃으로 읽히는 "표지 한 권을 앞세운 편집 레이아웃"을 골랐습니다.

## 주황·검정 개편과 키비주얼 (2026-12-11)

- 전체 색을 주황(#f2541b)과 먹검정(#0b0b0c)으로 바꿨습니다. 머리글과 도서 목록은 검정 바탕에 밝은 글자, 첫 화면과 판권 바닥글은 주황 바탕에 검정 글자입니다. 글자 대비는 모두 4.5:1 이상입니다(검정/주황 5.68, 밝은 글자/검정 17.31, 흐린 글자/검정 9.96).
- 첫 화면 오른쪽에 『세상이 안 된다고 한 사람들』 표지의 다섯 인물을 점토 조각처럼 만든 입체 조형을 놓았습니다. 원본 그림은 `assets/kv-characters.webp`(배경 투명)이고, 화면에는 양방향으로 고개를 돌리는 Grok 영상(`grok-5busts-symmetric-turn.mp4`)에서 왼쪽 끝(약 40°)과 정면, 오른쪽 끝(약 45°) 사이를 한 방향씩 차례로 고른 뒤 바깥 테두리에서만 배경을 지운 21장(`assets/kv/scrub/f00~f20.webp`, 받침대 위쪽)과 가운데 프레임 전체(`assets/kv/scrub/center.webp`)를 씁니다. 첫 화면과 터치 기기, 동작 줄이기 설정에서는 가운데 프레임 이미지만 보이고, 마우스가 있는 기기(`any-pointer: fine`, 터치 겸용 윈도 PC 포함)나 가로 768px 이상 화면에서는 프레임이 모두 디코드된 뒤 캔버스로 바꿔 마우스 가로 위치(화면 가운데 80% 구간)에 따라 프레임을 넘깁니다. 받침대 부분은 늘 가운데 프레임에서 그려 움직이지 않고, 조형 컨테이너는 `transform: none`입니다.
- 도서 목록과 상세 화면의 표지는 책등 그늘, 책장 옆면, 커서를 따라가는 빛, 들린 그림자를 가진 입체 책으로 보이게 했고, 마우스를 올리거나 줄을 가리키면 기울어집니다. 휴대전화에서는 누르면 반응합니다.
- 『AIUX』 표지는 블루개정판 앞표지 원본(`AIUX_블루개정판_앞표지.png`, 1750×2479)을 900px JPEG로 줄여 썼습니다. 새로 그리거나 고친 부분은 없습니다.

## 도서 상세 미리보기 10쪽 (2026-12-11)
- 각 책 상세 화면에 출간본 내지 PDF에서 가려 뽑은 10쪽 미리보기 리더를 넣었습니다 (`assets/previews/<slug>/p01~p10.webp`, 폭 900px).
- 이전·다음, 1~10 쪽 번호, 방향키, 좌우 스와이프, 크게 보기(전체 화면 읽기)를 지원하며 2쪽부터는 넘길 때 불러옵니다.
- 판권면·빈 쪽은 제외했고, 선택한 쪽의 본문에 개인정보가 없음을 확인했습니다.
- AIUX 미리보기는 블루개정판 PDF(811쪽)의 5·6·7·8·14·15·17·18·19·21쪽입니다. 이전 12월 7일 조판 내지 미리보기는 대체했습니다.

## 도서 상세 동영상 강의 (2026-12-11)
- 각 책 상세에 동영상 강의 소개와 유튜브 링크를 넣었습니다 (미리보기 섹션 위).
- 『AI 서비스 기획』: 한국어 PLT1SUMny2tbw, 영어 PLFVfkgH1w568, 일본어 PLRX9p_vQIuco 재생목록.
- 『세상이 안 된다고 한 사람들』: 한국어 PLZFtdgVr4CfQ, 영어(Built Anyway) PLEpiYNOFW7xk, 일본어 PLeuBhFdbjHR8 재생목록.
- 『AIUX』, 『VLAM 서비스 구축』: 전용 강의가 아직 없어 연재 예정으로 안내하고 당근대장 AIUX Life 채널(@PMLife-e5e)로 연결합니다.

## 기술 블로그 (정적 생성, AEO·GEO 패턴)

- 원고: `blog-src/posts.mjs` — 네 권의 책을 연재 순서대로 요약한 글 10편. 모든 내용은 출간본 본문에서 확인한 범위만 씁니다.
- 생성: `node build-blog.mjs` — `/blog`, `/blog/<글>`, 책별 필터 `/blog/series/<책>`, 도서 정적 페이지 `/books/<책>`, `sitemap.xml`, `robots.txt`, `llms.txt`를 만들고 `app.js`의 기술 블로그 목록(BLOG-LIST 표시 사이)을 갱신합니다.
- 글마다 같은 패턴: 핵심 요약 답변 블록, 질문형 소제목과 바로 뒤 1~2문장 답, 책에 근거한 표, 실제 본문 발췌 이미지(`assets/blog/<글>/pXXX.webp`, 900px, 클릭하면 크게 보기), 자주 묻는 질문, 도서·미리보기·강의 링크, 이전·다음 편.
- 구조화 데이터: `BlogPosting`+`TechArticle`, `FAQPage`, `BreadcrumbList`, `Book` JSON-LD를 각 페이지 HTML에 직접 넣어 자바스크립트 없이도 읽힙니다.
- 검증: `node check.mjs`가 `check-blog.mjs`를 함께 실행해 글 수, 연재 순서, 메타와 canonical, JSON-LD, 이미지, 링크, sitemap·robots·llms, 안티슬롭, 민감정보 0건을 확인합니다.

## 운영 저장소 (독립 복구)

- 운영은 SPEAKERS_STORE=redis 및 SPEAKERS_PUBLIC_DB_ENABLED=1로 실행합니다. 아래 PostgreSQL 설정은 과거 연결 기록입니다. 전환 후에는 Supabase 환경변수가 있더라도 Redis 오류 시 그쪽으로 요청을 보내지 않습니다.
- KV_REST_API_URL, KV_REST_API_TOKEN은 본사이트 전용 Upstash 리소스에서 가져옵니다. PRESS_RECORD_KEY는 별도로 백업한 32바이트 키의 Base64 값입니다. 분실하거나 임의 교체하면 기존 문의와 감사 기록을 읽을 수 없습니다. 첨부는 비공개 Blob을 사용합니다.
- scripts/press-catalog.mjs는 초기 복구 전용입니다. 비어 있는 본사이트 저장소에만 공개 콘텐츠를 적재하며 기존 카탈로그는 덮어쓰지 않습니다. 관리자에서 바꾼 내용은 정적 소스와 달라질 수 있으므로 이후 복원에는 최신 Redis 백업과 Blob 원본이 필요합니다.
- test/redis.test.mjs는 Docker의 격리된 Redis를 사용합니다. test/press-chrome.mjs는 Chrome이 설치된 환경에서 파일과 로컬 서버를 검사합니다. 운영 주소에서는 폼을 실제로 전송하지 않습니다.

## 문의 (/contact)

- 공개 문의처는 good1621@gmail.com 하나입니다. 메일 링크와 주소 복사 버튼이 있습니다.
- 웹 문의 양식은 제목, 회신받을 이메일, 내용, 파일 첨부(선택, 3MB 이하)를 받아 `api/contact.js`(Vercel 함수)로 보냅니다. `SPEAKERS_DB_PROJECT_REF`와 `SPEAKERS_DB_PASSWORD`가 있으면 문의는 `speakers.contact_inquiries`에 저장되고 첨부는 RLS로 잠근 `speakers.contact_attachments` 테이블에 들어갑니다. 그 환경 변수가 없고 드라이브 웹훅만 있으면 기존 Google Apps Script 경로를 씁니다.
- 데이터베이스도 드라이브 웹훅도 없으면 함수가 503 `not_configured`를 돌려주고, 화면은 "저장되지 않았다"고 알린 뒤 같은 내용으로 메일 쓰기 링크를 보여 줍니다. 저장이 확인된 응답에만 접수번호를 보여 줍니다.
- 설정 방법: `docs/contact-setup.md`, Apps Script 원본: `docs/google-apps-script-contact.gs`.
- 로컬 실행: `node serve.mjs`가 같은 처리기로 `/api/contact`, `/admin`, `/api/admin/*`를 처리합니다.

## 관리자 (`/admin`)

공개 사이트는 환경 변수가 없으면 지금처럼 `blog-src/posts.mjs`로 만든 정적 파일을 그대로 보여 줍니다. `SPEAKERS_DB_PROJECT_REF`, `SPEAKERS_DB_PASSWORD`, `SPEAKERS_DB_HOSTS`가 있으면 `middleware.js`가 `/blog`, `/books`, `sitemap.xml`, `llms.txt`, `app.js`, `blog-search.json`을 서버 함수로 넘기고, 그 함수는 `speakers.blog_posts_public` 뷰만 읽습니다. 뷰 조건은 `status = 'published'` 이거나 `status = 'scheduled' AND publish_at <= now()` 입니다. 초고, 보관, 아직 시각이 되지 않은 예약 글은 목록·상세·사이트맵·llms·검색 색인·앱 목록에 넣지 않습니다. 예약 글은 시각이 지나면 상태를 바꾸지 않아도 공개됩니다.

관리 화면과 `/api/admin/*`는 carrot-office Supabase의 pooler로 `speakers_app` 역할에만 접속합니다. 이 역할은 `speakers` 스키마만 쓸 수 있고 RLS를 우회하지 않습니다. 브라우저에는 접속 정보를 넣지 않습니다. 비밀번호는 `ADMIN_PASSWORD_HASH`(Node `scrypt`)와 비교하고, 세션 토큰은 SHA-256으로만 저장하며 쿠키는 `HttpOnly; Secure; SameSite=Strict; Path=/` 입니다. 상태를 바꾸는 요청은 Origin과 `X-CSRF-Token`을 함께 검사합니다.

### 관리 화면 구성 (2026-12-12 고도화)

- **글**: 게시판을 전체, 연구실 전체, 도서마다 나눠 봅니다. 목록과 상세 모두 생성일(created_at), 수정일(updated_at), 공개 예정일·공개일(publish_at)을 한국 표준시로 따로 보여 주고, 예약 대기 글은 "예약 · … KST 공개 예정"으로 표시합니다. 글은 등록된 도서에만 연결되며, 연구실 도서의 글은 자동으로 연구 연재(kind = lab)가 됩니다.
- **도서**: speakers.books에 도서(연재)를 등록·수정·삭제합니다. 도서 제목·연재 이름·순서·강의 링크는 공개 블로그의 연재 탭, 필터, 연재 페이지에 바로 반영됩니다. 상태를 숨김으로 바꾸면 그 도서와 글이 공개 블로그에서 빠집니다.
- **도서 삭제 정책**: 글이 하나라도 연결된 도서는 지우지 않고 409 book_in_use(연결 글 수 포함)를 돌려줍니다. DB도 blog_posts_book_fk(on delete restrict)로 막습니다. 슬러그를 바꾸면 연결된 글의 도서 값도 함께 바뀝니다(on update cascade). 글이 있는 도서의 종류(책/연구실)는 바꿀 수 없습니다.
- /api/admin/books/:id처럼 두 단계 이상인 경로는 vercel.json의 /api/admin/:a/:b/:c* 재작성 규칙으로 같은 함수에 들어갑니다.

### 필요한 환경 변수

값은 `.env.example`의 이름만 저장소에 있고, 실제 값은 Vercel 환경 변수에 둡니다.

| 이름 | 용도 |
| --- | --- |
| `SPEAKERS_DB_PROJECT_REF` | carrot-office Supabase 프로젝트 ref |
| `SPEAKERS_DB_PASSWORD` | `speakers_app` 역할 비밀번호. 브라우저에 두지 않습니다. |
| `SPEAKERS_DB_HOSTS` | 필수. 쉼표로 구분한 Supabase pooler 호스트 목록(서울: aws-1-ap-northeast-2, aws-0-ap-northeast-2). 없으면 DB를 쓰지 않고 정적 사이트로 동작합니다. |
| `ADMIN_PASSWORD_HASH` | `scripts/hash-admin-password.mjs`가 만든 scrypt 해시 |
| `IP_HASH_SALT` | 선택. 감사 로그의 IP 해시 소금 |
| `CONTACT_DRIVE_WEBHOOK_URL` | 선택. Supabase가 없을 때의 드라이브 폴백 |
| `CONTACT_WEBHOOK_SECRET` | 선택. 드라이브 웹훅 비밀 |

해시 만들기 (비밀번호는 인자로 넘기지 않습니다):

```sh
printf '%s' "$ADMIN_PASSWORD" | node scripts/hash-admin-password.mjs
```

### Supabase 적용 순서

1. `supabase/migrations/20261212120000_speakers_admin.sql`, `supabase/migrations/20261212130000_speakers_app_role.sql`, `supabase/migrations/20261212150000_speakers_books.sql`을 순서대로 적용합니다. 세 번째 파일은 도서 5개(책 4권과 당근대장 연구실)를 시드하고 글과의 외래 키를 겁니다. 테이블은 `speakers` 스키마에만 생기고, `anon`/`authenticated`는 거부됩니다. 공개 읽기는 `speakers.blog_posts_public` 뷰만 통과합니다. 첨부는 `speakers.contact_attachments`에 바이트로 저장됩니다.
2. 데이터베이스 콘솔에서 `speakers_app` 비밀번호를 설정합니다. 비밀번호는 저장소에 넣지 않습니다.
3. 같은 값으로 `SPEAKERS_DB_PROJECT_REF`와 `SPEAKERS_DB_PASSWORD`를 셸에 두고 `node scripts/import-posts.mjs`를 실행합니다. 같은 슬러그는 다시 덮어쓰지 않습니다. 그다음 Vercel에 같은 환경 변수를 넣습니다. 빈 데이터베이스로 변수를 켜면 공개 블로그가 비어 보입니다.
4. 배포 뒤 `/admin`에서 로그인합니다. 예약 시각 입력은 한국 표준시입니다.

### 검사

```sh
node build-blog.mjs
node --test test/*.test.mjs
node check.mjs
```

## 출판사 소개, FAQ, 도메인

- `/about`, `/faq`는 `blog-src/site-pages.mjs` 원고로 `build-blog.mjs`가 만드는 정적 페이지입니다. 예전 해시 주소 `#/about`, `#/faq`는 새 주소로 이동합니다.
- 소개 페이지 사진 두 장(`assets/about-desk.webp`, `assets/about-edges.webp`)은 생성 이미지이며 도서 표지는 쓰지 않았습니다.
- 대표 주소는 `https://spbk.kr`입니다(`blog-src/posts.mjs`의 `SITE`). Vercel 설정에서 `spbk.kr`이 주 도메인(200)이고 `www.spbk.kr`은 308로 `spbk.kr`에 이동합니다.

## 기술 블로그 목록의 책 표지

- 목록 앞의 작은 표지는 `assets/thumbs/<책 슬러그>.webp`(폭 160px)입니다. 실제 표지 파일(`assets/cover-*.jpg`)을 줄이기만 했고, 가로세로 비율을 그대로 둡니다. 표지를 바꾸면 같은 이름으로 다시 줄여 넣고 `node build-blog.mjs`를 실행하세요.
