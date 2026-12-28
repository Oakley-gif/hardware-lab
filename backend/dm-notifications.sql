-- Run after setup.sql. Leave hw_dm out of the exposed Data API schemas.
begin;
create schema if not exists hw_dm;
revoke all on schema hw_dm from public, anon, authenticated;
grant usage on schema hw_dm to authenticated;

create table if not exists hw_dm.installation (
 singleton boolean primary key default true check (singleton),
 initial_max_id bigint not null check (initial_max_id >= 0)
);
alter table hw_dm.installation enable row level security;
revoke all on hw_dm.installation from public, anon, authenticated;

-- Default replica identity exposes just a random, opaque key on cascade DELETE.
-- Never put the conversation participants in the primary key or use FULL.
create table if not exists public.dm_reads (
 id uuid primary key default gen_random_uuid(),
 recipient_id uuid not null references public.profiles(id) on delete cascade,
 peer_id uuid not null references public.profiles(id) on delete cascade,
 last_read_id bigint not null check (last_read_id > 0),
 unique (recipient_id,peer_id),
 check (recipient_id <> peer_id)
);
create index if not exists hw_dm_reads_peer on public.dm_reads(peer_id);
alter table public.dm_reads enable row level security;
revoke all on public.dm_reads from public, anon, authenticated;
grant select on public.dm_reads to authenticated;
do $$
begin
 if not exists (select 1 from pg_policies where schemaname='public'
                and tablename='dm_reads' and policyname='hw_dm_owner') then
   create policy hw_dm_owner on public.dm_reads for select to authenticated
    using (recipient_id=(select hw_private.member_id()));
 end if;
end $$;

create or replace function hw_dm.unread(expected_user uuid)
returns table(peer_id uuid,unread_count bigint,latest_id bigint)
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=hw_private.member_id();
begin
 if actor is null or actor is distinct from expected_user then raise exception 'owner_mismatch'; end if;
 return query
   select m.user_id,count(*),max(m.id)
   from public.messages m
   cross join hw_dm.installation i
   left join public.dm_reads r on r.recipient_id=m.recipient_id and r.peer_id=m.user_id
   where m.room='dm' and m.recipient_id=actor and not m.deleted
     and m.id>i.initial_max_id and m.id>coalesce(r.last_read_id,0)
   group by m.user_id order by max(m.id) desc;
end $$;
create or replace function public.dm_unread(expected_user uuid)
returns table(peer_id uuid,unread_count bigint,latest_id bigint)
language sql stable security invoker set search_path='' as $$
 select * from hw_dm.unread(expected_user)
$$;

create or replace function hw_dm.mark_read(expected_user uuid,peer uuid,through_id bigint)
returns bigint language plpgsql security definer set search_path='' as $$
declare actor uuid:=hw_private.member_id(); cursor_id bigint;
begin
 if actor is null or actor is distinct from expected_user then raise exception 'owner_mismatch'; end if;
 -- Accept only the exact incoming, undeleted message in this conversation.
 perform 1 from public.messages m
  where m.id=through_id and m.recipient_id=actor and m.user_id=peer
    and m.room='dm' and not m.deleted for share;
 if not found then raise exception 'invalid_message'; end if;
 -- Older tabs can acknowledge an earlier ID without moving the cursor back
 -- or publishing a redundant update to the caller's other devices.
 insert into public.dm_reads as r(recipient_id,peer_id,last_read_id)
 values(actor,peer,through_id)
 on conflict(recipient_id,peer_id) do update set last_read_id=excluded.last_read_id
   where r.last_read_id<excluded.last_read_id
 returning r.last_read_id into cursor_id;
 if not found then
   select last_read_id into cursor_id from public.dm_reads
    where recipient_id=actor and peer_id=peer;
 end if;
 return cursor_id;
end $$;
create or replace function public.mark_dm_read(expected_user uuid,peer uuid,through_id bigint)
returns bigint language sql security invoker set search_path='' as $$
 select hw_dm.mark_read(expected_user,peer,through_id)
$$;

revoke all on function hw_dm.unread(uuid),hw_dm.mark_read(uuid,uuid,bigint),
 public.dm_unread(uuid),public.mark_dm_read(uuid,uuid,bigint) from public, anon, authenticated;
grant execute on function hw_dm.unread(uuid),hw_dm.mark_read(uuid,uuid,bigint),
 public.dm_unread(uuid),public.mark_dm_read(uuid,uuid,bigint) to authenticated;

do $$
begin
 if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime'
                and schemaname='public' and tablename='dm_reads') then
   alter publication supabase_realtime add table public.dm_reads;
 end if;
 -- Only the first installation takes a short write barrier so pending
 -- message inserts complete before the historical cutoff is captured.
 if not exists(select 1 from hw_dm.installation) then
   lock table public.messages in share mode;
   insert into hw_dm.installation(initial_max_id) select coalesce(max(id),0)
    from public.messages on conflict(singleton) do nothing;
 end if;
end $$;
notify pgrst,'reload schema';
commit;
select 'hardware-lab dm notifications ready' as status;
