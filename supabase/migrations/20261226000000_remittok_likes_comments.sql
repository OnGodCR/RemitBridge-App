-- Likes and comments on RemitTok (DECISIONS.md D281, Angad 2026-12-26: "add a like counter
-- and comments. Make it like TikTok, except for remittance").
--
-- Anyone can read the counts and the comments. Liking, commenting, reporting and blocking
-- need an account, so one person is one like and a comment has someone behind it. This is the
-- first place in the app where strangers can write something other people read, so:
--
-- 1. No table here can be written, or read, through the API by anyone but an admin.
--    Everything goes through the functions below, which decide every column a person
--    shouldn't choose and never hand out a user ID.
-- 2. A comment with a link, an email, a handle or a phone number is refused. Transfer scams
--    start with "message me on this number", so nothing here can carry one.
-- 3. Two different people reporting a comment hides it until an admin looks. An admin can
--    put it back, and then reports can't hide it again.
-- 4. A person can hide everything from someone, and an admin can stop an account commenting.
-- 5. Deleting the account deletes its likes, comments, reports and blocks.
--
-- The website has the same thing in its own database (its repo, same file name). The two
-- share no data, so the counts there and here are separate.

create table public.remittok_likes (
  video_id text not null check (video_id ~ '^[a-z0-9][a-z0-9-]{0,39}$'),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (video_id, user_id)
);
create index remittok_likes_user on public.remittok_likes (user_id);

create table public.remittok_comments (
  id uuid primary key default gen_random_uuid(),
  video_id text not null check (video_id ~ '^[a-z0-9][a-z0-9-]{0,39}$'),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- What they chose to be called on this comment. Never their account's name or email.
  name text not null check (char_length(name) between 2 and 24),
  body text not null check (char_length(body) between 1 and 300),
  -- Written by an admin, so it can say it's from us.
  official boolean not null default false,
  -- shown; hidden (reported, or by an admin); approved (an admin looked, and it stays).
  state text not null default 'shown' check (state in ('shown', 'hidden', 'approved')),
  created_at timestamptz not null default now()
);
create index remittok_comments_video on public.remittok_comments (video_id, created_at desc);
create index remittok_comments_user on public.remittok_comments (user_id, created_at desc);

create table public.remittok_reports (
  comment_id uuid not null references public.remittok_comments (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);
create index remittok_reports_user on public.remittok_reports (user_id, created_at desc);

create table public.remittok_blocks (
  user_id uuid not null references auth.users (id) on delete cascade,
  blocked_id uuid not null references auth.users (id) on delete cascade,
  primary key (user_id, blocked_id)
);
create index remittok_blocks_blocked on public.remittok_blocks (blocked_id);

create table public.remittok_banned (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- No policies, on purpose: with row-level security on and nothing allowed, the API reaches
-- none of these. The grants go too, so it's refused twice.
alter table public.remittok_likes enable row level security;
alter table public.remittok_comments enable row level security;
alter table public.remittok_reports enable row level security;
alter table public.remittok_blocks enable row level security;
alter table public.remittok_banned enable row level security;
revoke all on public.remittok_likes, public.remittok_comments, public.remittok_reports,
  public.remittok_blocks, public.remittok_banned from anon, authenticated;

-- ---------------------------------------------------------------------------------------
-- What can't be posted
-- ---------------------------------------------------------------------------------------

create schema if not exists private;

-- Whole words or phrases, lowercase, spaces between words. Add one with an insert; it works
-- from the next comment on.
create table private.remittok_words (word text primary key);
revoke all on private.remittok_words from public;
insert into private.remittok_words (word) values
  ('fuck'), ('fucking'), ('fucker'), ('fucked'), ('motherfucker'), ('shit'), ('bullshit'), ('bitch'),
  ('bitches'), ('asshole'), ('cunt'), ('dick'), ('pussy'), ('whore'), ('slut'), ('bastard'),
  ('nigger'), ('nigga'), ('faggot'), ('fag'), ('retard'), ('retarded'), ('tranny'), ('chink'),
  ('spic'), ('wetback'), ('beaner'), ('paki'), ('kike'), ('gook'), ('towelhead'), ('raghead'),
  ('porn'), ('nudes'), ('kys'), ('kill yourself'), ('rape'),
  ('puta'), ('puto'), ('pendejo'), ('cabron'), ('cabrón'), ('mierda'), ('chinga'),
  ('chutiya'), ('madarchod'), ('bhenchod'), ('bhosdike'), ('चूतिया'), ('मादरचोद'),
  ('putangina'), ('puki'), ('đụ'), ('địt'),
  -- How a scam moves somebody off the page.
  ('telegram'), ('whatsapp me'), ('text me'), ('dm me'), ('inbox me'), ('message me on'),
  ('add me on'), ('guaranteed profit'), ('double your money'), ('crypto investment'), ('forex trading');

-- Null when the text can be posted; otherwise why not: 'contact' or 'words'.
create function private.remittok_refuses(p_text text) returns text
language sql stable set search_path = '' as $$
  select case
    when lower(p_text) ~ '@\s*\w'
      or lower(p_text) ~ '(https?:|www\.|\.\s?(com|net|org|io|co|ly|link|info|biz|xyz|app|site|shop|online|club|top|ph|vn|ng|ru|gg|tv)\M|\m(wa|t|m)\.me\M)'
      -- Ten digits or more, however they're spaced: a phone, card or account number.
      or p_text ~ '(\d[\s().+_-]*){10,}' then 'contact'
    when exists (
      select 1 from private.remittok_words w
      where position(' ' || w.word || ' ' in
        ' ' || trim(regexp_replace(lower(p_text), '[\s.,!?;:"''()*_/\\~-]+', ' ', 'g')) || ' ') > 0
    ) then 'words'
  end
$$;
revoke all on function private.remittok_refuses(text) from public;

-- One line, with control characters and text-direction tricks taken out.
create function private.remittok_clean(p_text text) returns text
language sql immutable set search_path = '' as $$
  select trim(regexp_replace(regexp_replace(coalesce(p_text, ''),
    '[\u202A-\u202E\u2066-\u2069\u200B\u2060\uFEFF]', '', 'g'), '[\s\u0001-\u001F\u007F]+', ' ', 'g'))
$$;
revoke all on function private.remittok_clean(text) from public;

-- ---------------------------------------------------------------------------------------
-- What anyone can read
-- ---------------------------------------------------------------------------------------

-- Every video that has a like or a comment. A video that isn't in here has none.
create function public.remittok_counts()
returns table (video_id text, likes bigint, comments bigint, liked boolean)
language sql stable security definer set search_path = '' as $$
  select v.video_id, sum(v.l)::bigint, sum(v.c)::bigint, bool_or(v.mine)
  from (
    select l.video_id, 1 as l, 0 as c, coalesce(l.user_id = auth.uid(), false) as mine from public.remittok_likes l
    union all
    select c.video_id, 0, 1, false from public.remittok_comments c where c.state <> 'hidden'
  ) v
  group by v.video_id
$$;

-- Newest first, without anyone the reader has blocked.
create function public.remittok_thread(p_video text)
returns table (id uuid, name text, body text, official boolean, mine boolean, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select c.id, c.name, c.body, c.official, coalesce(c.user_id = auth.uid(), false), c.created_at
  from public.remittok_comments c
  where c.video_id = p_video and c.state <> 'hidden'
    and not exists (select 1 from public.remittok_blocks b where b.user_id = auth.uid() and b.blocked_id = c.user_id)
  order by c.created_at desc
  limit 200
$$;

-- ---------------------------------------------------------------------------------------
-- What a signed-in person can do. A refusal is one short word the screens turn into a
-- sentence: contact, words, name, length, slow, banned, gone.
-- ---------------------------------------------------------------------------------------

-- Likes or unlikes, and says how many likes the video has now. Doing either twice is fine.
create function public.remittok_like(p_video text, p_on boolean) returns bigint
language plpgsql volatile security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'sign_in' using errcode = '42501'; end if;
  if p_on then
    -- Far more than we have videos; it stops made-up ones filling the table.
    if (select count(*) from public.remittok_likes l where l.user_id = me) >= 2000 then
      raise exception 'slow';
    end if;
    insert into public.remittok_likes (video_id, user_id) values (p_video, me) on conflict do nothing;
  else
    delete from public.remittok_likes l where l.video_id = p_video and l.user_id = me;
  end if;
  return (select count(*) from public.remittok_likes l where l.video_id = p_video);
end $$;

create function public.remittok_comment(p_video text, p_name text, p_body text)
returns table (id uuid, name text, body text, official boolean, mine boolean, created_at timestamptz)
language plpgsql volatile security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  ours boolean;
  n text := private.remittok_clean(p_name);
  b text := private.remittok_clean(p_body);
  why text;
begin
  if me is null then raise exception 'sign_in' using errcode = '42501'; end if;
  if exists (select 1 from public.remittok_banned x where x.user_id = me) then raise exception 'banned'; end if;
  ours := public.is_admin();
  if ours then
    n := 'RemitBridge Labs';
  elsif char_length(n) not between 2 and 24
     or n ~ '[/\\<>:]'
     -- Nobody else gets to look like us, or like somebody who works here.
     or regexp_replace(lower(n), '[^a-z]', '', 'g') ~ '(remit.?bridge|admin|official|support|moderator)'
     or private.remittok_refuses(n) is not null then
    raise exception 'name';
  end if;
  if char_length(b) not between 1 and 300 then raise exception 'length'; end if;
  if not ours then
    why := private.remittok_refuses(b);
    if why is not null then raise exception '%', why; end if;
    -- One at a time for this person, or two sent at once would both pass the count.
    perform pg_advisory_xact_lock(hashtextextended('remittok_comment' || me::text, 0));
    if (select count(*) from public.remittok_comments c where c.user_id = me and c.created_at > now() - interval '5 minutes') >= 5
       or (select count(*) from public.remittok_comments c where c.user_id = me and c.created_at > now() - interval '1 day') >= 40 then
      raise exception 'slow';
    end if;
  end if;
  return query
    insert into public.remittok_comments as c (video_id, user_id, name, body, official, state)
    values (p_video, me, n, b, ours, case when ours then 'approved' else 'shown' end)
    returning c.id, c.name, c.body, c.official, true, c.created_at;
end $$;

-- Your own comment, or any if you're an admin.
create function public.remittok_delete(p_comment uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign_in' using errcode = '42501'; end if;
  delete from public.remittok_comments c
  where c.id = p_comment and (c.user_id = auth.uid() or public.is_admin());
  if not found then raise exception 'gone'; end if;
end $$;

create function public.remittok_report(p_comment uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'sign_in' using errcode = '42501'; end if;
  if not exists (select 1 from public.remittok_comments c where c.id = p_comment and c.user_id <> me) then
    raise exception 'gone';
  end if;
  if (select count(*) from public.remittok_reports r where r.user_id = me and r.created_at > now() - interval '1 day') >= 30 then
    raise exception 'slow';
  end if;
  insert into public.remittok_reports (comment_id, user_id) values (p_comment, me) on conflict do nothing;
  update public.remittok_comments c set state = 'hidden'
  where c.id = p_comment and c.state = 'shown'
    and (select count(*) from public.remittok_reports r where r.comment_id = p_comment) >= 2;
end $$;

-- Hides everything from whoever wrote this comment, for this reader only. Taken by comment,
-- so the app never learns who anybody is.
create function public.remittok_block(p_comment uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'sign_in' using errcode = '42501'; end if;
  insert into public.remittok_blocks (user_id, blocked_id)
  select me, c.user_id from public.remittok_comments c
  where c.id = p_comment and c.user_id <> me and not c.official
  on conflict do nothing;
end $$;

-- How many people the reader has hidden, and showing them all again.
create function public.remittok_blocked() returns bigint
language sql stable security definer set search_path = '' as $$
  select count(*) from public.remittok_blocks b where b.user_id = auth.uid()
$$;
create function public.remittok_unblock_all() returns void
language sql volatile security definer set search_path = '' as $$
  delete from public.remittok_blocks b where b.user_id = auth.uid()
$$;

-- ---------------------------------------------------------------------------------------
-- What an admin can do
-- ---------------------------------------------------------------------------------------

-- Comments to look at: hidden and reported ones first, then the newest.
create function public.remittok_review()
returns table (id uuid, video_id text, name text, body text, state text, reports bigint, created_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  return query
    select c.id, c.video_id, c.name, c.body, c.state,
      (select count(*) from public.remittok_reports r where r.comment_id = c.id) as n, c.created_at
    from public.remittok_comments c
    order by (c.state = 'hidden' or (c.state = 'shown'
      and exists (select 1 from public.remittok_reports r where r.comment_id = c.id))) desc, c.created_at desc
    limit 200;
end $$;

-- keep: it stays, whatever reports come. hide: nobody sees it. remove: deleted.
-- ban: this account can't comment any more, and everything it wrote is deleted.
create function public.remittok_moderate(p_comment uuid, p_action text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  author uuid;
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  select c.user_id into author from public.remittok_comments c where c.id = p_comment;
  if author is null then raise exception 'gone'; end if;
  case p_action
    when 'keep' then update public.remittok_comments c set state = 'approved' where c.id = p_comment;
    when 'hide' then update public.remittok_comments c set state = 'hidden' where c.id = p_comment;
    when 'remove' then delete from public.remittok_comments c where c.id = p_comment;
    when 'ban' then
      if author = auth.uid() then raise exception 'that is you'; end if;
      insert into public.remittok_banned (user_id) values (author) on conflict do nothing;
      delete from public.remittok_comments c where c.user_id = author;
    else raise exception 'unknown action';
  end case;
end $$;

-- Signed out: the counts and the comments. Everything else needs an account.
do $$
declare
  f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'remittok\_%' loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
grant execute on function public.remittok_counts() to anon;
grant execute on function public.remittok_thread(text) to anon;
