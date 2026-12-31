/**
 * Sends rate alerts (DECISIONS.md D34, D113). Run by the "Rate alerts" workflow after each
 * price update, with the service role: reads due_rate_alerts(), sends each one through
 * Expo's push service in the person's language, stamps it sent (so it waits at least 20
 * hours), and deletes alerts whose phone no longer takes notifications.
 *
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node .github/scripts/send-rate-alerts.mjs
 *
 * Nothing about the person is sent to Expo beyond the push token and the message.
 *
 * WhatsApp alerts (D139) go to the whatsapp Edge Function instead, which alone can open the
 * linked chat's sealed number; this script only words them. It needs RECEIPT_INTAKE_SECRET
 * for that call; without it, WhatsApp alerts wait.
 */
import { pushText, whatsappText } from './rate-alert-text.mjs';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are needed');
const REST = `${url}/rest/v1`;
// A newer sb_secret_ key goes only in the apikey header; a legacy key is also a bearer token (D137).
const H = { apikey: key, ...(key.startsWith('sb_') ? {} : { Authorization: `Bearer ${key}` }), 'Content-Type': 'application/json' };

const res = await fetch(`${REST}/rpc/due_rate_alerts`, { method: 'POST', headers: H, body: '{}' });
if (res.status === 404) {
  // The migration isn't pushed yet; nothing to send, and nothing wrong.
  console.log('due_rate_alerts() not found: the rate alerts migration is not live yet.');
  process.exit(0);
}
if (!res.ok) throw new Error(`due_rate_alerts: HTTP ${res.status} ${await res.text()}`);
const due = await res.json();
console.log(`${due.length} alert(s) due`);
if (!due.length) process.exit(0);

const whatsapp = due.filter((a) => a.channel === 'whatsapp');
const push = due.filter((a) => a.channel !== 'whatsapp');
const sentWhatsApp = [];
if (whatsapp.length) {
  const secret = process.env.RECEIPT_INTAKE_SECRET;
  if (!secret) console.log(`${whatsapp.length} WhatsApp alert(s) wait: RECEIPT_INTAKE_SECRET is not set`);
  else {
    const alerts = whatsapp.map((a) => ({ id: a.id, user_id: a.user_id, ...whatsappText(a) }));
    const r = await fetch(`${url}/functions/v1/whatsapp?alerts=send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-intake-secret': secret },
      body: JSON.stringify({ alerts }),
    });
    if (!r.ok) console.log(`WhatsApp alerts: HTTP ${r.status}`);
    else {
      const { sent: ok = [], failed = [] } = await r.json();
      sentWhatsApp.push(...ok);
      if (failed.length) console.log(`WhatsApp alerts not sent: ${failed.length} (not linked, or the template isn't approved yet)`);
    }
  }
}

const messages = push.map((a) => ({
  to: a.push_token,
  ...pushText(a),
  sound: 'default',
  // The app opens Compare on this route, amount and method when the alert is tapped.
  data: { route: a.route_id, amount: Number(a.send_amount), method: a.delivery_method },
}));

const sent = [];
const gone = [];
for (let i = 0; i < messages.length; i += 100) {
  const batch = messages.slice(i, i + 100);
  const r = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(batch),
  });
  if (!r.ok) throw new Error(`Expo push: HTTP ${r.status} ${redactTokens(await r.text())}`);
  const { data } = await r.json();
  data.forEach((ticket, j) => {
    const alert = push[i + j];
    if (ticket.status === 'ok') sent.push(alert.id);
    else if (ticket.details?.error === 'DeviceNotRegistered') gone.push(alert.id);
    else console.log(`alert ${alert.id}: ${redactTokens(ticket.message)}`);
  });
}

sent.push(...sentWhatsApp);
const ids = (list) => `(${list.join(',')})`;

// Expo's messages can quote the phone's push token; the Actions log never shows one (D135).
function redactTokens(text) {
  return String(text ?? '').replace(/Expo(nent)?PushToken\[[^\]]*\]/g, 'ExpoPushToken[hidden]');
}
// "A different company pays the most" remembers which one it just named, or it would repeat
// itself; everything else only needs the time.
const leaders = new Map(push.filter((a) => a.kind === 'new_leader').map((a) => [a.id, a.provider_id]));
for (const id of sent.filter((x) => leaders.has(x))) {
  const r = await fetch(`${REST}/rate_alerts?id=eq.${id}`, {
    method: 'PATCH',
    headers: { ...H, Prefer: 'return=minimal' },
    body: JSON.stringify({ leader_id: leaders.get(id) }),
  });
  if (!r.ok) throw new Error(`saving who pays the most: HTTP ${r.status}`);
}
if (sent.length) {
  const r = await fetch(`${REST}/rate_alerts?id=in.${ids(sent)}`, {
    method: 'PATCH',
    headers: { ...H, Prefer: 'return=minimal' },
    body: JSON.stringify({ last_notified_at: new Date().toISOString() }),
  });
  if (!r.ok) throw new Error(`stamping sent alerts: HTTP ${r.status}`);
}
if (gone.length) {
  const r = await fetch(`${REST}/rate_alerts?id=in.${ids(gone)}`, { method: 'DELETE', headers: H });
  if (!r.ok) throw new Error(`deleting dead alerts: HTTP ${r.status}`);
}
console.log(`sent ${sent.length} (${sentWhatsApp.length} by WhatsApp), removed ${gone.length} for phones that no longer take notifications`);
