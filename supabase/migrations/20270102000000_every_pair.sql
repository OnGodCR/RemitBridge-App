-- Every pair that's left (DECISIONS.md D356; Rahul, 2027-01-02: "I want to have as many routes
-- as possible"), as tier 5: each sending country, with India, Indonesia, Israel, Turkey,
-- Thailand and Chile added, to every country on the receiving side. Worked out from the routes
-- already here, less the pairs Wise doesn't price, which are also in config.py (_NOT_PRICED)
-- and mobile/src/lib/routes.ts. Each goes live by itself with its first checked price (D158).

with skip(currency, countries) as (values
  ('INR', 'AO BO HT KE KW LA NP PG PK VN')
),
senders as (
  select distinct send_country as country, send_currency as currency from public.routes where tier <= 4
  union
  values ('IN', 'INR'), ('ID', 'IDR'), ('IL', 'ILS'), ('TR', 'TRY'), ('TH', 'THB'), ('CL', 'CLP')
),
receivers as (select distinct receive_country as country, receive_currency as currency from public.routes where tier <= 4)
insert into public.routes (id, send_country, send_currency, receive_country, receive_currency, tier)
select lower(s.country || '-' || r.country), s.country, s.currency, r.country, r.currency, 5
from senders s
cross join receivers r
left join skip k on k.currency = s.currency
where s.currency <> r.currency
  and not (r.country = any (coalesce(string_to_array(k.countries, ' '), '{}')))
on conflict (id) do nothing;

-- Banks that Wise's answers name for the new sending countries.
insert into public.providers (id, name, type, website, terms_note) values
  ('leumi', 'Bank Leumi', 'bank', 'https://www.leumi.co.il', 'Never visited. Wise''s estimates only (D211).'),
  ('hapoalim', 'Hapoalim', 'bank', 'https://www.bankhapoalim.co.il', 'Never visited. Wise''s estimates only (D211).'),
  ('kasikorn-bank', 'Kasikorn Bank', 'bank', 'https://www.kasikornbank.com', 'Never visited. Wise''s estimates only (D211).'),
  ('scb', 'Siam Commercial Bank', 'bank', 'https://www.scb.co.th', 'Never visited. Wise''s estimates only (D211).'),
  ('bangkok-bank', 'Bangkok Bank', 'bank', 'https://www.bangkokbank.com', 'Never visited. Wise''s estimates only (D211).')
on conflict (id) do update set website = excluded.website where providers.website = '';

-- An alert can now be in rupiah, where 10 million is about 560 dollars.
alter table public.rate_alerts drop constraint rate_alerts_send_amount_check;
alter table public.rate_alerts add constraint rate_alerts_send_amount_check
  check (send_amount > 0 and send_amount <= 1000000000);

-- The same 16 days as before (D327), now for tier 5 as well, and for the daily exchange rates
-- of currency pairs only these routes use. Every price carries the rate it was measured
-- against, and Wise's answers stay in the archive, so nothing published loses its source.
create or replace function public.prune_quiet_routes() returns integer
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  delete from public.quotes q using public.routes r
  where r.id = q.route_id and r.tier >= 4 and q.source <> 'manual'
    and q.captured_at < now() - interval '16 days';
  get diagnostics n = row_count;
  delete from public.mid_market_rates m
  where m.fetched_at < now() - interval '16 days'
    and not exists (
      select 1 from public.routes r
      where r.tier < 4 and r.send_currency = m.send_currency and r.receive_currency = m.receive_currency
    );
  return n;
end $$;
