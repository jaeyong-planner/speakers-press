# spbk.kr 데이터 이전 계획

project = speakers-press · occurred_at = 2026.12.23 · stage = PT-DEPLOY
source = fa3a391, README.md, lib/store.js, Supabase 프로젝트 상태, Vercel 프로젝트 연결

1. 사용자 요청에 따라 독립 복구로 변경했다. 기존 Git 전체 이력과 공개 원본을 별도 보존하고 공개 글 12개, 도서 및 연재 5개를 검증한다. 공유 DB는 읽거나 내보내지 않는다. 과거 문의, 첨부, 비공개 글과 세션은 대상에서 제외한다.
2. 전용 Upstash Redis와 비공개 Blob을 사용한다. 통역 프로젝트에는 접근하지 않는다. 책, 글, 예약, 문의와 첨부, 관리자 권한 및 제약 조건을 검증한다.
3. 격리 환경에서 오류 복귀와 재시도, 원본과 대상의 일치, Chrome 파일 및 서버 375/1440px, 기존 검사와 LiarAtlas를 통과한다.
4. 직전 배포 dpl_7mCCV9EgoTQMyVfTV5SM8maBDaPc로 복귀 가능한 상태에서만 실서비스를 전환한다. 데이터가 검증되기 전에는 문의 폼과 동적 라우팅을 열지 않는다. 결과는 docs/에 기록한다.
