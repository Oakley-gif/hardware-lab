-- Upgrade an existing 88-lesson deployment after setup.sql and leaderboard.sql.
-- Only widen lesson IDs. No user data, memberships, policies or roles are changed.
begin;
set local lock_timeout='4s';
alter table public.messages
 drop constraint if exists messages_room_check,
 add constraint messages_room_check check(room in ('lobby','dm') or room ~ '^lesson:([1-9]|[1-8][0-9]|9[0-6])$');
alter table hw_rank.entries
 drop constraint if exists entries_labs_check,
 add constraint entries_labs_check check(labs between 0 and 96);
create or replace function hw_rank.counts(doc jsonb)
returns table(courses integer,labs integer,solved integer,project boolean)
language sql immutable security invoker set search_path='' as $$
 select count(p.id)::integer, count(*)::integer,
   (select count(*)::integer from hw_rank.ids(doc->'solved',6)),
   coalesce(doc#>'{project,passed}'='true'::jsonb and doc#>'{project,score}'='12'::jsonb,false)
 from hw_rank.ids(doc->'lab',96) l left join hw_rank.ids(doc->'pass',96) p using(id)
$$;
commit;
select 'hardware-lab 96 lessons ready' as status;
