<!-- liar-atlas-schema: v1.0 -->
# Project Plan: spbk.kr 기술블로그 공개 화면 등록일 숨김 (SPBK-HIDE-DATE)

## 1. GOAL

### [G-01] 공개 기술블로그 화면에서 게시물 등록일 미노출
- **Success Metric**: /blog, /blog/series/:book, /blog/:slug, 책 상세 연재 목록, 검색 결과에 게시물 날짜 표시 0건
- **Priority**: `critical`

### [G-02] 관리자 날짜 표시와 예약 발행, SEO 메타 유지
- **Success Metric**: 관리자 날짜 3종과 JSON-LD datePublished 유지, 기존 검사 전체 통과
- **Priority**: `critical`

## 2. ROADMAP

### [P-01] Phase 1: 공개 렌더링 수정 (`v0.2.1`)
- **Linked Goals**: `G-01`
- **Target Tasks**: `T-001`, `T-002`

### [P-02] Phase 2: 회귀 테스트 (`v0.2.1`)
- **Linked Goals**: `G-01`, `G-02`
- **Target Tasks**: `T-003`

## 3. WORKFLOW

### [W-01] Stage 1: 공개 렌더링 수정
- **Order**: `1`

### [W-02] Stage 2: 테스트와 빌드
- **Order**: `2`

## 4. TASK

### - [ ] [T-001] 블로그 목록·상세·책 연재 목록에서 등록일 표시 제거
- **@goal**: `G-01`
- **@phase**: `P-01`
- **@stage**: `W-01`
- **@artifacts**:
  - `blog-src/engine.mjs`
- **@symbols**:
  - `blog-src/engine.mjs#postList`
- **@tests**:
  - `test/hide-date.test.mjs`
- **Acceptance Criteria**:
  - `[AC-001-1]` **ast_symbol**: `blog-src/engine.mjs#postList` 가 구현되어 있어야 함
  - `[AC-001-2]` **file_exists**: `blog/index.html` 파일이 있어야 함
  - `[AC-001-3]` **test_pass**: `test/hide-date.test.mjs` 가 정적 블로그 목록, 연재 목록, 글 상세(도서·연구실), 책 상세 연재 목록에 게시물 날짜가 없음을 검사하고 통과해야 함

### - [ ] [T-002] 사이트 검색 결과에서 등록일 표시 제거
- **@goal**: `G-01`
- **@phase**: `P-01`
- **@stage**: `W-01`
- **@artifacts**:
  - `site-search.js`
- **@tests**:
  - `test/hide-date.test.mjs`
- **Acceptance Criteria**:
  - `[AC-002-1]` **file_exists**: `site-search.js` 파일이 있어야 함
  - `[AC-002-2]` **test_pass**: `test/hide-date.test.mjs` 가 검색 결과 렌더링에 time 요소가 없음을 검사하고 통과해야 함

### - [ ] [T-003] 관리자 날짜 표시와 SEO 메타 유지 회귀 테스트
- **@goal**: `G-02`
- **@phase**: `P-02`
- **@stage**: `W-02`
- **@artifacts**:
  - `test/hide-date.test.mjs`
- **@tests**:
  - `test/hide-date.test.mjs`
  - `test/admin-boards.test.mjs`
- **Acceptance Criteria**:
  - `[AC-003-1]` **file_exists**: `test/hide-date.test.mjs` 파일이 있어야 함
  - `[AC-003-2]` **test_pass**: `test/hide-date.test.mjs` 가 관리자 날짜 3종과 JSON-LD datePublished 유지를 검사하고 통과해야 함
  - `[AC-003-3]` **test_pass**: `test/admin-boards.test.mjs` 테스트가 skip 없이 통과해야 함
