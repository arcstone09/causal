-- Guest feedback for the two translations of the same article.
-- No public table grants. Only the Edge Function can call the RPC.
begin;
create schema if not exists dox;
revoke all on schema dox from public, anon, authenticated;
create table if not exists dox.daily (
  day date primary key,
  visits bigint not null default 0 check (visits >= 0)
);
create table if not exists dox.visitors (
  day date not null,
  visitor text not null check (length(visitor) = 64),
  primary key (day, visitor)
);
create table if not exists dox.reactions (
  article text not null,
  owner_id text not null check (length(owner_id) = 64),
  kind text not null check (kind in ('like','clap','idea','think')),
  primary key (article, owner_id, kind)
);
create table if not exists dox.comments (
  id bigint generated always as identity primary key,
  article text not null,
  owner_id text not null check (length(owner_id) = 64),
  nickname text not null check (length(nickname) <= 24),
  message text not null check (length(message) between 1 and 1500),
  created_at timestamptz not null default now()
);
create index if not exists dox_comment_page on dox.comments (article, id desc);
create index if not exists dox_comment_time on dox.comments (article, created_at);
alter table dox.daily enable row level security;
alter table dox.visitors enable row level security;
alter table dox.reactions enable row level security;
alter table dox.comments enable row level security;
revoke all on all tables in schema dox from public, anon, authenticated;
revoke all on all sequences in schema dox from public, anon, authenticated;

create or replace function public.dox_feedback(payload jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  op text := payload ->> 'action';
  slug text := coalesce(payload ->> 'slug', '');
  actor text := payload ->> 'actor';
  visitor_id text := payload ->> 'visitor';
  choice text := payload ->> 'kind';
  name_text text := coalesce(payload ->> 'name', '');
  msg text := payload ->> 'message';
  kst date := (statement_timestamp() at time zone 'Asia/Seoul')::date;
  answer jsonb;
begin
  if op is null or op not in ('get','visit','exclude','react','comment','remove')
     or (slug <> '' and (slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(slug)>96))
     or (actor is not null and actor !~ '^[a-f0-9]{64}$') then
    return '{"error":"invalid"}';
  end if;

  if op in ('visit','exclude') then
    if visitor_id is null or visitor_id !~ '^[a-f0-9]{64}$' then
      return '{"error":"invalid"}';
    end if;
    -- A new day keeps only the previous totals. No IP address or user agent.
    delete from dox.visitors where day < kst;
    if op = 'visit' then
      insert into dox.visitors (day,visitor) values (kst,visitor_id) on conflict do nothing;
      if found then
        insert into dox.daily as d(day,visits) values (kst,1)
          on conflict (day) do update set visits = d.visits + 1;
      end if;
    else
      delete from dox.visitors where day=kst and visitor=visitor_id;
      if found then
        update dox.daily set visits=visits-1 where day=kst;
      end if;
    end if;
  elsif op <> 'get' then
    if slug='' or actor is null then return '{"error":"invalid"}'; end if;
    if op='react' then
      if choice is null or choice not in ('like','clap','idea','think')
         or jsonb_typeof(payload -> 'active') is distinct from 'boolean' then
        return '{"error":"invalid"}';
      end if;
      if (payload ->> 'active')::boolean then
        insert into dox.reactions values(slug,actor,choice) on conflict do nothing;
      else
        delete from dox.reactions where article=slug and owner_id=actor and kind=choice;
      end if;
    elsif op='comment' then
      if msg is null or length(msg) not between 1 and 1500 or msg !~ '[^[:space:]]'
         or length(name_text)>24 or name_text ~ '[[:cntrl:]]' then
        return '{"error":"invalid"}';
      end if;
      -- Serialize the short rate-limit check for concurrent writes to one article.
      perform pg_advisory_xact_lock(1932657, hashtext(slug));
      if exists(select 1 from dox.comments where article=slug
          and created_at > now()-interval '15 seconds' and owner_id=actor)
         or exists(select 1 from dox.comments where article=slug
          and created_at > now()-interval '2 minutes' and message=msg)
         or (select count(*) from dox.comments where article=slug
          and created_at > now()-interval '1 minute') >= 12 then
        return '{"error":"slow_down"}';
      end if;
      insert into dox.comments(article,owner_id,nickname,message) values(slug,actor,name_text,msg);
    elsif op='remove' then
      delete from dox.comments where article=slug and owner_id=actor and id=(payload ->> 'id')::bigint;
      if not found then return '{"error":"not_owner"}'; end if;
    end if;
  end if;

  select jsonb_build_object(
    'date',kst, 'today',coalesce(sum(visits) filter (where day=kst),0),
    'total',coalesce(sum(visits),0)
  ) into answer from dox.daily;
  if slug='' then return answer; end if;

  select answer || jsonb_build_object(
    'reactions',coalesce((
      select jsonb_object_agg(t.kind,jsonb_build_object('count',t.n,'active',coalesce(t.mine,false)))
        from (select kind,count(*) as n,bool_or(owner_id=actor) as mine
                from dox.reactions where article=slug group by kind) t
    ),'{}'::jsonb),
    'count',(select count(*) from dox.comments where article=slug),
    'comments',coalesce((
      select jsonb_agg(jsonb_build_object(
        'id',t.id::text,'name',t.nickname,'message',t.message,
        'created',t.created_at,'mine',coalesce(t.owner_id=actor,false)
      ) order by t.id desc)
      from (select * from dox.comments where article=slug
        and ((payload ->> 'before') is null or id < (payload ->> 'before')::bigint)
        order by id desc limit 20) t
    ),'[]'::jsonb)
  ) into answer;
  return answer;
end;
$$;
revoke all on function public.dox_feedback(jsonb) from public, anon, authenticated;
grant execute on function public.dox_feedback(jsonb) to service_role;
commit;
