-- Prices from Wise's API come before hand-checked ones (DECISIONS.md D314; Rahul, 2026-12-29:
-- "Rather than relying on hand measurements, the WISE API should be used for as many paths
-- as possible"). A hand-checked price is left out while Wise has a published price for the
-- same provider, route, method and payment at about the same amount, whichever was read
-- last. Before this, a hand price stayed for a day after it was read. It comes back by itself
-- if Wise's price is over 48 hours old.
--
-- Everything else about the view is as D201 left it, and the columns are the same.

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
    or q.source = 'manual'
  )
  and not (
    q.source = 'manual' and exists (
      select 1 from public.quotes n
      where n.provider_id = q.provider_id
        and n.route_id = q.route_id
        and (n.source = 'Wise estimate' or n.captured_at > q.captured_at + interval '1 day')
        and n.delivery_method = q.delivery_method
        and n.payment_method = q.payment_method
        and n.send_amount between q.send_amount / 1.05 and q.send_amount * 1.05
        and n.validation_status = 'published'
        and (n.source = 'manual' or n.captured_at > now() - interval '48 hours')
    )
  )
order by q.provider_id, q.route_id, q.send_amount, q.delivery_method, q.payment_method,
  q.captured_at desc;

grant select on public.compare_quotes to anon, authenticated;
