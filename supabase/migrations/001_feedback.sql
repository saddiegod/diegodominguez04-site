create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  poem_id text not null,
  stars smallint not null check (stars between 1 and 5),
  anon_hash text not null,
  created_at timestamptz not null default now(),
  unique (poem_id, anon_hash)
);
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  poem_id text not null,
  body text not null check (char_length(body) between 1 and 1000),
  name text,
  contact text,
  ip_hash text not null,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.request_limits (
  bucket text primary key,
  started_at timestamptz not null default now(),
  hits integer not null default 1
);
create view public.poem_stats with (security_invoker=true) as
select poem_id, avg(stars) as avg, count(*) as count from public.ratings group by poem_id;
alter table public.ratings enable row level security;
alter table public.comments enable row level security;
alter table public.request_limits enable row level security;
revoke all on public.ratings, public.comments, public.request_limits, public.poem_stats from anon,authenticated;
grant all on public.ratings, public.comments, public.request_limits to service_role;
grant select on public.poem_stats to service_role;

create function public.consume_limit(key text, cap integer, window_seconds integer) returns boolean
language plpgsql set search_path=public as $$
declare used integer;
begin
  insert into request_limits(bucket) values (key)
  on conflict (bucket) do update set
    hits = case when request_limits.started_at <= now()-make_interval(secs=>window_seconds)
      then 1 else least(request_limits.hits+1,cap+1) end,
    started_at = case when request_limits.started_at <= now()-make_interval(secs=>window_seconds)
      then now() else request_limits.started_at end
  returning hits into used;
  return used <= cap;
end;
$$;
revoke execute on function public.consume_limit(text,integer,integer) from public,anon,authenticated;
grant execute on function public.consume_limit(text,integer,integer) to service_role;

create function public.read_report() returns jsonb language sql stable set search_path=public as $$
select jsonb_build_object(
  'total',(select count(*) from ratings),
  'average',(select avg(stars) from ratings),
  'poems',coalesce((select jsonb_agg(to_jsonb(s)) from poem_stats s),'[]'::jsonb),
  'distribution',coalesce((select jsonb_object_agg(stars,n) from (select stars,count(*) n from ratings group by stars) d),'{}'::jsonb),
  'comments',coalesce((select jsonb_agg(to_jsonb(c)) from
    (select poem_id,body,name,created_at from comments where is_public order by created_at desc limit 100) c),'[]'::jsonb)
);
$$;
revoke execute on function public.read_report() from public,anon,authenticated;
grant execute on function public.read_report() to service_role;
