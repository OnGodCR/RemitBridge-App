-- Everything else Wise's API prices (DECISIONS.md D327; Rahul, 2026-12-31: "Add as many
-- routes as the WISE API lets us"). 2,156 routes, all bank deposit, as tier 4. The same lines are in
-- engine/src/remitbridge_engine/config.py and mobile/src/lib/routes.ts. Each starts as
-- 'building' and goes live by itself with its first checked price (the trigger from D158), so
-- a pair Wise turns out not to price never shows.

with lists(euro, world) as (values (
  'AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK',
  'US CA GB AU NZ IN MX PH VN CN GT HN DO ET KE PK BD KR UA CO PE NI JM HT BR GH NP LK EG UG PL RO CZ HU RS AL ' ||
  'CH SE NO DK TR GE IL AE JP SG HK MY TH ID FJ MA TN ZA TZ RW ZM CR AR CL UY PY BO '
)),
currencies(country, currency) as (
  values
    ('AE','AED'), ('AL','ALL'), ('AM','AMD'), ('AO','AOA'), ('AR','ARS'), ('AU','AUD'), ('AZ','AZN'),
    ('BB','BBD'), ('BD','BDT'), ('BH','BHD'), ('BN','BND'), ('BO','BOB'), ('BR','BRL'), ('BS','BSD'),
    ('CA','CAD'), ('CH','CHF'), ('CL','CLP'), ('CN','CNY'), ('CO','COP'), ('CR','CRC'), ('CV','CVE'),
    ('CZ','CZK'), ('DK','DKK'), ('DO','DOP'), ('DZ','DZD'), ('EG','EGP'), ('ET','ETB'), ('FJ','FJD'),
    ('GB','GBP'), ('GE','GEL'), ('GH','GHS'), ('GM','GMD'), ('GN','GNF'), ('GT','GTQ'), ('GY','GYD'),
    ('HK','HKD'), ('HN','HNL'), ('HT','HTG'), ('HU','HUF'), ('ID','IDR'), ('IL','ILS'), ('IN','INR'),
    ('IS','ISK'), ('JM','JMD'), ('JP','JPY'), ('KE','KES'), ('KG','KGS'), ('KH','KHR'), ('KR','KRW'),
    ('KW','KWD'), ('LA','LAK'), ('LK','LKR'), ('MA','MAD'), ('MN','MNT'), ('MU','MUR'), ('MV','MVR'),
    ('MW','MWK'), ('MX','MXN'), ('MY','MYR'), ('MZ','MZN'), ('NA','NAD'), ('NI','NIO'), ('NO','NOK'),
    ('NP','NPR'), ('NZ','NZD'), ('OM','OMR'), ('PE','PEN'), ('PG','PGK'), ('PH','PHP'), ('PK','PKR'),
    ('PL','PLN'), ('PY','PYG'), ('QA','QAR'), ('RO','RON'), ('RS','RSD'), ('RW','RWF'), ('SA','SAR'),
    ('SB','SBD'), ('SC','SCR'), ('SE','SEK'), ('SG','SGD'), ('SR','SRD'), ('TH','THB'), ('TN','TND'),
    ('TO','TOP'), ('TR','TRY'), ('TT','TTD'), ('TZ','TZS'), ('UA','UAH'), ('UG','UGX'), ('US','USD'),
    ('UY','UYU'), ('VN','VND'), ('VU','VUV'), ('WS','WST'), ('ZA','ZAR'), ('ZM','ZMW')
  union all
  select unnest(string_to_array(euro, ' ')), 'EUR' from lists
),
groups(senders, receivers) as (
  values
    ('US', 'AM AO AZ BB BH BN BS CV DZ GM GN GY IS KG KH KW LA MN MU MV MW MZ NA OM PG QA SA SB SC SR TO TT VU WS <EURO>'),
    ('CA GB AU <EURO>', '<WORLD>'),
    ('SG', 'US CA GB AU NZ JP HK KR TH LK NP PK CH <EURO>'),
    ('NZ', 'US CA GB AU CN VN LK NP PK ID TH MY SG JP ZA KR <EURO>'),
    ('HK', 'US CA GB AU NZ IN ID CN TH VN PK BD NP LK SG MY JP KR <EURO>'),
    ('CH', 'US GB IN PH LK PK BD VN TH TR RS AL BR CO DO PE KE GH MA TN PL RO HU CZ UA <EURO>'),
    ('SE', 'US GB NO DK IN PH TH VN PK BD LK KE ET UG GH TR PL RO RS <EURO>'),
    ('NO', 'US GB SE DK IN PH TH VN PK LK KE ET UG GH TR PL RO <EURO>'),
    ('DK', 'US GB SE NO IN PH TH VN PK LK KE UG GH TR PL RO <EURO>'),
    ('AE', 'US CA GB AU IN PH PK BD NP LK EG KE UG ET GH ID TH VN CN MA ZA TR <EURO>'),
    ('JP', 'US CA GB AU PH VN CN NP ID IN KR TH LK BD PK BR PE <EURO>'),
    ('MY', 'US GB AU SG ID IN BD NP PH PK LK VN TH CN <EURO>'),
    ('PL', 'US GB UA IN VN GE TR <EURO>'),
    ('RO', 'US GB IN NP LK PH TR <EURO>'),
    ('CZ', 'US GB UA VN IN PL PH <EURO>'),
    ('HU', 'US GB UA IN VN RO RS <EURO>'),
    ('BR', 'US GB CO BO PE PY AR IN CN JP <EURO>'),
    ('MX', 'US CA GB GT HN CO IN <EURO>'),
    ('PH', 'US CA GB AU IN SG JP AE <EURO>')
),
pairs as (
  select distinct s.country as f, r.country as t
  from groups g, lists l,
    unnest(string_to_array(replace(g.senders, '<EURO>', l.euro), ' ')) as s(country),
    unnest(string_to_array(replace(replace(g.receivers, '<WORLD>', l.world || l.euro), '<EURO>', l.euro), ' ')) as r(country)
)
insert into public.routes (id, send_country, send_currency, receive_country, receive_currency, tier)
select lower(p.f || '-' || p.t), p.f, a.currency, p.t, b.currency, 4
from pairs p
join currencies a on a.country = p.f
join currencies b on b.country = p.t
where a.currency <> b.currency
on conflict (id) do nothing;

-- Banks that Wise's answers name for these countries (the engine adds any other by itself,
-- with an empty website).
insert into public.providers (id, name, type, website, terms_note) values
  ('hsbc-malaysia', 'HSBC Malaysia', 'bank', 'https://www.hsbc.com.my', 'Never visited. Wise''s estimates only (D211).'),
  ('maybank', 'Maybank', 'bank', 'https://www.maybank2u.com.my', 'Never visited. Wise''s estimates only (D211).'),
  ('swedbank', 'Swedbank', 'bank', 'https://www.swedbank.se', 'Never visited. Wise''s estimates only (D211).')
on conflict (id) do update set website = excluded.website where providers.website = '';

-- The route board in the app reads this whole table into one long list, and the versions people
-- already have can't cope with two thousand rows. They, and the board, see tiers 1 to 3; which
-- routes have prices comes from available_routes, not from here.
drop policy "routes are public" on public.routes;
create policy "main routes are public" on public.routes for select using (tier < 4);

-- Which routes have a price now, without building the whole price list first. The rows are the
-- same: compare_quotes only leaves a hand price out when a newer price covers its route.
create or replace view public.available_routes with (security_invoker = true) as
select distinct route_id, delivery_method
from public.quotes
where validation_status = 'published'
  and payment_method = 'bank_account'
  and (captured_at > now() - interval '48 hours' or source = 'manual');

-- The prices are the same as before (D314); only their order is new. Android 1.2.0 reads the
-- first 10,000 of them to learn which countries have prices, so the busiest routes come first
-- and these new ones last (tier 4 can't be seen in routes, so its tier is null here).
create or replace view public.compare_quotes with (security_invoker = true) as
select c.* from (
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
    q.captured_at desc
) c
left join public.routes r on r.id = c.route_id
order by r.tier nulls last;

-- 50,000 was a dollar limit. An alert can now be in yen or forints.
alter table public.rate_alerts drop constraint rate_alerts_send_amount_check;
alter table public.rate_alerts add constraint rate_alerts_send_amount_check
  check (send_amount > 0 and send_amount <= 20000000);

-- The free database holds 500 MB, and these routes add several thousand prices a day. Compare
-- shows 48 hours of them and rate alerts look back two weeks, so older ones go.
-- Wise's answers stay in the raw archive, so any past price can still be worked out again.
create function public.prune_quiet_routes() returns integer
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  delete from public.quotes q using public.routes r
  where r.id = q.route_id and r.tier = 4 and q.source <> 'manual'
    and q.captured_at < now() - interval '16 days';
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.prune_quiet_routes() from public, anon, authenticated;
grant execute on function public.prune_quiet_routes() to service_role;

-- Deleting a price looks here for receipts that point at it.
create index if not exists receipts_matched_quote_idx on public.receipt_comparisons (matched_quote_id)
  where matched_quote_id is not null;
