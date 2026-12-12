-- spbk.kr 관리자 고도화: 도서(연재) 관리 테이블.
-- carrot-office 프로젝트의 speakers 스키마만 바꾼다. public, kms 스키마는 건드리지 않는다.
-- 접근은 speakers_app(최소 권한 역할)만 허용하고 anon, authenticated 는 막는다.

create table if not exists speakers.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 40),
  kind text not null default 'book' check (kind in ('book', 'lab')),
  title text not null check (length(title) between 1 and 120),
  subtitle text not null default '' check (length(subtitle) <= 200),
  series_title text not null default '' check (length(series_title) <= 120),
  intro text not null default '' check (length(intro) <= 1000),
  isbn text not null default '' check (isbn ~ '^([0-9]{10}|[0-9]{13})?$'),
  cover text not null default '' check (length(cover) <= 240),
  lecture_url text not null default '' check (lecture_url = '' or lecture_url ~ '^https://'),
  lecture_label text not null default '' check (length(lecture_label) <= 120),
  sort_order integer not null default 100 check (sort_order between 0 and 9999),
  status text not null default 'active' check (status in ('active', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists books_touch on speakers.books;
create trigger books_touch
before update on speakers.books
for each row execute function speakers.touch_updated_at();

insert into speakers.books (slug, kind, title, subtitle, series_title, intro, isbn, cover, lecture_url, lecture_label, sort_order) values
  ('ai-service-planning', 'book', 'AI 서비스 기획', '기획자에서 AI 기획자로 — 실무로 익히는 AI 서비스 기획', 'AI 서비스 기획 연재', '', '9791122365108', '/assets/cover-ai-service-planning.jpg', 'https://www.youtube.com/playlist?list=PLT1SUMny2tbw', 'AI 서비스 기획 한국어 강의 재생목록', 10),
  ('against-the-odds', 'book', '세상이 안 된다고 한 사람들', '안 된다는 말을 들은 날, 다음 행동을 고르는 법', '세상이 안 된다고 한 사람들 연재', '', '9791122365122', '/assets/cover-built-anyway.jpg', 'https://www.youtube.com/playlist?list=PLZFtdgVr4CfQ', '세상이 안 된다고 한 사람들 한국어 강의 재생목록', 20),
  ('vlam', 'book', 'VLAM 서비스 구축', '보는 AI에서 행동하는 서비스까지', 'VLAM 서비스 구축 연재', '', '', '/assets/cover-vlam.jpg', 'https://www.youtube.com/@PMLife-e5e', '당근대장 AIUX Life 채널 (동영상 강의 연재 예정)', 30),
  ('aiux', 'book', 'AIUX', 'AI에게 일을 맡기는 경험을 설계하다', 'AIUX 연재', '', '', '/assets/cover-aiux.jpg', 'https://www.youtube.com/@PMLife-e5e', '당근대장 AIUX Life 채널 (동영상 강의 연재 예정)', 40),
  ('carrotcap-lab', 'lab', '당근대장 연구실', '', '당근대장 연구실', '당근대장 연구실은 저자 정재용이 직접 만든 오픈소스 도구와 AI 에이전트 실험을 소스 링크와 함께 공유하는 연구 연재입니다. 새 연구가 나올 때마다 글이 이어서 추가됩니다.', '', '', 'https://blog.naver.com/carrotcap', '네이버 블로그 carrotcap (연구 원문)', 90)
on conflict (slug) do nothing;

-- 글은 등록된 도서에만 연결된다. 도서 슬러그를 바꾸면 글도 따라 바뀌고, 글이 남은 도서는 지울 수 없다.
alter table speakers.blog_posts drop constraint if exists blog_posts_book_fk;
alter table speakers.blog_posts
  add constraint blog_posts_book_fk foreign key (book) references speakers.books (slug)
  on update cascade on delete restrict;
create index if not exists blog_posts_book_idx on speakers.blog_posts (book);

alter table speakers.books enable row level security;
alter table speakers.books force row level security;

revoke all on table speakers.books from public, anon, authenticated;
drop policy if exists books_deny_clients on speakers.books;
create policy books_deny_clients on speakers.books as restrictive for all to anon, authenticated using (false) with check (false);

grant select, insert, update, delete on table speakers.books to speakers_app;
drop policy if exists books_app on speakers.books;
create policy books_app on speakers.books for all to speakers_app using (true) with check (true);
