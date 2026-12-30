-- Run once after setup.sql. Keep hw_rank outside the Data API's exposed schemas.
begin;
create schema if not exists hw_rank;
revoke all on schema hw_rank from public, anon, authenticated;
grant usage on schema hw_rank to authenticated;

-- An entry exists only while the learner has explicitly opted in.
create table if not exists hw_rank.entries (
 user_id uuid primary key references public.profiles(id) on delete cascade,
 courses integer not null check (courses between 0 and labs),
 labs integer not null check (labs between 0 and 96),
 solved integer not null check (solved between 0 and 6),
 project boolean not null,
 xp integer generated always as
   (courses*100 + (labs+solved)*50 + case when project then 500 else 0 end) stored
);
alter table hw_rank.entries enable row level security;
revoke all on hw_rank.entries from public, anon, authenticated;

-- Only numeric IDs matching the current syllabus count. No string casts,
-- user-supplied totals, repeated IDs, or nested arrays contribute points.
create or replace function hw_rank.ids(items jsonb, maximum integer)
returns table(id integer) language sql immutable security invoker set search_path='' as $$
 select distinct n from generate_series(1,maximum) as g(n)
 join jsonb_array_elements(case when jsonb_typeof(items)='array' then items else '[]'::jsonb end) as a(v)
 on a.v=to_jsonb(g.n)
$$;
create or replace function hw_rank.counts(doc jsonb)
returns table(courses integer,labs integer,solved integer,project boolean)
language sql immutable security invoker set search_path='' as $$
 select count(p.id)::integer, count(*)::integer,
   (select count(*)::integer from hw_rank.ids(doc->'solved',6)),
   coalesce(doc#>'{project,passed}'='true'::jsonb and doc#>'{project,score}'='12'::jsonb,false)
 from hw_rank.ids(doc->'lab',96) l left join hw_rank.ids(doc->'pass',96) p using(id)
$$;

-- Lock only this learner's profile to serialize progress writes with opt-in.
-- Skipping the calculation for nonparticipants also keeps sync inexpensive.
create or replace function hw_rank.sync_entry() returns trigger
language plpgsql security definer set search_path='' as $$
declare
 uid uuid := case when tg_op='DELETE' then old.user_id else new.user_id end;
begin
 perform 1 from public.profiles where id=uid for no key update;
 if found and exists(select 1 from hw_rank.entries where user_id=uid) then
   update hw_rank.entries set (courses,labs,solved,project) =
     (select * from hw_rank.counts(case when tg_op='DELETE' then null else new.data end))
   where user_id=uid;
 end if;
 return null;
end $$;
create or replace trigger hw_rank_sync after insert or update of data or delete on public.study_progress
for each row execute function hw_rank.sync_entry();

create or replace function hw_rank.set_visibility(visible boolean, expected_user uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare actor uuid:=hw_private.member_id();
begin
 if actor is null or actor is distinct from expected_user or visible is null then
   raise exception 'not_allowed';
 end if;
 perform 1 from public.profiles where id=actor for no key update;
 if not found then raise exception 'not_allowed'; end if;
 if visible then
   insert into hw_rank.entries(user_id,courses,labs,solved,project)
   select actor,c.* from hw_rank.counts((select data from public.study_progress where user_id=actor)) c
   on conflict (user_id) do nothing;
 else
   delete from hw_rank.entries where user_id=actor;
 end if;
 return visible;
end $$;
create or replace function public.set_leaderboard_visibility(visible boolean, expected_user uuid)
returns boolean language sql security invoker set search_path='' as $$
 select hw_rank.set_visibility(visible,expected_user)
$$;

-- Rank by one metric only; the private ID breaks page-order ties, never ranks.
-- Only the requested page and the caller's own aggregate leave the database.
create or replace function hw_rank.board(metric text, page_no integer) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=hw_private.member_id();
begin
 if actor is null or not exists(select 1 from public.profiles where id=actor) then
   raise exception 'not_allowed';
 end if;
 if metric is null or metric not in ('xp','courses','labs') then raise exception 'invalid_metric'; end if;
 return (
   with scores as (
     select e.*,case metric when 'courses' then courses when 'labs' then labs else xp end as points
     from hw_rank.entries e where xp>0
   ), ranked as materialized (
     select s.*,rank() over(order by points desc) as place,
       row_number() over(order by points desc,user_id) as position
     from scores s
   ), paging as (
     select count(*) as total,
       greatest(1,least(coalesce(page_no,1),(count(*)+19)/20)) as page
     from ranked
   ), wanted as (
     select user_id,courses,labs,solved,project,xp,place,position
     from ranked,paging where position between 20*page-19 and 20*page or user_id=actor
     union all
     select actor,c.*,courses*100+(labs+solved)*50+case when project then 500 else 0 end,null,null
     from hw_rank.counts((select data from public.study_progress where user_id=actor)) c
     where not exists(select 1 from ranked where user_id=actor)
   ), summaries as (
     select position,user_id=actor as mine,jsonb_build_object(
       'rank',place,'nickname',p.nickname,'avatar',p.avatar,'xp',xp,
       'courses',courses,'labs',labs,'solved',solved,'project',project,'mine',user_id=actor
     ) as item from wanted w join public.profiles p on p.id=w.user_id
   )
   select jsonb_build_object(
     'total',total,'page',page,
     'joined',exists(select 1 from hw_rank.entries where user_id=actor),
     'me',(select item from summaries where mine),
     'rows',coalesce((select jsonb_agg(item order by position) from summaries
                      where position between 20*page-19 and 20*page),'[]'::jsonb)
   ) from paging
 );
end $$;
create or replace function public.get_leaderboard(metric text default 'xp', page_no integer default 1)
returns jsonb language sql stable security invoker set search_path='' as $$
 select hw_rank.board(metric,page_no)
$$;

revoke all on function hw_rank.ids(jsonb,integer),hw_rank.counts(jsonb),hw_rank.sync_entry(),
 hw_rank.set_visibility(boolean,uuid),hw_rank.board(text,integer),
 public.set_leaderboard_visibility(boolean,uuid),public.get_leaderboard(text,integer)
 from public, anon, authenticated;
grant execute on function hw_rank.set_visibility(boolean,uuid),hw_rank.board(text,integer),
 public.set_leaderboard_visibility(boolean,uuid),public.get_leaderboard(text,integer)
 to authenticated;
notify pgrst,'reload schema';
commit;
select 'hardware-lab leaderboard ready' as status;
