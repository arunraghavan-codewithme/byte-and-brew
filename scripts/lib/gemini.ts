import { GoogleGenAI, type GenerateContentParameters } from '@google/genai'

// Main model first, then the backup (both come from .env.local or GitHub secrets)
function getModels(): string[] {
  const models = [process.env.GEMINI_MODEL, process.env.GEMINI_FALLBACK_MODEL]
  return models.filter((m): m is string => Boolean(m))
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function createGemini() {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY is missing')
  // Give up on any single request after 60 seconds instead of waiting forever
  return new GoogleGenAI({ apiKey, httpOptions: { timeout: 60_000 } })
}

// Ask Gemini, retrying up to 3 times per model if it's busy,
// then moving on to the backup model.
export async function generate(ai: GoogleGenAI, request: Omit<GenerateContentParameters, 'model'>) {
  const models = getModels()
  if (models.length === 0) throw new Error('GEMINI_MODEL is missing')

  let lastError: unknown

  for (const model of models) {
    console.log(`☕ Trying ${model}...`)
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await ai.models.generateContent({ ...request, model })
        return { response, model }
      } catch (err) {
        lastError = err
        const status = (err as { status?: number }).status
        // 429 = too many requests, 500/503 = server busy, undefined = timed out / network issue
        const isBusy = status === undefined || status === 429 || status === 500 || status === 503
        console.warn(`⚠️  ${model} attempt ${attempt} failed (status ${status ?? 'timeout'})`)
        if (!isBusy) break // a real error (e.g. bad request), so don't keep retrying this model
        await sleep(attempt * 5000) // wait 5s, then 10s, then 15s
      }
    }
  }

  throw lastError
}