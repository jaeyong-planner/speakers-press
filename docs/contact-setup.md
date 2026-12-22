# 웹 문의를 구글 드라이브에 저장하는 설정

> 독립 복구 후 운영 문의는 본사이트 전용 Redis 및 비공개 Blob에 저장합니다. 아래는 과거 운영 방식입니다.

> 2026년 12월 21일: 운영 DB 중지로 공개 접수 화면은 이메일 안내로 임시 전환했습니다. 아래 서버 접수 설정은 재개 참고용으로 보존합니다. DB와 접수 기능 검증 뒤에만 공개 폼을 재활성화합니다.

웹 문의 폼(`/contact`)은 `api/contact.js`에서 입력을 검사합니다. `SPEAKERS_DB_PROJECT_REF`와 `SPEAKERS_DB_PASSWORD`(speakers 스키마 전용 최소 권한 역할 `speakers_app`)가 있으면 문의 본문은 carrot-office 안의 `speakers.contact_inquiries`에, 첨부는 RLS로 잠근 `speakers.contact_attachments` 테이블에 저장하고 `/admin` 문의 탭에서 봅니다. PostgREST 노출 스키마에 `speakers`가 있어야 합니다. 그 변수가 없을 때만 아래 Google Apps Script 웹 앱으로 넘기고, 웹 앱이 정재용 계정의 구글 드라이브 `스피커스_문의접수` 폴더에 저장합니다. 비밀 값은 저장소에 넣지 않고 Vercel 환경 변수에만 둡니다. 둘 다 없으면 폼이 "아직 저장소가 연결되지 않았다"고 알리고 메일 보내기로 안내합니다.

1. [script.new](https://script.new)에서 새 프로젝트를 만들고 `docs/google-apps-script-contact.gs` 내용을 붙여 넣습니다. 프로젝트 설정 > 스크립트 속성에 `FOLDER_ID`(스피커스_문의접수 폴더 ID)와 `SECRET`(긴 임의 문자열)을 넣습니다.
2. 배포 > 새 배포 > 유형 "웹 앱", 실행 계정 "나", 액세스 권한 "모든 사용자"로 배포하고 드라이브·메일 권한을 승인한 뒤 웹 앱 URL을 복사합니다.
3. Vercel 프로젝트 `speakers-press`의 Production 환경 변수에 `CONTACT_DRIVE_WEBHOOK_URL`(웹 앱 URL)과 `CONTACT_WEBHOOK_SECRET`(1단계의 SECRET)을 넣고 다시 배포합니다.

확인: 사이트에서 `[테스트]` 제목으로 첨부를 붙여 보내면 접수번호가 표시되고, 드라이브 폴더에 `접수번호 제목` 하위 폴더와 `문의.txt`, 첨부 파일이 생깁니다.
