-- Ceilings on what the public key can write (DECISIONS.md D197; security audit, 2026-11-11).
--
-- The free database holds 500 MB, and a full one turns read-only: no new prices, no sign-ups.
-- Before this, one network address could add about 345 MB of events a day (600 rows per 10
-- minutes, each with up to 4 KB of props), there was no limit on events as a whole, and
-- a few text columns had no length limit at all, so a single row could be as large as the
-- request allowed. Now:
--
-- 1. Events are small: props under 1 KB (the app's largest is a few hundred bytes), and
--    app_version at most 32 characters.
-- 2. Events have a day: 3,000 from one address and 20,000 from everyone, for rows written
--    with the public key. At 1 KB each that is at most about 25 MB a day. The app's metrics
--    are fire-and-forget (mobile/src/lib/track.ts), so a refused event never shows to a
--    person; past the ceiling the day's metrics are short, which is the cheaper failure.
--    Raise the two numbers on the trigger when real use nears them.
-- 3. The other text columns a signed-in person fills get a length limit.
--
-- The new checks are NOT VALID: they hold for every new or changed row and don't fail on
-- rows already there.

-- ---------------------------------------------------------------------------------------
-- 1. Small events
-- ---------------------------------------------------------------------------------------

alter table public.events
  add constraint events_props_small check (pg_column_size(props) < 1024) not valid,
  add constraint events_app_version_length check (app_version is null or length(app_version) <= 32) not valid;

-- ---------------------------------------------------------------------------------------
-- 2. A day's events
-- ---------------------------------------------------------------------------------------

-- Counts one event for the address (when there is one) and for the day as a whole, and says
-- whether both are still within their limits. The address is counted first, so a caller past
-- their own limit doesn't use up everyone's. Same storage as the other limits: the address
-- is kept only as an HMAC with the day's random key, deleted within a day.
create function private.events_room(p_ip text, p_per_address int, p_overall int) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
begin
  if p_ip is not null and p_ip <> ''
     and private.count_hit('events_day', p_ip, interval '1 day') > p_per_address then
    return false;
  end if;
  return private.count_hit('events_day_all', 'all', interval '1 day') <= p_overall;
end $$;
revoke all on function private.events_room(text, int, int) from public;

-- Only rows written with the public key. The service role (Remmy, the WhatsApp bot) isn't
-- counted here: those functions bound their own callers.
create function private.events_daily_ceiling() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(current_setting('role', true), '') in ('anon', 'authenticated')
     and not private.events_room(private.request_ip(), tg_argv[0]::int, tg_argv[1]::int) then
    raise exception 'too many requests, try again later' using errcode = '54000';
  end if;
  return new;
end $$;
revoke all on function private.events_daily_ceiling() from public;

create trigger events_daily_ceiling before insert on public.events
  for each row execute function private.events_daily_ceiling('3000', '20000');

-- ---------------------------------------------------------------------------------------
-- 3. Lengths for the text a signed-in person fills
-- ---------------------------------------------------------------------------------------

-- Delivery methods are short names ('home_delivery' is the longest); currencies are
-- three-letter codes; a learned term is a short id, and there are at most 1,000 of them.
alter table public.saved_comparisons
  add constraint saved_comparisons_method_length check (length(delivery_method) <= 40) not valid;

alter table public.saved_transfers
  add constraint saved_transfers_currency_length
    check (length(send_currency) <= 8 and length(receive_currency) <= 8) not valid,
  add constraint saved_transfers_mid_source_length
    check (mid_rate_source is null or length(mid_rate_source) <= 80) not valid;

alter table public.learn_progress
  add constraint learn_progress_learned_length check (length(array_to_string(learned, '')) <= 40000) not valid;
