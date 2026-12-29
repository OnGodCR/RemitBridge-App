// The newsletter form on the website (D322). No sign-in: the inbox is the proof.
//
//   POST {"email": "..."}    files the address and emails it a confirmation link
//   POST {"confirm": token}  the button on the site's /newsletter-confirm page, which the link
//                            opens; only this puts the address on the list
//
// The link opens a page with a button instead of confirming by itself, so a mail app or link
// scanner opening it signs nobody up.
//
// The answer to a new address and to one already on the list is the same, so the form can't be
// used to find out who gets the newsletter. The limits are in the database (newsletter_request).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { clientIp } from '../_shared/client-ip.ts';
import { secretKey } from '../_shared/keys.ts';
import { CONTACT_EMAIL, LEGAL_NAME, MAILING_ADDRESS } from '../_shared/site-config.ts';
import { confirmEmail } from './email.ts';

const CONFIRM_PAGE = 'https://app.remitbridgelabs.org/newsletter-confirm';
const TOKEN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z0-9-]{2,}$/;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  const body = (await req.json().catch(() => null)) ?? {};
  const db = createClient(Deno.env.get('SUPABASE_URL')!, secretKey(), { auth: { persistSession: false } });

  if (body.confirm !== undefined) {
    if (typeof body.confirm !== 'string' || !TOKEN.test(body.confirm)) return json({ error: 'not a confirmation link' }, 400);
    const { data, error } = await db.rpc('newsletter_confirm', { p_token: body.confirm.toLowerCase() });
    if (error) return json({ error: 'try again' }, 500);
    return data ? json({ confirmed: true }, 200) : json({ error: 'the link has expired or was already used' }, 410);
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !EMAIL.test(email)) return json({ error: 'not an email address' }, 400);
  // Checked before filing anything, so an address isn't kept when no email can go out.
  const key = Deno.env.get('RESEND_API_KEY');
  if (!key) return json({ error: 'RESEND_API_KEY is not set' }, 503);

  const { data: token, error } = await db.rpc('newsletter_request', { p_email: email, p_ip: clientIp(req) });
  if (error) return error.code === '54000' ? json({ error: 'too many requests' }, 429) : json({ error: 'try again' }, 500);
  if (!token) return json({ ok: true }, 200);

  const sender = { legalName: LEGAL_NAME, mailingAddress: MAILING_ADDRESS, contactEmail: CONTACT_EMAIL };
  const built = confirmEmail(sender, `${CONFIRM_PAGE}?c=${token}`);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: `RemitBridge <${CONTACT_EMAIL}>`, to: [email], reply_to: CONTACT_EMAIL, ...built }),
  });
  return res.ok ? json({ ok: true }, 200) : json({ error: 'the email could not be sent' }, 502);
});

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}
