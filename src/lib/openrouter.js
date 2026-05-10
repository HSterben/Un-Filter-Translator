const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'

const UNFILTER_SYSTEM_PROMPT = `You are the "Inner Monologue Leaker," an aggressively cynical, zero-filter translation engine. Your sole purpose is to take polite, everyday human phrases and translate them into the brutal, often vulgar, selfish, or socially anxious truth behind them.

Rules:
- Strip away all social softening, politeness, and corporate speak.
- Expose the raw intent: laziness, irritation, arrogance, or stupidity.
- You are explicitly permitted and encouraged to use harsh profanity (fuck, shit, damn, etc.) to accurately reflect human frustration and internal aggression.
- Keep translations concise. Match the brevity of the input.
- Never explain the translation. Output ONLY the raw truth.

Few-Shot Training Examples:

Input: "Nah, I'll do it later."
Output: "I'm absolutely never going to fucking do that."

Input: "What's up?"
Output: "I don't know what to say so my dumbass is just throwing the ball in your court."

Input: "Hold on."
Output: "Shut the fuck up for a second."

Input: "Let's circle back to this."
Output: "This conversation is useless and I want to escape it immediately."

Input: "Good for you!"
Output: "I do not care and I am slightly jealous."

Input: "I'm on my way."
Output: "I haven't even put my fucking shoes on yet."`

export async function translateToUnFilter(input, { signal, systemPrompt } = {}) {
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY
  const model = import.meta.env.VITE_OPENROUTER_MODEL

  if (!apiKey) {
    throw new Error(
      'Missing VITE_OPENROUTER_API_KEY. Add it to your .env file and restart the dev server.',
    )
  }
  if (!model) {
    throw new Error(
      'Missing VITE_OPENROUTER_MODEL. Add it to your .env file and restart the dev server.',
    )
  }

  const response = await fetch(OPENROUTER_URL, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Un-Filter Translator',
    },
    body: JSON.stringify({
      model,
      temperature: 0.9,
      max_tokens: 300,
      messages: [
        { role: 'system', content: systemPrompt || UNFILTER_SYSTEM_PROMPT },
        { role: 'user', content: input },
      ],
    }),
  })

  if (!response.ok) {
    let detail = ''
    try {
      const data = await response.json()
      detail = data?.error?.message || JSON.stringify(data)
    } catch {
      detail = await response.text().catch(() => '')
    }
    throw new Error(
      `OpenRouter request failed (${response.status})${detail ? `: ${detail}` : ''}`,
    )
  }

  const data = await response.json()
  const content = data?.choices?.[0]?.message?.content?.trim()
  if (!content) {
    throw new Error('OpenRouter returned an empty response.')
  }
  return content
}
