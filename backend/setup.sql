-- Hardware Lab, Supabase Postgres. Run as postgres in the SQL Editor.
-- Only public tables and invoker RPCs are exposed. Do not expose hw_private.
begin;
create schema if not exists hw_private;
revoke all on schema hw_private from public, anon, authenticated;
grant usage on schema hw_private to authenticated;
grant usage on schema public to authenticated;

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 nickname text not null check(char_length(btrim(nickname)) between 1 and 24 and nickname !~ '[[:cntrl:]]'),
 avatar smallint not null default 0 check(avatar between 0 and 7),
 muted_until timestamptz
);
create table if not exists hw_private.moderators (
 user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.study_progress (
 user_id uuid primary key references auth.users(id) on delete cascade,
 data jsonb not null check(jsonb_typeof(data)='object'),
 version integer not null check(version>0),
 updated_at timestamptz not null default now()
);

-- Sender and recipient are immutable. Avoid ON DELETE CASCADE on published
-- messages because realtime hard deletes cannot enforce the old row's RLS.
create table if not exists public.messages (
 id bigint generated always as identity primary key,
 user_id uuid not null default auth.uid(),
 room text not null check(room in ('lobby','dm') or room ~ '^lesson:([1-9]|[1-7][0-9]|8[0-8])$'),
 recipient_id uuid,
 body text not null,
 reply_to bigint,
 created_at timestamptz not null default clock_timestamp(),
 deleted boolean not null default false,
 check((room='dm')=(recipient_id is not null)),
 check(recipient_id is null or recipient_id<>user_id),
 check((deleted and body='') or (not deleted and char_length(body) between 1 and 1000 and body ~ '[^[:space:]]'))
);
create table if not exists public.reports (
 id bigint generated always as identity primary key,
 reporter_id uuid not null default auth.uid(),
 message_id bigint not null,
 reported_user_id uuid not null,
 reason text not null check(char_length(reason) between 1 and 300 and reason ~ '[^[:space:]]'),
 created_at timestamptz not null default clock_timestamp(),
 resolved boolean not null default false,
 unique(reporter_id,message_id)
);
create index if not exists hw_room_recent on public.messages(room,id desc);
create index if not exists hw_sender_time on public.messages(user_id,created_at desc);
create index if not exists hw_recipient_time on public.messages(recipient_id,created_at desc) where room='dm';
create index if not exists hw_dm_ab on public.messages(user_id,recipient_id,id desc) where room='dm';
create index if not exists hw_reports_time on public.reports(reporter_id,created_at desc);
create index if not exists hw_reports_open on public.reports(id desc) where not resolved;
alter table hw_private.moderators enable row level security;
alter table public.profiles enable row level security;
alter table public.study_progress enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;
revoke all on hw_private.moderators, public.profiles, public.study_progress, public.messages, public.reports from public, anon, authenticated;
revoke all on sequence public.messages_id_seq, public.reports_id_seq from public, anon, authenticated;
grant select on public.profiles, public.messages, public.study_progress, public.reports to authenticated;
grant update(nickname,avatar) on public.profiles to authenticated;
grant insert(user_id,room,recipient_id,body,reply_to) on public.messages to authenticated;
grant insert(reporter_id,message_id,reason), update(resolved) on public.reports to authenticated;

-- A Supabase anonymous session also has role authenticated. Disallow it.
create or replace function hw_private.member_id() returns uuid
language sql stable security invoker set search_path='' as $$
 select case when coalesce(auth.jwt()->>'is_anonymous','false')='false' then auth.uid() end
$$;
-- The site owner is authenticated by the provider's immutable GitHub ID,
-- not by an editable profile, email, JWT user metadata, or signup order.
-- This helper is private and is only invoked inside the definer functions.
create or replace function hw_private.has_mod_role(uid uuid) returns boolean
language sql stable security invoker set search_path='' as $$
 select exists(select 1 from auth.identities i
                where i.provider='github' and i.provider_id='217693239' and i.user_id=uid)
     or exists(select 1 from hw_private.moderators m where m.user_id=uid)
$$;
create or replace function hw_private.mod_check() returns boolean
language sql stable security definer set search_path='' as $$
 select hw_private.has_mod_role(hw_private.member_id())
$$;
create or replace function public.is_moderator() returns boolean
language sql stable security invoker set search_path='' as $$
 select hw_private.mod_check()
$$;

create or replace function hw_private.new_profile() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(new.is_anonymous,false) then
   insert into public.profiles(id,nickname) values(new.id,'学员'||left(new.id::text,8))
   on conflict(id) do nothing;
 end if;
 return new;
end $$;
drop trigger if exists hw_profile on auth.users;
create trigger hw_profile after insert or update of is_anonymous on auth.users
for each row execute function hw_private.new_profile();
insert into public.profiles(id,nickname)
 select id,'学员'||left(id::text,8) from auth.users where not coalesce(is_anonymous,false)
on conflict(id) do nothing;

create or replace function hw_private.clear_user_messages() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 update public.messages set deleted=true,body=''
 where not deleted and (user_id=old.id or recipient_id=old.id);
 delete from public.reports where reporter_id=old.id;
 return old;
end $$;
drop trigger if exists hw_clear on auth.users;
create trigger hw_clear before delete on auth.users
 for each row execute function hw_private.clear_user_messages();

drop policy if exists hw_read_profiles on public.profiles;
create policy hw_read_profiles on public.profiles for select to authenticated
 using ((select hw_private.member_id()) is not null);
drop policy if exists hw_update_self on public.profiles;
create policy hw_update_self on public.profiles for update to authenticated
 using (id=(select hw_private.member_id())) with check(id=(select hw_private.member_id()));
drop policy if exists hw_read_self on public.study_progress;
create policy hw_read_self on public.study_progress for select to authenticated
 using (user_id=(select hw_private.member_id()));
drop policy if exists hw_room_read on public.messages;
create policy hw_room_read on public.messages for select to authenticated
 using ((select hw_private.member_id()) is not null and
   (room<>'dm' or user_id=(select hw_private.member_id()) or recipient_id=(select hw_private.member_id())
     or ((select public.is_moderator()) and id in (select message_id from public.reports))));
drop policy if exists hw_room_send on public.messages;
create policy hw_room_send on public.messages for insert to authenticated
 with check(user_id=(select hw_private.member_id()) and not deleted);
drop policy if exists hw_file_report on public.reports;
create policy hw_file_report on public.reports for insert to authenticated
 with check(reporter_id=(select hw_private.member_id()) and not resolved);
drop policy if exists hw_read_reports on public.reports;
create policy hw_read_reports on public.reports for select to authenticated
 using((select public.is_moderator()));
drop policy if exists hw_resolve_reports on public.reports;
create policy hw_resolve_reports on public.reports for update to authenticated
 using((select public.is_moderator())) with check((select public.is_moderator()));

-- Serialize each sender's inserts. Check message visibility inside triggers
-- before looking up a reply or report target, including the DM peer.
create or replace function hw_private.before_send() returns trigger
language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=hw_private.member_id();
 expiry timestamptz;
 stamp timestamptz;
begin
 if actor is null or actor is distinct from new.user_id then raise exception 'not_allowed'; end if;
 select muted_until into expiry from public.profiles where id=actor for update;
 if not found then raise exception 'not_allowed'; end if;
 stamp:=clock_timestamp();
 if expiry>stamp then raise exception 'muted'; end if;
 if exists(select 1 from public.messages where user_id=actor and created_at>stamp-interval '1 second')
   or (select count(*) from public.messages where user_id=actor and created_at>stamp-interval '1 minute')>=30
 then raise exception 'rate_limited'; end if;
 if new.room='dm' and not exists(select 1 from public.profiles where id=new.recipient_id and id<>actor)
 then raise exception 'invalid_recipient'; end if;
 if new.reply_to is not null and not exists(
   select 1 from public.messages m where m.id=new.reply_to and not m.deleted and m.room=new.room
   and (m.room<>'dm' or (m.user_id=actor and m.recipient_id=new.recipient_id)
                     or (m.recipient_id=actor and m.user_id=new.recipient_id)))
 then raise exception 'invalid_reply'; end if;
 new.created_at:=stamp;
 new.body:=btrim(new.body);
 return new;
end $$;
drop trigger if exists hw_message_guard on public.messages;
create trigger hw_message_guard before insert on public.messages
 for each row execute function hw_private.before_send();
create or replace function hw_private.before_report() returns trigger
language plpgsql security definer set search_path='' as $$
declare actor uuid:=hw_private.member_id();
begin
 if actor is null or actor is distinct from new.reporter_id then raise exception 'not_allowed'; end if;
 perform 1 from public.profiles where id=actor for update;
 if not found then raise exception 'not_allowed'; end if;
 if (select count(*) from public.reports where reporter_id=actor and created_at>now()-interval '1 minute')>=5
 then raise exception 'rate_limited'; end if;
 select m.user_id into new.reported_user_id from public.messages m
 where m.id=new.message_id and not m.deleted and m.user_id<>actor and (m.room<>'dm' or m.recipient_id=actor);
 if not found then raise exception 'invalid_report'; end if;
 return new;
end $$;
drop trigger if exists hw_report_guard on public.reports;
create trigger hw_report_guard before insert on public.reports
 for each row execute function hw_private.before_report();

create or replace function hw_private.remove_msg(mid bigint) returns void
language plpgsql security definer set search_path='' as $$
declare actor uuid:=hw_private.member_id();
begin
 if actor is null then raise exception 'not_allowed'; end if;
 update public.messages set deleted=true,body='' where id=mid and
  (user_id=actor or (hw_private.mod_check() and (room<>'dm' or exists(
    select 1 from public.reports where message_id=mid))));
 if not found then raise exception 'not_allowed'; end if;
end $$;
create or replace function public.remove_message(message_id bigint) returns void
language sql security invoker set search_path='' as $$
 select hw_private.remove_msg(message_id)
$$;
create or replace function hw_private.set_mute(target uuid,h integer) returns void
language plpgsql security definer set search_path='' as $$
begin
 if not hw_private.mod_check() or coalesce(h,-1) not between 0 and 720 then raise exception 'not_allowed'; end if;
 update public.profiles set muted_until=case when h>0 then now()+make_interval(hours=>h) end
 where id=target and not hw_private.has_mod_role(target);
 if not found then raise exception 'not_allowed'; end if;
end $$;
create or replace function public.mute_user(target_id uuid,hours integer) returns void
language sql security invoker set search_path='' as $$
 select hw_private.set_mute(target_id,hours)
$$;
create or replace function public.recent_chats()
returns table(peer_id uuid,last_at timestamptz)
language sql stable security invoker set search_path='' as $$
 select case when user_id=(select auth.uid()) then recipient_id else user_id end,max(created_at)
 from public.messages where room='dm' and not deleted and
 (user_id=(select auth.uid()) or recipient_id=(select auth.uid()))
 group by 1 order by 2 desc limit 30
$$;

-- Optimistic concurrency. The explicit owner guards tab/session switches.
create or replace function hw_private.store_progress(doc jsonb,expected integer) returns integer
language plpgsql security definer set search_path='' as $$
declare actor uuid:=hw_private.member_id(); fresh integer;
begin
 if actor is null or (doc->>'_owner') is distinct from actor::text then raise exception 'owner_mismatch'; end if;
 if octet_length(doc::text)>2097152 then raise exception 'payload_too_large'; end if;
 if expected=0 then
   insert into public.study_progress(user_id,data,version) values(actor,doc-'_owner',1)
   on conflict(user_id) do nothing returning version into fresh;
 elsif expected>0 then
   update public.study_progress set data=doc-'_owner',version=version+1,updated_at=now()
   where user_id=actor and version=expected returning version into fresh;
 end if;
 return coalesce(fresh,-1);
end $$;
create or replace function public.save_progress(payload jsonb,expected_version integer) returns integer
language sql security invoker set search_path='' as $$
 select hw_private.store_progress(payload,expected_version)
$$;

revoke all on all functions in schema hw_private from public,anon,authenticated;
grant execute on function hw_private.member_id(),hw_private.mod_check(),
 hw_private.remove_msg(bigint),hw_private.set_mute(uuid,integer),hw_private.store_progress(jsonb,integer)
 to authenticated;
revoke all on function public.is_moderator(),public.recent_chats(),public.remove_message(bigint),
 public.mute_user(uuid,integer),public.save_progress(jsonb,integer) from public,anon,authenticated;
grant execute on function public.is_moderator(),public.recent_chats(),public.remove_message(bigint),
 public.mute_user(uuid,integer),public.save_progress(jsonb,integer) to authenticated;

do $$
begin
 if not exists(select 1 from pg_publication where pubname='supabase_realtime') then
    create publication supabase_realtime;
 end if;
 if not exists(select 1 from pg_publication_tables
   where pubname='supabase_realtime' and schemaname='public' and tablename='messages') then
   alter publication supabase_realtime add table public.messages;
 end if;
end $$;
notify pgrst,'reload schema';
commit;
select 'hardware-lab schema ready' as status;
