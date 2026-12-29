// supabase/functions/notify-route-launch/index.ts
import { createClient } from "npm:@supabase/supabase-js@2";

// supabase/functions/_shared/keys.ts
function fromDictionary(raw) {
  if (!raw) return void 0;
  try {
    const keys = JSON.parse(raw);
    const value = keys.default ?? Object.values(keys)[0];
    return typeof value === "string" && value ? value : void 0;
  } catch {
    return void 0;
  }
}
function secretKey() {
  return fromDictionary(Deno.env.get("SUPABASE_SECRET_KEYS")) ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
}
function publishableKey() {
  return fromDictionary(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS")) ?? Deno.env.get("SUPABASE_ANON_KEY");
}

// site/site.config.json
var site_config_default = {
  _about: "One place for the operator's public details (DECISIONS.md D141). Read by site/build.mjs (every page's footer, the Contact section, the Meta tag), the app (mobile/src/constants/site-config.ts), the Edge Functions (supabase/functions/_shared/site-config.ts) and the engine's user agent (engine/src/remitbridge_engine/config.py). Change a value here and each picks it up on its next build, deploy or run. CONTACT_EMAIL is hello@remitbridgelabs.org, forwarded to the RemitBridge Gmail by ImprovMX and sent from Gmail through Resend (2026-10-03). INCORPORATED is true: Washington's Secretary of State accepted the Articles, and Angad has the certificate (2026-10-08; Meta lists the business as REMITBRIDGE LABS). MAILING_ADDRESS stays empty by Angad's choice (2026-10-03): the Contact sections ask people to email for it instead. Other empty strings render nothing. Never a home address.",
  LEGAL_NAME: "RemitBridge Labs",
  CONTACT_EMAIL: "hello@remitbridgelabs.org",
  MAILING_ADDRESS: "",
  META_DOMAIN_VERIFICATION: "",
  INCORPORATED: true
};

// supabase/functions/_shared/site-config.ts
var CONTACT_EMAIL = site_config_default.CONTACT_EMAIL;
var LEGAL_NAME = site_config_default.LEGAL_NAME;
var MAILING_ADDRESS = site_config_default.MAILING_ADDRESS;
var USER_AGENT = `RemitBridge (${CONTACT_EMAIL})`;

// supabase/functions/notify-route-launch/index.ts
var FROM = `RemitBridge <${CONTACT_EMAIL}>`;
var REPLY_TO = CONTACT_EMAIL;
var SITE = "https://app.remitbridgelabs.org";
var cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type"
};
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const auth = req.headers.get("Authorization");
  if (!auth) return json({ error: "not signed in" }, 401);
  const url = Deno.env.get("SUPABASE_URL");
  const asCaller = createClient(url, publishableKey(), {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false }
  });
  const { data: isAdmin, error: adminError } = await asCaller.rpc("is_admin");
  if (adminError) return json({ error: "not signed in" }, 401);
  if (!isAdmin) return json({ error: "admins only" }, 403);
  const body = await req.json().catch(() => ({}));
  const routeId = typeof body.route_id === "string" ? body.route_id.toLowerCase() : "";
  if (!/^[a-z]{2}-[a-z]{2}$/.test(routeId)) return json({ error: 'route_id like "us-np" required' }, 400);
  const admin = createClient(url, secretKey(), { auth: { persistSession: false } });
  const { data: route } = await admin.from("routes").select("id, status, send_country, receive_country").eq("id", routeId).maybeSingle();
  if (!route) return json({ error: "no such route" }, 404);
  if (route.status !== "live") return json({ error: `route is ${route.status}, not live` }, 409);
  const { data: waiting, error: readError } = await admin.from("route_requests").select("id, notify_email").eq("send_country", route.send_country).eq("receive_country", route.receive_country).not("notify_email", "is", null).is("notified_at", null);
  if (readError) return json({ error: "could not read requests" }, 500);
  if (!waiting?.length) return json({ sent: 0, failed: 0 }, 200);
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return json({ sent: 0, failed: 0, waiting: waiting.length, reason: "RESEND_API_KEY is not set" }, 200);
  const to = countryName(route.receive_country);
  const from = countryName(route.send_country);
  let sent = 0;
  let failed = 0;
  for (const r of waiting) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [r.notify_email],
        reply_to: REPLY_TO,
        subject: `RemitBridge now checks prices for sending to ${to}`,
        text: [
          "Hi,",
          "",
          `You asked us to check prices for sending money from ${from} to ${to}. We do now, so you can see what your family would receive with each provider before you send.`,
          "",
          `Open RemitBridge and pick ${to}: ${SITE}`,
          "",
          "This is the only email we’ll send you about it, and your address has been deleted from your request.",
          "",
          // The sender's legal name, and its postal address once site.config.json has one.
          LEGAL_NAME,
          ...MAILING_ADDRESS ? [MAILING_ADDRESS] : [],
          REPLY_TO
        ].join("\n")
      })
    });
    if (!res.ok) {
      failed++;
      continue;
    }
    const { error } = await admin.from("route_requests").update({ notify_email: null, notified_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", r.id);
    sent++;
    if (error) failed++;
  }
  return json({ sent, failed }, 200);
});
var NAMES = {
  US: "the US",
  CA: "Canada",
  GB: "the UK",
  AE: "the UAE",
  SA: "Saudi Arabia",
  AU: "Australia",
  IN: "India",
  MX: "Mexico",
  PH: "the Philippines",
  VN: "Vietnam",
  CN: "China",
  GT: "Guatemala",
  SV: "El Salvador",
  HN: "Honduras",
  DO: "the Dominican Republic",
  ET: "Ethiopia",
  KE: "Kenya",
  NG: "Nigeria",
  PK: "Pakistan",
  BD: "Bangladesh",
  KR: "South Korea",
  UA: "Ukraine",
  CO: "Colombia",
  EC: "Ecuador",
  PE: "Peru",
  NI: "Nicaragua",
  JM: "Jamaica",
  HT: "Haiti",
  BR: "Brazil",
  GH: "Ghana",
  NP: "Nepal",
  LK: "Sri Lanka",
  EG: "Egypt",
  UG: "Uganda",
  SO: "Somalia",
  ER: "Eritrea",
  CU: "Cuba",
  AF: "Afghanistan",
  VE: "Venezuela",
  DE: "Germany",
  ES: "Spain",
  IT: "Italy",
  FR: "France",
  SG: "Singapore",
  NZ: "New Zealand",
  HK: "Hong Kong",
  PT: "Portugal",
  IE: "Ireland",
  NL: "the Netherlands",
  GR: "Greece",
  PL: "Poland",
  RO: "Romania",
  CZ: "Czechia",
  HU: "Hungary",
  RS: "Serbia",
  AL: "Albania",
  CH: "Switzerland",
  SE: "Sweden",
  NO: "Norway",
  DK: "Denmark",
  TR: "Turkey",
  GE: "Georgia",
  IL: "Israel",
  JP: "Japan",
  MY: "Malaysia",
  TH: "Thailand",
  FJ: "Fiji",
  MA: "Morocco",
  TN: "Tunisia",
  ZA: "South Africa",
  TZ: "Tanzania",
  RW: "Rwanda",
  ZM: "Zambia",
  CR: "Costa Rica",
  AR: "Argentina",
  CL: "Chile",
  UY: "Uruguay",
  PY: "Paraguay",
  BO: "Bolivia"
};
function countryName(code) {
  return NAMES[code] ?? code;
}
function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" }
  });
}
