-- speakers 스키마 전용 최소 권한 접속 역할. 비밀번호는 저장소에 두지 않고 운영 DB에서 따로 설정한다.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'speakers_app') then
    create role speakers_app login noinherit nobypassrls;
  end if;
end $$;

create table if not exists speakers.contact_attachments (
  path text primary key,
  mime text not null,
  bytes integer not null check (bytes > 0 and bytes <= 3145728),
  data bytea not null,
  created_at timestamptz not null default now()
);
alter table speakers.contact_attachments enable row level security;
alter table speakers.contact_attachments force row level security;
create policy contact_attachments_deny_clients on speakers.contact_attachments as restrictive for all to anon, authenticated using (false) with check (false);
revoke all on table speakers.contact_attachments from public, anon, authenticated;
grant select, insert, update, delete on table speakers.contact_attachments to service_role;

grant usage on schema speakers to speakers_app;
grant select, insert, update, delete on table speakers.blog_posts, speakers.contact_inquiries, speakers.admin_sessions, speakers.admin_audit_logs, speakers.admin_rate_limits, speakers.contact_attachments to speakers_app;
grant select on table speakers.blog_posts_public to speakers_app;
grant execute on function speakers.rate_limit_peek(text, integer), speakers.rate_limit_hit(text, integer) to speakers_app;

create policy blog_posts_app on speakers.blog_posts for all to speakers_app using (true) with check (true);
create policy contact_inquiries_app on speakers.contact_inquiries for all to speakers_app using (true) with check (true);
create policy admin_sessions_app on speakers.admin_sessions for all to speakers_app using (true) with check (true);
create policy admin_audit_logs_app on speakers.admin_audit_logs for all to speakers_app using (true) with check (true);
create policy admin_rate_limits_app on speakers.admin_rate_limits for all to speakers_app using (true) with check (true);
create policy contact_attachments_app on speakers.contact_attachments for all to speakers_app using (true) with check (true);
