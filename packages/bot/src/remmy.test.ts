/**
 * Remmy's Edge Function (supabase/functions/remmy, D175) run as it is, with Deno's globals
 * stubbed, supabase-js swapped for the fake (vitest.config.ts), and the model's turns
 * scripted through fetch. Left out of tsc like webhook.test.ts, which can't see Deno.
 */
import { afterAll, beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { reset, rpcCalls, rpcs, tables } from './test/fake-supabase.ts'

const env: Record<string, string | undefined> = {
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_ANON_KEY: 'anon-key',
  SUPABASE_SERVICE_ROLE_KEY: 'service-key',
}
let handler: (req: Request) => Promise<Response>
/** The model's turns, in order; each fetch to the model takes the next one. */
let turns: string[] = []
const prompts: string[] = []

beforeAll(async () => {
  vi.stubGlobal('Deno', { env: { get: (k: string) => env[k] }, serve: (h: typeof handler) => (handler = h) })
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    if (String(url).includes('groq.com')) {
      const body = JSON.parse(String(init.body))
      prompts.push(body.messages.map((m: { content: string }) => m.content).join('\n'))
      const content = turns.shift()
      if (content === undefined) return new Response('{}', { status: 500 })
      return new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 })
    }
    return new Response('{}', { status: 200 })
  })
  await import('../../../supabase/functions/remmy/index.ts')
})
afterAll(() => vi.unstubAllGlobals())

const INSTALL = '00000000-0000-4000-8000-00000000c0de'
const ask = (body: Record<string, unknown>) =>
  handler(new Request('https://x/functions/v1/remmy', { method: 'POST', body: JSON.stringify({ install_id: INSTALL, platform: 'ios', ...body }) }))

beforeEach(() => {
  reset()
  turns = []
  prompts.length = 0
  env.GROQ_API_KEY = 'groq-key'
  rpcs.take_hit_for_ip = () => true
  rpcs.count_hit = () => 1
})

it('acts in the app: opens Compare on the route asked about', async () => {
  turns = [
    '{"tool":"open_compare","args":{"country":"India","amount":500,"now":true}}',
    '{"reply":"Compare is open for $500 to India."}',
  ]
  const r = await (await ask({ message: 'Take me to prices for 500 to India' })).json()
  expect(r.reply).toBe('Compare is open for $500 to India.')
  expect(r.steps).toEqual(['open_compare'])
  expect(r.actions).toEqual([{ type: 'compare', routeId: 'us-in', amount: 500, method: 'bank_deposit', now: true }])
  // Remmy's own prompt, not the WhatsApp one, and the metric names tools, never the text.
  expect(prompts[0]).toContain('You are Remmy')
  // The card's tool hands back today's prices too, so the model has real figures to quote.
  expect(prompts[1]).toMatch(/Result of open_compare: \{"shown":"Compare is ready for 500 USD to India","opened":true,"prices":/)
  expect(tables.events).toMatchObject([
    { name: 'comparison_run', props: { route: 'us-in' } },
    { name: 'remmy_message', props: { tools: 'open_compare' }, platform: 'ios' },
  ])
  expect(JSON.stringify(tables.events)).not.toContain('India')
})

it('passes the conversation so far, so a follow-up makes sense', async () => {
  turns = ['{"reply":"Sure, the scanner reads it on your phone first."}']
  await ask({
    message: 'what about my receipt?',
    history: [
      { role: 'user', text: 'hi' },
      { role: 'assistant', text: 'Hey! Ask me about prices.' },
    ],
  })
  expect(prompts[0]).toContain('Hey! Ask me about prices.')
})

it('only takes actions that exist', async () => {
  turns = [
    '{"tool":"open_screen","args":{"screen":"teleporter"}}',
    '{"tool":"start_lesson","args":{"module":"safety","mode":"safety"}}',
    '{"reply":"Here is the safety lesson."}',
  ]
  const r = await (await ask({ message: 'teach me about scams' })).json()
  expect(r.actions).toEqual([{ type: 'lesson', module: 'safety', mode: 'safety', now: false }])
  expect(r.steps).toEqual(['open_screen', 'start_lesson'])
})

it('offers a save the person confirms, and never twice', async () => {
  turns = [
    '{"tool":"save_comparison","args":{"country":"Mexico","amount":200}}',
    '{"tool":"save_comparison","args":{"country":"MX","amount":200}}',
    '{"reply":"Tap Save to keep it."}',
  ]
  const r = await (await ask({ message: 'save 200 to mexico' })).json()
  expect(r.actions).toEqual([{ type: 'save', routeId: 'us-mx', amount: 200, method: 'bank_deposit' }])
})

it('without a model, still opens Compare on a plain price question', async () => {
  delete env.GROQ_API_KEY
  const r = await (await ask({ message: '300 to Philippines' })).json()
  expect(r.limited).toBe(true)
  expect(r.reply).toBe('')
  expect(r.actions).toEqual([{ type: 'compare', routeId: 'us-ph', amount: 300, method: 'bank_deposit', now: false }])
})

it('stops at the address limit and the install limit', async () => {
  rpcs.take_hit_for_ip = () => false
  expect((await (await ask({ message: 'hello' })).json()).limited).toBe(true)
  rpcs.take_hit_for_ip = () => true
  rpcs.count_hit = () => 41
  expect((await (await ask({ message: 'hello' })).json()).limited).toBe(true)
})

it('refuses a request without a message or a real install ID', async () => {
  expect((await ask({ message: '' })).status).toBe(400)
  expect((await handler(new Request('https://x', { method: 'POST', body: 'null' }))).status).toBe(400)
  expect((await handler(new Request('https://x', { method: 'POST', body: JSON.stringify({ message: 'hi', install_id: 'nope' }) }))).status).toBe(400)
})

// The harness, without the model: everyday ways of asking for a screen (D175). Each must open
// the right screen with no model call at all, so it works whatever the model does that day.
const PLAIN_REQUESTS: [string, string][] = [
  ['Open user settings', 'account'],
  ['open settings', 'account'],
  ['settings', 'account'],
  ['take me to my profile', 'account'],
  ['where do I change my language?', 'account'],
  ['log out', 'account'],
  ['delete my account', 'account'],
  ['create an account', 'sign_in'],
  ['go to the scanner', 'scan'],
  ['Scan a receipt', 'scan'],
  ['open the glossary', 'glossary'],
  ['where is the privacy policy', 'privacy'],
  ['show me the terms of service', 'terms'],
  ['open help', 'support'],
  ['take me to saved', 'saved'],
  ['open rate history', 'rate_history'],
  ['show me the blog', 'blog'],
  ['open the scam checker', 'scam_check'],
  ['open WhatsApp', 'whatsapp'],
  ['go to tools', 'tools'],
  ['llévame a mi cuenta', 'account'],
  ['abrir ajustes', 'account'],
  ['settings kholo', 'account'],
  ['mở cài đặt', 'account'],
]

it.each(PLAIN_REQUESTS)('"%s" opens %s without asking the model', async (message, screen) => {
  const r = await (await ask({ message })).json()
  expect(r.actions).toEqual([{ type: 'screen', screen, now: true }])
  expect(r.steps).toEqual(['open_screen'])
  expect(prompts).toHaveLength(0)
})

it.each(['500 to India', 'what is an exchange-rate markup?', 'is this a scam: someone wants my sign-in code', 'how do fees work'])(
  '"%s" goes to the model',
  async (message) => {
    turns = ['{"reply":"Sure."}']
    await ask({ message })
    expect(prompts).toHaveLength(1)
  },
)

it('maps whatever screen name the model uses, and tells it the real names when none fits', async () => {
  turns = [
    '{"tool":"open_screen","args":{"screen":"teleport"}}',
    '{"tool":"open_screen","args":{"screen":"User Settings","now":true}}',
    '{"reply":"Settings are open."}',
  ]
  const r = await (await ask({ message: 'I need to change some stuff about how the app works for me' })).json()
  expect(r.actions).toEqual([{ type: 'screen', screen: 'account', now: true }])
  expect(prompts[1]).toContain('Pick one of: compare, scan')
})

it('adds the screen when the model answers a clear "take me to" without acting', async () => {
  turns = ['{"reply":"Markup is the gap between the rate you get and the mid-market rate."}']
  const r = await (await ask({ message: 'take me to the glossary and tell me what markup means in simple words' })).json()
  expect(r.reply).toContain('Markup is the gap')
  expect(r.actions).toEqual([{ type: 'screen', screen: 'glossary', now: false }])
})

it('slows down a burst before anything else, and says why', async () => {
  rpcs.take_hit_for_ip = (args: { p_bucket: string }) => args.p_bucket !== 'remmy_minute'
  const r = await (await ask({ message: 'open settings' })).json()
  expect(r).toEqual({ reply: '', actions: [], steps: [], limited: true, reason: 'slow' })
  expect(tables.events).toMatchObject([{ name: 'remmy_limited', props: { reason: 'slow' } }])
})

it('gives a price question its Compare card even when the model only talks', async () => {
  turns = ['{"reply":"Prices change a lot, have a look."}']
  const r = await (await ask({ message: '300 to Mexico' })).json()
  expect(r.actions).toEqual([{ type: 'compare', routeId: 'us-mx', amount: 300, method: 'bank_deposit', now: false }])
})

it('says the answer failed, not that it is resting, when the model gives nothing usable', async () => {
  turns = ['not json at all {', 'still {']
  const r = await (await ask({ message: '300 to Mexico' })).json()
  expect(r).toMatchObject({ limited: true, reason: 'failed', actions: [{ type: 'compare', routeId: 'us-mx' }] })
  expect(tables.events).toMatchObject([{ name: 'remmy_limited', props: { reason: 'failed', causes: 'unreadable, unreadable' } }])
})

it('records which figures were refused, never the text', async () => {
  turns = ['{"reply":"About 9,999 arrives."}', '{"reply":"Still 9,999."}']
  await ask({ message: 'what does 300 to Mexico cost?' })
  expect(tables.events).toMatchObject([{ name: 'remmy_limited', props: { reason: 'failed', refused: '9,999' } }])
  expect(JSON.stringify(tables.events)).not.toContain('Mexico')
})

it('still opens a screen when past the day limit', async () => {
  delete env.GROQ_API_KEY
  const r = await (await ask({ message: 'I would like to read about how you handle my data, the privacy policy please' })).json()
  expect(r.limited).toBe(true)
  expect(r.reason).toBe('day')
  expect(r.actions).toEqual([{ type: 'screen', screen: 'privacy', now: false }])
})

it('puts the top checked prices on the Compare card, ranked by amount received, even when the model fails', async () => {
  const at = new Date(Date.now() - 2 * 3600e3).toISOString()
  const row = (provider_name: string, amount_received: number, total_cost_pct: number) => ({
    route_id: 'us-in', delivery_method: 'bank_deposit', payment_method: 'bank_account', provider_id: provider_name, provider_name, send_amount: 500, send_currency: 'USD', receive_currency: 'INR',
    fee: 0, offered_rate: 95, mid_market_rate: 96, pickup_charge: 0, amount_received, total_cost_pct, delivery_time: null, is_promotional: false, captured_at: at,
  })
  reset({ compare_quotes: [row('Wise', 46694, 2.5), row('Instarem', 47307, 1.2)] })
  rpcs.take_hit_for_ip = () => true
  rpcs.count_hit = () => 1
  turns = ['not json {', 'still not {']
  const r = await (await ask({ message: 'what does 500 to India cost?' })).json()
  expect(r.reason).toBe('failed')
  expect(r.actions[0]).toMatchObject({
    type: 'compare',
    routeId: 'us-in',
    top: [
      { provider: 'Instarem', receives: '₹47,307', pct: 1.2 },
      { provider: 'Wise', receives: '₹46,694', pct: 2.5 },
    ],
    checkedAt: at,
  })
})

it('accepts an explicit report without sending prompts or history to a model', async () => {
  const response = await ask({ report: 'An unsafe reply', message: 'Private question', history: [{ role: 'user', text: 'Private history' }], language: 'es' })
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ reported: true })
  expect(tables.suggestions).toMatchObject([{ text: '[Remmy report] An unsafe reply', language: 'es', source: 'app' }])
  expect(JSON.stringify(tables.suggestions)).not.toContain(INSTALL)
  expect(JSON.stringify(tables.suggestions)).not.toContain('Private')
  expect(prompts).toHaveLength(0)
})

it('fails closed when the report limit is reached or unavailable', async () => {
  rpcs.take_hit_for_ip = () => false
  expect((await ask({ report: 'A reply' })).status).toBe(429)
  rpcs.take_hit_for_ip = () => null
  expect((await ask({ report: 'A reply' })).status).toBe(429)
  expect(tables.suggestions ?? []).toHaveLength(0)
  expect(prompts).toHaveLength(0)
})

// An install ID is whatever the caller sends, so a new one each time used to step around
// every limit that wrote a row (security audit, 2026-11-11, D197).
it('limits reports by address, whatever install ID is sent', async () => {
  rpcs.take_hit_for_ip = (args: { p_bucket: string }) => args.p_bucket !== 'remmy_report_ip'
  const res = await ask({ report: 'Filling the inbox', install_id: '11111111-1111-4111-8111-111111111111' })
  expect(res.status).toBe(429)
  expect(tables.suggestions ?? []).toHaveLength(0)
  expect(rpcCalls.find((c) => c.args.p_bucket === 'remmy_report_ip')?.args).toMatchObject({ p_ip: 'unknown', p_max: 20 })
})

it('stops an address past its day of requests before anything is written, shortcuts included', async () => {
  rpcs.take_hit_for_ip = (args: { p_bucket: string }) => args.p_bucket !== 'remmy_all'
  for (const message of ['open settings', 'hello', '500 to India']) {
    const r = await (await ask({ message, install_id: crypto.randomUUID() })).json()
    expect(r).toEqual({ reply: '', actions: [], steps: [], limited: true, reason: 'day' })
  }
  expect(tables.events ?? []).toHaveLength(0)
  expect(prompts).toHaveLength(0)
  // Unreachable counts as reached.
  rpcs.take_hit_for_ip = () => null
  expect((await (await ask({ message: 'open settings' })).json()).limited).toBe(true)
  expect(tables.events ?? []).toHaveLength(0)
})

it('uses bank-funded eligible manual prices, keeps their original times and ignores card funding', async () => {
  const at = new Date(Date.now() - 3 * 86400e3).toISOString()
  const row = { provider_id: 'a', provider_name: 'Manual A', route_id: 'us-in', delivery_method: 'bank_deposit', payment_method: 'bank_account', send_amount: 500, send_currency: 'USD', receive_currency: 'INR', fee: 0, offered_rate: 95, mid_market_rate: 96, pickup_charge: 0, amount_received: 47500, total_cost_pct: 1, is_promotional: false, is_older: true, captured_at: at }
  reset({ compare_quotes: [row, { ...row, provider_id: 'b', provider_name: 'Card B', payment_method: 'debit_card', amount_received: 49000 }] })
  rpcs.take_hit_for_ip = () => true
  delete env.GROQ_API_KEY
  const r = await (await ask({ message: '500 to India' })).json()
  expect(r.actions[0].top).toHaveLength(1)
  expect(r.actions[0].top[0].provider).toBe('Manual A')
  expect(r.actions[0].checkedAt).toBe(at)
})
