-- Which routes and ways of receiving have a price right now, one row each (D190).
--
-- The app and Remmy worked this out by reading every row of compare_quotes, but the API
-- returns at most 1,000 rows. With more routes and providers than that, countries would drop
-- out of the pickers even though they have prices. This answers it in one row per route.

create view public.available_routes with (security_invoker = true) as
select distinct route_id, delivery_method
from public.compare_quotes
where payment_method = 'bank_account';

grant select on public.available_routes to anon, authenticated;
