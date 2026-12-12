'use strict';
// speakers.books 시드와 같은 값. DB 없이 돌리는 로컬 메모리 저장소와 테스트가 쓴다.
// 운영 값은 supabase/migrations/20261212150000_speakers_books.sql 시드와 관리자 화면이 기준이다.
module.exports = [
  {slug: 'ai-service-planning', kind: 'book', title: 'AI 서비스 기획', subtitle: '기획자에서 AI 기획자로 — 실무로 익히는 AI 서비스 기획', series_title: 'AI 서비스 기획 연재', intro: '', isbn: '9791122365108', cover: '/assets/cover-ai-service-planning.jpg', lecture_url: 'https://www.youtube.com/playlist?list=PLT1SUMny2tbw', lecture_label: 'AI 서비스 기획 한국어 강의 재생목록', sort_order: 10, status: 'active'},
  {slug: 'against-the-odds', kind: 'book', title: '세상이 안 된다고 한 사람들', subtitle: '안 된다는 말을 들은 날, 다음 행동을 고르는 법', series_title: '세상이 안 된다고 한 사람들 연재', intro: '', isbn: '9791122365122', cover: '/assets/cover-built-anyway.jpg', lecture_url: 'https://www.youtube.com/playlist?list=PLZFtdgVr4CfQ', lecture_label: '세상이 안 된다고 한 사람들 한국어 강의 재생목록', sort_order: 20, status: 'active'},
  {slug: 'vlam', kind: 'book', title: 'VLAM 서비스 구축', subtitle: '보는 AI에서 행동하는 서비스까지', series_title: 'VLAM 서비스 구축 연재', intro: '', isbn: '', cover: '/assets/cover-vlam.jpg', lecture_url: 'https://www.youtube.com/@PMLife-e5e', lecture_label: '당근대장 AIUX Life 채널 (동영상 강의 연재 예정)', sort_order: 30, status: 'active'},
  {slug: 'aiux', kind: 'book', title: 'AIUX', subtitle: 'AI에게 일을 맡기는 경험을 설계하다', series_title: 'AIUX 연재', intro: '', isbn: '', cover: '/assets/cover-aiux.jpg', lecture_url: 'https://www.youtube.com/@PMLife-e5e', lecture_label: '당근대장 AIUX Life 채널 (동영상 강의 연재 예정)', sort_order: 40, status: 'active'},
  {slug: 'carrotcap-lab', kind: 'lab', title: '당근대장 연구실', subtitle: '', series_title: '당근대장 연구실', intro: '당근대장 연구실은 저자 정재용이 직접 만든 오픈소스 도구와 AI 에이전트 실험을 소스 링크와 함께 공유하는 연구 연재입니다. 새 연구가 나올 때마다 글이 이어서 추가됩니다.', isbn: '', cover: '', lecture_url: 'https://blog.naver.com/carrotcap', lecture_label: '네이버 블로그 carrotcap (연구 원문)', sort_order: 90, status: 'active'}
];
