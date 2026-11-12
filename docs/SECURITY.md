# Security and data protection

What RemitBridge holds, who could want it, and what stops them. Written from the audit of
2026-10-01 (DECISIONS.md D135); update it whenever a table, function, secret or data flow
changes. Where this file and the code disagree, the code is wrong until proven otherwise.

## What's sensitive

| Data | Where | Who can read it |
|---|---|---|
| Saved transfers, comparisons, rate alerts (amounts, notes, push token) | `saved_*`, `rate_alerts` | The owner only (RLS), the service role |
| Email address, name, sign-in identities | Supabase Auth | The owner; admins see only a count of sign-ups |
| Route-request emails | `route_requests.notify_email` | Admins; deleted after the launch email or when a route is marked not feasible |
| Scanned receipt values (no person, no account, no device) | `receipts`, `receipt_fields`, `receipt_comparisons` | Only whoever holds the receipt's random ID; deleted after 30 days, or 24 months with research consent (D141) |
| Redacted receipt images (research consent only, deleted after 24 months, D141) | Storage `receipt-images`, private | Service role only |
| WhatsApp numbers | As an HMAC (`whatsapp_users`); sealed with AES-GCM for at most an hour while a photo is read (`receipt_intake`); and, for a chat linked to an account, sealed with a separate key for alerts (`number_sealed`), deleted on unlink, STOP or account deletion (D139) | Opened only by the whatsapp function |
| Usage events (random install ID) | `events` | Admins, as totals |
| Network addresses | Never stored; an HMAC with a key that changes daily, for rate limits, deleted within a day | Nobody through the API |

## Threats and what stops them

**Reading someone else's data through the API.** Every table has row-level security; tables
only functions use have no policies at all. `supabase/tests/local/checks.sql` (signed in,
admin, service role) and `supabase/tests/rls_smoke.sh` (the live project, public key) prove
it; a denial only counts with Postgres's 42501. Security-definer functions check the caller
first (`admin_metrics`) or are granted to the service role only.

**Taking over an account.**
- No passwords: `custom_access_token_hook` refuses any token for a password sign-in or a
  session that began with one, so an account someone pre-registers with another person's
  address and a password is useless to them. Email confirmation is on. One exception (D184):
  the App Review account listed in `private.review_accounts`, which only the database owner
  can fill, may use its password; it holds no real data.
- Sign-in redirects go only to `remitbridge://` and Expo Go on a private network (never an
  arbitrary `exp://` server, which could receive someone's sign-in).
- Google uses PKCE in the browser and Google's own sheet on iPhone; Apple sign-in sends a
  one-time nonce, so a copied token can't be replayed.
- On the phone, the session is AES-256-GCM encrypted with a key in the Keychain/Keystore,
  this device only (`mobile/src/lib/secure-session.ts`): it never goes into a backup.
  Android backup is off entirely (`allowBackup: false`).

**Personal details in receipts.** Redacted on the phone before anything is sent, checked
again on the server (if the server finds more, the image is dropped). The unredacted photo
files are deleted from the app's cache as soon as OCR has read them. The text is never
stored; values only. Images are stored only with research consent, only real JPEG/PNG
(checked by their first bytes), at most 8 MB.

**Floods and abuse.** Per-address limits on everything the public key can write (events,
route requests, saved items, rate alerts) and on the scan-receipt function (30 scans an
hour). Daily limits on what spends model calls (D140): 10 scans per phone install ID, 10 per
account, 100 per address; on WhatsApp, 10 receipt photos and 100 messages per number. The
model has a daily cap (200) and a monthly one (2,000), which fail closed. The WhatsApp
function is checked by Meta's signature and rate-limited per number; its worker and it
prove themselves with `RECEIPT_INTAKE_SECRET`.

An install ID is whatever a request says it is, so no limit rests on it alone (D197). Remmy
checks the caller's address first: 1,000 requests a day of any kind, 20 reports, 200 model
conversations. Research images: 10 a day from one address, 50 from everyone, none over about
1.5 MB. Events written with the public key: props under 1 KB, 3,000 a day from one address,
20,000 from everyone. These bound what a flood can add to the free database (500 MB) and
storage (1 GB). The limits count IPv4 addresses one by one; Supabase's API has no IPv6 address
today, and if it gains one, IPv6 callers should be counted by their /64.

**Promised deletions not happening.** pg_cron deletes expired receipts hourly, WhatsApp
numbers waiting for a reply every 10 minutes (and after an hour regardless), and rate-limit
counters daily; the functions also clean up on each call.

**Secrets leaking.** No `.env`, key file or service account is in git, history included
(checked 2026-10-01). Keys go straight from a terminal into Supabase, GitHub or EAS, never
into the chat. Logs never carry receipt text, values, numbers or push tokens. The
service-role key exists only in Edge Functions and GitHub Actions.

**Supply chain.** `npm audit` (2026-10-01): node-forge, uuid and decode-uri-component, all
inside Expo's build tooling, none shipped in the app or touching user data; they clear when
Expo updates them. Workflows have read-only permissions and no untrusted input in `run:`.

## Still to do (people, not code)

Done since the first audit: the legacy JWT secret is revoked (D137), SSL enforcement is on,
and Angad confirmed two-factor on the accounts (2026-10-14). From the 2026-11-11 audit:

- Decide whether the GitHub repo is public. It is today, and its workflow logs with it.
- Remove the Expo Go `exp://` addresses from Supabase's redirect list.
- Turn on Dependabot alerts.
- Decide which receipts count toward the observatory's public totals: a receipt's values
  come from the caller.
- Keep the database password long and random (it can't be checked from here).
