-- Hand-checked prices have no age limit in Compare (DECISIONS.md D201; Angad, 2026-12-23:
-- "we are getting rid of the 1 week rule from now on all rates will be published even if
-- they arent fully updated"). Replaces D144's seven days and D181.
--
-- With no limit, every earlier round is still in the table, so the view has to say which
-- reading counts. A hand-checked price is left out once the same provider has one read more
-- than a day later for the same route, method and payment at about the same amount (within
-- 5%: hand prices are stored at the total paid, so a changed fee moves $501.99 to $502.99).
-- Without this the app, which prefers the row nearest the amount, could show October's price
-- over December's. The day's gap keeps the readings of one round together.
--
-- Scraped and API prices still leave at 48 hours. latest_quotes is unchanged, so rate alerts
-- and receipt results still use only the last 48 hours.

create or replace view public.compare_quotes with (security_invoker = true) as
select distinct on (q.provider_id, q.route_id, q.send_amount, q.delivery_method, q.payment_method)
  q.id, q.provider_id, p.name as provider_name, q.route_id, q.send_currency,
  q.receive_currency, q.send_amount, q.delivery_method, q.payment_method, q.fee,
  q.offered_rate, q.mid_market_rate, q.mid_market_source, q.pickup_charge,
  q.amount_received, q.markup_pct, q.total_cost, q.total_cost_pct, q.delivery_time,
  q.is_promotional, q.source, q.captured_at,
  (now() - q.captured_at) > interval '24 hours' as is_stale,
  (now() - q.captured_at) > interval '48 hours' as is_older
from public.quotes q
join public.providers p on p.id = q.provider_id
where q.validation_status = 'published'
  and (
    q.captured_at > now() - interval '48 hours'
    or (q.source = 'manual' and not exists (
      select 1 from public.quotes n
      where n.provider_id = q.provider_id
        and n.route_id = q.route_id
        and n.captured_at > q.captured_at + interval '1 day'
        and n.delivery_method = q.delivery_method
        and n.payment_method = q.payment_method
        and n.send_amount between q.send_amount / 1.05 and q.send_amount * 1.05
        and n.validation_status = 'published'
        and (n.source = 'manual' or n.captured_at > now() - interval '48 hours')
    ))
  )
order by q.provider_id, q.route_id, q.send_amount, q.delivery_method, q.payment_method,
  q.captured_at desc;

grant select on public.compare_quotes to anon, authenticated;
