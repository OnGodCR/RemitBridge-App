-- Guest sessions on the admin metrics screen (Angad, 2026-12-27): people using the app without
-- signing up. Nothing new is collected: every app open is already logged with the account when
-- there is one, so this only counts what's there, back to the first event.
--
-- A guest session is an app open on an install that had never signed in at that moment. Someone
-- who tries the app and then signs up keeps their earlier guest sessions, and someone who signs
-- out later doesn't become a guest again.
--
-- The rest of admin_metrics() is unchanged from 20260929010000. create or replace keeps its
-- grants: signed-in callers only, and it refuses anyone who isn't an admin.

create or replace function public.admin_metrics(p_days int default 30)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  days int := greatest(1, least(coalesce(p_days, 30), 366));
  since timestamptz := now() - days * interval '1 day';
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'admins only' using errcode = '42501';
  end if;

  with
  admins as (select user_id from public.profiles where is_admin),
  internal as (
    select install_id from public.internal_installs
    union
    select distinct e.install_id from public.events e where e.user_id in (select user_id from admins)
  ),
  ev as (select e.* from public.events e where e.install_id not in (select install_id from internal)),
  win as (select * from ev where created_at >= since),
  firsts as (select install_id, min(created_at) as first_at from ev group by install_id),
  joined as (
    -- When each install first signed in. Read from both the sign-in event and any event that
    -- carried an account, because deleting an account clears user_id on its old events.
    select install_id, min(created_at) as at from ev
    where name = 'signed_in' or user_id is not null group by install_id
  ),
  guest_opens as (
    select w.install_id from win w left join joined j on j.install_id = w.install_id
    where w.name = 'app_opened' and (j.at is null or w.created_at < j.at)
  ),
  comps as (
    -- One row per install, route, method, amount and day compared.
    select distinct on (install_id, props->>'route', props->>'method', props->>'checked_amount', created_at::date)
      install_id, props->>'route' as route_id, props->>'method' as method,
      (props->>'checked_amount')::numeric as amount, created_at
    from win
    where name = 'comparison_run' and props->>'checked_amount' ~ '^\d{1,6}$'
  ),
  gaps as (
    -- Best minus median amount received among the standing quotes that were current when
    -- the comparison ran (the latest per provider in the 48 hours before), in the sending
    -- currency at the mid-market rate. Only where 3 or more providers were shown.
    select (max(q.amount_received) - percentile_cont(0.5) within group (order by q.amount_received))
             / avg(q.mid_market_rate) as saved
    from comps c
    cross join lateral (
      select distinct on (q.provider_id) q.amount_received, q.mid_market_rate
      from public.quotes q
      where q.validation_status = 'published' and not q.is_promotional
        and q.route_id = c.route_id and q.delivery_method = c.method and q.send_amount = c.amount
        and q.captured_at between c.created_at - interval '48 hours' and c.created_at
      order by q.provider_id, q.captured_at desc
    ) q
    group by c.install_id, c.route_id, c.method, c.amount, c.created_at
    having count(*) >= 3
  )
  select jsonb_build_object(
    'days', days,
    'generated_at', now(),
    'usage', jsonb_build_object(
      'active_installs', (select count(distinct install_id) from win),
      'new_installs', (select count(*) from firsts where first_at >= since),
      'sessions', (select count(*) from win where name = 'app_opened'),
      'guest_sessions', (select count(*) from guest_opens),
      'guest_installs', (select count(distinct install_id) from guest_opens),
      'dau', (select count(distinct install_id) from ev where created_at >= now() - interval '1 day'),
      'wau', (select count(distinct install_id) from ev where created_at >= now() - interval '7 days'),
      'mau', (select count(distinct install_id) from ev where created_at >= now() - interval '30 days'),
      'retention', (
        select coalesce(jsonb_object_agg('d' || n, jsonb_build_object('cohort', cohort, 'pct', pct)), '{}')
        from (
          select d.n, count(*) as cohort,
            round(100.0 * count(*) filter (where exists (
              select 1 from ev e2
              where e2.install_id = f.install_id
                and e2.created_at >= f.first_at + d.n * interval '1 day'
                and e2.created_at < f.first_at + (d.n + 1) * interval '1 day'
            )) / count(*), 1) as pct
          from (values (1), (7), (30)) as d (n)
          join firsts f
            on f.first_at < now() - (d.n + 1) * interval '1 day'
           and f.first_at >= now() - interval '120 days'
          group by d.n
        ) r
      )
    ),
    'funnel', jsonb_build_object(
      'onboarding_started', (select count(distinct install_id) from win where name = 'onboarding_started'),
      'route_picked', (select count(distinct install_id) from win where name = 'onboarding_route_picked'),
      'signed_in', (select count(distinct install_id) from win where name = 'signed_in'),
      'skipped', (select count(distinct install_id) from win where name = 'onboarding_skipped'),
      'compared', (select count(distinct install_id) from win where name = 'comparison_run'),
      'saw_prices', (select count(distinct install_id) from win
                     where name = 'comparison_run' and props->>'quotes' ~ '^[1-9]\d{0,3}$'),
      'opened_quote', (select count(distinct install_id) from win where name = 'quote_opened')
    ),
    'activity', jsonb_build_object(
      'comparisons', (select count(*) from win where name = 'comparison_run'),
      'by_route', (select coalesce(jsonb_object_agg(k, c), '{}') from (
        select props->>'route' as k, count(*) as c from win
        where name = 'comparison_run' and props->>'route' is not null group by 1) x),
      'by_amount', (select coalesce(jsonb_object_agg(k, c), '{}') from (
        select props->>'checked_amount' as k, count(*) as c from win
        where name = 'comparison_run' and props->>'checked_amount' is not null group by 1) x),
      'by_platform', (select coalesce(jsonb_object_agg(k, c), '{}') from (
        select coalesce(platform, 'unknown') as k, count(*) as c from win
        where name = 'comparison_run' group by 1) x),
      'tools', (select coalesce(jsonb_object_agg(k, c), '{}') from (
        select props->>'tool' as k, count(*) as c from win
        where name = 'tool_opened' and props->>'tool' is not null group by 1) x),
      'quotes_opened', (select count(*) from win where name = 'quote_opened'),
      'sign_ups', (select count(*) from auth.users u
                   where u.created_at >= since and u.id not in (select user_id from admins)),
      'saved_checks', (select count(*) from public.saved_transfers s
                       where s.created_at >= since and s.user_id not in (select user_id from admins)),
      'saved_comparisons', (select count(*) from public.saved_comparisons s
                            where s.created_at >= since and s.user_id not in (select user_id from admins)),
      'route_requests', (select count(*) from public.route_requests r
                         where r.created_at >= since
                           and (r.install_id is null or r.install_id not in (select install_id from internal))),
      'price_reports', (select count(*) from win where name = 'price_reported'),
      'accounts_deleted', (select count(*) from win where name = 'account_deleted')
    ),
    'impact', jsonb_build_object(
      'savings_usd', (select coalesce(round(sum(saved)::numeric, 2), 0) from gaps),
      'savings_comparisons', (select count(*) from gaps),
      'quotes_published', (select count(*) from public.quotes
                           where captured_at >= since and validation_status = 'published'),
      'quotes_held', (select count(*) from public.quotes
                      where captured_at >= since and validation_status <> 'published'),
      'providers_live', (select count(distinct provider_id) from public.quotes
                         where captured_at >= since and validation_status = 'published'),
      'routes_live', (select count(distinct route_id) from public.quotes
                      where captured_at >= since and validation_status = 'published'),
      'prices_entered', (select count(*) from public.manual_observations where created_at >= since),
      'runs', (select coalesce(jsonb_object_agg(k, c), '{}') from (
        select coalesce(status, 'running') as k, count(*) as c from public.scrape_runs
        where started_at >= since group by 1) x),
      'last_good_run', (select max(finished_at) from public.scrape_runs where status = 'success')
    )
  ) into result;

  return result;
end $$;
