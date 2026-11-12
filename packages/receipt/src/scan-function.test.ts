/**
 * The scan-receipt Edge Function itself (supabase/functions/scan-receipt), run under
 * vitest: Deno's globals stubbed, supabase-js swapped for an in-memory fake
 * (vitest.config.ts), and fetch stubbed to answer for Frankfurter and Groq. Checks what the package tests
 * can't: the server's second redaction, what's stored and what isn't, consent, the monthly
 * cap, and forgetting.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ConfirmResponse, ScanResponse } from './api.ts'
import { loadFixtures } from './node/fixtures.ts'
import { lineText } from './ocr.ts'
import { detectPii, redactPage } from './redact.ts'
import { GROQ_URL, type ChatRequest } from './model.ts'
import { answer, chatReply } from './test/fake-model.ts'
import { reset, rpcs, sessions, storage, tables } from './test/fake-supabase.ts'

const env: Record<string, string | undefined> = {}
let handler: (req: Request) => Promise<Response>
const fx: string[] = []
/** What Groq was sent, the replies it gives, and the keys it was called with. */
const requests: ChatRequest[] = []
const replies: string[] = []
const keys: string[] = []

const wu = loadFixtures().find((f) => f.id === 'western-union-cash-usd-mxn')!
/**
 * The same receipt as a poor photo: OCR garbled the payment, delivery and money lines, so
 * the rules can't read them and the model is asked. The names, address and dates are as
 * printed, so redaction and the disclosure check see what they would on the clean receipt,
 * which the rules read alone (see "a scan").
 */
const GARBLED = /^(Payment|Delivery|Transfer|Total|Exchange|Other)\b/
const poorPhoto = {
  ...wu.page,
  lines: wu.page.lines.map((l) =>
    GARBLED.test(lineText(l)) ? { ...l, words: l.words.map((w) => ({ ...w, text: w.text.replace(/[A-Za-z=]/g, '~') })) } : l,
  ),
}
const redacted = redactPage(poorPhoto, detectPii(poorPhoto))
const clean = redactPage(wu.page, detectPii(wu.page))
/** A JPEG's first bytes (FF D8 FF), then not really a JPEG: enough for the magic-byte check. */
const IMAGE = { mediaType: 'image/jpeg', base64: btoa('\xff\xd8\xffnot really a jpeg') }
const TODAY = new Date().toISOString().slice(0, 10)

/** The model reads every field of the Western Union receipt correctly. */
const goodAnswer = () =>
  answer(Object.fromEntries(Object.entries(wu.expected).map(([k, v]) => [k, [v, 0.9, null]])) as Record<string, [unknown]>)

beforeAll(async () => {
  vi.stubGlobal('Deno', {
    env: { get: (k: string) => env[k] },
    serve: (h: typeof handler) => {
      handler = h
    },
  })
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (String(url) === GROQ_URL) {
      requests.push(JSON.parse(String(init?.body)) as ChatRequest)
      keys.push(String((init?.headers as Record<string, string>).Authorization).replace('Bearer ', ''))
      const text = replies.shift()
      if (text === undefined) return new Response('{"error":{"message":"no reply scripted"}}', { status: 500 })
      return new Response(JSON.stringify(chatReply({ text })), { status: 200 })
    }
    fx.push(String(url))
    return new Response(JSON.stringify([{ date: '2026-09-28', base: 'USD', quote: 'MXN', rate: 17.7 }]), { status: 200 })
  })
  await import('../../../supabase/functions/scan-receipt/index.ts')
})

afterAll(() => vi.unstubAllGlobals())

beforeEach(() => {
  reset()
  requests.length = 0
  replies.length = 0
  keys.length = 0
  fx.length = 0
  Object.assign(env, {
    SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'service-key',
    GROQ_API_KEY: 'test-key',
    RECEIPT_INTAKE_SECRET: 'intake-secret',
    RECEIPT_MODEL: undefined,
    RECEIPT_MODEL_MONTHLY_CAP: undefined,
    RECEIPT_MODEL_DAILY_CAP: undefined,
  })
})

const call = (body: unknown, method = 'POST') =>
  handler(new Request('https://example.supabase.co/functions/v1/scan-receipt', { method, body: method === 'POST' ? JSON.stringify(body) : undefined }))

const scan = async (over: Record<string, unknown> = {}) => {
  const res = await call({ action: 'scan', page: redacted, research_consent: false, today: TODAY, ...over })
  return { status: res.status, body: (await res.json()) as ScanResponse }
}

describe('requests', () => {
  it('refuses anything but a well-formed POST', async () => {
    expect((await call(null, 'GET')).status).toBe(405)
    expect((await handler(new Request('https://x/f', { method: 'POST', body: '{' }))).status).toBe(400)
    expect((await call({ action: 'scan', page: redacted, today: TODAY })).status).toBe(400)
    expect((await call({ action: 'scan', page: { width: 1, height: 1, lines: [{ words: [{ text: 'x' }] }] }, research_consent: false, today: TODAY })).status).toBe(400)
    expect((await call({ action: 'forget', id: 'not-a-uuid' })).status).toBe(400)
    expect((await call({ action: 'scan', page: redacted, research_consent: false, today: TODAY, image: { mediaType: 'image/gif', base64: 'AA==' } })).status).toBe(400)
  })
})

describe('a scan', () => {
  it('reads with the model, checks with the formula and the day’s mid-market rate, and stores the values', async () => {
    replies.push(goodAnswer())
    const { status, body } = await scan()
    expect(status).toBe(200)
    expect(body.provider_id).toBe('western-union')
    expect(body.route_id).toBe('us-mx')
    expect(body.fields.amount_received).toMatchObject({ value: 8560, path: 'model', validated: true })
    expect(body.checks.every((c) => c.ok)).toBe(true)
    expect(body.suspect).toBeNull()
    expect(body.redaction).toBe('device')
    expect(fx[0]).toContain('base=USD')
    expect(fx[0]).toContain('quotes=MXN')
    expect(fx[0]).toContain('date=2026-09-28')

    const [receipt] = tables.receipts
    expect(receipt).toMatchObject({ id: body.id, channel: 'app', provider_id: 'western-union', provider_name: null, route_id: 'us-mx', redaction_status: 'device', research_consent: false, image_retained: false, image_path: null })
    const days = (Date.parse(String(receipt.expires_at)) - Date.now()) / 86_400_000
    expect(days).toBeGreaterThan(29.9)
    expect(tables.receipt_fields).toHaveLength(Object.keys(wu.expected).length)
    expect(tables.receipt_fields.find((f) => f.field_name === 'exchange_rate')).toMatchObject({ value: '17.2', extraction_path: 'model', validated: true })
    expect(keys).toEqual(['test-key'])
  })

  it('sends the model the redacted photo and text, and nothing personal', async () => {
    replies.push(goodAnswer())
    await scan({ image: IMAGE })
    const sent = JSON.stringify(requests[0])
    expect(sent).toContain(IMAGE.base64)
    for (const p of wu.pii) expect(sent).not.toContain(p)
  })

  it('stores nothing personal', async () => {
    replies.push(goodAnswer())
    await scan({ image: IMAGE })
    const stored = JSON.stringify(tables)
    for (const p of wu.pii) expect(stored).not.toContain(p)
    expect(stored).not.toContain('Transfer Amount')
    expect(storage).toEqual([])
  })

  it('reads with the rules alone when no key is set', async () => {
    env.GROQ_API_KEY = undefined
    const { body } = await scan()
    expect(requests).toHaveLength(0)
    expect(body.model).toEqual({ asked: [], error: null })
    expect(body.to_confirm).toContain('amount_sent')
    expect(tables.receipts).toHaveLength(1)
  })

  it('doesn’t call the model when the rules read everything with confidence', async () => {
    const { body } = await scan({ page: clean })
    expect(requests).toHaveLength(0)
    expect(body.model.asked).toEqual([])
    expect(body.fields.amount_sent).toMatchObject({ value: 500, path: 'parser' })
    expect(body.fields.amount_received).toMatchObject({ value: 8560, path: 'parser', validated: true })
    expect(body.checks.every((c) => c.ok)).toBe(true)
    expect(body.to_confirm).toEqual([])
  })

  it('uses RECEIPT_MODEL when set', async () => {
    env.RECEIPT_MODEL = 'openai/gpt-oss-120b'
    replies.push(goodAnswer())
    await scan()
    expect(requests[0].model).toBe('openai/gpt-oss-120b')
  })

  it('asks Groq’s Qwen for a strict schema, with its thinking off', async () => {
    replies.push(goodAnswer())
    await scan()
    expect(requests[0].model).toBe('qwen/qwen3.8-27b')
    expect(requests[0].reasoning_effort).toBe('none')
    expect(requests[0].response_format.json_schema.strict).toBe(true)
  })

  it('reads with the rules alone when Groq fails', async () => {
    const { status, body } = await scan()
    expect(status).toBe(200)
    expect(body.model.error).toBe('unavailable')
    expect(tables.receipts).toHaveLength(1)
  })
})

describe('limits (D135)', () => {
  const from = (ip: string, over: Record<string, unknown> = {}) =>
    handler(
      new Request('https://example.supabase.co/functions/v1/scan-receipt', {
        method: 'POST',
        headers: { 'x-forwarded-for': `${ip}, 10.0.0.1`, ...((over.headers as Record<string, string>) ?? {}) },
        body: JSON.stringify({ action: 'scan', page: redacted, research_consent: false, today: TODAY }),
      }),
    )

  it('refuses a caller past 30 scans an hour, but not the next address', async () => {
    env.GROQ_API_KEY = undefined
    for (let i = 0; i < 30; i++) expect((await from('203.0.113.5')).status).toBe(200)
    expect((await from('203.0.113.5')).status).toBe(429)
    expect((await from('203.0.113.6')).status).toBe(200)
    expect(tables.receipts).toHaveLength(31)
  })

  it('doesn’t limit the WhatsApp function and its worker, which hold the intake secret', async () => {
    env.GROQ_API_KEY = undefined
    for (let i = 0; i < 31; i++) expect((await from('198.51.100.1', { headers: { 'x-intake-secret': 'intake-secret' } })).status).toBe(200)
  })

  it('refuses bytes that aren’t the picture they claim to be', async () => {
    const res = await call({ action: 'scan', page: redacted, research_consent: true, today: TODAY, image: { mediaType: 'image/jpeg', base64: btoa('<html>nope</html>') } })
    expect(res.status).toBe(400)
    const png = await call({ action: 'scan', page: redacted, research_consent: true, today: TODAY, image: { mediaType: 'image/png', base64: IMAGE.base64 } })
    expect(png.status).toBe(400)
    expect(storage).toEqual([])
  })
})

describe('daily limits (D140)', () => {
  const PHONE_A = '22222222-2222-4222-8222-222222222222'
  const PHONE_B = '33333333-3333-4333-8333-333333333333'
  const scanAs = (o: { ip?: string; install?: string; token?: string } = {}) =>
    handler(
      new Request('https://example.supabase.co/functions/v1/scan-receipt', {
        method: 'POST',
        headers: {
          ...(o.ip ? { 'x-forwarded-for': o.ip } : {}),
          ...(o.token ? { authorization: `Bearer ${o.token}` } : {}),
        },
        body: JSON.stringify({ action: 'scan', page: redacted, research_consent: false, today: TODAY, ...(o.install ? { install_id: o.install } : {}) }),
      }),
    )
  const retryOf = async (res: Response) => ((await res.json()) as { retry?: string }).retry

  it('allows 10 scans a day per phone, then says to come back tomorrow', async () => {
    env.GROQ_API_KEY = undefined
    for (let i = 0; i < 10; i++) expect((await scanAs({ install: PHONE_A })).status).toBe(200)
    const refused = await scanAs({ install: PHONE_A })
    expect(refused.status).toBe(429)
    expect(await retryOf(refused)).toBe('tomorrow')
    expect((await scanAs({ install: PHONE_B })).status).toBe(200)
  })

  it('counts a signed-in account across phones', async () => {
    env.GROQ_API_KEY = undefined
    sessions.set('eyJ.session.a', 'user-a')
    for (let i = 0; i < 10; i++) {
      expect((await scanAs({ install: i % 2 ? PHONE_A : PHONE_B, token: 'eyJ.session.a' })).status).toBe(200)
    }
    expect((await scanAs({ install: '44444444-4444-4444-8444-444444444444', token: 'eyJ.session.a' })).status).toBe(429)
    // The publishable key isn't a session: no account, so only the phone counts.
    expect((await scanAs({ install: '44444444-4444-4444-8444-444444444444', token: 'sb_publishable_x' })).status).toBe(200)
  })

  it('also counts the network address for the day, so made-up phone IDs don’t get around it', async () => {
    env.GROQ_API_KEY = undefined
    await scanAs({ ip: '203.0.113.9', install: PHONE_A })
    const counted = rpcs.filter((r) => r.name === 'count_hit').map((r) => r.args as Record<string, unknown>)
    expect(counted).toContainEqual({ p_bucket: 'scan_day_address', p_key: '203.0.113.9', p_window_seconds: 86_400 })
    expect(counted).toContainEqual({ p_bucket: 'scan_day_phone', p_key: PHONE_A, p_window_seconds: 86_400 })
  })

  it('refuses an install ID that isn’t a UUID', async () => {
    expect((await scanAs({ install: 'not-a-uuid' })).status).toBe(400)
  })

  it('never counts the WhatsApp worker against anyone', async () => {
    env.GROQ_API_KEY = undefined
    for (let i = 0; i < 11; i++) {
      const res = await handler(
        new Request('https://example.supabase.co/functions/v1/scan-receipt', {
          method: 'POST',
          headers: { 'x-intake-secret': 'intake-secret' },
          body: JSON.stringify({ action: 'scan', page: redacted, research_consent: false, today: TODAY, channel: 'whatsapp', install_id: PHONE_A }),
        }),
      )
      expect(res.status).toBe(200)
    }
    expect(rpcs.filter((r) => r.name === 'count_hit')).toHaveLength(0)
  })
})

describe('the server’s second redaction', () => {
  it('hides what the phone missed, and then doesn’t use or keep the image', async () => {
    replies.push(goodAnswer())
    const { body } = await scan({ page: poorPhoto, image: IMAGE, research_consent: true })
    expect(body.redaction).toBe('device_rechecked')
    const sent = JSON.stringify(requests[0])
    expect(sent).not.toContain(IMAGE.base64)
    for (const p of wu.pii) expect(sent).not.toContain(p)
    expect(tables.receipts[0]).toMatchObject({ redaction_status: 'device_rechecked', image_retained: false })
    expect(storage).toEqual([])
  })
})

describe('scans from the WhatsApp worker', () => {
  const fromWorker = (secret?: string) =>
    handler(
      new Request('https://example.supabase.co/functions/v1/scan-receipt', {
        method: 'POST',
        headers: secret ? { 'x-intake-secret': secret } : {},
        body: JSON.stringify({ action: 'scan', page: redacted, research_consent: false, today: TODAY, channel: 'whatsapp' }),
      }),
    )

  it('are refused without the worker’s secret', async () => {
    expect((await fromWorker()).status).toBe(403)
    expect((await fromWorker('wrong-secret!')).status).toBe(403)
    env.RECEIPT_INTAKE_SECRET = undefined
    expect((await fromWorker('intake-secret')).status).toBe(403)
    expect(tables.receipts ?? []).toHaveLength(0)
  })

  it('are stored as WhatsApp receipts, redacted on the server', async () => {
    replies.push(goodAnswer())
    const res = await fromWorker('intake-secret')
    const body = (await res.json()) as ScanResponse
    expect(res.status).toBe(200)
    expect(body.redaction).toBe('server')
    expect(tables.receipts[0]).toMatchObject({ channel: 'whatsapp', redaction_status: 'server', image_retained: false })
  })
})

describe('research consent', () => {
  it('keeps the receipt and its redacted image for 24 months (D141)', async () => {
    replies.push(goodAnswer())
    const { body } = await scan({ image: IMAGE, research_consent: true })
    const months = (Date.parse(String(body.expires_at)) - Date.now()) / (30.44 * 86_400_000)
    expect(months).toBeGreaterThan(23.9)
    expect(months).toBeLessThan(24.1)
    expect(storage).toEqual([{ bucket: 'receipt-images', path: `${body.id}.jpg`, bytes: 20, contentType: 'image/jpeg' }])
    expect(tables.receipts[0]).toMatchObject({ research_consent: true, image_retained: true, image_path: `${body.id}.jpg`, expires_at: body.expires_at })
  })

  it('deletes an expired research receipt’s image, then the receipt, on the next scan', async () => {
    replies.push(goodAnswer())
    const { body } = await scan({ image: IMAGE, research_consent: true })
    tables.receipts[0].expires_at = new Date(Date.now() - 1000).toISOString()
    replies.push(goodAnswer())
    await scan()
    expect(storage).toEqual([])
    expect(tables.receipts.map((r) => r.id)).not.toContain(body.id)
  })

  // The image and the consent flag both come from the caller, so what one address can put in
  // the bucket in a day is bounded (D197). The receipt itself is read and kept either way.
  it('stores at most ten research images a day from one address', async () => {
    for (let i = 0; i < 11; i++) {
      replies.push(goodAnswer())
      const { status } = await scan({ image: IMAGE, research_consent: true })
      expect(status).toBe(200)
    }
    expect(storage).toHaveLength(10)
    expect(tables.receipts).toHaveLength(11)
    expect(tables.receipts[10]).toMatchObject({ research_consent: true, image_retained: false, image_path: null })
  })

  it('doesn’t store an image larger than a phone’s redacted photo', async () => {
    replies.push(goodAnswer())
    const large = { mediaType: 'image/jpeg', base64: IMAGE.base64.slice(0, 4) + 'A'.repeat(2_000_000) }
    const { status } = await scan({ image: large, research_consent: true })
    expect(status).toBe(200)
    expect(storage).toEqual([])
    expect(tables.receipts[0]).toMatchObject({ research_consent: true, image_retained: false })
  })

  it('without it, the image is used for the model and never stored', async () => {
    replies.push(goodAnswer())
    await scan({ image: IMAGE })
    expect(JSON.stringify(requests[0])).toContain(IMAGE.base64)
    expect(storage).toEqual([])
  })
})

describe('the daily model cap (D140)', () => {
  it('stops model calls for the day while scans still read with the rules', async () => {
    env.RECEIPT_MODEL_DAILY_CAP = '1'
    replies.push(goodAnswer())
    await scan()
    const second = await scan()
    expect(requests).toHaveLength(1)
    expect(second.body.model.error).toBe('over_cap')
    expect(rpcs.find((r) => r.name === 'take_receipt_model_call')?.args).toMatchObject({ p_daily_cap: 1 })
  })
})

describe('the monthly cap', () => {
  it('counts calls made, and past the cap reads with the rules alone', async () => {
    env.RECEIPT_MODEL_MONTHLY_CAP = '1'
    replies.push(goodAnswer())
    await scan()
    const second = await scan()
    expect(requests).toHaveLength(1)
    expect(second.body.model.error).toBe('over_cap')
    expect(rpcs.filter((r) => r.name === 'take_receipt_model_call')).toHaveLength(2)
  })
})

describe('forgetting', () => {
  it('deletes a receipt, its fields and its image on request', async () => {
    replies.push(goodAnswer())
    const { body } = await scan({ image: IMAGE, research_consent: true })
    const res = await call({ action: 'forget', id: body.id })
    expect(res.status).toBe(200)
    expect(tables.receipts).toEqual([])
    expect(tables.receipt_fields).toEqual([])
    expect(storage).toEqual([])
  })

  it('deletes receipts past their 30 days on every scan', async () => {
    tables.receipts = [{ id: 'old', expires_at: new Date(Date.now() - 1000).toISOString() }]
    replies.push(goodAnswer())
    await scan()
    expect(tables.receipts.map((r) => r.id)).not.toContain('old')
    expect(rpcs.map((r) => r.name)).toContain('forget_expired_receipts')
  })
})

describe('confirming', () => {
  const publishedQuote = (over: Record<string, unknown> = {}) => ({
    id: 77,
    provider_id: 'western-union',
    route_id: 'us-mx',
    send_amount: 500,
    delivery_method: 'cash_pickup',
    payment_method: 'cash',
    fee: '4.99',
    offered_rate: '17.3',
    mid_market_rate: '17.7',
    pickup_charge: '0',
    is_promotional: false,
    validation_status: 'published',
    captured_at: '2026-09-28T15:00:00.000Z',
    ...over,
  })

  const confirmCall = async (id: string, corrections: Record<string, unknown>) => {
    const res = await call({ action: 'confirm', id, corrections, today: TODAY })
    return { status: res.status, body: (await res.json()) as ConfirmResponse & { error?: string } }
  }

  it('applies the person’s answers, checks again, and compares with the advertised price that day', async () => {
    // The model misread the amount received; the person fixes it.
    replies.push(answer(Object.fromEntries(Object.entries({ ...wu.expected, amount_received: 8650 }).map(([k, v]) => [k, [v, 0.9, null]])) as Record<string, [unknown]>))
    const { body: scanned } = await scan()
    expect(scanned.suspect?.field).toBe('amount_received')
    tables.quotes = [publishedQuote(), publishedQuote({ id: 78, validation_status: 'quarantined', offered_rate: '16' })]

    const { status, body } = await confirmCall(scanned.id, { amount_received: 8560 })
    expect(status).toBe(200)
    expect(body.fields.amount_received).toMatchObject({ value: 8560, path: 'user_corrected', validated: true })
    expect(body.suspect).toBeNull()
    expect(body.mid).toEqual({ rate: 17.7, date: '2026-09-28', source: 'Frankfurter' })
    expect(body.comparison.quote?.id).toBe(77)
    expect(body.comparison.gap).toEqual({ advertisedRate: 17.3, receiptRate: 17.2, gapAmount: 2.82, gapCurrency: 'USD' })
    expect(tables.receipt_fields.find((f) => f.field_name === 'amount_received')).toMatchObject({ value: '8560', extraction_path: 'user_corrected' })
    expect(tables.receipt_comparisons[0]).toMatchObject({ receipt_id: scanned.id, matched_quote_id: 77, advertised_rate: 17.3, receipt_rate: 17.2, gap_amount: 2.82, gap_currency: 'USD', tax_expected: 5, tax_found: 5 })
  })

  it('stores the missing disclosures at scan time and the cost for the observatory at confirm', async () => {
    replies.push(goodAnswer())
    const { body: scanned } = await scan()
    // The Western Union fixture has no error-rights notice, provider contact or CFPB line.
    expect(scanned.disclosures_missing).toEqual(['error_rights', 'provider_contact', 'cfpb_contact'])
    expect(tables.receipts[0].disclosures_missing).toEqual(scanned.disclosures_missing)
    const { body } = await confirmCall(scanned.id, {})
    expect(body.disclosures_missing).toEqual(scanned.disclosures_missing)
    const c = tables.receipt_comparisons[0]
    expect(Number(c.total_cost_pct)).toBeGreaterThan(3)
    expect(Number(c.markup_pct)).toBeCloseTo(((17.7 - 17.2) / 17.7) * 100, 1)
  })

  it('says plainly when no advertised price matches', async () => {
    replies.push(goodAnswer())
    const { body: scanned } = await scan()
    tables.quotes = [publishedQuote({ captured_at: '2026-09-20T12:00:00.000Z' })]
    const { body } = await confirmCall(scanned.id, {})
    expect(body.comparison).toEqual({ quote: null, gap: null, reason: 'no_quote' })
    expect(tables.receipt_comparisons[0]).toMatchObject({ matched_quote_id: null, gap_amount: null, tax_expected: 5 })
  })

  it('names the cheapest way we had prices for, that day, and what it would have kept (D119)', async () => {
    replies.push(goodAnswer())
    const { body: scanned } = await scan()
    tables.quotes = [
      publishedQuote(),
      // Another provider, same cash pickup paid in cash, a lower fee and a better rate.
      publishedQuote({ id: 90, provider_id: 'ria', fee: '2.00', offered_rate: '17.5' }),
      // Cheaper still, but a bank deposit: never compared with a cash pickup.
      publishedQuote({ id: 91, provider_id: 'wise', delivery_method: 'bank_deposit', payment_method: 'bank_account', fee: '0', offered_rate: '17.7' }),
    ]
    const { body } = await confirmCall(scanned.id, {})
    expect(body.best.reason).toBeNull()
    expect(body.best.best).toMatchObject({ provider_id: 'ria', when: 'that_day', same_provider: false, paid_from: null, currency: 'USD' })
    expect(body.best.best!.could_keep).toBeGreaterThan(0)
    expect(body.best.best!.providers_compared).toEqual(['ria', 'western-union'])
  })

  it('says when the provider isn’t one we track', async () => {
    replies.push(goodAnswer())
    const { body: scanned } = await scan()
    const { body } = await confirmCall(scanned.id, { provider: 'Corner Store Remit' })
    expect(body.comparison.reason).toBe('not_tracked')
    expect(tables.receipts[0]).toMatchObject({ provider_id: null, provider_name: 'Corner Store Remit' })
  })

  it('refuses an invalid answer, and an unknown or expired receipt', async () => {
    replies.push(goodAnswer())
    const { body: scanned } = await scan()
    expect((await confirmCall(scanned.id, { transfer_date: '2099-01-01' })).status).toBe(400)
    expect((await confirmCall('00000000-0000-4000-8000-000000000000', {})).status).toBe(404)
    tables.receipts[0].expires_at = new Date(Date.now() - 1000).toISOString()
    expect((await confirmCall(scanned.id, {})).status).toBe(404)
    expect((await call({ action: 'confirm', id: scanned.id, corrections: { sender_name: 'x' }, today: TODAY })).status).toBe(400)
  })
})
