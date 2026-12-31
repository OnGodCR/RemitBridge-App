-- Signing up for the newsletter on the website (DECISIONS.md D322), beside the app's switch (D169).
--
-- The website has no account to prove who owns an address, so people confirm by email first:
--
-- 1. The form calls the newsletter-signup function, and the address waits in newsletter_signups.
--    That function emails a link holding a random token.
-- 2. Pressing the button behind the link moves the address into newsletter_subscribers.
--
-- Only step 2 writes to the list, so an unconfirmed address can never be sent an issue.
-- Addresses nobody confirms are deleted after 7 days.
--
-- A subscriber is now either an account (user_id) or an address (email), never both. When the
-- address belongs to an account, the account is used, so the app's switch shows it and nobody
-- gets an issue twice. The unsubscribe link works the same way for both.
--
-- Run this before deploying newsletter-signup. It changes nothing for people already on the
-- list, and adds nobody to it.

-- ---------------------------------------------------------------------------------------
-- 1. The list takes an account or an address
-- ---------------------------------------------------------------------------------------

alter table public.newsletter_subscribers drop constraint newsletter_subscribers_pkey;
alter table public.newsletter_subscribers
  add column id bigint generated always as identity primary key,
  alter column user_id drop not null,
  add constraint newsletter_subscribers_user_once unique (user_id),
  add column email text unique check (email = lower(email) and char_length(email) between 3 and 254),
  add constraint newsletter_subscribers_one_kind check ((user_id is null) <> (email is null));

-- ---------------------------------------------------------------------------------------
-- 2. Addresses waiting for their owner to confirm
-- ---------------------------------------------------------------------------------------

create table public.newsletter_signups (
  email text primary key check (email = lower(email) and char_length(email) between 3 and 254),
  token uuid not null unique default gen_random_uuid(),
  requested_at timestamptz not null default now()
);
alter table public.newsletter_signups enable row level security;
revoke all on public.newsletter_signups from anon, authenticated;
-- No policies: only the functions below touch it.

-- Files a request. Returns the token to email, or null when there's nothing to send because
-- the address is already on the list or was just sent a few. Raises 54000 past a limit. The
-- day's limit is for everyone together: Resend's free plan sends 100 emails a day, and the
-- sign-in codes need most of them.
create function public.newsletter_request(p_email text, p_ip text) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_email text := lower(trim(p_email));
  v_token uuid;
begin
  if private.count_hit('newsletter_ip', p_ip, interval '1 hour') > 5 then
    raise exception 'too many requests, try again later' using errcode = '54000';
  end if;
  if exists (select 1 from public.newsletter_subscribers s left join auth.users u on u.id = s.user_id
              where s.email = v_email or lower(u.email) = v_email)
     or private.count_hit('newsletter_email', v_email, interval '1 day') > 3 then
    return null;
  end if;
  if private.count_hit('newsletter_all', 'all', interval '1 day') > 40 then
    raise exception 'too many requests, try again later' using errcode = '54000';
  end if;
  -- Asking twice keeps the same link, so the first email still works. A stale one is replaced.
  insert into public.newsletter_signups as s (email) values (v_email)
    on conflict (email) do update set
      token = case when s.requested_at < now() - interval '7 days' then gen_random_uuid() else s.token end,
      requested_at = now()
    returning token into v_token;
  return v_token;
end $$;

-- The button behind the emailed link. False when the link is unknown, used or over 7 days old.
create function public.newsletter_confirm(p_token uuid) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_email text;
  v_user uuid;
begin
  delete from public.newsletter_signups
    where token = p_token and requested_at >= now() - interval '7 days'
    returning email into v_email;
  if v_email is null then
    return false;
  end if;
  select id into v_user from auth.users where lower(email) = v_email order by created_at limit 1;
  if v_user is not null then
    insert into public.newsletter_subscribers (user_id) values (v_user) on conflict do nothing;
  else
    insert into public.newsletter_subscribers (email) values (v_email) on conflict do nothing;
  end if;
  return true;
end $$;

create function public.forget_newsletter_signups() returns void
language sql volatile security definer set search_path = '' as $$
  delete from public.newsletter_signups where requested_at < now() - interval '7 days'
$$;
do $$
begin
  -- pg_cron is on every Supabase project; the local test database doesn't have it.
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('forget-newsletter-signups', '41 * * * *', 'select public.forget_newsletter_signups()');
  end if;
end $$;

-- ---------------------------------------------------------------------------------------
-- 3. The app's switch and the sender know about both kinds
-- ---------------------------------------------------------------------------------------

-- The signed-in person's own address. Not callable through the API.
create function private.my_email() returns text
language sql stable security definer set search_path = '' as $$
  select lower(email) from auth.users where id = auth.uid()
$$;
revoke all on function private.my_email() from public;

create or replace function public.newsletter_status() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.newsletter_subscribers
                  where user_id = auth.uid() or email = private.my_email())
$$;

create or replace function public.newsletter_subscribe(p_language text default 'en') returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'sign in first' using errcode = '42501';
  end if;
  -- Signed up on the website before making an account: that row becomes the account's, and
  -- keeps its token, so the unsubscribe link in issues already sent still works.
  update public.newsletter_subscribers set user_id = auth.uid(), email = null
    where email = private.my_email()
      and not exists (select 1 from public.newsletter_subscribers where user_id = auth.uid());
  insert into public.newsletter_subscribers (user_id, language)
    values (auth.uid(), coalesce(p_language, 'en'))
    on conflict (user_id) do update set language = excluded.language;
end $$;

create or replace function public.newsletter_unsubscribe() returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'sign in first' using errcode = '42501';
  end if;
  delete from public.newsletter_subscribers where user_id = auth.uid() or email = private.my_email();
end $$;

create or replace function public.newsletter_recipients()
returns table (email text, unsubscribe_token uuid, language text)
language sql stable security definer set search_path = '' as $$
  select r.address, r.unsubscribe_token, r.language
  from (
    select distinct on (lower(coalesce(u.email, s.email)))
      coalesce(u.email, s.email)::text as address, s.unsubscribe_token, s.language, s.subscribed_at
    from public.newsletter_subscribers s
    left join auth.users u on u.id = s.user_id
    where coalesce(u.email, s.email, '') <> ''
    order by lower(coalesce(u.email, s.email)), s.subscribed_at
  ) r
  order by r.subscribed_at
$$;

revoke execute on function public.newsletter_request(text, text) from public, anon, authenticated;
revoke execute on function public.newsletter_confirm(uuid) from public, anon, authenticated;
revoke execute on function public.forget_newsletter_signups() from public, anon, authenticated;
grant execute on function public.newsletter_request(text, text) to service_role;
grant execute on function public.newsletter_confirm(uuid) to service_role;
