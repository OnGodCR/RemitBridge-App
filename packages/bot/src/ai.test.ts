import { describe, expect, it } from 'vitest'
import { answer, chainClient, checkAnswer, cloudflareClient, groqChatClient, readUnderstood, refine, stripThinking, understand, type AiClient } from './ai.ts'
import { retrieve } from './knowledge.ts'

/** A model that always says the same thing, and remembers what it was asked. */
function fake(reply: string): AiClient & { asked: string[] } {
  const asked: string[] = []
  return {
    asked,
    async chat(messages) {
      asked.push(messages.map((m) => m.content).join('\n'))
      return reply
    },
  }
}

describe('understanding a message', () => {
  it('turns a price question into the same command the parser makes', () => {
    expect(readUnderstood('{"intent":"prices","amount":300,"country":"IN","method":"upi","language":"en"}')).toEqual({
      kind: 'command',
      command: { kind: 'compare', amount: 300, from: 'US', to: 'IN', method: 'upi' },
    })
  })

  it('drops anything it can’t vouch for instead of trusting it', () => {
    const u = readUnderstood('{"intent":"prices","amount":-5,"country":"ZZ","method":"teleport"}')
    expect(u).toEqual({ kind: 'command', command: { kind: 'compare', amount: undefined, from: 'US', to: undefined, method: undefined } })
    expect(readUnderstood('not json')).toBeNull()
    expect(readUnderstood('{"intent":"make_coffee"}')).toBeNull()
    expect(readUnderstood('{"intent":"question","question":""}')).toBeNull()
  })

  it('reads questions, suggestions, scams, greetings and off-topic messages', () => {
    expect(readUnderstood('Sure! {"intent":"question","question":"What is a markup?","language":"hi"}')).toEqual({
      kind: 'ask',
      question: 'What is a markup?',
      language: 'hi',
    })
    expect(readUnderstood('{"intent":"suggestion","suggestion":"add Ria please"}')).toEqual({ kind: 'suggest', text: 'add Ria please', language: 'en' })
    expect(readUnderstood('{"intent":"scam"}')).toEqual({ kind: 'command', command: { kind: 'scam' } })
    // Small talk is answered in the model's words, not with the menu.
    expect(readUnderstood('{"intent":"greeting","question":"how are you"}')).toEqual({ kind: 'ask', question: 'how are you', language: 'en' })
    expect(readUnderstood('{"intent":"offtopic","language":"en"}')).toEqual({ kind: 'offtopic', language: 'en' })
  })

  it('sends the message text and nothing else about the person', async () => {
    const model = fake('{"intent":"greeting"}')
    await understand(model, 'hi there')
    expect(model.asked[0]).toContain('hi there')
    expect(model.asked[0]).not.toMatch(/\+?\d{10,}/)
  })

  it('counts a suggestion to add a country we don’t cover as a route request, and leaves the rest', () => {
    const suggest = (text: string) => ({ kind: 'suggest' as const, text, language: 'en' as const })
    expect(refine(suggest('please cover cuba i send there every month'), 'please cover cuba i send there every month')).toEqual({
      kind: 'command',
      command: { kind: 'request', from: 'US', to: 'CU' },
    })
    // Kenya is covered, Canada is a country to send from, Ria is a provider: suggestions.
    for (const text of ['add cash pickup for kenya', 'add sending from canada', 'please add Ria']) {
      expect(refine(suggest(text), text)?.kind).toBe('suggest')
    }
  })

  it('reads past Qwen’s thinking', () => {
    expect(stripThinking('<think>hmm</think>\n{"intent":"greeting"}')).toBe('{"intent":"greeting"}')
  })
})

describe('answering from our notes only', () => {
  it('finds the right notes for a question', () => {
    expect(retrieve('what is the mid-market rate').map((e) => e.id)).toContain('term:mid-market-rate')
    expect(retrieve('is this a scam')[0].id).toBe('scam-check')
    expect(retrieve('qwertyuiop')).toEqual([])
  })

  it('answers with the best note’s link', async () => {
    const a = await answer(fake('It is the midpoint between buying and selling rates, published daily.'), 'what is the mid-market rate', 'en')
    expect(a?.text).toContain('midpoint')
    expect(a?.link).toMatch(/^https:\/\/(www|app)\.remitbridgelabs\.org/)
  })

  it('gives up on anything off topic, and always has the basics to answer from', async () => {
    expect(await answer(fake('NO_ANSWER'), 'what is the mid-market rate', 'en')).toBeNull()
    const site = await answer(fake('Our website is https://www.remitbridgelabs.org, with the blog and tools.'), 'give me the link to your website', 'en')
    expect(site).toEqual({ text: 'Our website is https://www.remitbridgelabs.org, with the blog and tools.', link: null })
  })

  it('refuses an answer with a number the notes don’t have, a link, or too many words', () => {
    const notes = retrieve('which countries do you cover')
    expect(checkAnswer('We cover more than 100 countries, including India and Kenya.', notes)).toBe(true)
    expect(checkAnswer('We cover 140 countries.', notes)).toBe(false)
    expect(checkAnswer('See https://example.com for more.', notes)).toBe(false)
    expect(checkAnswer('Our blog is at https://www.remitbridgelabs.org/blog.', notes)).toBe(true)
    expect(checkAnswer('x'.repeat(701), notes)).toBe(false)
  })
})

describe('the Cloudflare client', () => {
  it('calls the OpenAI-compatible endpoint and returns the text without thinking', async () => {
    const calls: { url: string; body: Record<string, unknown> }[] = []
    const fetchFake = (async (url: string, init: RequestInit) => {
      calls.push({ url, body: JSON.parse(String(init.body)) })
      return new Response(JSON.stringify({ choices: [{ message: { content: '<think>x</think>{"intent":"greeting"}' } }] }))
    }) as unknown as typeof fetch
    const client = cloudflareClient('acct', 'tok', '@cf/qwen/qwen3-30b-a3b-fp8', fetchFake)
    expect(await client.chat([{ role: 'user', content: 'hi' }], { maxTokens: 50 })).toBe('{"intent":"greeting"}')
    expect(calls[0].url).toBe('https://api.cloudflare.com/client/v4/accounts/acct/ai/v1/chat/completions')
    expect(calls[0].body).toMatchObject({ model: '@cf/qwen/qwen3-30b-a3b-fp8', max_tokens: 50, temperature: 0 })
  })

  it('throws on an error status, so the bot falls back', async () => {
    const fetchFake = (async () => new Response('busy', { status: 429 })) as unknown as typeof fetch
    await expect(cloudflareClient('a', 't', undefined, fetchFake).chat([], { maxTokens: 1 })).rejects.toThrow('429')
  })
})

describe('the provider chain', () => {
  const failing = (status: number): AiClient & { calls: number } => {
    const c = {
      calls: 0,
      async chat() {
        c.calls++
        throw new Error(`model service: HTTP ${status}`)
      },
    }
    return c
  }

  it('moves to the next provider when one is out, and stays there for the conversation', async () => {
    const cloudflare = failing(429)
    const groq = fake('{"reply":"hi"}')
    const failed: number[] = []
    const chain = chainClient([cloudflare, groq], (i) => failed.push(i))
    expect(await chain.chat([], { maxTokens: 10 })).toBe('{"reply":"hi"}')
    expect(await chain.chat([], { maxTokens: 10 })).toBe('{"reply":"hi"}')
    expect(cloudflare.calls).toBe(1)
    expect(failed).toEqual([0])
    expect(chain.used()).toBe(1)
  })

  it('asks the next provider when one answers with junk', async () => {
    const chain = chainClient([fake('!'.repeat(900)), fake('{"reply":"Opening the scanner."}')])
    expect(await chain.chat([], { maxTokens: 10 })).toBe('{"reply":"Opening the scanner."}')
    expect(chain.used()).toBe(1)
    await expect(chainClient([fake('   '), fake('{"reply":"----------------------------------------"}')]).chat([], { maxTokens: 1 })).rejects.toThrow('unusable')
  })

  it('throws when every provider is out, so the plain bot answers', async () => {
    await expect(chainClient([failing(429), failing(503)]).chat([], { maxTokens: 1 })).rejects.toThrow('503')
    await expect(chainClient([]).chat([], { maxTokens: 1 })).rejects.toThrow('no model providers')
  })

  it('uses what gpt-oss wrote when Groq refuses it as a native tool call, and names other errors', async () => {
    const answer = (status: number, body: unknown) => (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch
    const failed = { error: { code: 'tool_use_failed', failed_generation: '{"tool":"open_compare","args":{"country":"MX"}}' } }
    expect(await groqChatClient('k', 'openai/gpt-oss-20b', answer(400, failed)).chat([], { maxTokens: 9 })).toBe('{"tool":"open_compare","args":{"country":"MX"}}')
    await expect(groqChatClient('k', 'm', answer(400, { error: { code: 'context_length_exceeded', message: 'secret text' } })).chat([], { maxTokens: 9 })).rejects.toThrow(
      'model service: HTTP 400 context_length_exceeded',
    )
  })

  it('says when a reasoning model ran out of tokens before answering', async () => {
    const thinking = (async () => new Response(JSON.stringify({ choices: [{ message: { content: null }, finish_reason: 'length' }] }), { status: 200 })) as unknown as typeof fetch
    await expect(groqChatClient('k', 'm', thinking).chat([], { maxTokens: 9 })).rejects.toThrow('out of tokens before answering')
  })

  it('calls Groq with low reasoning effort', async () => {
    const calls: { url: string; body: Record<string, unknown> }[] = []
    const fetchFake = (async (url: string, init: RequestInit) => {
      calls.push({ url, body: JSON.parse(String(init.body)) })
      return new Response(JSON.stringify({ choices: [{ message: { content: '{"reply":"ok"}' } }] }))
    }) as unknown as typeof fetch
    expect(await groqChatClient('tok', 'openai/gpt-oss-120b', fetchFake).chat([{ role: 'user', content: 'hi' }], { maxTokens: 50 })).toBe('{"reply":"ok"}')
    expect(calls[0].url).toBe('https://api.groq.com/openai/v1/chat/completions')
    expect(calls[0].body).toMatchObject({ model: 'openai/gpt-oss-120b', reasoning_effort: 'low', max_tokens: 50 })
  })
})
