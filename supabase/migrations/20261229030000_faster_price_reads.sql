-- Indexes for reading prices (DECISIONS.md D318). The first price run with 135 routes took
-- compare_quotes to 1,661 rows, and reading it touched about 174,000 blocks: every published
-- price ever kept, then about 117 wrong ones for each hand price. It took 0.2 seconds on a
-- quiet database and once ran past the 3 seconds a signed-out reader is allowed. Prices are
-- never deleted, so it would only get slower. The views and their columns stay the same.

-- Finds a newer price for the same provider, route, method, payment and amount.
create index if not exists quotes_published_match_idx on public.quotes
  (provider_id, route_id, delivery_method, payment_method, send_amount, captured_at desc)
  where validation_status = 'published';

-- Finds the last 48 hours, and the hand prices of any age, without reading the rest.
create index if not exists quotes_published_recent_idx on public.quotes (captured_at)
  where validation_status = 'published';
create index if not exists quotes_published_manual_idx on public.quotes (route_id)
  where validation_status = 'published' and source = 'manual';
