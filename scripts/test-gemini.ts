import { createGemini, generate } from './lib/gemini'

// Load secrets from .env.local (built into Node, no extra package needed)
process.loadEnvFile('.env.local')

const ai = createGemini()

const { response, model } = await generate(ai, {
  contents: 'In one short sentence, why do people like drinking coffee while reading the news?',
})

console.log(`✅ Gemini (${model}) says:`, response.text)