<!-- liar-atlas-schema: v1.0 -->
# Project Plan: spbk.kr 관리자 고도화 (SPBK-ADMIN-V2)

## 1. GOAL

### [G-01] 도서 관리, 게시판 분리, 날짜 표시를 갖춘 관리자
- **Success Metric**: 도서·게시글 등록/수정/삭제와 날짜 3종 표시 테스트 100% 통과, 운영 E2E 통과
- **Priority**: `critical`

### [G-02] 보안과 무결성 유지
- **Success Metric**: 401/403·숨김 게이트 회귀 테스트 통과, speakers 스키마만 변경
- **Priority**: `critical`

## 2. ROADMAP

### [P-01] Phase 1: DB와 API (`v0.2.0`)
- **Linked Goals**: `G-01`, `G-02`
- **Target Tasks**: `T-001`, `T-002`, `T-003`

### [P-02] Phase 2: 화면과 공개 연동 (`v0.2.0`)
- **Linked Goals**: `G-01`
- **Target Tasks**: `T-004`, `T-005`, `T-006`

## 3. WORKFLOW

### [W-01] Stage 1: 마이그레이션 -> 스토어 -> API
- **Order**: `1`

### [W-02] Stage 2: 관리자 화면 -> 공개 사이트 -> 회귀 검증
- **Order**: `2`

## 4. TASK

### - [x] [T-001] speakers.books 테이블 마이그레이션
- **@goal**: `G-02`
- **@phase**: `P-01`
- **@stage**: `W-01`
- **@artifacts**:
  - `supabase/migrations/20261212150000_speakers_books.sql`
- **@tests**:
  - `test/books-migration.test.mjs`
- **Acceptance Criteria**:
  - `[AC-001-1]` **file_exists**: `supabase/migrations/20261212150000_speakers_books.sql` 파일이 있어야 함
  - `[AC-001-2]` **test_pass**: `test/books-migration.test.mjs` 가 FORCE RLS, deny 정책, speakers_app 권한, 글 FK, public·kms 무변경을 검사하고 통과해야 함

### - [x] [T-002] 도서 입력 검증과 저장소
- **@goal**: `G-01`
- **@phase**: `P-01`
- **@stage**: `W-01`
- **@artifacts**:
  - `lib/book-input.js`
  - `lib/store.js`
- **@symbols**:
  - `lib/book-input.js#normalizeBook`
  - `lib/store.js#listBooks`
  - `lib/store.js#insertBook`
  - `lib/store.js#updateBook`
  - `lib/store.js#deleteBook`
- **@tests**:
  - `test/admin-books.test.mjs`
- **Acceptance Criteria**:
  - `[AC-002-1]` **file_exists**: `lib/book-input.js` 파일이 있어야 함
  - `[AC-002-2]` **ast_symbol**: `lib/book-input.js#normalizeBook` 함수가 구현되어야 함
  - `[AC-002-3]` **ast_symbol**: `lib/store.js#deleteBook` 메서드가 구현되어야 함
  - `[AC-002-4]` **test_pass**: `test/admin-books.test.mjs` 테스트가 skip 없이 통과해야 함

### - [x] [T-003] 도서 CRUD API와 게시판 필터·날짜 응답
- **@goal**: `G-01`
- **@phase**: `P-01`
- **@stage**: `W-01`
- **@artifacts**:
  - `lib/admin-books.js`
  - `lib/admin-boards.js`
- **@symbols**:
  - `lib/admin-books.js#handleBooksRoute`
  - `lib/admin-boards.js#filterPostsByBoard`
  - `lib/admin-boards.js#presentDates`
- **@tests**:
  - `test/admin-books.test.mjs`
  - `test/admin-boards.test.mjs`
- **Acceptance Criteria**:
  - `[AC-003-1]` **ast_symbol**: `lib/admin-books.js#handleBooksRoute` 함수가 구현되어야 함
  - `[AC-003-2]` **ast_symbol**: `lib/admin-boards.js#filterPostsByBoard` 함수가 구현되어야 함
  - `[AC-003-3]` **ast_symbol**: `lib/admin-boards.js#presentDates` 함수가 구현되어야 함
  - `[AC-003-4]` **test_pass**: `test/admin-boards.test.mjs` 가 도서별·연구실·전체 게시판, 글 등록·수정·삭제, 생성일·수정일·공개 예정일 응답을 검사하고 통과해야 함

### - [x] [T-004] 관리자 화면: 도서 탭, 게시판 분리, 날짜 표시
- **@goal**: `G-01`
- **@phase**: `P-02`
- **@stage**: `W-02`
- **@artifacts**:
  - `admin/admin.js`
  - `admin/index.html`
- **@symbols**:
  - `admin/admin.js#loadBooks`
  - `admin/admin.js#renderBoards`
  - `admin/admin.js#dateLines`
- **@tests**:
  - `test/admin-ui.test.mjs`
- **Acceptance Criteria**:
  - `[AC-004-1]` **ast_symbol**: `admin/admin.js#loadBooks` 함수가 구현되어야 함
  - `[AC-004-2]` **ast_symbol**: `admin/admin.js#renderBoards` 함수가 구현되어야 함
  - `[AC-004-3]` **ast_symbol**: `admin/admin.js#dateLines` 함수가 구현되어야 함
  - `[AC-004-4]` **test_pass**: `test/admin-ui.test.mjs` 테스트가 skip 없이 통과해야 함

### - [x] [T-005] 공개 사이트가 DB 도서를 연재 목록과 필터에 사용
- **@goal**: `G-01`
- **@phase**: `P-02`
- **@stage**: `W-02`
- **@artifacts**:
  - `lib/public-blog.js`
  - `blog-src/engine.mjs`
- **@symbols**:
  - `lib/public-blog.js#loadVisibleBooks`
  - `blog-src/engine.mjs#applyDbBooks`
- **@tests**:
  - `test/public-books.test.mjs`
- **Acceptance Criteria**:
  - `[AC-005-1]` **ast_symbol**: `lib/public-blog.js#loadVisibleBooks` 함수가 구현되어야 함
  - `[AC-005-2]` **ast_symbol**: `blog-src/engine.mjs#applyDbBooks` 함수가 구현되어야 함
  - `[AC-005-3]` **test_pass**: `test/public-books.test.mjs` 테스트가 skip 없이 통과해야 함

### - [x] [T-006] 보안 회귀 테스트
- **@goal**: `G-02`
- **@phase**: `P-02`
- **@stage**: `W-02`
- **@artifacts**:
  - `test/admin-security.test.mjs`
- **@tests**:
  - `test/admin-security.test.mjs`
- **Acceptance Criteria**:
  - `[AC-006-1]` **test_pass**: `test/admin-security.test.mjs` 테스트가 skip 없이 통과해야 함

### - [x] [T-007] 공개 페이지를 깨뜨리는 불완전한 글 저장 차단
- **@goal**: `G-02`
- **@phase**: `P-02`
- **@stage**: `W-02`
- **@artifacts**:
  - `lib/post-input.js`
- **@symbols**:
  - `lib/post-input.js#takeawayOk`
  - `lib/post-input.js#labMetaOk`
- **@tests**:
  - `test/post-input.test.mjs`
- **Acceptance Criteria**:
  - `[AC-007-1]` **ast_symbol**: `lib/post-input.js#takeawayOk` 함수가 구현되어야 함
  - `[AC-007-2]` **ast_symbol**: `lib/post-input.js#labMetaOk` 함수가 구현되어야 함
  - `[AC-007-3]` **test_pass**: `test/post-input.test.mjs` 가 기존 글 전체 통과와 불완전 문서 거부를 검사하고 통과해야 함
