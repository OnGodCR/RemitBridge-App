-- Other providers' prices as Wise estimates them (DECISIONS.md D211; Angad, 2026-12-23: "we
-- should use this, itll be more updatd than the manual stuff i do"). They get their own
-- source so nobody mistakes them for the provider's own figure. The value is written as
-- words because app versions already on phones show a source they don't know as it is.
--
-- The engine waits for this: it saves no estimates until the `ofx` row exists.
begin;

alter table public.quotes drop constraint if exists quotes_source_check;
alter table public.quotes add constraint quotes_source_check
  check (source in ('scraper', 'api', 'manual', 'partner', 'Wise estimate'));

insert into public.providers (id, name, type, website, terms_note) values
  ('ofx', 'OFX', 'fintech', 'https://www.ofx.com', 'Never visited. Wise''s estimates only (D211).'),
  ('paypal', 'PayPal', 'fintech', 'https://www.paypal.com', 'Never visited. Wise''s estimates only (D211).'),
  ('wells-fargo', 'Wells Fargo', 'bank', 'https://www.wellsfargo.com', 'Never visited. Wise''s estimates only (D211).'),
  ('chase', 'Chase', 'bank', 'https://www.chase.com', 'Never visited. Wise''s estimates only (D211).')
on conflict (id) do nothing;

commit;
