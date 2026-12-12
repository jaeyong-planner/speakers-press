-- Speakers Press admin: posts, inquiries, sessions, audit, rate limits.
-- anon / authenticated 는 기본 거부. 관리 쓰기는 서비스 롤만 사용한다.

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  book text not null,
  ep integer not null check (ep > 0 and ep < 1000),
  title text not null,
  kind text not null default 'book' check (kind in ('book', 'lab')),
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published', 'archived')),
  publish_at timestamptz,
  document jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint blog_posts_schedule_chk check (status <> 'scheduled' or publish_at is not null)
);

create index blog_posts_book_ep_idx on public.blog_posts (book, ep);
create index blog_posts_status_publish_idx on public.blog_posts (status, publish_at);

create table public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  email text not null,
  message text not null,
  status text not null default 'unread' check (status in ('unread', 'read', 'replied', 'archived')),
  admin_note text not null default '',
  attachment_path text,
  attachment_name text,
  attachment_mime text,
  attachment_bytes integer,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index contact_inquiries_status_idx on public.contact_inquiries (status, created_at desc);

create table public.admin_sessions (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  csrf_token text not null,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  ip_hash text,
  user_agent text,
  created_at timestamptz not null default now()
);

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  event text not null,
  meta jsonb not null default '{}'::jsonb,
  ip_hash text,
  created_at timestamptz not null default now()
);

create table public.admin_rate_limits (
  bucket text primary key,
  window_start timestamptz not null default now(),
  count integer not null default 0
);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger blog_posts_touch
before update on public.blog_posts
for each row execute function public.touch_updated_at();

-- 공개 조회는 이 뷰만 사용한다. 서비스 롤도 뷰의 WHERE 를 통과한다.
create view public.blog_posts_public
with (security_invoker = true) as
select id, slug, book, ep, title, kind, status, publish_at, document, updated_at
from public.blog_posts
where status = 'published'
   or (status = 'scheduled' and publish_at is not null and publish_at <= now());

create or replace function public.rate_limit_peek(p_bucket text, p_window_seconds integer)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select count from public.admin_rate_limits
    where bucket = p_bucket
      and window_start >= now() - make_interval(secs => p_window_seconds)
  ), 0);
$$;

create or replace function public.rate_limit_hit(p_bucket text, p_window_seconds integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
begin
  insert into public.admin_rate_limits as r (bucket, window_start, count)
  values (p_bucket, now(), 1)
  on conflict (bucket) do update
    set count = case
          when r.window_start < now() - make_interval(secs => p_window_seconds) then 1
          else r.count + 1
        end,
        window_start = case
          when r.window_start < now() - make_interval(secs => p_window_seconds) then now()
          else r.window_start
        end
  returning count into n;
  return n;
end;
$$;

alter table public.blog_posts enable row level security;
alter table public.contact_inquiries enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.admin_rate_limits enable row level security;

alter table public.blog_posts force row level security;
alter table public.contact_inquiries force row level security;
alter table public.admin_sessions force row level security;
alter table public.admin_audit_logs force row level security;
alter table public.admin_rate_limits force row level security;

revoke all on table public.blog_posts from public, anon, authenticated;
revoke all on table public.contact_inquiries from public, anon, authenticated;
revoke all on table public.admin_sessions from public, anon, authenticated;
revoke all on table public.admin_audit_logs from public, anon, authenticated;
revoke all on table public.admin_rate_limits from public, anon, authenticated;
revoke all on table public.blog_posts_public from public, anon, authenticated;

revoke all on function public.rate_limit_peek(text, integer) from public, anon, authenticated;
revoke all on function public.rate_limit_hit(text, integer) from public, anon, authenticated;
revoke all on function public.touch_updated_at() from public, anon, authenticated;

grant select, insert, update, delete on table public.blog_posts to service_role;
grant select, insert, update, delete on table public.contact_inquiries to service_role;
grant select, insert, update, delete on table public.admin_sessions to service_role;
grant select, insert, update, delete on table public.admin_audit_logs to service_role;
grant select, insert, update, delete on table public.admin_rate_limits to service_role;
grant select on table public.blog_posts_public to service_role;
grant execute on function public.rate_limit_peek(text, integer) to service_role;
grant execute on function public.rate_limit_hit(text, integer) to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'contact-attachments',
  'contact-attachments',
  false,
  3145728,
  array[
    'application/pdf',
    'application/x-hwp',
    'application/haansofthwp',
    'application/vnd.hancom.hwp',
    'application/vnd.hancom.hwpx',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'text/csv',
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'application/zip'
  ]::text[]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
