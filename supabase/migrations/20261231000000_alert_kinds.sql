-- Three more things a rate alert can tell someone (DECISIONS.md D326), beside "reached my
-- target":
--   two_week_best  today's best price is the highest in two weeks
--   new_leader     a different company now pays the most
--   fortnightly    today's best price, every two weeks
--
-- All push notifications, from the same published prices, sent by the same workflow. Alerts
-- people already have become kind 'target' and behave exactly as before. An older app never
-- sends a kind, so it keeps making target alerts; target_received stays required, and for the
-- new kinds holds the best price when the alert was made.

alter table public.rate_alerts
  add column kind text not null default 'target' check (kind in ('target', 'two_week_best', 'new_leader', 'fortnightly')),
  -- new_leader only: the company that paid the most when the person was last told.
  add column leader_id text references public.providers (id),
  add constraint rate_alerts_kind_channel check (kind = 'target' or channel = 'push');

-- The best standing price an alert can count: fresh, and not a first-transfer offer.
create function private.best_price(p_route text, p_amount numeric, p_method text, p_payment text)
returns table (provider_id text, provider_name text, amount_received numeric, receive_currency text)
language sql stable security definer set search_path = '' as $$
  select q.provider_id, q.provider_name, q.amount_received, q.receive_currency
  from public.latest_quotes q
  where q.route_id = p_route
    and q.send_amount = p_amount
    and q.delivery_method = p_method
    and q.payment_method = p_payment
    and not q.is_stale
    and not q.is_promotional
  order by q.amount_received desc, q.provider_id
  limit 1;
$$;
revoke all on function private.best_price(text, numeric, text, text) from public, anon, authenticated;

-- As D139 left it, plus: a client can't choose the leader. It's read from the prices when the
-- alert is made, and only the sender changes it.
create or replace function public.rate_alerts_stamp() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if (select count(*) from public.rate_alerts where user_id = new.user_id) >= 10 then
      raise exception 'at most 10 rate alerts' using errcode = '23514';
    end if;
    new.created_at := now();
    new.leader_id := case when new.kind = 'new_leader' then
      (select b.provider_id from private.best_price(new.route_id, new.send_amount, new.delivery_method, new.payment_method) b) end;
  end if;
  if new.channel = 'whatsapp' and not exists (
    select 1 from public.whatsapp_users w where w.user_id = new.user_id and w.number_sealed is not null
  ) then
    raise exception 'link WhatsApp first' using errcode = '23514';
  end if;
  if current_setting('role', true) = 'authenticated' then
    new.last_notified_at := case when tg_op = 'UPDATE' then old.last_notified_at else null end;
    if tg_op = 'UPDATE' then new.leader_id := old.leader_id; end if;
  end if;
  return new;
end $$;

drop function public.due_rate_alerts();
create function public.due_rate_alerts()
returns table (
  id bigint,
  kind text,
  channel text,
  user_id uuid,
  push_token text,
  language text,
  route_id text,
  send_amount numeric,
  delivery_method text,
  target_received numeric,
  best_received numeric,
  receive_currency text,
  provider_id text,
  provider_name text
)
language sql stable security definer set search_path = '' as $$
  select a.id, a.kind, a.channel, a.user_id, a.push_token, a.language, a.route_id, a.send_amount, a.delivery_method,
         a.target_received, b.amount_received, b.receive_currency, b.provider_id, b.provider_name
  from public.rate_alerts a
  cross join lateral private.best_price(a.route_id, a.send_amount, a.delivery_method, a.payment_method) b
  where case a.kind
    -- Reached the target: at most once in 20 hours.
    when 'target' then b.amount_received >= a.target_received
      and (a.last_notified_at is null or a.last_notified_at < now() - interval '20 hours')

    -- Higher than every price of the two weeks before today, once there are ten days of them.
    -- At most once a week: a rate that climbs every day would otherwise be news every day.
    when 'two_week_best' then (a.last_notified_at is null or a.last_notified_at < now() - interval '6 days 20 hours')
      and exists (
        select 1
        from public.quotes q
        where q.route_id = a.route_id
          and q.send_amount = a.send_amount
          and q.delivery_method = a.delivery_method
          and q.payment_method = a.payment_method
          and q.validation_status = 'published'
          and not q.is_promotional
          and q.captured_at > now() - interval '14 days'
          and q.captured_at < now() - interval '24 hours'
        having max(q.amount_received) < b.amount_received
           and count(distinct (q.captured_at at time zone 'utc')::date) >= 10
      )

    -- A different company, paying at least 0.25% more than the last one does now, so two that
    -- are level don't take turns. If the last one has no fresh price, that's a gap in our
    -- checks and not news, until it has had none for 48 hours (it leaves latest_quotes).
    when 'new_leader' then b.provider_id is distinct from a.leader_id
      and (a.last_notified_at is null or a.last_notified_at < now() - interval '20 hours')
      and not exists (
        select 1
        from public.latest_quotes q
        where q.provider_id = a.leader_id
          and q.route_id = a.route_id
          and q.send_amount = a.send_amount
          and q.delivery_method = a.delivery_method
          and q.payment_method = a.payment_method
          and not q.is_promotional
          and (q.is_stale or b.amount_received < q.amount_received * 1.0025)
      )

    -- Every two weeks, starting two weeks after it was turned on.
    when 'fortnightly' then coalesce(a.last_notified_at, a.created_at) < now() - interval '13 days 20 hours'
  end;
$$;
revoke all on function public.due_rate_alerts() from public, anon, authenticated;
grant execute on function public.due_rate_alerts() to service_role;
